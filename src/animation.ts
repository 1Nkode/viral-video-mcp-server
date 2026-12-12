/**
 * Conocimiento de animación para vídeo corto (dic. 2026): estilos, flujo por etapas con consejos por nivel,
 * herramientas (Blender, captura de movimiento con IA, imagen a 3D) y cómo pasar el trabajo a CapCut y otros editores.
 */
import type { Niche, Platform } from "./knowledge.js";

export const LEVELS = ["principiante", "intermedio", "avanzado"] as const;
export type Level = (typeof LEVELS)[number];

export const ANIMATION_STYLES = [
  "motion_graphics",
  "cartoon_2d",
  "recortes_2d",
  "personaje_3d",
  "low_poly",
  "producto_3d",
  "parallax_fotos",
  "mixto_real_animado",
  "stop_motion_cgi",
  "anime",
  "ia_generativa"
] as const;
export type AnimationStyle = (typeof ANIMATION_STYLES)[number];

export interface StyleInfo {
  nombre: string;
  que_es: string;
  funciona_para: string;
  nichos: Niche[];
  dificultad: Level;
  horas_30s: string;
  herramientas: Record<Level, string>;
  claves: string[];
  errores: string[];
  plantilla_blender?: BlenderTemplate;
}

export const BLENDER_TEMPLATES = ["escena_vertical", "texto_cinetico", "producto_giratorio", "parallax_imagenes", "logo_rebote", "personaje_animado", "lienzo_2d"] as const;
export type BlenderTemplate = (typeof BLENDER_TEMPLATES)[number];

