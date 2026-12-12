/** Prueba de extremo a extremo con vídeos sintéticos (ver README de pruebas). Uso: npm test -- <carpeta con media> */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { analyzeReference } from "../src/analyze.js";
import { detectBeats, BEAT_SAMPLE_RATE } from "../src/beats.js";
import { decodeAudio, probe } from "../src/ffmpeg.js";
import { buildPlan, planSummary } from "../src/plan.js";
import { renderPlan } from "../src/render.js";
import { getStyle } from "../src/styles.js";

const dir = process.argv[2] ?? "/tmp/vt/media";
const out = join(dir, "out");
const assert = (c: unknown, m: string) => { if (!c) throw new Error("FALLO: " + m); console.log("ok -", m); };

const b = detectBeats(await decodeAudio(join(dir, "music.wav"), BEAT_SAMPLE_RATE));
console.log("beats", b.bpm, b.confidence, b.beats.slice(0, 6));
assert(Math.abs(b.bpm - 120) < 3, `BPM ~120 (${b.bpm})`);

const ref = await analyzeReference(join(dir, "reference.mp4"), { transcribeSpeech: false });
console.log(ref.shots, ref.music.bpm, ref.music.cuts_on_beat_ratio, ref.cut_times);
assert(ref.shots.count >= 10 && ref.shots.count <= 13, `planos detectados ${ref.shots.count} (12 reales)`);
assert((ref.music.cuts_on_beat_ratio ?? 0) >= 0.7, `cortes al ritmo ${ref.music.cuts_on_beat_ratio}`);
assert(ref.suggested_style.audio.beat_sync, "estilo sugerido con cortes al ritmo");
for (const [i, f] of ref.frames.entries()) writeFileSync(join(dir, `ref_frame${i}.jpg`), f.jpeg);

const style = { ...ref.suggested_style, name: "test" };
const plan = await buildPlan({ paths: [join(dir, "footage.mp4")], style, musicPath: join(dir, "music.wav"), outputPath: join(dir, "voz_editado.mp4") });
console.log(planSummary(plan));
assert(plan.mode === "voz", "modo voz");
assert(Number(plan.stats.muletillas_quitadas) >= 1, `muletillas quitadas ${plan.stats.muletillas_quitadas}`);
assert(plan.duration < 21 && plan.duration > 12, `recorta pausas: ${plan.duration}s`);
assert(plan.captions.length > 5, "subtítulos generados");
const r = await renderPlan(plan, { preview: true });
const pi = await probe(r.output);
assert(Math.abs(pi.duration - plan.duration / (plan.style.audio.speed ?? 1)) < 0.4 && pi.width === 540 && pi.height === 960, `vista previa ${pi.width}x${pi.height} ${pi.duration}s en ${r.seconds}s`);
for (const [i, f] of r.frames.entries()) writeFileSync(join(dir, `voz_frame${i}.jpg`), f.jpeg);

const plan2 = await buildPlan({ paths: [join(dir, "broll.mp4"), join(dir, "reference.mp4")], style: getStyle("vlog_tranquilo"), musicPath: join(dir, "music.wav"), targetSeconds: 10, outputPath: join(dir, "montaje.mp4") });
console.log(planSummary(plan2));
assert(plan2.mode === "montaje", "modo montaje (sin voz)");
const r2 = await renderPlan(plan2, {});
const p2 = await probe(r2.output);
assert(p2.width === 1080 && p2.height === 1920 && Math.abs(p2.duration - 10) < 0.5, `montaje final ${p2.width}x${p2.height} ${p2.duration}s en ${r2.seconds}s`);
console.log("TODO OK", out);
