/**
 * Consejo de audiencia: perfiles de público y de clientes que evalúan un vídeo desde perspectivas distintas.
 * El servidor no llama a ningún modelo: define los perfiles y la rúbrica, y el asistente responde como cada uno.
 * Después, viral_council_verdict agrega sus votos en un veredicto.
 */
import type { Niche } from "./knowledge.js";

export const GOALS = ["alcance", "seguidores", "ventas", "cliente"] as const;
export type Goal = (typeof GOALS)[number];

export const GOAL_LABELS: Record<Goal, string> = {
  alcance: "Máximo alcance (vistas)",
  seguidores: "Ganar seguidores fieles",
  ventas: "Vender o conseguir descargas",
  cliente: "Dejar contento a un cliente o marca"
};

export interface Persona {
  id: string;
  nombre: string;
  tipo: "publico" | "cliente" | "algoritmo";
  quien_es: string;
  le_engancha: string[];
  le_hace_irse: string[];
  pregunta_clave: string;
  accion_que_mide: string;
  pesos: Record<Goal, number>;
}

const COMMON_PERSONAS: Persona[] = [
  {
    id: "scroller_impaciente",
    nombre: "Scroller impaciente",
    tipo: "publico",
    quien_es: "18–24 años, hace scroll en piloto automático, sin sonido, en el bus. Decide en 1 segundo.",
    le_engancha: ["Movimiento o imagen rara en el primer frame", "Texto grande que promete algo", "Algo que no entiende y quiere entender"],
    le_hace_irse: ["Saludos o presentaciones", "Plano estático sin texto", "Que parezca un anuncio"],
    pregunta_clave: "¿Paro el scroll en el primer segundo, sin sonido?",
    accion_que_mide: "Verlo entero o repetirlo",
    pesos: { alcance: 3, seguidores: 1, ventas: 1, cliente: 1 }
  },
  {
    id: "fan_del_nicho",
    nombre: "Fan del nicho",
    tipo: "publico",
    quien_es: "Sigue a varios creadores de este tema y sabe bastante. Ha visto este formato cien veces.",
    le_engancha: ["Un dato o truco que no conocía", "Precisión y detalle", "Un enfoque nuevo de algo conocido"],
    le_hace_irse: ["Errores o consejos genéricos", "Lo de siempre sin aportar nada", "Exageraciones"],
    pregunta_clave: "¿Aprendo o veo algo que no he visto ya en otros?",
    accion_que_mide: "Seguir la cuenta",
    pesos: { alcance: 1, seguidores: 3, ventas: 2, cliente: 1 }
  },
  {
    id: "novato_curioso",
    nombre: "Novato curioso",
    tipo: "publico",
    quien_es: "No sabe casi nada del tema; le ha salido el vídeo por casualidad.",
    le_engancha: ["Contexto rápido de qué va", "Resultado visible y fácil de entender", "Lenguaje sencillo"],
    le_hace_irse: ["Jerga sin explicar", "Dar por hecho que sabe cosas", "Ritmo tan rápido que se pierde"],
    pregunta_clave: "¿Entiendo de qué va y por qué me debería importar?",
    accion_que_mide: "Verlo hasta el final",
    pesos: { alcance: 2, seguidores: 1, ventas: 1, cliente: 1 }
  },
  {
    id: "compartidor",
    nombre: "El que lo comparte",
    tipo: "publico",
    quien_es: "Ve vídeos pensando en a quién mandárselos: su pareja, su grupo de amigos, su madre.",
    le_engancha: ["Algo con lo que se identifica alguien que conoce", "Humor o sorpresa", "Algo útil para guardar"],
    le_hace_irse: ["Nada que comentar ni compartir", "Contenido demasiado personal del creador"],
    pregunta_clave: "¿Se lo mando a alguien o lo guardo para luego?",
    accion_que_mide: "Compartir o guardar",
    pesos: { alcance: 3, seguidores: 2, ventas: 1, cliente: 1 }
  },
  {
    id: "esceptico",
    nombre: "Escéptico de los comentarios",
    tipo: "publico",
    quien_es: "Busca el fallo: clickbait, promesa que no se cumple, datos dudosos. Comenta mucho.",
    le_engancha: ["Pruebas reales", "Que el vídeo cumpla exactamente lo que promete el hook"],
    le_hace_irse: ["Hook engañoso", "Resultados sin pruebas", "Venta encubierta"],
    pregunta_clave: "¿El vídeo cumple lo que promete o me han engañado?",
    accion_que_mide: "Comentar a favor en vez de en contra",
    pesos: { alcance: 1, seguidores: 2, ventas: 2, cliente: 2 }
  },
  {
    id: "comprador",
    nombre: "Comprador potencial",
    tipo: "publico",
    quien_es: "Tiene el problema que resuelve el producto o servicio, pero no confía en anuncios.",
    le_engancha: ["Ver el producto resolviendo su problema", "Precio o beneficio claro", "Alguien como él usándolo"],
    le_hace_irse: ["Varios beneficios a la vez", "No saber qué hacer después", "Estética de anuncio de televisión"],
    pregunta_clave: "¿Me convence para comprar, descargar o pedir información?",
    accion_que_mide: "Hacer clic o comprar",
    pesos: { alcance: 0, seguidores: 1, ventas: 3, cliente: 2 }
  },
  {
    id: "cliente_marca",
    nombre: "Cliente / marca que paga",
    tipo: "cliente",
    quien_es: "La marca o el cliente que encargó el vídeo. Mira el brief, la imagen de marca y el resultado.",
    le_engancha: ["Producto visible y bien tratado", "Mensaje clave claro", "Tono acorde a la marca"],
    le_hace_irse: ["Producto escondido o mal iluminado", "Riesgos para la imagen de marca", "Música con derechos dudosos"],
    pregunta_clave: "¿Lo aprobaría sin cambios y volvería a contratar?",
    accion_que_mide: "Aprobar y repetir",
    pesos: { alcance: 0, seguidores: 0, ventas: 2, cliente: 3 }
  },
  {
    id: "algoritmo",
    nombre: "El algoritmo",
    tipo: "algoritmo",
    quien_es: "Frío. Mide retención en el segundo 3, porcentaje que termina el vídeo, repeticiones, guardados y compartidos.",
    le_engancha: ["Duración ajustada", "Bucle al final", "Señales de guardado y compartido"],
    le_hace_irse: ["Más del 45 % se va antes del segundo 3", "Segundos muertos", "Duración larga para el contenido"],
    pregunta_clave: "¿Lo empujo fuera de las primeras 200–500 vistas?",
    accion_que_mide: "Distribución",
    pesos: { alcance: 3, seguidores: 2, ventas: 1, cliente: 1 }
  }
];

