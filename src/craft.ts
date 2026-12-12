/**
 * Oficio de edición profesional (dic. 2026): montaje, ritmo y retención, color, iluminación, sombras,
 * composición y efectos, sonido y acabado. Explicado con palabras propias y con pasos para CapCut,
 * DaVinci/Premiere, Blender y el editor local. Y una revisión de pulido antes de publicar.
 */

export const CRAFT_AREAS = ["montaje", "ritmo_retencion", "color", "iluminacion", "sombras", "composicion_efectos", "sonido", "acabado"] as const;
export type CraftArea = (typeof CRAFT_AREAS)[number];

export interface CraftTip {
  tecnica: string;
  que_es: string;
  como: string;
  error: string;
}

export interface CraftAreaInfo {
  nombre: string;
  regla_de_oro: string;
  tips: CraftTip[];
  referentes?: string;
}

export const CRAFT: Record<CraftArea, CraftAreaInfo> = {
  montaje: {
    nombre: "Montaje (dónde y cómo cortar)",
    regla_de_oro: "Corta por emoción antes que por cualquier otra cosa. La 'regla de seis' de Walter Murch ordena las razones de un corte: emoción, historia, ritmo, recorrido de la mirada, plano 2D de la pantalla y espacio 3D; si hay que sacrificar algo, empieza por el final de la lista.",
    tips: [
      { tecnica: "Cortar en la acción", que_es: "El corte ocurre mientras algo se mueve (un giro, un golpe, una puerta) y la acción termina en el plano siguiente.", como: "Corta 2–3 fotogramas después de que empiece el movimiento y empieza el plano nuevo con el movimiento ya en marcha.", error: "Cortar cuando todo está quieto: el corte se nota." },
      { tecnica: "Corte J y corte L", que_es: "El sonido del plano siguiente entra antes que su imagen (J) o el sonido del plano anterior sigue encima del nuevo (L).", como: "Desvincula el audio y alárgalo 0,3–1 s por delante o por detrás del corte de vídeo.", error: "Que imagen y sonido corten siempre a la vez: se siente brusco." },
      { tecnica: "Match cut", que_es: "Unir dos planos por una forma, un color o un movimiento parecidos.", como: "Alinea la forma en la misma posición del encuadre en los dos planos (un plato redondo → la luna).", error: "Usarlo sin intención: es un efecto, no algo para cada corte." },
      { tecnica: "Corte invisible", que_es: "Esconder el corte en un movimiento rápido de cámara o en algo que tapa el plano.", como: "Barrido rápido (whip pan) o un objeto que pasa por delante al final de un plano y al principio del siguiente; corta en el fotograma más borroso.", error: "Velocidades distintas en los dos barridos." },
      { tecnica: "Encuadre centrado para montaje rápido", que_es: "Mantener lo importante en el centro del encuadre plano tras plano para poder cortar muy rápido sin que el espectador se pierda (lo que hizo el montaje premiado de Mad Max: Fury Road).", como: "En 9:16, coloca el sujeto en el centro en todos los planos de una secuencia rápida; recorta (reframe) si hace falta.", error: "Montaje rápido con el sujeto saltando de un lado a otro: marea." },
      { tecnica: "Cortar con la música", que_es: "Los cortes y los golpes visuales caen en los tiempos fuertes de la música (como en Whiplash o La La Land).", como: "Marca los beats (el editor local los detecta) y coloca cortes en los tiempos fuertes y acentos visuales en los contratiempos.", error: "Cortar en todos los beats: se vuelve mecánico; varía." },
      { tecnica: "Cambiar el montaje según el género", que_es: "Cada tono tiene su gramática: comedia con pausas y reacción, acción con cortes rápidos y claros, terror con planos largos y silencio (EEAAO pasaba de uno a otro).", como: "Decide el tono de cada parte del vídeo y ajusta la duración de planos y el sonido a ese tono.", error: "El mismo ritmo para un chiste y para un momento emotivo." },
      { tecnica: "Cortar entre respiraciones", que_es: "Al quitar silencios y errores en un vídeo hablado, cortar en las pausas naturales.", como: "Corta justo antes de la respiración siguiente y deja 2–4 fotogramas de aire; tapa los saltos con B-roll o un punch-in.", error: "Comerse sílabas o dejar respiraciones a medias." }
    ],
    referentes: "Libro 'In the Blink of an Eye' (Walter Murch); montajes premiados de Mad Max: Fury Road, Whiplash y Todo a la vez en todas partes."
  },
  ritmo_retencion: {
    nombre: "Ritmo y retención (vídeo corto)",
    regla_de_oro: "En formato corto, cambia algo visual cada 1–3 segundos (corte, zoom, B-roll, texto o sonido) sin perder la claridad del mensaje.",
    tips: [
      { tecnica: "Punch-in", que_es: "Zoom de golpe del 10–15 % sobre el mismo plano para reiniciar la atención o marcar una palabra clave.", como: "Alterna plano normal y plano 110–115 % en cada frase o en el remate.", error: "Zoom en todos los cortes: pierde fuerza." },
      { tecnica: "Interrupción de patrón", que_es: "Un cambio inesperado (sonido, ángulo, color, gráfico) que rompe el piloto automático del espectador.", como: "Planifica una interrupción cada 3–5 s en el primer tercio y antes de cada giro.", error: "Interrupciones sin relación con el mensaje: parecen ruido." },
      { tecnica: "B-roll para tapar cortes", que_es: "Planos de apoyo que enseñan lo que se dice y esconden los saltos de la toma principal.", como: "Pon B-roll encima de cada corte de la toma hablada; usa más B-roll del que crees.", error: "B-roll genérico que no ilustra lo que se dice." },
      { tecnica: "Apertura en frío", que_es: "Empezar por el momento más intrigante y luego volver atrás.", como: "Los 1–2 primeros segundos = el clímax o el resultado; después, 'te cuento cómo'.", error: "Empezar con un saludo o un logo." },
      { tecnica: "Respiro planificado", que_es: "Tras el gancho rápido, un tramo un poco más tranquilo para entender la idea y otro rápido antes del remate.", como: "Estructura de 30 s: 0–3 s muy rápido, 4–18 s claro, 19–27 s más cortes, 28–30 s resultado.", error: "Todo igual de rápido: cansa y no se entiende." }
    ]
  },
  color: {
    nombre: "Color: corrección y etalonaje",
    regla_de_oro: "Primero corrige (que se vea natural y que todos los planos casen), después da estilo. Nunca pongas un LUT sobre una imagen sin corregir.",
    tips: [
      { tecnica: "Orden de trabajo", que_es: "Exposición → balance de blancos → contraste → igualar planos → look creativo → retoques locales.", como: "Un nodo o capa por paso (DaVinci) o en ese orden en Lumetri/CapCut 'Ajustar'.", error: "Hacer el look primero y luego pelearse con cada plano." },
      { tecnica: "Usar los monitores (scopes)", que_es: "Forma de onda para el brillo, desfile RGB para dominantes de color y vectorscopio para la saturación y la piel.", como: "Negros cerca de 0 sin aplastarlos, blancos por debajo de 100; en el desfile, R G y B igualados en zonas neutras.", error: "Fiarse solo de la pantalla del móvil con brillo automático." },
      { tecnica: "Línea de piel", que_es: "En el vectorscopio hay una línea entre rojo y amarillo donde cae la piel humana sea cual sea su tono.", como: "Aísla la cara con una máscara y lleva el tono de piel cerca de esa línea; no hace falta clavarlo.", error: "Pieles verdosas o magentas por el look." },
      { tecnica: "Look sutil", que_es: "Un estilo que se siente (más cálido, más frío) sin que parezca un filtro.", como: "Mueve poco: calidez en altas luces, un toque frío en sombras, saturación selectiva; baja la intensidad del LUT al 30–60 %.", error: "Naranja y azul exagerado que deja todo igual." },
      { tecnica: "Color por partes (color script)", que_es: "Cada parte del vídeo tiene su paleta según la emoción.", como: "Problema: frío y desaturado. Solución: cálido y vivo. Remate: tu color de marca.", error: "La misma paleta para el antes y el después." }
    ]
  },
  iluminacion: {
    nombre: "Iluminación",
    regla_de_oro: "La luz principal decide la dirección, la forma de las sombras y el color de la escena; las demás solo la acompañan.",
    tips: [
      { tecnica: "Tres puntos", que_es: "Luz principal (key), de relleno (fill) en el lado contrario y contraluz (rim/back) detrás para separar del fondo.", como: "Key a 30–45° de la cámara y algo alta; fill más débil al otro lado (o un reflector); contraluz detrás y arriba. En Blender: tres Area Lights llamadas KEY, FILL y RIM.", error: "Luz frontal plana desde la cámara: cara sin volumen." },
      { tecnica: "Proporción key/fill", que_es: "La diferencia entre la luz principal y el relleno marca el drama.", como: "2:1 natural y amable (vlogs, producto); 4:1 con carácter; 8:1 dramático, tipo cine negro.", error: "Relleno tan fuerte como la principal: imagen plana." },
      { tecnica: "Luz motivada y prácticas", que_es: "Cada luz parece venir de una fuente creíble de la escena (ventana, lámpara, pantalla); las 'prácticas' son lámparas que se ven en el plano.", como: "Pon una lámpara o neón en el fondo y coloca tu key del mismo lado y color.", error: "Luces que no tienen explicación en la escena." },
      { tecnica: "Temperatura de color", que_es: "Cálida (tungsteno) frente a fría (luz de día o cielo).", como: "Todas iguales para un look limpio o contraste intencionado: key cálida + fondo frío para separar.", error: "Mezcla accidental de temperaturas en la cara." },
      { tecnica: "Rembrandt / triángulo", que_es: "Luz a unos 45° que deja un pequeño triángulo de luz en la mejilla del lado oscuro.", como: "Gira la key hasta ver el triángulo bajo el ojo del lado en sombra.", error: "Sombra de la nariz que toca la boca." },
      { tecnica: "Dura o suave", que_es: "Fuente pequeña o lejana = sombras duras; grande o cercana = suave.", como: "Suave para belleza y producto premium; dura para tensión, verano, deporte.", error: "Luz dura sin intención en la cara." }
    ]
  },
  sombras: {
    nombre: "Sombras",
    regla_de_oro: "Las sombras venden que algo existe en la escena: tienen dirección, dureza y color, y deben coincidir con la luz que las crea.",
    tips: [
      { tecnica: "Sombra de contacto", que_es: "La zona oscura justo donde un objeto toca el suelo.", como: "En overlays y 3D sobre vídeo, añade una sombra pequeña, oscura y desenfocada en el punto de apoyo, además de la sombra proyectada.", error: "Objetos que flotan; fiarse solo de la oclusión ambiental." },
      { tecnica: "Densidad y dureza coherentes", que_es: "La sombra añadida debe ser igual de oscura y de suave que las sombras reales del plano.", como: "Compara con una sombra real cercana; fuente grande = borde suave, sol = borde duro.", error: "Sombra negra pura sobre un plano de día." },
      { tecnica: "Sombras con color", que_es: "Las sombras recogen el color del entorno (a menudo azul del cielo) y del rebote.", como: "En exteriores, tiñe ligeramente las sombras hacia el azul; en interiores cálidos, hacia el marrón cálido.", error: "Sombras grises o negras sin color: se ve falso." },
      { tecnica: "Sombras agrupadas, luces ricas", que_es: "Los maestros pintores mantenían las sombras muy parecidas entre sí y ponían la variedad en las zonas iluminadas.", como: "Comprime el rango de las sombras (curvas) y deja el detalle y la variación de color en las luces.", error: "Sombras ruidosas y llenas de detalle que distraen." },
      { tecnica: "Dirección única", que_es: "Todas las sombras de un plano apuntan al mismo lado.", como: "Antes de añadir un elemento, mira hacia dónde caen las sombras del vídeo.", error: "Sombras en direcciones contrarias: el ojo lo detecta enseguida." }
    ]
  },
  composicion_efectos: {
    nombre: "Composición y efectos (que nada parezca pegado)",
    regla_de_oro: "Un efecto se integra cuando comparte negros, blancos, color, grano, desenfoque y luz con el plano real.",
    tips: [
      { tecnica: "Igualar negros y blancos", que_es: "El punto más oscuro y el más claro del elemento añadido deben coincidir con los del fondo.", como: "Ajusta niveles del elemento mirando la forma de onda de ambos.", error: "Negros más profundos en el efecto que en el vídeo." },
      { tecnica: "Light wrap", que_es: "La luz del fondo 'envuelve' un poco los bordes del elemento recortado.", como: "Desenfoca el fondo, enmascáralo al borde del sujeto y súmalo en modo Pantalla al 10–30 %.", error: "Borde recortado perfecto y duro: parece una pegatina." },
      { tecnica: "Igualar grano y ruido", que_es: "El vídeo real tiene grano; lo generado está limpio.", como: "Añade grano parecido al elemento (o al vídeo entero para unificar).", error: "Un elemento perfectamente limpio sobre imagen con ruido." },
      { tecnica: "Bordes y contaminación de color", que_es: "Quitar el halo verde o del fondo en los bordes de un recorte.", como: "Despill y refina el borde 1–2 px; desenfoca ligeramente el borde.", error: "Halos verdes o blancos alrededor del sujeto." },
      { tecnica: "Óptica coherente", que_es: "Profundidad de campo, desenfoque de movimiento, distorsión y aberración del objetivo iguales en todo.", como: "Si el fondo está desenfocado, desenfoca el elemento a esa distancia; añade el mismo motion blur.", error: "Un objeto nítido en un plano borroso." },
      { tecnica: "Atmósfera", que_es: "Lo lejano tiene menos contraste y toma el color del aire.", como: "Baja contraste y aclara hacia el color del cielo lo que está al fondo.", error: "Objetos lejanos con el mismo contraste que los cercanos." }
    ]
  },
  sonido: {
    nombre: "Sonido",
    regla_de_oro: "El sonido es la mitad del vídeo: cada movimiento importante suena, y el silencio total casi nunca existe.",
    tips: [
      { tecnica: "Tono de sala", que_es: "El ruido de fondo natural de un sitio.", como: "Pon una pista de ambiente continua debajo de toda la voz para tapar los cortes.", error: "Silencio digital entre frases: suena a corte." },
      { tecnica: "Capas de sonido", que_es: "Un golpe convincente se hace con varias capas: grave (sub), medio (impacto) y detalle (roce).", como: "Sub + impacto + textura; 3 capas bien elegidas valen más que 20.", error: "Un solo efecto de librería que suena plano." },
      { tecnica: "Whoosh antes del impacto", que_es: "Un barrido justo antes de un golpe o transición da sensación de movimiento.", como: "Termina el whoosh en el fotograma del impacto.", error: "Whoosh que acaba después del golpe." },
      { tecnica: "Puente sonoro", que_es: "El sonido del siguiente plano entra antes (corte J) para suavizar la transición.", como: "Adelanta 0,3–0,5 s el sonido del plano siguiente.", error: "Cambios de ambiente bruscos en cada corte." },
      { tecnica: "Mezcla", que_es: "Voz siempre por encima, música debajo, efectos con intención.", como: "Ducking de la música bajo la voz (−12 a −18 dB); fundidos en todos los clips; loudness final −14 LUFS (el editor local lo hace).", error: "Música que tapa la voz; clics al empezar un clip." }
    ]
  },
  acabado: {
    nombre: "Acabado y detalles",
    regla_de_oro: "La perfección está en lo pequeño: revisa en el móvil, sin sonido y a tamaño real antes de publicar.",
    tips: [
      { tecnica: "Textura final", que_es: "Un poco de grano, viñeta suave y, si encaja, halación en luces fuertes unifican y dan look de cine.", como: "Grano fino (2–5 %), viñeta −5 a −10 %; no todo a la vez.", error: "Viñeta negra muy marcada." },
      { tecnica: "Zonas seguras", que_es: "Las interfaces de TikTok, Reels y Shorts tapan arriba, abajo y el lateral derecho.", como: "Texto y caras en el centro; deja libre ~14 % arriba y ~20 % abajo.", error: "Subtítulos tapados por la descripción." },
      { tecnica: "Subtítulos legibles", que_es: "2–4 palabras, tipografía gruesa, contorno o sombra, la palabra clave en tu color.", como: "Sincroniza por palabra (el editor local lo hace con Whisper) y revisa nombres y tildes.", error: "Párrafos enteros y faltas de ortografía." },
      { tecnica: "Continuidad", que_es: "Que no salten el color, el brillo, el volumen ni la posición entre planos.", como: "Mira el vídeo entero a 2× buscando saltos.", error: "Un plano más oscuro o más alto de volumen que el resto." },
      { tecnica: "Exportación", que_es: "Ajustes que conservan la calidad tras la compresión de la red.", como: "1080×1920, 30 o 60 fps (los mismos que la grabación), H.264/H.265 con bitrate alto; sube desde el ordenador si puedes.", error: "Exportar a 720p o con un fps distinto al de origen." },
      { tecnica: "Revisión final", que_es: "Ver con ojos de espectador.", como: "Móvil, sin sonido, brillo medio, una vez entero; luego con sonido y auriculares.", error: "Publicar sin verlo en el móvil." }
    ]
  }
};

