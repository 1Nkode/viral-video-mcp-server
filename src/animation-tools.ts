/**
 * Herramientas de animación: plan por estilo y nivel, coach por etapas, ficha de diseño y scripts de Blender.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { recommendLength } from "./analysis.js";
import {
  ANIM_PLATFORM_TARGET,
  ANIMATION_STYLES,
  DEFAULT_STYLE_BY_NICHE,
  LEVELS,
  STAGE_INFO,
  STAGES,
  STYLE_INFO,
  TOOLS,
  TROUBLESHOOTING,
  type AnimationStyle,
  type Level,
  type Stage
} from "./animation.js";
import { buildBlenderScript, TEMPLATE_IDS, TEMPLATE_INFO, type TemplateId, type TemplateParams } from "./blender-templates.js";
import { NICHES, PLATFORMS, PLAYBOOKS, type Niche, type Platform } from "./knowledge.js";
import { buildLookPrompt, ENGINES, LOOK_IDS, LOOKS } from "./looks.js";
import { DISNEY_2026, PRINCIPLE_IDS, PRINCIPLES, REPO_CATEGORIES, REPOS, reviewAnimation } from "./principles.js";

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

const EDITORS = ["capcut", "davinci", "premiere", "blender", "editor_local"] as const;
type Editor = (typeof EDITORS)[number];

/** Etapas que usa cada estilo (los 2D y motion graphics no necesitan modelado ni rig). */
const STYLE_STAGES: Record<AnimationStyle, Stage[]> = {
  motion_graphics: ["idea", "guion", "storyboard", "diseno", "animacion_bloqueo", "animacion_pulido", "render", "montaje", "publicacion"],
  cartoon_2d: ["idea", "guion", "storyboard", "diseno", "animacion_bloqueo", "animacion_pulido", "render", "montaje", "publicacion"],
  recortes_2d: ["idea", "guion", "storyboard", "diseno", "rigging", "animacion_bloqueo", "animacion_pulido", "render", "montaje", "publicacion"],
  personaje_3d: [...STAGES],
  low_poly: ["idea", "guion", "storyboard", "diseno", "modelado", "animacion_bloqueo", "animacion_pulido", "camara_luz", "render", "montaje", "publicacion"],
  producto_3d: ["idea", "guion", "storyboard", "modelado", "animacion_bloqueo", "animacion_pulido", "camara_luz", "render", "montaje", "publicacion"],
  parallax_fotos: ["idea", "guion", "storyboard", "diseno", "animacion_bloqueo", "render", "montaje", "publicacion"],
  mixto_real_animado: ["idea", "guion", "storyboard", "diseno", "modelado", "animacion_bloqueo", "animacion_pulido", "camara_luz", "render", "montaje", "publicacion"],
  stop_motion_cgi: ["idea", "guion", "storyboard", "diseno", "modelado", "animacion_bloqueo", "camara_luz", "render", "montaje", "publicacion"],
  anime: [...STAGES],
  ia_generativa: ["idea", "guion", "storyboard", "diseno", "render", "montaje", "publicacion"]
};

const FINISH: Record<Editor, string[]> = {
  capcut: [
    "Render en Blender a 1080×1920, 30 fps. Para superponer: fondo transparente (PNG RGBA o MOV ProRes 4444) y comprueba el alfa sobre fondo claro y oscuro; si CapCut no lo lee, usa fondo verde y Croma.",
    "Subtítulos: el editor local exporta SRT (CapCut escritorio y web lo importan en Subtítulos → Importar; el móvil no).",
    "Monta en CapCut: voz, música, efectos de sonido, y exporta 1080×1920 a 10–15 Mbps."
  ],
  davinci: [
    "Render en PNG o MOV ProRes 4444 si lleva alfa.",
    "El editor local exporta la línea de tiempo en OTIO: Archivo → Importar → Timeline.",
    "Color en la página Color y audio a -14 LUFS en Fairlight."
  ],
  premiere: [
    "Render en MOV ProRes 4444 (con alfa) o PNG.",
    "Importa la línea de tiempo OTIO del editor local (Premiere 25.6+) o el SRT como subtítulos.",
    "Exporta H.264 1080×1920."
  ],
  blender: [
    "Monta en el Video Sequence Editor (Blender 5.3 tiene ripple y OTIO inicial).",
    "Añade la voz y la música en el VSE y renderiza a FFmpeg H.264.",
    "Para subtítulos, mejor el editor local o CapCut."
  ],
  editor_local: [
    "Renderiza la animación (editor_blender_render) y úsala como clip o capa en editor_plan_edit.",
    "Añade voz, música al ritmo y subtítulos automáticos con el editor local.",
    "Exporta también SRT, OTIO o subtítulos transparentes para terminar en otro editor si quieres."
  ]
};

