/**
 * Catálogo de conectores y servidores MCP que complementan este MCP (dic. 2026), y la bienvenida que
 * recomienda cuáles conectar según lo que quiere hacer el usuario, su presupuesto y su equipo.
 * Precios y límites cambian a menudo: el catálogo indica la fecha y pide comprobarlos.
 */

export const GOALS = [
  "videos_virales",
  "subtitulos_y_cortes",
  "animacion_3d",
  "animacion_2d_y_motion",
  "personajes_y_rigging",
  "ilustracion_y_dibujo",
  "miniaturas_y_graficos",
  "diseno_web",
  "voz_y_audio",
  "video_con_ia",
  "juegos_roblox"
] as const;
export type Goal = (typeof GOALS)[number];

export const GOAL_LABELS: Record<Goal, string> = {
  videos_virales: "Ideas, guiones y estrategia de vídeos virales",
  subtitulos_y_cortes: "Editar: cortes, subtítulos, música al ritmo",
  animacion_3d: "Animación 3D y anuncios de producto",
  animacion_2d_y_motion: "Animación 2D y motion graphics",
  personajes_y_rigging: "Personajes, esqueleto y movimiento",
  ilustracion_y_dibujo: "Dibujar e ilustrar (estilo propio)",
  miniaturas_y_graficos: "Miniaturas, portadas y gráficos para redes",
  diseno_web: "Diseñar páginas web y apps",
  voz_y_audio: "Voz en off, música y efectos",
  video_con_ia: "Generar vídeo o avatares con IA",
  juegos_roblox: "Crear juegos en Roblox (y sus tráileres)"
};

export type Price = "gratis" | "freemium" | "pago";
export type Setup = "directorio_claude" | "url_personalizada" | "instalacion_local" | "claude_code";

export interface Connector {
  id: string;
  nombre: string;
  para: string;
  objetivos: Goal[];
  precio: Price;
  precio_detalle: string;
  como: Setup;
  pasos: string;
  url?: string;
  necesita_pc: boolean;
  oficial: boolean;
  nota?: string;
}

