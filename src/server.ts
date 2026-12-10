/**
 * Fábrica del servidor MCP: registra herramientas, recursos y prompts.
 * Sin estado ni llamadas externas: funciona igual en Node, en Docker y en Cloudflare Workers.
 */
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  analyzeScript,
  buildEditPlan,
  generateHooks,
  recommendLength,
  scoreChecklist
} from "./analysis.js";
import {
  CHECKLIST,
  GUIDE_TOPICS,
  GUIDES,
  HOOK_TYPES,
  NICHES,
  PLATFORMS,
  PLAYBOOKS,
  type HookType,
  type Niche
} from "./knowledge.js";

export const SERVER_NAME = "viral-video-mcp-server";
export const SERVER_VERSION = "1.0.0";

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

const nicheSchema = z.enum(NICHES).describe(
  "Nicho del vídeo: comida, fitness, vlog (día en mi vida), historias (storytime), educacion (estudios) o anuncios_app"
);
const platformSchema = z.enum(PLATFORMS).describe("Plataforma: tiktok, reels (Instagram) o shorts (YouTube)");
const formatSchema = z.enum(["markdown", "json"]).default("markdown")
  .describe("'markdown' para texto legible, 'json' para datos estructurados");

type Format = "markdown" | "json";

/** Devuelve el resultado en el formato pedido: JSON con structuredContent, o Markdown. */
function reply(format: Format, data: object, markdown: () => string) {
  if (format === "json") {
    return {
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      structuredContent: data as Record<string, unknown>
    };
  }
  return { content: [{ type: "text" as const, text: markdown() }] };
}

const list = (items: string[]) => items.map(i => `- ${i}`).join("\n");

function playbookMarkdown(niche: Niche): string {
  const p = PLAYBOOKS[niche];
  return [
    `# Ficha de nicho: ${p.nombre}`,
    `**Duración:** ${p.duracion_s[0]}–${p.duracion_s[1]} s · **Estilo base:** ${p.estilo_base} · **Ritmo:** ${p.ritmo_por_defecto}`,
    "",
    `**Hook:** ${p.hook}`,
    "",
    "## Estructura",
    p.estructura.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    "",
    "## Edición",
    list(p.edicion),
    "",
    `**Sonido:** ${p.sonido}`,
    `**Color:** ${p.color}`,
    `**Texto en pantalla:** ${p.texto}`,
    "",
    "## Series que funcionan",
    list(p.series_que_funcionan),
    "",
    "## Errores a evitar",
    list(p.errores)
  ].join("\n");
}

