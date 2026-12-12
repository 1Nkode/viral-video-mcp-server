/**
 * Los 12 principios de animación de Disney (Thomas y Johnston, "The Illusion of Life", 1981), explicados con
 * palabras propias y aplicados a vídeo corto, Blender, código (GSAP/Remotion/three.js) y CapCut.
 * Y un catálogo de repositorios de GitHub útiles para animar, editar y crear vídeo (dic. 2026).
 */

export const PRINCIPLE_IDS = [
  "aplastar_estirar",
  "anticipacion",
  "puesta_en_escena",
  "directo_y_pose_a_pose",
  "accion_continuada_y_solapada",
  "acelerar_y_frenar",
  "arcos",
  "accion_secundaria",
  "timing",
  "exageracion",
  "dibujo_solido",
  "atractivo"
] as const;
export type PrincipleId = (typeof PRINCIPLE_IDS)[number];

export interface Principle {
  nombre: string;
  original: string;
  idea: string;
  en_video_corto: string;
  blender: string;
  codigo: string;
  capcut: string;
  error: string;
  comprobar: string;
}

export const PRINCIPLES: Record<PrincipleId, Principle> = {
  aplastar_estirar: {
    nombre: "Aplastar y estirar",
    original: "Squash and stretch",
    idea: "Los cuerpos se deforman al moverse y chocar, pero conservan su volumen: si se aplastan, se ensanchan. Eso da peso y elasticidad.",
    en_video_corto: "Logos, stickers, iconos y textos que caen o rebotan: aplastar al tocar el suelo y estirar en la caída rápida.",
    blender: "Escala no uniforme (X/Y frente a Z) en el impacto, o el deformador Simple Deform (Stretch); en rigs, huesos de squash con preservación de volumen.",
    codigo: "GSAP/Remotion: scaleX 1.2 + scaleY 0.8 en el impacto, y vuelta a 1 con back.out o spring.",
    capcut: "Keyframes de escala en el golpe (ancho y alto por separado si los desvinculas) con ease out.",
    error: "Cambiar el volumen (crece en las dos direcciones) o deformar objetos rígidos que no deberían.",
    comprobar: "¿El objeto parece tener peso al tocar el suelo?"
  },
  anticipacion: {
    nombre: "Anticipación",
    original: "Anticipation",
    idea: "Antes de una acción hay un pequeño movimiento contrario que la prepara (agacharse antes de saltar). El público entiende lo que va a pasar.",
    en_video_corto: "Antes de que entre un texto grande o un corte fuerte: un mini retroceso o un 'tomar aire' de 2–4 fotogramas. También en el guion: anunciar el giro antes de darlo.",
    blender: "Una clave en sentido contrario justo antes del movimiento principal.",
    codigo: "back.in en la salida, o un keyframe previo con -5 % de desplazamiento.",
    capcut: "Keyframe de 2–3 fotogramas hacia el lado contrario antes del movimiento.",
    error: "Anticipaciones tan largas que frenan el ritmo; en redes, que sean cortas.",
    comprobar: "¿Se ve venir la acción importante una fracción de segundo antes?"
  },
  puesta_en_escena: {
    nombre: "Puesta en escena",
    original: "Staging",
    idea: "Presentar cada idea de forma que no se pueda malinterpretar: una cosa a la vez, encuadre claro, silueta legible.",
    en_video_corto: "En 9:16 manda el centro: una idea por plano, el sujeto en la zona segura, fondo que no compite y contraste alto.",
    blender: "Cámara que dirige la mirada, contraluz para separar al personaje, profundidad de campo.",
    codigo: "Un elemento animándose cada vez; el resto quieto o atenuado (opacidad 40–60 %).",
    capcut: "Recorta, desenfoca el fondo o añade viñeta para que solo destaque lo importante.",
    error: "Mover todo a la vez o poner texto encima de la cara o en la zona de botones.",
    comprobar: "Si congelas el fotograma, ¿se entiende en 1 segundo qué mirar?"
  },
  directo_y_pose_a_pose: {
    nombre: "Acción directa y pose a pose",
    original: "Straight ahead and pose to pose",
    idea: "Dos formas de animar: dibujar de principio a fin (espontáneo, ideal para fuego, agua, humo) o definir las poses clave y rellenar entre ellas (control del timing).",
    en_video_corto: "Personajes y textos: pose a pose. Efectos (partículas, humo, líquidos): directo o simulación.",
    blender: "Pose a pose: bloqueo en interpolación Constante y luego Bézier. Directo: simulaciones y Grease Pencil fotograma a fotograma.",
    codigo: "Timelines con puntos clave (pose a pose); sistemas de partículas o ruido para lo directo.",
    capcut: "Keyframes en los momentos clave; efectos y overlays de partículas para lo orgánico.",
    error: "Animar un personaje 'en directo' y perder el control del ritmo.",
    comprobar: "¿Las poses clave cuentan la historia solas?"
  },
  accion_continuada_y_solapada: {
    nombre: "Acción continuada y solapada",
    original: "Follow through and overlapping action",
    idea: "Cuando el cuerpo se para, sus partes sueltas (pelo, ropa, cola, orejas) siguen un poco y llegan tarde; las partes no se mueven todas a la vez.",
    en_video_corto: "Palabras de un título que llegan escalonadas; tarjetas que entran una detrás de otra (stagger); el accesorio de la mascota que rebota después.",
    blender: "Desfasa las curvas 2–4 fotogramas por parte (Graph Editor), o usa físicas de hueso (spring/jiggle).",
    codigo: "stagger: 0.03–0.08 s entre elementos en GSAP; delay incremental en Remotion.",
    capcut: "Escalona las entradas de cada elemento 2–4 fotogramas en la línea de tiempo.",
    error: "Todo empieza y acaba en el mismo fotograma: parece robótico.",
    comprobar: "¿Hay algo que todavía se mueve un instante después de que pare lo principal?"
  },
  acelerar_y_frenar: {
    nombre: "Acelerar y frenar (slow in, slow out)",
    original: "Slow in and slow out",
    idea: "Los movimientos arrancan despacio, van rápido en medio y frenan al llegar; casi nada se mueve a velocidad constante.",
    en_video_corto: "Entradas con ease out, salidas con ease in, desplazamientos y cámara con ease in-out; para un golpe, el medio muy rápido.",
    blender: "Interpolación Bézier con easing (o modificador de curvas); evita Linear salvo en giros continuos.",
    codigo: "power2/power3, expo.inOut para golpes, back.out para rebote; Remotion: Easing y spring().",
    capcut: "Curvas de velocidad y keyframes con 'Ease in/out'.",
    error: "Movimiento lineal (parece de presentación) o easing tan suave que flota.",
    comprobar: "¿Cada movimiento tiene arranque y frenada?"
  },
  arcos: {
    nombre: "Arcos",
    original: "Arcs",
    idea: "Los movimientos naturales siguen trayectorias curvas, no rectas.",
    en_video_corto: "Objetos que entran en curva, cámara que orbita un poco, iconos que 'saltan' en parábola.",
    blender: "Activa Motion Paths para ver la trayectoria y corrige con breakdowns; rota desde articulaciones (FK) en brazos.",
    codigo: "Mueve x e y con easings distintos (x lineal, y ease out) o usa motionPath de GSAP.",
    capcut: "Keyframes de posición con un punto intermedio desplazado para curvar la trayectoria.",
    error: "Trayectorias en línea recta que delatan la animación hecha deprisa.",
    comprobar: "Si trazas el recorrido de un punto, ¿dibuja una curva limpia?"
  },
  accion_secundaria: {
    nombre: "Acción secundaria",
    original: "Secondary action",
    idea: "Gestos pequeños que acompañan y refuerzan la acción principal sin robarle protagonismo.",
    en_video_corto: "Parpadeos, respiración, brillos o partículas suaves alrededor del producto, el subrayado que aparece bajo la palabra clave.",
    blender: "Capas de animación (NLA) aparte para parpadeo y respiración; partículas de baja intensidad.",
    codigo: "Animaciones en bucle de baja amplitud (escala 100→103 %, opacidad de brillos).",
    capcut: "Overlays sutiles (destellos, polvo) y un pequeño zoom continuo.",
    error: "Que la acción secundaria compita con la principal.",
    comprobar: "Si la quitas, ¿se siente más muerto el plano? (si no, sobra)"
  },
  timing: {
    nombre: "Timing (tiempo)",
    original: "Timing",
    idea: "El número de fotogramas de una acción define su peso, su ritmo y su emoción: pocos = rápido y ligero; muchos = lento y pesado.",
    en_video_corto: "Entradas de 6–10 fotogramas a 30 fps; impactos de 2–4; pausas antes del giro; cortes que caen en el golpe de la música.",
    blender: "Mueve claves en el Dope Sheet; anima a 'unos' (cada fotograma) para lo rápido y a 'doses' (12 fps) para estilo cartoon.",
    codigo: "Duraciones: micro 0.15–0.25 s, entradas 0.3–0.5 s, transiciones 0.5–0.8 s.",
    capcut: "Recorta y alinea clips a los beats; usa velocidad para comprimir acciones.",
    error: "Todo con la misma duración, o animaciones lentas que hacen que la gente deslice.",
    comprobar: "¿El ritmo cambia con la emoción del momento?"
  },
  exageracion: {
    nombre: "Exageración",
    original: "Exaggeration",
    idea: "Llevar poses, expresiones y movimientos más allá de lo real para que se lean con claridad; sin perder la credibilidad.",
    en_video_corto: "En pantalla pequeña todo se ve menos: expresiones un 20–30 % más grandes, zooms de golpe más marcados, textos enormes en la palabra clave.",
    blender: "Empuja las poses clave más allá del rango natural; usa shape keys exagerados en la cara.",
    codigo: "Overshoot más alto (back.out(2)), escalas de impacto de 1.2–1.3.",
    capcut: "Zoom de golpe del 115–125 % en el momento clave.",
    error: "Exagerarlo todo por igual: se pierde el contraste.",
    comprobar: "¿Se lee la emoción en una miniatura?"
  },
  dibujo_solido: {
    nombre: "Dibujo sólido (volumen)",
    original: "Solid drawing",
    idea: "Las formas tienen volumen, peso y equilibrio en el espacio; nada parece plano o recortado sin querer.",
    en_video_corto: "Sombras de contacto, luz coherente entre capas, perspectiva correcta en el texto 3D y en los elementos sobre vídeo real.",
    blender: "Revisa siluetas desde la cámara, evita poses simétricas ('gemelos'), cuida la luz de rebote.",
    codigo: "Sombras suaves bajo los elementos, profundidad con escala y desenfoque, perspectiva en three.js.",
    capcut: "Sombra y un ligero desenfoque de movimiento en los overlays para que se integren.",
    error: "Elementos que flotan sin sombra o lados izquierdo y derecho idénticos.",
    comprobar: "¿Parece que el objeto existe en la escena?"
  },
  atractivo: {
    nombre: "Atractivo (carisma)",
    original: "Appeal",
    idea: "Personajes y diseños que apetece mirar: formas claras, proporciones con contraste, personalidad reconocible (no hace falta que sean bonitos).",
    en_video_corto: "Una mascota o estilo reconocible al instante en el feed; un rasgo único y una paleta propia.",
    blender: "Proporciones con contraste (cabeza grande, cuerpo pequeño), ojos expresivos, silueta reconocible.",
    codigo: "Diseño consistente: misma tipografía, colores y personalidad de movimiento en todos los vídeos.",
    capcut: "Plantillas de marca fijas (colores, tipografía, transiciones) para que se reconozca tu contenido.",
    error: "Diseños genéricos o cambiar de estilo en cada vídeo.",
    comprobar: "¿Alguien reconocería tu vídeo sin ver tu nombre?"
  }
};

