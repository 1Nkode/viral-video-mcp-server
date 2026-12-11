/**
 * Acceso a ffmpeg/ffprobe. Orden de búsqueda: variables FFMPEG_PATH / FFPROBE_PATH,
 * binarios incluidos (ffmpeg-static / ffprobe-static) y, si no, los del PATH del sistema.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function bundled(mod: string, pick: (m: unknown) => string | undefined): string | undefined {
  try {
    const p = pick(require(mod));
    return p && existsSync(p) ? p : undefined;
  } catch {
    return undefined;
  }
}

export const FFMPEG =
  process.env.FFMPEG_PATH ?? bundled("ffmpeg-static", m => m as string) ?? "ffmpeg";
export const FFPROBE =
  process.env.FFPROBE_PATH ?? bundled("ffprobe-static", m => (m as { path: string }).path) ?? "ffprobe";

export interface RunResult {
  code: number;
  stdout: Buffer;
  stderr: string;
}

export function run(bin: string, args: string[], opts: { cwd?: string; maxStdout?: number } = {}): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { cwd: opts.cwd, windowsHide: true });
    const out: Buffer[] = [];
    let size = 0;
    let err = "";
    child.stdout.on("data", (d: Buffer) => {
      size += d.length;
      if (!opts.maxStdout || size <= opts.maxStdout) out.push(d);
    });
    child.stderr.on("data", (d: Buffer) => {
      err += d.toString();
      if (err.length > 2_000_000) err = err.slice(-1_000_000);
    });
    child.on("error", e =>
      reject(new Error(`No se pudo ejecutar ${bin}: ${e.message}. Instala ffmpeg o define FFMPEG_PATH/FFPROBE_PATH.`))
    );
    child.on("close", code => resolve({ code: code ?? -1, stdout: Buffer.concat(out), stderr: err }));
  });
}

export async function ffmpeg(args: string[], opts: { cwd?: string; maxStdout?: number } = {}): Promise<RunResult> {
  const r = await run(FFMPEG, ["-hide_banner", "-nostdin", ...args], opts);
  if (r.code !== 0) {
    const tail = r.stderr.split("\n").filter(Boolean).slice(-8).join("\n");
    throw new Error(`ffmpeg falló (código ${r.code}):\n${tail}`);
  }
  return r;
}

export interface MediaInfo {
  path: string;
  duration: number;
  width?: number;
  height?: number;
  fps?: number;
  hasAudio: boolean;
  hasVideo: boolean;
  rotation: number;
}

export async function probe(path: string): Promise<MediaInfo> {
  if (!existsSync(path)) throw new Error(`No existe el archivo: ${path}`);
  const r = await run(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", path]);
  if (r.code !== 0) throw new Error(`ffprobe no pudo leer ${path}: ${r.stderr.slice(-300)}`);
  const j = JSON.parse(r.stdout.toString()) as {
    format: { duration?: string };
    streams: {
      codec_type: string;
      width?: number;
      height?: number;
      avg_frame_rate?: string;
      tags?: { rotate?: string };
      side_data_list?: { rotation?: number }[];
    }[];
  };
  const v = j.streams.find(s => s.codec_type === "video");
  const a = j.streams.find(s => s.codec_type === "audio");
  let fps: number | undefined;
  if (v?.avg_frame_rate && v.avg_frame_rate !== "0/0") {
    const [n, d] = v.avg_frame_rate.split("/").map(Number);
    fps = d ? n / d : n;
  }
  const rotation = Math.abs(Number(v?.tags?.rotate ?? v?.side_data_list?.find(s => s.rotation !== undefined)?.rotation ?? 0)) % 360;
  const swap = rotation === 90 || rotation === 270;
  return {
    path,
    duration: Number(j.format.duration ?? 0),
    width: swap ? v?.height : v?.width,
    height: swap ? v?.width : v?.height,
    fps,
    hasAudio: !!a,
    hasVideo: !!v,
    rotation
  };
}

/** Audio mono en Float32 a la frecuencia pedida (para transcripción y detección de ritmo). */
export async function decodeAudio(path: string, sampleRate: number, maxSeconds = 1800): Promise<Float32Array> {
  const r = await ffmpeg(
    ["-i", path, "-t", String(maxSeconds), "-vn", "-ac", "1", "-ar", String(sampleRate), "-f", "f32le", "-"],
    { maxStdout: maxSeconds * sampleRate * 4 + 1024 }
  );
  const buf = r.stdout;
  return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + (buf.length - (buf.length % 4))));
}
