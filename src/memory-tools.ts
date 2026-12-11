/**
 * Herramientas de memoria: registrar vídeos y estadísticas, y aprender de ellos.
 * Solo se registran cuando hay un usuario identificado y un almacén.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  compareExperiment,
  councilCalibration,
  DIMENSIONS,
  insightsByDimension,
  repostAnalysis,
  scoreVideos,
  type Dimension
} from "./learning.js";
import { PLATFORMS_ALL, type StatsInput, type Store, type VideoWithStats } from "./store.js";

type Format = "markdown" | "json";
const formatSchema = z.enum(["markdown", "json"]).default("markdown").describe("'markdown' para texto legible, 'json' para datos estructurados");

function reply(format: Format, data: object, markdown: () => string) {
  if (format === "json") {
    return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> };
  }
  return { content: [{ type: "text" as const, text: markdown() }] };
}

const statsShape = {
  views: z.number().min(0).optional().describe("Visualizaciones / reproducciones"),
  likes: z.number().min(0).optional(),
  comments: z.number().min(0).optional(),
  shares: z.number().min(0).optional().describe("Veces compartido"),
  saves: z.number().min(0).optional().describe("Guardados"),
  follows: z.number().min(0).optional().describe("Seguidores ganados con este vídeo"),
  clicks: z.number().min(0).optional().describe("Clics en enlace o descargas (anuncios)"),
  avg_watch_s: z.number().min(0).optional().describe("Tiempo medio de visualización en segundos"),
  completion_pct: z.number().min(0).max(100).optional().describe("Porcentaje que lo vio entero"),
  retention_3s_pct: z.number().min(0).max(100).optional().describe("Porcentaje que seguía viendo en el segundo 3")
};

const fmtNum = (n?: number) => (n === undefined ? "–" : n >= 1e6 ? `${(n / 1e6).toFixed(1)} M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)} k` : String(Math.round(n)));

function videoLine(v: VideoWithStats) {
  const s = v.latest;
  const when = v.published_at ? v.published_at.slice(0, 16).replace("T", " ") : "sin fecha";
  return `- **${v.title}** \`${v.id}\` · ${v.platform} · ${when}${v.experiment ? ` · prueba "${v.experiment}" (${v.variant ?? "?"})` : ""}${v.repost_of ? " · resubida" : ""}\n  ${s ? `vistas ${fmtNum(s.views)} · likes ${fmtNum(s.likes)} · compartidos ${fmtNum(s.shares)} · guardados ${fmtNum(s.saves)}${s.completion_pct !== undefined ? ` · finalización ${s.completion_pct} %` : ""}` : "sin estadísticas todavía"}`;
}

export function registerMemoryTools(server: McpServer, store: Store, userId: string) {
  const WRITE = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } as const;
  const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

  server.registerTool(
    "viral_log_video",
    {
      title: "Registrar un vídeo publicado",
      description: `Save one of the user's published videos to their private history so the server can learn what works for them (in Spanish). Optionally include its first statistics in the same call.

Use it when the user shares a published video, a screenshot of its analytics, or numbers from TikTok Studio, Instagram insights or YouTube Studio. Read the numbers from the screenshot yourself and pass them here. Mark A/B tests with experiment + variant, and re-uploads with repost_of (the original's id). Returns the new video id; use viral_update_stats to add later measurements.
Example: "Subí este reel ayer a las 21:00, hook 'Este café no debería estar bueno', 18 s, 12.400 vistas" -> platform="reels", title=..., hook_text=..., duration_s=18, published_at="2026-12-09T21:00", stats={views:12400}.`,
      inputSchema: z.strictObject({
        platform: z.enum(PLATFORMS_ALL).describe("tiktok, reels (Instagram), shorts (YouTube Shorts), youtube (vídeo largo), facebook u otra"),
        title: z.string().min(1).max(200).describe("Título o descripción corta para reconocerlo"),
        url: z.string().max(500).optional(),
        niche: z.string().max(40).optional().describe("comida, fitness, vlog, historias, educacion, anuncios_app u otro"),
        hook_text: z.string().max(300).optional().describe("Frase o texto del hook"),
        hook_type: z.string().max(40).optional().describe("romper_creencia, hueco_curiosidad, disrupcion, problema_reconocible, resultado_primero, numero_concreto u otro"),
        duration_s: z.number().min(1).max(7200).optional(),
        published_at: z.string().max(40).optional().describe("Fecha y hora LOCAL de publicación, p. ej. '2026-12-09T21:00'"),
        experiment: z.string().max(80).optional().describe("Nombre de la prueba A/B a la que pertenece, p. ej. 'cafe-hooks'"),
        variant: z.string().max(40).optional().describe("Variante dentro de la prueba, p. ej. 'A' o 'hook pregunta'"),
        repost_of: z.string().max(40).optional().describe("Id del vídeo original si es una resubida"),
        council_score: z.number().min(0).max(100).optional().describe("Potencial que le dio el consejo de audiencia antes de publicar"),
        notes: z.string().max(1000).optional(),
        stats: z.strictObject(statsShape).optional().describe("Primeras estadísticas, si ya las hay"),
        response_format: formatSchema
      }),
      annotations: WRITE
    },
    async ({ stats, response_format, ...video }) => {
      if (video.repost_of && !(await store.getVideo(userId, video.repost_of))) {
        throw new Error(`No encuentro el vídeo original "${video.repost_of}" en tu historial. Usa viral_list_my_videos para ver los ids.`);
      }
      const saved = await store.addVideo(userId, video);
      const snap = stats && Object.keys(stats).length ? await store.addStats(userId, saved.id, stats as StatsInput) : null;
      const data = { video: saved, estadisticas: snap };
      return reply(response_format, data, () =>
        `Guardado **${saved.title}** con id \`${saved.id}\`${snap ? " y sus estadísticas" : ""}. Añade nuevas mediciones con viral_update_stats (lo ideal: a las 24 h, 72 h y 7 días).`
      );
    }
  );

  server.registerTool(
    "viral_update_stats",
    {
      title: "Actualizar estadísticas de un vídeo",
      description: `Add a new statistics measurement to a video in the user's history (the latest one is used for learning). Read numbers from the user's analytics screenshots and pass them here. Get the id from viral_log_video or viral_list_my_videos.`,
      inputSchema: z.strictObject({
        video_id: z.string().min(3).max(40),
        measured_at: z.string().max(40).optional().describe("Cuándo se midió; por defecto, ahora"),
        ...statsShape,
        response_format: formatSchema
      }),
      annotations: WRITE
    },
    async ({ video_id, response_format, ...stats }) => {
      const snap = await store.addStats(userId, video_id, stats);
      if (!snap) throw new Error(`No hay ningún vídeo "${video_id}" en tu historial. Usa viral_list_my_videos para ver los ids.`);
      return reply(response_format, { video_id, estadisticas: snap }, () => `Estadísticas añadidas a \`${video_id}\` (${snap.measured_at.slice(0, 16).replace("T", " ")}).`);
    }
  );

  server.registerTool(
    "viral_list_my_videos",
    {
      title: "Mis vídeos",
      description: `List the user's saved videos, newest first, with their latest statistics. Filter by platform, niche or experiment. Paginated with limit/offset.`,
      inputSchema: z.strictObject({
        platform: z.enum(PLATFORMS_ALL).optional(),
        niche: z.string().max(40).optional(),
        experiment: z.string().max(80).optional(),
        limit: z.number().int().min(1).max(100).default(20),
        offset: z.number().int().min(0).default(0),
        response_format: formatSchema
      }),
      annotations: READ
    },
    async ({ response_format, limit, offset, ...filter }) => {
      const { total, videos } = await store.listVideos(userId, { ...filter, limit, offset });
      const next = offset + videos.length;
      const data = { total, count: videos.length, offset, videos, has_more: total > next, ...(total > next ? { next_offset: next } : {}) };
      return reply(response_format, data, () =>
        total === 0
          ? "Todavía no tienes vídeos guardados. Pásame las estadísticas de uno publicado (capturas o números) y lo registro con viral_log_video."
          : [`# Tus vídeos (${videos.length} de ${total})`, "", ...videos.map(videoLine), ...(total > next ? ["", `Hay más: llama de nuevo con offset=${next}.`] : [])].join("\n")
      );
    }
  );

  const dimensionKeys = Object.keys(DIMENSIONS) as [Dimension, ...Dimension[]];
  server.registerTool(
    "viral_my_insights",
    {
      title: "Qué funciona en mis vídeos",
      description: `Learn what works for this user from their own saved videos (in Spanish). Each video is scored against the user's median views on that platform (index 1.0 = a typical video for them), then grouped by hook type, length, time slot, weekday, platform, niche, and original vs re-upload. Groups with fewer than 3 videos are flagged as unreliable. Also reports how re-uploads did against their originals.
Use it to answer questions like "¿qué hooks me funcionan?", "¿a qué hora publico?", "¿vale la pena resubir?".`,
      inputSchema: z.strictObject({
        platform: z.enum(PLATFORMS_ALL).optional().describe("Limitar a una plataforma"),
        niche: z.string().max(40).optional(),
        dimensions: z.array(z.enum(dimensionKeys)).optional().describe("Qué variables analizar; por defecto, todas"),
        response_format: formatSchema
      }),
      annotations: READ
    },
    async ({ platform, niche, dimensions, response_format }) => {
      const { videos } = await store.listVideos(userId, { platform, niche, limit: 1000 });
      const scored = scoreVideos(videos);
      const dims = dimensions?.length ? dimensions : dimensionKeys;
      const insights = dims.map(d => insightsByDimension(scored, d));
      const reposts = repostAnalysis(scored, videos);
      const data = { videos_guardados: videos.length, videos_con_vistas: scored.length, analisis: insights, resubidas: reposts };
      return reply(response_format, data, () => {
        if (scored.length < 3) {
          return `Tienes ${videos.length} vídeos guardados y ${scored.length} con vistas. Con menos de 3 no se puede aprender nada fiable: registra más vídeos con sus estadísticas.`;
        }
        const lines = [`# Qué funciona en tus vídeos (${scored.length} con vistas)`, "Índice 1,0 = un vídeo normal para tu cuenta en esa plataforma.", ""];
        for (const ins of insights) {
          if (ins.grupos.length === 0) continue;
          lines.push(`## ${ins.nombre}`, ins.conclusion, "", "| Grupo | Vídeos | Índice | Engagement % | Finalización % |", "| --- | --- | --- | --- | --- |");
          for (const g of ins.grupos) {
            lines.push(`| ${g.grupo}${g.fiable ? "" : " *(pocos datos)*"} | ${g.videos} | ${g.indice_mediano} | ${g.engagement_mediano ?? "–"} | ${g.finalizacion_mediana ?? "–"} |`);
          }
          lines.push("");
        }
        if (reposts.pares.length) {
          lines.push("## Resubidas");
          if (reposts.resubidas_identicas_ratio_mediano !== undefined) lines.push(`- Resubidas idénticas: sacan ${reposts.resubidas_identicas_ratio_mediano}× las vistas del original (mediana).`);
          if (reposts.resubidas_con_cambios_ratio_mediano !== undefined) lines.push(`- Resubidas con cambios: sacan ${reposts.resubidas_con_cambios_ratio_mediano}× las vistas del original (mediana).`);
        }
        return lines.join("\n");
      });
    }
  );

  server.registerTool(
    "viral_compare_experiment",
    {
      title: "Resultado de una prueba A/B",
      description: `Compare the variants of one A/B test (videos logged with the same experiment name): views, index, engagement, completion, the winner and its lift over the runner-up, with a warning when the gap is small enough to be chance.`,
      inputSchema: z.strictObject({ experiment: z.string().min(1).max(80), response_format: formatSchema }),
      annotations: READ
    },
    async ({ experiment, response_format }) => {
      const { videos } = await store.listVideos(userId, { limit: 1000 });
      const r = compareExperiment(scoreVideos(videos), experiment);
      return reply(response_format, r, () =>
        r.variantes.length === 0
          ? `No hay vídeos con vistas en la prueba "${experiment}". Regístralos con viral_log_video usando experiment="${experiment}".`
          : [
              `# Prueba "${experiment}"${r.ganador ? `: gana ${r.ganador}${r.mejora_pct !== undefined ? ` (+${r.mejora_pct} %)` : ""}` : ""}`,
              "",
              "| Variante | Vistas | Índice | Engagement % | Finalización % | Hook |",
              "| --- | --- | --- | --- | --- | --- |",
              ...r.variantes.map(v => `| ${v.variante} | ${fmtNum(v.vistas)} | ${v.indice} | ${v.engagement ?? "–"} | ${v.finalizacion ?? "–"} | ${v.hook ?? "–"} |`),
              "",
              r.nota
            ].join("\n")
      );
    }
  );

  server.registerTool(
    "viral_council_calibration",
    {
      title: "¿Acierta el consejo?",
      description: `Check how well the audience council's pre-publish potential scores (council_score saved with each video) predicted the user's real results: rank correlation, a plain reading, and the three biggest misses. Needs at least 5 videos with both a council score and views.`,
      inputSchema: z.strictObject({ platform: z.enum(PLATFORMS_ALL).optional(), response_format: formatSchema }),
      annotations: READ
    },
    async ({ platform, response_format }) => {
      const { videos } = await store.listVideos(userId, { platform, limit: 1000 });
      const c = councilCalibration(scoreVideos(videos));
      return reply(response_format, c, () =>
        c.correlacion === undefined
          ? c.lectura
          : [
              `# Calibración del consejo (${c.videos} vídeos)`,
              `Correlación entre nota del consejo y resultado real: **${c.correlacion}** (1 = acierta siempre, 0 = no predice).`,
              c.lectura,
              "",
              "## Mayores fallos",
              ...(c.mayores_fallos ?? []).map(m => `- ${m.titulo}: nota ${m.nota_consejo}, índice real ${m.indice} → ${m.error}`)
            ].join("\n")
      );
    }
  );

  server.registerTool(
    "viral_delete_my_video",
    {
      title: "Borrar un vídeo de mi historial",
      description: "Permanently delete one video and all its statistics from the user's history. Confirm with the user before calling.",
      inputSchema: z.strictObject({ video_id: z.string().min(3).max(40) }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
    },
    async ({ video_id }) => {
      const ok = await store.deleteVideo(userId, video_id);
      return { content: [{ type: "text", text: ok ? `Borrado \`${video_id}\` y sus estadísticas.` : `No había ningún vídeo "${video_id}" en tu historial.` }] };
    }
  );

  server.registerTool(
    "viral_delete_all_my_data",
    {
      title: "Borrar todos mis datos",
      description: "Permanently delete ALL of the user's saved videos and statistics. Irreversible: confirm with the user first and pass confirm=true.",
      inputSchema: z.strictObject({ confirm: z.literal(true).describe("Debe ser true; confirma antes con el usuario") }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
    },
    async () => {
      const n = await store.deleteAll(userId);
      return { content: [{ type: "text", text: `Borrados ${n} vídeos y todas sus estadísticas. Tu historial está vacío.` }] };
    }
  );
}
