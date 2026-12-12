/**
 * "Looks" de animación: la misma escena en distintos estilos visuales, con un prompt listo para pedírselo a Claude
 * (HTML + three.js/canvas, HyperFrames, Remotion o Blender) o a un generador de vídeo con IA (Higgsfield, Kling, Veo…).
 */

export const LOOK_IDS = [
  "pixel_art",
  "pizarra",
  "boceto_luminoso",
  "ps2_low_poly",
  "comic",
  "vector_plano",
  "linea_minimalista",
  "cgi",
  "lego",
  "3d_explicativo",
  "collage_vox",
  "papel_recortado",
  "plastilina",
  "neon_synthwave",
  "voxel",
  "cine_3d",
  "comic_3d_multiverso",
  "accion_tv_limpia",
  "acuarela_pintada",
  "luz_volumetrica_2d",
  "cuaderno_garabatos"
] as const;
export type LookId = (typeof LOOK_IDS)[number];

export const ENGINES = ["html_threejs", "hyperframes", "remotion", "blender", "video_ia"] as const;
export type Engine = (typeof ENGINES)[number];

export interface Look {
  nombre: string;
  sensacion: string;
  receta: string[];
  paleta: string[];
  movimiento: string;
  motor_recomendado: Engine;
  prompt_ia: string;
}

