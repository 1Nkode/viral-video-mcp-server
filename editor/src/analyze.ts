/**
 * Análisis de vídeos: el de referencia (para sacar su estilo) y tus grabaciones (para editarlas).
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BEAT_SAMPLE_RATE, detectBeats, type BeatInfo } from "./beats.js";
import { decodeAudio, ffmpeg, probe, type MediaInfo } from "./ffmpeg.js";
import { isImage } from "./paths.js";
import { PRESETS, type StyleProfile } from "./styles.js";
import { transcribe, type Transcript, type Word } from "./transcribe.js";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Cambios de plano (s) con el detector de escenas de ffmpeg sobre una versión pequeña del vídeo. */
export async function detectCuts(path: string, threshold = 0.12, minGap = 0.25): Promise<number[]> {
  const r = await ffmpeg(
    ["-i", path, "-an", "-vf", `scale=192:-2,select='gt(scene\\,${threshold})',showinfo`, "-f", "null", "-"],
    {}
  );
  const times: number[] = [];
  for (const m of r.stderr.matchAll(/pts_time:([\d.]+)/g)) {
    const t = Number(m[1]);
    if (!times.length || t - times[times.length - 1] >= minGap) times.push(r2(t));
  }
  return times;
}

/** Tramos de silencio (s) con silencedetect. */
export async function detectSilences(path: string, noiseDb = -35, minDur = 0.18): Promise<[number, number][]> {
  const r = await ffmpeg(["-i", path, "-vn", "-af", `silencedetect=noise=${noiseDb}dB:d=${minDur}`, "-f", "null", "-"]);
  const out: [number, number][] = [];
  let start: number | undefined;
  for (const line of r.stderr.split("\n")) {
    const s = line.match(/silence_start: (-?[\d.]+)/);
    const e = line.match(/silence_end: ([\d.]+)/);
    if (s) start = Math.max(0, Number(s[1]));
    if (e && start !== undefined) {
      out.push([r2(start), r2(Number(e[1]))]);
      start = undefined;
    }
  }
  return out;
}

