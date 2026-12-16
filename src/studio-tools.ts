/**
 * Herramientas de "estudio": bienvenida para elegir conectores, estilos de dibujo y personajes, y DESIGN.md.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { connectionCheck, CONNECTORS, connectorLine, GOAL_LABELS, GOALS, recommendConnectors } from "./connectors.js";
import { CRAFT, CRAFT_AREAS, polishReview } from "./craft.js";
import { AWARENESS, buildImagePrompt, IMAGE_MODELS, IMAGE_PURPOSES, MARKETING, SPEC_TOPICS, SPECS } from "./expert.js";
import { FILMS, UNIVERSAL_LESSONS } from "./films.js";
import { findResources, LEARN_PATHS, LEARN_TOPIC_LABELS, LEARN_TOPICS } from "./courses.js";
import { buildDesignMd, characterSheet, DRAW_STYLE_IDS, DRAW_STYLES, PERSONALITIES, SHAPE_LANGUAGE } from "./drawing.js";

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const formatSchema = z.enum(["markdown", "json"]).default("markdown");
const md = (lines: (string | false | undefined)[]) => lines.filter(l => l !== false && l !== undefined).join("\n");
function reply(format: "markdown" | "json", data: object, markdown: () => string) {
  if (format === "json") return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> };
  return { content: [{ type: "text" as const, text: markdown() }] };
}

export const WELCOME_QUESTIONS = [
  { id: "goals", pregunta: "¿Qué quieres hacer? (elige varias)", opciones: GOALS.map(g => ({ valor: g, texto: GOAL_LABELS[g] })) },
  {
    id: "budget",
    pregunta: "¿Cuánto quieres gastar en herramientas?",
    opciones: [
      { valor: "solo_gratis", texto: "Solo gratis (o planes gratis)" },
      { valor: "algo_de_pago", texto: "Algo de pago si merece la pena" },
      { valor: "lo_mejor", texto: "Lo mejor, aunque sea de pago" }
    ]
  },
  {
    id: "device",
    pregunta: "¿Desde dónde trabajas?",
    opciones: [
      { valor: "windows", texto: "Ordenador Windows" },
      { valor: "mac", texto: "Mac" },
      { valor: "linux", texto: "Linux" },
      { valor: "solo_movil", texto: "Solo el móvil" }
    ]
  },
  {
    id: "app",
    pregunta: "¿Qué app de Claude usas?",
    opciones: [
      { valor: "claude_web_o_movil", texto: "Claude en la web o el móvil" },
      { valor: "claude_desktop", texto: "Claude Desktop" },
      { valor: "claude_code", texto: "Claude Code" }
    ]
  }
];

export function registerStudioTools(server: McpServer) {
  server.registerTool(
    "viral_connect_setup",
    {
      title: "Bienvenida: qué conectar",
      description: `Welcome / onboarding: recommends which connectors and MCP servers to add next to this one (Blender, Adobe, Canva, Figma, Google Stitch, Descript, ElevenLabs, Higgsfield, invideo, Framer, DaVinci Resolve, After Effects, Krita, Inkscape, ComfyUI, the local editor…), split into free and paid, with exact steps.
Call it WITHOUT answers the first time a user starts using this MCP, or asks what to connect: it returns 4 questions. Ask the user those questions (with your multiple-choice question tool if you have one), then call it again with the answers. Never connect anything yourself: give the user the steps; connectors need the user's own sign-in, and API keys must never be pasted in chat.`,
      inputSchema: z.strictObject({
        goals: z.array(z.enum(GOALS)).max(GOALS.length).optional().describe("Lo que quiere hacer el usuario"),
        budget: z.enum(["solo_gratis", "algo_de_pago", "lo_mejor"]).optional(),
        device: z.enum(["windows", "mac", "linux", "solo_movil"]).optional(),
        app: z.enum(["claude_web_o_movil", "claude_desktop", "claude_code"]).optional(),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ goals, budget, device, app, response_format }) => {
      if (!goals?.length || !budget || !device || !app) {
        const data = { necesita_respuestas: true, preguntas: WELCOME_QUESTIONS, total_conectores: CONNECTORS.length };
        return reply(response_format, data, () =>
          md([
            "# Bienvenida a Viral Video",
            "Para recomendarte qué conectar (gratis y de pago), pregunta al usuario estas 4 cosas y vuelve a llamar a `viral_connect_setup` con las respuestas:",
            ...WELCOME_QUESTIONS.map((q, i) => `\n${i + 1}. **${q.pregunta}** (\`${q.id}\`)\n${q.opciones.map(o => `   - \`${o.valor}\`: ${o.texto}`).join("\n")}`),
            "\n_Si el usuario tiene prisa, usa: goals=[videos_virales, subtitulos_y_cortes], budget=solo_gratis y pregunta solo el dispositivo y la app._"
          ])
        );
      }
      const r = recommendConnectors({ goals, budget, device, app });
      const gratis = [...r.prioridad, ...r.extra].filter(c => c.precio !== "pago");
      const pago = [...r.prioridad, ...r.extra].filter(c => c.precio === "pago");
      const data = {
        objetivos: goals.map(g => GOAL_LABELS[g]),
        conecta_primero: r.prioridad.map(c => c.id),
        gratis_o_con_plan_gratis: gratis,
        de_pago: pago,
        para_mas_adelante: r.luego.map(x => ({ id: x.c.id, nombre: x.c.nombre, motivo: x.motivo })),
        aviso: "Los precios y límites cambian: compruébalos en la web de cada herramienta antes de pagar."
      };
      return reply(response_format, data, () =>
        md([
          "# Tu estudio: qué conectar",
          `Para: ${goals.map(g => GOAL_LABELS[g]).join(", ")}.`,
          r.prioridad.length ? `\n**Empieza por estos (en orden):** ${r.prioridad.map(c => c.nombre).join(" → ")}` : "",
          gratis.length ? "\n## Gratis o con plan gratis" : "",
          ...gratis.map(c => `- ${connectorLine(c)}`),
          pago.length ? "\n## De pago" : "",
          ...pago.map(c => `- ${connectorLine(c)}`),
          r.luego.length ? "\n## Para más adelante" : "",
          ...r.luego.map(x => `- **${x.c.nombre}**: ${x.motivo}`),
          "\n## Cómo se usan juntos",
          "- Este MCP decide el qué (idea, guion, estilo, plan); los conectores hacen el cómo (editar, animar, diseñar).",
          "- Ejemplo: viral_animation_plan → Blender (escena) → editor local (subtítulos y música) → Adobe o Canva (miniatura).",
          "- Para webs: viral_design_md crea tu DESIGN.md → Stitch o Figma generan las pantallas con tu marca → el mismo DESIGN.md mantiene los colores en tus vídeos.",
          "\n_Seguridad: conecta solo lo que vayas a usar, inicia sesión tú mismo y nunca pegues claves de API en el chat. Los precios cambian: compruébalos antes de pagar._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_connection_check",
    {
      title: "Comprobar conexiones",
      description: `Check which of the connectors this MCP needs for the best experience are connected, and get the message to show the user. CALL IT ONCE AT THE START of every conversation that uses this server, before the first task, passing in 'connected' the names of the tools and connectors you can currently see in your tool list (e.g. "editor_render", "Blender", "Adobe", "Canva", "ElevenLabs"). Essentials: the local editor, Blender and Adobe or Canva. If essentials are missing, show the user the returned message and ask them to connect them before continuing; if they say no or can't (e.g. on a phone), continue with what is available and don't insist again in that conversation. Never connect anything yourself.`,
      inputSchema: z.strictObject({
        connected: z.array(z.string().max(120)).max(300).default([]).describe("Nombres de herramientas o conectores que ves ahora mismo"),
        device: z.enum(["pc", "solo_movil"]).default("pc").describe("solo_movil si el usuario solo usa el móvil"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ connected, device, response_format }) => {
      const r = connectionCheck(connected, device);
      return reply(response_format, r, () =>
        md([
          r.completo ? "# ✅ Tienes lo imprescindible conectado" : "# 🔌 Para la mejor experiencia, conecta esto primero",
          r.conectados.length ? `Ya conectado: ${r.conectados.join(", ")}.` : "",
          ...(r.completo
            ? []
            : [
                "\n**Mensaje para el usuario (muéstraselo y espera a que conecte o diga que no):**",
                "> Para que pueda editar, animar y diseñar por ti de verdad (y no solo darte instrucciones), necesito que conectes:",
                ...r.faltan_imprescindibles.map(c => `> - **${c.nombre}** — ${c.por_que}\n>   Cómo: ${c.pasos}${c.url ? ` (${c.url})` : ""}`),
                "> Cuando lo tengas, dime «listo» y seguimos. Si ahora no puedes, sigo con lo que hay."
              ]),
          r.recomendados_que_faltan.length ? "\n**Recomendados (opcional):**" : "",
          ...r.recomendados_que_faltan.map(c => `- **${c.nombre}** — ${c.por_que} Cómo: ${c.pasos}`),
          "\n_Nadie puede conectar estos servicios por ti: cada uno pide tu propio inicio de sesión. Nunca pegues claves de API en el chat._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_drawing_style",
    {
      title: "Estilo de dibujo y diseño de personaje",
      description: `Drawing style guide (Spanish): shape language (circle/square/triangle), line of action, silhouette, and 10 styles (${DRAW_STYLE_IDS.join(", ")}) with shapes, line weight, color, shading, detail level, when to use it, how to do it, and an English prompt for image/video AI. With 'character' + 'personality' it returns a character design sheet: dominant shapes, proportions, line of action, steps, how to build its skeleton (2D layers/3D auto-rig), and a ready prompt.`,
      inputSchema: z.strictObject({
        style: z.enum(["todos", ...DRAW_STYLE_IDS]).default("todos"),
        character: z.string().max(500).optional().describe("Idea del personaje o mascota, p. ej. 'un mapache cocinero'"),
        personality: z.enum(PERSONALITIES).optional().describe("Personalidad que debe transmitir"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ style, character, personality, response_format }) => {
      const ids = style === "todos" ? [...DRAW_STYLE_IDS] : [style];
      const sheet = character ? characterSheet(personality ?? "amable", style === "todos" ? "cartoon_redondo" : style, character) : undefined;
      const data = { lenguaje_de_formas: SHAPE_LANGUAGE, estilos: ids.map(id => ({ id, ...DRAW_STYLES[id] })), personaje: sheet };
      return reply(response_format, data, () =>
        md([
          sheet ? `# Personaje: ${sheet.idea}` : "# Estilos de dibujo",
          ...(sheet
            ? [
                `Estilo ${sheet.estilo} · forma dominante **${sheet.forma_dominante}**, secundaria ${sheet.forma_secundaria} · ${sheet.proporciones} · línea de acción ${sheet.linea_de_accion} · colores ${sheet.color}.`,
                "\n## Pasos",
                ...sheet.pasos.map((p, i) => `${i + 1}. ${p}`),
                "\n## Esqueleto",
                ...sheet.esqueleto.map(p => `- ${p}`),
                "\n## Prompt para IA de imagen o vídeo",
                "```",
                sheet.prompt_en,
                "```"
              ]
            : [
                "\n## Lenguaje de formas",
                ...Object.entries(SHAPE_LANGUAGE).map(([k, v]) => `- **${k}**: ${v.transmite} (${v.ejemplos})`),
                "- **Línea de acción:** la primera línea de cada pose; curva = vida, recta = rigidez.",
                "- **Silueta:** rellénalo de negro; si no se reconoce, rediseña antes de añadir detalle.",
                "- **Grande–mediano–pequeño:** varía el tamaño de las formas para que no aburra."
              ]),
          ...(style === "todos" && sheet ? [] : ids.flatMap(id => {
            const s = DRAW_STYLES[id];
            return [`\n## ${s.nombre}`, `- Formas: ${s.formas}`, `- Línea: ${s.linea}`, `- Color: ${s.color}`, `- Sombreado: ${s.sombreado}`, `- Detalle: ${s.detalle}`, `- Cuándo: ${s.cuando}`, `- Cómo: ${s.como_hacerlo}`, `- Prompt: \`${s.prompt_en}\``];
          }))
        ])
      );
    }
  );

  server.registerTool(
    "viral_learning_path",
    {
      title: "Dónde aprender (rutas y escuelas verificadas)",
      description: `Verified places to learn (Dec 2026) — official training and recognised schools/channels: Pixar in a Box (Khan Academy), Blender Studio and the Blender manual, Blender Guru's donut, Toon Boom Learn Portal, DaVinci Resolve official training, School of Motion free courses, Drawabox, Proko, Ctrl+Paint, Alan Becker, 11 Second Club, Krita, Kdenlive, classic books… with price (free / partly free / paid), level and language, plus a 4-week practice path per topic that ends in a published video and uses this MCP's tools. Topics: ${LEARN_TOPICS.join(", ")}.`,
      inputSchema: z.strictObject({
        topic: z.enum(LEARN_TOPICS),
        level: z.enum(["principiante", "intermedio", "avanzado"]).default("principiante"),
        free_only: z.boolean().default(false).describe("Solo recursos gratis o con parte gratis"),
        spanish_first: z.boolean().default(true).describe("Poner primero lo que está en español"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ topic, level, free_only, spanish_first, response_format }) => {
      const list = findResources({ topic, level, free_only, spanish: spanish_first });
      const data = { tema: LEARN_TOPIC_LABELS[topic], ruta_4_semanas: LEARN_PATHS[topic], recursos: list };
      const tag = { gratis: "Gratis", parte_gratis: "Parte gratis", pago: "De pago" } as const;
      return reply(response_format, data, () =>
        md([
          `# Aprender: ${LEARN_TOPIC_LABELS[topic]}`,
          "\n## Ruta de 4 semanas (30–60 min al día)",
          ...LEARN_PATHS[topic].map(p => `- ${p}`),
          "\n## Dónde aprender",
          ...list.map(r => `- **[${r.nombre}](${r.url})** — ${r.quien}${r.oficial ? " · oficial" : ""}. ${r.por_que}. _${tag[r.precio]}: ${r.precio_detalle}. ${r.formato}. ${r.idioma}._`),
          "\n_Consejo: termina proyectos pequeños en vez de ver tutoriales sin parar; un clip acabado enseña más que diez a medias. Precios revisados en dic. 2026: compruébalos antes de pagar._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_film_techniques",
    {
      title: "Técnicas de películas de animación premiadas",
      description: `Animation techniques learned from award-winning films and series (Oscar, BAFTA, Annie, Emmy), explained in Spanish and turned into concrete steps for Blender, CapCut and code, plus how to use them in short videos and the matching look for viral_animation_prompt. Techniques only: never copy characters, designs or names. Films: ${FILMS.map(f => f.id).join(", ")}.`,
      inputSchema: z.strictObject({
        film: z.enum(["todas", ...FILMS.map(f => f.id)] as [string, ...string[]]).default("todas"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ film, response_format }) => {
      const list = film === "todas" ? FILMS : FILMS.filter(f => f.id === film);
      const data = { lecciones_comunes: UNIVERSAL_LESSONS, peliculas: list };
      return reply(response_format, data, () =>
        md([
          "# Técnicas de animación premiadas, aplicadas a vídeo corto",
          "_Aprende la técnica; usa siempre personajes, diseños y nombres propios._",
          film === "todas" ? "\n## Lo que tienen en común" : "",
          ...(film === "todas" ? UNIVERSAL_LESSONS.map(l => `- ${l}`) : []),
          ...list.flatMap(f => [
            `\n## ${f.titulo} (${f.anio}) — ${f.premio}`,
            `_${f.estudio}._ ${f.tecnica}`,
            ...f.claves.map(c => `- ${c}`),
            `- **Blender:** ${f.aplicar.blender}`,
            `- **CapCut:** ${f.aplicar.capcut}`,
            `- **Código:** ${f.aplicar.codigo}`,
            `- **En tus vídeos:** ${f.en_video_corto}`,
            f.look ? `- **Look para viral_animation_prompt:** \`${f.look}\`` : ""
          ])
        ])
      );
    }
  );

  server.registerTool(
    "viral_pro_techniques",
    {
      title: "Técnicas de edición profesional",
      description: `Professional editing craft (Spanish), area by area: ${CRAFT_AREAS.join(", ")} — cutting (Murch's rule of six, cut on action, J/L cuts, match cuts, invisible cuts, centre framing, cutting to music), short-form retention, colour correction and grading (scopes, skin-tone line), lighting (three-point, key/fill ratios, motivated light, colour temperature), shadows (contact, density, colour), compositing (black levels, light wrap, grain, edges), sound (room tone, layers, whooshes, mix, LUFS) and finishing (grain, safe zones, captions, export, final check). Each technique: what it is, how to do it, typical mistake.`,
      inputSchema: z.strictObject({
        area: z.enum(["todas", ...CRAFT_AREAS]).default("todas"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ area, response_format }) => {
      const ids = area === "todas" ? [...CRAFT_AREAS] : [area];
      const data = Object.fromEntries(ids.map(id => [id, CRAFT[id]]));
      return reply(response_format, data, () =>
        md([
          "# Edición profesional: técnicas y detalles",
          ...ids.flatMap(id => {
            const a = CRAFT[id];
            return [
              `\n## ${a.nombre}`,
              `**Regla de oro:** ${a.regla_de_oro}`,
              ...a.tips.map(t => `- **${t.tecnica}:** ${t.que_es} _Cómo:_ ${t.como} _Error típico:_ ${t.error}`),
              a.referentes ? `_Referentes: ${a.referentes}_` : ""
            ];
          })
        ])
      );
    }
  );

  server.registerTool(
    "viral_polish_review",
    {
      title: "Revisión de pulido antes de publicar",
      description: "Review a described edit (what you cut, sounds, colour, light, shadows, captions, effects) against professional craft and get a score plus prioritised fixes with exact how-to. Works from the user's description; it does not watch the video. Use it after viral_build_edit_plan or before publishing.",
      inputSchema: z.strictObject({
        description: z.string().min(10).max(6000).describe("Describe tu edición: cómo empieza, cortes, música, efectos de sonido, color, luz, sombras, subtítulos, efectos"),
        kind: z.enum(["hablado", "animacion", "producto", "general"]).default("general"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ description, kind, response_format }) => {
      const r = polishReview(description, kind);
      return reply(response_format, r, () =>
        md([
          `# Revisión de pulido: ${r.puntuacion}/100`,
          r.bien.length ? `**Ya cuidas:** ${r.bien.join(", ")}.` : "",
          r.mejoras.length ? "\n## Mejoras, por prioridad" : "\nTodo lo esencial está cubierto. Haz la revisión final en el móvil sin sonido.",
          ...r.mejoras.map(m => `- **[${m.prioridad}] ${m.tecnica}** (${m.area}): ${m.como}`),
          "\n_La revisión se basa en tu descripción, no ve el vídeo. Para más detalle: viral_pro_techniques._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_tech_specs",
    {
      title: "Especificaciones técnicas",
      description: `Technical reference (Spanish, Dec 2026): ${SPEC_TOPICS.join(", ")} — platform video specs and safe zones, resolutions/fps/codecs/audio levels, PBR textures and resolution/texel density, Blender 5 render settings (EEVEE vs Cycles, AgX, denoise, transparent output) and After Effects recipes (easing, wiggle, loopOut, posterizeTime, valueAtTime, track mattes, export).`,
      inputSchema: z.strictObject({ topic: z.enum(["todos", ...SPEC_TOPICS]).default("todos"), response_format: formatSchema }),
      annotations: READ_ONLY
    },
    async ({ topic, response_format }) => {
      const ids = topic === "todos" ? [...SPEC_TOPICS] : [topic];
      const data = Object.fromEntries(ids.map(id => [id, SPECS[id]]));
      return reply(response_format, data, () => md(["# Especificaciones técnicas", ...ids.flatMap(id => [`\n## ${SPECS[id].titulo}`, ...SPECS[id].puntos.map(p => `- ${p}`)])]));
    }
  );

  server.registerTool(
    "viral_marketing_playbook",
    {
      title: "Marketing con vídeo",
      description: "Video marketing playbook (Spanish): what to make for each awareness stage (unaware → most aware), ad/script structures (Hook-Problem-Solution-Proof-CTA, PAS, Before-After-Bridge, AIDA, demo), ad formats, creative testing (change only the hook, hook rate, hold rate) and rules. Pass 'stage' to focus on one audience stage.",
      inputSchema: z.strictObject({ stage: z.enum(["todas", ...AWARENESS]).default("todas"), response_format: formatSchema }),
      annotations: READ_ONLY
    },
    async ({ stage, response_format }) => {
      const stages = stage === "todas" ? [...AWARENESS] : [stage];
      const data = { etapas: Object.fromEntries(stages.map(s => [s, MARKETING.etapas[s]])), estructuras: MARKETING.estructuras, formatos: MARKETING.formatos_anuncio, pruebas: MARKETING.pruebas, reglas: MARKETING.reglas };
      return reply(response_format, data, () =>
        md([
          "# Marketing con vídeo",
          "\n## Qué hacer según lo que sabe tu público",
          ...stages.map(s => { const e = MARKETING.etapas[s]; return `- **${s.replace(/_/g, " ")}** — ${e.quien}. Formato: ${e.formato}. Gancho: ${e.gancho}.`; }),
          "\n## Estructuras de guion",
          ...MARKETING.estructuras.map(e => `- **${e.nombre}:** ${e.uso}`),
          "\n## Formatos de anuncio que funcionan",
          ...MARKETING.formatos_anuncio.map(f => `- ${f}`),
          "\n## Cómo probar",
          ...MARKETING.pruebas.map(p => `- ${p}`),
          "\n## Reglas",
          ...MARKETING.reglas.map(r => `- ${r}`),
          "\n_Para escribir el guion: viral_generate_hooks y viral_analyze_script; para validarlo: viral_council_convene._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_image_prompt",
    {
      title: "Prompt para generar imágenes con IA",
      description: "Build a ready-to-paste English prompt for AI image generators for a given purpose (thumbnail, ad, character, background, product, poster with text, seamless texture), plus which model fits best (GPT Image, Nano Banana, Midjourney, Ideogram, Recraft, Firefly, FLUX/ComfyUI), prompting tips (structure, light, consistency, text) and legal notes. Original subjects only.",
      inputSchema: z.strictObject({
        subject: z.string().min(3).max(500).describe("Qué quieres en la imagen (en cualquier idioma)"),
        purpose: z.enum(IMAGE_PURPOSES),
        style: z.string().max(100).optional(),
        mood: z.string().max(60).optional(),
        text: z.string().max(40).optional().describe("Texto exacto que debe aparecer (corto)"),
        aspect: z.enum(["9:16", "1:1", "4:5", "16:9"]).optional(),
        brand_colors: z.array(z.string().max(9)).max(5).optional(),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ response_format, ...a }) => {
      const r = buildImagePrompt(a);
      return reply(response_format, { ...r, modelos: IMAGE_MODELS }, () =>
        md([
          "# Prompt de imagen",
          "```",
          r.prompt,
          "```",
          `**Modelo recomendado:** ${r.modelo_recomendado}`,
          "\n## Consejos",
          ...r.consejos.map(c => `- ${c}`),
          "\n## Generadores (dic. 2026)",
          ...IMAGE_MODELS.map(m => `- **${m.modelo}:** ${m.mejor_para}. _${m.precio}._`),
          `\n_${r.legal} Los precios cambian: compruébalos._`
        ])
      );
    }
  );

  server.registerTool(
    "viral_design_md",
    {
      title: "Crear DESIGN.md de tu marca",
      description: "Create a DESIGN.md (Google Labs' open format, alpha: YAML design tokens + canonical prose sections) from the user's brand colors and fonts, adding video tokens (caption style, motion, safe zones). The same file keeps websites (Google Stitch, Figma, Claude Design, Claude Code), thumbnails and videos on brand. Warns about low WCAG contrast. Save it as DESIGN.md in the project; lint with 'npx @google/design.md lint DESIGN.md'.",
      inputSchema: z.strictObject({
        name: z.string().min(1).max(80),
        description: z.string().max(300).optional(),
        primary: z.string().describe("Color principal en hex, p. ej. #FF3366"),
        secondary: z.string().optional(),
        accent: z.string().optional(),
        background: z.string().optional(),
        text: z.string().optional(),
        heading_font: z.string().max(60).optional(),
        body_font: z.string().max(60).optional(),
        personality: z.enum(["minimalista", "atrevido", "premium", "divertido", "tecnico"]).optional(),
        radius: z.enum(["recto", "suave", "redondo"]).optional()
      }),
      annotations: READ_ONLY
    },
    async args => {
      try {
        const r = buildDesignMd(args);
        return {
          content: [
            {
              type: "text" as const,
              text: md([
                `# DESIGN.md de ${args.name}`,
                r.warnings.length ? `**Avisos de contraste:**\n${r.warnings.map(w => `- ${w}`).join("\n")}\n` : "Contraste correcto (WCAG AA).\n",
                "Guárdalo como `DESIGN.md` en tu proyecto. Úsalo en Stitch (upload_design_md), en Claude Code o Claude Design para webs, y con el editor local para los colores de subtítulos.",
                "",
                "```markdown",
                r.design_md,
                "```"
              ])
            }
          ],
          structuredContent: { design_md: r.design_md, warnings: r.warnings }
        };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: (e as Error).message }] };
      }
    }
  );
}
