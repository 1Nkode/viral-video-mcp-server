/**
 * Render del plan con ffmpeg en dos pasadas:
 *  1) cada plano se recorta, se encuadra en vertical y se le aplica su zoom (archivos temporales);
 *  2) se unen, se aplican color y subtítulos y se mezcla la música (bajando cuando hablas).
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sampleFrames, type Frame } from "./analyze.js";
import { buildAss } from "./captions.js";
import { ffmpeg, probe } from "./ffmpeg.js";
import type { EditPlan } from "./plan.js";
import { isImage } from "./paths.js";

const even = (n: number) => Math.max(2, Math.ceil(n / 2) * 2);

export interface RenderResult {
  output: string;
  duration: number;
  width: number;
  height: number;
  seconds: number;
  frames: Frame[];
}

export async function renderPlan(plan: EditPlan, opts: { preview?: boolean; output?: string; onProgress?: (done: number, total: number) => void } = {}): Promise<RenderResult> {
  const t0 = Date.now();
  const preview = !!opts.preview;
  const W = preview ? 540 : plan.canvas.width;
  const H = preview ? 960 : plan.canvas.height;
  const fps = plan.canvas.fps;
  const output = opts.output ?? (preview ? plan.output_path.replace(/\.mp4$/i, "_vista_previa.mp4") : plan.output_path);
  const dir = mkdtempSync(join(tmpdir(), "vve-render-"));
  const clipVolume = plan.mode === "montaje" && plan.music ? 0.12 : 1;
  try {
    const list: string[] = [];
    const total = plan.segments.length;
    for (const [i, seg] of plan.segments.entries()) {
      const src = plan.sources[seg.src];
      const d = Math.max(0.05, seg.end - seg.start);
      let vf: string;
      if (Math.abs(seg.zoom_end - seg.zoom) > 0.001) {
        const z = `(${seg.zoom}+(${seg.zoom_end}-${seg.zoom})*t/${d.toFixed(3)})`;
        vf = `scale=w='2*trunc(${W}*${z}/2)':h='2*trunc(${H}*${z}/2)':force_original_aspect_ratio=increase:eval=frame,crop=${W}:${H}`;
      } else {
        vf = `scale=${even(W * seg.zoom)}:${even(H * seg.zoom)}:force_original_aspect_ratio=increase,crop=${W}:${H}`;
      }
      vf += `,setsar=1,fps=${fps},format=yuv420p`;
      const out = join(dir, `s${String(i).padStart(4, "0")}.mp4`);
      const fadeOut = Math.max(0, d - 0.02).toFixed(3);
      const af = `aresample=48000,aformat=channel_layouts=stereo,volume=${clipVolume},afade=t=in:d=0.01,afade=t=out:st=${fadeOut}:d=0.02`;
      const still = isImage(src.path);
      const args = still ? ["-loop", "1", "-framerate", String(fps), "-t", d.toFixed(3), "-i", src.path] : ["-ss", seg.start.toFixed(3), "-i", src.path];
      if (!src.hasAudio || still) args.push("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo");
      args.push(
        "-t", d.toFixed(3),
        "-map", "0:v:0", "-map", src.hasAudio && !still ? "0:a:0" : "1:a:0",
        "-vf", vf, "-af", af,
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", preview ? "26" : "16",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-y", out
      );
      await ffmpeg(args);
      list.push(`file '${out.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`);
      opts.onProgress?.(i + 1, total + 1);
    }
    writeFileSync(join(dir, "list.txt"), list.join("\n"));

    const D = plan.duration;
    const c = plan.style.color;
    const vChain: string[] = [`eq=contrast=${c.contrast}:saturation=${c.saturation}:brightness=${c.brightness}`];
    if (plan.captions.length && plan.style.captions.enabled) {
      writeFileSync(join(dir, "captions.ass"), buildAss(plan.captions, plan.style.captions, W, H));
      vChain.push("subtitles=captions.ass");
    }
    const args = ["-f", "concat", "-safe", "0", "-i", "list.txt"];
    let filter = `[0:v]${vChain.join(",")}[v]`;
    if (plan.music) {
      if (plan.music.loop) args.push("-stream_loop", "-1");
      args.push("-ss", plan.music.offset.toFixed(3), "-i", plan.music.path);
      const fadeSt = Math.max(0, D - 1.2).toFixed(3);
      filter += `;[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${D.toFixed(3)},asetpts=PTS-STARTPTS,volume=${plan.music.volume},afade=t=out:st=${fadeSt}:d=1.2[m]`;
      if (plan.music.duck) {
        filter += `;[0:a]asplit=2[va][vs];[m][vs]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[md];[va][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]`;
      } else {
        filter += `;[0:a][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]`;
      }
    } else {
      filter += `;[0:a]alimiter=limit=0.95[a]`;
    }
    args.push(
      "-filter_complex", filter, "-map", "[v]", "-map", "[a]", "-t", D.toFixed(3),
      "-c:v", "libx264", "-preset", preview ? "ultrafast" : "veryfast", "-crf", preview ? "28" : "20",
      "-pix_fmt", "yuv420p", "-r", String(fps),
      "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-y", output
    );
    await ffmpeg(args, { cwd: dir });
    opts.onProgress?.(total + 1, total + 1);
    const info = await probe(output);
    const frames = await sampleFrames(output, info.duration, { sheet: 12, big: [Math.min(0.8, info.duration / 3)] });
    return { output, duration: info.duration, width: W, height: H, seconds: Math.round((Date.now() - t0) / 100) / 10, frames };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
