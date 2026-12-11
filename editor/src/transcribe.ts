/**
 * Transcripción local con Whisper (transformers.js + onnxruntime). El modelo se descarga una vez
 * de Hugging Face la primera vez (~150 MB el "base") y queda en caché en ~/.viral-video-editor/models.
 * Si falla la marca de tiempo por palabra, se reparten las palabras dentro de cada frase.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { decodeAudio } from "./ffmpeg.js";
import { DATA_DIR, hashFile } from "./paths.js";

export interface Word {
  w: string;
  start: number;
  end: number;
}

export interface Transcript {
  language: string;
  words: Word[];
  text: string;
  model: string;
}

const MODEL = process.env.WHISPER_MODEL ?? "onnx-community/whisper-base_timestamped";
const SR = 16000;

type Asr = (audio: Float32Array, opts: Record<string, unknown>) => Promise<unknown>;
let asrPromise: Promise<Asr> | undefined;

async function getAsr(): Promise<Asr> {
  if (!asrPromise) {
    asrPromise = (async () => {
      const tf = await import("@huggingface/transformers");
      const cache = join(DATA_DIR, "models");
      mkdirSync(cache, { recursive: true });
      tf.env.cacheDir = cache;
      const pipe = await tf.pipeline("automatic-speech-recognition", MODEL, { dtype: "q8" } as never);
      return pipe as unknown as Asr;
    })().catch(e => {
      asrPromise = undefined;
      throw new Error(
        `No se pudo cargar el modelo de transcripción (${MODEL}). La primera vez necesita internet para descargarlo. Detalle: ${(e as Error).message}`
      );
    });
  }
  return asrPromise;
}

interface Chunk {
  text: string;
  timestamp: [number | null, number | null];
}

function splitEvenly(chunks: Chunk[], duration: number): Word[] {
  const words: Word[] = [];
  for (const c of chunks) {
    const s = c.timestamp[0] ?? 0;
    const e = c.timestamp[1] ?? Math.min(duration, s + 5);
    const toks = c.text.trim().split(/\s+/).filter(Boolean);
    const total = toks.reduce((a, t) => a + t.length + 1, 0);
    let t = s;
    for (const tok of toks) {
      const d = ((tok.length + 1) / total) * (e - s);
      words.push({ w: tok, start: round(t), end: round(t + d) });
      t += d;
    }
  }
  return words;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Transcribe un archivo (con caché en disco por contenido). */
export async function transcribe(path: string, language?: string): Promise<Transcript> {
  const cacheDir = join(DATA_DIR, "transcripts");
  mkdirSync(cacheDir, { recursive: true });
  const key = `${hashFile(path)}-${(language ?? "auto").toLowerCase()}-${MODEL.replace(/\W+/g, "_")}.json`;
  const cached = join(cacheDir, key);
  if (existsSync(cached)) return JSON.parse(readFileSync(cached, "utf8")) as Transcript;

  // Permite inyectar una transcripción manual: <video>.transcript.json con { words: [...] }.
  const manual = `${path}.transcript.json`;
  if (existsSync(manual) && statSync(manual).isFile()) {
    const t = JSON.parse(readFileSync(manual, "utf8")) as Transcript;
    return { language: t.language ?? language ?? "es", words: t.words, text: t.words.map(w => w.w).join(" "), model: "manual" };
  }

  const audio = await decodeAudio(path, SR);
  const duration = audio.length / SR;
  if (duration < 0.3) return { language: language ?? "es", words: [], text: "", model: MODEL };
  const asr = await getAsr();
  const base: Record<string, unknown> = { chunk_length_s: 30, stride_length_s: 5, task: "transcribe" };
  if (language) base.language = language;

  let words: Word[];
  try {
    const out = (await asr(audio, { ...base, return_timestamps: "word" })) as { chunks?: Chunk[] };
    words = (out.chunks ?? [])
      .map(c => ({ w: c.text.trim(), start: round(c.timestamp[0] ?? 0), end: round(c.timestamp[1] ?? c.timestamp[0] ?? 0) }))
      .filter(w => w.w);
    if (!words.length) throw new Error("sin palabras");
  } catch {
    const out = (await asr(audio, { ...base, return_timestamps: true })) as { chunks?: Chunk[]; text?: string };
    words = splitEvenly(out.chunks ?? [{ text: out.text ?? "", timestamp: [0, duration] }], duration);
  }
  // Corrige palabras de duración nula o solapadas.
  for (let i = 0; i < words.length; i++) {
    if (words[i].end <= words[i].start) words[i].end = round(words[i].start + 0.15);
    if (i > 0 && words[i].start < words[i - 1].end) words[i].start = words[i - 1].end;
    if (words[i].end <= words[i].start) words[i].end = round(words[i].start + 0.05);
  }
  const t: Transcript = { language: language ?? "auto", words, text: words.map(w => w.w).join(" "), model: MODEL };
  writeFileSync(cached, JSON.stringify(t));
  return t;
}

export const TRANSCRIBE_MODEL = MODEL;
