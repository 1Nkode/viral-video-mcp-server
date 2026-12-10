/**
 * Lógica de la capa de conocimiento: cálculos deterministas, sin llamadas externas.
 */
import {
  CHECKLIST,
  HOOK_TEMPLATES,
  HOOK_TYPES,
  NICHE_HOOK_FIT,
  PLATFORM_RULES,
  PLAYBOOKS,
  type HookType,
  type Niche,
  type Platform
} from "./knowledge.js";

// ---------------------------------------------------------------- duración

export interface LengthRecommendation {
  plataforma: Platform;
  nicho: Niche;
  rango_recomendado_s: [number, number];
  objetivo_s: number;
  hook_limite_s: number;
  retencion_objetivo: string;
  cuando_alargar: string;
  nota: string;
}

export function recommendLength(platform: Platform, niche: Niche): LengthRecommendation {
  const p = PLATFORM_RULES[platform];
  const n = PLAYBOOKS[niche];
  // El mínimo lo marca el más exigente; el máximo, el nicho sin pasar del límite ampliado de la plataforma.
  const max = Math.min(n.duracion_s[1], p.max_extendido_s);
  const min = Math.min(Math.max(p.por_defecto_s[0], n.duracion_s[0]), max);
  return {
    plataforma: platform,
    nicho: niche,
    rango_recomendado_s: [min, max],
    objetivo_s: Math.round((min + max) / 2),
    hook_limite_s: p.hook_limite_s,
    retencion_objetivo: p.retencion,
    cuando_alargar: p.alargar,
    nota: p.nota
  };
}

// ---------------------------------------------------------------- hooks

export interface GeneratedHook {
  tipo: HookType;
  por_que_funciona: string;
  hook: string;
  texto_en_pantalla: string;
}

function shortenForScreen(hook: string): string {
  const words = hook.replace(/[.…]+$/u, "").split(/\s+/u);
  return words.length <= 7 ? hook : `${words.slice(0, 7).join(" ")}…`;
}

export function generateHooks(topic: string, niche: Niche, count: number, types?: HookType[]): GeneratedHook[] {
  const order = types && types.length > 0 ? types : NICHE_HOOK_FIT[niche];
  const pools = order.map(type => ({ type, templates: [...HOOK_TEMPLATES[type]] }));
  const hooks: GeneratedHook[] = [];
  // Reparto en ronda: el primer hook de cada tipo, luego el segundo, etc.
  for (let round = 0; hooks.length < count; round++) {
    let added = false;
    for (const { type, templates } of pools) {
      if (hooks.length >= count) break;
      const template = templates[round];
      if (!template) continue;
      // Contracciones del español: "de el" → "del", "a el" → "al"
      const hook = template
        .replaceAll("{tema}", topic.trim())
        .replace(/\b([Dd])e el\b/gu, "$1el")
        .replace(/\b([Aa]) el\b/gu, "$1l");
      const capitalised = hook.charAt(0).toUpperCase() + hook.slice(1);
      hooks.push({
        tipo: type,
        por_que_funciona: HOOK_TYPES[type],
        hook: capitalised,
        texto_en_pantalla: shortenForScreen(capitalised)
      });
      added = true;
    }
    if (!added) break;
  }
  return hooks;
}

// ---------------------------------------------------------------- análisis de guion

const GREETINGS = /^(hola|buenas|buenos días|bienvenid[oa]s?|qué tal|hoy (os|te|les) (voy|vengo)|en este v[ií]deo|hey)/iu;
const FILLERS = [
  "eh", "em", "ehm", "o sea", "bueno", "tipo", "básicamente", "literalmente", "digamos", "sabes", "vale", "pues nada", "en plan"
];
const CURIOSITY_SIGNALS = /(\?|¿|\d|nunca|nadie|deja de|error|secreto|no deber[ií]a|por qu[eé]|mal|truco|verdad|mentira|esto|as[ií])/iu;
const PAYOFF_MARKERS = /(el secreto es|la respuesta es|la clave es|lo que hice fue|la soluci[oó]n es|el truco es)/iu;
const LOOP_OPENERS = /(pero|y entonces|lo peor|espera|todav[ií]a no|aún no|al final|lo que no sab[ií]a|y ah[ií]|hasta que)/giu;

