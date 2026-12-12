/**
 * Técnicas de películas y series de animación premiadas (Óscar, BAFTA, Annie, Emmy), contadas con palabras propias
 * y traducidas a acciones para vídeo corto. Se aprende la técnica; nunca se copian personajes, diseños ni nombres.
 */

export interface FilmTechnique {
  id: string;
  titulo: string;
  anio: number;
  premio: string;
  estudio: string;
  tecnica: string;
  claves: string[];
  aplicar: { blender: string; capcut: string; codigo: string };
  en_video_corto: string;
  look?: string;
}

export const FILMS: FilmTechnique[] = [
  {
    id: "kpop_demon_hunters",
    titulo: "KPop Demon Hunters",
    anio: 2025,
    premio: "Óscar a mejor película de animación (2026)",
    estudio: "Sony Pictures Animation / Imageworks",
    tecnica: "3D con tres pilares de estilo: anime (expresiones exageradas), dorama coreano (luz suave, poca profundidad de campo, cámara lenta que frena a mitad de plano) y k-pop (coreografía sincronizada y luz de concierto).",
    claves: [
      "Caras con un sistema de expresiones exageradas tipo 'semichibi': piezas intercambiables y rigs flexibles para muecas de anime sin romper el 3D.",
      "Luz inspirada en fotografía de moda, portadas de revista, videoclips y conciertos: un lenguaje de luz para el escenario y otro para los momentos tranquilos.",
      "Rampas de velocidad: el plano va a velocidad normal y frena a cámara lenta en el momento clave.",
      "Gráficos de concierto hechos como motion graphics (After Effects) y previsualización en tiempo real (Unreal) para probar luz y multitudes."
    ],
    aplicar: {
      blender: "Shape keys exageradas (ojos enormes, boca de lado) que entran 2–4 fotogramas; luces de color con contraluz fuerte; poca profundidad de campo en planos tranquilos.",
      capcut: "Curva de velocidad 'montaje': normal → 20 % en el golpe → normal; overlays de luces de escenario y destellos en los beats.",
      codigo: "Cambia la expresión del personaje por sprites intercambiables en los golpes de la música; luces de color animadas con el beat."
    },
    en_video_corto: "Vídeos musicales, bailes, reacciones exageradas, presentaciones de producto 'en concierto'.",
    look: "neon_synthwave"
  },
  {
    id: "flow",
    titulo: "Flow",
    anio: 2024,
    premio: "Óscar a mejor película de animación (2025)",
    estudio: "Dream Well Studio (Letonia), Gints Zilbalodis",
    tecnica: "Hecha entera en Blender y renderizada con EEVEE en tiempo real, sin granja de render ni composición: el color se resolvió en los shaders. Sin diálogos: los animales se comportan como animales y la cámara cuenta las emociones.",
    claves: [
      "EEVEE: de 0,5 a 10 segundos por fotograma en 4K, en el ordenador del director.",
      "Escenarios en bruto que el director recorría con una cámara virtual, como un rodaje real, descubriendo planos.",
      "Cámara muy cerca de los personajes y planos largos para meterte dentro del mundo.",
      "Cero diálogo: la historia la cuentan la acción, la música y el sonido."
    ],
    aplicar: {
      blender: "Usa EEVEE, ajusta el color en los materiales en vez de en la composición, y busca planos moviendo la cámara por la escena con el modo Fly/Walk (Shift+`) antes de fijar keyframes.",
      capcut: "Cuenta una historia sin texto ni voz: solo sonido ambiente, música y un plano largo cercano.",
      codigo: "Cámara que sigue al sujeto con un leve retraso (lerp) para sensación de cámara en mano."
    },
    en_video_corto: "Historias sin palabras que funcionan en cualquier idioma; mascotas y naturaleza; planos de 3–6 s muy cercanos.",
    look: "cine_3d"
  },
  {
    id: "boy_and_heron",
    titulo: "El chico y la garza",
    anio: 2023,
    premio: "Óscar a mejor película de animación (2024)",
    estudio: "Studio Ghibli",
    tecnica: "Todo dibujado a mano hasta el keyframe; el 3D solo se añade como capa de apoyo y se funde con el dibujo.",
    claves: [
      "El dibujo a mano es el eje; el ordenador solo complementa.",
      "Diseños que se deforman y mutan en momentos de angustia para transmitir emoción.",
      "Fondos pintados con muchísimo detalle frente a personajes sencillos."
    ],
    aplicar: {
      blender: "Grease Pencil para personajes sobre fondos pintados; usa 3D solo para cámara o un objeto complejo.",
      capcut: "Fondos ilustrados con un leve movimiento de cámara (Ken Burns) y personaje recortado encima.",
      codigo: "Capas 2D con parallax; deformaciones (warp) en momentos de tensión."
    },
    en_video_corto: "Historias emotivas, narración personal, contenido 'cozy'.",
    look: "acuarela_pintada"
  },
  {
    id: "spirited_away",
    titulo: "El viaje de Chihiro",
    anio: 2001,
    premio: "Óscar a mejor película de animación (2003)",
    estudio: "Studio Ghibli",
    tecnica: "Animación a mano fotograma a fotograma y pausas deliberadas ('ma'): momentos de silencio en los que el personaje simplemente mira o viaja.",
    claves: [
      "'Ma': pausas tranquilas entre acciones que dan respiro y emoción.",
      "La comida se anima con un cuidado extremo, basada en comidas reales del director.",
      "Ordenador usado con moderación, solo para elementos complejos."
    ],
    aplicar: {
      blender: "Deja 1–2 s de quietud (respiración, viento) antes del clímax.",
      capcut: "Un plano de 'ma' de 1 s sin texto antes del giro; en recetas, primeros planos de vapor, brillo y textura.",
      codigo: "Pausa con micro-movimiento (respirar 100→102 %) en lugar de cortar."
    },
    en_video_corto: "Contrasta ritmo rápido con una pausa: la pausa hace que el golpe siguiente pegue más. Comida que se ve deliciosa.",
    look: "acuarela_pintada"
  },
  {
    id: "spider_verse",
    titulo: "Spider-Man: Un nuevo universo / A través del Spider-Verso",
    anio: 2018,
    premio: "Óscar a mejor película de animación (2019)",
    estudio: "Sony Pictures Animation / Imageworks",
    tecnica: "3D que parece cómic impreso: a doses, sin desenfoque de movimiento ni de profundidad, tramas de puntos, líneas de tinta y un estilo distinto por mundo.",
    claves: ["Detalle completo en la guía estilo_spider."],
    aplicar: {
      blender: "Ver guía estilo_spider: bandas, trama, Line Art, interpolación escalonada, desregistro de color.",
      capcut: "Recorta a 12 fps, overlay de trama, desplazamiento RGB suave.",
      codigo: "Tiempo cuantizado y postproceso de halftone."
    },
    en_video_corto: "Golpes 'wow' de 3–8 s, intros, gaming y deporte.",
    look: "comic_3d_multiverso"
  },
  {
    id: "pinocchio_del_toro",
    titulo: "Pinocho de Guillermo del Toro",
    anio: 2022,
    premio: "Óscar a mejor película de animación (2023)",
    estudio: "ShadowMachine / Netflix",
    tecnica: "Stop motion con dos sistemas de cara elegidos por el material del personaje: caras mecánicas bajo piel de silicona para los personajes 'de carne' y caras impresas en 3D intercambiables para el niño de madera.",
    claves: [
      "La técnica de animación refuerza qué es el personaje: el de madera se mueve 'a golpes', los de carne con suavidad.",
      "Imperfección deliberada: se nota la mano del artista y eso lo hace creíble.",
      "Los animadores graban sus propias referencias en vídeo antes de animar."
    ],
    aplicar: {
      blender: "Para un look stop motion: anima a doses o treses, añade micro-variación aleatoria de posición/rotación en cada pose y texturas con huellas.",
      capcut: "Fotos fijas a 12 fps; graba tu propia referencia con el móvil antes de animar.",
      codigo: "Jitter de 1 px por fotograma y tiempo cuantizado a 12 fps."
    },
    en_video_corto: "Producto animado con plastilina o papel, unboxings 'mágicos', marcas artesanales.",
    look: "plastilina"
  },
  {
    id: "pixar_color_script",
    titulo: "Pixar: Coco, Soul, Del revés (Inside Out), Up, WALL·E",
    anio: 2008,
    premio: "Varios Óscar a mejor película de animación (WALL·E 2009, Up 2010, Inside Out 2016, Coco 2018, Soul 2021)",
    estudio: "Pixar",
    tecnica: "Color script: un mapa de color de toda la película que asigna una paleta a cada escena según la emoción del momento. Y la luz como herramienta narrativa.",
    claves: [
      "Paletas que se apagan en los momentos tristes y se encienden en los felices.",
      "Color = emoción o personaje (cada emoción con su color).",
      "WALL·E: los primeros minutos sin diálogo se sostienen solo con imagen, luz y sonido.",
      "Contraste de mundos: frío y luminoso frente a cálido y cotidiano."
    ],
    aplicar: {
      blender: "Antes de animar, pinta 6–10 miniaturas de color (una por momento del vídeo) y ajusta las luces a ese plan.",
      capcut: "Ajuste de color distinto por parte: frío/desaturado en el problema, cálido/saturado en la solución.",
      codigo: "Interpola la paleta por secciones del guion (problema → solución)."
    },
    en_video_corto: "Antes/después, transformaciones, historias con giro emocional; asigna un color a cada idea o personaje de tu marca.",
    look: "3d_explicativo"
  },
  {
    id: "wild_robot",
    titulo: "Robot salvaje",
    anio: 2024,
    premio: "Annie a mejor película (2025) y nominada al Óscar",
    estudio: "DreamWorks Animation",
    tecnica: "3D con aspecto pintado a mano: pinceladas reales aplicadas al entorno y a los personajes. La superficie del robot pasa de CG limpio a pinceladas a medida que se integra en la naturaleza.",
    claves: [
      "Las pinceladas en el pelo de los animales los hicieron más creíbles que el fotorrealismo.",
      "La textura cuenta el arco del personaje: de liso y frío a pintado y vivo.",
      "Referentes clásicos de animación a mano y fondos tipo Miyazaki."
    ],
    aplicar: {
      blender: "Texturas pintadas a mano o un shader de pinceladas; cambia la mezcla de un material limpio a uno pintado a lo largo del vídeo.",
      capcut: "Filtro de pintura suave que aumenta de intensidad al final.",
      codigo: "Postproceso de pinceladas (Kuwahara) cuya fuerza sube con el progreso."
    },
    en_video_corto: "Transformaciones (antes frío, después cálido), naturaleza, historias de crecimiento.",
    look: "acuarela_pintada"
  },
  {
    id: "puss_last_wish",
    titulo: "El Gato con Botas: El último deseo",
    anio: 2022,
    premio: "Nominada al Óscar a mejor película de animación (2023)",
    estudio: "DreamWorks Animation",
    tecnica: "Look de cuento pintado y cambio de ritmo: suave en la calma y escalonado (poses mantenidas 2, 3 o 4 fotogramas) en la acción, inspirado en el anime.",
    claves: [
      "El ritmo de fotogramas cambia según la emoción y la escena.",
      "Diseño de antagonistas con lenguaje de formas muy marcado.",
      "El público ya no busca CG 'perfecto', sino estilo de artista."
    ],
    aplicar: {
      blender: "Stepped Interpolation solo en las peleas; el resto suave.",
      capcut: "Acción a 8–12 fps (frame hold) y el resto a 30 fps.",
      codigo: "Cuantiza el tiempo solo en las secciones de acción."
    },
    en_video_corto: "Peleas, deportes, golpes de efecto dentro de un vídeo tranquilo.",
    look: "acuarela_pintada"
  },
  {
    id: "klaus",
    titulo: "Klaus",
    anio: 2019,
    premio: "BAFTA a mejor película de animación (2020) y nominada al Óscar",
    estudio: "SPA Studios (Madrid)",
    tecnica: "Animación 2D tradicional con luz y sombra volumétricas añadidas por capas sobre los dibujos (herramienta KLAS), como si fuera 3D.",
    claves: [
      "Capas de luz, sombra, rebote y textura que siguen al dibujo de forma automática.",
      "El 2D gana volumen sin perder el trazo a mano.",
      "Hecha en España por un antiguo animador de Disney."
    ],
    aplicar: {
      blender: "Grease Pencil con capas de luz y sombra en modo Multiplicar/Añadir y una luz de borde (rim) pintada.",
      capcut: "Sobre un personaje 2D: capa de sombra en Multiplicar y otra de luz cálida en Pantalla, con máscara.",
      codigo: "Normal maps 2D falsos para iluminar sprites con una luz que se mueve."
    },
    en_video_corto: "Ilustraciones 2D con más profundidad; mascotas 2D 'premium'.",
    look: "luz_volumetrica_2d"
  },
  {
    id: "arcane",
    titulo: "Arcane",
    anio: 2021,
    premio: "Emmy al mejor programa de animación (2022)",
    estudio: "Fortiche (París)",
    tecnica: "Personajes 3D con texturas pintadas a mano sobre fondos 2D pintados; efectos (humo, fuego, polvo) dibujados a mano a doses; proyección de pinturas sobre geometría simple para tener parallax.",
    claves: [
      "Imperfecciones y trazos de pintura dan alma; el 3D aporta cámara y profundidad.",
      "Efectos 2D a mano encima del 3D.",
      "Fondos pintados proyectados en geometría sencilla para que la cámara se mueva."
    ],
    aplicar: {
      blender: "Texture paint a mano en los modelos; fondos pintados proyectados (UV Project) sobre planos; efectos con Grease Pencil a doses.",
      capcut: "Overlays 2D de humo/polvo dibujados y textura de pintura encima.",
      codigo: "Capas de fondo pintado con parallax y partículas dibujadas como sprites."
    },
    en_video_corto: "Tráilers épicos, gaming, historias con tensión.",
    look: "acuarela_pintada"
  },
  {
    id: "mitchells_tmnt",
    titulo: "Los Mitchell contra las máquinas / Ninja Turtles: Caos mutante",
    anio: 2021,
    premio: "Annie a mejor película (2022, Los Mitchell)",
    estudio: "Sony Pictures Animation / Mikros, Cinesite",
    tecnica: "Estilo de cuaderno: 3D que parece dibujado por una persona, con garabatos 2D encima ('dibuja como si tuvieras 15 años'), sombreado de rayas y animación a doses.",
    claves: [
      "Imperfección deliberada: líneas temblorosas, formas 'grumosas'.",
      "Garabatos, pegatinas y dibujos 2D que explican lo que sienten los personajes.",
      "Sombras con rayado en lugar de degradados."
    ],
    aplicar: {
      blender: "Line Art con ruido, sombras con textura de rayado y a doses; Grease Pencil para garabatos encima.",
      capcut: "Stickers dibujados a mano, flechas y garabatos que aparecen en los golpes.",
      codigo: "Trazos SVG con ruido (rough) y redibujado cada 2 fotogramas."
    },
    en_video_corto: "Humor, vlogs, explicadores informales, contenido para jóvenes.",
    look: "cuaderno_garabatos"
  }
];

/** Lecciones comunes a las películas premiadas. */
export const UNIVERSAL_LESSONS = [
  "El estilo nace de la historia: cada película elige su técnica para lo que quiere contar (no al revés).",
  "Mezcla ritmos: suave en la calma, a doses o treses en la acción; el cambio de ritmo también cuenta.",
  "Imperfección a propósito: la mano del artista se nota y eso hace el estilo memorable.",
  "Planifica el color antes de animar (color script) y asigna color a emociones o personajes.",
  "Sin palabras también se puede: imagen, cámara y sonido sostienen la historia (Flow, WALL·E).",
  "Pausas ('ma'): un segundo de quietud hace que el siguiente golpe pegue más.",
  "Graba tus propias referencias en vídeo antes de animar.",
  "Mezcla 2D y 3D: cámara y volumen del 3D con el trazo y los efectos del 2D."
];
