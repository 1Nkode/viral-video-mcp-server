/** Prueba: imágenes a vídeo, plantillas de Blender en segundo plano y exportaciones. */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderTemplate } from "../src/blender.js";
import { exportPlan } from "../src/exports.js";
import { probe } from "../src/ffmpeg.js";
import { buildPlan, planSummary } from "../src/plan.js";
import { renderPlan } from "../src/render.js";
import { getStyle } from "../src/styles.js";

const media = process.argv[2] ?? "/tmp/vt/media";
const imgs = process.argv[3] ?? "/tmp/bt";
const assert = (c: unknown, m: string) => { if (!c) throw new Error("FALLO: " + m); console.log("ok -", m); };

// 1) Imágenes a vídeo al ritmo
const ip = await buildPlan({ paths: [`${imgs}/fondo.png`, `${imgs}/frente.png`, `${imgs}/logo.png`, `${media}/broll.mp4`], style: getStyle("vlog_tranquilo"), musicPath: `${media}/music.wav`, captions: false, outputPath: `${media}/fotos.mp4` });
console.log(planSummary(ip));
assert(ip.mode === "montaje" && ip.segments.length >= 4, `plan de imágenes (${ip.segments.length} planos, ${ip.duration}s)`);
assert(ip.segments.slice(0, 3).every(s => s.zoom !== s.zoom_end), "Ken Burns en las imágenes");
const ir = await renderPlan(ip, { preview: true });
const ii = await probe(ir.output);
assert(Math.abs(ii.duration - ip.duration) < 0.4, `vídeo de imágenes ${ii.duration}s en ${ir.seconds}s`);

// 2) Plantillas de Blender en segundo plano
const t = await renderTemplate("texto_cinetico", { engine: "BLENDER_WORKBENCH", resolution_percent: 20, words: [{ w: "hola", start: 0, end: 0.4 }, { w: "mundo", start: 0.4, end: 0.9 }] }, {});
const ti = await probe(t.output);
assert(t.output.endsWith(".mp4") && ti.duration > 1, `texto cinético mp4 ${ti.duration}s (${t.frames} fotogramas)`);
const l = await renderTemplate("logo_rebote", { engine: "BLENDER_WORKBENCH", resolution_percent: 20, duration_s: 1.5, image_path: `${imgs}/logo.png` }, {});
const pix = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "csv=p=0", l.output]).toString().trim();
assert(l.output.endsWith(".mov") && pix.startsWith("yuva"), `logo transparente ${pix}`);
assert(l.extra.some(e => e.endsWith(".webm")) && l.extra.some(e => e.endsWith("_png")), "también WebM y PNG");

// 3) Exportaciones de un plan con voz
const vp = await buildPlan({ paths: [`${media}/footage.mp4`], style: getStyle("rapido_tiktok"), musicPath: `${media}/music.wav`, outputPath: `${media}/exp_editado.mp4` });
await renderPlan(vp, { preview: true, output: vp.output_path });
const ex = await exportPlan(vp, ["srt", "otio", "captions_overlay", "capcut_kit"]);
console.log(ex.files.join("\n"));
const srt = readFileSync(ex.files.find(f => f.endsWith("exp_editado.srt"))!, "utf8");
assert(/^1\n00:00:00,\d{3} --> 00:00:0\d,\d{3}\n/.test(srt), "SRT válido");
const otioFile = ex.files.find(f => f.endsWith(".otio"))!;
const v = execFileSync("python3", ["-c", `import opentimelineio as o,sys;t=o.adapters.read_from_file(sys.argv[1]);print(len(t.video_tracks()[0]), len(t.audio_tracks()), round(t.duration().to_seconds(),2))`, otioFile]).toString().trim();
console.log("otio:", v);
assert(v.split(" ")[0] === String(vp.segments.length) && v.split(" ")[1] === "1", "OTIO se lee con opentimelineio");
const mov = ex.files.find(f => f.endsWith("_subtitulos.mov"))!;
execFileSync("ffmpeg", ["-v", "error", "-ss", "2", "-i", mov, "-frames:v", "1", "-y", "/tmp/bt/ovl.png"]);
const alpha = execFileSync("python3", ["-c", "from PIL import Image;im=Image.open('/tmp/bt/ovl.png');a=im.getchannel('A');print(im.mode,a.getextrema())"]).toString().trim();
console.log("alfa:", alpha);
assert(alpha.includes("RGBA") && alpha.includes("(0, 255)"), "subtítulos con transparencia real");
assert(existsSync(join(`${media}`, "exp_editado_kit_capcut", "LEEME.txt")), "kit de CapCut");
console.log("TODO OK");
