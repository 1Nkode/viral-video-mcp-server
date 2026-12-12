/**
 * Base de conocimiento: reglas de vídeo viral 2026.
 * Todo el contenido está en español. Fuente: "Guía de vídeo viral por nichos 2026".
 */

export const NICHES = ["comida", "fitness", "vlog", "historias", "educacion", "anuncios_app"] as const;
export type Niche = (typeof NICHES)[number];

export const PLATFORMS = ["tiktok", "reels", "shorts"] as const;
export type Platform = (typeof PLATFORMS)[number];

export interface NichePlaybook {
  nombre: string;
  duracion_s: [number, number];
  estilo_base: string;
  hook: string;
  estructura: string[];
  edicion: string[];
  sonido: string;
  color: string;
  texto: string;
  series_que_funcionan: string[];
  errores: string[];
  ritmo_por_defecto: "musica" | "voz" | "mixto";
}

export const PLAYBOOKS: Record<Niche, NichePlaybook> = {
  comida: {
    nombre: "Comida",
    duracion_s: [15, 30],
    estilo_base: "ASMR solo manos o flat-lay estético",
    hook: "El plano más sensorial va primero: queso que se estira, algo que cruje, una salsa caliente que cae.",
    estructura: [
      "Resultado final durante 1 s (hook visual)",
      "Proceso rápido, pasos de receta acelerados",
      "Bocado o corte final como clímax"
    ],
    edicion: [
      "Cortes al ritmo de la música o de los sonidos del proceso",
      "Primeros planos, un solo foco visual por plano",
      "Pasos repetitivos acelerados (x2–x4)"
    ],
    sonido: "Sonido directo y nítido (cuchillo, sartén, crujido). En ASMR, poca música o ninguna.",
    color: "Cálido y saturado con control. Revisa que la comida no se vea naranja.",
    texto: "Ingredientes y cantidades en pantalla, frases cortas. El objetivo es que guarden la receta.",
    series_que_funcionan: ["Recetas en 30 s", "Versión saludable de…", "Probando combinaciones raras"],
    errores: ["Fondo desordenado", "Empezar con los ingredientes en vez del resultado", "Música tapando los sonidos de la comida"],
    ritmo_por_defecto: "musica"
  },
  fitness: {
    nombre: "Fitness",
    duracion_s: [15, 45],
    estilo_base: "Talking head o cine gym oscuro",
    hook: "Abre con un error de técnica, una creencia rota o un dato concreto. El antes/después como primer frame ya parece un anuncio.",
    estructura: [
      "Problema o error común",
      "Corrección explicada",
      "Demostración; el antes/después va aquí, como prueba"
    ],
    edicion: [
      "Sincronía con el beat y rampas de velocidad",
      "Rótulos de series, repeticiones y cuenta atrás",
      "Color oscuro y contrastado"
    ],
    sonido: "Música con pegada; impacto en cada repetición o en cada corrección.",
    color: "Oscuro, contrastado, piel natural.",
    texto: "Nombre del ejercicio, error y corrección en pantalla.",
    series_que_funcionan: ["Arregla tu técnica (1 ejercicio, 1 error, 1 corrección)", "Reto de 30 días", "Mitos del gimnasio"],
    errores: ["Solo enseñar el físico sin enseñar nada", "Abrir con antes/después", "\"POV: por fin…\" (formato agotado)"],
    ritmo_por_defecto: "mixto"
  },
  vlog: {
    nombre: "Vlog / día en mi vida",
    duracion_s: [5, 60],
    estilo_base: "Mini vlog con voz en off o solo sonido ambiente",
    hook: "Una pregunta o una promesa del día (\"El día que casi pierdo el vuelo\"). Nunca \"Buenos días, hoy…\".",
    estructura: [
      "Hook con la promesa del día",
      "5–10 momentos de 1–3 s cada uno",
      "Cierre o giro final"
    ],
    edicion: [
      "Consistencia de color y música en todo el vídeo",
      "Versión ultracorta: 3 planos fijos en 3 franjas verticales, loop de 5 s",
      "El corto sirve para descubrimiento; la versión larga, para profundidad"
    ],
    sonido: "Una canción que une la historia, más sonido ambiente.",
    color: "Suave y cálido, siempre el mismo look.",
    texto: "Una línea por momento, o subtítulos de la voz en off.",
    series_que_funcionan: ["Día en mi vida como…", "Lo que como en un día", "Rutina de mañana real"],
    errores: ["Empezar saludando", "Momentos de más de 3 s sin acción", "Cambiar de look de un vídeo a otro"],
    ritmo_por_defecto: "musica"
  },
  historias: {
    nombre: "Historias / storytime",
    duracion_s: [30, 90],
    estilo_base: "POV o talking head",
    hook: "Empieza por el final o por el momento de más tensión (\"Y entonces llamaron a la puerta\").",
    estructura: [
      "Hook en el momento de máxima tensión",
      "Contexto mínimo, solo el necesario",
      "Nuevo bucle cada 5–8 s (\"pero eso no fue lo peor…\")",
      "Giro o resolución al final"
    ],
    edicion: [
      "Cortes por frase, sin silencios",
      "Zoom para enfatizar las frases clave",
      "B-roll o imágenes cuando hablas de algo concreto"
    ],
    sonido: "Música baja que cambia cuando cambia la emoción; silencio justo antes del giro.",
    color: "Natural; lo importante es la cara.",
    texto: "Subtítulos grandes palabra a palabra.",
    series_que_funcionan: ["Parte 1, 2, 3…", "La peor experiencia con…", "Historias de clientes"],
    errores: ["Contexto innecesario al principio", "Resolver antes del final", "Monotonía sin cambios de plano"],
    ritmo_por_defecto: "voz"
  },
  educacion: {
    nombre: "Estudios / educación",
    duracion_s: [30, 60],
    estilo_base: "Pantalla verde o video essay",
    hook: "Un problema reconocible o un error común (\"Estudias mal y no lo sabes\").",
    estructura: [
      "Problema",
      "Explicación en 1–3 pasos",
      "Ejemplo concreto",
      "Resumen en una línea"
    ],
    edicion: [
      "El visual cambia cada 4–10 s",
      "Fuente clara y colores con contraste",
      "Una idea por vídeo; series numeradas para temas largos (hasta 2,5 min si hace falta)"
    ],
    sonido: "Voz limpia delante; música mínima o ninguna en las partes difíciles.",
    color: "Neutro y limpio.",
    texto: "Palabras clave y fórmulas en pantalla.",
    series_que_funcionan: ["Explicado en 60 s", "Errores que cometes al…", "Parte 1 de N"],
    errores: [
      "Meter varias ideas en un vídeo (el contenido troceado se recuerda peor)",
      "Música alta en las explicaciones",
      "Texto pequeño o con poco contraste"
    ],
    ritmo_por_defecto: "voz"
  },
  anuncios_app: {
    nombre: "Anuncios de apps",
    duracion_s: [15, 30],
    estilo_base: "UGC nativo (que no parezca anuncio)",
    hook: "Frustración o resultado en 1,5 s (1 s en Reels). La propuesta de valor antes del segundo 3.",
    estructura: [
      "Hook (frustración, afirmación fuerte, descubrimiento, POV, pregunta o respuesta a un comentario)",
      "Un único beneficio",
      "Prueba: pantalla de la app o resultado",
      "Llamada a la acción"
    ],
    edicion: [
      "Estética de creador, grabado con móvil",
      "15–30 variantes al mes: mismo cuerpo, distinto hook",
      "Formatos en auge: \"yapper\" (alguien hablando a cámara) y grabaciones en el coche"
    ],
    sonido: "Voz natural; música de tendencia baja.",
    color: "Natural, como grabado con móvil.",
    texto: "Hook en texto grande en el primer frame; beneficio en una línea.",
    series_que_funcionan: ["Probé X durante 7 días", "La app que uso para…", "Respuesta a comentario"],
    errores: ["Guion rígido", "Varios beneficios a la vez", "Estética de anuncio de TV"],
    ritmo_por_defecto: "voz"
  }
};