export const STYLE_INFO: Record<AnimationStyle, StyleInfo> = {
  motion_graphics: {
    nombre: "Motion graphics y texto cinético",
    que_es: "Texto, formas, iconos y datos que se mueven al ritmo de la voz o la música.",
    funciona_para: "Explicar ideas rápido sin salir en cámara: datos, listas, consejos, frases que impactan.",
    nichos: ["educacion", "anuncios_app", "historias"],
    dificultad: "principiante",
    horas_30s: "1–3 h",
    herramientas: {
      principiante: "CapCut (keyframes + animaciones de texto) o el editor local con subtítulos animados",
      intermedio: "Blender (plantilla texto_cinetico) + CapCut para montar",
      avanzado: "After Effects o Blender con Geometry Nodes; Rive/Lottie para animaciones reutilizables"
    },
    claves: [
      "Una idea por pantalla; cada palabra clave entra con la voz (±2 fotogramas).",
      "Entradas de 6–10 fotogramas con ease out; salidas más rápidas con ease in.",
      "Máximo 2 tipografías y 3 colores; la palabra clave en color de acento.",
      "Mueve algo cada 1–2 s aunque sea sutil (escala 100→104 %, deriva lenta)."
    ],
    errores: ["Animar todo a la vez", "Movimiento lineal sin easing", "Texto fuera de la zona segura"],
    plantilla_blender: "texto_cinetico"
  },
  cartoon_2d: {
    nombre: "Cartoon 2D dibujado",
    que_es: "Personajes y fondos dibujados fotograma a fotograma o con poses clave.",
    funciona_para: "Historias, humor, memes animados y mascotas con personalidad.",
    nichos: ["historias", "educacion"],
    dificultad: "intermedio",
    horas_30s: "8–30 h",
    herramientas: {
      principiante: "FlipaClip o Procreate Dreams en tableta; animar \"a dos\" (12 fps) ahorra la mitad",
      intermedio: "Blender Grease Pencil (plantilla lienzo_2d) con capas de línea y relleno",
      avanzado: "Toon Boom Harmony o Grease Pencil con rigs 2D y bibliotecas de bocas"
    },
    claves: [
      "Dibuja primero las poses extremas, luego las intermedias (pose to pose).",
      "Anima a 12 fps (\"a dos\") y reserva 24 fps para acciones rápidas.",
      "Silueta clara: la pose se entiende aunque la rellenes de negro.",
      "Reutiliza ciclos (caminar, parpadeo, respiración) y bocas por fonema."
    ],
    errores: ["Dibujar todo directo sin poses clave", "Líneas que \"hierven\" sin querer", "Personajes rígidos sin anticipación"],
    plantilla_blender: "lienzo_2d"
  },
  recortes_2d: {
    nombre: "Recortes 2D (cut-out)",
    que_es: "Personajes por piezas (cabeza, brazos, piernas) que se mueven con pivotes, como marionetas de papel.",
    funciona_para: "Series rápidas de producir con un personaje fijo: explicadores, storytime, marcas.",
    nichos: ["historias", "educacion", "anuncios_app"],
    dificultad: "principiante",
    horas_30s: "3–8 h",
    herramientas: {
      principiante: "CapCut: cada pieza es un PNG con fondo transparente y se anima con keyframes de rotación",
      intermedio: "Blender: planos de imagen con huesos (un hueso por pieza) o Grease Pencil",
      avanzado: "Moho o Toon Boom con rigs, smart bones y lip sync automático"
    },
    claves: [
      "Corta las piezas con solape en las articulaciones para que no se abran huecos.",
      "Pon el pivote en la articulación real (hombro, codo, cuello).",
      "Añade una ligera sacudida o \"boil\" de textura para que no parezca rígido.",
      "Ten 6–8 bocas (A, E, I, O, U, M/B/P, F/V, reposo) para hablar."
    ],
    errores: ["Pivotes en el centro de la pieza", "Movimientos todos a la vez", "Sin cambio de expresión"],
    plantilla_blender: "parallax_imagenes"
  },
  personaje_3d: {
    nombre: "Personaje 3D estilizado (tipo Pixar)",
    que_es: "Personaje 3D con esqueleto (rig) animado por poses, captura de movimiento o animaciones de biblioteca.",
    funciona_para: "Mascotas de marca, personajes recurrentes, humor y reacciones con mucha expresión.",
    nichos: ["historias", "anuncios_app", "educacion"],
    dificultad: "avanzado",
    horas_30s: "10–40 h (3–8 h con imagen a 3D + auto-rig + mocap)",
    herramientas: {
      principiante: "Personaje de imagen a 3D (Tripo/Meshy) con auto-rig y animaciones de su biblioteca, montado en CapCut",
      intermedio: "Blender: personaje con Rigify o auto-rig, animaciones de Mixamo/Quaternius y captura con IA (Rokoko Vision, DeepMotion)",
      avanzado: "Blender con rig propio (Rigify/CloudRig), animación a mano + limpieza de mocap, Cascadeur para física"
    },
    claves: [
      "Expresión facial y mirada venden más que el cuerpo: anima ojos y cejas primero.",
      "Cámara cerca (plano medio o primer plano) en vertical: el cuerpo entero se ve pequeño.",
      "Bloquea poses clave a 'Constante', revisa timing, luego pasa a curvas Bézier.",
      "Mocap con IA: graba de cuerpo entero, buena luz, ropa ajustada y fondo liso; limpia los pies después."
    ],
    errores: ["Pies que patinan", "Movimiento \"flotante\" por curvas demasiado suaves", "Personaje mirando al vacío", "Render de cuerpo entero en 9:16"],
    plantilla_blender: "personaje_animado"
  },
  low_poly: {
    nombre: "Low poly 3D",
    que_es: "3D simple de pocas caras y colores planos.",
    funciona_para: "Explicar historia, ciencia o procesos con escenarios sin abrumar; rinde rápido.",
    nichos: ["educacion", "historias"],
    dificultad: "intermedio",
    horas_30s: "5–15 h",
    herramientas: {
      principiante: "Modelos CC0 (Quaternius, Kenney, Poly Pizza) colocados en Blender",
      intermedio: "Blender con EEVEE y materiales de color plano; animación por objetos",
      avanzado: "Geometry Nodes para escenarios procedurales y multitudes"
    },
    claves: ["Paleta de 4–6 colores", "Luz suave y sombras de contacto", "Cámara que se mueve siempre un poco"],
    errores: ["Mezclar estilos de modelos de distintas fuentes", "Iluminación plana sin contraste"],
    plantilla_blender: "escena_vertical"
  },
  producto_3d: {
    nombre: "Producto 3D",
    que_es: "El producto (o app en un móvil) girando, abriéndose o reaccionando, con luz de estudio.",
    funciona_para: "Anuncios, lanzamientos y tiendas: enseña el producto mejor que una foto.",
    nichos: ["anuncios_app", "comida"],
    dificultad: "intermedio",
    horas_30s: "3–10 h",
    herramientas: {
      principiante: "Modelo de imagen a 3D (Tripo/Meshy) + plantilla producto_giratorio",
      intermedio: "Blender: modelado sencillo, materiales PBR y luz de estudio (3 puntos o HDRI)",
      avanzado: "Simulaciones (líquidos, tela), Cycles y composición"
    },
    claves: ["Gancho: el producto entra con impacto en el primer segundo", "Giros con ease in-out, nunca lineales", "Detalles en primer plano (macro) cada 1–2 s"],
    errores: ["Fondo vacío y gris", "Giro lento de 360° sin cortes", "Texturas estiradas del modelo generado"],
    plantilla_blender: "producto_giratorio"
  },
  parallax_fotos: {
    nombre: "Parallax 2.5D con fotos o ilustraciones",
    que_es: "Imágenes separadas en capas (fondo, medio, primer plano) con cámara que se mueve para dar profundidad.",
    funciona_para: "Historias con fotos, recuerdos, documentales cortos, contar algo con imágenes que ya tienes.",
    nichos: ["historias", "vlog", "educacion"],
    dificultad: "principiante",
    horas_30s: "1–4 h",
    herramientas: {
      principiante: "Editor local (imágenes → vídeo al ritmo) o CapCut con zoom y desplazamiento",
      intermedio: "Blender: plantilla parallax_imagenes con capas recortadas (PNG transparente)",
      avanzado: "Mapa de profundidad (depth) para desplazar la imagen + partículas y luz volumétrica"
    },
    claves: ["Separa el sujeto del fondo (quita fondo) para tener 2–3 capas", "El primer plano se mueve más que el fondo", "Movimiento lento y continuo + cortes al ritmo"],
    errores: ["Capas sin rellenar detrás del sujeto", "Zoom excesivo que pixela la foto"],
    plantilla_blender: "parallax_imagenes"
  },
  mixto_real_animado: {
    nombre: "Mixto: vídeo real + animación",
    que_es: "Grabación real con personajes, texto 3D o gráficos animados integrados en la escena.",
    funciona_para: "Destacar entre vídeos normales: el elemento animado es el gancho.",
    nichos: ["vlog", "comida", "fitness", "anuncios_app"],
    dificultad: "intermedio",
    horas_30s: "3–12 h",
    herramientas: {
      principiante: "CapCut: stickers animados y PNG/vídeos con transparencia encima del clip, con seguimiento de movimiento",
      intermedio: "Blender: seguimiento de cámara (Movie Clip Editor) y texto 3D pegado al metraje",
      avanzado: "Blender + composición (sombras, desenfoque, grano) para integración realista"
    },
    claves: ["Iguala luz y color del elemento animado con el vídeo", "Añade sombra de contacto", "Graba con movimiento suave y textura para poder seguir la cámara"],
    errores: ["Elemento flotando sin sombra", "Colores que no casan", "Cámara movida y borrosa que no se puede seguir"],
    plantilla_blender: "texto_cinetico"
  },
  stop_motion_cgi: {
    nombre: "Stop motion digital",
    que_es: "3D o 2D animado \"a saltos\" (a 8–12 fps) con texturas de plastilina, papel o fieltro.",
    funciona_para: "Estética artesanal que destaca en el feed; recetas, productos y marcas cercanas.",
    nichos: ["comida", "anuncios_app", "historias"],
    dificultad: "intermedio",
    horas_30s: "5–15 h",
    herramientas: {
      principiante: "Stop motion real con el móvil (Stop Motion Studio) a 10–12 fps",
      intermedio: "Blender: animar en 3D y aplicar 'Stepped Interpolation' (modificador Stepped en Graph Editor) a 2–3 fotogramas",
      avanzado: "Texturas con huellas, imperfecciones procedurales y desplazamiento que cambia cada paso"
    },
    claves: ["Mantener 8–12 poses por segundo", "Texturas imperfectas (huellas, fibras)", "Sonido de foley exagerado"],
    errores: ["Movimiento demasiado suave (pierde el estilo)", "Materiales brillantes de plástico"],
    plantilla_blender: "escena_vertical"
  },
  anime: {
    nombre: "Anime / cel shading",
    que_es: "3D o 2D con sombras de corte duro, contornos y efectos de velocidad.",
    funciona_para: "Fandom, gaming, edits épicos, historias dramáticas.",
    nichos: ["historias"],
    dificultad: "avanzado",
    horas_30s: "10–30 h",
    herramientas: {
      principiante: "Ilustraciones con parallax y efectos de velocidad en CapCut",
      intermedio: "Blender: shader toon (Shader to RGB + Color Ramp constante) y contorno con Line Art",
      avanzado: "Grease Pencil sobre 3D, animación a 'dos' y efectos dibujados (impactos, chispas)"
    },
    claves: ["Animar a 12 fps las acciones", "Poses muy marcadas y planos cortos", "Líneas de velocidad y flashes en impactos"],
    errores: ["Sombras suaves que delatan el 3D", "Movimiento interpolado a 30 fps"],
    plantilla_blender: "escena_vertical"
  },
  ia_generativa: {
    nombre: "Animación con IA generativa",
    que_es: "Imagen a vídeo (Kling, Veo, Seedance, Runway) a partir de ilustraciones o fotos, montado y sonorizado a mano.",
    funciona_para: "Historias sin cara (faceless), B-roll imposible, pruebas rápidas de estilo.",
    nichos: ["historias", "educacion", "anuncios_app"],
    dificultad: "principiante",
    horas_30s: "1–4 h",
    herramientas: {
      principiante: "Genera la imagen, pásala a vídeo (5–10 s por plano) y monta en CapCut; o el conector Higgsfield desde Claude (plantillas de Shorts Studio con tus fotos)",
      intermedio: "Hoja de personaje fija + mismas referencias en cada plano para mantener consistencia",
      avanzado: "Combinar con Blender: layout 3D para planos exactos y la IA para el acabado"
    },
    claves: ["Personaje consistente: misma hoja de referencia y descripción en cada plano", "Planos cortos (2–4 s) y cortes al ritmo", "Voz y sonido hechos con cuidado: es lo que lo hace parecer intencionado"],
    errores: ["Manos y caras deformes sin revisar", "Todo el vídeo con el mismo movimiento de cámara", "No etiquetar contenido de IA"],
    plantilla_blender: "parallax_imagenes"
  }
};