const NICHE_PERSONAS: Record<Niche, Persona> = {
  comida: {
    id: "cocinero_con_prisa",
    nombre: "Cocinero con prisa",
    tipo: "publico",
    quien_es: "Cocina entre semana con 20 minutos y lo que tiene en la nevera.",
    le_engancha: ["Receta con pocos ingredientes", "Resultado apetecible en el primer segundo", "Cantidades en pantalla"],
    le_hace_irse: ["Ingredientes raros o caros", "Pasos que no se ven", "Música tapando el sonido de la comida"],
    pregunta_clave: "¿La haría esta semana y la guardo?",
    accion_que_mide: "Guardar la receta",
    pesos: { alcance: 2, seguidores: 2, ventas: 1, cliente: 1 }
  },
  fitness: {
    id: "principiante_gym",
    nombre: "Principiante con vergüenza",
    tipo: "publico",
    quien_es: "Lleva poco en el gimnasio, le da corte preguntar y tiene miedo a hacerlo mal.",
    le_engancha: ["Errores comunes explicados sin juzgar", "Correcciones claras y visibles", "Resultados realistas"],
    le_hace_irse: ["Cuerpos inalcanzables sin explicación", "Tono de superioridad", "Antes/después que parece anuncio"],
    pregunta_clave: "¿Me ayuda a hacerlo mejor mañana?",
    accion_que_mide: "Guardar y seguir",
    pesos: { alcance: 2, seguidores: 3, ventas: 1, cliente: 1 }
  },
  vlog: {
    id: "fan_personal",
    nombre: "Fan que quiere conocerte",
    tipo: "publico",
    quien_es: "Le interesa la persona más que el tema; vuelve por la personalidad del creador.",
    le_engancha: ["Momentos reales y cercanos", "Un giro o algo inesperado del día", "Coherencia visual"],
    le_hace_irse: ["Rutinas perfectas que no se creen", "Momentos largos sin nada"],
    pregunta_clave: "¿Me siento más cerca de esta persona?",
    accion_que_mide: "Seguir y comentar",
    pesos: { alcance: 1, seguidores: 3, ventas: 1, cliente: 1 }
  },
  historias: {
    id: "adicto_storytime",
    nombre: "Adicto al storytime",
    tipo: "publico",
    quien_es: "Ve historias enteras y espera la parte 2. Odia que le cuenten el final antes.",
    le_engancha: ["Empezar en el momento de tensión", "Bucles que se abren cada pocos segundos", "Giro final"],
    le_hace_irse: ["Contexto largo al principio", "Revelar el final pronto", "Historia sin conflicto"],
    pregunta_clave: "¿Necesito saber cómo acaba?",
    accion_que_mide: "Ver hasta el final y pedir parte 2",
    pesos: { alcance: 3, seguidores: 2, ventas: 0, cliente: 1 }
  },
  educacion: {
    id: "estudiante_examen",
    nombre: "Estudiante la noche antes",
    tipo: "publico",
    quien_es: "Tiene examen mañana; quiere entender una cosa concreta rápido y recordarla.",
    le_engancha: ["Una idea clara por vídeo", "Ejemplo concreto", "Resumen en una línea"],
    le_hace_irse: ["Rodeos", "Varias ideas mezcladas", "Música alta en la explicación"],
    pregunta_clave: "¿Lo entiendo y lo recuerdo mañana?",
    accion_que_mide: "Guardar y compartir con compañeros",
    pesos: { alcance: 2, seguidores: 2, ventas: 1, cliente: 1 }
  },
  anuncios_app: {
    id: "harto_de_anuncios",
    nombre: "Usuario harto de anuncios",
    tipo: "publico",
    quien_es: "Salta cualquier cosa que huela a anuncio; solo para si parece contenido de un creador real.",
    le_engancha: ["Persona real con un problema real", "La app resolviéndolo en pantalla", "Tono natural"],
    le_hace_irse: ["Logo en el primer segundo", "Locución de anuncio", "Promesas exageradas"],
    pregunta_clave: "¿Parece un creador o un anuncio?",
    accion_que_mide: "No saltarlo y hacer clic",
    pesos: { alcance: 1, seguidores: 0, ventas: 3, cliente: 2 }
  }
};

