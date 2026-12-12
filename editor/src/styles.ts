/**
 * Perfiles de estilo de edición: lo que se "aprende" de un vídeo de referencia y se aplica a tus grabaciones.
 * Se guardan como JSON en ~/.viral-video-editor/styles/.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DATA_DIR } from "./paths.js";

export interface CaptionStyle {
  enabled: boolean;
  position: "center" | "lower" | "upper";
  font: string;
  /** Tamaño en píxeles sobre un lienzo 1080x1920. */
  font_size: number;
  color: string;
  highlight: string;
  outline_color: string;
  outline: number;
  uppercase: boolean;
  words_per_line: number;
  animation: "pop" | "karaoke" | "none";
  box: boolean;
}

export interface StyleProfile {
  name: string;
  description: string;
  source?: string;
  pace: {
    /** Duración media de cada plano/corte visual en segundos. */
    avg_shot_s: number;
    min_shot_s: number;
    max_shot_s: number;
  };
  /** Duración total objetivo (s). Si falta, se usa lo que dure el contenido útil. */
  target_duration_s?: number;
  zoom: { strength: number; frequency: number; mode: "punch" | "slow" | "none" };
  captions: CaptionStyle;
  audio: {
    music_volume: number;
    duck: boolean;
    beat_sync: boolean;
    beats_per_cut: number;
    /** Velocidad final del vídeo y la voz sin cambiar el tono (1 = normal, 1.1–1.2 = más dinámico). */
    speed?: number;
    /** Volumen integrado final en LUFS (-14 es lo habitual en redes). null = no normalizar. */
    loudness_lufs?: number | null;
  };
  silence: { max_pause_s: number; remove_fillers: boolean };
  color: { contrast: number; saturation: number; brightness: number };
  notes: string[];
}

const CAPTIONS_BASE: CaptionStyle = {
  enabled: true,
  position: "center",
  font: "Arial Black",
  font_size: 96,
  color: "#FFFFFF",
  highlight: "#FFE600",
  outline_color: "#000000",
  outline: 6,
  uppercase: true,
  words_per_line: 3,
  animation: "pop",
  box: false
};

export const PRESETS: Record<string, StyleProfile> = {
  rapido_tiktok: {
    name: "rapido_tiktok",
    description: "Ritmo muy rápido estilo TikTok: cortes cada ~1,2 s, zooms de golpe, subtítulos grandes palabra a palabra.",
    pace: { avg_shot_s: 1.2, min_shot_s: 0.5, max_shot_s: 2.5 },
    zoom: { strength: 0.14, frequency: 0.6, mode: "punch" },
    captions: { ...CAPTIONS_BASE, words_per_line: 2 },
    audio: { music_volume: 0.18, duck: true, beat_sync: true, beats_per_cut: 2, speed: 1.1 },
    silence: { max_pause_s: 0.12, remove_fillers: true },
    color: { contrast: 1.08, saturation: 1.15, brightness: 0.01 },
    notes: ["Gancho en el primer segundo", "Sin pausas"]
  },
  storytime: {
    name: "storytime",
    description: "Historia contada a cámara: cortes cada ~2,5 s, zooms suaves en momentos clave, subtítulos claros de 3–4 palabras.",
    pace: { avg_shot_s: 2.5, min_shot_s: 1, max_shot_s: 5 },
    zoom: { strength: 0.1, frequency: 0.45, mode: "punch" },
    captions: { ...CAPTIONS_BASE, font_size: 72, words_per_line: 4, uppercase: false, position: "lower" },
    audio: { music_volume: 0.1, duck: true, beat_sync: false, beats_per_cut: 4 },
    silence: { max_pause_s: 0.2, remove_fillers: true },
    color: { contrast: 1.05, saturation: 1.05, brightness: 0 },
    notes: ["La voz manda: música muy baja"]
  },
  vlog_tranquilo: {
    name: "vlog_tranquilo",
    description: "Vlog / día en mi vida: planos de ~2 s al ritmo de la música, sin zooms bruscos, subtítulos pequeños abajo.",
    pace: { avg_shot_s: 2, min_shot_s: 0.8, max_shot_s: 4 },
    zoom: { strength: 0.06, frequency: 0.25, mode: "slow" },
    captions: { ...CAPTIONS_BASE, font: "Arial", font_size: 58, words_per_line: 5, uppercase: false, position: "lower", animation: "none", outline: 4 },
    audio: { music_volume: 0.35, duck: true, beat_sync: true, beats_per_cut: 4 },
    silence: { max_pause_s: 0.3, remove_fillers: true },
    color: { contrast: 1.04, saturation: 1.1, brightness: 0.02 },
    notes: ["Colores cálidos", "Música protagonista"]
  },
  tutorial_claro: {
    name: "tutorial_claro",
    description: "Educativo / tutorial: cortes cada ~2 s, zoom para remarcar, subtítulos con palabra clave resaltada.",
    pace: { avg_shot_s: 2, min_shot_s: 0.8, max_shot_s: 4 },
    zoom: { strength: 0.12, frequency: 0.5, mode: "punch" },
    captions: { ...CAPTIONS_BASE, font_size: 76, words_per_line: 3, uppercase: false, animation: "karaoke" },
    audio: { music_volume: 0.08, duck: true, beat_sync: false, beats_per_cut: 4 },
    silence: { max_pause_s: 0.15, remove_fillers: true },
    color: { contrast: 1.05, saturation: 1.05, brightness: 0 },
    notes: ["Una idea por plano"]
  },
  anuncio_app: {
    name: "anuncio_app",
    description: "Anuncio de app estilo UGC: muy rápido al principio, zooms de golpe, subtítulos grandes con resaltado.",
    pace: { avg_shot_s: 1.4, min_shot_s: 0.5, max_shot_s: 3 },
    zoom: { strength: 0.15, frequency: 0.65, mode: "punch" },
    captions: { ...CAPTIONS_BASE, highlight: "#00E5FF" },
    audio: { music_volume: 0.2, duck: true, beat_sync: true, beats_per_cut: 2, speed: 1.1 },
    silence: { max_pause_s: 0.1, remove_fillers: true },
    color: { contrast: 1.08, saturation: 1.12, brightness: 0.01 },
    notes: ["Beneficio en los 3 primeros segundos", "Llamada a la acción al final"]
  }
};

