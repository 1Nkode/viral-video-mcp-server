/**
 * Exportaciones para terminar el vídeo en otras apps: SRT, línea de tiempo OTIO (DaVinci Resolve, Premiere),
 * subtítulos animados con fondo transparente (MOV ProRes 4444 / WebM VP9) y un kit para CapCut.
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join } from "node:path";
import { buildAss } from "./captions.js";
import { ffmpeg } from "./ffmpeg.js";
import type { EditPlan } from "./plan.js";
import { isImage } from "./paths.js";

function srtTime(t: number): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
}

const speedOf = (plan: EditPlan) => Math.min(2, Math.max(0.5, plan.style.audio.speed ?? 1));

export function buildSrt(plan: EditPlan): string {
  const k = speedOf(plan);
  return plan.captions
    .map((c, i) => `${i + 1}\n${srtTime(c.start / k)} --> ${srtTime(c.end / k)}\n${c.words.map(w => (plan.style.captions.uppercase ? w.w.toUpperCase() : w.w)).join(" ")}\n`)
    .join("\n");
}

const rt = (value: number, rate: number) => ({ OTIO_SCHEMA: "RationalTime.1", rate, value: Math.round(value * rate) });
const range = (start: number, dur: number, rate: number) => ({ OTIO_SCHEMA: "TimeRange.1", start_time: rt(start, rate), duration: rt(dur, rate) });
const ref = (path: string) => ({ OTIO_SCHEMA: "ExternalReference.1", metadata: {}, name: basename(path), target_url: path.replace(/\\/g, "/"), available_range: null });

/** Línea de tiempo OpenTimelineIO: cortes (sin zooms ni subtítulos) + pista de música. */
export function buildOtio(plan: EditPlan): string {
  const rate = plan.canvas.fps;
  const video = plan.segments.map((s, i) => {
    const src = plan.sources[s.src];
    return {
      OTIO_SCHEMA: "Clip.1",
      metadata: { viral_editor: { zoom: s.zoom, zoom_end: s.zoom_end, corte_real: s.jump } },
      name: `${basename(src.path)} #${i + 1}`,
      source_range: range(isImage(src.path) ? 0 : s.start, s.end - s.start, rate),
      effects: [],
      markers: [],
      media_reference: ref(src.path)
    };
  });
  const tracks: object[] = [{ OTIO_SCHEMA: "Track.1", metadata: {}, name: "V1", source_range: null, effects: [], markers: [], kind: "Video", children: video }];
  if (plan.music) {
    tracks.push({
      OTIO_SCHEMA: "Track.1",
      metadata: {},
      name: "Música",
      source_range: null,
      effects: [],
      markers: [],
      kind: "Audio",
      children: [{ OTIO_SCHEMA: "Clip.1", metadata: { volumen: plan.music.volume }, name: basename(plan.music.path), source_range: range(plan.music.offset, plan.duration, rate), effects: [], markers: [], media_reference: ref(plan.music.path) }]
    });
  }
  const markers = plan.captions.map(c => ({
    OTIO_SCHEMA: "Marker.2",
    metadata: {},
    name: c.words.map(w => w.w).join(" "),
    color: "YELLOW",
    marked_range: range(c.start, Math.max(1 / rate, c.end - c.start), rate),
    comment: ""
  }));
  const timeline = {
    OTIO_SCHEMA: "Timeline.1",
    metadata: { creado_por: "viral-video-editor", plan: plan.id, resolucion: `${plan.canvas.width}x${plan.canvas.height}` },
    name: `Plan ${plan.id}`,
    global_start_time: null,
    tracks: { OTIO_SCHEMA: "Stack.1", metadata: {}, name: "tracks", source_range: null, effects: [], markers, children: tracks }
  };
  return JSON.stringify(timeline, null, 2);
}

