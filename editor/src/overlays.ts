/**
 * Animaciones sueltas con fondo transparente para arrastrar a CapCut, DaVinci o Premiere:
 * contadores, títulos y barras de progreso, con curvas de animación (easing).
 * Se dibujan con ASS (libass, igual que los subtítulos) sobre un lienzo transparente.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assColor } from "./captions.js";
import { ffmpeg } from "./ffmpeg.js";
import { DATA_DIR } from "./paths.js";

export type Easing = "ease_out" | "ease_in" | "ease_in_out" | "rebote" | "lineal";
export type OverlayKind = "contador" | "titulo" | "barra";

export interface OverlayOptions {
  kind: OverlayKind;
  text?: string;
  subtitle?: string;
  from?: number;
  to?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  percent?: number;
  duration_s?: number;
  anim_s?: number;
  easing?: Easing;
  position?: "center" | "upper" | "lower";
  color?: string;
  accent?: string;
  font?: string;
  size?: number;
  width?: number;
  height?: number;
  fps?: number;
}

const W0 = 1080, H0 = 1920;

function ease(e: Easing, p: number): number {
  p = Math.min(1, Math.max(0, p));
  switch (e) {
    case "ease_in": return p * p * p;
    case "ease_out": return 1 - Math.pow(1 - p, 3);
    case "ease_in_out": return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    case "rebote": { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
    default: return p;
  }
}

/** Parámetro de aceleración de \t en ASS: <1 frena al final (ease out), >1 arranca lento (ease in). */
const accel = (e: Easing) => (e === "ease_out" || e === "rebote" ? 0.4 : e === "ease_in" ? 2.5 : 1);

function ts(t: number): string {
  const cs = Math.max(0, Math.round(t * 100));
  return `${Math.floor(cs / 360000)}:${String(Math.floor((cs % 360000) / 6000)).padStart(2, "0")}:${String(Math.floor((cs % 6000) / 100)).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`;
}

function fmtNumber(v: number, decimals: number): string {
  const s = v.toFixed(decimals);
  const [int, dec] = s.split(".");
  const withSep = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec ? `${withSep},${dec}` : withSep;
}

const esc = (s: string) => s.replace(/[{}\\]/g, "");