export function getPersonas(niche: Niche, includeClient: boolean): Persona[] {
  const list = [...COMMON_PERSONAS.slice(0, 6), NICHE_PERSONAS[niche], COMMON_PERSONAS[7]];
  if (includeClient) list.splice(list.length - 1, 0, COMMON_PERSONAS[6]);
  return list;
}

export function allPersonaIds(niche: Niche): string[] {
  return getPersonas(niche, true).map(p => p.id);
}

export const RUBRIC = {
  para_scroll: "1–10: ¿se para en el primer 1,5 s? (sin sonido)",
  se_queda: "1–10: ¿lo ve hasta el final?",
  accion: "1–10: ¿hace la acción que mide este perfil (guardar, compartir, seguir, comprar, aprobar…)?",
  confianza: "1–10: ¿se cree lo que ve? (sin sensación de engaño ni de anuncio)"
} as const;

// ---------------------------------------------------------------- veredicto

export interface PersonaVote {
  persona_id: string;
  para_scroll: number;
  se_queda: number;
  accion: number;
  confianza: number;
  objecion?: string;
  mejora?: string;
}

export interface CouncilVerdict {
  objetivo: Goal;
  potencial: number;
  veredicto: "publicar" | "ajustar" | "rehacer";
  explicacion: string;
  medias: { para_scroll: number; se_queda: number; accion: number; confianza: number };
  punto_mas_debil: string;
  consenso: "alto" | "medio" | "bajo";
  por_perfil: { persona_id: string; nombre: string; nota: number; peso: number }[];
  perfil_mas_critico: string;
  objeciones: { persona: string; objecion: string; peso: number }[];
  mejoras_prioritarias: { persona: string; mejora: string; peso: number }[];
  perfiles_desconocidos: string[];
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function councilVerdict(niche: Niche, goal: Goal, votes: PersonaVote[]): CouncilVerdict {
  const byId = new Map(getPersonas(niche, true).map(p => [p.id, p]));
  const unknown = votes.filter(v => !byId.has(v.persona_id)).map(v => v.persona_id);
  const valid = votes.filter(v => byId.has(v.persona_id));

  // El peso del perfil depende del objetivo; un perfil con peso 0 no cuenta para la nota (pero sí sus objeciones).
  const weighted = valid.map(v => {
    const p = byId.get(v.persona_id)!;
    // Para scroll y quedarse pesan más: sin ellos no hay acción.
    const nota = (v.para_scroll * 0.3 + v.se_queda * 0.3 + v.accion * 0.25 + v.confianza * 0.15) * 10;
    return { v, p, nota, peso: p.pesos[goal] };
  });
  const totalWeight = weighted.reduce((a, w) => a + w.peso, 0);
  const potential = totalWeight > 0 ? weighted.reduce((a, w) => a + w.nota * w.peso, 0) / totalWeight : 0;

  const avg = (k: keyof typeof RUBRIC) => round1(valid.reduce((a, v) => a + v[k], 0) / Math.max(valid.length, 1));
  const means = { para_scroll: avg("para_scroll"), se_queda: avg("se_queda"), accion: avg("accion"), confianza: avg("confianza") };
  const weakestKey = (Object.keys(means) as (keyof typeof means)[]).reduce((a, b) => (means[a] <= means[b] ? a : b));
  const weakestLabel: Record<keyof typeof means, string> = {
    para_scroll: "El hook: no para el scroll. Revisa el primer frame y el primer 1,5 s.",
    se_queda: "La retención: la gente se va a mitad. Revisa ritmo, bucles y cuándo revelas el clímax.",
    accion: "La acción: lo ven pero no guardan, comparten ni compran. Dales un motivo claro al final.",
    confianza: "La confianza: huele a clickbait o a anuncio. Cumple la promesa y enseña pruebas."
  };

  const notas = weighted.map(w => w.nota);
  const mean = notas.reduce((a, b) => a + b, 0) / Math.max(notas.length, 1);
  const sd = Math.sqrt(notas.reduce((a, n) => a + (n - mean) ** 2, 0) / Math.max(notas.length, 1));
  const consensus: CouncilVerdict["consenso"] = sd < 10 ? "alto" : sd < 20 ? "medio" : "bajo";

  const relevant = weighted.filter(w => w.peso > 0);
  const critic = (relevant.length ? relevant : weighted).reduce((a, b) => (a.nota <= b.nota ? a : b), weighted[0]);

  const score = Math.round(potential);
  const verdict: CouncilVerdict["veredicto"] = score >= 75 ? "publicar" : score >= 55 ? "ajustar" : "rehacer";
  const explanation =
    verdict === "publicar"
      ? "El consejo lo ve listo. Aplica las mejoras pequeñas si son rápidas y publica."
      : verdict === "ajustar"
        ? "Tiene potencial, pero hay un punto débil claro. Arréglalo antes de publicar."
        : "Tal como está no va a salir de las primeras vistas. Replantea el hook o el enfoque.";

  // Objeciones y mejoras: primero las de los perfiles que más pesan para el objetivo y peor nota.
  const order = [...weighted].sort((a, b) => b.peso - a.peso || a.nota - b.nota);

  return {
    objetivo: goal,
    potencial: score,
    veredicto: verdict,
    explicacion: explanation,
    medias: means,
    punto_mas_debil: weakestLabel[weakestKey],
    consenso: consensus,
    por_perfil: weighted.map(w => ({ persona_id: w.v.persona_id, nombre: w.p.nombre, nota: Math.round(w.nota), peso: w.peso })),
    perfil_mas_critico: critic ? `${critic.p.nombre} (${Math.round(critic.nota)}/100)` : "",
    objeciones: order.filter(w => w.v.objecion?.trim()).map(w => ({ persona: w.p.nombre, objecion: w.v.objecion!.trim(), peso: w.peso })),
    mejoras_prioritarias: order.filter(w => w.v.mejora?.trim()).map(w => ({ persona: w.p.nombre, mejora: w.v.mejora!.trim(), peso: w.peso })),
    perfiles_desconocidos: unknown
  };
}
