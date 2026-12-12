/**
 * Dibujo y estilo: lenguaje de formas, línea de acción, silueta, estilos de dibujo (minimalista,
 * detallista, cómic…) y un generador de DESIGN.md (formato abierto de Google Labs, alfa) para que el
 * mismo estilo de marca sirva para vídeos, miniaturas y páginas web.
 */

export const DRAW_STYLE_IDS = [
  "minimalista",
  "detallista",
  "comic_americano",
  "linea_clara",
  "manga_anime",
  "cartoon_redondo",
  "vector_plano",
  "cel_shading_3d",
  "acuarela_pintado",
  "boceto_a_mano",
  "comic_3d_multiverso",
  "accion_tv_limpia"
] as const;
export type DrawStyleId = (typeof DRAW_STYLE_IDS)[number];

export interface DrawStyle {
  nombre: string;
  formas: string;
  linea: string;
  color: string;
  sombreado: string;
  detalle: string;
  cuando: string;
  como_hacerlo: string;
  prompt_en: string;
}

export const DRAW_STYLES = {
  minimalista: {
    nombre: "Minimalista",
    formas: "Pocas formas geométricas grandes; quita todo lo que no cuente la idea",
    linea: "Sin contorno o una sola línea fina y uniforme",
    color: "2–3 colores planos + mucho espacio vacío; un acento para lo importante",
    sombreado: "Ninguno o una sombra plana",
    detalle: "Mínimo: ojos de punto, sin dedos ni texturas",
    cuando: "Explicadores, datos, marcas tecnológicas; se lee perfecto en pantalla pequeña",
    como_hacerlo: "Diseña primero en silueta negra; si no se entiende, simplifica más. Anima con easing marcado porque no hay detalle que distraiga.",
    prompt_en: "minimalist flat illustration, few large geometric shapes, limited palette of 3 colors, lots of negative space, no outlines, clean"
  },
  detallista: {
    nombre: "Detallista",
    formas: "Formas complejas con jerarquía grande–mediana–pequeña",
    linea: "Variable: gruesa fuera, fina dentro; texturas",
    color: "Paleta amplia pero agrupada por zonas de valor (claro/medio/oscuro)",
    sombreado: "Volumen, luz de rebote, oclusión",
    detalle: "Alto, pero concentrado en el punto de interés (cara, producto)",
    cuando: "Miniaturas que paran el scroll, fantasía, producto premium",
    como_hacerlo: "Regla 70/20/10: 70 % de zonas tranquilas, 20 % de detalle medio, 10 % de detalle máximo donde quieres la mirada. Comprueba que en miniatura sigue leyéndose.",
    prompt_en: "highly detailed illustration, rich textures, dramatic lighting, focal detail on the subject, painterly rendering, depth"
  },
  comic_americano: {
    nombre: "Cómic americano",
    formas: "Anatomía exagerada, ángulos dinámicos, triángulos",
    linea: "Entintado con peso variable: grueso en primer plano y en el lado de sombra",
    color: "Saturado, tramas de semitono (halftone), negros sólidos (spot blacks)",
    sombreado: "Cel shading de 2–3 tonos con bordes duros; hatching",
    detalle: "Alto en el personaje, fondos simplificados",
    cuando: "Acción, deportes, reacciones épicas, historias",
    como_hacerlo: "Line of action curva para cada pose, sombras en bloques negros, trama de puntos encima con modo multiplicar. En vídeo: viñetas que entran con golpe y onomatopeyas.",
    prompt_en: "american comic book style, bold ink lines with varied line weight, spot blacks, halftone dots, cel shading, dynamic pose, saturated colors"
  },
  linea_clara: {
    nombre: "Línea clara (ligne claire)",
    formas: "Formas limpias y legibles",
    linea: "Mismo grosor en todo el dibujo",
    color: "Colores planos sin degradados",
    sombreado: "Casi ninguno",
    detalle: "Fondos detallados y precisos; personajes sencillos",
    cuando: "Historias, divulgación, look europeo elegante",
    como_hacerlo: "Pincel de grosor fijo (en Blender: Line Art con grosor constante; en código: stroke-width fijo).",
    prompt_en: "ligne claire style, uniform clean outlines, flat colors, no gradients, precise detailed backgrounds, european comic"
  },
  manga_anime: {
    nombre: "Manga / anime",
    formas: "Ojos grandes, rostro pequeño, pelo en mechones triangulares",
    linea: "Fina y precisa; más gruesa en el contorno exterior",
    color: "Manga: blanco y negro con tramas; anime: cel shading con 1–2 sombras",
    sombreado: "Sombras duras, brillos en pelo y ojos",
    detalle: "Expresiones muy marcadas (líneas de velocidad, gotas)",
    cuando: "Público joven, gaming, reacciones exageradas",
    como_hacerlo: "En vídeo: animar 'a doses' (12 fps), líneas de velocidad en impactos, smear frames.",
    prompt_en: "anime style, cel shading with hard shadows, clean lineart, expressive large eyes, vibrant colors, speed lines"
  },
  cartoon_redondo: {
    nombre: "Cartoon redondo (mascota)",
    formas: "Círculos y curvas dominantes: amable y simpático",
    linea: "Contorno grueso y redondeado",
    color: "Colores vivos y cálidos",
    sombreado: "Una sombra suave o ninguna",
    detalle: "Bajo; proporciones de cabeza grande",
    cuando: "Mascotas de marca, niños, contenido amable",
    como_hacerlo: "Cabeza 1/3 del cuerpo, ojos separados, aplastar y estirar exagerado. Plantilla personaje_animado o lienzo_2d.",
    prompt_en: "cute round cartoon mascot, soft curvy shapes, thick rounded outlines, big head small body, bright warm colors"
  },
  vector_plano: {
    nombre: "Vector plano",
    formas: "Formas geométricas vectoriales, personajes estilizados de proporciones largas",
    linea: "Sin contorno",
    color: "Paleta corporativa limitada",
    sombreado: "Sombras planas de un tono",
    detalle: "Medio-bajo",
    cuando: "Anuncios de apps, SaaS, infografías",
    como_hacerlo: "Hazlo en SVG (Inkscape o código) para animarlo con GSAP/Lottie sin perder calidad.",
    prompt_en: "flat vector illustration, geometric shapes, no outlines, limited brand palette, flat shadows, corporate"
  },
  cel_shading_3d: {
    nombre: "3D con cel shading (toon)",
    formas: "Modelos 3D con siluetas claras",
    linea: "Contorno por Line Art o Solidify invertido",
    color: "Bandas de color duras",
    sombreado: "Shader toon de 2–3 pasos",
    detalle: "Medio",
    cuando: "Quieres la libertad de cámara del 3D con look de dibujo (como el pipeline híbrido de Disney)",
    como_hacerlo: "Blender: Shader to RGB + Color Ramp constante, Line Art modifier o Freestyle; anima a 12 fps para que parezca dibujado.",
    prompt_en: "3D toon shading, cel shaded, hard color bands, ink outlines, hand-drawn look, stylized"
  },
  acuarela_pintado: {
    nombre: "Acuarela / pintado",
    formas: "Bordes orgánicos e irregulares",
    linea: "Suelta o sin línea",
    color: "Transparencias, mezclas, papel visible",
    sombreado: "Manchas superpuestas",
    detalle: "Sugerido, no definido",
    cuando: "Historias emotivas, viajes, recetas caseras",
    como_hacerlo: "Fondos pintados detrás de personajes nítidos (como Disney en 2026); textura de papel encima.",
    prompt_en: "watercolor painting style, soft bleeding edges, visible paper texture, transparent washes, gentle palette"
  },
  boceto_a_mano: {
    nombre: "Boceto a mano",
    formas: "Construcción visible (círculos guía)",
    linea: "Trazos repetidos, temblorosos (line boil)",
    color: "Lápiz o tinta sobre papel; un acento",
    sombreado: "Hatching rápido",
    detalle: "Bajo",
    cuando: "Explicar ideas, storytelling auténtico, pizarra",
    como_hacerlo: "Redibuja cada 2–3 fotogramas para que la línea 'hierva'; look pizarra o boceto_luminoso.",
    prompt_en: "hand-drawn pencil sketch, construction lines visible, loose hatching, line boil, paper texture"
  }
} as Record<DrawStyleId, DrawStyle>;

