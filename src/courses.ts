/**
 * Dónde aprender de verdad: escuelas, cursos oficiales y canales verificados (dic. 2026) para dibujar,
 * animar, usar Blender, editar y contar historias, con precio y nivel, y rutas de 4 semanas.
 */

export const LEARN_TOPICS = ["dibujo", "animacion_2d", "blender_3d", "rigging_personajes", "motion_graphics", "edicion_video", "historia", "diseno"] as const;
export type LearnTopic = (typeof LEARN_TOPICS)[number];

export const LEARN_TOPIC_LABELS: Record<LearnTopic, string> = {
  dibujo: "Dibujo e ilustración",
  animacion_2d: "Animación 2D",
  blender_3d: "Blender y 3D",
  rigging_personajes: "Personajes, esqueleto y animación de personajes",
  motion_graphics: "Motion graphics",
  edicion_video: "Edición de vídeo y color",
  historia: "Historia y storytelling",
  diseno: "Diseño, color y composición"
};

export interface Resource {
  nombre: string;
  quien: string;
  url: string;
  temas: LearnTopic[];
  precio: "gratis" | "parte_gratis" | "pago";
  precio_detalle: string;
  nivel: "principiante" | "intermedio" | "avanzado";
  formato: string;
  idioma: string;
  por_que: string;
  oficial: boolean;
}