export interface ScriptIssue {
  gravedad: "alta" | "media" | "baja";
  problema: string;
  como_arreglarlo: string;
}

export interface ScriptAnalysis {
  puntuacion: number;
  palabras: number;
  duracion_estimada_s: number;
  rango_recomendado_s: [number, number];
  hook: { texto: string; palabras: number; segundos: number; tiene_senal_de_curiosidad: boolean };
  muletillas: Record<string, number>;
  aperturas_de_bucle: number;
  aperturas_recomendadas: number;
  revelacion_temprana: boolean;
  problemas: ScriptIssue[];
  puntos_fuertes: string[];
}

function countOccurrences(text: string, phrase: string): number {
  const re = new RegExp(`(^|[^\\p{L}])${phrase.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?=$|[^\\p{L}])`, "giu");
  return (text.match(re) ?? []).length;
}

export function analyzeScript(script: string, niche: Niche, platform: Platform, wordsPerSecond: number): ScriptAnalysis {
  const clean = script.replace(/\[[^\]]*\]/gu, " ").replace(/\d{1,2}:\d{2}(:\d{2})?(\.\d+)?/gu, " ").replace(/\s+/gu, " ").trim();
  const words = clean.split(" ").filter(Boolean);
  const totalWords = words.length;
  const duration = totalWords / wordsPerSecond;
  const length = recommendLength(platform, niche);

  const sentences = clean.split(/(?<=[.!?…])\s+/u).filter(s => s.trim().length > 0);
  const hookText = sentences[0] ?? "";
  const hookWords = hookText.split(" ").filter(Boolean).length;
  const hookSeconds = hookWords / wordsPerSecond;
  const curiosity = CURIOSITY_SIGNALS.test(hookText);

  const fillers: Record<string, number> = {};
  for (const f of FILLERS) {
    const n = countOccurrences(clean, f);
    if (n > 0) fillers[f] = n;
  }
  const fillerTotal = Object.values(fillers).reduce((a, b) => a + b, 0);

  const loops = (clean.match(LOOP_OPENERS) ?? []).length;
  const recommendedLoops = Math.max(1, Math.floor(duration / 7));

  const payoffMatch = PAYOFF_MARKERS.exec(clean);
  const earlyPayoff = payoffMatch !== null && payoffMatch.index / Math.max(clean.length, 1) < 0.5;

  const issues: ScriptIssue[] = [];
  const strengths: string[] = [];
  let score = 100;

  if (GREETINGS.test(hookText)) {
    score -= 20;
    issues.push({
      gravedad: "alta",
      problema: "El vídeo empieza con un saludo o una presentación.",
      como_arreglarlo: "Empieza directamente por la tensión, el resultado o la pregunta. El saludo, si acaso, al final."
    });
  }
  if (hookSeconds > 3.5) {
    score -= 15;
    issues.push({
      gravedad: "alta",
      problema: `La primera frase dura unos ${hookSeconds.toFixed(1)} s; el hook debe entenderse en ${length.hook_limite_s} s.`,
      como_arreglarlo: "Corta el hook a 6–9 palabras y lleva el resto a la segunda frase."
    });
  } else {
    strengths.push(`Hook corto (~${hookSeconds.toFixed(1)} s).`);
  }
  if (!curiosity) {
    score -= 12;
    issues.push({
      gravedad: "media",
      problema: "El hook no abre ninguna pregunta (no hay número, contradicción, error ni pregunta).",
      como_arreglarlo: "Usa viral_generate_hooks para probar un hook de curiosidad o de romper una creencia."
    });
  } else {
    strengths.push("El hook tiene una señal de curiosidad.");
  }
  if (earlyPayoff) {
    score -= 15;
    issues.push({
      gravedad: "alta",
      problema: "La respuesta o el secreto aparece en la primera mitad del guion.",
      como_arreglarlo: "Mueve la revelación al último 20 % del vídeo y rellena el medio con pasos que la anticipen."
    });
  }
  const [minLen, maxLen] = length.rango_recomendado_s;
  if (duration > maxLen * 1.25) {
    score -= 12;
    issues.push({
      gravedad: "media",
      problema: `Duración estimada ${Math.round(duration)} s; para ${platform} y ${niche} se recomienda ${minLen}–${maxLen} s.`,
      como_arreglarlo: `Recorta unas ${Math.round((duration - maxLen) * wordsPerSecond)} palabras: quita contexto, repeticiones y frases que no empujan hacia el clímax.`
    });
  } else if (duration < minLen * 0.6) {
    score -= 5;
    issues.push({
      gravedad: "baja",
      problema: `Duración estimada ${Math.round(duration)} s, por debajo de lo habitual (${minLen}–${maxLen} s).`,
      como_arreglarlo: "Puede funcionar como micro-historia en loop; si no, añade un paso más de progresión."
    });
  } else {
    strengths.push(`Duración estimada (${Math.round(duration)} s) dentro de lo recomendado.`);
  }
  if (fillerTotal > Math.max(2, totalWords * 0.02)) {
    score -= 8;
    issues.push({
      gravedad: "media",
      problema: `Hay ${fillerTotal} muletillas (${Object.keys(fillers).join(", ")}).`,
      como_arreglarlo: "Quítalas en el guion o córtalas en edición (en CapCut, con la herramienta de transcripción)."
    });
  }
  if (duration > 20 && loops < recommendedLoops) {
    score -= 8;
    issues.push({
      gravedad: "media",
      problema: `Solo ${loops} aperturas de bucle; para ${Math.round(duration)} s conviene al menos ${recommendedLoops} (una cada 5–8 s).`,
      como_arreglarlo: "Añade frases puente como \"pero eso no fue lo peor\", \"y entonces…\" o \"todavía falta lo mejor\"."
    });
  } else if (loops > 0) {
    strengths.push(`${loops} aperturas de bucle mantienen la tensión.`);
  }

  return {
    puntuacion: Math.max(0, Math.min(100, score)),
    palabras: totalWords,
    duracion_estimada_s: Math.round(duration * 10) / 10,
    rango_recomendado_s: length.rango_recomendado_s,
    hook: {
      texto: hookText,
      palabras: hookWords,
      segundos: Math.round(hookSeconds * 10) / 10,
      tiene_senal_de_curiosidad: curiosity
    },
    muletillas: fillers,
    aperturas_de_bucle: loops,
    aperturas_recomendadas: recommendedLoops,
    revelacion_temprana: earlyPayoff,
    problemas: issues,
    puntos_fuertes: strengths
  };
}

