/**
 * Conocimiento "experto" (dic. 2026): especificaciones por plataforma, resoluciones y códecs, texturas PBR,
 * render en Blender, recetas de After Effects, marketing con vídeo y generación de imágenes con IA.
 * Los límites de plataformas y precios cambian a menudo: todo lleva fecha y la recomendación de comprobarlo.
 */

export const SPEC_TOPICS = ["plataformas", "resoluciones_codecs", "texturas", "render_blender", "after_effects"] as const;
export type SpecTopic = (typeof SPEC_TOPICS)[number];

export const SPECS: Record<SpecTopic, { titulo: string; puntos: string[] }> = {
  plataformas: {
    titulo: "Especificaciones por plataforma (revisadas dic. 2026)",
    puntos: [
      "Archivo universal para vertical: MP4, H.264 + audio AAC, 1080×1920 (9:16), 30 fps (60 si grabaste a 60). Sube igual a TikTok, Reels, Shorts, Stories, Facebook Reels y Pinterest.",
      "Bitrate recomendado para 1080p vertical: 3.500–5.000 kbps como mínimo; exporta más alto (8–16 Mbps) y deja que la plataforma comprima una sola vez.",
      "YouTube Shorts: hasta 3 minutos (límite duro); cuadrado o vertical.",
      "Instagram Reels: pasar de 3 minutos reduce las recomendaciones a público nuevo; para alcance, quédate por debajo.",
      "TikTok: solo algunas cuentas pueden publicar más de 3 minutos; los anuncios recomiendan piezas cortas (≤15–30 s).",
      "Feed (Instagram/Facebook): 4:5 a 1080×1350 ocupa más pantalla que el cuadrado.",
      "YouTube horizontal: 1920×1080 (16:9) o 3840×2160; miniatura de 1280×720.",
      "Portadas/miniaturas verticales: 1080×1920 con el texto en el tercio central (el feed de perfil recorta a 3:4).",
      "Zonas seguras: deja libres ~14 % arriba, ~20 % abajo y el lateral derecho de botones.",
      "Las plataformas cambian sus límites a menudo: compruébalos en su centro de ayuda antes de una campaña."
    ]
  },
  resoluciones_codecs: {
    titulo: "Resoluciones, fps y códecs",
    puntos: [
      "Graba en 4K si puedes y entrega en 1080×1920: te da margen para reencuadrar y hacer punch-in sin perder nitidez.",
      "Fotogramas por segundo: 24 = cine; 25 = Europa/PAL; 30 = estándar en redes; 60 = movimiento muy suave o cámara lenta al 50 %. No mezcles fps sin convertir.",
      "Obturación: regla de los 180° (1/50 a 25 fps, 1/60 a 30 fps) para un desenfoque de movimiento natural.",
      "Códecs de entrega: H.264 (compatible con todo), H.265/HEVC (mismo tamaño con más calidad), AV1 (el más eficiente, menos compatible para subir).",
      "Códecs de trabajo: ProRes 422 para editar sin pérdidas; ProRes 4444 o WebM VP9 con canal alfa para overlays transparentes (CapCut, Premiere).",
      "Color: entrega en Rec.709 SDR salvo que sepas lo que haces con HDR; si grabas en LOG, aplica primero la conversión (LUT técnica) y después el look.",
      "Audio: 48 kHz, AAC 320 kbps, −14 LUFS integrado y picos por debajo de −1 dBTP.",
      "Imágenes: PNG para gráficos con texto o transparencia, JPG/WebP de calidad 85–90 para fotos."
    ]
  },
  texturas: {
    titulo: "Texturas PBR y resolución",
    puntos: [
      "Flujo metal/rugosidad: Base Color (albedo, sin luces ni sombras pintadas), Metallic (0 o 1, casi nunca intermedio), Roughness (mate = alto, brillante = bajo) y Normal (detalle sin geometría).",
      "Extras: AO para oclusión, Height/Displacement para relieve real (piedra, ladrillo), Emission para luces.",
      "Espacios de color: Base Color en sRGB; Roughness, Metallic, Normal y Height en Non-Color (en Blender, en el nodo de imagen).",
      "Normal map: Blender usa formato OpenGL (Y+); si viene de DirectX, invierte el canal verde.",
      "Resolución: 2K (2048) es el estándar equilibrado; 4K para objetos protagonistas en primer plano; 1K o 512 para fondos y móvil.",
      "Densidad de texel: que todas las superficies tengan una nitidez parecida (texels por metro); el ojo nota más la diferencia entre objetos que la resolución absoluta.",
      "Para vídeo vertical en 1080 de ancho, un producto que ocupa media pantalla rara vez necesita más de 2K.",
      "Fuentes gratis y con licencia clara: Poly Haven (CC0), ambientCG (CC0); o genera texturas con IA (Meshy, ComfyUI) revisando la licencia.",
      "Estilizado: muchas veces basta Base Color + Normal; la rugosidad puede ser un valor fijo."
    ]
  },
  render_blender: {
    titulo: "Render en Blender 5.x",
    puntos: [
      "EEVEE (tiempo real) para animación estilizada, motion graphics y pruebas: es lo que usó Flow, con segundos por fotograma.",
      "Cycles para realismo físico (producto, vidrio, cáusticas): activa el denoiser (OpenImageDenoise u OptiX) y el muestreo adaptativo con umbral de ruido 0,01–0,05.",
      "Gestión de color: AgX (por defecto) da contraste natural y no quema colores; usa Standard si necesitas los colores exactos de marca (parámetro exact_colors de nuestras plantillas).",
      "Pruebas al 25–50 % de resolución y pocas muestras; render final al 100 %.",
      "Renderiza a secuencia PNG (o EXR) y codifica el vídeo después: si se cae, no pierdes todo.",
      "Fondo transparente: Film → Transparent + PNG RGBA o ProRes 4444 para usarlo como overlay.",
      "Motion blur: actívalo en realismo; desactívalo en estilos a doses (cómic, stop motion).",
      "Luz: tres Area Lights (KEY, FILL, RIM) o un HDRI de Poly Haven + una key; exposición en Color Management.",
      "Rendimiento: Persistent Data en animaciones, limita rebotes de luz, y usa la GPU (Preferencias → System)."
    ]
  },
  after_effects: {
    titulo: "Recetas de After Effects",
    puntos: [
      "Easing: F9 (Easy Ease) y luego afina en el Graph Editor; usa el gráfico de velocidad para entradas rápidas que frenan (arrastra los tiradores hacia el keyframe final).",
      "wiggle(frecuencia, amplitud): temblor orgánico de cámara o de un objeto, p. ej. wiggle(2, 15).",
      "loopOut(\"cycle\") o loopOut(\"pingpong\"): repite una animación sin copiar keyframes.",
      "posterizeTime(12): convierte la capa a 12 fps (animación 'a doses', look cómic/stop motion).",
      "time * N: rotación o movimiento continuo (p. ej. rotation: time * 90).",
      "linear()/ease(): mapear un valor a otro (p. ej. la escala sigue la amplitud del audio convertida a keyframes).",
      "valueAtTime(time − retraso): copiar el movimiento de otra capa con retraso (eco, estelas, solapes).",
      "Inertial bounce: expresión clásica para rebote automático al final de cada keyframe.",
      "Organización: precomposiciones por escena, nulos para mover grupos, Essential Graphics para plantillas editables (también en Premiere).",
      "Formas: Trim Paths para trazos que se dibujan; animadores de texto por carácter o palabra para títulos cinéticos.",
      "Desenfoque de movimiento: activa el interruptor de la capa y el de la composición; desactívalo en estilos a doses.",
      "Seguimiento: Track Camera 3D para pegar texto o elementos al vídeo real; Track Matte para que el texto aparezca detrás de algo.",
      "Exporta con Media Encoder (H.264, 1080×1920, bitrate alto) o ProRes 4444 si necesitas transparencia.",
      "Desde Claude: el MCP de After Effects (ae-motion o similares) puede crear composiciones y keyframes por ti."
    ]
  }
};

