/**
 * Plan de edición: qué trozos de cada grabación se quedan, dónde va cada corte y zoom,
 * los subtítulos y la música. Se guarda como JSON para poder revisarlo (consejo de audiencia) y renderizarlo.
 */
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { analyzeFootage, findFillers, IMAGE_VIRTUAL_S, type FootageAnalysis } from "./analyze.js";
import { BEAT_SAMPLE_RATE, detectBeats } from "./beats.js";
import { decodeAudio, probe } from "./ffmpeg.js";
import { DATA_DIR, isImage, outputPathFor } from "./paths.js";
import type { StyleProfile } from "./styles.js";
import type { Word } from "./transcribe.js";

export interface Segment {
  src: number;
  start: number;
  end: number;
  out_start: number;
  zoom: number;
  /** Zoom final para el modo "slow" (acercamiento progresivo); igual a zoom si es constante. */
  zoom_end: number;
  /** true si este segmento empieza con un salto de contenido (corte real, no solo cambio de zoom). */
  jump: boolean;
}

export interface CaptionLine {
  start: number;
  end: number;
  words: Word[];
}

export interface EditPlan {
  id: string;
  created: string;
  mode: "voz" | "montaje";
  output_path: string;
  canvas: { width: number; height: number; fps: number };
  style: StyleProfile;
  sources: { path: string; duration: number; width?: number; height?: number; hasAudio: boolean }[];
  segments: Segment[];
  captions: CaptionLine[];
  music?: { path: string; offset: number; volume: number; duck: boolean; bpm: number; loop: boolean };
  duration: number;
  stats: Record<string, number | string>;
  warnings: string[];
}

export interface PlanOptions {
  paths: string[];
  style: StyleProfile;
  musicPath?: string;
  targetSeconds?: number;
  language?: string;
  /** Tramos a quitar: [fuente (índice), inicio, fin] en segundos del archivo original. */
  dropRanges?: { source: number; start: number; end: number }[];
  /** Tramos a conservar (si se indican, solo estos). */
  keepRanges?: { source: number; start: number; end: number }[];
  outputPath?: string;
  captions?: boolean;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const PRE = 0.06;
const POST = 0.1;

interface Piece {
  src: number;
  start: number;
  end: number;
  words: Word[];
}

/** Generador pseudoaleatorio determinista para que el mismo plan dé el mismo resultado. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

function overlaps(a0: number, a1: number, b0: number, b1: number) {
  return a0 < b1 && b0 < a1;
}

/** Trozos con voz: une palabras seguidas si la pausa es corta, recorta pausas largas y quita muletillas. */
function speechPieces(fa: FootageAnalysis, src: number, style: StyleProfile, opts: PlanOptions): { pieces: Piece[]; removedFillers: number } {
  const words = fa.transcript?.words ?? [];
  const fillers = style.silence.remove_fillers ? findFillers(words) : new Set<number>();
  const drops = (opts.dropRanges ?? []).filter(d => d.source === src);
  const keeps = (opts.keepRanges ?? []).filter(k => k.source === src);
  const kept = words.filter((w, i) => {
    if (fillers.has(i)) return false;
    const mid = (w.start + w.end) / 2;
    if (drops.some(d => mid >= d.start && mid <= d.end)) return false;
    if (keeps.length && !keeps.some(k => mid >= k.start && mid <= k.end)) return false;
    return true;
  });
  const pieces: Piece[] = [];
  const maxPause = style.silence.max_pause_s;
  for (const w of kept) {
    const last = pieces[pieces.length - 1];
    const lastWord = last?.words[last.words.length - 1];
    const contiguous = lastWord && words.indexOf(w) === words.indexOf(lastWord) + 1;
    if (last && w.start - lastWord!.end <= maxPause && contiguous) {
      last.words.push(w);
      last.end = w.end;
    } else if (last && w.start - lastWord!.end <= maxPause * 1.5 && !contiguous) {
      // Se quitó algo en medio (muletilla): corte, pero sin hueco.
      pieces.push({ src, start: w.start, end: w.end, words: [w] });
    } else {
      pieces.push({ src, start: w.start, end: w.end, words: [w] });
    }
  }
  // Márgenes para no comerse sílabas, sin pisar la pieza vecina.
  const dur = fa.info.duration;
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    const prevEnd = i > 0 ? pieces[i - 1].end : 0;
    const nextStart = i < pieces.length - 1 ? pieces[i + 1].start : dur;
    p.start = r3(Math.max(0, prevEnd, p.start - PRE));
    p.end = r3(Math.min(dur, nextStart, p.end + POST));
  }
  return { pieces: pieces.filter(p => p.end - p.start > 0.08), removedFillers: fillers.size };
}