Object.assign(DRAW_STYLES, {
  comic_3d_multiverso: {
    nombre: "Cómic 3D multiverso (inspirado en Spider-Verse)",
    formas: "Formas 3D con siluetas exageradas y poses muy gráficas",
    linea: "Líneas de tinta dibujadas sobre el 3D: de forma (fijas al modelo) y de expresión (cambian con la actuación)",
    color: "Saturado, colores de imprenta; cada mundo con su paleta",
    sombreado: "Trama de puntos, rayado y bandas duras; desregistro de color en vez de desenfoque",
    detalle: "Alto pero gráfico: texturas de impresión, no realistas",
    cuando: "Acción, deporte, gaming, anuncios con energía, cualquier vídeo que quiera parecer 'de cine'",
    como_hacerlo: "Blender: Shader to RGB + Color Ramp constante, puntos con un patrón en coordenadas de ventana, Line Art + Grease Pencil a mano, interpolación escalonada (a doses) y compositor con canales desplazados. Usa la guía estilo_spider.",
    prompt_en: "3D comic book animation style, animated on twos, halftone dots, cross-hatching, ink lines over 3D, chromatic misregistration, no motion blur, smear frames"
  },
  accion_tv_limpia: {
    nombre: "Acción TV limpia (inspirado en The Spectacular Spider-Man)",
    formas: "Muy simplificadas y redondeadas con ángulos puntuales; silueta por encima de todo",
    linea: "Contorno limpio de grosor medio, pocas líneas internas",
    color: "Planos con una sombra dura",
    sombreado: "Cel shading de 1 tono",
    detalle: "Bajo a propósito: cada línea es algo que el animador tiene que mover",
    cuando: "Series de acción, peleas, persecuciones; personajes que deben moverse muy rápido y con fluidez",
    como_hacerlo: "Diseña pensando en la animación: si una línea no aporta, fuera. Prueba la silueta en negro, anima con aplastar y estirar y arcos amplios. En Blender: Grease Pencil o 3D toon con Line Art.",
    prompt_en: "simplified clean 2D action cartoon design, readable silhouette, flat colors, one hard cel shadow, fluid squash and stretch"
  }
} satisfies Partial<Record<DrawStyleId, DrawStyle>>);