/** Volumen integrado (LUFS) aproximado. */
async function loudness(path: string): Promise<number | undefined> {
  try {
    const r = await ffmpeg(["-i", path, "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"]);
    const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
    return m ? Number(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

export interface Frame {
  label: string;
  jpeg: Buffer;
}

/** Hoja de contactos (n fotogramas repartidos) y unos fotogramas grandes para leer subtítulos y encuadre. */
export async function sampleFrames(path: string, duration: number, opts: { sheet?: number; big?: number[] } = {}): Promise<Frame[]> {
  const dir = mkdtempSync(join(tmpdir(), "vve-"));
  const frames: Frame[] = [];
  try {
    const n = opts.sheet ?? 12;
    const cols = 4;
    const rows = Math.ceil(n / cols);
    const fps = n / Math.max(duration, 0.5);
    await ffmpeg(["-i", path, "-an", "-vf", `fps=${fps},scale=240:-2,tile=${cols}x${rows}:padding=4:color=black`, "-frames:v", "1", "-q:v", "4", join(dir, "sheet.jpg")]);
    frames.push({ label: `Hoja de contactos: ${n} fotogramas repartidos (de izquierda a derecha y de arriba abajo)`, jpeg: readFileSync(join(dir, "sheet.jpg")) });
    for (const [i, t] of (opts.big ?? []).entries()) {
      const f = join(dir, `big${i}.jpg`);
      await ffmpeg(["-ss", String(Math.max(0, t)), "-i", path, "-an", "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4", f]);
      frames.push({ label: `Fotograma en ${r2(t)} s`, jpeg: readFileSync(f) });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return frames;
}

export interface ReferenceAnalysis {
  path: string;
  info: MediaInfo;
  shots: { count: number; avg_s: number; median_s: number; min_s: number; max_s: number; cuts_per_s: number; first_cut_s: number | null };
  cut_times: number[];
  music: BeatInfo & { cuts_on_beat_ratio: number | null };
  speech: { words_per_s: number; pause_ratio: number; transcript_excerpt: string } | null;
  loudness_lufs?: number;
  suggested_style: StyleProfile;
  frames: Frame[];
}

function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export async function analyzeReference(path: string, opts: { transcribeSpeech?: boolean; language?: string } = {}): Promise<ReferenceAnalysis> {
  const info = await probe(path);
  if (!info.hasVideo) throw new Error("El archivo de referencia no tiene vídeo.");
  const cuts = await detectCuts(path);
  const bounds = [0, ...cuts.filter(t => t > 0.05 && t < info.duration - 0.05), info.duration];
  const shots = bounds.slice(1).map((t, i) => t - bounds[i]).filter(d => d > 0.04);
  const avg = shots.reduce((a, b) => a + b, 0) / Math.max(1, shots.length);

  let music: ReferenceAnalysis["music"] = { bpm: 0, beats: [], confidence: 0, cuts_on_beat_ratio: null };
  let speech: ReferenceAnalysis["speech"] = null;
  let lufs: number | undefined;
  if (info.hasAudio) {
    const pcm = await decodeAudio(path, BEAT_SAMPLE_RATE, 600);
    const b = detectBeats(pcm);
    let ratio: number | null = null;
    if (b.beats.length > 4 && cuts.length > 2) {
      const tol = Math.min(0.09, (60 / Math.max(b.bpm, 60)) * 0.18);
      const onBeat = cuts.filter(c => b.beats.some(x => Math.abs(x - c) <= tol)).length;
      ratio = r2(onBeat / cuts.length);
    }
    music = { ...b, beats: b.beats.slice(0, 64), cuts_on_beat_ratio: ratio };
    lufs = await loudness(path);
    if (opts.transcribeSpeech !== false) {
      try {
        const t = await transcribe(path, opts.language);
        if (t.words.length > 3) {
          const spoken = t.words.reduce((a, w) => a + (w.end - w.start), 0);
          speech = {
            words_per_s: r2(t.words.length / info.duration),
            pause_ratio: r2(1 - Math.min(1, spoken / info.duration)),
            transcript_excerpt: t.text.slice(0, 400)
          };
        }
      } catch {
        speech = null;
      }
    }
  }

  const sortedShots = [...shots].sort((a, b) => a - b);
  const pct = (p: number) => sortedShots[Math.min(sortedShots.length - 1, Math.floor(p * sortedShots.length))] ?? avg;
  const avgShot = r2(Math.min(8, Math.max(0.4, avg)));
  const base = avgShot < 1.6 ? PRESETS.rapido_tiktok : avgShot < 2.6 ? PRESETS.storytime : PRESETS.vlog_tranquilo;
  const suggested: StyleProfile = {
    ...structuredClone(base),
    name: "",
    description: `Copiado de ${path.split(/[\\/]/).pop()}: ${shots.length} planos en ${r2(info.duration)} s.`,
    source: path,
    pace: { avg_shot_s: avgShot, min_shot_s: r2(Math.max(0.3, pct(0.1))), max_shot_s: r2(Math.max(avgShot, pct(0.9))) },
    target_duration_s: Math.round(info.duration),
    audio: {
      ...base.audio,
      beat_sync: (music.cuts_on_beat_ratio ?? 0) >= 0.45 && music.confidence > 0.15,
      beats_per_cut: music.bpm ? Math.max(1, Math.min(8, Math.round(avgShot / (60 / music.bpm)))) : base.audio.beats_per_cut
    },
    silence: {
      max_pause_s: speech ? r2(Math.min(0.5, Math.max(0.08, speech.pause_ratio * 0.6))) : base.silence.max_pause_s,
      remove_fillers: true
    }
  };

  const mid = info.duration / 2;
  const frames = await sampleFrames(path, info.duration, { sheet: 12, big: [Math.min(1.2, info.duration * 0.1), mid, info.duration * 0.8] });
  return {
    path,
    info,
    shots: {
      count: shots.length,
      avg_s: r2(avg),
      median_s: r2(median(shots)),
      min_s: r2(sortedShots[0] ?? 0),
      max_s: r2(sortedShots[sortedShots.length - 1] ?? 0),
      cuts_per_s: r2(cuts.length / Math.max(1, info.duration)),
      first_cut_s: cuts.length ? cuts[0] : null
    },
    cut_times: cuts.slice(0, 80),
    music,
    speech,
    loudness_lufs: lufs,
    suggested_style: suggested,
    frames
  };
}

/** Muletillas habituales (español e inglés) que se pueden quitar. */
const FILLERS = new Set([
  "eh", "ehh", "em", "emm", "mm", "mmm", "este", "o", "sea", "pues", "bueno", "vale", "tipo", "osea",
  "uh", "um", "uhm", "like", "so", "basically", "literally", "ah", "ahh"
]);
const SOFT_FILLERS = new Set(["este", "pues", "bueno", "vale", "tipo", "so", "like", "basically", "literally", "o", "sea"]);

export function normWord(w: string): string {
  return w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
}

/** Marca muletillas: las "duras" siempre; las "blandas" solo si van aisladas por pausas (o "o sea"). */
export function findFillers(words: Word[]): Set<number> {
  const out = new Set<number>();
  for (let i = 0; i < words.length; i++) {
    const n = normWord(words[i].w);
    if (!FILLERS.has(n)) continue;
    const gapBefore = i === 0 ? 1 : words[i].start - words[i - 1].end;
    const gapAfter = i === words.length - 1 ? 1 : words[i + 1].start - words[i].end;
    if (n === "o" && normWord(words[i + 1]?.w ?? "") === "sea") {
      out.add(i);
      out.add(i + 1);
      continue;
    }
    if (n === "sea" || n === "o") continue;
    if (!SOFT_FILLERS.has(n) || (gapBefore > 0.25 && gapAfter > 0.2)) out.add(i);
  }
  return out;
}

export interface FootageAnalysis {
  path: string;
  info: MediaInfo;
  transcript: Transcript | null;
  transcript_error?: string;
  silences: [number, number][];
  fillers: number;
  speech_s: number;
}

/** Duración virtual de una imagen fija: se usa la que pida el plan. */
export const IMAGE_VIRTUAL_S = 600;

export async function analyzeFootage(path: string, language?: string): Promise<FootageAnalysis> {
  if (isImage(path)) {
    const pi = await probe(path);
    return { path, info: { ...pi, duration: IMAGE_VIRTUAL_S, hasAudio: false, hasVideo: true }, transcript: null, silences: [], fillers: 0, speech_s: 0 };
  }
  const info = await probe(path);
  const silences = info.hasAudio ? await detectSilences(path) : [];
  let transcript: Transcript | null = null;
  let transcript_error: string | undefined;
  if (info.hasAudio) {
    try {
      transcript = await transcribe(path, language);
    } catch (e) {
      transcript_error = (e as Error).message;
    }
  }
  const words = transcript?.words ?? [];
  return {
    path,
    info,
    transcript,
    transcript_error,
    silences,
    fillers: findFillers(words).size,
    speech_s: r2(words.reduce((a, w) => a + (w.end - w.start), 0))
  };
}