/** Novedades de Disney en 2026 aplicables a creadores. */
export const DISNEY_2026 = [
  "Pipeline híbrido 2D + CG (corto Lilo & Scratch, nov. 2026): personajes 3D mezclados con animación dibujada a mano y fondos de acuarela, para dar a cada proyecto un estilo propio en vez del 3D realista genérico. Para ti: combina 3D (Blender) con trazos dibujados (Grease Pencil) y texturas pintadas.",
  "Disney Research: 'Generative Motion Rig' como plugin de Blender (SIGGRAPH 2026): el animador marca pocas poses y controles y un modelo genera el movimiento entre ellas ('generative keyframing'); también sirve para extender y editar mocap. Es investigación: no está publicado como descarga.",
  "Disney Research: 'Cartoon Motion Model' (SIGGRAPH Asia 2026): genera movimiento 3D estilizado tipo cartoon a partir de un modelo de movimiento humano.",
  "Zootopia 2: para personajes muy elásticos estudiaron cómo se resolvía en animación dibujada, como usar varias copias del personaje en un fotograma para el desenfoque de movimiento (smear). Para ti: en movimientos muy rápidos, un fotograma 'estirado' o con copias vende la velocidad mejor que el motion blur."
];

export interface Repo {
  repo: string;
  para: string;
  licencia: string;
  categoria: string;
  nivel: "principiante" | "intermedio" | "avanzado";
}