function shotList(style: AnimationStyle, duration: number, idea: string) {
  const shots: { de_s: number; a_s: number; parte: string; que_mostrar: string }[] = [];
  const hookEnd = Math.min(1.5, duration * 0.1);
  const hookIdeas: Record<AnimationStyle, string> = {
    motion_graphics: "La frase gancho entra con impacto (escala 0→115→100 %) y una palabra en color de acento",
    cartoon_2d: "El personaje en una pose extrema o reacción exagerada desde el primer fotograma",
    recortes_2d: "El personaje entra de golpe en plano con una pregunta en pantalla",
    personaje_3d: "Primer plano del personaje reaccionando (ojos y cejas) + texto de contexto",
    low_poly: "Cámara que atraviesa el escenario hacia el punto de interés",
    producto_3d: "El producto entra desde abajo con rebote y un destello",
    parallax_fotos: "La imagen más llamativa con acercamiento rápido y texto pregunta",
    mixto_real_animado: "El elemento animado aparece en el vídeo real donde no debería estar",
    stop_motion_cgi: "Objeto que se construye o transforma a saltos con sonido exagerado",
    anime: "Impacto: plano corto con líneas de velocidad y flash",
    ia_generativa: "El plano más imposible o espectacular primero"
  };
  shots.push({ de_s: 0, a_s: round1(hookEnd), parte: "Gancho", que_mostrar: hookIdeas[style] });
  const promiseEnd = Math.min(3, duration * 0.18);
  shots.push({ de_s: round1(hookEnd), a_s: round1(promiseEnd), parte: "Promesa", que_mostrar: `Qué va a pasar o qué va a aprender: "${idea.slice(0, 80)}"` });
  const climaxStart = Math.max(promiseEnd + 2, duration - 4);
  const devLen = climaxStart - promiseEnd;
  const n = Math.max(1, Math.round(devLen / 2));
  for (let i = 0; i < n; i++) {
    const a = promiseEnd + (devLen * i) / n;
    const b = promiseEnd + (devLen * (i + 1)) / n;
    shots.push({ de_s: round1(a), a_s: round1(b), parte: `Desarrollo ${i + 1}`, que_mostrar: i === n - 1 ? "Último paso antes del giro: sube el ritmo (planos más cortos)" : "Un paso o idea por plano; algo se mueve siempre" });
  }
  shots.push({ de_s: round1(climaxStart), a_s: round1(duration - 0.8), parte: "Clímax", que_mostrar: "La respuesta, el resultado o el giro (lo mejor, al final)" });
  shots.push({ de_s: round1(duration - 0.8), a_s: round1(duration), parte: "Cierre en bucle", que_mostrar: "Termina con un plano que enlace con el primero para que se vea otra vez" });
  return shots;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function planAnimation(a: {
  idea: string;
  niche: Niche;
  platform: Platform;
  style?: AnimationStyle;
  level: Level;
  duration_s?: number;
  editor: Editor;
  has_images?: boolean;
  has_character_model?: boolean;
}) {
  let style = a.style ?? DEFAULT_STYLE_BY_NICHE[a.niche];
  if (!a.style && a.has_images && a.level === "principiante") style = "parallax_fotos";
  const info = STYLE_INFO[style];
  const len = recommendLength(a.platform, a.niche);
  const duration = a.duration_s ?? Math.min(len.objetivo_s, Math.max(ANIM_PLATFORM_TARGET[a.platform], len.rango_recomendado_s[0]));
  const stages = STYLE_STAGES[style].filter(s => !(a.has_character_model && s === "modelado"));
  const pasos = stages.map(s => ({
    etapa: STAGE_INFO[s].nombre,
    id: s,
    objetivo: STAGE_INFO[s].objetivo,
    hacer: STAGE_INFO[s].pasos[a.level],
    comprobar: STAGE_INFO[s].comprobar[0]
  }));
  const warn: string[] = [];
  if (info.dificultad === "avanzado" && a.level === "principiante")
    warn.push(`"${info.nombre}" es avanzado: usa la ruta rápida (${info.herramientas.principiante}) o empieza por ${STYLE_INFO.parallax_fotos.nombre.toLowerCase()} o motion graphics.`);
  if (!info.nichos.includes(a.niche)) warn.push(`Este estilo no es el más habitual en ${PLAYBOOKS[a.niche].nombre}; también encaja ${STYLE_INFO[DEFAULT_STYLE_BY_NICHE[a.niche]].nombre}.`);
  return {
    estilo: style,
    estilo_nombre: info.nombre,
    por_que: info.funciona_para,
    duracion_s: duration,
    plataforma: a.platform,
    nicho: a.niche,
    horas_estimadas_30s: info.horas_30s,
    herramienta_principal: info.herramientas[a.level],
    planos: shotList(style, duration, a.idea),
    etapas: pasos,
    claves_del_estilo: info.claves,
    errores_a_evitar: info.errores,
    plantilla_blender: info.plantilla_blender ?? null,
    terminar_en: FINISH[a.editor],
    avisos: warn
  };
}

export function coachStage(a: { stage: Stage; level: Level; style?: AnimationStyle; problem?: string }) {
  const st = STAGE_INFO[a.stage];
  const idx = STAGES.indexOf(a.stage);
  const order = a.style ? STYLE_STAGES[a.style] : [...STAGES];
  const pos = order.indexOf(a.stage);
  const next = pos >= 0 && pos < order.length - 1 ? order[pos + 1] : idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
  const fold = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const p = fold(a.problem ?? "");
  const fixes = p ? TROUBLESHOOTING.filter(t => t.claves.some(k => p.includes(fold(k)))) : [];
  const lowerLevels = LEVELS.slice(0, LEVELS.indexOf(a.level));
  return {
    etapa: st.nombre,
    objetivo: st.objetivo,
    pasos: st.pasos[a.level],
    repaso_niveles_anteriores: lowerLevels.flatMap(l => st.pasos[l]).slice(0, 2),
    comprobar_antes_de_seguir: st.comprobar,
    estilo: a.style ? { nombre: STYLE_INFO[a.style].nombre, claves: STYLE_INFO[a.style].claves } : null,
    problema: a.problem ?? null,
    soluciones: fixes.map(f => ({ problema: f.problema, solucion: f.solucion })),
    sin_coincidencias: !!p && fixes.length === 0,
    siguiente_etapa: next ? { id: next, nombre: STAGE_INFO[next].nombre, objetivo: STAGE_INFO[next].objetivo } : null
  };
}

const MOOD_PALETTES: Record<string, string[]> = {
  alegre: ["#FFD23F", "#FF6B6B", "#4ECDC4", "#F7FFF7", "#1A535C"],
  tierno: ["#FFC8DD", "#FFAFCC", "#BDE0FE", "#A2D2FF", "#5E548E"],
  energetico: ["#FF3B30", "#FF9500", "#FFE600", "#111111", "#FFFFFF"],
  misterioso: ["#1B1B3A", "#693668", "#A74482", "#F84AA7", "#FFD9F0"],
  epico: ["#0B0C10", "#C5A880", "#B3261E", "#E8E8E8", "#2E3A59"],
  calmado: ["#E9EDC9", "#CCD5AE", "#FEFAE0", "#FAEDCD", "#6B705C"],
  profesional: ["#0F172A", "#1E40AF", "#38BDF8", "#F1F5F9", "#F59E0B"],
  retro: ["#F4D35E", "#EE964B", "#F95738", "#0D3B66", "#FAF0CA"]
};

const SHAPES: { claves: string[]; forma: string; transmite: string }[] = [
  { claves: ["amable", "tierno", "simpático", "simpatico", "gracioso", "dulce", "torpe", "feliz", "alegre"], forma: "círculos y curvas", transmite: "cercanía, ternura, humor" },
  { claves: ["fuerte", "serio", "fiable", "estable", "protector", "tranquilo", "sabio"], forma: "cuadrados y bloques", transmite: "fuerza, estabilidad, confianza" },
  { claves: ["rápido", "rapido", "listo", "travieso", "malvado", "peligroso", "atrevido", "enérgico", "energico", "rebelde"], forma: "triángulos y puntas", transmite: "energía, peligro, dinamismo" }
];

const PROPORTIONS: Partial<Record<AnimationStyle, string>> = {
  cartoon_2d: "Cabeza grande: 2–3 cabezas de alto; ojos grandes para leer expresiones en el móvil",
  recortes_2d: "2–3 cabezas de alto; piezas grandes y simples",
  personaje_3d: "Estilizado tipo Pixar: 3–4 cabezas; manos y pies algo grandes; ojos grandes",
  low_poly: "Chibi o 3 cabezas; formas geométricas claras",
  anime: "5–7 cabezas; ojos grandes y pelo con mechones marcados",
  stop_motion_cgi: "2–3 cabezas, formas redondeadas como plastilina",
  ia_generativa: "Elige proporciones y repítelas en todas las imágenes (misma descripción)"
};

export function designBrief(a: {
  subject: string;
  personality: string[];
  mood: string;
  colors?: string[];
  style: AnimationStyle;
  use: "mascota_marca" | "personaje_serie" | "producto" | "escenario";
  references?: string;
  audience?: string;
}) {
  const traits = a.personality.map(t => t.toLowerCase());
  const shapes = SHAPES.filter(s => s.claves.some(k => traits.some(t => t.includes(k))));
  const moodKey = Object.keys(MOOD_PALETTES).find(k => a.mood.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(k)) ?? "alegre";
  const palette = a.colors?.length ? a.colors.slice(0, 6) : MOOD_PALETTES[moodKey];
  const styleInfo = STYLE_INFO[a.style];
  const isChar = a.use === "mascota_marca" || a.use === "personaje_serie";
  const styleWords: Record<AnimationStyle, string> = {
    motion_graphics: "flat vector illustration, bold shapes",
    cartoon_2d: "2D cartoon, clean line art, flat colors",
    recortes_2d: "paper cut-out style, flat colors, separate body parts",
    personaje_3d: "stylized 3D character, Pixar-like, soft studio lighting",
    low_poly: "low poly 3D, flat shading",
    producto_3d: "studio product render, soft shadows",
    parallax_fotos: "layered illustration with clear foreground and background",
    mixto_real_animado: "stylized character to composite over live footage",
    stop_motion_cgi: "claymation style, handmade texture, fingerprints",
    anime: "anime style, cel shading, clean lines",
    ia_generativa: "consistent character design sheet"
  };
  const subjectEn = a.subject;
  const prompt_imagen = isChar
    ? `Character design sheet of ${subjectEn}, ${a.personality.join(", ")} personality, ${styleWords[a.style]}, front view, side view, back view and 3/4 view, A-pose, neutral expression, full body, plain light grey background, even lighting, color palette ${palette.join(" ")}, no text`
    : `${subjectEn}, ${styleWords[a.style]}, ${a.mood} mood, centered, plain background, color palette ${palette.join(" ")}`;
  const prompt_3d = isChar
    ? `Front view, full body, A-pose, arms slightly away from the body, neutral expression, plain background, even soft light: ${subjectEn}, ${styleWords[a.style]}`
    : `${subjectEn}, single object, centered, plain background, soft even light`;
  return {
    sujeto: a.subject,
    uso: a.use,
    estilo: styleInfo.nombre,
    lenguaje_de_formas: shapes.length ? shapes.map(s => `${s.forma} → ${s.transmite}`) : ["Mezcla círculos (cercanía) con un rasgo anguloso que lo haga memorable"],
    paleta: { colores: palette, origen: a.colors?.length ? "tus colores" : `paleta "${moodKey}"`, uso: "60 % color base, 30 % secundario, 10 % acento (el acento solo en lo importante)" },
    proporciones: PROPORTIONS[a.style] ?? "Proporciones simples y una silueta reconocible",
    vistas_necesarias: isChar
      ? ["Frente (la más importante para imagen a 3D)", "Perfil", "Espalda", "3/4", "Pose A o T con brazos separados del cuerpo", "Fondo liso y luz uniforme, sin sombras duras"]
      : ["Frente", "Perfil", "Detalle de lo más característico"],
    expresiones: isChar ? ["Neutral", "Alegría", "Sorpresa", "Enfado", "Tristeza", "Pícaro (tu expresión de marca)"] : [],
    poses: isChar
      ? a.use === "mascota_marca"
        ? ["Saludo", "Señalar (para destacar un texto)", "Celebrar", "Pensar", "Pose de logo (siempre igual)"]
        : ["Reposo", "Caminar", "Reacción de sorpresa", "Hablar a cámara", "Pose de cierre"]
      : [],
    referencias: a.references ?? null,
    publico: a.audience ?? null,
    prompts: { imagen: prompt_imagen, imagen_a_3d: prompt_3d, nota: "Los generadores de imagen entienden mejor el inglés. Usa siempre la misma descripción y la misma imagen de referencia para mantener el personaje igual." },
    siguiente_paso: isChar
      ? "Genera o dibuja la hoja de personaje → imagen a 3D con auto-rig (Tripo/Meshy) o rig en Blender → plantilla personaje_animado"
      : a.use === "producto"
        ? "Consigue el modelo (imagen a 3D o modelado) → plantilla producto_giratorio"
        : "Pinta o genera capas separadas (fondo, medio, frente) → plantilla parallax_imagenes",
    reglas_de_consistencia: [
      "Guarda la hoja de personaje y úsala como referencia en cada plano.",
      "No cambies proporciones ni colores entre vídeos: el público reconoce la silueta y el color.",
      "Un rasgo único (accesorio, peinado, color) que se vea incluso en miniatura."
    ]
  };
}

function md(lines: (string | false | null | undefined)[]) {
  return lines.filter(l => l !== false && l !== null && l !== undefined).join("\n");
}

function reply(format: "markdown" | "json", data: object, markdown: () => string) {
  if (format === "json") return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> };
  return { content: [{ type: "text" as const, text: markdown() }] };
}