// ---------------------------------------------------------------- plan de edición

export type RhythmSource = "musica" | "voz" | "mixto";

export interface EditSegment {
  parte: string;
  inicio_s: number;
  fin_s: number;
  corte_cada_s: number;
  cortes_aprox: number;
  que_mostrar: string;
  sonido: string;
  texto: string;
}

export interface EditPlan {
  duracion_s: number;
  nicho: Niche;
  ritmo: RhythmSource;
  bpm?: number;
  beat_s?: number;
  segmentos: EditSegment[];
  total_cortes_aprox: number;
  notas_del_nicho: string[];
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function buildEditPlan(duration: number, niche: Niche, rhythm: RhythmSource, bpm?: number): EditPlan {
  const playbook = PLAYBOOKS[niche];
  const beat = bpm ? 60 / bpm : undefined;

  // Reparto HPC
  const hookEnd = Math.min(3, Math.max(1.5, duration * 0.1));
  const climaxStart = duration * 0.8;
  const buildEnd = duration * 0.55;
  const pauseStart = Math.max(buildEnd, climaxStart - (beat ? beat * 2 : 0.6));

  // Intervalo de corte por parte: con música en beats; con voz en segundos por frase.
  const interval = (beats: number, voiceSeconds: number) =>
    rhythm !== "voz" && beat ? round1(beat * beats) : voiceSeconds;

  const fast = bpm && bpm >= 110 ? 1 : 0.5; // con BPM alto no hace falta cortar a medio beat
  const raw: Omit<EditSegment, "cortes_aprox">[] = [
    {
      parte: "Hook",
      inicio_s: 0,
      fin_s: hookEnd,
      corte_cada_s: interval(fast, 1.2),
      que_mostrar: playbook.hook,
      sonido: "Impacto o whoosh en el primer frame; sin silencio inicial.",
      texto: "Contexto en 3–7 palabras, en la zona segura."
    },
    {
      parte: "Progresión (arranque)",
      inicio_s: hookEnd,
      fin_s: buildEnd,
      corte_cada_s: interval(2, 3),
      que_mostrar: playbook.estructura[1] ?? "Pasos de la historia",
      sonido: rhythm === "voz" ? "Música baja (≈ -20 dB bajo la voz), sonido de lo que se ve." : "Cortes en el beat; whoosh en cambios de escena.",
      texto: "Subtítulos; palabras clave resaltadas."
    },
    {
      parte: "Progresión (subida de tensión)",
      inicio_s: buildEnd,
      fin_s: pauseStart,
      corte_cada_s: interval(1, 2),
      que_mostrar: "Acelera: más cortes, zooms de énfasis, abre un bucle nuevo.",
      sonido: "Riser o subida de música; impactos en frases clave.",
      texto: "Una frase puente que anticipe el clímax."
    },
    {
      parte: "Pausa antes del clímax",
      inicio_s: pauseStart,
      fin_s: climaxStart,
      corte_cada_s: round1(Math.max(0.3, climaxStart - pauseStart)),
      que_mostrar: "Plano sostenido o congelado.",
      sonido: "Silencio o drop: corta la música.",
      texto: "Mínimo o nada."
    },
    {
      parte: "Clímax",
      inicio_s: climaxStart,
      fin_s: duration - Math.min(1, duration * 0.05),
      corte_cada_s: interval(fast, 1.5),
      que_mostrar: playbook.estructura[playbook.estructura.length - 1] ?? "La resolución",
      sonido: "La música vuelve fuerte; impacto en la revelación.",
      texto: "La respuesta en grande."
    },
    {
      parte: "Cierre / loop",
      inicio_s: duration - Math.min(1, duration * 0.05),
      fin_s: duration,
      corte_cada_s: round1(Math.min(1, duration * 0.05)),
      que_mostrar: "Un plano que enlace con el primero para que el vídeo se repita.",
      sonido: "Que el final del audio empalme con el inicio.",
      texto: "Opcional: llamada a la acción breve."
    }
  ];

  const segments: EditSegment[] = raw
    .filter(s => s.fin_s - s.inicio_s > 0.05)
    .map(s => ({
      ...s,
      inicio_s: round1(s.inicio_s),
      fin_s: round1(s.fin_s),
      cortes_aprox: Math.max(1, Math.round((s.fin_s - s.inicio_s) / s.corte_cada_s))
    }));

  return {
    duracion_s: duration,
    nicho: niche,
    ritmo: rhythm,
    ...(bpm ? { bpm, beat_s: Math.round((60 / bpm) * 1000) / 1000 } : {}),
    segmentos: segments,
    total_cortes_aprox: segments.reduce((a, s) => a + s.cortes_aprox, 0),
    notas_del_nicho: [...playbook.edicion, `Sonido: ${playbook.sonido}`, `Color: ${playbook.color}`]
  };
}

// ---------------------------------------------------------------- checklist

export interface ChecklistResult {
  puntuacion: number;
  cumple: string[];
  falta: { id: string; texto: string; peso: number }[];
  sin_responder: string[];
  siguiente_paso: string;
}

export function scoreChecklist(answers: Record<string, boolean | undefined>): ChecklistResult {
  const total = CHECKLIST.reduce((a, i) => a + i.peso, 0);
  let got = 0;
  const ok: string[] = [];
  const missing: ChecklistResult["falta"] = [];
  const unanswered: string[] = [];
  for (const item of CHECKLIST) {
    const value = answers[item.id];
    if (value === true) {
      got += item.peso;
      ok.push(item.texto);
    } else if (value === false) {
      missing.push(item);
    } else {
      unanswered.push(`${item.id}: ${item.texto}`);
    }
  }
  missing.sort((a, b) => b.peso - a.peso);
  return {
    puntuacion: Math.round((got / total) * 100),
    cumple: ok,
    falta: missing,
    sin_responder: unanswered,
    siguiente_paso: missing[0]
      ? `Arregla primero: ${missing[0].texto}.`
      : unanswered.length > 0
        ? "Responde los puntos pendientes para una puntuación completa."
        : "Listo para publicar."
  };
}