export const CONNECTORS: Connector[] = [
  // Este proyecto
  {
    id: "viral_video",
    nombre: "Viral Video (este MCP)",
    para: "Estrategia, hooks, guiones, consejo de audiencia, planes de edición y animación, memoria de tus estadísticas",
    objetivos: ["videos_virales", "animacion_3d", "animacion_2d_y_motion", "diseno_web"],
    precio: "gratis",
    precio_detalle: "Gratis",
    como: "url_personalizada",
    pasos: "Ya lo tienes conectado.",
    url: "https://viral-video-mcp-server.nksleepp.workers.dev/mcp",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "editor_local",
    nombre: "Editor local de Viral Video",
    para: "Edita en tu ordenador: cortes, subtítulos, música al ritmo, copiar estilos, render de Blender, overlays para CapCut",
    objetivos: ["subtitulos_y_cortes", "animacion_3d", "animacion_2d_y_motion", "miniaturas_y_graficos"],
    precio: "gratis",
    precio_detalle: "Gratis; usa tu ordenador, no la nube",
    como: "instalacion_local",
    pasos: "Descarga el proyecto, ejecuta instalar.bat (Windows) y reinicia Claude Desktop. instalar-extras.bat añade Remotion, HyperFrames, video-use y Blender.",
    url: "https://github.com/1Nkode/viral-video-mcp-server/tree/main/editor",
    necesita_pc: true,
    oficial: true
  },
  {
    id: "roblox_studio",
    nombre: "Roblox Studio (MCP oficial, integrado en Studio)",
    para: "Claude explora y edita tu juego abierto: scripts Luau, ejecutar código, pruebas de juego, capturas y vídeo, buscar e insertar modelos, generar mallas, materiales y animaciones con la IA de Roblox",
    objetivos: ["juegos_roblox", "animacion_3d", "personajes_y_rigging"],
    precio: "gratis",
    precio_detalle: "Gratis con Roblox Studio; algunas herramientas generativas tienen cupos",
    como: "instalacion_local",
    pasos: "Abre Roblox Studio → Assistant → menú … → Manage MCP Servers → activa 'Enable Studio as MCP server' → en Quick connect elige Claude Desktop (o añade el comando %LOCALAPPDATA%\\Roblox\\mcp.bat) → reinicia Claude Desktop.",
    url: "https://create.roblox.com/docs/studio/mcp",
    necesita_pc: true,
    oficial: true,
    nota: "Trabaja sobre el lugar abierto: guarda una copia antes de pedir cambios grandes. El servidor antiguo de GitHub (studio-rust-mcp-server) está archivado; usa el integrado."
  },
  // Directorio de Claude
  {
    id: "blender",
    nombre: "Blender (oficial, de Blender Lab)",
    para: "Claude construye y anima escenas 3D en tu Blender abierto; ejecuta nuestras plantillas",
    objetivos: ["animacion_3d", "personajes_y_rigging", "animacion_2d_y_motion"],
    precio: "gratis",
    precio_detalle: "Gratis, cualquier plan de Claude (en Claude Desktop); Blender 4.2 o superior",
    como: "directorio_claude",
    pasos: "Claude Desktop → Personalizar → Conectores → busca Blender (de Blender Lab) → Instalar. Después instala el add-on de blender.org/lab/mcp-server, pulsa N en Blender y Connect.",
    url: "https://claude.com/connectors/blender",
    necesita_pc: true,
    oficial: true,
    nota: "No uses a la vez el blender-mcp de la comunidad: Blender acepta un solo cliente."
  },
  {
    id: "adobe",
    nombre: "Adobe (Adobe for creativity)",
    para: "Más de 50 herramientas de Photoshop, Premiere, Lightroom, Illustrator y Express: recortar, retocar, quitar fondos, adaptar vídeos a cada red",
    objetivos: ["miniaturas_y_graficos", "subtitulos_y_cortes", "ilustracion_y_dibujo"],
    precio: "freemium",
    precio_detalle: "Unas 40 herramientas gratis como invitado; ilimitado con Creative Cloud de pago",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Adobe → Conectar e inicia sesión con tu Adobe ID.",
    necesita_pc: false,
    oficial: true,
    nota: "Trabaja en la nube, a nivel Express; el control de tus proyectos locales de Photoshop/Premiere llegará con la integración local de Adobe (beta prevista a principios de 2027)."
  },
  {
    id: "canva",
    nombre: "Canva",
    para: "Buscar, crear, autocompletar y exportar diseños: miniaturas, portadas, carruseles",
    objetivos: ["miniaturas_y_graficos", "diseno_web"],
    precio: "freemium",
    precio_detalle: "Canva gratis o Pro (algunas funciones, como autocompletar plantillas de marca, son de planes superiores)",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Canva → Conectar. Alternativa en Claude Desktop sin plan de pago: configurarlo como servidor MCP (Node 22.16+).",
    url: "https://mcp.canva.com/mcp",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "figma",
    nombre: "Figma (oficial)",
    para: "Leer y escribir diseños en Figma, pasar diseño a código",
    objetivos: ["diseno_web", "miniaturas_y_graficos"],
    precio: "freemium",
    precio_detalle: "Plan gratis: muy pocas llamadas al mes; para uso real, plan Professional con asiento Full o Dev",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Figma, o en Claude Code: claude mcp add --transport http figma https://mcp.figma.com/mcp",
    url: "https://mcp.figma.com/mcp",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "figma_comunidad",
    nombre: "Figma para plan gratis (comunidad)",
    para: "Leer y escribir en Figma mediante un plugin, sin límite de llamadas",
    objetivos: ["diseno_web"],
    precio: "gratis",
    precio_detalle: "Gratis (proyectos de la comunidad, p. ej. figma-mcp-go o figma-free-mcp)",
    como: "instalacion_local",
    pasos: "Instala el servidor y el plugin de desarrollo en Figma Desktop siguiendo su README.",
    url: "https://github.com/vkhanhqui/figma-mcp-go",
    necesita_pc: true,
    oficial: false,
    nota: "No es de Figma: revisa el código y los permisos antes de instalar."
  },
  {
    id: "descript",
    nombre: "Descript",
    para: "Importar, editar y crear vídeo con instrucciones; editar por texto",
    objetivos: ["subtitulos_y_cortes", "voz_y_audio"],
    precio: "freemium",
    precio_detalle: "Plan gratis limitado; planes de pago para exportar sin marca y más horas",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Descript → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "elevenlabs",
    nombre: "ElevenLabs",
    para: "Voz en off, voces diseñadas, efectos de sonido, música, imagen y vídeo",
    objetivos: ["voz_y_audio", "video_con_ia"],
    precio: "freemium",
    precio_detalle: "Créditos gratis cada mes; más créditos con planes de pago",
    como: "directorio_claude",
    pasos: "Claude → Conectores → ElevenLabs → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "picsart",
    nombre: "Picsart Media Studio",
    para: "Convertir clips y fotos en vídeos terminados",
    objetivos: ["video_con_ia", "miniaturas_y_graficos"],
    precio: "freemium",
    precio_detalle: "Gratis con límites; Picsart de pago para más",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Picsart Media Studio → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "higgsfield",
    nombre: "Higgsfield",
    para: "Vídeo e imagen con IA (Seedance, Kling, Veo…), avatares y Shorts Studio",
    objetivos: ["video_con_ia"],
    precio: "pago",
    precio_detalle: "Créditos de pago (prueba limitada)",
    como: "url_personalizada",
    pasos: "Claude → Conectores → Añadir conector personalizado → pega la URL e inicia sesión.",
    url: "https://mcp.higgsfield.ai/mcp",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "invideo",
    nombre: "invideo",
    para: "Vídeos completos con IA a partir de un guion",
    objetivos: ["video_con_ia"],
    precio: "freemium",
    precio_detalle: "Plan gratis con marca de agua; de pago para exportar limpio",
    como: "url_personalizada",
    pasos: "Claude → Conectores → Añadir conector personalizado → pega la URL.",
    url: "https://mcp.invideo.io/mcp",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "framer",
    nombre: "Framer",
    para: "Diseñar, actualizar y publicar webs",
    objetivos: ["diseno_web"],
    precio: "freemium",
    precio_detalle: "Gratis con subdominio de Framer; de pago para dominio propio",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Framer → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "webflow",
    nombre: "Webflow",
    para: "Crear y publicar webs y contenido del CMS",
    objetivos: ["diseno_web"],
    precio: "freemium",
    precio_detalle: "Gratis para empezar; planes de pago para publicar con dominio",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Webflow → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "mobbin",
    nombre: "Mobbin",
    para: "Referencias reales de interfaces de apps y webs",
    objetivos: ["diseno_web"],
    precio: "freemium",
    precio_detalle: "Gratis limitado; de pago para toda la biblioteca",
    como: "directorio_claude",
    pasos: "Claude → Conectores → Mobbin → Conectar.",
    necesita_pc: false,
    oficial: true
  },
  {
    id: "stitch",
    nombre: "Google Stitch",
    para: "Generar pantallas de webs y apps desde texto, variantes y sistemas de diseño (DESIGN.md); exporta HTML/Tailwind",
    objetivos: ["diseno_web"],
    precio: "gratis",
    precio_detalle: "Gratis (Google Labs) con cupo mensual de generaciones",
    como: "claude_code",
    pasos: "Crea una API key en los ajustes de Stitch. En Claude Code: claude mcp add stitch --transport http https://stitch.googleapis.com/mcp --header \"X-Goog-Api-Key: TU_CLAVE\". Las skills oficiales están en google-labs-code/stitch-skills.",
    url: "https://stitch.withgoogle.com",
    necesita_pc: true,
    oficial: true,
    nota: "Pide la clave en una cabecera, así que se usa desde Claude Code o la configuración de Claude Desktop, no como conector de claude.ai. Nunca pegues tu clave en un chat."
  },
  // Instalación local (comunidad)
  {
    id: "davinci",
    nombre: "DaVinci Resolve MCP (comunidad)",
    para: "Controlar proyectos, líneas de tiempo, color y render de DaVinci Resolve",
    objetivos: ["subtitulos_y_cortes"],
    precio: "gratis",
    precio_detalle: "El MCP es gratis; la mayoría necesita DaVinci Resolve Studio (de pago); hay una versión Lua para la edición gratuita",
    como: "instalacion_local",
    pasos: "git clone del repositorio y python install.py; en Resolve: Preferencias → General → scripting externo en Local.",
    url: "https://github.com/samuelgursky/davinci-resolve-mcp",
    necesita_pc: true,
    oficial: false
  },
  {
    id: "after_effects",
    nombre: "After Effects MCP (comunidad)",
    para: "Crear composiciones, capas, keyframes, expresiones y render en After Effects",
    objetivos: ["animacion_2d_y_motion"],
    precio: "pago",
    precio_detalle: "MCP gratis (MIT), pero After Effects es de pago",
    como: "instalacion_local",
    pasos: "Sigue el README (p. ej. ae-motion o mcp-aftereffects) y activa en AE que los scripts puedan escribir archivos.",
    url: "https://github.com/dha-aa/ae-motion",
    necesita_pc: true,
    oficial: false
  },
  {
    id: "krita",
    nombre: "Krita MCP (comunidad)",
    para: "Que Claude pinte en Krita: lienzos, pinceles, trazos, capas y exportación",
    objetivos: ["ilustracion_y_dibujo"],
    precio: "gratis",
    precio_detalle: "Gratis (Krita y el MCP)",
    como: "instalacion_local",
    pasos: "Instala el plugin en Krita y añade el servidor MCP según su README.",
    url: "https://glama.ai/mcp/servers/integrations/krita",
    necesita_pc: true,
    oficial: false
  },
  {
    id: "inkscape",
    nombre: "Inkscape MCP (comunidad)",
    para: "Crear, editar, animar y exportar SVG vectoriales (logos, iconos, ilustración plana)",
    objetivos: ["ilustracion_y_dibujo", "miniaturas_y_graficos", "animacion_2d_y_motion"],
    precio: "gratis",
    precio_detalle: "Gratis",
    como: "instalacion_local",
    pasos: "Descarga el .mcpb de sandraschi/inkscape-mcp y arrástralo a Claude Desktop (o sigue el README).",
    url: "https://github.com/sandraschi/inkscape-mcp",
    necesita_pc: true,
    oficial: false
  },
  {
    id: "comfyui",
    nombre: "ComfyUI MCP",
    para: "Imagen, vídeo y audio con modelos abiertos (Flux, WAN, LTX…) en tu GPU o en Comfy Cloud",
    objetivos: ["video_con_ia", "ilustracion_y_dibujo", "miniaturas_y_graficos"],
    precio: "freemium",
    precio_detalle: "Gratis en local (necesitas una GPU potente); Comfy Cloud es de pago",
    como: "instalacion_local",
    pasos: "Instala ComfyUI Desktop y el MCP oficial (Comfy-Org/comfy-mcp) o el de la comunidad (artokun/comfyui-mcp).",
    url: "https://github.com/Comfy-Org/comfy-mcp",
    necesita_pc: true,
    oficial: true
  }
];