const formatSchema = z.enum(["markdown", "json"]).default("markdown");
const levelSchema = z.enum(LEVELS).default("principiante").describe("Nivel del usuario: principiante, intermedio o avanzado");
const styleSchema = z.enum(ANIMATION_STYLES).describe(
  "Estilo: motion_graphics, cartoon_2d, recortes_2d, personaje_3d, low_poly, producto_3d, parallax_fotos, mixto_real_animado, stop_motion_cgi, anime, ia_generativa"
);

export function registerAnimationTools(server: McpServer) {
  server.registerTool(
    "viral_animation_plan",
    {
      title: "Plan de vídeo animado",
      description: `Plan a short-form ANIMATED video (content in Spanish): picks the best animation style for the niche and the user's level (or uses the one given), gives a timed shot list (hook, promise, development, climax, loop), the production stages with what to do at that level, tools, the Blender template to start from, and how to finish in CapCut / DaVinci / Premiere / Blender / the local editor.

Use it when the user wants to make an animation, a cartoon, 3D, motion graphics or an animated ad. Then use viral_animation_coach at each stage and viral_blender_script for ready-to-run Blender code.`,
      inputSchema: z.strictObject({
        idea: z.string().min(3).max(500).describe("De qué va el vídeo"),
        niche: z.enum(NICHES),
        platform: z.enum(PLATFORMS).default("tiktok"),
        style: styleSchema.optional(),
        level: levelSchema,
        duration_s: z.number().min(5).max(180).optional(),
        editor: z.enum(EDITORS).default("capcut").describe("Dónde va a terminar el montaje"),
        has_images: z.boolean().default(false).describe("El usuario tiene imágenes o ilustraciones propias"),
        has_character_model: z.boolean().default(false).describe("Ya tiene el modelo 3D o el personaje"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async a => {
      const r = planAnimation(a);
      return reply(a.response_format, r, () =>
        md([
          `# Plan animado: ${r.estilo_nombre}`,
          `- **Por qué este estilo:** ${r.por_que}`,
          `- **Duración:** ${r.duracion_s} s en ${r.plataforma} · **Tiempo de producción:** ${r.horas_estimadas_30s} por 30 s`,
          `- **Herramienta para tu nivel:** ${r.herramienta_principal}`,
          r.plantilla_blender ? `- **Plantilla de Blender para empezar:** \`${r.plantilla_blender}\` (viral_blender_script)` : null,
          r.avisos.length ? `\n> ${r.avisos.join("\n> ")}` : null,
          "",
          "## Planos",
          ...r.planos.map(p => `- **${p.de_s}–${p.a_s} s · ${p.parte}:** ${p.que_mostrar}`),
          "",
          "## Etapas",
          ...r.etapas.flatMap((e, i) => [`### ${i + 1}. ${e.etapa}`, `${e.objetivo}`, ...e.hacer.map(h => `- ${h}`), `- ✔ ${e.comprobar}`]),
          "",
          "## Claves del estilo",
          ...r.claves_del_estilo.map(c => `- ${c}`),
          "",
          "## Errores a evitar",
          ...r.errores_a_evitar.map(c => `- ${c}`),
          "",
          `## Terminar en ${a.editor}`,
          ...r.terminar_en.map(c => `- ${c}`)
        ])
      );
    }
  );

  server.registerTool(
    "viral_animation_coach",
    {
      title: "Coach de animación",
      description: `Step-by-step coaching for the stage of the animation the user is on (content in Spanish): what to do at their level, checks before moving on, fixes for the problem they describe (e.g. "los pies patinan", "se ve robótico", "el render tarda", "no sale transparente en CapCut") and the next stage.

Stages: ${STAGES.join(", ")}. Call it again each time the user advances or gets stuck.`,
      inputSchema: z.strictObject({
        stage: z.enum(STAGES),
        level: levelSchema,
        style: styleSchema.optional(),
        problem: z.string().max(400).optional().describe("Lo que le pasa, con sus palabras"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async a => {
      const r = coachStage(a);
      return reply(a.response_format, r, () =>
        md([
          `# ${r.etapa}`,
          r.objetivo,
          "",
          "## Qué hacer ahora",
          ...r.pasos.map(p => `- ${p}`),
          r.repaso_niveles_anteriores.length ? `\n_Base que deberías tener:_ ${r.repaso_niveles_anteriores.join(" · ")}` : null,
          "",
          "## Antes de pasar a lo siguiente",
          ...r.comprobar_antes_de_seguir.map(c => `- [ ] ${c}`),
          r.estilo ? `\n## Claves de ${r.estilo.nombre}\n${r.estilo.claves.map(c => `- ${c}`).join("\n")}` : null,
          r.soluciones.length ? `\n## Tu problema: "${r.problema}"\n${r.soluciones.map(s => `**${s.problema}**\n${s.solucion.map(x => `- ${x}`).join("\n")}`).join("\n\n")}` : null,
          r.sin_coincidencias ? `\n_No tengo una receta guardada para "${r.problema}": descríbelo con más detalle o pide que lo revise en tu escena de Blender._` : null,
          r.siguiente_etapa ? `\n**Siguiente:** ${r.siguiente_etapa.nombre} — ${r.siguiente_etapa.objetivo}` : "\n**Última etapa.** Registra el vídeo con viral_log_video para aprender de sus números."
        ])
      );
    }
  );

  server.registerTool(
    "viral_design_brief",
    {
      title: "Ficha de diseño",
      description: `Turn the user's preferences (and what you see in images they share) into a design brief for a character, mascot, product or scene (content in Spanish): shape language from the personality, a color palette (theirs or one for the mood), proportions for the style, views and poses needed (ready for image-to-3D like Tripo/Meshy), expressions, ready-to-paste prompts for image generators and image-to-3D, and consistency rules.

If the user shares reference images, describe them in 'references' (style, colors, shapes, details) and extract their colors as hex into 'colors'.`,
      inputSchema: z.strictObject({
        subject: z.string().min(2).max(300).describe("Qué es: p. ej. 'un aguacate deportista con gorra', 'nuestra app de recetas en un móvil'"),
        personality: z.array(z.string().max(40)).max(8).default([]).describe("Rasgos: amable, travieso, serio…"),
        mood: z.string().max(40).default("alegre").describe("Ambiente: alegre, tierno, energético, misterioso, épico, calmado, profesional, retro"),
        colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).max(6).optional().describe("Colores de marca o sacados de sus imágenes"),
        style: styleSchema.default("personaje_3d"),
        use: z.enum(["mascota_marca", "personaje_serie", "producto", "escenario"]).default("personaje_serie"),
        references: z.string().max(1500).optional().describe("Descripción de las imágenes de referencia del usuario"),
        audience: z.string().max(200).optional(),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async a => {
      const r = designBrief(a);
      return reply(a.response_format, r, () =>
        md([
          `# Ficha de diseño: ${r.sujeto}`,
          `- **Estilo:** ${r.estilo} · **Uso:** ${r.uso.replace("_", " ")}`,
          `- **Formas:** ${r.lenguaje_de_formas.join("; ")}`,
          `- **Paleta (${r.paleta.origen}):** ${r.paleta.colores.join(" · ")} — ${r.paleta.uso}`,
          `- **Proporciones:** ${r.proporciones}`,
          r.referencias ? `- **Referencias:** ${r.referencias}` : null,
          "",
          "## Vistas que necesitas",
          ...r.vistas_necesarias.map(v => `- ${v}`),
          r.expresiones.length ? `\n## Expresiones\n${r.expresiones.join(" · ")}` : null,
          r.poses.length ? `\n## Poses\n${r.poses.join(" · ")}` : null,
          "",
          "## Prompts",
          `**Imagen / hoja de personaje:**\n\`\`\`\n${r.prompts.imagen}\n\`\`\``,
          `**Imagen a 3D (Tripo, Meshy…):**\n\`\`\`\n${r.prompts.imagen_a_3d}\n\`\`\``,
          `_${r.prompts.nota}_`,
          "",
          "## Consistencia",
          ...r.reglas_de_consistencia.map(c => `- ${c}`),
          "",
          `**Siguiente paso:** ${r.siguiente_paso}`
        ])
      );
    }
  );

  server.registerTool(
    "viral_animation_prompt",
    {
      title: "Prompt de animación por estilo",
      description: `Give a ready-to-use prompt (in Spanish) to animate a scene in a specific visual look, so Claude (or a video AI) can build it: the look's recipe (e.g. PS1 low poly: 300 triangles, 64px textures, 270x480 no smoothing, vertex snapping + dithering, cutaway with label, new pose per sentence), palette, motion and easing rules, vertical 9:16 output for the chosen engine (single HTML file with three.js, HyperFrames, Remotion, Blender or AI video), plus a short English prompt for AI video generators.
Looks: ${LOOK_IDS.map(id => `${id} (${LOOKS[id].nombre})`).join(", ")}. Use 'compare' to list all looks for the same scene.`,
      inputSchema: z.strictObject({
        scene: z.string().min(3).max(800).describe("La escena: p. ej. 'un mapache con traje amarillo explica qué es un volcán en un jardín'"),
        look: z.enum(LOOK_IDS).optional().describe("Estilo visual; si falta, se listan todos"),
        engine: z.enum(ENGINES).optional().describe("Dónde se hace: html_threejs, hyperframes, remotion, blender, video_ia"),
        duration_s: z.number().min(3).max(120).optional(),
        script: z.string().max(3000).optional().describe("Guion: cada frase será un cambio de pose o plano"),
        transparent: z.boolean().default(false)
      }),
      annotations: READ_ONLY
    },
    async a => {
      if (!a.look) {
        return {
          content: [
            {
              type: "text" as const,
              text: md([
                `# La misma escena en ${LOOK_IDS.length} estilos`,
                `Escena: ${a.scene}`,
                "",
                ...LOOK_IDS.map(id => `- **${LOOKS[id].nombre}** (\`${id}\`): ${LOOKS[id].sensacion}. Motor recomendado: ${LOOKS[id].motor_recomendado}.`),
                "",
                "Elige uno y vuelve a llamar con look para el prompt completo. Truco viral: publica la misma escena en 3–4 estilos y compara con viral_compare_experiment."
              ])
            }
          ]
        };
      }
      const r = buildLookPrompt({ scene: a.scene, look: a.look, engine: a.engine, duration_s: a.duration_s, script: a.script, transparent: a.transparent });
      return {
        content: [
          {
            type: "text" as const,
            text: `# ${r.nombre} (${r.motor})\n_${r.sensacion}_\n\n## Prompt para Claude\n\`\`\`\n${r.prompt}\n\`\`\`\n\n## Prompt para vídeo con IA (Higgsfield, Kling, Veo…)\n\`\`\`\n${r.prompt_video_ia}\n\`\`\``
          }
        ],
        structuredContent: r
      };
    }
  );

  server.registerTool(
    "viral_animation_tools",
    {
      title: "Herramientas de animación",
      description: "List animation tools by category (image to 3D, rigging, animation libraries, AI motion capture, editors) with price, what they export and level (content in Spanish). Use it to recommend tools that fit the user's budget and skill.",
      inputSchema: z.strictObject({
        category: z.enum(["todas", "imagen_a_3d", "rigging", "animaciones", "captura_movimiento", "generacion_ia", "motion_graphics_codigo", "editores"]).default("todas"),
        level: z.enum(["todos", ...LEVELS]).default("todos"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ category, level, response_format }) => {
      const cats = category === "todas" ? Object.keys(TOOLS) : [category];
      const data = Object.fromEntries(cats.map(c => [c, TOOLS[c].filter(t => level === "todos" || t.nivel === level)]));
      return reply(response_format, data, () =>
        md([
          "# Herramientas de animación (dic. 2026)",
          ...cats.flatMap(c => [`\n## ${c.replace(/_/g, " ")}`, ...data[c].map(t => `- **${t.nombre}** (${t.nivel}) — ${t.para}. ${t.precio}. Exporta: ${t.exporta}.`)]),
          "\n_Precios y planes cambian a menudo: compruébalos en la web de cada herramienta._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_animation_principles",
    {
      title: "Principios de animación de Disney",
      description: "The 12 Disney animation principles (Thomas & Johnston, 'The Illusion of Life') explained in Spanish and applied to short-form video, with how-tos for Blender, code (GSAP/Remotion/three.js) and CapCut, the typical mistake and a check question. Pass 'review' with a description of an animation to get a score and which principles are missing with concrete fixes. Also lists Disney's 2026 news (hybrid 2D/CG pipeline, generative motion rig).",
      inputSchema: z.strictObject({
        principle: z.enum(["todos", ...PRINCIPLE_IDS]).default("todos"),
        review: z.string().max(4000).optional().describe("Describe tu animación o plan (qué se mueve, cómo y cuánto dura) para revisarla con los 12 principios"),
        medium: z.enum(["codigo", "blender", "capcut"]).default("codigo").describe("Dónde vas a aplicar las correcciones"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ principle, review, medium, response_format }) => {
      const ids = principle === "todos" ? [...PRINCIPLE_IDS] : [principle];
      const data = {
        principios: ids.map(id => ({ id, ...PRINCIPLES[id] })),
        revision: review ? reviewAnimation(review, medium) : undefined,
        disney_2026: principle === "todos" ? DISNEY_2026 : undefined
      };
      return reply(response_format, data, () =>
        md([
          "# Los 12 principios de animación aplicados a vídeo corto",
          "_Basado en Frank Thomas y Ollie Johnston, «The Illusion of Life» (1981), explicado con palabras propias._",
          ...(data.revision
            ? [
                `\n## Revisión de tu animación: ${data.revision.puntuacion}/100`,
                data.revision.cumple.length ? `Ya aplicas: ${data.revision.cumple.join(", ")}.` : "",
                ...data.revision.mejoras.map(m => `- **${m.principio}**: ${m.por_que} → ${m.como}`)
              ]
            : []),
          ...data.principios.flatMap(p => [
            `\n## ${p.nombre} (${p.original})`,
            p.idea,
            `- **En vídeo corto:** ${p.en_video_corto}`,
            `- **Blender:** ${p.blender}`,
            `- **Código:** ${p.codigo}`,
            `- **CapCut:** ${p.capcut}`,
            `- **Error típico:** ${p.error}`,
            `- **Comprueba:** ${p.comprobar}`
          ]),
          ...(data.disney_2026 ? ["\n## Qué ha publicado Disney en 2026", ...data.disney_2026.map(x => `- ${x}`)] : [])
        ])
      );
    }
  );

  server.registerTool(
    "viral_open_source_repos",
    {
      title: "Repositorios open source para animar y editar",
      description: "Curated GitHub repositories (Dec 2026) for making videos and animation: code-based video engines (HyperFrames, Remotion, Manim, Motion Canvas, three.js, GSAP), agent skills (motion design, GSAP, Remotion, reverse-engineering a video), Blender add-ons (MCP, lip sync, character generators, fSpy), AI rigging and motion (UniRig, GenMM, FreeMoCap), audio/captions, and curated lists. Each entry has its license so the user knows if it can be used commercially.",
      inputSchema: z.strictObject({
        category: z.enum(["todas", ...REPO_CATEGORIES]).default("todas"),
        level: z.enum(["todos", ...LEVELS]).default("todos"),
        response_format: formatSchema
      }),
      annotations: READ_ONLY
    },
    async ({ category, level, response_format }) => {
      const list = REPOS.filter(r => (category === "todas" || r.categoria === category) && (level === "todos" || r.nivel === level));
      const cats = [...new Set(list.map(r => r.categoria))];
      return reply(response_format, { repos: list }, () =>
        md([
          "# Repositorios de GitHub para animar, diseñar y editar (dic. 2026)",
          ...cats.flatMap(c => [`\n## ${c.replace(/_/g, " ")}`, ...list.filter(r => r.categoria === c).map(r => `- **[${r.repo}](https://github.com/${r.repo})** (${r.nivel}) — ${r.para}. Licencia: ${r.licencia}.`)]),
          "\n_Licencias: MIT/Apache/BSD permiten uso comercial; GPL/AGPL obligan a compartir el código si distribuyes el programa modificado (lo que crees con ellas es tuyo); las licencias propias tienen condiciones: léelas. Revisa siempre la licencia en el repositorio antes de usarlo._"
        ])
      );
    }
  );

  server.registerTool(
    "viral_blender_script",
    {
      title: "Script de Blender",
      description: `Get a tested Blender 5.x Python script for a vertical 9:16 animation template, with your parameters embedded. Templates:
${TEMPLATE_IDS.map(id => `- ${id}: ${TEMPLATE_INFO[id].descripcion}`).join("\n")}

How to run it: with the Blender connector (execute_blender_code) if it is connected — it builds the scene in the user's open Blender (work on a copy of their file); or save it as .py and run "blender -b -P script.py" with render=true; or use the local editor's editor_blender_render, which renders it in the background and returns the video. File paths must be paths on the user's computer.`,
      inputSchema: z.strictObject({
        template: z.enum(TEMPLATE_IDS),
        params: z
          .record(z.string(), z.unknown())
          .default({})
          .describe("Parámetros de la plantilla (ver descripción): p. ej. {lines:[{text,start,end}], accent:'#FFE600', transparent:true, duration_s:6, model_path:'C:/...glb'}"),
        include_code: z.boolean().default(true).describe("false para ver solo los parámetros disponibles")
      }),
      annotations: READ_ONLY
    },
    async ({ template, params, include_code }) => {
      const info = TEMPLATE_INFO[template];
      const head = md([
        `# Plantilla \`${template}\`: ${info.nombre}`,
        info.descripcion,
        "",
        "**Parámetros propios:**",
        ...Object.entries(info.params).map(([k, v]) => `- \`${k}\`: ${v}`),
        "**Comunes:** `duration_s`, `fps`, `resolution_percent` (pruebas: 25–50), `transparent`, `exact_colors`, `background`, `accent`, `text_color`, `render`, `output` (carpeta PNG o .mp4), `output_format` ('mp4'|'png'), `engine` ('BLENDER_EEVEE'|'CYCLES'), `save_blend`.",
        `**Por defecto:** \`${JSON.stringify(info.defaults)}\``
      ]);
      if (!include_code) return { content: [{ type: "text" as const, text: head }] };
      const code = buildBlenderScript(template as TemplateId, params as TemplateParams);
      return {
        content: [
          {
            type: "text" as const,
            text: `${head}\n\n## Cómo ejecutarlo\n1. Conector de Blender: pasa el código a execute_blender_code (construye la escena en el Blender abierto; renderiza con Ctrl+F12).\n2. Terminal: guárdalo como plantilla.py y ejecuta \`blender -b -P plantilla.py\` con params.render=true y params.output.\n3. Editor local: editor_blender_render con template="${template}" y los mismos params.\n\n\`\`\`python\n${code}\n\`\`\``
          }
        ]
      };
    }
  );
}
