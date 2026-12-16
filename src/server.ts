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
import { registerAnimationTools } from "./animation-tools.js";
import { registerStudioTools } from "./studio-tools.js";
import { TOOL_NUDGES } from "./connectors.js";
import { registerMemoryTools } from "./memory-tools.js";
import type { Store } from "./store.js";
import { registerRobloxTools, type KbSource } from "./kb.js";
import { councilVerdict, getPersonas, GOAL_LABELS, GOALS, RUBRIC, type Persona } from "./council.js";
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
export const SERVER_VERSION = "2.3.0";

export interface ServerOptions {
  /** Almacén de vídeos; si falta, no se registran las herramientas de memoria. */
  store?: Store;
  /** Usuario identificado (el de Google en producción). */
  userId?: string;
  /** Base de conocimiento de Roblox (archivos estáticos o disco). */
  kb?: KbSource;
}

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

export function createServer(options: ServerOptions = {}): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        "Viral Video: knowledge, planning and coaching for short-form vertical videos and animation, in Spanish, plus a Roblox game-development knowledge base (roblox_* tools: search it before writing Luau or advising on Roblox, and combine it with the Roblox Studio connector to build games). MANDATORY FIRST STEP in every conversation that uses this server: before the first task, call viral_connection_check passing the names of the tools and connectors you can see. If essentials (local editor, Blender, Adobe or Canva) are missing, show the user the returned message, explain that the experience is much better with them, and ask them to connect them before continuing; if they decline or can't, continue with what is available and do not ask again in that conversation. To choose more connectors by goal and budget, use viral_connect_setup. Never connect services or handle API keys yourself; give the user the steps."
    }
  );
  // Recordatorio de conexión en las herramientas que funcionan mejor con un conector.
  const register = server.registerTool.bind(server) as (...a: unknown[]) => unknown;
  (server as unknown as { registerTool: (...a: unknown[]) => unknown }).registerTool = (name: unknown, config: unknown, handler: unknown) => {
    const tip = TOOL_NUDGES[name as string];
    if (!tip || typeof handler !== "function") return register(name, config, handler);
    const wrapped = async (...args: unknown[]) => {
      const res = (await (handler as (...x: unknown[]) => Promise<{ isError?: boolean; content?: { type: string; text: string }[] }>)(...args)) ?? {};
      if (!res.isError && !(res as { structuredContent?: unknown }).structuredContent && Array.isArray(res.content)) res.content = [...res.content, { type: "text", text: tip }];
      return res;
    };
    return register(name, config, wrapped);
  };
  registerAnimationTools(server);
  registerStudioTools(server);
  if (options.kb) registerRobloxTools(server, options.kb);
  if (options.store && options.userId) registerMemoryTools(server, options.store, options.userId);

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


  // ---------------------------------------------------------------- consejo de audiencia

  const goalSchema = z.enum(GOALS).default("alcance")
    .describe("Objetivo del vídeo: alcance (vistas), seguidores, ventas o cliente (dejar contenta a una marca). Cambia cuánto pesa cada perfil");

  const personaMarkdown = (p: Persona, goal: (typeof GOALS)[number]) =>
    [
      `### ${p.nombre} \`${p.id}\` · peso ${p.pesos[goal]}`,
      `${p.quien_es}`,
      `- **Le engancha:** ${p.le_engancha.join("; ")}`,
      `- **Le hace irse:** ${p.le_hace_irse.join("; ")}`,
      `- **Se pregunta:** ${p.pregunta_clave}`,
      `- **Acción que mide:** ${p.accion_que_mide}`
    ].join("\n");

  server.registerTool(
    "viral_council_convene",
    {
      title: "Convocar el consejo de audiencia",
      description: `Convene an audience council (in Spanish) to judge a video idea, script or finished cut from several viewer and client perspectives: impatient scroller, niche fan, curious newbie, sharer, skeptic commenter, potential buyer, a niche-specific viewer, optionally the paying client/brand, and the algorithm.

Returns each persona's profile (what hooks them, what makes them leave, the question they ask, the action they measure, and how much they weigh for the chosen goal) plus the 4-point rubric and the debate procedure. YOU then answer in character as each persona, run one debate round, and pass every persona's scores to viral_council_verdict for the weighted verdict.
Example: "Que el consejo revise mi guion de TikTok de recetas para conseguir seguidores" -> video=<guion>, niche="comida", platform="tiktok", goal="seguidores".`,
      inputSchema: z.strictObject({
        video: z.string().min(10).max(20_000)
          .describe("Lo que se evalúa: idea, guion, transcripción o descripción plano a plano del vídeo, incluido el primer frame y el texto en pantalla"),
        niche: nicheSchema,
        platform: platformSchema,
        goal: goalSchema,
        include_client: z.boolean().default(false).describe("Incluir el perfil del cliente o marca que paga el vídeo"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ video, niche, platform, goal, include_client, response_format }) => {
      const personas = getPersonas(niche, include_client);
      const data = {
        nicho: niche,
        plataforma: platform,
        objetivo: goal,
        video,
        perfiles: personas,
        rubrica: RUBRIC,
        procedimiento: [
          "Ronda 1: cada perfil reacciona en primera persona en 2–3 frases y puntúa la rúbrica (1–10).",
          "Ronda 2: debate breve; los dos perfiles con más peso y peor nota discuten el punto en el que más discrepan.",
          "Cada perfil da una objeción concreta y una mejora concreta (qué cambiar exactamente y dónde).",
          "Llama a viral_council_verdict con todas las puntuaciones para el veredicto ponderado."
        ]
      };
      return reply(response_format, data, () =>
        [
          `# Consejo de audiencia · ${PLAYBOOKS[niche].nombre} · ${platform} · objetivo: ${GOAL_LABELS[goal]}`,
          "",
          "Responde como cada uno de estos perfiles, en primera persona y con su forma de pensar. Sé duro: el objetivo es encontrar fallos antes de publicar.",
          "",
          ...personas.map(p => personaMarkdown(p, goal)),
          "",
          "## Rúbrica (cada perfil puntúa del 1 al 10)",
          ...Object.entries(RUBRIC).map(([k, v]) => `- \`${k}\`: ${v.replace(/^1–10: /u, "")}`),
          "",
          "## Procedimiento",
          ...data.procedimiento.map((s, i) => `${i + 1}. ${s}`),
          "",
          "## Vídeo a evaluar",
          video
        ].join("\n")
      );
    }
  );

  server.registerTool(
    "viral_council_verdict",
    {
      title: "Veredicto del consejo",
      description: `Aggregate the audience council's scores into a weighted verdict (in Spanish): potential 0–100, publish / adjust / redo, the weakest dimension (hook, retention, action or trust), level of agreement, the most critical persona, and objections and fixes ordered by how much each persona matters for the goal.

Call it after viral_council_convene, with one vote per persona (persona_id from that tool, scores 1–10).`,
      inputSchema: z.strictObject({
        niche: nicheSchema,
        goal: goalSchema,
        votes: z.array(z.strictObject({
          persona_id: z.string().describe("Id del perfil, p. ej. 'scroller_impaciente'"),
          para_scroll: z.number().min(1).max(10).describe(RUBRIC.para_scroll),
          se_queda: z.number().min(1).max(10).describe(RUBRIC.se_queda),
          accion: z.number().min(1).max(10).describe(RUBRIC.accion),
          confianza: z.number().min(1).max(10).describe(RUBRIC.confianza),
          objecion: z.string().max(500).optional().describe("La crítica principal de este perfil"),
          mejora: z.string().max(500).optional().describe("Un cambio concreto que propone")
        })).min(2).max(12).describe("Una puntuación por perfil"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ niche, goal, votes, response_format }) => {
      const v = councilVerdict(niche, goal, votes);
      if (v.por_perfil.length === 0) {
        throw new Error(`Ningún persona_id es válido para el nicho ${niche}. Usa los ids que devuelve viral_council_convene.`);
      }
      const icon = { publicar: "✅ Publicar", ajustar: "🛠️ Ajustar antes de publicar", rehacer: "🔁 Rehacer" }[v.veredicto];
      return reply(response_format, v, () =>
        [
          `# Veredicto del consejo: ${v.potencial}/100 · ${icon}`,
          v.explicacion,
          "",
          `- **Objetivo:** ${GOAL_LABELS[v.objetivo]}`,
          `- **Punto más débil:** ${v.punto_mas_debil}`,
          `- **Perfil más crítico:** ${v.perfil_mas_critico}`,
          `- **Consenso:** ${v.consenso}`,
          `- **Medias:** para el scroll ${v.medias.para_scroll} · se queda ${v.medias.se_queda} · acción ${v.medias.accion} · confianza ${v.medias.confianza}`,
          "",
          "| Perfil | Nota | Peso |",
          "| --- | --- | --- |",
          ...v.por_perfil.map(p => `| ${p.nombre} | ${p.nota} | ${p.peso} |`),
          "",
          "## Mejoras, por prioridad",
          v.mejoras_prioritarias.length ? v.mejoras_prioritarias.map((m, i) => `${i + 1}. **${m.persona}:** ${m.mejora}`).join("\n") : "- (ninguna propuesta)",
          "",
          "## Objeciones",
          v.objeciones.length ? list(v.objeciones.map(o => `**${o.persona}:** ${o.objecion}`)) : "- (ninguna)",
          ...(v.perfiles_desconocidos.length ? ["", `Ids ignorados (no existen en este nicho): ${v.perfiles_desconocidos.join(", ")}`] : [])
        ].join("\n")
      );
    }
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
    "configurar_mi_estudio",
    {
      title: "Configurar mi estudio (qué conectar)",
      description: "Bienvenida: te pregunta qué quieres hacer y te dice qué conectores gratis y de pago añadir y cómo"
    },
    async () => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: "Quiero configurar mi estudio de vídeo. Llama a viral_connect_setup sin argumentos, hazme sus preguntas (con opciones para elegir si puedes) y después vuelve a llamarla con mis respuestas. Explícame qué conectar primero, qué es gratis y qué es de pago, y los pasos para cada uno. Responde en español."
          }
        }
      ]
    })
  );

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

  server.registerPrompt(
    "consejo_de_audiencia",
    {
      title: "Consejo de audiencia",
      description: "Varios perfiles de público y clientes revisan tu vídeo antes de publicarlo",
      argsSchema: z.object({
        video: z.string().describe("Idea, guion o descripción del vídeo"),
        nicho: nicheSchema,
        plataforma: platformSchema,
        objetivo: z.enum(GOALS).describe("alcance, seguidores, ventas o cliente")
      })
    },
    async ({ video, nicho, plataforma, objetivo }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Convoca el consejo de audiencia para mi vídeo de ${nicho} en ${plataforma} (objetivo: ${objetivo}).
1. Llama a viral_council_convene.
2. Haz hablar a cada perfil en primera persona, con su nota de la rúbrica, una objeción y una mejora concreta.
3. Haz una ronda de debate entre los perfiles que más discrepen.
4. Llama a viral_council_verdict y enséñame el veredicto, las 3 mejoras prioritarias y una versión mejorada del hook.
Responde en español.

Vídeo:
${video}`
          }
        }
      ]
    })
  );

  return server;
}