export const REPO_CATEGORIES = ["motores_video_codigo", "skills_agentes", "blender", "ia_animacion", "audio_subtitulos", "diseno_web", "dibujo", "listas"] as const;
export type RepoCategory = (typeof REPO_CATEGORIES)[number];

export const REPOS: Repo[] = [
  // Motores de vídeo por código
  { repo: "heygen-com/hyperframes", para: "HTML/CSS/GSAP a MP4 en Chrome sin interfaz; skills para Claude y 450+ bloques", licencia: "Apache-2.0", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "remotion-dev/remotion", para: "Vídeo con React", licencia: "Propia: gratis para particulares y empresas de hasta 3 personas", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "ManimCommunity/manim", para: "Animaciones matemáticas y explicadores de datos en Python", licencia: "MIT", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "motion-canvas/motion-canvas", para: "Explicadores y diagramas animados en TypeScript", licencia: "MIT", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "midrender/revideo", para: "Fork de Motion Canvas como librería para generar vídeos por API", licencia: "MIT", categoria: "motores_video_codigo", nivel: "avanzado" },
  { repo: "mrdoob/three.js", para: "3D en el navegador (low poly, PS1, mascotas en un solo HTML)", licencia: "MIT", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "juliangarnier/anime", para: "Anime.js: animación web ligera", licencia: "MIT", categoria: "motores_video_codigo", nivel: "principiante" },
  { repo: "greensock/GSAP", para: "La librería de animación web más usada (easing, timelines, texto)", licencia: "Gratis incluso comercial (licencia propia de Webflow, no open source)", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "LottieFiles/dotlottie-web", para: "Reproducir y exportar animaciones Lottie", licencia: "MIT", categoria: "motores_video_codigo", nivel: "intermedio" },
  { repo: "tixl3d/tixl", para: "Motion graphics en tiempo real con nodos", licencia: "MIT", categoria: "motores_video_codigo", nivel: "avanzado" },
  { repo: "storytold/effectcraft", para: "App de motion graphics y composición escrita en Rust", licencia: "Apache-2.0", categoria: "motores_video_codigo", nivel: "avanzado" },
  // Skills para agentes
  { repo: "LottieFiles/motion-design-skill", para: "Enseña a los agentes timing, easing, coreografía y principios de Disney adaptados", licencia: "MIT", categoria: "skills_agentes", nivel: "principiante" },
  { repo: "greensock/gsap-skills", para: "Skills oficiales para que los agentes usen bien GSAP", licencia: "MIT", categoria: "skills_agentes", nivel: "principiante" },
  { repo: "remotion-dev/skills", para: "Skills oficiales de Remotion", licencia: "No indicada", categoria: "skills_agentes", nivel: "principiante" },
  { repo: "browser-use/video-use", para: "Editar vídeo conversando (transcripción con ElevenLabs)", licencia: "MIT", categoria: "skills_agentes", nivel: "intermedio" },
  { repo: "calesthio/OpenMontage", para: "Producción de vídeo con agentes: 12 pipelines, desde guion a montaje", licencia: "AGPL-3.0", categoria: "skills_agentes", nivel: "avanzado" },
  { repo: "JuneYaooo/rea-video", para: "Desmonta un vídeo plano a plano y explica cómo rehacerlo", licencia: "Apache-2.0", categoria: "skills_agentes", nivel: "intermedio" },
  { repo: "NiazMorshed2007/reanimate", para: "Reconstruye una animación fotograma a fotograma y comprueba la copia", licencia: "MIT", categoria: "skills_agentes", nivel: "intermedio" },
  { repo: "Vincentwei1021/mg-styles-15", para: "15 estilos de motion design con prompts y código", licencia: "MIT", categoria: "skills_agentes", nivel: "principiante" },
  { repo: "patch-gg/pixelfx", para: "244 efectos de pixel art y una skill para crear más", licencia: "MIT", categoria: "skills_agentes", nivel: "principiante" },
  { repo: "Tejashmakwana/motionmaxxing", para: "Revisa vídeos hechos con IA para que parezcan de motion designer", licencia: "Apache-2.0", categoria: "skills_agentes", nivel: "intermedio" },
  // Blender
  { repo: "ahujasid/blender-mcp", para: "Que Claude controle Blender (comunidad; también existe el conector oficial de Blender)", licencia: "MIT", categoria: "blender", nivel: "principiante" },
  { repo: "DanielSWolf/rhubarb-lip-sync", para: "Lip sync automático desde el audio (6–9 bocas)", licencia: "MIT", categoria: "blender", nivel: "principiante" },
  { repo: "scaredyfish/blender-rhubarb-lipsync", para: "Add-on de Blender que aplica Rhubarb a una biblioteca de poses de boca", licencia: "Ver repositorio", categoria: "blender", nivel: "principiante" },
  { repo: "novincode/lipkit", para: "Lip sync automático para Grease Pencil (2D) y shape keys (3D)", licencia: "Ver repositorio", categoria: "blender", nivel: "principiante" },
  { repo: "Charley3d/lip-sync", para: "Lip sync multilingüe para Blender 4.4+ (extensión oficial)", licencia: "GPL-3.0", categoria: "blender", nivel: "principiante" },
  { repo: "UuuNyaa/blender_motion_generate_tools", para: "Generar movimiento con modelos de IA dentro de Blender", licencia: "Ver repositorio", categoria: "blender", nivel: "avanzado" },
  { repo: "stuffmatic/fSpy", para: "Igualar la cámara a una foto para modelar o integrar 3D", licencia: "GPL-3.0", categoria: "blender", nivel: "intermedio" },
  { repo: "makehumancommunity/mpfb2", para: "MPFB: generador de humanos para Blender (sucesor de MakeHuman)", licencia: "GPL-3.0", categoria: "blender", nivel: "principiante" },
  { repo: "Upliner/CharMorph", para: "Creación de personajes en Blender (sucesor de MB-Lab)", licencia: "GPL-3.0", categoria: "blender", nivel: "principiante" },
  // IA para animación
  { repo: "VAST-AI-Research/UniRig", para: "Esqueleto automático para casi cualquier modelo 3D (humanos, animales, criaturas); necesita GPU de 8 GB+", licencia: "MIT", categoria: "ia_animacion", nivel: "avanzado" },
  { repo: "VAST-AI-Research/SkinTokens", para: "Sucesor de UniRig para rig y pesos de piel", licencia: "Ver repositorio", categoria: "ia_animacion", nivel: "avanzado" },
  { repo: "wyysf-98/GenMM", para: "Síntesis de movimiento a partir de ejemplos (motion matching generativo)", licencia: "Ver repositorio", categoria: "ia_animacion", nivel: "avanzado" },
  { repo: "freemocap/freemocap", para: "Captura de movimiento gratis con cámaras normales", licencia: "AGPL-3.0", categoria: "ia_animacion", nivel: "avanzado" },
  // Audio y subtítulos
  { repo: "m-bain/whisperX", para: "Transcripción con tiempos por palabra", licencia: "BSD-2-Clause", categoria: "audio_subtitulos", nivel: "intermedio" },
  { repo: "FFmpeg/FFmpeg", para: "Cortar, convertir, mezclar y exportar todo", licencia: "LGPL/GPL", categoria: "audio_subtitulos", nivel: "intermedio" },
  { repo: "getopenscreen/openscreen", para: "Graba la pantalla y la convierte en una demo pulida", licencia: "MIT", categoria: "audio_subtitulos", nivel: "principiante" },
  // Diseño web y de marca
  { repo: "google-labs-code/design.md", para: "Especificación abierta DESIGN.md y su CLI (lint de contraste, exportar a Tailwind y tokens W3C)", licencia: "Apache-2.0", categoria: "diseno_web", nivel: "intermedio" },
  { repo: "google-labs-code/stitch-skills", para: "Skills de Google Labs para Stitch: diseñar pantallas, escribir DESIGN.md, exportar a React", licencia: "Ver repositorio (no es producto oficial de Google)", categoria: "diseno_web", nivel: "intermedio" },
  { repo: "VoltAgent/awesome-design-md", para: "DESIGN.md listos sacados de webs conocidas para inspirar tu sistema de diseño", licencia: "MIT", categoria: "diseno_web", nivel: "principiante" },
  { repo: "VoltAgent/awesome-claude-design", para: "DESIGN.md pensados para Claude Design", licencia: "Ver repositorio", categoria: "diseno_web", nivel: "principiante" },
  // Dibujo e ilustración
  { repo: "sandraschi/inkscape-mcp", para: "Claude crea, edita, anima y exporta SVG con Inkscape", licencia: "Ver repositorio", categoria: "dibujo", nivel: "intermedio" },
  { repo: "Comfy-Org/comfy-mcp", para: "MCP oficial de ComfyUI: imagen y vídeo con modelos abiertos en tu GPU", licencia: "AGPL-3.0 o comercial", categoria: "dibujo", nivel: "avanzado" },
  { repo: "artokun/comfyui-mcp", para: "MCP + plugin de ComfyUI con 100+ herramientas y skills (Flux, WAN, LTX)", licencia: "Ver repositorio", categoria: "dibujo", nivel: "avanzado" },
  // Edición en programas profesionales
  { repo: "samuelgursky/davinci-resolve-mcp", para: "Controlar DaVinci Resolve desde Claude (línea de tiempo, color, render)", licencia: "MIT", categoria: "audio_subtitulos", nivel: "intermedio" },
  { repo: "dha-aa/ae-motion", para: "Claude anima en After Effects: capas, keyframes, expresiones, cámara 3D, render", licencia: "MIT", categoria: "motores_video_codigo", nivel: "intermedio" },
  // Listas
  { repo: "agmmnn/awesome-blender", para: "Lista curada de add-ons, herramientas, IA/MCP y recursos de Blender", licencia: "Lista", categoria: "listas", nivel: "principiante" },
  { repo: "yihui-dev/awesome-opus5-5-videos", para: "Vídeos hechos con Claude y sus prompts", licencia: "MIT", categoria: "listas", nivel: "principiante" }
];