/** Revisión de pulido: busca en la descripción del vídeo señales de cada técnica y devuelve qué falta, con prioridad. */
export function polishReview(description: string, kind: "hablado" | "animacion" | "producto" | "general" = "general") {
  const t = description.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const has = (...k: string[]) => k.some(x => t.includes(x));
  const checks: { area: CraftArea; tecnica: string; ok: boolean; prioridad: number }[] = [
    { area: "ritmo_retencion", tecnica: "Apertura en frío", ok: has("gancho", "hook", "empieza con", "primer segundo", "resultado primero", "apertura"), prioridad: 1 },
    { area: "ritmo_retencion", tecnica: "Interrupción de patrón", ok: has("zoom", "punch", "b-roll", "broll", "cambio", "cada 2", "cada 3"), prioridad: 1 },
    { area: "montaje", tecnica: "Cortar en la acción", ok: has("accion", "movimiento", "match", "transicion"), prioridad: 2 },
    { area: "montaje", tecnica: "Cortar con la música", ok: has("beat", "ritmo", "musica", "golpe"), prioridad: 2 },
    { area: "sonido", tecnica: "Capas de sonido", ok: has("efecto de sonido", "sfx", "whoosh", "impacto", "pop", "sonido"), prioridad: 1 },
    { area: "sonido", tecnica: "Mezcla", ok: has("lufs", "volumen", "ducking", "mezcla", "nivel"), prioridad: 2 },
    { area: "color", tecnica: "Orden de trabajo", ok: has("color", "corregi", "balance", "exposicion", "lut", "grade", "etalon"), prioridad: 2 },
    { area: "iluminacion", tecnica: "Tres puntos", ok: has("luz", "ilumin", "key", "contraluz", "ventana", "aro"), prioridad: kind === "animacion" || kind === "producto" ? 1 : 2 },
    { area: "sombras", tecnica: "Sombra de contacto", ok: has("sombra"), prioridad: kind === "animacion" || kind === "producto" ? 1 : 3 },
    { area: "composicion_efectos", tecnica: "Igualar grano y ruido", ok: has("grano", "ruido", "integr", "light wrap"), prioridad: 3 },
    { area: "acabado", tecnica: "Subtítulos legibles", ok: has("subtitulo", "caption", "texto"), prioridad: 1 },
    { area: "acabado", tecnica: "Zonas seguras", ok: has("zona segura", "centro", "centrado"), prioridad: 2 },
    { area: "acabado", tecnica: "Revisión final", ok: has("movil", "sin sonido", "revis"), prioridad: 2 }
  ];
  const missing = checks.filter(c => !c.ok).sort((a, b) => a.prioridad - b.prioridad);
  const score = Math.round(((checks.length - missing.length) / checks.length) * 100);
  return {
    puntuacion: score,
    bien: checks.filter(c => c.ok).map(c => c.tecnica),
    mejoras: missing.map(c => {
      const tip = CRAFT[c.area].tips.find(x => x.tecnica === c.tecnica)!;
      return { area: CRAFT[c.area].nombre, tecnica: c.tecnica, prioridad: c.prioridad === 1 ? "alta" : c.prioridad === 2 ? "media" : "baja", como: tip.como };
    })
  };
}