export interface LengthRule {
  por_defecto_s: [number, number];
  alargar: string;
  retencion: string;
  hook_limite_s: number;
  max_extendido_s: number;
  nota: string;
}

export const PLATFORM_RULES: Record<Platform, LengthRule> = {
  tiktok: {
    por_defecto_s: [15, 30],
    alargar: "Tutoriales y storytime pueden llegar a 60–90 s. Los de 2–3 min suman más vistas totales pero se terminan mucho menos.",
    retencion: "Mantener al 60–70 % en el segundo 3; finalización del 28–38 % es buena.",
    hook_limite_s: 1.5,
    max_extendido_s: 90,
    nota: "La señal más fuerte es el porcentaje que termina el vídeo. Humor: 15–21 s."
  },
  reels: {
    por_defecto_s: [11, 30],
    alargar: "Rara vez pasa de 60 s. Entretenimiento: 11–17 s; en general, 25–40 s.",
    retencion: "Más del 55 % de retención en vídeos de menos de 15 s.",
    hook_limite_s: 1.0,
    max_extendido_s: 60,
    nota: "Premia lo que se ve dos veces, se guarda o se comparte. Penaliza las intros lentas más que TikTok."
  },
  shorts: {
    por_defecto_s: [15, 35],
    alargar: "Hasta 60 s si el contenido es denso.",
    retencion: "Más del 85 % visto de media en 15 s, o más del 70 % en 30 s, para entrar en las recomendaciones fuertes.",
    hook_limite_s: 1.5,
    max_extendido_s: 60,
    nota: "Mide cuánta gente desliza antes de terminar y cuánta repite."
  }
};

export const HOOK_TYPES = {
  romper_creencia: "Contradice algo que el público da por cierto.",
  hueco_curiosidad: "Das media verdad y te guardas el resto.",
  disrupcion: "Algo visual o sonoro que rompe el piloto automático.",
  problema_reconocible: "Nombras un dolor real del espectador.",
  resultado_primero: "Enseñas el resultado y prometes el cómo.",
  numero_concreto: "Un número concreto hace creíble la promesa."
} as const;
export type HookType = keyof typeof HOOK_TYPES;

/** Plantillas de hook. {tema} se sustituye por el tema del vídeo. */
export const HOOK_TEMPLATES: Record<HookType, string[]> = {
  romper_creencia: [
    "Todo el mundo hace {tema} así… y está mal",
    "Deja de creerte esto sobre {tema}",
    "{tema}: lo que te han contado no es verdad",
    "Nadie te dice esto de {tema}"
  ],
  hueco_curiosidad: [
    "Esto de {tema} no debería funcionar…",
    "El detalle de {tema} que casi nadie ve",
    "Probé {tema} y no esperaba esto",
    "Hay una razón por la que {tema} te sale mal"
  ],
  disrupcion: [
    "Para. Mira esto antes de volver a {tema}",
    "Esto es lo más raro que he visto con {tema}",
    "No hagas scroll si te importa {tema}"
  ],
  problema_reconocible: [
    "Si {tema} te frustra, es por esto",
    "¿Por qué {tema} nunca te sale como en los vídeos?",
    "El error número uno con {tema}"
  ],
  resultado_primero: [
    "Así quedó {tema}. Te enseño cómo",
    "De esto… a esto. {tema} en 3 pasos",
    "Este es el resultado de {tema} después de 30 días"
  ],
  numero_concreto: [
    "3 cosas sobre {tema} que ojalá supiera antes",
    "{tema} en 30 segundos",
    "Hice {tema} 7 días seguidos. Esto pasó"
  ]
};

/** Tipos de hook que mejor encajan en cada nicho, en orden de preferencia. */
export const NICHE_HOOK_FIT: Record<Niche, HookType[]> = {
  comida: ["disrupcion", "resultado_primero", "hueco_curiosidad", "romper_creencia"],
  fitness: ["romper_creencia", "problema_reconocible", "numero_concreto", "hueco_curiosidad"],
  vlog: ["hueco_curiosidad", "numero_concreto", "disrupcion", "resultado_primero"],
  historias: ["hueco_curiosidad", "disrupcion", "problema_reconocible", "numero_concreto"],
  educacion: ["problema_reconocible", "romper_creencia", "numero_concreto", "hueco_curiosidad"],
  anuncios_app: ["problema_reconocible", "resultado_primero", "numero_concreto", "romper_creencia"]
};

export const GUIDE_TOPICS = [
  "reglas_de_oro",
  "estructura_hpc",
  "ritmo_y_sonido",
  "estilos_de_edicion",
  "animacion",
  "color",
  "audio",
  "exportacion",
  "blender",
  "ia_video",
  "animacion_estilos",
  "blender_personajes",
  "interoperabilidad",
  "curvas_animacion",
  "recetas_virales",
  "principios_disney",
  "dibujo_y_estilo",
  "diseno_web",
  "estilo_spider",
  "edicion_pro"
] as const;
export type GuideTopic = (typeof GUIDE_TOPICS)[number];