export const DEFAULT_STYLE_BY_NICHE: Record<Niche, AnimationStyle> = {
  comida: "stop_motion_cgi",
  fitness: "mixto_real_animado",
  vlog: "mixto_real_animado",
  historias: "parallax_fotos",
  educacion: "motion_graphics",
  anuncios_app: "producto_3d"
};

export const STAGES = [
  "idea",
  "guion",
  "storyboard",
  "diseno",
  "modelado",
  "rigging",
  "animacion_bloqueo",
  "animacion_pulido",
  "camara_luz",
  "render",
  "montaje",
  "publicacion"
] as const;
export type Stage = (typeof STAGES)[number];

export interface StageInfo {
  nombre: string;
  objetivo: string;
  pasos: Record<Level, string[]>;
  comprobar: string[];
}

export const STAGE_INFO: Record<Stage, StageInfo> = {
  idea: {
    nombre: "Idea",
    objetivo: "Una sola idea que se entienda sin sonido y con un gancho visual en el primer segundo.",
    pasos: {
      principiante: ["Escribe la idea en una frase: \"[personaje] quiere [algo] pero [obstáculo]\" o \"cómo [resultado] en [tiempo]\".", "Busca 3 vídeos animados de tu nicho con muchas visitas y anota qué pasa en el segundo 0–2."],
      intermedio: ["Define el giro final antes que el principio.", "Elige un estilo que puedas repetir en una serie (mismo personaje o formato)."],
      avanzado: ["Diseña la serie: formato fijo + variable (episodio, dato, reto).", "Calcula el coste por episodio y simplifica hasta poder publicar 2–3 por semana."]
    },
    comprobar: ["¿Se entiende en silencio?", "¿Hay algo que se mueva o sorprenda en el segundo 0–1,5?", "¿Puedo hacer 10 más igual?"]
  },
  guion: {
    nombre: "Guion",
    objetivo: "Texto o acciones cronometradas: gancho, progresión, clímax al final.",
    pasos: {
      principiante: ["Escribe 60–90 palabras para 30 s.", "Graba la voz (o voz con IA) ANTES de animar: la animación se ajusta a la voz, no al revés."],
      intermedio: ["Marca en el guion dónde va cada cambio visual (cada 1–2 s).", "Pon los momentos de impacto donde la música tenga golpes."],
      avanzado: ["Escribe también el diseño de sonido (whoosh, impactos, silencios).", "Prueba dos ganchos distintos y elige con el consejo de audiencia."]
    },
    comprobar: ["Duración de la voz ≈ duración objetivo", "La respuesta está al final", "Cada frase cabe en un plano"]
  },
  storyboard: {
    nombre: "Storyboard y animatic",
    objetivo: "Ver el vídeo entero en bruto antes de animar nada caro.",
    pasos: {
      principiante: ["Dibuja (aunque sean monigotes) una viñeta por plano en formato vertical.", "Ponlas en CapCut con la voz: eso es tu animatic."],
      intermedio: ["Animatic en Blender con Grease Pencil sobre escenarios 3D en bruto.", "Fija encuadres y duración de cada plano."],
      avanzado: ["Previs 3D con cámaras definitivas y bloqueo de personajes en poses clave.", "Revisa ritmo con el animatic a velocidad real en el móvil."]
    },
    comprobar: ["Ningún plano dura más de 3 s sin cambio", "Los puntos de interés están en la zona segura (centro)", "El animatic ya funciona: si aburre ahora, aburrirá animado"]
  },
  diseno: {
    nombre: "Diseño (personaje y estilo)",
    objetivo: "Un personaje y un estilo reconocibles y fáciles de repetir.",
    pasos: {
      principiante: ["Usa viral_design_brief con tus preferencias para tener paleta, formas y prompts.", "Genera o dibuja una hoja de personaje: frente, perfil, espalda y 3 expresiones."],
      intermedio: ["Lenguaje de formas: círculos = amable, cuadrados = fuerte, triángulos = peligroso o dinámico.", "Silueta reconocible en negro; 1 color de acento propio."],
      avanzado: ["Guía de estilo: grosor de línea, sombras, paleta por emoción.", "Prepara variaciones (ropa, accesorios) para episodios sin rehacer el rig."]
    },
    comprobar: ["Se reconoce en miniatura", "Funciona en blanco y negro", "Tienes las vistas necesarias para pasarlo a 3D"]
  },
  modelado: {
    nombre: "Modelado u obtención del 3D",
    objetivo: "Tener los modelos listos para animar sin modelar desde cero si no hace falta.",
    pasos: {
      principiante: ["Imagen a 3D: Tripo o Meshy (frente en pose A o T, fondo liso, luz neutra).", "Modelos gratis CC0: Quaternius, Kenney, Poly Haven (objetos y HDRI)."],
      intermedio: ["Limpia el modelo generado: aplica escala, centra el origen, reduce polígonos (Decimate) y revisa normales.", "Retopología si vas a deformarlo mucho (caras, articulaciones)."],
      avanzado: ["Modela con topología para animación: bucles alrededor de ojos, boca y articulaciones.", "Texturas propias (PBR) o estilizadas pintadas a mano."]
    },
    comprobar: ["Escala real (1 unidad = 1 m) aplicada (Ctrl+A)", "Origen en los pies o la base", "Menos de 50–100 mil caras para animar fluido"]
  },
  rigging: {
    nombre: "Rigging (esqueleto)",
    objetivo: "Un esqueleto que deforme bien y sea cómodo de animar.",
    pasos: {
      principiante: ["Auto-rig: Mixamo (gratis con cuenta de Adobe, en mantenimiento), el auto-rig de Tripo/Meshy o AccuRIG.", "Prueba con una animación de biblioteca antes de seguir."],
      intermedio: ["Blender Rigify: añade el metarig humano, ajústalo al cuerpo y pulsa Generate Rig; emparenta con pesos automáticos (Ctrl+P → With Automatic Weights).", "Corrige pesos con Weight Paint en hombros, cadera y cuello."],
      avanzado: ["Rig propio o CloudRig con IK/FK, controles de cara (shape keys + huesos) y selectores.", "Drivers para correctivos (codo, rodilla) y biblioteca de poses."]
    },
    comprobar: ["Dobla codos y rodillas a 90° sin que se hundan", "Mueve la cadera: los pies se quedan en el suelo (IK)", "Nombres de huesos estándar si vas a usar mocap o bibliotecas (izquierda/derecha .L/.R)"]
  },
  animacion_bloqueo: {
    nombre: "Animación: bloqueo",
    objetivo: "Las poses clave y el timing correctos antes de suavizar nada.",
    pasos: {
      principiante: ["Usa animaciones de biblioteca (Mixamo, Quaternius) y combínalas con el NLA o en CapCut.", "O captura tu movimiento con el móvil: Rokoko Vision, DeepMotion, QuickMagic o FreeMoCap."],
      intermedio: ["Interpolación en 'Constante' para ver solo las poses (bloqueo).", "Poses: extremos → cambios de dirección → anticipaciones. Timing con la voz."],
      avanzado: ["Bloqueo con 'breakdowns' que definen arcos.", "Actúa la escena tú mismo y grábate como referencia."]
    },
    comprobar: ["La historia se entiende solo con las poses", "Cada acción tiene anticipación", "Las poses tienen línea de acción clara"]
  },
  animacion_pulido: {
    nombre: "Animación: pulido",
    objetivo: "Movimiento fluido con peso: arcos, solapamiento y detalles.",
    pasos: {
      principiante: ["Cambia a Bézier y revisa que nada \"flote\": acorta transiciones lentas.", "Añade parpadeos y respiración."],
      intermedio: ["Graph Editor: arcos limpios, ease in/out en los extremos; el modificador Gaussian Smooth (Blender 5.1+) limpia mocap sin destruirlo.", "Solapamiento: pelo, ropa y cola llegan 2–4 fotogramas después."],
      avanzado: ["Lip sync con bocas por fonema; mirada que se mueve antes que la cabeza.", "Física asistida (Cascadeur) o simulación de tela y pelo."]
    },
    comprobar: ["Los pies no patinan", "No hay paradas muertas (todo personaje vivo se mueve un poco)", "Se ve bien a velocidad real en el móvil"]
  },
  camara_luz: {
    nombre: "Cámara, luz y materiales",
    objetivo: "Encuadre vertical que dirige la mirada y luz que da forma.",
    pasos: {
      principiante: ["Cámara 1080×1920, sujeto en el centro, planos medios o cortos.", "Luz de 3 puntos o un HDRI de Poly Haven."],
      intermedio: ["Movimiento de cámara sutil y constante (dolly in lento) y cortes en vez de giros largos.", "Contraluz (rim) para separar el personaje del fondo."],
      avanzado: ["Profundidad de campo y composición por planos.", "Luz motivada por la historia; color por emoción."]
    },
    comprobar: ["Nada importante en el 15 % inferior ni en la franja derecha (botones de la app)", "Personaje separado del fondo", "Se lee en pantalla pequeña"]
  },
  render: {
    nombre: "Render",
    objetivo: "Imagen final rápida y sin errores.",
    pasos: {
      principiante: ["EEVEE, 1080×1920, 30 fps; salida PNG (secuencia) para no perder nada si se corta.", "Prueba con 10 fotogramas antes del render completo."],
      intermedio: ["Si va encima de otro vídeo: fondo transparente (Film → Transparent) y PNG RGBA o MOV ProRes 4444.", "Color management: AgX (por defecto) y look según el estilo."],
      avanzado: ["Cycles con denoiser (OptiX, o DLSS Ray Reconstruction en Blender 5.3 con NVIDIA) para planos hero.", "Capas de render y passes para corregir en composición."]
    },
    comprobar: ["Sin parpadeos ni ruido", "Duración y fps correctos", "Alfa correcto si es superposición (pruébalo sobre fondo claro y oscuro)"]
  },
  montaje: {
    nombre: "Montaje",
    objetivo: "Ritmo, sonido y subtítulos en tu editor.",
    pasos: {
      principiante: ["Importa el render en CapCut, añade voz, música, efectos de sonido y subtítulos.", "O usa el editor local: cortes al ritmo y subtítulos automáticos."],
      intermedio: ["Corta al ritmo: el editor local exporta SRT y subtítulos transparentes para CapCut.", "Diseño de sonido: whoosh en transiciones, impacto en golpes, silencio antes del giro."],
      avanzado: ["Exporta la línea de tiempo en OTIO para terminar en DaVinci Resolve o Premiere.", "Corrección de color final y masterizado de audio a -14 LUFS."]
    },
    comprobar: ["Gancho en 0–1,5 s", "Audio limpio y equilibrado", "Subtítulos legibles en la zona segura"]
  },
  publicacion: {
    nombre: "Publicación y aprendizaje",
    objetivo: "Publicar bien y aprender de los números.",
    pasos: {
      principiante: ["Exporta 1080×1920, H.264, 30 fps.", "Registra el vídeo con viral_log_video y sus estadísticas a las 24 h y 7 días."],
      intermedio: ["Marca el estilo de animación en las notas para comparar qué estilo funciona mejor.", "Prueba el mismo guion con dos estilos (A/B)."],
      avanzado: ["Usa viral_my_insights para decidir qué serie seguir produciendo.", "Reaprovecha personajes y escenarios para bajar el coste por episodio."]
    },
    comprobar: ["Etiqueta de contenido generado con IA si corresponde", "Música con derechos", "Portada clara"]
  }
};