export const RESOURCES: Resource[] = [
  // Dibujo
  { nombre: "Drawabox", quien: "Uncomfortable (Irshad Karim)", url: "https://drawabox.com", temas: ["dibujo"], precio: "gratis", precio_detalle: "Lecciones gratis; corrección de deberes de pago opcional", nivel: "principiante", formato: "Lecciones con ejercicios", idioma: "Inglés", por_que: "Fundamentos (línea, formas en 3D, construcción) con ejercicios estructurados: la base para todo lo demás", oficial: false },
  { nombre: "Proko", quien: "Stan Prokopenko", url: "https://www.proko.com", temas: ["dibujo", "rigging_personajes"], precio: "parte_gratis", precio_detalle: "Muchas lecciones gratis (Drawing Basics, Perspectiva…); cursos completos de pago", nivel: "principiante", formato: "Vídeo-cursos y YouTube", idioma: "Inglés (subtítulos)", por_que: "Anatomía, gesto, figura y perspectiva explicados por profesionales", oficial: false },
  { nombre: "Ctrl+Paint", quien: "Matt Kohr", url: "https://www.ctrlpaint.com", temas: ["dibujo", "diseno"], precio: "parte_gratis", precio_detalle: "Biblioteca gratis sin anuncios; series a 10 $", nivel: "principiante", formato: "Vídeos de 5 minutos", idioma: "Inglés", por_que: "Pintura digital paso a paso: valor, luz, forma y color", oficial: false },
  { nombre: "Krita (manual y tutoriales)", quien: "Fundación Krita", url: "https://docs.krita.org", temas: ["dibujo", "animacion_2d"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Documentación", idioma: "Varios idiomas", por_que: "El programa de pintura y animación 2D gratis más completo", oficial: true },
  // Animación
  { nombre: "Pixar in a Box", quien: "Pixar + Khan Academy", url: "https://www.khanacademy.org/computing/pixar", temas: ["animacion_2d", "blender_3d", "historia", "rigging_personajes"], precio: "gratis", precio_detalle: "Gratis, sin necesidad de registrarse", nivel: "principiante", formato: "Vídeos y ejercicios interactivos", idioma: "Inglés (subtítulos en español)", por_que: "Cómo trabaja Pixar de verdad: storytelling, animación, modelado de personajes, cámaras virtuales, color", oficial: true },
  { nombre: "Alan Becker Tutorials", quien: "Alan Becker (Animator vs. Animation)", url: "https://www.youtube.com/@AlanBeckerTutorials", temas: ["animacion_2d"], precio: "gratis", precio_detalle: "Gratis en YouTube", nivel: "principiante", formato: "YouTube", idioma: "Inglés", por_que: "Los 12 principios explicados de forma clara y divertida", oficial: false },
  { nombre: "Howard Wimshurst", quien: "Howard Wimshurst", url: "https://www.youtube.com/c/HowardWimshurst", temas: ["animacion_2d"], precio: "gratis", precio_detalle: "Gratis en YouTube", nivel: "intermedio", formato: "YouTube", idioma: "Inglés", por_que: "Animación 2D fluida y consejos de timing de un animador profesional", oficial: false },
  { nombre: "11 Second Club", quien: "Comunidad de animadores", url: "https://www.11secondclub.com", temas: ["animacion_2d", "rigging_personajes"], precio: "gratis", precio_detalle: "Gratis", nivel: "intermedio", formato: "Concurso mensual con un audio de diálogo + críticas", idioma: "Inglés", por_que: "Practicar con fecha límite y recibir críticas sinceras", oficial: false },
  { nombre: "Toon Boom Learn Portal", quien: "Toon Boom", url: "https://learn.toonboom.com", temas: ["animacion_2d", "historia"], precio: "parte_gratis", precio_detalle: "Cursos gratis; el programa Harmony es de pago (prueba de 21 días)", nivel: "intermedio", formato: "Rutas con vídeos, archivos e insignias", idioma: "Inglés", por_que: "El estándar de la animación 2D de series de TV", oficial: true },
  { nombre: "OpenToonz y Pencil2D", quien: "Proyectos de código abierto", url: "https://github.com/opentoonz/opentoonz", temas: ["animacion_2d"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Programas + documentación", idioma: "Varios", por_que: "Animación 2D tradicional sin pagar licencias (Pencil2D en pencil2d.org es el más sencillo)", oficial: true },
  // Blender
  { nombre: "Blender Guru: Donut 5.0", quien: "Andrew Price", url: "https://www.blenderguru.com/tutorials/blender-donut-v5-tutorial", temas: ["blender_3d"], precio: "gratis", precio_detalle: "Gratis en YouTube", nivel: "principiante", formato: "Serie paso a paso (~5 h)", idioma: "Inglés (subtítulos)", por_que: "El punto de partida más recomendado: interfaz, modelado, materiales, luz, animación y render", oficial: false },
  { nombre: "Blender Studio", quien: "Blender Foundation", url: "https://studio.blender.org/training/", temas: ["blender_3d", "rigging_personajes", "animacion_2d", "motion_graphics"], precio: "parte_gratis", precio_detalle: "Muchos cursos y lecciones gratis; todo por 11,50 €/mes (financia Blender)", nivel: "principiante", formato: "Cursos y archivos reales de las películas abiertas", idioma: "Inglés", por_que: "Formación oficial: Blender Fundamentals, animación, rigging (CloudRig), Grease Pencil, motion graphics y scripting", oficial: true },
  { nombre: "Manual de Blender", quien: "Blender Foundation", url: "https://docs.blender.org/manual/es/latest/", temas: ["blender_3d", "rigging_personajes"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Documentación", idioma: "Español", por_que: "La referencia exacta de cada herramienta, en español", oficial: true },
  { nombre: "Grant Abbitt", quien: "Grant Abbitt", url: "https://www.youtube.com/@grabbitt", temas: ["blender_3d", "rigging_personajes"], precio: "gratis", precio_detalle: "Gratis en YouTube (cursos de pago opcionales)", nivel: "principiante", formato: "YouTube", idioma: "Inglés", por_que: "Low poly, personajes y assets de juego paso a paso; ideal para el look PS1/low poly", oficial: false },
  { nombre: "CG Cookie", quien: "CG Cookie", url: "https://cgcookie.com", temas: ["blender_3d", "rigging_personajes"], precio: "parte_gratis", precio_detalle: "Cursos gratis; membresía para todo", nivel: "principiante", formato: "Cursos estructurados con ejercicios", idioma: "Inglés", por_que: "Plataforma de Blender muy ordenada, de cero a animación de personajes", oficial: false },
  { nombre: "CG Boost", quien: "Zach Reinhardt", url: "https://www.cgboost.com", temas: ["blender_3d"], precio: "parte_gratis", precio_detalle: "Ruta y tutoriales gratis; cursos de pago", nivel: "principiante", formato: "Ruta de aprendizaje", idioma: "Inglés", por_que: "Una hoja de ruta clara de Blender para no perderse", oficial: false },
  // Motion graphics
  { nombre: "School of Motion", quien: "School of Motion", url: "https://www.schoolofmotion.com/free", temas: ["motion_graphics", "diseno"], precio: "parte_gratis", precio_detalle: "Cursos gratis (The Path to MoGraph, Level Up) y primera lección de cada curso; All-Access de pago", nivel: "principiante", formato: "Cursos con críticas", idioma: "Inglés", por_que: "La escuela de referencia del motion design (After Effects, Cavalry, Rive, Blender)", oficial: false },
  { nombre: "LottieFiles: Why Motion", quien: "LottieFiles", url: "https://lottiefiles.com/why-motion", temas: ["motion_graphics"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Guía interactiva", idioma: "Inglés", por_que: "Ves en vivo cómo cambia la sensación al cambiar duración y curva", oficial: true },
  // Edición
  { nombre: "Formación oficial de DaVinci Resolve", quien: "Blackmagic Design", url: "https://www.blackmagicdesign.com/products/davinciresolve/training", temas: ["edicion_video"], precio: "gratis", precio_detalle: "Libros PDF, vídeos y webinars gratis; certificación oficial", nivel: "principiante", formato: "Libros con material de práctica + vídeos", idioma: "Inglés (algunos en español)", por_que: "Edición, color, audio y efectos con el programa gratuito más potente", oficial: true },
  { nombre: "Manual de Kdenlive", quien: "KDE", url: "https://docs.kdenlive.org", temas: ["edicion_video"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Documentación", idioma: "Inglés y otros idiomas", por_que: "Editor de vídeo libre y ligero", oficial: true },
  { nombre: "Primal Video", quien: "Justin Brown", url: "https://youtube.com/primalvideo", temas: ["edicion_video"], precio: "gratis", precio_detalle: "Gratis en YouTube", nivel: "principiante", formato: "YouTube", idioma: "Inglés", por_que: "CapCut, DaVinci y Premiere para creadores, al grano", oficial: false },
  // Historia
  { nombre: "Pixar in a Box: El arte de contar historias", quien: "Pixar + Khan Academy", url: "https://www.khanacademy.org/computing/pixar/storytelling", temas: ["historia"], precio: "gratis", precio_detalle: "Gratis", nivel: "principiante", formato: "Lecciones en vídeo con directores de Pixar", idioma: "Inglés (subtítulos en español)", por_que: "Estructura, personajes y storyboard contados por quienes hicieron Up o Inside Out", oficial: true },
  // Libros
  { nombre: "The Illusion of Life", quien: "Frank Thomas y Ollie Johnston", url: "https://es.wikipedia.org/wiki/The_Illusion_of_Life", temas: ["animacion_2d", "rigging_personajes", "historia"], precio: "pago", precio_detalle: "Libro", nivel: "intermedio", formato: "Libro", idioma: "Inglés (hay traducción)", por_que: "El origen de los 12 principios de Disney", oficial: false },
  { nombre: "The Animator's Survival Kit", quien: "Richard Williams", url: "https://es.wikipedia.org/wiki/Richard_Williams_(animador)", temas: ["animacion_2d", "rigging_personajes"], precio: "pago", precio_detalle: "Libro y app", nivel: "intermedio", formato: "Libro", idioma: "Inglés y español", por_que: "El manual práctico de animación más usado: caminatas, timing, diálogo", oficial: false },
  { nombre: "Understanding Comics", quien: "Scott McCloud", url: "https://es.wikipedia.org/wiki/Entender_el_c%C3%B3mic", temas: ["dibujo", "historia"], precio: "pago", precio_detalle: "Libro", nivel: "principiante", formato: "Libro en cómic", idioma: "Español (Entender el cómic)", por_que: "Cómo funcionan las viñetas, el tiempo y el estilo; útil para storyboards", oficial: false },
  // En español (de pago)
  { nombre: "Domestika", quien: "Domestika", url: "https://www.domestika.org/es", temas: ["dibujo", "animacion_2d", "blender_3d", "motion_graphics", "diseno"], precio: "pago", precio_detalle: "Cursos de pago con descuentos frecuentes", nivel: "principiante", formato: "Cursos en vídeo con proyecto", idioma: "Español", por_que: "Mucha oferta creativa en español con proyectos guiados", oficial: false }
];

/** Ruta de 4 semanas por tema: 30–60 minutos al día, con un vídeo publicado al final. */
export const LEARN_PATHS: Record<LearnTopic, string[]> = {
  dibujo: [
    "Semana 1: Drawabox lección 1 (líneas, elipses, cajas) 20 min/día + 10 min de garabatos libres.",
    "Semana 2: lenguaje de formas y silueta (viral_drawing_style); diseña 3 personajes con círculo, cuadrado y triángulo.",
    "Semana 3: gesto y línea de acción (Proko) + 1 personaje en 3 poses; peso de línea.",
    "Semana 4: elige un estilo, hoja de modelo (frente, 3/4, perfil, 3 expresiones) y una miniatura para tu próximo vídeo."
  ],
  animacion_2d: [
    "Semana 1: Alan Becker (12 principios) + pelota que rebota en Krita, Pencil2D o Grease Pencil.",
    "Semana 2: péndulo y cola (acción solapada) + saco de harina (anticipación y exageración).",
    "Semana 3: ciclo de caminata (Animator's Survival Kit o Pixar in a Box).",
    "Semana 4: un clip de 5 s con tu personaje para un vídeo vertical; revísalo con viral_animation_principles."
  ],
  blender_3d: [
    "Semana 1: Donut 5.0 de Blender Guru, partes 1–5 (interfaz, modelado, materiales).",
    "Semana 2: Donut partes 6–fin (geometry nodes, luz, animación, render) + Blender Fundamentals.",
    "Semana 3: un producto o mascota low poly (Grant Abbitt) con la plantilla producto_giratorio.",
    "Semana 4: anuncio vertical de 8 s: blockout gris, cámara, luz, render con viral_blender_script o el conector de Blender."
  ],
  rigging_personajes: [
    "Semana 1: auto-rig gratis (AccuRIG o Mixamo) a un personaje y prueba animaciones de biblioteca.",
    "Semana 2: Rigify en Blender + pesos (manual de Blender y Blender Studio).",
    "Semana 3: bloqueo de poses clave y timing con un audio corto (estilo 11 Second Club).",
    "Semana 4: pulido en el Graph Editor, lip sync con Rhubarb y vídeo vertical con subtítulos."
  ],
  motion_graphics: [
    "Semana 1: The Path to MoGraph (School of Motion, gratis) + la guía Why Motion de LottieFiles.",
    "Semana 2: curvas de animación (viral_get_guide curvas_animacion) y títulos cinéticos con editor_motion_overlay o HyperFrames.",
    "Semana 3: un explicador de 15 s con datos (contadores, barras) y sonido en cada golpe.",
    "Semana 4: define tu DESIGN.md (viral_design_md) y haz 3 vídeos con la misma identidad."
  ],
  edicion_video: [
    "Semana 1: libro gratis de DaVinci Resolve (edición) o CapCut: cortes, ritmo y subtítulos.",
    "Semana 2: audio: nivel a -14 LUFS, música al ritmo, efectos de sonido.",
    "Semana 3: color: corrección básica y un look propio; copia el estilo de un vídeo de referencia (editor_analyze_reference).",
    "Semana 4: publica 5 vídeos, registra estadísticas (viral_log_video) y compara qué funcionó (viral_my_insights)."
  ],
  historia: [
    "Semana 1: Pixar in a Box, El arte de contar historias (lecciones 1–3).",
    "Semana 2: estructura Hook–Progresión–Clímax (viral_get_guide estructura_hpc); escribe 5 guiones de 30 s.",
    "Semana 3: storyboard con miniaturas: una idea por plano, línea de acción en cada viñeta.",
    "Semana 4: graba o anima el mejor guion y pásalo por el consejo de audiencia (viral_council_convene)."
  ],
  diseno: [
    "Semana 1: valor y color (Ctrl+Paint) + paleta de 3–5 colores.",
    "Semana 2: composición: regla de tercios, jerarquía, zona segura de 9:16.",
    "Semana 3: tipografía para vídeo: 1 fuente gruesa para subtítulos + 1 para texto.",
    "Semana 4: DESIGN.md de tu marca y 3 miniaturas + 1 landing con Stitch o Figma."
  ]
};

export function findResources(a: { topic?: LearnTopic; level?: Resource["nivel"]; free_only?: boolean; spanish?: boolean }) {
  const order = { principiante: 0, intermedio: 1, avanzado: 2 } as const;
  return RESOURCES.filter(r => !a.topic || r.temas.includes(a.topic))
    .filter(r => !a.level || order[r.nivel] <= order[a.level])
    .filter(r => !a.free_only || r.precio !== "pago")
    .sort((x, y) => {
      const sx = (a.spanish && /español/i.test(x.idioma) ? -2 : 0) + (x.precio === "gratis" ? -1 : 0) + (x.oficial ? -1 : 0);
      const sy = (a.spanish && /español/i.test(y.idioma) ? -2 : 0) + (y.precio === "gratis" ? -1 : 0) + (y.oficial ? -1 : 0);
      return sx - sy;
    });
}