const STYLE_DIR = join(DATA_DIR, "styles");

export function slug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 48) || "estilo";
}

export function listStyles(): StyleProfile[] {
  const saved: StyleProfile[] = [];
  if (existsSync(STYLE_DIR)) {
    for (const f of readdirSync(STYLE_DIR)) {
      if (!f.endsWith(".json")) continue;
      try {
        saved.push(JSON.parse(readFileSync(join(STYLE_DIR, f), "utf8")) as StyleProfile);
      } catch {
        /* archivo dañado: se ignora */
      }
    }
  }
  return [...Object.values(PRESETS), ...saved.filter(s => !PRESETS[s.name])];
}

export function getStyle(name: string): StyleProfile {
  const key = slug(name);
  if (PRESETS[key]) return structuredClone(PRESETS[key]);
  const file = join(STYLE_DIR, `${key}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as StyleProfile;
  const names = listStyles().map(s => s.name).join(", ");
  throw new Error(`No existe el estilo "${name}". Disponibles: ${names}`);
}

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? (T[K] extends unknown[] ? T[K] : DeepPartial<T[K]>) : T[K] };
export type StyleOverrides = DeepPartial<StyleProfile>;

export function mergeStyle(base: StyleProfile, o: StyleOverrides | undefined): StyleProfile {
  if (!o) return base;
  const out = structuredClone(base) as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined) continue;
    const cur = out[k];
    if (v && typeof v === "object" && !Array.isArray(v) && cur && typeof cur === "object" && !Array.isArray(cur)) {
      out[k] = { ...(cur as object), ...Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined)) };
    } else out[k] = v;
  }
  return out as unknown as StyleProfile;
}

export function saveStyle(style: StyleProfile): string {
  mkdirSync(STYLE_DIR, { recursive: true });
  style.name = slug(style.name);
  if (PRESETS[style.name]) style.name = `${style.name}_propio`;
  const file = join(STYLE_DIR, `${style.name}.json`);
  writeFileSync(file, JSON.stringify(style, null, 2));
  return file;
}

export function styleSummary(s: StyleProfile): string {
  const c = s.captions;
  return [
    `**${s.name}** — ${s.description}`,
    `- Ritmo: un corte cada ~${s.pace.avg_shot_s} s (entre ${s.pace.min_shot_s} y ${s.pace.max_shot_s} s)${s.target_duration_s ? ` · duración objetivo ${s.target_duration_s} s` : ""}`,
    `- Zoom: ${s.zoom.mode === "none" ? "sin zoom" : `${s.zoom.mode === "punch" ? "de golpe" : "suave"}, ${Math.round(s.zoom.strength * 100)} % en ~${Math.round(s.zoom.frequency * 100)} % de los cortes`}`,
    `- Subtítulos: ${c.enabled ? `${c.words_per_line} palabras, ${c.position}, ${c.font} ${c.font_size}px, ${c.color} con resaltado ${c.highlight}, animación ${c.animation}${c.uppercase ? ", MAYÚSCULAS" : ""}` : "no"}`,
    `- Pausas: máx. ${s.silence.max_pause_s} s${s.silence.remove_fillers ? ", quita muletillas" : ""}`,
    `- Música: volumen ${Math.round(s.audio.music_volume * 100)} %${s.audio.duck ? ", baja cuando hablas" : ""}${s.audio.beat_sync ? `, cortes al ritmo cada ${s.audio.beats_per_cut} golpes` : ""}`,
    `- Acabado: velocidad ${s.audio.speed ?? 1}x · volumen final ${s.audio.loudness_lufs === null ? "sin normalizar" : `${s.audio.loudness_lufs ?? -14} LUFS`}`
  ].join("\n");
}