/** Problemas típicos y sus soluciones (búsqueda por palabras clave). */
export const TROUBLESHOOTING: { claves: string[]; problema: string; solucion: string[] }[] = [
  { claves: ["flota", "flotante", "lento", "sin peso", "blando"], problema: "Movimiento flotante o sin peso", solucion: ["Acorta las transiciones: menos fotogramas entre poses.", "Más tiempo en las poses y menos en los movimientos (ease in/out marcado).", "Añade anticipación y un pequeño rebote al aterrizar."] },
  { claves: ["robot", "rígido", "rigido", "mecánico", "mecanico"], problema: "Movimiento robótico", solucion: ["Desfasa las partes: no empiezan ni acaban a la vez (solapamiento).", "Usa arcos, no líneas rectas.", "Añade asimetría en las poses."] },
  { claves: ["patina", "pies", "deslizan", "resbala"], problema: "Los pies patinan", solucion: ["Usa IK en las piernas y fija los pies (pin) mientras apoyan.", "En mocap: limpia el contacto con el suelo y bloquea la posición durante el apoyo.", "Ajusta la velocidad del ciclo de caminar a la distancia recorrida."] },
  { claves: ["deforma", "hunde", "pesos", "rompe", "codo", "rodilla"], problema: "El rig deforma mal", solucion: ["Corrige pesos en Weight Paint (hombros, cadera).", "Añade bucles de malla en las articulaciones.", "Usa shape keys correctivas con drivers en codos y rodillas."] },
  { claves: ["mocap", "tiembla", "jitter", "vibra", "ruido de movimiento"], problema: "Mocap que tiembla", solucion: ["Graba con buena luz, cuerpo entero y fondo liso.", "Filtra las curvas: Graph Editor → modificador Gaussian Smooth (5.1+) o Smooth Keys.", "Reduce claves (Decimate) y repasa poses clave a mano."] },
  { claves: ["render lento", "tarda", "lento render", "horas"], problema: "Render lento", solucion: ["EEVEE en vez de Cycles para redes.", "Baja muestras y usa denoiser.", "Renderiza en PNG por partes y prueba primero 10 fotogramas."] },
  { claves: ["ruido", "granos", "puntos", "fireflies"], problema: "Imagen con ruido", solucion: ["Activa el denoiser (OpenImageDenoise u OptiX).", "Aumenta muestras solo en el plano que lo necesita.", "Evita luces muy pequeñas e intensas."] },
  { claves: ["parpadeo", "flicker", "parpadea"], problema: "Parpadeo entre fotogramas", solucion: ["Fija la semilla de ruido o usa más muestras.", "En EEVEE, revisa sombras y reflejos de pantalla.", "No cambies exposición por fotograma."] },
  { claves: ["transparente", "fondo negro", "alfa", "alpha"], problema: "La transparencia no llega al editor", solucion: ["Blender: Render → Film → Transparent y salida PNG RGBA o FFmpeg con ProRes 4444 (RGBA).", "Comprueba el archivo poniéndolo sobre fondos claros y oscuros.", "Si el editor no lee alfa en vídeo, usa secuencia PNG o un fondo verde y croma."] },
  { claves: ["pixel", "pixelado", "borroso", "calidad"], problema: "Se ve pixelado al subirlo", solucion: ["Renderiza a 1080×1920 nativo (no escales después).", "Exporta a 10–15 Mbps.", "Evita zoom de más del 120 % sobre fotos."] },
  { claves: ["misma velocidad", "lineal", "constante", "aburrid", "sin ritmo", "plano", "easing", "curva"], problema: "Todo se mueve igual (movimiento lineal)", solucion: ["Ease out en las entradas (llega rápido y frena), ease in en las salidas (arranca despacio y se va rápido).", "Easy ease (in-out) para desplazamientos y cámara.", "Golpe: rápido en el medio y lento al principio y al final (curva en campana en el editor de velocidad), o rebote back.out para que se pase y vuelva.", "En Blender: Graph Editor → Bézier con easing; en GSAP: power2.out, back.out(1.7); en Remotion: Easing.out(Easing.cubic) o spring(); en CapCut: curvas de velocidad y keyframes con 'Ease'."] },
  { claves: ["cara", "expresión", "expresion", "ojos", "muerto"], problema: "Personaje sin vida", solucion: ["Anima ojos y cejas primero; parpadeos cada 2–4 s.", "La mirada se mueve antes que la cabeza.", "Exagera expresiones 20–30 % más de lo que parece natural."] }
];