export interface SetupAnswer {
  goals: Goal[];
  budget: "solo_gratis" | "algo_de_pago" | "lo_mejor";
  device: "windows" | "mac" | "linux" | "solo_movil";
  app: "claude_web_o_movil" | "claude_desktop" | "claude_code";
}

const PRICE_ORDER: Record<Price, number> = { gratis: 0, freemium: 1, pago: 2 };

/** Recomienda conectores para lo que quiere hacer el usuario, con su presupuesto y su equipo. */
export function recommendConnectors(a: SetupAnswer) {
  const maxPrice = a.budget === "solo_gratis" ? 1 : 2; // freemium tiene plan gratis
  const hasPc = a.device !== "solo_movil";
  const canLocal = hasPc && a.app !== "claude_web_o_movil";
  const scored = CONNECTORS.filter(c => c.id !== "viral_video")
    .map(c => {
      const match = c.objetivos.filter(g => a.goals.includes(g)).length;
      return { c, match };
    })
    .filter(x => x.match > 0 && PRICE_ORDER[x.c.precio] <= maxPrice);

  const ahora: Connector[] = [];
  const luego: { c: Connector; motivo: string }[] = [];
  for (const { c } of scored.sort((x, y) => y.match - x.match || PRICE_ORDER[x.c.precio] - PRICE_ORDER[y.c.precio])) {
    if (c.necesita_pc && !hasPc) luego.push({ c, motivo: "Necesita un ordenador." });
    else if ((c.como === "instalacion_local" || c.como === "claude_code") && !canLocal)
      luego.push({ c, motivo: "Se instala en el ordenador: úsalo desde Claude Desktop o Claude Code." });
    else if (c.precio === "pago" && a.budget === "solo_gratis") luego.push({ c, motivo: "Es de pago." });
    else ahora.push(c);
  }
  // Evitar duplicados que compiten (Figma oficial vs comunidad)
  const ids = new Set(ahora.map(c => c.id));
  const final = ahora.filter(c => !(c.id === "figma_comunidad" && ids.has("figma") && a.budget !== "solo_gratis"));
  const prioridad = final.slice(0, 5);
  const extra = final.slice(5);
  return { prioridad, extra, luego };
}