// --------------------------------------------------------------------- marketing

export const AWARENESS = ["no_consciente", "consciente_del_problema", "consciente_de_la_solucion", "consciente_del_producto", "muy_consciente"] as const;
export type Awareness = (typeof AWARENESS)[number];

export const MARKETING = {
  etapas: {
    no_consciente: { quien: "No sabe que tiene el problema", formato: "Entretenimiento, curiosidad, historia, tendencia; el producto aparece de forma natural", gancho: "Algo sorprendente o una historia" },
    consciente_del_problema: { quien: "Sufre el problema pero no conoce soluciones", formato: "UGC que nombra el problema tal como lo dice la gente; 'esto me pasaba'", gancho: "El problema en sus palabras" },
    consciente_de_la_solucion: { quien: "Sabe que hay soluciones, no conoce la tuya", formato: "Comparativas, 'esto NO es X', demostración", gancho: "Rompe una creencia o compara" },
    consciente_del_producto: { quien: "Te conoce pero no se decide", formato: "Testimonios, prueba social, antes/después, resultados con números", gancho: "Resultado concreto o reseña" },
    muy_consciente: { quien: "Está a punto de comprar", formato: "Oferta, urgencia honesta, garantía, unboxing", gancho: "La oferta directa" }
  } as Record<Awareness, { quien: string; formato: string; gancho: string }>,
  estructuras: [
    { nombre: "Gancho → Problema → Solución → Prueba → Llamada a la acción", uso: "La más usada en anuncios UGC; 15–30 s." },
    { nombre: "PAS (Problema, Agitación, Solución)", uso: "Cuando el dolor es claro; agita sin exagerar ni asustar." },
    { nombre: "Antes → Después → Puente", uso: "Transformaciones visuales (belleza, fitness, apps, reformas)." },
    { nombre: "AIDA (Atención, Interés, Deseo, Acción)", uso: "Lanzamientos y productos nuevos." },
    { nombre: "Demostración directa", uso: "El producto resolviendo el problema en tiempo real; de los formatos más fuertes." }
  ],
  formatos_anuncio: [
    "UGC hablado a cámara (parece contenido, no anuncio)",
    "Demostración en 10 s",
    "Testimonio o reseña real (nunca inventada)",
    "Comparativa 'esto vs lo otro'",
    "'Esto NO es [solución popular]'",
    "Reacción o pantalla verde sobre un comentario o noticia",
    "Lista ('3 cosas que…')",
    "Unboxing o primer uso",
    "Historia del fundador",
    "Antes/después",
    "Animación o 3D de producto (Blender) para el momento 'wow'"
  ],
  pruebas: [
    "Prueba muchas variantes creativas; la guía de Meta habla de 10 o más por conjunto de anuncios.",
    "Cambia solo el gancho (primeros 2–3 s) y deja el resto igual para saber qué funcionó.",
    "Métricas de creatividad: tasa de gancho (vistas de 3 s / impresiones), tasa de retención (vistas largas / vistas de 3 s), CTR y coste por resultado.",
    "Archiva lo que cae y refresca los ganadores con ángulos nuevos cada semana.",
    "Lo nativo (parece de un creador) suele rendir mejor que lo muy producido en TikTok y Reels; la producción alta sirve para el momento 'wow' de 1–3 s."
  ],
  reglas: [
    "Gancho en el primer segundo; casi la mitad del público decide en los 3 primeros.",
    "Vertical 9:16 a pantalla completa, con subtítulos (mucha gente ve sin sonido).",
    "Una sola idea y una sola acción por vídeo.",
    "Prueba social real: números, reseñas y casos verdaderos; nunca testimonios inventados.",
    "Marca: tus colores y tipografía (DESIGN.md) en todas las piezas para que te reconozcan.",
    "Cumple las normas: etiqueta el contenido patrocinado y el generado con IA cuando la plataforma lo pida."
  ]
};