/** Sin transcripción: se quitan los silencios detectados (o se usa el clip entero si no hay audio). */
function silencePieces(fa: FootageAnalysis, src: number, style: StyleProfile, opts: PlanOptions): Piece[] {
  const dur = fa.info.duration;
  const keeps = (opts.keepRanges ?? []).filter(k => k.source === src);
  const drops = (opts.dropRanges ?? []).filter(d => d.source === src);
  let ranges: [number, number][] = keeps.length ? keeps.map(k => [k.start, Math.min(dur, k.end)]) : [[0, dur]];
  const cutSil = fa.silences.filter(([a, b]) => b - a > style.silence.max_pause_s + PRE + POST);
  const holes: [number, number][] = [
    ...cutSil.map(([a, b]) => [a + POST, b - PRE] as [number, number]),
    ...drops.map(d => [d.start, d.end] as [number, number])
  ];
  for (const [h0, h1] of holes) {
    ranges = ranges.flatMap(([a, b]): [number, number][] => {
      if (!overlaps(a, b, h0, h1)) return [[a, b]];
      return ([[a, Math.max(a, h0)], [Math.min(b, h1), b]] as [number, number][]).filter(([x, y]) => y - x > 0.15);
    });
  }
  return ranges.map(([a, b]) => ({ src, start: r3(a), end: r3(b), words: [] }));
}