export function connectorLine(c: Connector) {
  return `**${c.nombre}** — ${c.para}. _${c.precio_detalle}._${c.oficial ? "" : " (comunidad)"}\n  Cómo: ${c.pasos}${c.url ? ` (${c.url})` : ""}${c.nota ? `\n  Ojo: ${c.nota}` : ""}`;
}

// ------------------------------------------------------- comprobación de conexiones

/** Conectores que el MCP pide siempre (imprescindibles) y los recomendados. */
export const ESSENTIALS = [
  { id: "editor_local", detecta: ["editor_"], por_que: "Edita de verdad en tu ordenador: cortes, subtítulos, música al ritmo, copiar estilos y render de Blender sin gastar la nube.", solo_pc: true },
  { id: "blender", detecta: ["blender"], por_que: "Sin él, Claude solo te da scripts; con él, construye y anima las escenas 3D en tu Blender abierto.", solo_pc: true },
  { id: "adobe", detecta: ["adobe", "canva"], por_que: "Miniaturas, portadas, quitar fondos y adaptar vídeos a cada red (vale Adobe o Canva).", solo_pc: false }
] as const;

export const RECOMMENDED = [
  { id: "elevenlabs", detecta: ["elevenlabs"], por_que: "Voz en off, efectos de sonido y música." },
  { id: "descript", detecta: ["descript"], por_que: "Editar por texto y pulir el audio." },
  { id: "figma", detecta: ["figma", "stitch"], por_que: "Diseñar webs y piezas de marca (vale Figma o Stitch)." },
  { id: "higgsfield", detecta: ["higgsfield", "invideo", "comfy"], por_que: "Vídeo e imagen con IA (vale Higgsfield, invideo o ComfyUI)." },
  { id: "roblox_studio", detecta: ["roblox"], por_que: "Para crear juegos de Roblox: Claude edita, prueba y graba tu juego en Studio usando la guía roblox_*." }
] as const;