export const GUIDES: Record<GuideTopic, string> = {
  reglas_de_oro: `# Reglas de oro del vídeo viral (2026)
1. El hook va en el segundo 0–1,5 (Reels: hook en el segundo 1 y promesa antes del 3).
2. Que lo vean entero es la señal nº 1. Si antes del segundo 3 se va más del 45 %, el vídeo no sale de la prueba inicial de 200–500 vistas.
3. Corto por defecto: el vídeo mediano dura ~20 s en TikTok y ~25 s en Reels. Pasa de 60 s solo si la historia lo pide.
4. Abre bucles y no los cierres pronto. La respuesta va al final; si cierras uno, abre otro.
5. El tema importa más que la edición.
6. Contexto en el primer frame: texto en pantalla, dentro de la zona segura. La mayoría ve sin sonido.
7. El ritmo lo marca la emoción: más cortes cuando sube la tensión, pausa antes del clímax.
8. El sonido es la mitad del vídeo: whooshes, impactos, silencios.
9. Estilo reconocible: una estética por cuenta, al menos dos semanas antes de juzgarla.
10. Cada decisión con un porqué: ¿este plano apoya lo que quiero transmitir?
Extra: hashtags casi irrelevantes; 1–3 relevantes como mucho.`,

  estructura_hpc: `# Estructura HPC: Hook, Progresión, Clímax
- Hook (0–3 s): presenta el tema y deja preguntas abiertas. Rápido, sin pausas, con texto en pantalla.
- Progresión: cumple lo prometido paso a paso, sin trampas.
- Clímax: el momento en que el espectador recibe lo que vino a buscar. Va al final, nunca en el segundo 5.
Error más común: resolver demasiado pronto.

## Tipos de hook
- Romper una creencia: "Delgada a los 45 y como carbohidratos cada día".
- Hueco de curiosidad: "Este café no debería estar bueno…".
- Disrupción: movimiento brusco, sonido fuerte, plano raro.
- Problema reconocible: "Por qué tus Reels dejaron de tener alcance".

## Primer frame
- Texto corto con contexto, en la zona segura (lejos de botones y comentarios).
- Un solo foco visual, plano limpio, buena luz.
- No regales la respuesta: si la imagen ya responde, desenfoca o tapa esa parte.
- Jerarquiza con peso de fuente y color.`,

  ritmo_y_sonido: `# Ritmo, cortes y sonido
## Con música (BPM)
- 60 BPM = 1 beat por segundo; 120 BPM = 2. Un beat dura 60/BPM segundos.
- Corta en múltiplos: 1, 2 o 4 cortes por beat, o 1 cada 2–4 beats para ir lento.
- Empieza lento y acelera cuando sube la tensión.
- CapCut: botón de beat (Ritmo 1 / Ritmo 2) marca puntos de corte; ajusta de oído.
## Con voz
- Corta por palabra o por frase. Con música y voz, combina.
## Velocidad de corte de referencia
- Brainrot / contenido denso: cada 0,6–0,8 s.
- Pantalla verde: el visual cambia cada 4–6 s.
- Video essay: gráfico o mapa nuevo cada 8–10 s.
- Talking head: sin cortes visibles; el texto marca el ritmo.
## Diseño sonoro
Decide primero dónde empieza/para la música, dónde cambias de canción y dónde ecualizas. Después:
- Whooshes: transiciones y velocidad.
- Impactos: tensión en un plano.
- Drops y silencios: pausa antes de explotar.
- Sonido de lo que se ve: mete al espectador dentro.
## Trucos
- Duplica un plano 2–3 veces con más zoom: un clip = tres planos.
- Zoom con keyframes; rampas de velocidad con flujo óptico.
- Corta antes de que un movimiento devuelva la mirada al otro lado.
- Subtítulos siempre.`,

  estilos_de_edicion: `# Estilos de edición 2026 (estilo, ritmo, texto, sonido → cuándo)
- Brainrot stack: corte cada 0,6–0,8 s; texto cinético de 3 colores; capa ASMR → contenido denso.
- Video essay: gráfico cada 8–10 s; una fuente; voz delante → explicar un sistema o una historia.
- Talking head fijo: un plano; párrafos con corte seco → tu cara es la marca.
- UGC review: cámara en mano; reacciones cortas → vender sin parecer anuncio.
- POV: narrativo en segunda persona → historia de 30 s con giro.
- ASMR solo manos: tiempo real; sin texto; sonido directo → el oficio interesa más que la cara.
- Flat-lay estético: objetos que entran lentos → producto o rutina.
- Documental: zooms lentos, un solo etalonaje → transmitir calidad.
- Pantalla verde: visual cada 4–6 s; voz limpia → hablar de algo que no grabaste.
- Cine con el móvil: movimientos lentos, un LUT, grano → sujeto fotogénico.
- Micro-historia (<7 s): una idea, uno a tres planos, loop → repeticiones.
Formatos que más funcionan: retos, humor, reacciones, POV y explicaciones sin cara.`,

  animacion: `# Animación y motion graphics
Tendencia nº 1 en 2026: texto cinético (la mayoría ve sin sonido).
## Principios
1. Easing: nada arranca ni para en seco.
2. Anticipación: pequeño movimiento contrario antes del principal.
3. Rebote (overshoot): se pasa un poco y vuelve.
4. Estirar y encoger, sutil.
5. Escalonado: elementos entran uno tras otro.
6. Arcos: los movimientos naturales son curvos.
7. Exageración con medida.
## Curvas
- Ease out (cubic out): entradas.
- Ease in (cubic in): salidas.
- Ease in-out: cámara y zooms.
- Rebound / back out: logos, stickers, títulos con energía.
- Lineal: solo rotaciones continuas y loops.
## Recetas CapCut
- Logo que entra y cambia a otro: keyframes de posición y rotación (~ -22°), cubic out al entrar, cubic in al salir, clip compuesto + efecto rebound swing.
- Cartoon con sprites: frames de 0,1 s (10 fps), alinear por los ojos, duplicar mucho, clip compuesto, acelerar.
- Parallax: el fondo se mueve y escala más que el primer plano (p. ej. frente 150 %, fondo 250 %), con easing.
- Texto: entrada de 0,5 s por defecto; loops sutiles si hay que leer.`,

  color: `# Color para redes
1. Corrección: exposición, luego balance de blancos.
2. Igualar planos (móvil + cámara).
3. Look: LUT o filtro con intensidad reducida.
4. Piel: si se va a naranja, baja saturación de naranja/rojo con HSL sin enfriar todo.
5. Prueba en el móvil, en vertical.
Errores: saturación y contraste excesivos, mismo teal-naranja sin mirar caras, cambiar de look entre vídeos.
Looks por nicho: comida cálida; fitness oscuro y contrastado; vlog suave y cálido; educación neutro; anuncios naturales.`,

  audio: `# Audio técnico
- Volumen final: -14 LUFS integrados, picos ≤ -1 dBTP (algunas fuentes dan -10 a -12 para TikTok/Instagram; -14 es el punto seguro).
- Orden: equilibra voz, música y efectos; después normaliza.
- Música bajo la voz: ducking, unos 20 dB por debajo como referencia.
- Voz: limpia ruido, ecualiza, comprime un poco.
- Prueba a volumen bajo: si se entiende la voz, la mezcla está bien.
- Formato: AAC, 48 kHz, estéreo, 192–320 kbps.
- Derechos: la música de CapCut no garantiza estar libre fuera de TikTok. Para monetizar, música sin copyright desde el principio. Efectos gratis: Pixabay.`,

  exportacion: `# Exportación
Base para las tres plataformas: MP4, H.264, 1080×1920, 30 fps, 10–12 Mbps, AAC, Rec. 709.
- TikTok: 10–15 Mbps; límite de subida 287 MB; activa "subir en alta calidad".
- Instagram Reels: 10–12 Mbps; no admite Reels 4K, más calidad no se nota.
- YouTube Shorts: hasta 4K; subir en 1440p/4K hace que YouTube devuelva más calidad.
- YouTube largo: 4K a 35–68 Mbps; audio AAC 384 kbps.
Deja libres los laterales y la parte de abajo (zona segura) y revisa en el móvil.`,

  blender: `# Blender para vídeo
Úsalo para texto 3D pegado al metraje, gráficos que siguen a una persona y escenarios añadidos. Para cortar y subtitular, CapCut es más rápido.
- Versión actual: Blender 5.3 (nov. 2026): ripple en el editor de vídeo, pila de efectos en el compositor.
- MCP oficial de Blender Lab (v1.0.x, Blender 5.1+): lo usa el conector de Blender de Claude. Ejecuta el código de la IA sin protecciones: trabaja con copias.
## Flujo: texto 3D sobre metraje real
1. Graba con movimiento suave y textura en la escena.
2. Movie Clip Editor: importa y pon focal y sensor.
3. Sigue 8+ puntos repartidos; Solve Camera Motion (error < 0,3 px).
4. Setup Tracking Scene.
5. Orienta suelo, origen y escala.
6. Texto 3D con material y luz parecidos al vídeo; anima con keyframes y easing.
7. Máscara de lo que pasa por delante (persona).
8. Compositor: sombra, desenfoque y grano para integrar; renderiza.
9. Exporta (PNG con transparencia o vídeo) y monta en CapCut.`,

  ia_video: `# IA generativa de vídeo (dic. 2026)
- Google Veo 3.1: realismo con diálogo y sonido; 8 s por generación.
- Kling 3.0 / 4.0: movimiento humano, personaje consistente, 4K; 15–30 s.
- Seedance 2.5: tomas largas con referencias; gratis desde CapCut/Dreamina; 30 s.
- Runway Gen-4.5 + Aleph: control creativo y edición de metraje existente; 5–10 s.
- HeyGen: avatares y traducción.
Úsalas para B-roll, planos imposibles, referencias y fondos. TikTok etiqueta el contenido generado con IA. Los modelos cambian cada pocos meses.`,
  animacion_estilos: `# Estilos de animación para vídeo corto (dic. 2026)
Tendencias: texturas táctiles e imperfectas, mezcla 2D + 3D, texto cinético, mixed media (real + animado), CGI con estética stop motion, mascotas expresivas y low poly para explicar. El contenido animado sin cara (faceless) con IA sigue creciendo.
| Estilo | Para qué | Dificultad | Horas / 30 s |
|---|---|---|---|
| Motion graphics / texto cinético | Datos, listas, consejos | Baja | 1–3 |
| Parallax con fotos | Historias con imágenes propias | Baja | 1–4 |
| Recortes 2D (cut-out) | Series rápidas con personaje fijo | Baja | 3–8 |
| IA generativa (imagen a vídeo) | Faceless, B-roll imposible | Baja | 1–4 |
| Producto 3D | Anuncios y lanzamientos | Media | 3–10 |
| Mixto real + animado | Destacar en el feed | Media | 3–12 |
| Stop motion digital | Estética artesanal | Media | 5–15 |
| Low poly | Explicar historia o ciencia | Media | 5–15 |
| Cartoon 2D dibujado | Humor, historias | Media | 8–30 |
| Personaje 3D estilizado | Mascotas, series | Alta | 10–40 (3–8 con IA) |
| Anime / cel shading | Fandom, épico | Alta | 10–30 |
Reglas: algo se mueve en el primer fotograma; un cambio visual cada 1–2 s; la voz se graba antes de animar; un estilo que puedas repetir en serie.
Herramientas: viral_animation_plan (plan por estilo y nivel), viral_animation_coach (consejos por etapa), viral_design_brief (ficha de diseño), viral_blender_script (plantillas).`,

  blender_personajes: `# Personajes animados con Blender (Blender 5.x)
Versiones: 5.2 LTS (julio 2026, soporte hasta 2028) y 5.3 (10 nov. 2026: Gaussian splats, denoiser DLSS, ripple y OTIO inicial en el VSE). Desde 5.0 las acciones usan "slots" (la API antigua de Action desapareció: scripts viejos pueden fallar).
## Ruta rápida (principiante, 3–8 h)
1. Diseño: viral_design_brief → hoja de personaje (frente en pose A, fondo liso).
2. Imagen a 3D con auto-rig: Tripo o Meshy (Meshy trae +500 animaciones). Exporta FBX/GLB.
3. Animaciones: biblioteca del propio servicio, Mixamo (gratis con Adobe ID, sin novedades) o Quaternius (CC0).
4. Blender: plantilla personaje_animado (encadena clips en el NLA, encuadra en vertical, luz de estudio).
5. Render EEVEE 1080×1920 → CapCut o editor local.
## Ruta completa (intermedio/avanzado)
1. Modelado con topología para deformar (bucles en ojos, boca y articulaciones). Escala aplicada, origen en los pies.
2. Rigify: metarig humano → ajustar → Generate Rig → Ctrl+P "With Automatic Weights" → corregir Weight Paint (hombros, cadera).
3. Cara: shape keys (bocas por fonema, cejas, parpadeo) + huesos de mandíbula y ojos.
4. Mocap con IA desde un vídeo (Rokoko Vision, DeepMotion, QuickMagic, Mocai; local: FreeMoCap o el add-on BlendCap) → retarget con el plugin de Rokoko o Auto-Rig Pro.
5. Limpieza: Graph Editor con Gaussian Smooth (5.1+), pies fijos con IK, poses clave a mano.
6. Animación propia: bloqueo en "Constante" → breakdowns → Bézier → solapamiento y detalles. Cascadeur ayuda con la física.
## Esqueletos (rigging) en 5 reglas
- Nombres estándar y sufijos .L/.R para poder usar mocap y bibliotecas.
- IK en piernas (pies pegados al suelo), FK en brazos para arcos naturales.
- Pesos automáticos y luego pintar a mano las zonas que se hunden.
- Correctivos (shape keys con drivers) en codos y rodillas.
- Prueba el rig con poses extremas antes de animar.
## En vertical
Planos medios y primeros planos; la cara y la mirada venden. Cámara con movimiento sutil y cortes en lugar de giros largos.`,

  interoperabilidad: `# Llevar la animación a CapCut, DaVinci, Premiere y más
## Desde Blender
- Vídeo normal: FFmpeg H.264, 1080×1920, 30 fps.
- Para superponer (con transparencia): Film → Transparent y secuencia PNG RGBA (lo más seguro) o MOV ProRes 4444. WebM VP9 con alfa sirve para web. Compruébalo siempre poniéndolo sobre un fondo claro y otro oscuro.
- Si tu editor no lee el alfa: fondo verde puro y Croma en el editor.
- Modelos: GLB/glTF (lo más compatible), FBX (esqueletos y animación), USD/USDZ (Apple/AR).
## Al editor
- CapCut: importa el vídeo o PNG; subtítulos SRT en Subtítulos → Importar (escritorio y web; el móvil no importa SRT). No tiene importación de línea de tiempo: los borradores de CapCut se pueden generar con librerías no oficiales (pyCapCut), pero las versiones nuevas cifran el borrador y pueden romperse.
- DaVinci Resolve: importa OTIO, FCPXML, EDL y XML.
- Premiere Pro: importa OTIO (25.6+) y XML (Final Cut 7).
- Final Cut Pro: FCPXML.
- Blender VSE: OTIO inicial desde 5.3.
## Editor local (este MCP)
editor_export genera: SRT, línea de tiempo OTIO, subtítulos animados con fondo transparente (MOV ProRes 4444 y WebM) y un "kit para CapCut" con instrucciones. editor_blender_render renderiza las plantillas de Blender en segundo plano.
## Método de carpetas (editor local 0.3)
editor_setup_project crea "Vídeos para editar" con 1 Material grabado, 2 Referencias, 3 Mi estilo (unas 5 imágenes) y 4 Resultados. editor_style_from_images saca paleta, acento y color de esas imágenes; editor_edit_folder edita todo el material y lo deja en Resultados (con SRT y kit para CapCut si se pide). Acabado: voz a 1,1x sin cambiar el tono y volumen final a -14 LUFS en dos pasadas.
## Skills que complementan (Claude Code)
- Remotion (títulos y animaciones con código): npx skills add remotion-dev/skills. Gratis para particulares y empresas pequeñas.
- HyperFrames de HeyGen (HTML a vídeo, motion graphics) y su skill Embedded Captions (subtítulos detrás de la persona): npx skills add heygen-com/hyperframes. Necesita Node 22+ y FFmpeg. También hay un conector oficial de HyperFrames de HeyGen para Claude.ai.
- video-use de Browser Use (editar conversando): transcribe con ElevenLabs (clave de pago) y necesita Python.
- Conector Higgsfield (https://mcp.higgsfield.ai/mcp): genera vídeo, imagen y voz con IA desde Claude; Shorts Studio crea vídeos de plantilla con tus fotos y tu guion. Necesita suscripción de pago y gasta créditos. Lo generado se monta después con el editor local.
- Hoja de marca: editor_style_sheet guarda un HTML con la paleta, los subtítulos de ejemplo y el ritmo de tu estilo.
En la app de Claude, las skills se añaden en Personalizar → Skills y los conectores en Personalizar → Conectores. editor_check_complements dice qué tienes y cómo añadir lo que falta; instalar-extras.bat los ofrece uno a uno.`,
  curvas_animacion: `# Curvas de animación (easing): por qué tus animaciones parecen baratas
Si todo se mueve a la misma velocidad (lineal), parece de PowerPoint. En la vida real nada arranca ni frena de golpe.
| Curva | Qué hace | Cuándo | GSAP | Remotion | Blender | CapCut |
|---|---|---|---|---|---|---|
| Ease out | Llega rápido y frena | Entradas (texto, iconos) | power2.out | Easing.out(Easing.cubic) | Bézier + Ease Out | Keyframe → Ease out |
| Ease in | Arranca despacio y se va rápido | Salidas | power2.in | Easing.in(...) | Ease In | Ease in |
| Easy ease (in-out) | Lento–rápido–lento | Desplazamientos y cámara | power2.inOut | Easing.inOut(...) | Ease In and Out | Ease in out |
| Golpe (speed ramp) | Lento, rapidísimo en el medio, lento | Transiciones con impacto | expo.inOut | Easing.inOut(Easing.exp) | Expo In-Out | Curva de velocidad "Montaje" |
| Rebote (overshoot) | Se pasa y vuelve | Logos, botones, stickers | back.out(1.7) | spring({damping: 10}) | Back / Elastic | Animación "Rebote" |
Reglas: entradas de 6–10 fotogramas, salidas más cortas (4–6); escalona elementos 2–4 fotogramas (stagger); un movimiento principal a la vez; texto letra a letra o palabra a palabra con la voz.
En el editor local, editor_motion_overlay genera contadores, títulos y barras con estas curvas y fondo transparente para CapCut.`,

  recetas_virales: `# Recetas de vídeos virales hechos con Claude (vistas en TikTok, dic. 2026)
1. **Método de carpetas:** Material grabado / Referencias / Mi estilo (3–5 vídeos o 5 imágenes) / Resultados. Claude saca tu estilo y edita todo (editor_setup_project, editor_style_from_images, editor_edit_folder).
2. **Copiar un vídeo exacto:** vídeo en bruto + vídeo de referencia → "quiero que copies exactamente este estilo" (editor_analyze_reference + editor_plan_edit).
3. **Misma escena en 10 estilos:** pixel art, pizarra, boceto luminoso, PS2, cómic, vector plano, línea minimalista, CGI, LEGO, 3D explicativo; un prompt por estilo (viral_animation_prompt).
4. **Low poly retro con mascota:** three.js en un solo HTML; 300 triángulos, sombreado plano, texturas de 64 px pintadas por código, render 270×480 sin suavizado, vértices a rejilla + tramado, cortar el modelo y etiquetar una parte, pose nueva en cada frase (look ps2_low_poly).
5. **Collage estilo Vox:** fotos recortadas, papel rasgado, semitono, mapas con zoom y paralaje (look collage_vox); con IA de vídeo (Higgsfield/Seedance) o HyperFrames.
6. **Texto detrás de lo que enseñas:** genera fondo, suelo y objeto como capas separadas; texto muy grueso con sombra entre el fondo y el objeto; entra palabra a palabra. Plantilla parallax_imagenes con text + text_behind (o Embedded Captions para vídeo real).
7. **Anuncio de producto 3D (Claude + Blender):** primero blockout en gris (cámaras y movimiento), luego materiales y luz. Planos: macro de la etiqueta con gotas de condensación, producto que cae y gira, fila de variantes, explosión de color, cierre con logo y eslogan sobre fondo de marca. Plantilla producto_giratorio como base.
8. **Claude + CapCut:** Claude genera las animaciones (contadores, gráficos, títulos) con fondo transparente y tú las arrastras a CapCut (editor_motion_overlay, editor_blender_render).
9. **Avatar con IA:** Higgsfield Shorts Studio: plantilla + 5 fotos tuyas + guion → vídeo hablado; móntalo después con subtítulos y música.
10. **Sonido:** cada movimiento importante lleva su efecto (whoosh, pop, impacto). Sin sonido la animación pierde la mitad.`,

  principios_disney: `# Los 12 principios de animación de Disney, aplicados a vídeo corto
Fuente: Frank Thomas y Ollie Johnston, «The Illusion of Life» (1981). Aquí van explicados con palabras propias; detalle por principio, con cómo hacerlo en Blender, código y CapCut, en viral_animation_principles (y revisión de tu animación con review).

| Principio | En una frase | En un vídeo de 9:16 |
|---|---|---|
| Aplastar y estirar | Deformar sin perder volumen da peso | Logos y stickers que rebotan al caer |
| Anticipación | Un pequeño gesto contrario prepara la acción | 2–4 fotogramas de retroceso antes de un golpe |
| Puesta en escena | Una idea clara por plano | Centro despejado, contraste alto, zona segura |
| Directo / pose a pose | Improvisar o fijar poses clave | Personajes pose a pose; humo y fuego en directo |
| Acción continuada y solapada | Las partes llegan a destiempo | Stagger de 2–4 fotogramas entre palabras |
| Acelerar y frenar | Nada se mueve a velocidad constante | Ease out al entrar, ease in al salir |
| Arcos | Trayectorias curvas | Entradas en parábola, cámara que orbita |
| Acción secundaria | Detalles que acompañan | Parpadeo, brillo, subrayado de la palabra clave |
| Timing | Fotogramas = peso y emoción | Entradas de 6–10 fotogramas, impactos de 2–4 |
| Exageración | Más allá de lo real para que se lea | En móvil, +20–30 % en poses y zooms |
| Dibujo sólido | Volumen, luz y sombra coherentes | Sombra de contacto en overlays y texto 3D |
| Atractivo | Diseño que apetece mirar | Mascota o estilo reconocible sin ver tu nombre |

## Lo que ha publicado Disney en 2026
- Pipeline híbrido 2D + CG (corto Lilo & Scratch): 3D mezclado con trazo a mano y fondos de acuarela para que cada proyecto tenga su propio estilo. Aplícalo: Blender + Grease Pencil + texturas pintadas (looks papel_recortado, boceto_luminoso).
- Disney Research presentó un plugin de Blender de «generative keyframing»: el animador pone pocas poses y la IA rellena el movimiento. Todavía es investigación; hoy lo más parecido y abierto es GenMM o las herramientas de generar movimiento para Blender (viral_open_source_repos).
- En movimientos muy rápidos, los fotogramas «smear» (estirados o con copias) venden la velocidad mejor que el motion blur.

## Flujo de trabajo tipo Disney para tus vídeos
1. Guion y animatic: dibuja (aunque sea con palitos) las poses clave de cada frase.
2. Bloqueo: solo poses clave en interpolación constante; revisa timing con la voz.
3. Breakdowns e intermedios: arcos, anticipación y solapes.
4. Pulido: curvas (Graph Editor), acción secundaria, sonido en cada impacto.
5. Revisión en el móvil, sin sonido y a tamaño real: ¿se entiende en 1 s?`,

  dibujo_y_estilo: `# Dibujar y estilizar: de la forma al estilo
Detalle por estilo y fichas de personaje en viral_drawing_style.

## 1. Lenguaje de formas
- **Círculo:** amable, seguro, simpático (mascotas).
- **Cuadrado:** estable, fuerte, fiable (héroes sólidos, marcas serias).
- **Triángulo:** energía, peligro, velocidad (villanos, deporte).
Mezcla: forma dominante + una secundaria que la matice (cuerpo cuadrado y cara redonda = fuerte pero buena persona).

## 2. Línea de acción y silueta
- La primera línea de cada pose es una curva que atraviesa el cuerpo: C o S = vida; recta = rigidez.
- Silueta: rellena el dibujo de negro. Si no se reconoce la pose ni la personalidad, rediseña antes de detallar.
- Grande–mediano–pequeño: una forma grande, varias medianas, pocos detalles pequeños.

## 3. Peso de línea (line weight)
- Más grueso: contorno exterior, lado de sombra, lo que está cerca y donde se solapan formas.
- Más fino: detalles interiores, lo lejano, zonas iluminadas.
- Línea uniforme = línea clara (elegante, europeo). Línea variable = cómic, más volumen y energía.

## 4. Del minimalista al detallista
| | Minimalista | Intermedio | Detallista |
|---|---|---|---|
| Formas | pocas y grandes | grandes + medianas | jerarquía completa |
| Colores | 2–3 planos | 4–6 con sombra plana | paleta amplia por valores |
| Línea | ninguna o fina uniforme | contorno exterior | variable + texturas |
| Mejor para | explicadores, datos | personajes de marca | miniaturas, fantasía |
Regla 70/20/10 para el detallista: 70 % zonas tranquilas, 20 % detalle medio, 10 % detalle máximo en el punto de interés.

## 5. Cómic
Entintado con peso variable, negros sólidos para las sombras (spot blacks), cel shading de 2–3 tonos con bordes duros, tramas de semitono y colores saturados. En vídeo: viñetas que entran con golpe, onomatopeyas, líneas de velocidad.

## 6. Esqueleto (rigging) sin complicarte
- **2D:** cada parte en su capa con el pivote en la articulación; huesos en Grease Pencil (Blender), Rive o After Effects (Duik).
- **3D gratis:** AccuRIG (escritorio, muy preciso), Mixamo (web, humanoides, con animaciones), Cinevva (navegador, también cuadrúpedos), Rigify (dentro de Blender, máximo control), UniRig (IA, cualquier criatura, necesita GPU).
- **De pago:** Auto-Rig Pro (Blender), Cascadeur Indie para exportar con física asistida.
- Comprueba siempre: codos y rodillas a 90° sin hundirse.

## 7. Encontrar tu estilo
1. Reúne 5 referencias que te gusten y apunta qué se repite (formas, grosor, paleta).
2. Elige 1 forma dominante, 1 tipo de línea y 3–5 colores. Escríbelo en tu DESIGN.md (viral_design_md).
3. Haz 10 dibujos rápidos del mismo personaje; quédate con lo que se repite.
4. Mantén el estilo al menos 2 semanas en todas tus piezas antes de cambiarlo.`,

  diseno_web: `# Diseño web con el mismo estilo que tus vídeos
## El flujo
1. **Marca:** viral_design_md crea tu DESIGN.md (colores, tipografía, esquinas, movimiento, voz). Es el formato abierto de Google Labs (alfa, abril de 2026): tokens en YAML + explicación en Markdown.
2. **Referencias:** el conector Mobbin o la colección awesome-design-md (DESIGN.md de webs conocidas) para inspirarte.
3. **Pantallas:** Google Stitch (gratis, cupo mensual) genera pantallas desde texto y aplica tu DESIGN.md; o Figma, o Claude Design.
4. **Código:** Claude Code convierte el diseño en HTML/Tailwind o React; npx @google/design.md export --format css-tailwind DESIGN.md te da el tema.
5. **Publicar:** Framer o Webflow (conectores) o cualquier hosting estático.
6. **Comprobar:** npx @google/design.md lint DESIGN.md revisa estructura y contraste.

## Stitch con Claude
- Endpoint MCP: https://stitch.googleapis.com/mcp con tu API key en la cabecera X-Goog-Api-Key (créala en los ajustes de Stitch). Se configura en Claude Code o Claude Desktop; no pegues la clave en el chat.
- Herramientas: crear proyecto, generar pantalla desde texto, editar, variantes, subir DESIGN.md y aplicar un sistema de diseño.
- Skills: google-labs-code/stitch-skills (design-md, taste-design para evitar el look genérico, exportar a React).

## Una landing que convierte (para tu canal o producto)
- Arriba: titular de máximo 8 palabras con la promesa + vídeo vertical en bucle + un botón.
- Prueba social: números concretos (seguidores, vistas, clientes).
- 3 beneficios con icono, cada uno con un clip corto.
- Repite el botón al final. Un solo color de acento para los botones.
- Rápida: vídeos comprimidos (WebM/MP4 H.264), imágenes WebP, nada de fuentes extra.

## Coherencia web ↔ vídeo
Los mismos tokens: primario = palabra clave de los subtítulos; tipografía display = subtítulos; motion.enter = curvas de tus animaciones (curvas_animacion). Así web, miniaturas y vídeos parecen de la misma marca.`,

  estilo_spider: `# Dos estilos de animación de Spider-Man y cómo usarlos en tus vídeos
Aprende las técnicas, no copies los personajes: usa personajes, logos y textos propios (los personajes, trajes y nombres tienen derechos). Looks listos: comic_3d_multiverso y accion_tv_limpia en viral_animation_prompt y viral_drawing_style.

## A) The Spectacular Spider-Man (serie, 2008–2009)
**Quién:** desarrollada por Greg Weisman y Victor Cook; diseño de personajes de Sean "Cheeks" Galloway.
**La idea:** diseños muy simples a propósito para que la acción fuera rápida y fluida, con aplastar y estirar clásico y peleas inspiradas en el cine de acción de Hong Kong. Los fondos de la ciudad tenían solo los detalles esenciales.
**Lo que puedes copiar (técnica):**
1. Silueta primero: si no se reconoce en negro, el diseño falla.
2. Cada línea cuesta: quita rayas, cuadros y mechones que "bailan" al animar.
3. Formas redondeadas con algún ángulo; cabeza y manos claras.
4. Acción con arcos grandes, anticipación corta, smears de 1 fotograma en los golpes.
5. Color plano + una sombra dura; fondos simplificados.
**En tu vídeo:** intros con un personaje propio que entra saltando, peleas de "producto contra problema", explicadores con acción.

## B) Spider-Verse: la animación de las películas de Miles Morales (2018 y 2023)
**Quién:** Sony Pictures Animation y Sony Pictures Imageworks. Querían que el 3D pareciera un cómic impreso en movimiento.
**Las reglas del estilo:**
1. **A doses:** casi todo a 12 poses por segundo (cada pose dura 2 fotogramas), con momentos a unos o a treses. Cambiar el ritmo también cuenta la historia (más fluido cuando el personaje gana confianza).
2. **Sin desenfoque de movimiento:** la velocidad se vende con smears, copias de la imagen (eco) y líneas de velocidad, durante 1–2 fotogramas como mucho; más distrae.
3. **Sin desenfoque de profundidad:** el fondo se separa desplazando los colores, como una impresión mal registrada.
4. **Sombras de cómic:** puntos de trama (halftone), rayado (hatching) y bandas duras en lugar de degradados.
5. **Líneas de tinta sobre el 3D:** unas para la forma y otras para la actuación (expresión). El estudio llegó a entrenar un modelo con dibujos de los artistas para ayudar a colocarlas.
6. **Lenguaje de cómic:** onomatopeyas, cajas de texto, pantalla partida en viñetas, efectos 2D dibujados a mano en explosiones y golpes.
7. **Un estilo por mundo (2023):** acuarela para un mundo, collage punk, futurista, mezcla de estilos indios… Cada personaje puede "venir" de otro artista.

## Cómo hacerlo tú
**Blender (gratis):**
- Shader: Shader to RGB → Color Ramp en Constante (2–3 bandas). Mezcla un patrón de puntos (Texture Coordinate: Window → Voronoi/Wave o un mapa de puntos) solo en la sombra.
- Contorno: modificador Line Art o Solidify invertido; líneas de expresión a mano con Grease Pencil pegadas al modelo.
- A doses: en el Graph Editor añade el modificador Stepped Interpolation (paso 2) a las curvas, o un keyframe cada 2 fotogramas en interpolación Constante. Deja la cámara también escalonada.
- Sin motion blur (Render → Motion Blur apagado) y sin profundidad de campo.
- Compositor: separa R, G y B y desplaza 2–6 px un canal en el fondo (desregistro); añade una textura de papel suave.
- Smears: un fotograma con el modelo estirado (Simple Deform) o 2–3 copias semitransparentes en el golpe.
- Hay shaders gratis "inspirados en Spider-Verse" para Blender en BlenderNation y 80.lv; revisa su licencia.
**CapCut / editor local:**
- Exporta o graba a 24 fps y aplica "frame hold" o recorta a 12 fps para el efecto a doses (o sube un clip con "Stop motion").
- Desfase RGB (efecto "glitch RGB" muy suave) en el fondo; trama de puntos como overlay en Multiplicar.
- Onomatopeyas con entrada de 2–3 fotogramas y sacudida de cámara.
**Código (HyperFrames/Remotion/three.js):** cuantiza el tiempo (t = Math.floor(frame/2)*2), postproceso de halftone y desplazamiento de canales, texto de cómic con contorno grueso.

## Cuándo usar cada uno en redes
- **Acción TV limpia:** contenido rápido y claro, personajes de marca, series de episodios cortos.
- **Cómic 3D multiverso:** momentos "wow" de 3–8 s, intros, anuncios de producto con energía, gaming y deporte. Úsalo en golpes concretos; un vídeo entero con todos los efectos cansa.`,

  edicion_pro: `# Flujo de edición profesional (de bruto a publicado)
Técnica por técnica en viral_pro_techniques; revisión de tu edición en viral_polish_review.

1. **Ordena el material:** carpetas (bruto, B-roll, música, efectos) y apunta los mejores momentos.
2. **Montaje en bruto (historia):** primero que se entienda. Gancho → desarrollo → remate (estructura_hpc). Corta por emoción antes que por técnica.
3. **Ritmo:** quita silencios cortando entre respiraciones; cambia algo cada 1–3 s (corte, punch-in del 10–15 %, B-roll, texto).
4. **Cortes finos:** corta en la acción, cortes J y L para suavizar, match cuts solo con intención, sujeto centrado en secuencias rápidas, cortes en los beats fuertes.
5. **Sonido:** tono de sala continuo, capas (grave + impacto + detalle), whoosh que acaba en el golpe, música con ducking bajo la voz, fundidos y −14 LUFS.
6. **Color:** corrige (exposición, balance, contraste, igualar planos, piel en su línea) y después el look, suave; paleta por partes según la emoción.
7. **Luz y sombras (en 3D, animación y overlays):** key, relleno y contraluz; proporción 2:1 natural u 8:1 dramática; sombras de contacto y del mismo color, dureza y dirección que las reales.
8. **Efectos e integración:** iguala negros y blancos, light wrap, grano, bordes limpios, mismo desenfoque y motion blur.
9. **Gráficos y subtítulos:** 2–4 palabras, palabra clave en tu color, zona segura, curvas de animación (curvas_animacion).
10. **Acabado:** grano fino, viñeta suave, continuidad de color y volumen.
11. **Exporta y revisa:** 1080×1920 al fps de origen; míralo en el móvil sin sonido y luego con auriculares.

## Lo que aprendemos de los montajes premiados
- **Mad Max: Fury Road (Óscar al montaje 2016):** lo importante siempre en el centro del encuadre para cortar muy rápido sin perder al espectador.
- **Whiplash (Óscar 2015):** cortes que golpean con la música como si fuera una pelea.
- **Todo a la vez en todas partes (Óscar 2023):** cada universo con su gramática de género (música, formato, color y ritmo) para que los saltos no desorienten.
- **Walter Murch (In the Blink of an Eye):** emoción > historia > ritmo > mirada > plano 2D > espacio 3D.`
};