// --------------------------------------------------------------- imágenes con IA

export const IMAGE_PURPOSES = ["miniatura", "anuncio", "personaje", "fondo", "producto", "poster_texto", "textura"] as const;
export type ImagePurpose = (typeof IMAGE_PURPOSES)[number];

export const IMAGE_MODELS = [
  { modelo: "GPT Image (ChatGPT)", mejor_para: "Seguir instrucciones complejas, texto dentro de la imagen y editar conversando", precio: "Incluido en ChatGPT (con límites en el plan gratis)" },
  { modelo: "Nano Banana (Google Gemini)", mejor_para: "Editar fotos reales y mantener el mismo personaje en varias imágenes; rápido y con plan gratis", precio: "Gratis con límites; planes de Google AI" },
  { modelo: "Midjourney", mejor_para: "Estética y dirección de arte", precio: "De pago (desde 10 $/mes)" },
  { modelo: "Ideogram", mejor_para: "Pósters, tipografía y logos con texto", precio: "Gratis con créditos lentos; de pago" },
  { modelo: "Recraft", mejor_para: "Ilustración y vectores SVG editables", precio: "Créditos" },
  { modelo: "Adobe Firefly", mejor_para: "Uso comercial seguro y edición dentro de Photoshop", precio: "Limitado gratis; desde 9,99 $/mes" },
  { modelo: "FLUX (Black Forest Labs) / ComfyUI", mejor_para: "Control total, modelos abiertos y uso local", precio: "Por imagen vía API o gratis en tu GPU" }
];