/** Subtítulos animados sobre fondo transparente, para ponerlos encima en cualquier editor. */
export async function renderCaptionsOverlay(plan: EditPlan, outBase: string, formats: ("mov" | "webm")[] = ["mov", "webm"]): Promise<string[]> {
  if (!plan.captions.length) throw new Error("Este plan no tiene subtítulos.");
  const dir = mkdtempSync(join(tmpdir(), "vve-ovl-"));
  const { width: W, height: H, fps } = plan.canvas;
  const outputs: string[] = [];
  try {
    writeFileSync(join(dir, "captions.ass"), buildAss(plan.captions, plan.style.captions, W, H));
    const k = speedOf(plan);
    const src = ["-f", "lavfi", "-i", `color=c=black@0.0:s=${W}x${H}:r=${fps}:d=${plan.duration.toFixed(3)},format=rgba`];
    const vf = `subtitles=captions.ass:alpha=1${k !== 1 ? `,setpts=PTS/${k},fps=${fps}` : ""}`;
    if (formats.includes("mov")) {
      const out = `${outBase}.mov`;
      await ffmpeg([...src, "-vf", vf, "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-y", out], { cwd: dir });
      outputs.push(out);
    }
    if (formats.includes("webm")) {
      const out = `${outBase}.webm`;
      await ffmpeg([...src, "-vf", vf, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "2M", "-auto-alt-ref", "0", "-y", out], { cwd: dir });
      outputs.push(out);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return outputs;
}

export interface ExportResult {
  files: string[];
  notes: string[];
}

export async function exportPlan(plan: EditPlan, formats: string[], outDir?: string): Promise<ExportResult> {
  const base = basename(plan.output_path, extname(plan.output_path));
  const dir = outDir ?? dirname(plan.output_path);
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  const notes: string[] = [];
  const want = new Set(formats);
  if (want.has("capcut_kit")) {
    const kit = join(dir, `${base}_kit_capcut`);
    mkdirSync(kit, { recursive: true });
    if (plan.captions.length) {
      writeFileSync(join(kit, "subtitulos.srt"), buildSrt(plan), "utf8");
      files.push(join(kit, "subtitulos.srt"));
      files.push(...(await renderCaptionsOverlay(plan, join(kit, "subtitulos_animados"), ["mov", "webm"])));
    }
    if (existsSync(plan.output_path)) {
      copyFileSync(plan.output_path, join(kit, basename(plan.output_path)));
      files.push(join(kit, basename(plan.output_path)));
    }
    if (plan.music && existsSync(plan.music.path)) {
      copyFileSync(plan.music.path, join(kit, `musica${extname(plan.music.path)}`));
      files.push(join(kit, `musica${extname(plan.music.path)}`));
    }
    const leeme = [
      "KIT PARA CAPCUT (escritorio)",
      "",
      `1. Crea un proyecto 9:16 e importa ${existsSync(plan.output_path) ? basename(plan.output_path) + " (el vídeo ya editado)" : "tus clips"}.`,
      "2. Subtítulos editables: Subtítulos → Añadir subtítulos → Importar archivo → subtitulos.srt.",
      "   (El SRT se importa en CapCut escritorio y web, no en el móvil.)",
      "3. O subtítulos animados ya hechos: arrastra subtitulos_animados.mov a una pista superior.",
      "   Compruébalo sobre una zona clara y otra oscura: debe verse el vídeo detrás. Si sale fondo negro,",
      "   prueba subtitulos_animados.webm.",
      plan.music ? `4. La música (${basename(plan.music.path)}) ya va mezclada en el vídeo; musica.* está por si quieres rehacer la mezcla.` : "",
      "",
      "Plan de edición: " + plan.id
    ].filter(Boolean);
    writeFileSync(join(kit, "LEEME.txt"), leeme.join("\r\n"), "utf8");
    files.push(join(kit, "LEEME.txt"));
    notes.push(`Kit para CapCut en ${kit}`);
  }
  if (want.has("srt") && plan.captions.length) {
    const f = join(dir, `${base}.srt`);
    writeFileSync(f, buildSrt(plan), "utf8");
    files.push(f);
  }
  if (want.has("otio")) {
    const f = join(dir, `${base}.otio`);
    writeFileSync(f, buildOtio(plan), "utf8");
    files.push(f);
    if (speedOf(plan) !== 1) notes.push(`OTIO va a velocidad normal: aplica ${speedOf(plan)}x en tu editor si quieres el mismo ritmo.`);
    notes.push("OTIO: DaVinci Resolve (Archivo → Importar → Timeline) y Premiere 25.6+ (Archivo → Importar). Lleva los cortes y la música; los zooms y subtítulos no viajan (usa el SRT o la capa transparente).");
  }
  if (want.has("captions_overlay") && plan.captions.length) {
    files.push(...(await renderCaptionsOverlay(plan, join(dir, `${base}_subtitulos`), ["mov", "webm"])));
  }
  if (!plan.captions.length && (want.has("srt") || want.has("captions_overlay"))) notes.push("El plan no tiene subtítulos (sin voz transcrita o desactivados).");
  return { files, notes };
}
