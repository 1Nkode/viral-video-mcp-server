/**
 * Render de plantillas de Blender en segundo plano (blender -b) y montaje del resultado con ffmpeg.
 * Busca Blender en BLENDER_PATH, en las rutas habituales de Windows/Mac/Linux o en el PATH.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { ffmpeg } from "./ffmpeg.js";
import { DATA_DIR } from "./paths.js";
import { buildBlenderScript, type TemplateId, type TemplateParams } from "./shared/blender-templates.js";

function versionKey(name: string): number[] {
  return (name.match(/\d+/g) ?? []).map(Number);
}

export function findBlender(explicit?: string): string | undefined {
  const cands: string[] = [];
  if (explicit) cands.push(explicit);
  if (process.env.BLENDER_PATH) cands.push(process.env.BLENDER_PATH);
  if (process.platform === "win32") {
    for (const root of [process.env.ProgramFiles ?? "C:\\Program Files", "C:\\Program Files", join(homedir(), "AppData", "Local", "Programs")]) {
      const base = join(root, "Blender Foundation");
      if (!existsSync(base)) continue;
      const dirs = readdirSync(base).filter(d => d.toLowerCase().startsWith("blender")).sort((a, b) => {
        const va = versionKey(a), vb = versionKey(b);
        for (let i = 0; i < Math.max(va.length, vb.length); i++) if ((va[i] ?? 0) !== (vb[i] ?? 0)) return (vb[i] ?? 0) - (va[i] ?? 0);
        return 0;
      });
      for (const d of dirs) cands.push(join(base, d, "blender.exe"));
    }
    const steam = "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Blender\\blender.exe";
    cands.push(steam);
  } else if (process.platform === "darwin") {
    cands.push("/Applications/Blender.app/Contents/MacOS/Blender");
  } else {
    cands.push("/usr/bin/blender", "/usr/local/bin/blender", "/snap/bin/blender");
  }
  return cands.find(c => existsSync(c)) ?? (process.platform === "win32" ? undefined : "blender");
}

export interface BlenderRenderResult {
  output: string;
  frames: number;
  seconds: number;
  blender: string;
  extra: string[];
}

function runBlender(bin: string, script: string, onFrame?: (n: number) => void): Promise<{ code: number; log: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, ["-b", "--factory-startup", "-noaudio", "-P", script], { windowsHide: true });
    let log = "";
    const eat = (d: Buffer) => {
      const s = d.toString();
      log += s;
      if (log.length > 400_000) log = log.slice(-200_000);
      for (const m of s.matchAll(/Fra:(\d+)/g)) onFrame?.(Number(m[1]));
    };
    child.stdout.on("data", eat);
    child.stderr.on("data", eat);
    child.on("error", e => reject(new Error(`No se pudo abrir Blender (${bin}): ${e.message}. Instálalo desde blender.org o indica blender_path.`)));
    child.on("close", code => resolve({ code: code ?? -1, log }));
  });
}

/**
 * Renderiza una plantilla a PNG y la monta: MP4 si es opaca; si es transparente, MOV ProRes 4444 + WebM VP9 (+ los PNG).
 */
export async function renderTemplate(
  template: TemplateId,
  params: TemplateParams,
  opts: { output?: string; blenderPath?: string; preview?: boolean; onProgress?: (done: number, total: number) => void } = {}
): Promise<BlenderRenderResult> {
  const t0 = Date.now();
  const bin = findBlender(opts.blenderPath);
  if (!bin) throw new Error("No encuentro Blender. Instálalo (blender.org, versión 5.1 o superior) o indica blender_path con la ruta de blender.exe.");
  const dir = mkdtempSync(join(tmpdir(), "vve-blender-"));
  const framesDir = join(dir, "frames");
  const outDir = join(DATA_DIR, "renders");
  mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const transparent = !!(params.transparent ?? (template === "logo_rebote"));
  const base = opts.output ? opts.output.replace(/\.(mp4|mov|webm)$/i, "") : join(outDir, `${template}_${stamp}`);
  try {
    const p: TemplateParams = {
      ...params,
      transparent,
      render: true,
      output: framesDir,
      output_format: "png",
      resolution_percent: params.resolution_percent ?? (opts.preview ? 50 : 100)
    };
    const script = join(dir, "plantilla.py");
    writeFileSync(script, buildBlenderScript(template, p));
    let total = 0;
    const r = await runBlender(bin, script, n => {
      total = Math.max(total, n);
      opts.onProgress?.(n, Math.max(n + 1, total + 1));
    });
    const ok = r.log.includes("PLANTILLA_OK");
    if (r.code !== 0 || !ok) {
      const err = r.log.split("\n").filter(l => /Error|Exception|Traceback|line \d+/.test(l)).slice(-8).join("\n");
      throw new Error(`Blender falló (código ${r.code}).\n${err || r.log.slice(-800)}`);
    }
    const frames = existsSync(framesDir) ? readdirSync(framesDir).filter(f => f.endsWith(".png")).sort() : [];
    if (!frames.length) throw new Error("Blender no generó fotogramas.");
    const fps = Number(params.fps ?? (template === "lienzo_2d" ? 24 : 30));
    const first = Number(frames[0].match(/(\d+)\.png$/)?.[1] ?? 1);
    const input = ["-framerate", String(fps), "-start_number", String(first), "-i", join(framesDir, "frame_%04d.png")];
    const extra: string[] = [];
    let output: string;
    if (transparent) {
      output = `${base}.mov`;
      await ffmpeg([...input, "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-y", output]);
      await ffmpeg([...input, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "4M", "-auto-alt-ref", "0", "-y", `${base}.webm`]);
      extra.push(`${base}.webm`);
      const pngDir = `${base}_png`;
      mkdirSync(pngDir, { recursive: true });
      for (const f of frames) {
        const { copyFileSync } = await import("node:fs");
        copyFileSync(join(framesDir, f), join(pngDir, f));
      }
      extra.push(pngDir);
    } else {
      output = `${base}.mp4`;
      await ffmpeg([...input, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-y", output]);
    }
    return { output, frames: frames.length, seconds: Math.round((Date.now() - t0) / 100) / 10, blender: bin, extra };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