export const LOOKS: Record<LookId, Look> = {
  acuarela_pintada: {
    nombre: "3D pintado a mano",
    sensacion: "Cuento ilustrado que se mueve; cálido y artesanal",
    receta: [
      "Pinceladas visibles en entorno y personajes (texturas pintadas o filtro de pinceladas tipo Kuwahara)",
      "Fondos pintados con mucho detalle; personajes con menos detalle y siluetas claras",
      "Ritmo suave en la calma y escalonado (a doses o treses) en la acción",
      "Luz cálida con contraluz y bruma; paleta planificada por escenas (color script)",
      "Efectos (humo, chispas, polvo) dibujados en 2D encima"
    ],
    paleta: ["#2F4858", "#86BBD8", "#F6AE2D", "#F26419", "#E8DCC4", "#5B8E7D"],
    movimiento: "Suave con golpes escalonados; cámara que se mueve despacio por el cuadro",
    motor_recomendado: "blender",
    prompt_ia: "3D animation with a hand-painted look, visible brush strokes on characters and environment, painterly storybook style, warm backlight and haze, 2D hand-drawn effects, original character"
  },
  luz_volumetrica_2d: {
    nombre: "2D con luz volumétrica",
    sensacion: "Dibujo clásico con profundidad de cine",
    receta: [
      "Personaje dibujado a mano con línea limpia y color plano",
      "Capa de sombra en Multiplicar que sigue la forma y capa de luz cálida en Pantalla/Añadir",
      "Luz de borde (rim light) en el lado de la fuente de luz y luz de rebote suave en el lado contrario",
      "Textura sutil (papel o grano) encima del color",
      "Fondos pintados con atmósfera y la misma dirección de luz"
    ],
    paleta: ["#1E2A3A", "#3E5C76", "#F4A259", "#F8E9A1", "#BC4B51", "#F2F2F2"],
    movimiento: "Animación 2D completa y fluida, con luces que acompañan al movimiento",
    motor_recomendado: "blender",
    prompt_ia: "traditional 2D hand-drawn animation with volumetric lighting, soft shadows and rim light following the drawing, subtle paper texture, painted atmospheric backgrounds, original character"
  },
  cuaderno_garabatos: {
    nombre: "Cuaderno de garabatos",
    sensacion: "Hecho por una persona real; divertido, joven e imperfecto",
    receta: [
      "Líneas temblorosas que se redibujan cada 2 fotogramas (line boil)",
      "Sombras con rayado a mano en vez de degradados",
      "Garabatos, flechas, estrellas y pegatinas 2D encima del vídeo o del 3D para marcar emociones",
      "Animación a doses y formas algo 'grumosas', nada perfecto",
      "Textura de papel de libreta (cuadrícula o rayas)"
    ],
    paleta: ["#FFFDF5", "#2B2B2B", "#FF5D73", "#3DDC97", "#4D9DE0", "#FFE066"],
    movimiento: "A doses, con rebotes exagerados y garabatos que aparecen de golpe",
    motor_recomendado: "hyperframes",
    prompt_ia: "notebook doodle animation style, shaky hand-drawn lines, cross-hatching shading, sketchbook paper texture, 2D doodles and stickers over the scene, animated on twos, playful and imperfect, original character"
  },
  comic_3d_multiverso: {
    nombre: "Cómic 3D multiverso (inspirado en Spider-Verse)",
    sensacion: "Una viñeta de cómic que cobra vida: crujiente, rápida, rompe las reglas del 3D",
    receta: [
      "Anima sobre todo 'a doses' (12 poses por segundo a 24 fps) y pasa 'a unos' solo en los momentos rápidos o cuando el personaje gana confianza",
      "Sin desenfoque de movimiento: en los movimientos rápidos usa 1–2 fotogramas de smear, copias de la pose (eco) o líneas de velocidad, nunca más",
      "Sin profundidad de campo: lo que está desenfocado se separa en colores desplazados (desregistro de impresión: cian y magenta movidos 2–6 px)",
      "Sombras con trama de puntos (halftone) y rayado (hatching) en vez de degradados; luces con puntos de color",
      "Líneas de tinta encima del 3D: unas para la forma (nariz, barbilla) y otras para la actuación (arrugas de expresión)",
      "Onomatopeyas, recuadros de texto de cómic y cortes como cambio de viñeta; impactos con 2–4 fotogramas de destellos 2D dibujados",
      "Cada mundo o personaje puede tener su propio estilo (acuarela, collage punk, futurista…), igual que en la segunda película"
    ],
    paleta: ["#E3242B", "#1E3A8A", "#FFD23F", "#FF3EA5", "#00E5FF", "#0B0B0F", "#F5F1E8"],
    movimiento: "A doses con golpes a unos; poses muy marcadas; anticipación corta y salidas explosivas",
    motor_recomendado: "blender",
    prompt_ia: "3D animation styled like a printed comic book, animated on twos, no motion blur, smear frames, halftone dots and cross-hatching shading, hand-drawn ink lines over 3D, chromatic offset misregistration instead of depth of field, onomatopoeia text, punchy saturated colors, original character"
  },
  accion_tv_limpia: {
    nombre: "Acción TV limpia (inspirado en The Spectacular Spider-Man)",
    sensacion: "Serie de acción 2D fluida, clara y con mucho ritmo",
    receta: [
      "Diseños muy simplificados: pocas líneas, siluetas legibles en negro, formas redondeadas con algunos ángulos",
      "Pocos detalles que 'bailen' al animar: nada de cuadros, rayas finas ni pelo con muchos mechones",
      "Aplastar y estirar clásico y arcos amplios en saltos, giros y golpes; coreografía de acción tipo artes marciales",
      "Fondos con solo los detalles esenciales de la ciudad, pintados, con color plano y sombras duras",
      "Colores planos con una sola sombra (cel shading) y contornos de grosor medio",
      "Planos dinámicos: cámara que sigue la acción, contrapicados y cortes en el golpe"
    ],
    paleta: ["#D7263D", "#1B4F9C", "#F4D35E", "#2E2E3A", "#EDEDED", "#7FB7BE"],
    movimiento: "Muy fluido (a unos en la acción), con smears y anticipaciones claras",
    motor_recomendado: "blender",
    prompt_ia: "2D TV action cartoon, very simplified clean character design, readable silhouettes, flat colors with one hard cel shadow, fluid squash and stretch, martial-arts style action choreography, city backgrounds with only essential details, original character"
  },
  pixel_art: {
    nombre: "Pixel art",
    sensacion: "Nostalgia de videojuego retro; muy reconocible en el feed",
    receta: [
      "Dibuja a baja resolución (p. ej. 180×320) y escala ×6 sin suavizado (image-rendering: pixelated / NEAREST)",
      "Paleta limitada de 16–24 colores, sin degradados (o con tramado/dithering)",
      "Animación a 8–12 fps, ciclos de 2–4 fotogramas por acción",
      "Contorno de 1 px oscuro en personajes; sombras en bloques"
    ],
    paleta: ["#1A1C2C", "#5D275D", "#B13E53", "#EF7D57", "#FFCD75", "#A7F070", "#38B764", "#29366F"],
    movimiento: "A saltos (stepped), sin interpolación suave",
    motor_recomendado: "html_threejs",
    prompt_ia: "16-bit pixel art animation, limited palette, crisp pixels, no anti-aliasing, retro video game look"
  },
  pizarra: {
    nombre: "Pizarra (tiza)",
    sensacion: "Profesor explicando; ideal para educación",
    receta: [
      "Fondo verde o negro de pizarra con textura y marco de madera",
      "Trazos blancos y de colores pastel con borde irregular (filtro de ruido) y polvo de tiza",
      "Los dibujos se trazan mientras habla (stroke-dashoffset o write-on)",
      "Rótulos a mano y flechas que señalan"
    ],
    paleta: ["#2F4F3E", "#F5F5F0", "#F7D774", "#F28B82", "#8AB4F8"],
    movimiento: "Trazos que se dibujan solos; cámara fija con pequeño zoom",
    motor_recomendado: "html_threejs",
    prompt_ia: "chalkboard animation, white chalk drawings on a green school blackboard, hand-drawn lines being drawn"
  },
  boceto_luminoso: {
    nombre: "Boceto luminoso",
    sensacion: "Plano técnico que brilla; elegante y tecnológico",
    receta: [
      "Fondo azul noche; líneas finas cian/blancas con resplandor (bloom/glow)",
      "Todo en contorno, sin rellenos, como un blueprint",
      "Las líneas se dibujan al entrar y quedan latiendo suavemente",
      "Puntos de luz o partículas en los vértices"
    ],
    paleta: ["#0B1026", "#4CC9F0", "#E0FBFC", "#7B61FF"],
    movimiento: "Write-on de líneas con ease out; cámara que se desliza lento",
    motor_recomendado: "html_threejs",
    prompt_ia: "glowing neon line sketch, blueprint style, cyan light lines on dark navy background, bloom"
  },
  ps2_low_poly: {
    nombre: "Retro PS1/PS2 low poly",
    sensacion: "Videojuego de los 2000; muy viral en explicadores con mascota",
    receta: [
      "Low poly: ~300 triángulos por personaje, sombreado plano (flat shading)",
      "Texturas de 64 px pintadas por código (canvas) y filtro NEAREST",
      "Renderiza a 270×480 sin suavizado y escala a 1080×1920",
      "Ajusta los vértices a una rejilla (vertex snapping, el 'tembleque' de PS1) y tramado de color (dithering)",
      "Abre el modelo en corte para enseñar una parte con su etiqueta",
      "Una pose nueva en cada frase del guion"
    ],
    paleta: ["#3E7C3E", "#8FBC5A", "#C9A86A", "#6B8EC7", "#F2C14E", "#2B2B2B"],
    movimiento: "Poses que cambian con la voz; pequeño rebote al cambiar",
    motor_recomendado: "html_threejs",
    prompt_ia: "PS1 low poly 3D, 64px textures, vertex jitter, dithering, low resolution 270x480 upscaled"
  },
  comic: {
    nombre: "Cómic",
    sensacion: "Energía, humor y onomatopeyas",
    receta: [
      "Contorno negro grueso, colores planos y trama de puntos (halftone) en sombras",
      "Viñetas con bordes y bocadillos para el texto",
      "Onomatopeyas grandes (¡POW!, ¡A CREAR!) que entran con escala y giro",
      "Líneas de velocidad en las acciones"
    ],
    paleta: ["#FFE14D", "#FF4D4D", "#2D7FF9", "#111111", "#FFFFFF"],
    movimiento: "Poses clave marcadas y cortes rápidos entre viñetas",
    motor_recomendado: "html_threejs",
    prompt_ia: "comic book animation, bold black outlines, halftone dots, speech bubbles, onomatopoeia"
  },
  vector_plano: {
    nombre: "Vector plano (flat)",
    sensacion: "Limpio y moderno, típico de explicadores y apps",
    receta: [
      "Formas geométricas con colores planos y sombras largas suaves",
      "Personajes simplificados sin contorno",
      "Iconos y gráficos que entran con escala y rebote (back.out)",
      "Fondo de color liso o degradado suave"
    ],
    paleta: ["#264653", "#2A9D8F", "#E9C46A", "#F4A261", "#E76F51"],
    movimiento: "Entradas escalonadas de 3–5 fotogramas entre elementos",
    motor_recomendado: "hyperframes",
    prompt_ia: "flat vector explainer animation, geometric shapes, flat colors, long soft shadows"
  },
  linea_minimalista: {
    nombre: "Línea minimalista",
    sensacion: "Sobrio y elegante; deja respirar el mensaje",
    receta: [
      "Fondo blanco o crema; línea negra fina de grosor constante",
      "Un único color de acento para lo importante",
      "Mucho espacio vacío; un solo elemento en movimiento a la vez",
      "Dibujado con trazo continuo (one-line)"
    ],
    paleta: ["#FAFAF7", "#111111", "#E4572E"],
    movimiento: "Write-on lento con ease in-out",
    motor_recomendado: "html_threejs",
    prompt_ia: "minimal continuous line art animation, black thin line on white, one accent color"
  },
  cgi: {
    nombre: "CGI cinematográfico",
    sensacion: "Producción cara y realista; impacto",
    receta: [
      "Iluminación dramática (contraluz, niebla volumétrica)",
      "Materiales PBR realistas y profundidad de campo",
      "Movimientos de cámara lentos tipo grúa o dolly",
      "Etalonaje cinematográfico (teal & orange)"
    ],
    paleta: ["#0D1B2A", "#1B263B", "#E09F3E", "#9E2A2B"],
    movimiento: "Cámara continua con ease in-out; acción en cámara lenta",
    motor_recomendado: "blender",
    prompt_ia: "cinematic CGI, volumetric light, shallow depth of field, photorealistic render, slow dolly camera"
  },
  lego: {
    nombre: "Bloques tipo LEGO",
    sensacion: "Juguetón y familiar",
    receta: [
      "Todo hecho de bloques con tetones y plástico brillante",
      "Animación a 12 fps (aspecto stop motion de juguete)",
      "Personajes con cabeza cilíndrica y manos en C",
      "Escenario con placa base verde"
    ],
    paleta: ["#DA291C", "#FFD100", "#0055BF", "#237841", "#FFFFFF"],
    movimiento: "A saltos de 2 fotogramas; piezas que encajan con un pequeño rebote",
    motor_recomendado: "html_threejs",
    prompt_ia: "toy brick stop motion, plastic bricks with studs, glossy plastic, 12 fps"
  },
  "3d_explicativo": {
    nombre: "3D explicativo (isométrico suave)",
    sensacion: "Claro y amable; ideal para explicar procesos",
    receta: [
      "Cámara isométrica u ortográfica; colores pastel y sombras suaves",
      "Objetos redondeados (bevel) con material mate",
      "Etiquetas que aparecen junto a cada parte",
      "La cámara se acerca a cada paso"
    ],
    paleta: ["#E8EAF6", "#9FA8DA", "#FFAB91", "#80CBC4", "#37474F"],
    movimiento: "Transiciones de cámara con ease in-out; objetos con back.out",
    motor_recomendado: "html_threejs",
    prompt_ia: "soft isometric 3D explainer, pastel colors, rounded objects, soft shadows, clay render"
  },
  collage_vox: {
    nombre: "Collage estilo Vox",
    sensacion: "Documental de papel recortado; muy viral en historia y datos",
    receta: [
      "Fotos de archivo recortadas con borde blanco y sombra, sobre papel arrugado",
      "Bordes de papel rasgado, trama de semitono, sellos, mapas y recortes de periódico",
      "Mezcla blanco y negro con 1–2 colores planos (amarillo, azul)",
      "Paralaje entre capas, zoom lento al mapa (map zoom) y elementos que entran deslizándose",
      "Subtítulos grandes con tipografía serif o de máquina de escribir"
    ],
    paleta: ["#F2EBDD", "#1A1A1A", "#F2C230", "#2F5DE0", "#C8553D"],
    movimiento: "Paralaje 2.5D lento + entradas de recortes con ease out y pequeño giro",
    motor_recomendado: "hyperframes",
    prompt_ia: "Vox-style paper collage animation, cut-out archival photos with white borders, torn paper, halftone, crumpled paper texture"
  },
  papel_recortado: {
    nombre: "Papel recortado (cut-out)",
    sensacion: "Artesanal y cálido",
    receta: ["Capas de cartulina con sombras entre ellas", "Textura de fibra de papel", "Animación a 12 fps", "Piezas que giran desde su pivote"],
    paleta: ["#F4E9D8", "#E07A5F", "#3D405B", "#81B29A", "#F2CC8F"],
    movimiento: "A saltos, con pequeñas sacudidas",
    motor_recomendado: "blender",
    prompt_ia: "paper cut-out stop motion, layered cardstock, paper fiber texture, soft drop shadows"
  },
  plastilina: {
    nombre: "Plastilina (claymation)",
    sensacion: "Táctil y simpático; muy compartible en comida y marcas",
    receta: ["Materiales mate con huellas e imperfecciones", "Animación a 12 fps con ligeros cambios de forma entre pasos", "Luz suave de estudio", "Ojos y bocas exagerados"],
    paleta: ["#F6BD60", "#F28482", "#84A59D", "#F5CAC3", "#2B2D42"],
    movimiento: "Stepped (2 fotogramas por pose) con squash & stretch",
    motor_recomendado: "blender",
    prompt_ia: "claymation, plasticine with fingerprints, soft studio light, stop motion 12 fps"
  },
  neon_synthwave: {
    nombre: "Neón synthwave",
    sensacion: "Energía nocturna, música y tecnología",
    receta: ["Rejilla en perspectiva y sol degradado", "Contornos de neón rosa y cian con brillo", "Aberración cromática y líneas de escaneo", "Cortes al ritmo de la música"],
    paleta: ["#0D0221", "#FF2A6D", "#05D9E8", "#D1F7FF", "#7700A6"],
    movimiento: "Pulsos al beat y cámara que avanza por la rejilla",
    motor_recomendado: "html_threejs",
    prompt_ia: "synthwave neon animation, perspective grid, gradient sun, pink and cyan glow, scanlines"
  },
  voxel: {
    nombre: "Voxel (mundo de cubos)",
    sensacion: "Mundo de bloques de videojuego de construcción; lo reconoce todo el mundo",
    receta: [
      "Todo construido con cubos del mismo tamaño (incluido el personaje)",
      "Texturas de 16 px por cara con filtro NEAREST",
      "Luz de sol dura con sombras de bloque y algo de niebla de distancia",
      "Movimientos de cabeza y brazos rígidos, en bloque"
    ],
    paleta: ["#7CB342", "#8D6E63", "#90A4AE", "#4FC3F7", "#FFD54F"],
    movimiento: "Animación sencilla por partes; la cámara sigue al personaje",
    motor_recomendado: "html_threejs",
    prompt_ia: "voxel world, blocky cubes with 16px pixel textures, block-building game look, hard sunlight"
  },
  cine_3d: {
    nombre: "Cine 3D (película de animación)",
    sensacion: "Calidad de largometraje de animación; personajes expresivos",
    receta: [
      "Personajes estilizados de cabeza grande, ojos expresivos y materiales suaves (subsurface)",
      "Iluminación de película: luz clave cálida, contraluz y rebote de color",
      "Profundidad de campo y cámara con movimiento suave",
      "Animación con squash & stretch, anticipación y solapamiento"
    ],
    paleta: ["#1D3557", "#E63946", "#F1FAEE", "#A8DADC", "#FFB703"],
    movimiento: "Animación por poses con arcos y easing; cámara dolly lenta",
    motor_recomendado: "blender",
    prompt_ia: "3D animated feature film style, stylized expressive character, cinematic lighting, depth of field"
  }
};