export async function buildPlan(opts: PlanOptions): Promise<EditPlan> {
  if (!opts.paths.length) throw new Error("Indica al menos un vídeo.");
  const style = opts.style;
  const warnings: string[] = [];
  const analyses: FootageAnalysis[] = [];
  for (const p of opts.paths) analyses.push(await analyzeFootage(p, opts.language));
  for (const a of analyses) if (!a.info.hasVideo) throw new Error(`${a.path} no tiene vídeo.`);
  for (const a of analyses) if (a.transcript_error) warnings.push(`Sin transcripción en ${a.path.split(/[\\/]/).pop()}: ${a.transcript_error}. Se cortan solo los silencios y no hay subtítulos.`);

  const totalWords = analyses.reduce((n, a) => n + (a.transcript?.words.length ?? 0), 0);
  const totalSpeech = analyses.reduce((n, a) => n + a.speech_s, 0);
  const imageCount = analyses.filter(a => isImage(a.path)).length;
  const totalDur = analyses.reduce((n, a) => n + (isImage(a.path) ? 0 : a.info.duration), 0);
  const mode: EditPlan["mode"] = totalWords >= 3 && totalSpeech > totalDur * 0.15 && imageCount === 0 ? "voz" : "montaje";

  // Música y golpes.
  let music: EditPlan["music"];
  let beats: number[] = [];
  let beatPeriod = 0;
  if (opts.musicPath) {
    const mi = await probe(opts.musicPath);
    if (!mi.hasAudio) throw new Error("El archivo de música no tiene audio.");
    const b = detectBeats(await decodeAudio(opts.musicPath, BEAT_SAMPLE_RATE, 600));
    const offset = b.beats.length && b.confidence > 0.05 ? Math.max(0, b.beats[0] - 0.02) : 0;
    beats = b.beats.map(t => r3(t - offset)).filter(t => t >= 0);
    beatPeriod = b.bpm ? 60 / b.bpm : 0;
    if (!b.bpm || b.confidence < 0.1) warnings.push("No se detectó un ritmo claro en la música: los cortes no irán al golpe.");
    music = {
      path: opts.musicPath,
      offset: r3(offset),
      volume: mode === "montaje" ? Math.max(style.audio.music_volume, 0.8) : style.audio.music_volume,
      duck: mode === "voz" && style.audio.duck,
      bpm: b.bpm,
      loop: false
    };
  }
  const useBeats = !!music && style.audio.beat_sync && beats.length > 4 && beatPeriod > 0;
  const shotLen = useBeats ? Math.max(style.pace.min_shot_s, beatPeriod * style.audio.beats_per_cut) : style.pace.avg_shot_s;

  // 1) Trozos útiles de cada fuente.
  let pieces: Piece[] = [];
  let removedFillers = 0;
  analyses.forEach((a, i) => {
    if (mode === "voz" && a.transcript?.words.length) {
      const r = speechPieces(a, i, style, opts);
      pieces.push(...r.pieces);
      removedFillers += r.removedFillers;
    } else {
      pieces.push(...silencePieces(a, i, style, opts));
    }
  });
  if (!pieces.length) throw new Error("No queda nada que montar: revisa los tramos indicados o los archivos.");

  const rand = rng(pieces.length * 7919 + Math.round(totalDur * 1000));
  const zoomOn = () => (style.zoom.mode === "none" ? 1 : 1 + style.zoom.strength);
  const segments: Segment[] = [];
  let t = 0;
  const target = opts.targetSeconds ?? style.target_duration_s;

  if (mode === "montaje") {
    // 2a) Montaje: planos de la duración del estilo (o al golpe), repartidos entre los clips.
    const videoLen = pieces.filter(p => !isImage(opts.paths[p.src])).reduce((n, p) => n + (p.end - p.start), 0);
    const want = target ?? Math.min(60, videoLen + imageCount * Math.max(shotLen, 1.6));
    const cursors = pieces.map(p => p.start + Math.min(0.3, (p.end - p.start) * 0.1));
    let k = 0;
    let guard = 0;
    while (t < want - 0.2 && guard++ < 2000) {
      const p = pieces[k % pieces.length];
      let len = shotLen;
      if (useBeats) {
        const every = Math.max(1, style.audio.beats_per_cut);
        const idx = beats.findIndex(b => b >= t - 0.01);
        const nb = idx >= 0 ? beats[idx + every] : undefined;
        len = nb !== undefined ? nb - t : shotLen;
      } else len = shotLen * (0.75 + rand() * 0.5);
      len = Math.min(len, want - t);
      const c = cursors[k % pieces.length];
      if (c + len > p.end) {
        // Clip agotado: vuelve a empezar desde su mitad si es lo único que hay.
        cursors[k % pieces.length] = p.start;
        if (p.end - p.start < len) len = p.end - p.start;
      }
      const s = cursors[k % pieces.length];
      const z0 = rand() < style.zoom.frequency ? zoomOn() : 1;
      const img = isImage(opts.paths[p.src]);
      const kb = img ? (k % 2 ? -1 : 1) * Math.max(0.06, style.zoom.strength * 0.8) : 0;
      const zs = img ? (kb > 0 ? 1 : 1 - kb) : z0;
      const ze = img ? (kb > 0 ? 1 + kb : 1) : style.zoom.mode === "slow" ? r3(z0 + style.zoom.strength * 0.6) : z0;
      segments.push({ src: p.src, start: img ? 0 : r3(s), end: img ? r3(len) : r3(s + len), out_start: r3(t), zoom: r3(zs), zoom_end: r3(ze), jump: true });
      cursors[k % pieces.length] = s + len;
      t += len;
      k++;
    }
  } else {
    // 2b) Voz: cada trozo es un corte real; los trozos largos se parten con cambios de zoom (al golpe si hay música).
    let prevZoom = 1;
    for (const p of pieces) {
      const len = p.end - p.start;
      const splits: number[] = [];
      if (useBeats) {
        const every = Math.max(1, style.audio.beats_per_cut);
        beats.forEach((b, idx) => {
          const rel = b - t;
          if (idx % every === 0 && rel > style.pace.min_shot_s * 0.6 && rel < len - style.pace.min_shot_s * 0.6) splits.push(rel);
        });
      } else if (len > style.pace.max_shot_s) {
        const n = Math.round(len / style.pace.avg_shot_s);
        // Partir en límites de palabra cercanos a los puntos ideales.
        for (let i = 1; i < n; i++) {
          const ideal = (len * i) / n;
          const wb = p.words.map(w => w.start - p.start).filter(x => x > 0.3 && x < len - 0.3);
          const best = wb.reduce((a, b) => (Math.abs(b - ideal) < Math.abs(a - ideal) ? b : a), ideal);
          if (!splits.length || best - splits[splits.length - 1] > style.pace.min_shot_s) splits.push(best);
        }
      }
      const bounds = [0, ...splits, len];
      for (let i = 0; i < bounds.length - 1; i++) {
        const jump = i === 0;
        // En un corte real con la misma fuente se alterna el zoom para disimular el salto.
        let z: number;
        if (jump && segments.length && segments[segments.length - 1].src === p.src) z = prevZoom > 1 ? 1 : (rand() < Math.max(style.zoom.frequency, 0.5) ? zoomOn() : 1);
        else z = rand() < style.zoom.frequency ? (prevZoom > 1 ? 1 : zoomOn()) : prevZoom > 1 && !jump ? 1 : prevZoom;
        if (style.zoom.mode === "none") z = 1;
        const s = p.start + bounds[i];
        const e = p.start + bounds[i + 1];
        segments.push({ src: p.src, start: r3(s), end: r3(e), out_start: r3(t + bounds[i]), zoom: r3(z), zoom_end: style.zoom.mode === "slow" ? r3(z + style.zoom.strength * 0.5) : r3(z), jump });
        prevZoom = z;
      }
      t += len;
    }
    if (target && t > target * 1.2) warnings.push(`El contenido útil dura ${Math.round(t)} s y el objetivo son ${target} s. Para acortar, indica los tramos a quitar (drop_ranges) con la transcripción.`);
  }
  // Une planos seguidos sin salto y con el mismo zoom constante: no hay cambio visual entre ellos.
  for (let i = segments.length - 1; i > 0; i--) {
    const a = segments[i - 1], b = segments[i];
    if (!b.jump && a.src === b.src && a.zoom === b.zoom && a.zoom_end === a.zoom && b.zoom_end === b.zoom && Math.abs(a.end - b.start) < 0.002) {
      a.end = b.end;
      segments.splice(i, 1);
    }
  }
  const duration = r3(t);

  // 3) Subtítulos en la línea de tiempo final.
  const captions: CaptionLine[] = [];
  if (mode === "voz" && style.captions.enabled && opts.captions !== false) {
    const outWords: Word[] = [];
    let ot = 0;
    for (const p of pieces) {
      for (const w of p.words) outWords.push({ w: w.w, start: r3(ot + Math.max(0, w.start - p.start)), end: r3(ot + Math.min(p.end, w.end) - p.start) });
      ot += p.end - p.start;
    }
    const per = Math.max(1, Math.min(8, Math.round(style.captions.words_per_line)));
    let line: Word[] = [];
    const flush = () => {
      if (line.length) captions.push({ start: line[0].start, end: line[line.length - 1].end, words: line });
      line = [];
    };
    outWords.forEach((w, i) => {
      const prev = outWords[i - 1];
      if (line.length && (line.length >= per || (prev && w.start - prev.end > 0.4) || /[.!?…]$/.test(prev?.w ?? ""))) flush();
      line.push(w);
    });
    flush();
    for (let i = 0; i < captions.length; i++) {
      const next = captions[i + 1];
      captions[i].end = r3(Math.min(next ? next.start : duration, captions[i].end + 0.35));
    }
  }

  if (music) {
    const mi = await probe(music.path);
    music.loop = mi.duration - music.offset < duration;
  }

  const firstWord = pieces.find(p => p.words.length)?.words[0];
  if (mode === "voz" && firstWord && segments[0] && firstWord.start - segments[0].start > 0.5)
    warnings.push("La primera palabra tarda en llegar: el gancho debería sonar en el primer segundo.");

  const id = randomUUID().slice(0, 8);
  const plan: EditPlan = {
    id,
    created: new Date().toISOString(),
    mode,
    output_path: opts.outputPath ?? outputPathFor(opts.paths[0]),
    canvas: { width: 1080, height: 1920, fps: 30 },
    style,
    sources: analyses.map(a => ({ path: a.path, duration: a.info.duration, width: a.info.width, height: a.info.height, hasAudio: a.info.hasAudio })),
    segments,
    captions,
    music,
    duration,
    stats: {
      duracion_original_s: r3(totalDur),
      duracion_final_s: r3(duration / Math.min(2, Math.max(0.5, style.audio.speed ?? 1))),
      velocidad: style.audio.speed ?? 1,
      recortado_s: r3(Math.max(0, totalDur - duration)),
      planos: segments.length,
      cortes_reales: segments.filter(s => s.jump).length,
      plano_medio_s: r3(duration / Math.max(1, segments.length)),
      muletillas_quitadas: removedFillers,
      lineas_subtitulos: captions.length,
      bpm_musica: music?.bpm ?? 0,
      cortes_al_ritmo: useBeats ? "sí" : "no"
    },
    warnings
  };
  savePlan(plan);
  return plan;
}