export interface Tool {
  nombre: string;
  para: string;
  precio: string;
  exporta: string;
  nivel: Level;
}

export const TOOLS: Record<string, Tool[]> = {
  imagen_a_3d: [
    { nombre: "Tripo", para: "Imagen o texto a 3D con auto-rig (bípedo/cuadrúpedo) y topología limpia", precio: "Gratis limitado; pago para descargar/uso comercial", exporta: "GLB, FBX, OBJ, USDZ", nivel: "principiante" },
    { nombre: "Meshy", para: "Imagen a 3D, texturizado, auto-rig y +500 animaciones", precio: "Gratis limitado; Pro para descargar", exporta: "GLB, FBX, OBJ, USDZ, STL", nivel: "principiante" },
    { nombre: "Hyper3D Rodin", para: "Mayor detalle para objetos protagonistas", precio: "Pago", exporta: "GLB, FBX, OBJ", nivel: "intermedio" },
    { nombre: "Hunyuan3D / TRELLIS.2", para: "Modelos abiertos que puedes ejecutar tú (necesita GPU)", precio: "Gratis (open source)", exporta: "GLB", nivel: "avanzado" }
  ],
  rigging: [
    { nombre: "Rigify (Blender)", para: "Rig humano completo con IK/FK incluido en Blender", precio: "Gratis", exporta: "Blender", nivel: "intermedio" },
    { nombre: "Mixamo", para: "Auto-rig y ~2.500 animaciones (en mantenimiento, sin novedades)", precio: "Gratis con Adobe ID", exporta: "FBX", nivel: "principiante" },
    { nombre: "Reallusion AccuRIG", para: "Auto-rig con muchas animaciones", precio: "Gratis", exporta: "FBX", nivel: "principiante" },
    { nombre: "Auto-Rig Pro", para: "Rig y retarget avanzado en Blender", precio: "Pago", exporta: "Blender, FBX", nivel: "avanzado" },
    { nombre: "Cinevva Auto Rigger", para: "Auto-rig en el navegador para bípedos y cuadrúpedos", precio: "Gratis", exporta: "GLB", nivel: "principiante" },
    { nombre: "UniRig (VAST/Tripo)", para: "Esqueleto automático por IA para cualquier criatura; necesita GPU de 8 GB+", precio: "Gratis (MIT)", exporta: "GLB, FBX", nivel: "avanzado" }
  ],
  animaciones: [
    { nombre: "Quaternius Universal Animation Library", para: "Animaciones CC0 reutilizables", precio: "Gratis (CC0)", exporta: "FBX/GLB", nivel: "principiante" },
    { nombre: "Cascadeur", para: "Animación con física asistida y autopose", precio: "Gratis no comercial; Indie para exportar FBX", exporta: "FBX", nivel: "intermedio" },
    { nombre: "Rokoko plugin (Blender)", para: "Retarget de animaciones a tu rig", precio: "Gratis", exporta: "Blender", nivel: "intermedio" }
  ],
  captura_movimiento: [
    { nombre: "Rokoko Vision", para: "Mocap desde vídeo o webcam", precio: "Gratis limitado", exporta: "FBX, BVH", nivel: "principiante" },
    { nombre: "DeepMotion Animate 3D", para: "Cuerpo completo con limpieza y retarget", precio: "Gratis limitado + pago", exporta: "FBX, BVH, GLB", nivel: "principiante" },
    { nombre: "QuickMagic / Mocai", para: "Mocap desde un solo vídeo, incluidas manos", precio: "Gratis limitado + pago", exporta: "FBX, BVH", nivel: "intermedio" },
    { nombre: "FreeMoCap", para: "Mocap gratis y local con varias cámaras", precio: "Gratis", exporta: "BVH, Blender", nivel: "avanzado" },
    { nombre: "BlendCap (add-on)", para: "Cuerpo, manos y cara desde un vídeo, local dentro de Blender", precio: "Pago", exporta: "Blender", nivel: "intermedio" }
  ],
  generacion_ia: [
    { nombre: "invideo (conector MCP)", para: "Editor profesional en la nube desde Claude: línea de tiempo, color, audio, generar imágenes y vídeo", precio: "Cuenta de invideo (planes de pago para más uso)", exporta: "MP4", nivel: "principiante" },
    { nombre: "Higgsfield (conector MCP)", para: "Vídeo, imagen y voz con IA desde Claude (30+ modelos: Veo, Sora, Kling, Seedance…); Shorts Studio con plantillas a partir de tus fotos y tu guion", precio: "Suscripción de pago; cada generación gasta créditos", exporta: "MP4, PNG, audio", nivel: "principiante" }
  ],
  motion_graphics_codigo: [
    { nombre: "GSAP", para: "La librería de animación web: easing (back.out, power2), texto letra a letra, timelines; la usan HyperFrames y muchos HTML", precio: "Gratis", exporta: "HTML (a MP4 con HyperFrames)", nivel: "intermedio" },
    { nombre: "Remotion", para: "Vídeo con React: interpolate, spring, Easing; skills oficiales para Claude", precio: "Gratis para particulares y empresas pequeñas", exporta: "MP4, WebM, ProRes con alfa", nivel: "intermedio" },
    { nombre: "HyperFrames (HeyGen)", para: "HTML + GSAP a MP4 determinista, 450+ bloques (títulos, mapas, captions); también conector oficial", precio: "Gratis (Apache-2.0)", exporta: "MP4", nivel: "intermedio" },
    { nombre: "three.js (un solo HTML)", para: "3D en el navegador: low poly, PS1, explicadores con mascota; Claude lo escribe en un archivo", precio: "Gratis", exporta: "WebM grabado del canvas", nivel: "intermedio" },
    { nombre: "OpenMontage", para: "Sistema de producción con agentes: 12 pipelines, desde guion hasta montaje; parte de un vídeo de referencia", precio: "Gratis (AGPL-3.0); algunos proveedores de pago", exporta: "MP4", nivel: "avanzado" }
  ],
  editores: [
    { nombre: "CapCut", para: "Montaje rápido, keyframes, subtítulos; importa SRT en escritorio y web (no en móvil)", precio: "Gratis + Pro", exporta: "MP4", nivel: "principiante" },
    { nombre: "DaVinci Resolve", para: "Montaje, color y audio profesional; importa OTIO, FCPXML y EDL", precio: "Gratis + Studio", exporta: "MP4, MOV", nivel: "intermedio" },
    { nombre: "Premiere Pro", para: "Montaje profesional; importa OTIO (25.6+) y XML", precio: "Pago", exporta: "MP4, MOV", nivel: "intermedio" },
    { nombre: "Blender VSE", para: "Montar dentro de Blender; 5.3 añade ripple y OTIO inicial", precio: "Gratis", exporta: "MP4, OTIO", nivel: "intermedio" }
  ]
};

/** Duración objetivo por plataforma para planes de animación. */
export const ANIM_PLATFORM_TARGET: Record<Platform, number> = { tiktok: 25, reels: 20, shorts: 30 };