const ENGINE_TEXT: Record<Engine, string> = {
  html_threejs: "Un solo archivo HTML con three.js (o canvas 2D si es plano), sin dependencias locales, que se reproduzca solo en 1080×1920 (9:16) y que se pueda grabar a vídeo. Incluye un botón oculto o una URL ?record para exportar con MediaRecorder a WebM.",
  hyperframes: "Una composición de HyperFrames (HTML + GSAP) de 1080×1920 a 30 fps, renderizable a MP4 con la CLI de HyperFrames.",
  remotion: "Un componente de Remotion (React) de 1080×1920 a 30 fps, con useCurrentFrame/spring/interpolate y Easing para cada movimiento.",
  blender: "Un script de Python para Blender 5.x (se puede partir de viral_blender_script) que construya la escena en vertical 1080×1920 a 30 fps y la renderice con EEVEE.",
  video_ia: "Prompts por plano para un generador de vídeo con IA (Higgsfield, Kling, Veo, Seedance…), de 3–5 s cada uno, con el mismo personaje de referencia en todos."
};

/** Prompt listo para pedir la animación en el look elegido. */
export function buildLookPrompt(a: { scene: string; look: LookId; engine?: Engine; duration_s?: number; script?: string; transparent?: boolean }) {
  const look = LOOKS[a.look];
  const engine = a.engine ?? look.motor_recomendado;
  const dur = a.duration_s ?? 15;
  const lines = [
    `Anima esta escena en estilo ${look.nombre.replace(/\s*\(inspirado en [^)]*\)/i, "").toLowerCase()}: ${a.scene}`,
    "",
    `Formato: vertical 9:16 (1080×1920), ${dur} s, 30 fps.`,
    `Salida: ${ENGINE_TEXT[engine]}`,
    a.transparent ? "Fondo transparente para superponerlo en CapCut u otro editor." : "",
    "",
    `Estilo (${look.nombre}):`,
    ...look.receta.map((r, i) => `${i + 1}. ${r}`),
    `Paleta: ${look.paleta.join(" ")}`,
    `Movimiento: ${look.movimiento}`,
    "",
    "Reglas de animación:",
    "- Nada se mueve a velocidad constante: entradas con ease out, salidas con ease in, desplazamientos con ease in-out; para un golpe, rápido en el medio y lento al principio y al final.",
    "- Algo se mueve en el primer fotograma (gancho) y hay un cambio visual cada 1–2 s.",
    "- Deja libre el 15 % inferior y la franja derecha (botones de la app).",
    a.script ? `\nGuion (un cambio de pose o de plano en cada frase):\n${a.script}` : "",
    "",
    "Antes de entregar, revisa un fotograma de cada segundo y corrige lo que no encaje con el estilo."
  ].filter(l => l !== "");
  return {
    look: a.look,
    nombre: look.nombre,
    sensacion: look.sensacion,
    motor: engine,
    prompt: lines.join("\n"),
    prompt_video_ia: `${a.scene}. ${look.prompt_ia}. Vertical 9:16, ${dur <= 5 ? dur : 5} seconds.`
  };
}