export const SHAPE_LANGUAGE = {
  circulo: { transmite: "amable, seguro, suave", ejemplos: "mascotas, ayudantes, marcas cercanas" },
  cuadrado: { transmite: "estable, fuerte, fiable", ejemplos: "héroes sólidos, bancos, herramientas" },
  triangulo: { transmite: "energía, peligro, dinamismo", ejemplos: "villanos, deportes, velocidad" }
} as const;

export const PERSONALITIES = ["amable", "fuerte", "energico", "misterioso", "gracioso", "premium"] as const;
export type Personality = (typeof PERSONALITIES)[number];

/** Ficha de diseño de personaje según personalidad: formas, proporciones, línea de acción y comprobaciones. */
export function characterSheet(personality: Personality, style: DrawStyleId, idea: string) {
  const base: Record<Personality, { forma: string; secundaria: string; proporciones: string; linea_accion: string; color: string }> = {
    amable: { forma: "círculo", secundaria: "cuadrado (para darle fiabilidad)", proporciones: "cabeza grande, extremidades cortas", linea_accion: "curva en C suave", color: "cálidos y claros" },
    fuerte: { forma: "cuadrado", secundaria: "círculo en la cara (para que caiga bien)", proporciones: "torso ancho, cabeza pequeña", linea_accion: "recta y firme, centro de gravedad bajo", color: "sólidos y oscuros con un acento" },
    energico: { forma: "triángulo", secundaria: "círculo", proporciones: "piernas largas, cintura estrecha", linea_accion: "S o C muy marcada, inclinada hacia delante", color: "saturados y complementarios" },
    misterioso: { forma: "triángulo invertido", secundaria: "rectángulos alargados", proporciones: "alto y delgado", linea_accion: "recta vertical con un quiebro", color: "fríos, poco contraste, un acento" },
    gracioso: { forma: "círculo", secundaria: "triángulos pequeños (pelo, orejas)", proporciones: "contrastes exagerados (nariz enorme, piernas finas)", linea_accion: "curvas exageradas", color: "vivos" },
    premium: { forma: "rectángulo estilizado", secundaria: "curvas suaves", proporciones: "alargadas y elegantes", linea_accion: "S sutil", color: "paleta corta: neutros + metal o un acento" }
  };
  const b = base[personality];
  const s = DRAW_STYLES[style];
  return {
    idea,
    estilo: s.nombre,
    forma_dominante: b.forma,
    forma_secundaria: b.secundaria,
    proporciones: b.proporciones,
    linea_de_accion: b.linea_accion,
    color: b.color,
    pasos: [
      `Dibuja la línea de acción (${b.linea_accion}) antes que el cuerpo.`,
      `Construye con ${b.forma}s grandes; usa ${b.secundaria} en un detalle para dar contraste.`,
      "Prueba la silueta en negro: ¿se reconoce y se adivina la personalidad?",
      "Grande–mediano–pequeño: una forma grande, varias medianas, pocos detalles pequeños.",
      `Aplica el estilo ${s.nombre}: ${s.linea}; ${s.sombreado}.`,
      "Hoja de modelo: frente, 3/4, perfil y 3 expresiones (alegre, sorpresa, enfado) para que sea igual en todos los vídeos."
    ],
    esqueleto: [
      "2D: separa la cabeza, el torso, los brazos y las piernas en capas con el pivote en la articulación (hombro, codo, cadera); en Blender usa Grease Pencil con un armature, o en After Effects/Rive huesos 2D.",
      "3D: modela en pose A o T, auto-rig con AccuRIG o Mixamo (gratis) o Rigify en Blender; UniRig si es una criatura rara y tienes GPU.",
      "Comprueba los pivotes doblando codos y rodillas a 90° antes de animar."
    ],
    prompt_en: `${s.prompt_en}, character design: ${idea}, dominant ${b.forma === "círculo" ? "circle" : b.forma.startsWith("triángulo") ? "triangle" : "square"} shape language, clear readable silhouette, model sheet front 3/4 side view`
  };
}

