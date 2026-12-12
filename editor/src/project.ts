/**
 * Método de carpetas: "Vídeos para editar" con Material grabado / Referencias / Mi estilo / Resultados,
 * estilo a partir de imágenes (paleta y color) y edición de toda la carpeta de una vez.
 */
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join } from "node:path";
import { ffmpeg } from "./ffmpeg.js";
import { isImage } from "./paths.js";
import { getStyle, mergeStyle, saveStyle, slug, type StyleProfile } from "./styles.js";

export const PROJECT_FOLDERS = {
  material: "1 Material grabado",
  referencias: "2 Referencias",
  estilo: "3 Mi estilo",
  resultados: "4 Resultados"
} as const;

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"]);
export const isVideo = (p: string) => VIDEO_EXT.has(extname(p).toLowerCase());

export function defaultProjectPath(): string {
  const videos = join(homedir(), "Videos");
  return join(existsSync(videos) ? videos : homedir(), "Vídeos para editar");
}

export function setupProject(base = defaultProjectPath()): { path: string; folders: Record<string, string>; created: boolean } {
  const created = !existsSync(base);
  const folders: Record<string, string> = {};
  for (const [k, name] of Object.entries(PROJECT_FOLDERS)) {
    folders[k] = join(base, name);
    mkdirSync(folders[k], { recursive: true });
  }
  const readme = join(base, "LEEME.txt");
  if (!existsSync(readme)) {
    writeFileSync(
      readme,
      [
        "VÍDEOS PARA EDITAR",
        "",
        `${PROJECT_FOLDERS.material}: tus vídeos en bruto (se editan en orden alfabético).`,
        `${PROJECT_FOLDERS.referencias}: vídeos virales cuyo estilo quieres copiar (ritmo, cortes, subtítulos).`,
        `${PROJECT_FOLDERS.estilo}: unas 5 imágenes (capturas de vídeos que te gustan, tu marca, tus colores).`,
        `${PROJECT_FOLDERS.resultados}: aquí aparecen los vídeos editados, los SRT y los kits para CapCut.`,
        "",
        "Luego pide a Claude: \"Edita la carpeta Vídeos para editar con mi estilo\"."
      ].join("\r\n"),
      "utf8"
    );
  }
  return { path: base, folders, created };
}