/** Revisión de una animación descrita con los 12 principios: qué falta y cómo arreglarlo. */
export function reviewAnimation(description: string, medium: "blender" | "codigo" | "capcut" = "codigo") {
  const t = description.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const has = (...k: string[]) => k.some(x => t.includes(x));
  const checks: { id: PrincipleId; ok: boolean; motivo: string }[] = [
    { id: "acelerar_y_frenar", ok: has("ease", "suav", "frena", "acelera", "curva", "spring", "rebote", "back"), motivo: "No mencionas curvas: si es lineal parecerá barato." },
    { id: "anticipacion", ok: has("anticip", "prepar", "retroce", "antes de"), motivo: "Falta anticipar las acciones fuertes." },
    { id: "accion_continuada_y_solapada", ok: has("escalon", "stagger", "desfas", "una tras otra", "uno tras otro", "solap", "retraso"), motivo: "Si todo entra a la vez, escalona 2–4 fotogramas." },
    { id: "aplastar_estirar", ok: has("aplast", "estir", "squash", "stretch", "rebot", "deform"), motivo: "Los impactos ganan peso con aplastar y estirar." },
    { id: "arcos", ok: has("arco", "curva", "parabol", "orbita", "trayectoria"), motivo: "Revisa que las trayectorias sean curvas." },
    { id: "timing", ok: has("segundo", "fotograma", "frames", "ritmo", "beat", "golpe", "rapido", "lento"), motivo: "Define cuánto dura cada acción (6–10 fotogramas para entradas)." },
    { id: "puesta_en_escena", ok: has("centro", "encuadr", "foco", "una cosa", "zona segura", "fondo"), motivo: "Asegura una sola idea por plano y el centro despejado." },
    { id: "accion_secundaria", ok: has("parpad", "respir", "brillo", "particul", "subray", "secundari"), motivo: "Añade un detalle secundario sutil para dar vida." },
    { id: "exageracion", ok: has("exager", "zoom de golpe", "enorme", "grande", "impacto"), motivo: "En móvil, exagera un 20–30 % para que se lea." },
    { id: "dibujo_solido", ok: has("sombra", "volumen", "luz", "profundidad", "perspectiva"), motivo: "Añade sombras y luz coherente para que no flote." },
    { id: "atractivo", ok: has("personaj", "mascota", "estilo", "marca", "paleta", "expresi"), motivo: "Define un rasgo y una paleta reconocibles." }
  ];
  const faltan = checks.filter(c => !c.ok);
  const score = Math.round(((checks.length - faltan.length) / checks.length) * 100);
  return {
    puntuacion: score,
    cumple: checks.filter(c => c.ok).map(c => PRINCIPLES[c.id].nombre),
    mejoras: faltan.map(c => ({ principio: PRINCIPLES[c.id].nombre, por_que: c.motivo, como: PRINCIPLES[c.id][medium === "blender" ? "blender" : medium === "capcut" ? "capcut" : "codigo"] }))
  };
}