const PLAN_DIR = join(DATA_DIR, "plans");

export function savePlan(plan: EditPlan): string {
  mkdirSync(PLAN_DIR, { recursive: true });
  const f = join(PLAN_DIR, `${plan.id}.json`);
  writeFileSync(f, JSON.stringify(plan, null, 2));
  return f;
}

export function loadPlan(id: string): EditPlan {
  const f = id.endsWith(".json") && existsSync(id) ? id : join(PLAN_DIR, `${id}.json`);
  if (!existsSync(f)) throw new Error(`No existe el plan "${id}". Crea uno con editor_plan_edit.`);
  return JSON.parse(readFileSync(f, "utf8")) as EditPlan;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

/** Resumen legible del plan: lo que se pasa al consejo de audiencia. */
export function planSummary(plan: EditPlan, maxLines = 40): string {
  const s = plan.stats;
  const lines = [
    `# Plan de edición ${plan.id} (${plan.mode === "voz" ? "vídeo hablado" : "montaje"})`,
    `- Duración: ${s.duracion_original_s} s → **${s.duracion_final_s} s** (recortados ${s.recortado_s} s${Number(s.velocidad) !== 1 ? `, a ${s.velocidad}x` : ""})`,
    `- Estilo: ${plan.style.name || "personalizado"} · ${s.planos} planos (${s.cortes_reales} cortes reales), uno cada ~${s.plano_medio_s} s`,
    `- Muletillas quitadas: ${s.muletillas_quitadas} · líneas de subtítulos: ${s.lineas_subtitulos}`,
    plan.music ? `- Música: ${plan.music.path.split(/[\\/]/).pop()} · ${plan.music.bpm} BPM · cortes al ritmo: ${s.cortes_al_ritmo}` : "- Música: ninguna",
    `- Salida: ${plan.output_path}`
  ];
  if (plan.captions.length) {
    lines.push("", "## Guion final con tiempos");
    const step = Math.max(1, Math.ceil(plan.captions.length / maxLines));
    for (let i = 0; i < plan.captions.length; i += step) {
      const c = plan.captions[i];
      lines.push(`- ${fmt(c.start)} ${c.words.map(w => w.w).join(" ")}`);
    }
    if (step > 1) lines.push(`(mostrando 1 de cada ${step} líneas)`);
  }
  if (plan.warnings.length) lines.push("", "## Avisos", ...plan.warnings.map(w => `- ${w}`));
  return lines.join("\n");
}