// ------------------------------------------------------------------- DESIGN.md

export interface BrandInput {
  name: string;
  description?: string;
  primary: string;
  secondary?: string;
  accent?: string;
  background?: string;
  text?: string;
  heading_font?: string;
  body_font?: string;
  personality?: "minimalista" | "atrevido" | "premium" | "divertido" | "tecnico";
  radius?: "recto" | "suave" | "redondo";
}

const HEX = /^#[0-9a-fA-F]{6}$/;

function luminance(hex: string) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Genera un DESIGN.md (frontmatter con tokens + cuerpo en las secciones canónicas) y avisa de contrastes bajos. */
export function buildDesignMd(b: BrandInput) {
  const colors = {
    primary: b.primary,
    secondary: b.secondary ?? b.primary,
    accent: b.accent ?? b.secondary ?? b.primary,
    background: b.background ?? "#FFFFFF",
    text: b.text ?? "#111111"
  };
  for (const [k, v] of Object.entries(colors)) if (!HEX.test(v)) throw new Error(`El color ${k} debe ser un hex de 6 cifras, p. ej. #FF3366 (recibido: ${v})`);
  const onPrimary = contrast(colors.primary, "#FFFFFF") >= contrast(colors.primary, "#111111") ? "#FFFFFF" : "#111111";
  const heading = b.heading_font ?? "Inter";
  const body = b.body_font ?? heading;
  const p = b.personality ?? "minimalista";
  const r = { recto: ["0px", "2px", "4px"], suave: ["4px", "8px", "16px"], redondo: ["8px", "16px", "999px"] }[b.radius ?? (p === "divertido" ? "redondo" : p === "tecnico" ? "recto" : "suave")];
  const motion = {
    minimalista: ["200ms", "cubic-bezier(0.2, 0, 0, 1)"],
    atrevido: ["350ms", "cubic-bezier(0.34, 1.56, 0.64, 1)"],
    premium: ["450ms", "cubic-bezier(0.65, 0, 0.35, 1)"],
    divertido: ["400ms", "cubic-bezier(0.34, 1.56, 0.64, 1)"],
    tecnico: ["150ms", "ease-out"]
  }[p];

  const warnings: string[] = [];
  const ct = contrast(colors.text, colors.background);
  if (ct < 4.5) warnings.push(`Texto sobre fondo: contraste ${ct.toFixed(1)}:1 (WCAG pide 4,5:1 como mínimo).`);
  const cp = contrast(colors.primary, onPrimary);
  if (cp < 4.5) warnings.push(`Texto sobre el color primario: ${cp.toFixed(1)}:1; usa texto grande y grueso en los botones o ajusta el color.`);

  const voice = {
    minimalista: "Frases cortas y claras. Una idea por pantalla.",
    atrevido: "Directo, en mayúsculas para los golpes, verbos de acción.",
    premium: "Sobrio y preciso; nada de exclamaciones.",
    divertido: "Cercano, con humor y emojis con moderación.",
    tecnico: "Preciso, con datos y números concretos."
  }[p];

  const md = `---
version: alpha
name: ${JSON.stringify(b.name)}
description: ${JSON.stringify(b.description ?? `Sistema de diseño de ${b.name} para web, miniaturas y vídeos verticales`)}
colors:
  primary: "${colors.primary}"
  on-primary: "${onPrimary}"
  secondary: "${colors.secondary}"
  accent: "${colors.accent}"
  background: "${colors.background}"
  text: "${colors.text}"
typography:
  display:
    fontFamily: ${JSON.stringify(heading)}
    fontSize: 56px
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: -0.02em
  headline:
    fontFamily: ${JSON.stringify(heading)}
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
  body-md:
    fontFamily: ${JSON.stringify(body)}
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  caption-video:
    fontFamily: ${JSON.stringify(heading)}
    fontSize: 64px
    fontWeight: 900
    lineHeight: 1.0
rounded:
  sm: ${r[0]}
  md: ${r[1]}
  lg: ${r[2]}
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
motion:
  enter:
    duration: ${motion[0]}
    delay: 0ms
    timingFunction: ${JSON.stringify(motion[1])}
  exit:
    duration: 150ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.4, 0, 1, 1)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
  video-caption:
    textColor: "#FFFFFF"
    typography: "{typography.caption-video}"
---

## Overview

${b.name}: estilo ${p}. Las mismas reglas sirven para la web, las miniaturas y los vídeos verticales, para que todo se reconozca como de la misma marca.

## Colors

- Primario ${colors.primary}: botones, palabra clave de los subtítulos, elementos que piden acción.
- Acento ${colors.accent}: solo para lo más importante de cada pantalla (como mucho un 10 %).
- Fondo ${colors.background} y texto ${colors.text}: el 60–70 % de la superficie.

## Typography

${heading} para titulares y subtítulos de vídeo (gruesa, mayúsculas en los golpes); ${body} para el texto corrido. En vídeo, subtítulos de 2–4 palabras con contorno o sombra.

## Layout

Rejilla de 8 px. En vídeo 9:16, el contenido importante en la zona segura (deja libres arriba ~14 % y abajo ~20 %, y el lateral derecho de los botones).

## Shapes

Esquinas ${b.radius ?? "según la personalidad"} (${r.join(" / ")}). Repite las mismas formas en iconos, tarjetas y overlays del vídeo.

## Motion & Micro-interaction

Entradas de ${motion[0]} con desaceleración; salidas más cortas. Escalona los elementos 30–80 ms. Nada se mueve en línea recta salvo barras de progreso.

## Voice & Content Strategy

${voice}

## Components

Botón primario y subtítulo de vídeo definidos en los tokens. Miniaturas: titular de máximo 4 palabras en display + una cara o producto grande.

## Do's and Don'ts

- Sí: un solo acento por pantalla, contraste alto, el mismo estilo durante semanas.
- No: más de 2 tipografías, degradados nuevos en cada pieza, texto encima de caras o de la zona de botones.
`;
  return { design_md: md, warnings, colors, on_primary: onPrimary };
}