export function connectionCheck(connected: string[], device: "pc" | "solo_movil" = "pc") {
  const seen = connected.map(c => c.toLowerCase());
  const has = (keys: readonly string[]) => keys.some(k => seen.some(s => s.includes(k)));
  const byId = (id: string) => CONNECTORS.find(c => c.id === id)!;
  const faltan = ESSENTIALS.filter(e => !has(e.detecta) && (device === "pc" || !e.solo_pc)).map(e => ({ ...byId(e.id), por_que: e.por_que }));
  const recomendados = RECOMMENDED.filter(r => !has(r.detecta)).map(r => ({ ...byId(r.id), por_que: r.por_que }));
  const conectados = [...ESSENTIALS, ...RECOMMENDED].filter(e => has(e.detecta)).map(e => byId(e.id).nombre);
  return { conectados, faltan_imprescindibles: faltan, recomendados_que_faltan: recomendados, completo: faltan.length === 0 };
}

/** Recordatorio breve que se añade a las herramientas que funcionan mejor con un conector. */
export const TOOL_NUDGES: Record<string, string> = {
  viral_blender_script: "🔌 Con el conector de Blender (gratis) Claude ejecuta este script en tu Blender; con el editor local lo renderiza y te da el vídeo. Si no los tienes, pide los pasos con viral_connection_check.",
  viral_build_edit_plan: "🔌 Con el editor local este plan se aplica solo (cortes, subtítulos, música). Si no lo tienes, pide los pasos con viral_connection_check.",
  viral_animation_plan: "🔌 Para animarlo de verdad conecta Blender y el editor local (gratis). Pasos: viral_connection_check.",
  viral_animation_prompt: "🔌 Con Blender, Higgsfield o ComfyUI conectados Claude puede generar este estilo directamente. Pasos: viral_connection_check.",
  viral_image_prompt: "🔌 Con Adobe, Canva o un generador de imágenes conectado, Claude puede crear la imagen sin que copies nada. Pasos: viral_connection_check.",
  roblox_game_media_plan: "🔌 Con el conector Roblox Studio Claude graba el juego por ti, y con el editor local monta el tráiler. Pasos: viral_connection_check.",
  viral_design_md: "🔌 Con Stitch o Figma conectados, Claude aplica este DESIGN.md a tus pantallas. Pasos: viral_connection_check."
};