export function buildOverlayAss(o: OverlayOptions): { ass: string; duration: number } {
  const W = o.width ?? W0, H = o.height ?? H0;
  const k = H / H0;
  const D = o.duration_s ?? 3;
  const A = Math.min(D, o.anim_s ?? (o.kind === "contador" ? 1.6 : o.kind === "barra" ? 1.4 : 0.5));
  const e = o.easing ?? (o.kind === "titulo" ? "rebote" : "ease_out");
  const color = assColor(o.color ?? "#FFFFFF");
  const accent = assColor(o.accent ?? "#FFE600");
  const font = o.font ?? "Arial Black";
  const size = Math.round((o.size ?? (o.kind === "contador" ? 190 : o.kind === "titulo" ? 120 : 64)) * k);
  const yc = o.position === "upper" ? H * 0.28 : o.position === "lower" ? H * 0.7 : H * 0.48;
  const cx = W / 2;
  const head = `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,${font},${size},${color},${accent},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,${Math.round(6 * k)},${Math.round(4 * k)},5,0,0,0,1
Style: Sub,${font},${Math.round(size * (o.kind === "barra" ? 0.85 : 0.38))},${color},${accent},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,${Math.round(4 * k)},${Math.round(3 * k)},5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const ev: string[] = [];
  const ms = Math.round(A * 1000);
  if (o.kind === "contador") {
    const from = o.from ?? 0, to = o.to ?? 100, dec = o.decimals ?? 0;
    const fps = o.fps ?? 30;
    const n = Math.ceil(D * fps);
    for (let i = 0; i < n; i++) {
      const t = i / fps;
      const v = from + (to - from) * ease(e, t / A);
      const pop = i === 0 ? `{\\fscx70\\fscy70\\t(0,${Math.min(250, ms)},0.4,\\fscx100\\fscy100)}` : "";
      const last = Math.abs(t - A) < 1 / fps ? `{\\fscx112\\fscy112\\t(0,120,\\fscx100\\fscy100)}` : "";
      ev.push(`Dialogue: 0,${ts(t)},${ts(Math.min(D, t + 1 / fps))},Main,,0,0,0,,{\\pos(${cx},${Math.round(yc)})}${pop}${last}${esc(o.prefix ?? "")}{\\c${accent}}${fmtNumber(v, dec)}{\\c${color}}${esc(o.suffix ?? "")}`);
    }
    if (o.text) ev.push(`Dialogue: 0,${ts(0.15)},${ts(D)},Sub,,0,0,0,,{\\pos(${cx},${Math.round(yc + size * 0.85)})\\alpha&HFF&\\t(0,300,\\alpha&H00&)}${esc(o.text)}`);
  } else if (o.kind === "titulo") {
    const words = (o.text ?? "TÍTULO").split(/\s+/).filter(Boolean);
    const per = words.length <= 3 ? 1 : 2;
    const lines: string[][] = [];
    for (let i = 0; i < words.length; i += per) lines.push(words.slice(i, i + per));
    const step = Math.min(220, Math.round((A * 1000) / Math.max(1, words.length)));
    const lh = size * 1.08;
    let wi = 0;
    lines.forEach((lw, li) => {
      const y = yc - ((lines.length - 1) / 2 - li) * lh;
      const parts = lw.map(w => {
        const st = wi * step;
        const isAccent = wi === words.length - 1 && words.length > 1;
        wi++;
        const anim =
          e === "rebote"
            ? `\\t(${st},${st + 140},0.5,\\alpha&H00&\\fscx118\\fscy118)\\t(${st + 140},${st + 260},1.5,\\fscx100\\fscy100)`
            : `\\t(${st},${st + Math.max(160, step)},${accel(e)},\\alpha&H00&\\fscx100\\fscy100)`;
        return `{\\alpha&HFF&\\fscx${e === "lineal" ? 100 : 40}\\fscy${e === "lineal" ? 100 : 40}${anim}${isAccent ? `\\c${accent}` : `\\c${color}`}}${esc(w)}`;
      });
      ev.push(`Dialogue: ${li},${ts(0)},${ts(D)},Main,,0,0,0,,{\\pos(${cx},${Math.round(y)})}${parts.join(" ")}`);
    });
    if (o.subtitle) ev.push(`Dialogue: 9,${ts(A)},${ts(D)},Sub,,0,0,0,,{\\pos(${cx},${Math.round(yc + (lines.length / 2) * lh + size * 0.15)})\\alpha&HFF&\\t(0,250,\\alpha&H00&)}${esc(o.subtitle)}`);
  } else {
    const pct = Math.min(100, Math.max(0, o.percent ?? 75));
    const bw = Math.round(W * 0.76), bh = Math.round(56 * k), x0 = Math.round((W - bw) / 2), y0 = Math.round(yc);
    const rect = (w: number, h: number) => `m 0 0 l ${w} 0 ${w} ${h} 0 ${h}`;
    ev.push(`Dialogue: 0,${ts(0)},${ts(D)},Main,,0,0,0,,{\\an7\\pos(${x0},${y0})\\p1\\bord0\\shad0\\1c&H404040&\\1a&H40&}${rect(bw, bh)}`);
    const fillW = Math.round((bw * pct) / 100);
    ev.push(`Dialogue: 1,${ts(0)},${ts(D)},Main,,0,0,0,,{\\an7\\pos(${x0},${y0})\\p1\\bord0\\shad0\\1c${accent}\\fscx0\\t(150,${150 + ms},${accel(e)},\\fscx100)}${rect(fillW, bh)}`);
    const fps = o.fps ?? 30;
    const n = Math.ceil(D * fps);
    for (let i = 0; i < n; i++) {
      const t = i / fps;
      const v = pct * ease(e, (t - 0.15) / A);
      ev.push(`Dialogue: 2,${ts(t)},${ts(Math.min(D, t + 1 / fps))},Sub,,0,0,0,,{\\an9\\pos(${x0 + bw},${y0 - Math.round(12 * k)})}${Math.round(Math.max(0, v))} %`);
    }
    if (o.text) ev.push(`Dialogue: 2,${ts(0)},${ts(D)},Sub,,0,0,0,,{\\an1\\pos(${x0},${y0 - Math.round(12 * k)})}${esc(o.text)}`);
  }
  return { ass: head + ev.join("\n") + "\n", duration: D };
}

export async function renderOverlay(o: OverlayOptions, outBase?: string): Promise<string[]> {
  const { ass, duration } = buildOverlayAss(o);
  const W = o.width ?? W0, H = o.height ?? H0, fps = o.fps ?? 30;
  const dir = mkdtempSync(join(tmpdir(), "vve-mg-"));
  const outDir = join(DATA_DIR, "renders");
  mkdirSync(outDir, { recursive: true });
  const base = outBase ?? join(outDir, `${o.kind}_${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`);
  try {
    writeFileSync(join(dir, "mg.ass"), ass);
    const src = ["-f", "lavfi", "-i", `color=c=black@0.0:s=${W}x${H}:r=${fps}:d=${duration.toFixed(3)},format=rgba`];
    const vf = "subtitles=mg.ass:alpha=1";
    await ffmpeg([...src, "-vf", vf, "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-y", `${base}.mov`], { cwd: dir });
    await ffmpeg([...src, "-vf", vf, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "2M", "-auto-alt-ref", "0", "-y", `${base}.webm`], { cwd: dir });
    // Vista previa sobre fondo gris para revisar
    await ffmpeg(["-i", `${base}.mov`, "-f", "lavfi", "-i", `color=c=0x555555:s=${W}x${H}:r=${fps}:d=${duration.toFixed(3)}`, "-filter_complex", "[1:v][0:v]overlay=format=auto", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-y", `${base}_vista_previa.mp4`]);
    return [`${base}.mov`, `${base}.webm`, `${base}_vista_previa.mp4`];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