export function buildImagePrompt(a: { subject: string; purpose: ImagePurpose; style?: string; mood?: string; text?: string; aspect?: "9:16" | "1:1" | "4:5" | "16:9"; brand_colors?: string[] }) {
  const aspect = a.aspect ?? (a.purpose === "miniatura" ? "16:9" : a.purpose === "textura" ? "1:1" : "9:16");
  const byPurpose: Record<ImagePurpose, string> = {
    miniatura: "bold thumbnail composition, one clear focal subject large in frame, high contrast, simple background, space for a short headline",
    anuncio: "advertising photo, product or result clearly visible, clean composition, natural light, authentic feel, room for a caption in the middle third",
    personaje: "character design, full body, clear readable silhouette, neutral pose, plain background, consistent proportions",
    fondo: "background plate, no people, depth with foreground midground background, leave the center clear for a subject",
    producto: "studio product shot, soft key light and rim light, subtle contact shadow, seamless background, sharp detail",
    poster_texto: "poster layout with strong typography hierarchy",
    textura: "seamless tileable texture, flat even lighting, no shadows or highlights baked in, top-down"
  };
  const parts = [
    a.subject,
    byPurpose[a.purpose],
    a.style ? `${a.style} style` : "",
    a.mood ? `${a.mood} mood` : "",
    a.brand_colors?.length ? `color palette ${a.brand_colors.join(", ")}` : "",
    a.text ? `the exact text "${a.text}" in bold clean lettering` : "",
    `aspect ratio ${aspect}`
  ].filter(Boolean);
  const modelo = a.text || a.purpose === "poster_texto" ? "GPT Image o Ideogram (texto dentro de la imagen)" : a.purpose === "personaje" ? "Nano Banana o GPT Image (consistencia del personaje con imágenes de referencia)" : a.purpose === "textura" ? "FLUX/ComfyUI o Meshy (texturas tileables)" : a.purpose === "producto" ? "Nano Banana o Firefly (editar tu foto real del producto)" : "Midjourney para estética, GPT Image para seguir el texto al pie de la letra";
  return {
    prompt: parts.join(", "),
    modelo_recomendado: modelo,
    consejos: [
      "Estructura: sujeto + acción → escenario → estilo → luz → cámara/encuadre → color → formato.",
      "Describe la luz como un director de fotografía: dirección, dureza y color (p. ej. 'soft window key light from the left, warm rim light').",
      "Para un personaje recurrente, guarda una imagen de referencia buena y pásala siempre; cambia solo pose y escena.",
      "Pide el texto entre comillas y corto (≤ 5 palabras); revísalo letra a letra.",
      "Genera 4 variantes, elige una y edita esa (no regeneres desde cero cada vez).",
      "Para vídeo: genera fondo, sujeto y elementos por separado (capas) y anímalos en Blender, CapCut o el editor local."
    ],
    legal: "No uses personas reales, marcas, logos ni personajes protegidos; revisa la licencia comercial del generador y etiqueta el contenido generado con IA cuando la plataforma lo pida."
  };
}
