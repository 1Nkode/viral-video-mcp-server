/**
 * MCP del editor local: analiza vídeos de referencia, guarda estilos, planifica y renderiza ediciones.
 * Todo corre en el ordenador del usuario (ffmpeg + Whisper local); no usa ningún servidor externo.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { analyzeFootage, analyzeReference, type Frame } from "./analyze.js";
import { FFMPEG, FFPROBE, run } from "./ffmpeg.js";
import { DATA_DIR, cleanPath, hashFile } from "./paths.js";
import { buildPlan, loadPlan, planSummary } from "./plan.js";
import { renderPlan } from "./render.js";
import { findBlender, renderTemplate } from "./blender.js";
import { exportPlan } from "./exports.js";
import { complementsText, detectComplements } from "./complements.js";
import { renderOverlay, type OverlayOptions } from "./overlays.js";
import { getJob, listJobs, startJob, waitJob, type Content, type Job } from "./jobs.js";
import { buildStyleSheetHtml, imagesSheet, isVideo, listFiles, PROJECT_FOLDERS, setupProject, styleFromImages } from "./project.js";
import { TEMPLATE_IDS, TEMPLATE_INFO, type TemplateId, type TemplateParams } from "./shared/blender-templates.js";
import { getStyle, listStyles, mergeStyle, PRESETS, saveStyle, slug, styleSummary, type StyleOverrides, type StyleProfile } from "./styles.js";
import { TRANSCRIBE_MODEL } from "./transcribe.js";

export const EDITOR_NAME = "viral-video-editor";
export const EDITOR_VERSION = "0.4.0";

const color = z.string().regex(/^#?[0-9a-fA-F]{6}$/).describe("Color en hex, p. ej. #FFE600");
const styleOverridesSchema = z
  .object({
    description: z.string().optional(),
    target_duration_s: z.number().min(3).max(600).optional(),
    pace: z.object({ avg_shot_s: z.number().min(0.3).max(10).optional(), min_shot_s: z.number().min(0.2).max(10).optional(), max_shot_s: z.number().min(0.5).max(20).optional() }).optional(),
    zoom: z.object({ strength: z.number().min(0).max(0.4).optional(), frequency: z.number().min(0).max(1).optional(), mode: z.enum(["punch", "slow", "none"]).optional() }).optional(),
    captions: z
      .object({
        enabled: z.boolean().optional(),
        position: z.enum(["center", "lower", "upper"]).optional(),
        font: z.string().optional(),
        font_size: z.number().min(24).max(200).optional(),
        color: color.optional(),
        highlight: color.optional(),
        outline_color: color.optional(),
        outline: z.number().min(0).max(20).optional(),
        uppercase: z.boolean().optional(),
        words_per_line: z.number().int().min(1).max(8).optional(),
        animation: z.enum(["pop", "karaoke", "none"]).optional(),
        box: z.boolean().optional()
      })
      .optional(),
    audio: z
      .object({
        music_volume: z.number().min(0).max(1).optional(),
        duck: z.boolean().optional(),
        beat_sync: z.boolean().optional(),
        beats_per_cut: z.number().int().min(1).max(8).optional(),
        speed: z.number().min(0.75).max(1.5).optional().describe("Velocidad final sin cambiar el tono de voz (1.1–1.2 = más dinámico)"),
        loudness_lufs: z.number().min(-24).max(-8).nullable().optional().describe("Volumen final; -14 es lo habitual en redes; null = no tocar")
      })
      .optional(),
    silence: z.object({ max_pause_s: z.number().min(0.05).max(2).optional(), remove_fillers: z.boolean().optional() }).optional(),
    color: z.object({ contrast: z.number().min(0.7).max(1.5).optional(), saturation: z.number().min(0).max(2).optional(), brightness: z.number().min(-0.2).max(0.2).optional() }).optional(),
    notes: z.array(z.string()).optional()
  })
  .describe("Cambios sobre el estilo (solo los campos que quieras tocar)");

const rangeSchema = z.object({
  source: z.number().int().min(0).default(0).describe("Índice del vídeo en 'paths' (0 = el primero)"),
  start: z.number().min(0).describe("Inicio en segundos del archivo original"),
  end: z.number().min(0).describe("Fin en segundos del archivo original")
});

const pathSchema = z.string().min(1).describe("Ruta completa del archivo en este ordenador, p. ej. C:\\Users\\yo\\Videos\\clip.mp4");

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

function images(frames: Frame[]) {
  return frames.flatMap(f => [
    { type: "text" as const, text: f.label },
    { type: "image" as const, data: f.jpeg.toString("base64"), mimeType: "image/jpeg" }
  ]);
}

function text(t: string) {
  return { type: "text" as const, text: t };
}

function fail(e: unknown) {
  return { isError: true, content: [text(`Error: ${(e as Error).message}`)] };
}

const DRAFT_DIR = join(DATA_DIR, "drafts");

function jobReply(job: Job) {
  if (job.status === "terminado") return { content: (job.result ?? []) as Content[] };
  if (job.status === "error") return fail(new Error(job.error));
  const secs = Math.round((Date.now() - job.started) / 1000);
  return {
    content: [
      text(`⏳ Sigue trabajando: ${job.title} (${secs} s). Trabajo ${job.id}.\n${job.log.slice(-3).join("\n")}\nConsulta con editor_job_status job_id="${job.id}".`)
    ]
  };
}

export function createEditorServer(): McpServer {
  const server = new McpServer(
    { name: EDITOR_NAME, version: EDITOR_VERSION },
    {
      instructions: `Editor de vídeo vertical local (TikTok, Reels, Shorts). Flujo recomendado:
0) Método de carpetas: editor_setup_project crea "Vídeos para editar" (Material grabado, Referencias, Mi estilo, Resultados); editor_style_from_images saca el estilo de las imágenes de "Mi estilo"; editor_edit_folder edita todo el material y lo deja en Resultados.
1) editor_analyze_reference con un vídeo viral que guste al usuario → mira los fotogramas, rellena el estilo de subtítulos/zoom y guárdalo con editor_save_style. (O usa un estilo predefinido de editor_list_styles.)
2) editor_analyze_footage con las grabaciones → lee la transcripción y decide qué sobra (drop_ranges).
3) editor_plan_edit → si está disponible el conector "Vídeo viral", pasa el resumen a viral_council_convene / viral_council_verdict y aplica sus mejoras regenerando el plan.
4) editor_render con preview=true para revisar rápido, y luego sin preview para la versión final.
5) editor_export para llevarlo a CapCut (SRT, subtítulos transparentes, kit), DaVinci o Premiere (OTIO).
Animación: editor_blender_render renderiza plantillas de Blender (texto 3D, producto, logo, parallax, personaje) y devuelve el vídeo, que se puede usar como clip en editor_plan_edit. editor_images_to_video convierte fotos o ilustraciones en un vídeo con zoom y cortes al ritmo.
Responde al usuario en su idioma (normalmente español).`
    }
  );

  server.registerTool(
    "editor_check_setup",
    {
      title: "Comprobar instalación",
      description: "Check that ffmpeg/ffprobe work on this computer and show where styles, plans and the transcription model are stored. Call it first if anything fails.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async () => {
      const v = await run(FFMPEG, ["-version"]).catch(e => ({ code: -1, stdout: Buffer.from(""), stderr: (e as Error).message }));
      const p = await run(FFPROBE, ["-version"]).catch(e => ({ code: -1, stdout: Buffer.from(""), stderr: (e as Error).message }));
      const libass = v.code === 0 ? (await run(FFMPEG, ["-hide_banner", "-filters"])).stdout.toString().includes(" subtitles ") : false;
      return {
        content: [
          text(
            [
              `# Editor de vídeo viral ${EDITOR_VERSION}`,
              `- ffmpeg: ${v.code === 0 ? v.stdout.toString().split("\n")[0] : `NO FUNCIONA (${v.stderr.slice(0, 200)})`} · ${FFMPEG}`,
              `- ffprobe: ${p.code === 0 ? "ok" : `NO FUNCIONA (${p.stderr.slice(0, 200)})`} · ${FFPROBE}`,
              `- Subtítulos (libass): ${libass ? "sí" : "no disponible: los subtítulos no se podrán quemar"}`,
              `- Blender: ${findBlender() ?? "no encontrado (instálalo desde blender.org o indica blender_path)"}`,
              `- Transcripción: Whisper local (${TRANSCRIBE_MODEL}); se descarga una vez la primera vez que se usa`,
              `- Datos (estilos, planes, transcripciones): ${DATA_DIR}`,
              "",
              complementsText(await detectComplements())
            ].join("\n")
          )
        ]
      };
    }
  );

  server.registerTool(
    "editor_list_styles",
    {
      title: "Estilos disponibles",
      description: "List the editing styles: built-in presets (rapido_tiktok, storytime, vlog_tranquilo, tutorial_claro, anuncio_app) and the ones saved from reference videos.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async () => ({ content: [text(listStyles().map(styleSummary).join("\n\n"))] })
  );

  server.registerTool(
    "editor_analyze_reference",
    {
      title: "Analizar vídeo de referencia",
      description: `Analyze a reference video (e.g. a viral TikTok the user likes, downloaded to this computer) and extract its editing style: shot length and cut rhythm, whether cuts follow the music beat (BPM), speech speed and pauses, loudness. Returns frames (contact sheet + large frames) so YOU can read the caption style (position, font size, colors, highlight, uppercase, words per line, box) and zoom/framing.

After looking at the frames, call editor_save_style with from_reference set to this path, a name, and caption/zoom overrides that match what you saw.`,
      inputSchema: z.strictObject({
        path: pathSchema,
        transcribe: z.boolean().default(true).describe("Transcribir la voz para medir velocidad y pausas (más lento la primera vez)"),
        language: z.string().optional().describe("Idioma de la voz (es, en…); vacío = detectar")
      }),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ path, transcribe, language }) => {
      try {
        const p = cleanPath(path);
        const a = await analyzeReference(p, { transcribeSpeech: transcribe, language });
        mkdirSync(DRAFT_DIR, { recursive: true });
        writeFileSync(join(DRAFT_DIR, `${hashFile(p)}.json`), JSON.stringify(a.suggested_style, null, 2));
        const lines = [
          `# Estilo de ${p.split(/[\\/]/).pop()}`,
          `- Duración: ${a.info.duration.toFixed(1)} s · ${a.info.width}x${a.info.height}${a.info.fps ? ` · ${a.info.fps.toFixed(0)} fps` : ""}`,
          `- Planos: ${a.shots.count} · medio ${a.shots.avg_s} s (mediana ${a.shots.median_s} s, de ${a.shots.min_s} a ${a.shots.max_s} s) · ${a.shots.cuts_per_s} cortes/s · primer corte en ${a.shots.first_cut_s ?? "—"} s`,
          `- Música: ${a.music.bpm ? `${a.music.bpm} BPM (confianza ${a.music.confidence})` : "sin ritmo claro"}${a.music.cuts_on_beat_ratio !== null ? ` · ${Math.round(a.music.cuts_on_beat_ratio * 100)} % de cortes caen en el golpe` : ""}`,
          `- Voz: ${a.speech ? `${a.speech.words_per_s} palabras/s · pausas ${Math.round(a.speech.pause_ratio * 100)} % del tiempo` : "no analizada / sin voz"}`,
          a.loudness_lufs !== undefined ? `- Volumen: ${a.loudness_lufs} LUFS` : "",
          a.speech ? `- Empieza diciendo: "${a.speech.transcript_excerpt.slice(0, 160)}…"` : "",
          "",
          "## Estilo sugerido (antes de mirar los subtítulos)",
          styleSummary({ ...a.suggested_style, name: "(sin nombre)" }),
          "",
          "Mira los fotogramas: ajusta subtítulos (posición, tamaño, colores, mayúsculas, palabras por línea, caja) y zoom, y guarda con editor_save_style usando from_reference."
        ].filter(Boolean);
        return { content: [text(lines.join("\n")), ...images(a.frames)] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_save_style",
    {
      title: "Guardar estilo",
      description: "Save an editing style for reuse. Start from the last analysis of a reference video (from_reference) or from an existing style (base_style), and apply overrides (captions, zoom, pace, music…).",
      inputSchema: z.strictObject({
        name: z.string().min(1).max(48).describe("Nombre del estilo, p. ej. 'recetas_rapidas'"),
        from_reference: pathSchema.optional().describe("Vídeo de referencia ya analizado con editor_analyze_reference"),
        base_style: z.string().optional().describe("Estilo de partida si no hay referencia (p. ej. rapido_tiktok)"),
        overrides: styleOverridesSchema.optional()
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ name, from_reference, base_style, overrides }) => {
      try {
        let base: StyleProfile;
        if (from_reference) {
          const f = join(DRAFT_DIR, `${hashFile(cleanPath(from_reference))}.json`);
          if (!existsSync(f)) throw new Error("Analiza primero ese vídeo con editor_analyze_reference.");
          base = JSON.parse(readFileSync(f, "utf8")) as StyleProfile;
        } else base = getStyle(base_style ?? "rapido_tiktok");
        const style = mergeStyle(base, overrides as StyleOverrides);
        style.name = slug(name);
        if (!style.description) style.description = `Estilo ${style.name}`;
        const file = saveStyle(style);
        return { content: [text(`Guardado en ${file}\n\n${styleSummary(style)}`)] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_analyze_footage",
    {
      title: "Analizar grabaciones",
      description: "Transcribe the user's raw clips locally (Whisper) and report duration, silences and filler words, with a timestamped transcript. Use it to decide which parts to cut (drop_ranges) or keep (keep_ranges) before editor_plan_edit, e.g. to remove a repeated take or reach a target length.",
      inputSchema: z.strictObject({
        paths: z.array(pathSchema).min(1).max(20),
        language: z.string().optional().describe("Idioma de la voz (es, en…); vacío = detectar")
      }),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ paths, language }) => {
      try {
        const out: string[] = [];
        for (const [i, raw] of paths.entries()) {
          const a = await analyzeFootage(cleanPath(raw), language);
          out.push(
            `## [${i}] ${a.path.split(/[\\/]/).pop()}`,
            `- ${a.info.duration.toFixed(1)} s · ${a.info.width}x${a.info.height} · voz ${a.speech_s} s · ${a.silences.length} silencios · ${a.fillers} muletillas`
          );
          if (a.transcript_error) out.push(`- Transcripción no disponible: ${a.transcript_error}`);
          const words = a.transcript?.words ?? [];
          let line: string[] = [];
          let lineStart = 0;
          for (const [j, w] of words.entries()) {
            if (!line.length) lineStart = w.start;
            line.push(w.w);
            const next = words[j + 1];
            if (!next || /[.!?…]$/.test(w.w) || next.start - w.end > 0.6 || line.length >= 14) {
              out.push(`- ${fmt(lineStart)}–${fmt(w.end)} ${line.join(" ")}`);
              line = [];
            }
          }
          out.push("");
        }
        return { content: [text(out.join("\n"))] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_plan_edit",
    {
      title: "Planificar edición",
      description: `Build an edit plan for the user's clips in a chosen style: removes silences and filler words, places jump cuts and zooms (on the music beat when beat_sync), builds animated captions and mixes the music (ducked under the voice). Returns a plan id and a readable summary with the final timed script.

Before rendering, if the "Vídeo viral" connector is available, pass this summary to viral_council_convene / viral_council_verdict and apply its feedback by re-planning (style_overrides, drop_ranges, target_seconds). Re-planning is fast: transcripts are cached.`,
      inputSchema: z.strictObject({
        paths: z.array(pathSchema).min(1).max(20).describe("Grabaciones en el orden del montaje"),
        style: z.string().default("rapido_tiktok").describe("Nombre del estilo (editor_list_styles)"),
        style_overrides: styleOverridesSchema.optional(),
        music_path: pathSchema.optional().describe("Canción o base musical (mp3, wav, m4a…)"),
        target_seconds: z.number().min(3).max(600).optional().describe("Duración final deseada"),
        drop_ranges: z.array(rangeSchema).optional().describe("Tramos a quitar"),
        keep_ranges: z.array(rangeSchema).optional().describe("Si se indican, solo se usan estos tramos"),
        captions: z.boolean().default(true),
        language: z.string().optional(),
        output_path: pathSchema.optional().describe("Dónde guardar el vídeo final (por defecto junto al primer clip, *_editado.mp4)")
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
    },
    async a => {
      try {
        const style = mergeStyle(getStyle(a.style), a.style_overrides as StyleOverrides);
        const plan = await buildPlan({
          paths: a.paths.map(cleanPath),
          style,
          musicPath: a.music_path ? cleanPath(a.music_path) : undefined,
          targetSeconds: a.target_seconds,
          dropRanges: a.drop_ranges,
          keepRanges: a.keep_ranges,
          captions: a.captions,
          language: a.language,
          outputPath: a.output_path ? cleanPath(a.output_path) : undefined
        });
        return { content: [text(`${planSummary(plan)}\n\nSiguiente paso: editor_render con plan_id="${plan.id}" (preview=true para una vista rápida).`)] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_render",
    {
      title: "Renderizar vídeo",
      description: "Render an edit plan to a vertical 9:16 MP4 with ffmpeg on this computer. preview=true renders a fast 540x960 version for review. Returns the output path and frames of the result so you (and the audience council) can check it.",
      inputSchema: z.strictObject({
        plan_id: z.string().min(1),
        preview: z.boolean().default(false),
        output_path: pathSchema.optional()
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ plan_id, preview, output_path }) => {
      try {
        const plan = loadPlan(plan_id);
        const job = startJob(`Render ${preview ? "vista previa " : ""}del plan ${plan.id}`, async log => {
          const r = await renderPlan(plan, {
            preview,
            output: output_path ? cleanPath(output_path) : undefined,
            onProgress: (done, total) => {
              if (done % 10 === 0 || done === total) log(`plano ${done}/${total}`);
            }
          });
          return [
            text(`Vídeo ${preview ? "de vista previa " : ""}listo: ${r.output}\n- ${r.duration.toFixed(1)} s · ${r.width}x${r.height} · renderizado en ${r.seconds} s\n${preview ? "Si te gusta, renderiza sin preview para la versión final." : "Ábrelo con editor_open_file o desde la carpeta."}`),
            ...images(r.frames)
          ];
        });
        return jobReply(await waitJob(job, 45_000));
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_images_to_video",
    {
      title: "Imágenes a vídeo",
      description: "Turn the user's images (photos, illustrations, AI images, screenshots) into a vertical 9:16 video: each image gets a slow zoom (Ken Burns) and cuts land on the music beat when a song is given. Returns a plan id; render it with editor_render. Images and video clips can be mixed.",
      inputSchema: z.strictObject({
        paths: z.array(pathSchema).min(1).max(60).describe("Imágenes (y clips) en orden"),
        music_path: pathSchema.optional(),
        seconds_per_image: z.number().min(0.4).max(10).optional().describe("Sin música: segundos por imagen (por defecto según estilo)"),
        target_seconds: z.number().min(2).max(300).optional(),
        style: z.string().default("vlog_tranquilo"),
        style_overrides: styleOverridesSchema.optional(),
        output_path: pathSchema.optional()
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
    },
    async a => {
      try {
        let style = mergeStyle(getStyle(a.style), a.style_overrides as StyleOverrides);
        if (a.seconds_per_image) style = mergeStyle(style, { pace: { avg_shot_s: a.seconds_per_image, min_shot_s: Math.min(style.pace.min_shot_s, a.seconds_per_image) }, audio: { beat_sync: false } });
        const paths = a.paths.map(cleanPath);
        const target = a.target_seconds ?? (a.seconds_per_image ? a.seconds_per_image * paths.length : undefined);
        const plan = await buildPlan({ paths, style, musicPath: a.music_path ? cleanPath(a.music_path) : undefined, targetSeconds: target, outputPath: a.output_path ? cleanPath(a.output_path) : undefined, captions: false });
        return { content: [text(`${planSummary(plan)}\n\nSiguiente paso: editor_render con plan_id="${plan.id}".`)] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_blender_render",
    {
      title: "Animar con Blender",
      description: `Render a Blender animation template in the background on this computer (needs Blender 5.1+ installed; it is found automatically or via blender_path) and return the video. Opaque templates give an MP4; transparent ones (transparent=true, logo_rebote by default) give MOV ProRes 4444 + WebM with alpha + PNG frames, ready to overlay in CapCut, DaVinci or Premiere, or to use as a clip in editor_plan_edit.
Templates:
${TEMPLATE_IDS.map(id => `- ${id}: ${TEMPLATE_INFO[id].descripcion}`).join("\n")}
Use preview=true (half resolution) first. For kinetic text synced to speech, pass the caption words from an edit plan as params.words.`,
      inputSchema: z.strictObject({
        template: z.enum(TEMPLATE_IDS),
        params: z.record(z.string(), z.unknown()).default({}).describe("Parámetros de la plantilla (ver viral_blender_script o la descripción)"),
        preview: z.boolean().default(false),
        output_path: pathSchema.optional().describe("Archivo de salida sin extensión o con .mp4/.mov"),
        blender_path: pathSchema.optional().describe("Ruta de blender.exe si no se encuentra solo")
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ template, params, preview, output_path, blender_path }) => {
      try {
        const fixed = Object.fromEntries(Object.entries(params as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" && /path$|_path$/.test(k) ? cleanPath(v) : Array.isArray(v) && /paths$|layers$/.test(k) ? v.map(x => (typeof x === "string" ? cleanPath(x) : x)) : v]));
        const job = startJob(`Blender: ${template}`, async log => {
          let last = 0;
          const r = await renderTemplate(template as TemplateId, fixed as TemplateParams, {
            preview,
            output: output_path ? cleanPath(output_path) : undefined,
            blenderPath: blender_path ? cleanPath(blender_path) : undefined,
            onProgress: done => {
              if (done - last >= 15) {
                last = done;
                log(`fotograma ${done}`);
              }
            }
          });
          const info = await (await import("./ffmpeg.js")).probe(r.output);
          const frames = await (await import("./analyze.js")).sampleFrames(r.output, info.duration, { sheet: 8 });
          return [
            text(`Animación lista: ${r.output}\n- ${r.frames} fotogramas · ${info.duration.toFixed(1)} s · ${info.width}x${info.height} · ${r.seconds} s de render (Blender: ${r.blender})${r.extra.length ? `\n- También: ${r.extra.join(", ")}` : ""}\nÚsala como clip en editor_plan_edit o ábrela con editor_open_file.`),
            ...images(frames)
          ];
        });
        return jobReply(await waitJob(job, 45_000));
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_job_status",
    {
      title: "Estado de un trabajo",
      description: "Check a background job (folder edits and Blender renders run in the background when they take more than ~45 s). Returns progress, or the result when finished. Without job_id, lists recent jobs. Poll every 20–30 s; tell the user it is still working.",
      inputSchema: z.strictObject({ job_id: z.string().optional(), wait_seconds: z.number().min(0).max(50).default(25).describe("Esperar hasta N segundos por si termina") }),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ job_id, wait_seconds }) => {
      if (!job_id) {
        const all = listJobs();
        return { content: [text(all.length ? all.map(j => `- ${j.id} · ${j.title} · ${j.status}${j.log.length ? ` · ${j.log[j.log.length - 1]}` : ""}`).join("\n") : "No hay trabajos en esta sesión.")] };
      }
      const job = getJob(job_id);
      if (!job) return fail(new Error(`No existe el trabajo ${job_id} (los trabajos se pierden si se reinicia Claude).`));
      return jobReply(await waitJob(job, wait_seconds * 1000));
    }
  );

  server.registerTool(
    "editor_export",
    {
      title: "Exportar para otras apps",
      description: "Export an edit plan to finish it in another app: 'srt' subtitles (CapCut desktop/web, Premiere, DaVinci), 'otio' timeline (DaVinci Resolve, Premiere 25.6+; cuts + music), 'captions_overlay' animated captions on a transparent background (MOV ProRes 4444 + WebM VP9) to place on top in any editor, and 'capcut_kit' (folder with SRT, transparent captions, the rendered video, music and step-by-step instructions).",
      inputSchema: z.strictObject({
        plan_id: z.string().min(1),
        formats: z.array(z.enum(["srt", "otio", "captions_overlay", "capcut_kit"])).min(1).default(["capcut_kit"]),
        output_dir: pathSchema.optional()
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ plan_id, formats, output_dir }) => {
      try {
        const plan = loadPlan(plan_id);
        const r = await exportPlan(plan, formats, output_dir ? cleanPath(output_dir) : undefined);
        return { content: [text([`Exportado (${formats.join(", ")}):`, ...r.files.map(f => `- ${f}`), ...r.notes.map(n => `\n${n}`)].join("\n"))] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_setup_project",
    {
      title: "Crear carpeta de proyecto",
      description: `Create the "Vídeos para editar" project folder on this computer with subfolders: ${Object.values(PROJECT_FOLDERS).join(", ")}, plus a LEEME.txt. The user drops raw videos in Material grabado, viral references in Referencias, ~5 style images in Mi estilo; results go to Resultados. Default location: the user's Videos folder.`,
      inputSchema: z.strictObject({ path: pathSchema.optional().describe("Carpeta del proyecto (por defecto Vídeos\\Vídeos para editar)") }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ path }) => {
      try {
        const r = setupProject(path ? cleanPath(path) : undefined);
        return { content: [text([`${r.created ? "Creada" : "Ya existía"}: ${r.path}`, ...Object.values(r.folders).map(f => `- ${f}`), "", "Pon tus vídeos en bruto en «1 Material grabado» y unas 5 imágenes de tu estilo en «3 Mi estilo». Después: editor_style_from_images y editor_edit_folder."].join("\n"))] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_style_from_images",
    {
      title: "Estilo a partir de imágenes",
      description: "Build and save an editing style from a few reference images (screenshots of videos the user likes, brand images): extracts the color palette, accent color (used to highlight captions), saturation/contrast/brightness grading and warmth. Returns a sheet of the images so YOU can also read caption fonts, position, size and framing — then refine with editor_save_style (base_style = this style's name). Pass a folder (e.g. the project's 'Mi estilo') or a list of images.",
      inputSchema: z.strictObject({
        name: z.string().min(1).max(48).default("mi_estilo"),
        folder: pathSchema.optional().describe("Carpeta con las imágenes (p. ej. «3 Mi estilo»)"),
        paths: z.array(pathSchema).max(20).optional(),
        base_style: z.string().default("rapido_tiktok").describe("Estilo del que hereda ritmo, zoom y subtítulos")
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ name, folder, paths, base_style }) => {
      try {
        const imgs = paths?.length ? paths.map(cleanPath) : folder ? listFiles(cleanPath(folder), p => /\.(png|jpe?g|webp|bmp)$/i.test(p)) : [];
        const r = await styleFromImages(imgs, name, base_style);
        const sheet = await imagesSheet(imgs);
        return {
          content: [
            text([`# Estilo «${r.style.name}» guardado`, `- Paleta: ${r.palette.join(" · ")}`, `- Acento (resaltado de subtítulos): ${r.accent}`, `- Saturación media ${r.avg_saturation} · brillo ${r.avg_brightness} · contraste ${r.contrast} · tono ${r.warmth}`, "", styleSummary(r.style), "", "Mira las imágenes y, si hace falta, ajusta subtítulos (posición, tamaño, mayúsculas, palabras por línea) con editor_save_style usando base_style=\"" + r.style.name + "\"."].join("\n")),
            text(`Las ${Math.min(8, imgs.length)} imágenes de referencia:`),
            { type: "image" as const, data: sheet.toString("base64"), mimeType: "image/jpeg" }
          ]
        };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_edit_folder",
    {
      title: "Editar la carpeta",
      description: "Edit every raw video in the project's 'Material grabado' folder with a style and save the results in 'Resultados' (one edited video per raw video, or all joined into one). Optionally also exports SRT and a CapCut kit per video. Use preview=true first to check quickly. Long jobs: tell the user it may take a few minutes per video.",
      inputSchema: z.strictObject({
        project_path: pathSchema.optional().describe("Carpeta «Vídeos para editar» (por defecto la de editor_setup_project)"),
        style: z.string().default("mi_estilo"),
        style_overrides: styleOverridesSchema.optional(),
        music_path: pathSchema.optional(),
        target_seconds: z.number().min(3).max(600).optional(),
        mode: z.enum(["uno_por_video", "unir"]).default("uno_por_video"),
        preview: z.boolean().default(false),
        export: z.array(z.enum(["srt", "otio", "captions_overlay", "capcut_kit"])).default([]),
        language: z.string().optional()
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
    },
    async a => {
      try {
        const proj = setupProject(a.project_path ? cleanPath(a.project_path) : undefined);
        const videos = listFiles(proj.folders.material, isVideo);
        if (!videos.length) return fail(new Error(`No hay vídeos en ${proj.folders.material}.`));
        const style = mergeStyle(getStyle(a.style), a.style_overrides as StyleOverrides);
        const groups = a.mode === "unir" ? [videos] : videos.map(v => [v]);
        const job = startJob(`Editar ${groups.length} vídeo(s) con «${style.name}»`, async log => {
          const lines: string[] = [`# ${groups.length} vídeo(s) con el estilo «${style.name}»`];
          for (const [gi, g] of groups.entries()) {
            const name = a.mode === "unir" ? "montaje" : g[0].split(/[\\/]/).pop()!.replace(/\.[^.]+$/, "");
            log(`(${gi + 1}/${groups.length}) ${name}: analizando…`);
            const out = join(proj.folders.resultados, `${name}_editado${a.preview ? "_vista_previa" : ""}.mp4`);
            const plan = await buildPlan({ paths: g, style, musicPath: a.music_path ? cleanPath(a.music_path) : undefined, targetSeconds: a.target_seconds, language: a.language, outputPath: out });
            log(`(${gi + 1}/${groups.length}) ${name}: renderizando ${plan.segments.length} planos…`);
            const r = await renderPlan(plan, { preview: a.preview, output: out });
            lines.push(`- ✅ ${r.output} · ${r.duration.toFixed(1)} s (plan ${plan.id})${plan.warnings.length ? ` · ⚠ ${plan.warnings.join(" ")}` : ""}`);
            if (a.export.length) {
              const ex = await exportPlan(plan, a.export, proj.folders.resultados);
              lines.push(...ex.files.map(f => `   ↳ ${f}`));
            }
            log(`(${gi + 1}/${groups.length}) ${name}: listo`);
          }
          lines.push("", `Resultados en: ${proj.folders.resultados}`);
          return [text(lines.join("\n"))];
        });
        return jobReply(await waitJob(job, 45_000));
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_style_sheet",
    {
      title: "Hoja de marca",
      description: "Write a brand/style sheet (HTML) for a saved style: palette swatches, a caption preview in its font, colors and position, plus pace, zoom, color grading and audio finish. Saves it in the project's Resultados folder (or next to the styles) and returns the path; open it with editor_open_file.",
      inputSchema: z.strictObject({ style: z.string().default("mi_estilo"), output_dir: pathSchema.optional() }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ style, output_dir }) => {
      try {
        const st = getStyle(style);
        const pal = (st.notes.find(n => n.startsWith("Paleta:")) ?? "").replace("Paleta:", "").trim().split(/\s+/).filter(x => /^#[0-9A-F]{6}$/i.test(x));
        const dir = output_dir ? cleanPath(output_dir) : setupProject().folders.resultados;
        mkdirSync(dir, { recursive: true });
        const file = join(dir, `hoja_de_marca_${st.name}.html`);
        writeFileSync(file, buildStyleSheetHtml(st, pal), "utf8");
        return { content: [text(`Hoja de marca guardada: ${file}\n\n${styleSummary(st)}`)] };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_motion_overlay",
    {
      title: "Animación para arrastrar a CapCut",
      description: "Render a standalone motion graphic with a TRANSPARENT background (MOV ProRes 4444 + WebM VP9, plus a preview MP4 on grey) to drag onto any video in CapCut, DaVinci or Premiere: 'contador' (animated number from→to, e.g. +0 → 1.2M followers, with prefix/suffix), 'titulo' (words popping in one by one, last word in accent color, optional subtitle), 'barra' (progress bar filling to a percent with label). Easing: ease_out (default), ease_in, ease_in_out, rebote (overshoot), lineal.",
      inputSchema: z.strictObject({
        kind: z.enum(["contador", "titulo", "barra"]),
        text: z.string().max(120).optional().describe("Título, o etiqueta del contador/barra"),
        subtitle: z.string().max(120).optional(),
        from: z.number().optional(),
        to: z.number().optional(),
        prefix: z.string().max(10).optional(),
        suffix: z.string().max(16).optional(),
        decimals: z.number().int().min(0).max(3).optional(),
        percent: z.number().min(0).max(100).optional(),
        duration_s: z.number().min(0.5).max(30).default(3),
        anim_s: z.number().min(0.1).max(20).optional().describe("Lo que dura la animación (el resto se queda quieto)"),
        easing: z.enum(["ease_out", "ease_in", "ease_in_out", "rebote", "lineal"]).optional(),
        position: z.enum(["center", "upper", "lower"]).default("center"),
        color: color.optional(),
        accent: color.optional(),
        font: z.string().max(60).optional(),
        size: z.number().min(20).max(400).optional(),
        output_path: pathSchema.optional().describe("Ruta base sin extensión")
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async a => {
      try {
        const { output_path, ...opts } = a;
        const files = await renderOverlay(opts as OverlayOptions, output_path ? cleanPath(output_path).replace(/\.(mov|webm|mp4)$/i, "") : undefined);
        const info = await (await import("./ffmpeg.js")).probe(files[2]);
        const frames = await (await import("./analyze.js")).sampleFrames(files[2], info.duration, { sheet: 8 });
        return {
          content: [
            text(`Animación transparente lista:\n- ${files[0]} (MOV ProRes 4444, para CapCut escritorio, DaVinci, Premiere)\n- ${files[1]} (WebM con transparencia)\n- ${files[2]} (vista previa sobre gris)\nArrástrala a una pista superior y comprueba que se ve el vídeo detrás.`),
            ...images(frames)
          ]
        };
      } catch (e) {
        return fail(e);
      }
    }
  );

  server.registerTool(
    "editor_check_complements",
    {
      title: "Complementos",
      description: "Check which complementary skills and tools are installed (Remotion, HyperFrames, Embedded Captions, video-use, Blender, the public 'Vídeo viral' connector) and how to add the missing ones.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async () => ({ content: [text(complementsText(await detectComplements()))] })
  );

  server.registerTool(
    "editor_open_file",
    {
      title: "Abrir archivo",
      description: "Open a rendered video (or its folder) with the default app on this computer so the user can watch it.",
      inputSchema: z.strictObject({ path: pathSchema, folder: z.boolean().default(false).describe("Abrir la carpeta en vez del archivo") }),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ path, folder }) => {
      const p = cleanPath(path);
      if (!existsSync(p)) return fail(new Error(`No existe ${p}`));
      const target = folder ? p.replace(/[\\/][^\\/]+$/, "") : p;
      const [cmd, args] =
        process.platform === "win32" ? ["cmd", ["/c", "start", "", target]] : process.platform === "darwin" ? ["open", [target]] : ["xdg-open", [target]];
      spawn(cmd, args as string[], { detached: true, stdio: "ignore", windowsHide: true }).unref();
      return { content: [text(`Abierto: ${target}`)] };
    }
  );

  return server;
}

export { PRESETS };