export interface ChecklistItem {
  id: string;
  texto: string;
  peso: number;
}

export const CHECKLIST: ChecklistItem[] = [
  { id: "tema_para_audiencia", texto: "El tema interesa a mi público concreto", peso: 15 },
  { id: "hook_rapido", texto: "El hook llega antes del segundo 1,5 y deja una pregunta abierta", peso: 15 },
  { id: "primer_frame_contexto", texto: "Primer frame con texto de contexto en zona segura y un solo foco", peso: 10 },
  { id: "climax_al_final", texto: "La respuesta o el clímax está al final", peso: 10 },
  { id: "promesa_cumplida", texto: "La progresión cumple lo prometido en el hook", peso: 8 },
  { id: "sin_segundos_muertos", texto: "Sin silencios, muletillas ni repeticiones", peso: 8 },
  { id: "cortes_al_ritmo", texto: "Los cortes siguen el beat o las frases y aceleran con la emoción", peso: 6 },
  { id: "diseno_sonoro", texto: "Hay diseño sonoro (whooshes, impactos, silencios, sonido ambiente)", peso: 6 },
  { id: "subtitulos", texto: "Subtítulos legibles", peso: 6 },
  { id: "duracion_minima", texto: "La duración es la más corta que cuenta la historia", peso: 6 },
  { id: "musica_con_derechos", texto: "Música libre de derechos para esa plataforma", peso: 4 },
  { id: "exportacion_correcta", texto: "Exportado en 9:16, 1080×1920", peso: 3 },
  { id: "hora_audiencia", texto: "Publicado a la hora de más actividad de la audiencia", peso: 2 },
  { id: "constancia", texto: "Mantengo el ritmo de publicación (1 al día es buen punto de partida)", peso: 1 }
];