export function createServer(): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  // ---------------------------------------------------------------- herramientas

  server.registerTool(
    "viral_get_niche_playbook",
    {
      title: "Ficha de nicho",
      description: `Get the 2026 short-form video playbook for one niche (content in Spanish): ideal length, base editing style, hook type, structure, editing, sound, color, on-screen text, series ideas and mistakes to avoid.

Use it first when planning a video for a niche. Niches: comida (food), fitness, vlog (day in my life), historias (storytime), educacion (study/education), anuncios_app (app ads).
Example: "¿Cómo edito un vídeo de recetas?" -> niche="comida".`,
      inputSchema: z.strictObject({ niche: nicheSchema, response_format: formatSchema }),
      annotations: READ_ONLY
    },
    async ({ niche, response_format }) =>
      reply(response_format, { nicho: niche, ...PLAYBOOKS[niche] }, () => playbookMarkdown(niche))
  );

  server.registerTool(
    "viral_recommend_length",
    {
      title: "Duración recomendada",
      description: `Recommend the video length for a platform + niche, with the hook time limit and the retention target that platform's algorithm rewards (content in Spanish).

Example: "¿Cuánto debe durar un reel de fitness?" -> platform="reels", niche="fitness".`,
      inputSchema: z.strictObject({ platform: platformSchema, niche: nicheSchema, response_format: formatSchema }),
      annotations: READ_ONLY
    },
    async ({ platform, niche, response_format }) => {
      const r = recommendLength(platform, niche);
      return reply(response_format, r, () =>
        [
          `# Duración: ${PLAYBOOKS[niche].nombre} en ${platform}`,
          `- **Rango recomendado:** ${r.rango_recomendado_s[0]}–${r.rango_recomendado_s[1]} s (objetivo ~${r.objetivo_s} s)`,
          `- **Hook antes de:** ${r.hook_limite_s} s`,
          `- **Retención objetivo:** ${r.retencion_objetivo}`,
          `- **Cuándo alargar:** ${r.cuando_alargar}`,
          `- **Algoritmo:** ${r.nota}`
        ].join("\n")
      );
    }
  );

  const hookTypeKeys = Object.keys(HOOK_TYPES) as [HookType, ...HookType[]];
  server.registerTool(
    "viral_generate_hooks",
    {
      title: "Generar hooks",
      description: `Generate opening hooks (in Spanish) for a video topic using proven 2026 hook types, ordered by fit for the niche. Each hook comes with a short on-screen text version.

The hooks are templates filled with the topic: treat them as starting points and adapt the wording to the creator's voice.
Hook types: romper_creencia, hueco_curiosidad, disrupcion, problema_reconocible, resultado_primero, numero_concreto.
Example: "Dame hooks para un vídeo sobre hacer sentadillas" -> topic="las sentadillas", niche="fitness".`,
      inputSchema: z.strictObject({
        topic: z.string().min(2).max(120).describe("Tema del vídeo en pocas palabras, p. ej. 'las sentadillas' o 'el café con hielo'"),
        niche: nicheSchema,
        count: z.number().int().min(1).max(20).default(8).describe("Número de hooks a generar"),
        hook_types: z.array(z.enum(hookTypeKeys)).max(6).optional()
          .describe("Limitar a estos tipos de hook; si se omite, se usan los que mejor encajan con el nicho"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ topic, niche, count, hook_types, response_format }) => {
      const hooks = generateHooks(topic, niche, count, hook_types);
      const data = { tema: topic, nicho: niche, hooks };
      return reply(response_format, data, () =>
        [
          `# Hooks para "${topic}" (${PLAYBOOKS[niche].nombre})`,
          "",
          ...hooks.map((h, i) => `${i + 1}. **${h.hook}**\n   Texto en pantalla: "${h.texto_en_pantalla}" · Tipo: ${h.tipo} (${h.por_que_funciona})`),
          "",
          "Adapta la frase a tu forma de hablar y di el hook en menos de 1,5 s."
        ].join("\n")
      );
    }
  );

  server.registerTool(
    "viral_analyze_script",
    {
      title: "Analizar guion",
      description: `Analyze a Spanish video script or transcript against viral short-form rules and return a 0–100 score, estimated duration, hook check, filler words, curiosity-loop count, early-reveal warning, and prioritized fixes.

Accepts raw transcripts (timestamps and [Música] tags are ignored). The analysis is heuristic: use its fixes as guidance, then rewrite the script.
Example: "Revisa este guion para un TikTok de comida: ..." -> script=<texto>, niche="comida", platform="tiktok".`,
      inputSchema: z.strictObject({
        script: z.string().min(20).max(20_000).describe("Guion o transcripción del vídeo, en español"),
        niche: nicheSchema,
        platform: platformSchema,
        words_per_second: z.number().min(1.5).max(4.5).default(2.8)
          .describe("Velocidad del habla para estimar la duración (2,8 palabras/s es un ritmo de redes; 2,3 si hablas pausado)"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ script, niche, platform, words_per_second, response_format }) => {
      const a = analyzeScript(script, niche, platform, words_per_second);
      return reply(response_format, a, () => {
        const fillers = Object.entries(a.muletillas).map(([w, n]) => `${w} (${n})`).join(", ") || "ninguna";
        return [
          `# Análisis del guion: ${a.puntuacion}/100`,
          `- **Duración estimada:** ${a.duracion_estimada_s} s (recomendado ${a.rango_recomendado_s[0]}–${a.rango_recomendado_s[1]} s)`,
          `- **Hook:** "${a.hook.texto}" (${a.hook.palabras} palabras, ~${a.hook.segundos} s, curiosidad: ${a.hook.tiene_senal_de_curiosidad ? "sí" : "no"})`,
          `- **Aperturas de bucle:** ${a.aperturas_de_bucle} (recomendado ≥ ${a.aperturas_recomendadas})`,
          `- **Muletillas:** ${fillers}`,
          `- **Revelación temprana:** ${a.revelacion_temprana ? "sí, muévela al final" : "no"}`,
          "",
          "## Qué arreglar",
          a.problemas.length
            ? a.problemas.map(p => `- **[${p.gravedad}]** ${p.problema} → ${p.como_arreglarlo}`).join("\n")
            : "- Nada grave.",
          "",
          "## Puntos fuertes",
          a.puntos_fuertes.length ? list(a.puntos_fuertes) : "- (ninguno detectado)"
        ].join("\n");
      });
    }
  );

  server.registerTool(
    "viral_build_edit_plan",
    {
      title: "Plan de edición",
      description: `Build a second-by-second edit plan (in Spanish) following the Hook–Progression–Climax structure: each segment's time range, how often to cut, what to show, sound design and on-screen text, plus niche notes.

Give bpm when editing to music: cut intervals are then snapped to beats (beat = 60/BPM s). Without bpm, cuts follow phrases.
Example: "Plan para un reel de 25 s de comida con una canción a 120 BPM" -> duration_seconds=25, niche="comida", rhythm="musica", bpm=120.`,
      inputSchema: z.strictObject({
        duration_seconds: z.number().min(5).max(180).describe("Duración final del vídeo en segundos"),
        niche: nicheSchema,
        rhythm: z.enum(["musica", "voz", "mixto"]).optional()
          .describe("Qué marca el ritmo: la música, la voz o ambos. Si se omite, se usa el del nicho"),
        bpm: z.number().int().min(50).max(200).optional().describe("BPM de la canción, si editas con música"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ duration_seconds, niche, rhythm, bpm, response_format }) => {
      const plan = buildEditPlan(duration_seconds, niche, rhythm ?? PLAYBOOKS[niche].ritmo_por_defecto, bpm);
      return reply(response_format, plan, () =>
        [
          `# Plan de edición: ${duration_seconds} s · ${PLAYBOOKS[niche].nombre} · ritmo ${plan.ritmo}${plan.bpm ? ` · ${plan.bpm} BPM (beat ${plan.beat_s} s)` : ""}`,
          "",
          "| Parte | Tiempo | Corte cada | Cortes | Qué mostrar | Sonido | Texto |",
          "| --- | --- | --- | --- | --- | --- | --- |",
          ...plan.segmentos.map(s =>
            `| ${s.parte} | ${s.inicio_s}–${s.fin_s} s | ${s.corte_cada_s} s | ~${s.cortes_aprox} | ${s.que_mostrar} | ${s.sonido} | ${s.texto} |`
          ),
          "",
          `Total aproximado: ${plan.total_cortes_aprox} cortes.`,
          "",
          "## Notas del nicho",
          list(plan.notas_del_nicho)
        ].join("\n")
      );
    }
  );

  const checklistShape = Object.fromEntries(
    CHECKLIST.map(item => [item.id, z.boolean().optional().describe(item.texto)])
  ) as Record<string, z.ZodOptional<z.ZodBoolean>>;

  server.registerTool(
    "viral_prepublish_checklist",
    {
      title: "Checklist antes de publicar",
      description: `Score a finished video against the 14-point pre-publish checklist (in Spanish). Pass true/false for each point you know; omitted points are listed as unanswered. Returns a weighted 0–100 score and the most important fix first.

Example: "Mi vídeo no tiene subtítulos y el hook dura 4 s" -> subtitulos=false, hook_rapido=false.`,
      inputSchema: z.strictObject({ ...checklistShape, response_format: formatSchema }),
      annotations: READ_ONLY
    },
    async args => {
      const { response_format, ...answers } = args as Record<string, boolean | undefined> & { response_format: Format };
      const r = scoreChecklist(answers);
      return reply(response_format, r, () =>
        [
          `# Checklist: ${r.puntuacion}/100`,
          `**Siguiente paso:** ${r.siguiente_paso}`,
          "",
          "## Falta",
          r.falta.length ? list(r.falta.map(f => `${f.texto} (peso ${f.peso})`)) : "- Nada",
          "",
          "## Cumple",
          r.cumple.length ? list(r.cumple) : "- (nada marcado)",
          ...(r.sin_responder.length ? ["", "## Sin responder", list(r.sin_responder)] : [])
        ].join("\n")
      );
    }
  );

  server.registerTool(
    "viral_get_guide",
    {
      title: "Guía de edición",
      description: `Get one section of the viral video editing guide (Spanish, Markdown). Topics:
- reglas_de_oro: the 10 core rules
- estructura_hpc: Hook–Progression–Climax and hook types
- ritmo_y_sonido: cutting to BPM or voice, cut speeds, sound design
- estilos_de_edicion: the 11 editing aesthetics of 2026
- animacion: animation principles, easing curves, CapCut recipes
- color: color correction and grading for phones
- audio: loudness (-14 LUFS), voice, music rights
- exportacion: export settings per platform
- blender: Blender for video, official MCP, 3D text over footage
- ia_video: AI video generators and what each is best at`,
      inputSchema: z.strictObject({ topic: z.enum(GUIDE_TOPICS).describe("Sección de la guía") }),
      annotations: READ_ONLY
    },
    async ({ topic }) => ({ content: [{ type: "text", text: GUIDES[topic] }] })
  );

  // ---------------------------------------------------------------- recursos

  for (const topic of GUIDE_TOPICS) {
    server.registerResource(
      `guia-${topic}`,
      `viral://guia/${topic}`,
      { title: `Guía: ${topic.replaceAll("_", " ")}`, mimeType: "text/markdown" },
      async uri => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: GUIDES[topic] }] })
    );
  }
  for (const niche of NICHES) {
    server.registerResource(
      `nicho-${niche}`,
      `viral://nicho/${niche}`,
      { title: `Ficha de nicho: ${PLAYBOOKS[niche].nombre}`, mimeType: "text/markdown" },
      async uri => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: playbookMarkdown(niche) }] })
    );
  }

  // ---------------------------------------------------------------- prompts

  server.registerPrompt(
    "crear_video_viral",
    {
      title: "Crear un vídeo viral paso a paso",
      description: "Guía completa: ficha del nicho, duración, hooks, guion y plan de edición",
      argsSchema: z.object({
        tema: z.string().describe("De qué trata el vídeo"),
        nicho: nicheSchema,
        plataforma: platformSchema
      })
    },
    async ({ tema, nicho, plataforma }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Quiero crear un vídeo viral sobre "${tema}" para ${plataforma}, nicho ${nicho}. Hazlo en este orden:
1. Usa viral_get_niche_playbook y viral_recommend_length para fijar estilo y duración.
2. Usa viral_generate_hooks y elige los 3 mejores, explicando por qué.
3. Escribe un guion con estructura Hook–Progresión–Clímax y revísalo con viral_analyze_script; corrígelo hasta superar 80/100.
4. Usa viral_build_edit_plan con la duración final y preséntame el plan de edición.
Responde en español.`
          }
        }
      ]
    })
  );

  server.registerPrompt(
    "revisar_mi_video",
    {
      title: "Revisar un vídeo antes de publicar",
      description: "Analiza un guion o transcripción y pasa el checklist de publicación",
      argsSchema: z.object({
        guion: z.string().describe("Guion o transcripción del vídeo"),
        nicho: nicheSchema,
        plataforma: platformSchema
      })
    },
    async ({ guion, nicho, plataforma }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Revisa mi vídeo de ${nicho} para ${plataforma}. Analiza el guion con viral_analyze_script, dime los 3 cambios más importantes con el texto reescrito, y después hazme las preguntas que falten para completar viral_prepublish_checklist. Responde en español.

Guion:
${guion}`
          }
        }
      ]
    })
  );

  return server;
}