export function listFiles(dir: string, filter: (p: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map(f => join(dir, f))
    .filter(p => statSync(p).isFile() && filter(p))
    .sort((a, b) => basename(a).localeCompare(basename(b), "es", { numeric: true }));
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

async function pixels(path: string): Promise<RGB[]> {
  const r = await ffmpeg(["-i", path, "-frames:v", "1", "-vf", "scale=48:48:force_original_aspect_ratio=decrease", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxStdout: 48 * 48 * 3 + 16 });
  const b = r.stdout;
  const out: RGB[] = [];
  for (let i = 0; i + 2 < b.length; i += 3) out.push({ r: b[i], g: b[i + 1], b: b[i + 2] });
  return out;
}

function hsv({ r, g, b }: RGB) {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const d = max - min;
  let h = 0;
  if (d) h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

const hex = ({ r, g, b }: RGB) => `#${[r, g, b].map(x => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
const luma = ({ r, g, b }: RGB) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** k-means sencillo sobre los píxeles para sacar la paleta. */
function kmeans(px: RGB[], k: number): { c: RGB; n: number }[] {
  const step = Math.max(1, Math.floor(px.length / k));
  let cent = Array.from({ length: k }, (_, i) => ({ ...px[(i * step) % px.length] }));
  let counts = new Array(k).fill(0);
  for (let it = 0; it < 12; it++) {
    const sum = Array.from({ length: k }, () => ({ r: 0, g: 0, b: 0 }));
    counts = new Array(k).fill(0);
    for (const p of px) {
      let best = 0, bd = Infinity;
      cent.forEach((c, i) => {
        const d = (c.r - p.r) ** 2 + (c.g - p.g) ** 2 + (c.b - p.b) ** 2;
        if (d < bd) { bd = d; best = i; }
      });
      sum[best].r += p.r; sum[best].g += p.g; sum[best].b += p.b;
      counts[best]++;
    }
    cent = cent.map((c, i) => (counts[i] ? { r: sum[i].r / counts[i], g: sum[i].g / counts[i], b: sum[i].b / counts[i] } : c));
  }
  return cent.map((c, i) => ({ c, n: counts[i] })).sort((a, b) => b.n - a.n);
}

export interface ImageStyleAnalysis {
  palette: string[];
  accent: string;
  avg_saturation: number;
  avg_brightness: number;
  contrast: number;
  warmth: "cálido" | "frío" | "neutro";
  style: StyleProfile;
}

/** Saca paleta, color de acento y ajustes de color de un grupo de imágenes, y construye un estilo. */
export async function styleFromImages(paths: string[], name: string, base = "rapido_tiktok"): Promise<ImageStyleAnalysis> {
  if (!paths.length) throw new Error("No hay imágenes. Pon unas 5 en la carpeta 'Mi estilo' (PNG, JPG o WEBP).");
  const all: RGB[] = [];
  for (const p of paths) all.push(...(await pixels(p)));
  const clusters = kmeans(all, 6);
  const palette = clusters.map(c => hex(c.c));
  const hs = all.map(hsv);
  const avgS = hs.reduce((a, x) => a + x.s, 0) / hs.length;
  const lum = all.map(luma);
  const avgL = lum.reduce((a, x) => a + x, 0) / lum.length;
  const sd = Math.sqrt(lum.reduce((a, x) => a + (x - avgL) ** 2, 0) / lum.length);
  const warm = all.reduce((a, p) => a + (p.r - p.b), 0) / all.length;
  // Acento: el color más saturado y luminoso con presencia mínima.
  const cand = clusters.filter(c => c.n > all.length * 0.03).map(c => ({ c: c.c, h: hsv(c.c) }));
  const accentC = (cand.length ? cand : clusters.map(c => ({ c: c.c, h: hsv(c.c) }))).sort((a, b) => b.h.s * b.h.v - a.h.s * a.h.v)[0].c;
  const accent = hsv(accentC).s > 0.25 ? hex(accentC) : "#FFE600";
  const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const style = mergeStyle(getStyle(base), {
    description: `Estilo "${name}" sacado de ${paths.length} imágenes: paleta ${palette.slice(0, 4).join(" ")}, acento ${accent}.`,
    captions: { highlight: accent, color: "#FFFFFF", outline_color: "#000000" },
    color: {
      saturation: r2(clamp(0.95 + (avgS - 0.3) * 0.8, 0.9, 1.25)),
      contrast: r2(clamp(1 + (sd - 0.22) * 0.6, 0.95, 1.15)),
      brightness: r2(clamp((avgL - 0.5) * 0.08, -0.03, 0.04))
    },
    notes: [`Paleta: ${palette.join(" ")}`, `Tono ${warm > 12 ? "cálido" : warm < -12 ? "frío" : "neutro"}`]
  });
  style.name = slug(name);
  saveStyle(style);
  return {
    palette,
    accent,
    avg_saturation: r2(avgS),
    avg_brightness: r2(avgL),
    contrast: r2(sd),
    warmth: warm > 12 ? "cálido" : warm < -12 ? "frío" : "neutro",
    style
  };
}

/** Hoja de contactos de varias imágenes (para que Claude vea tipografías, subtítulos y encuadres). */
export async function imagesSheet(paths: string[]): Promise<Buffer> {
  const inputs = paths.slice(0, 8).flatMap(p => ["-i", p]);
  const n = Math.min(8, paths.length);
  const scaled = Array.from({ length: n }, (_, i) => `[${i}:v]scale=240:426:force_original_aspect_ratio=decrease,pad=240:426:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1[s${i}]`).join(";");
  const stack = `${Array.from({ length: n }, (_, i) => `[s${i}]`).join("")}hstack=inputs=${n}`;
  const filter = n > 1 ? `${scaled};${stack}` : scaled.replace("[s0]", "");
  const r = await ffmpeg([...inputs, "-filter_complex", filter, "-frames:v", "1", "-q:v", "4", "-f", "image2", "-c:v", "mjpeg", "-"], { maxStdout: 20_000_000 });
  return r.stdout;
}

export { isImage };
