/**
 * Aprendizaje a partir de las estadísticas del propio usuario.
 * Las vistas no se comparan en bruto: cada vídeo se mide contra la mediana del usuario en esa plataforma
 * (índice 1,0 = un vídeo normal para esa cuenta), así una cuenta pequeña y una grande se leen igual.
 */
import type { VideoWithStats } from "./store.js";

const median = (xs: number[]) => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const r2 = (n: number) => Math.round(n * 100) / 100;

export interface Scored {
  video: VideoWithStats;
  index: number; // vistas / mediana de la plataforma
  engagement?: number; // (likes + comentarios + compartidos + guardados) / vistas
}

/** Vídeos con vistas medidas, con su índice frente a la mediana de su plataforma. */
export function scoreVideos(videos: VideoWithStats[]): Scored[] {
  const measured = videos.filter(v => (v.latest?.views ?? 0) > 0);
  const medians = new Map<string, number>();
  for (const p of new Set(measured.map(v => v.platform))) {
    medians.set(p, median(measured.filter(v => v.platform === p).map(v => v.latest!.views!)));
  }
  return measured.map(v => {
    const s = v.latest!;
    const views = s.views!;
    const interactions = (s.likes ?? 0) + (s.comments ?? 0) + (s.shares ?? 0) + (s.saves ?? 0);
    const hasInteractions = [s.likes, s.comments, s.shares, s.saves].some(x => x !== undefined);
    return {
      video: v,
      index: views / Math.max(medians.get(v.platform) ?? views, 1),
      ...(hasInteractions ? { engagement: interactions / views } : {})
    };
  });
}

export function durationBucket(d?: number) {
  if (d === undefined) return undefined;
  return d < 15 ? "<15 s" : d < 30 ? "15–30 s" : d < 60 ? "30–60 s" : d < 180 ? "1–3 min" : ">3 min";
}
export function hourBucket(h?: number) {
  if (h === undefined) return undefined;
  return h < 7 ? "madrugada (0–6 h)" : h < 13 ? "mañana (7–12 h)" : h < 19 ? "tarde (13–18 h)" : "noche (19–23 h)";
}
const WEEKDAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

export const DIMENSIONS = {
  hook_type: { label: "Tipo de hook", get: (v: VideoWithStats) => v.hook_type },
  duracion: { label: "Duración", get: (v: VideoWithStats) => durationBucket(v.duration_s) },
  franja_horaria: { label: "Franja horaria", get: (v: VideoWithStats) => hourBucket(v.hour) },
  dia: { label: "Día de la semana", get: (v: VideoWithStats) => (v.weekday !== undefined ? WEEKDAYS[v.weekday] : undefined) },
  plataforma: { label: "Plataforma", get: (v: VideoWithStats) => v.platform },
  nicho: { label: "Nicho", get: (v: VideoWithStats) => v.niche },
  original_o_resubida: { label: "Original o resubida", get: (v: VideoWithStats) => (v.repost_of ? "resubida" : "original") }
} as const;
export type Dimension = keyof typeof DIMENSIONS;

export interface GroupStat {
  grupo: string;
  videos: number;
  indice_mediano: number;
  engagement_mediano?: number;
  finalizacion_mediana?: number;
  fiable: boolean;
}

export interface DimensionInsight {
  dimension: Dimension;
  nombre: string;
  grupos: GroupStat[];
  conclusion: string;
}

export const MIN_GROUP = 3;

export function insightsByDimension(scored: Scored[], dimension: Dimension): DimensionInsight {
  const dim = DIMENSIONS[dimension];
  const groups = new Map<string, Scored[]>();
  for (const s of scored) {
    const key = dim.get(s.video);
    if (key === undefined || key === "") continue;
    groups.set(String(key), [...(groups.get(String(key)) ?? []), s]);
  }
  const stats: GroupStat[] = [...groups.entries()]
    .map(([grupo, list]) => {
      const eng = list.map(s => s.engagement).filter((x): x is number => x !== undefined);
      const comp = list.map(s => s.video.latest?.completion_pct).filter((x): x is number => x !== undefined);
      return {
        grupo,
        videos: list.length,
        indice_mediano: r2(median(list.map(s => s.index))),
        ...(eng.length ? { engagement_mediano: r2(median(eng) * 100) } : {}),
        ...(comp.length ? { finalizacion_mediana: r2(median(comp)) } : {}),
        fiable: list.length >= MIN_GROUP
      };
    })
    .sort((a, b) => b.indice_mediano - a.indice_mediano);

  const reliable = stats.filter(g => g.fiable);
  let conclusion: string;
  if (stats.length < 2) {
    conclusion = "Todavía no hay variedad suficiente para comparar.";
  } else if (reliable.length < 2) {
    conclusion = `Pocos datos: hace falta al menos ${MIN_GROUP} vídeos en dos grupos distintos para sacar conclusiones.`;
  } else {
    const best = reliable[0];
    const worst = reliable[reliable.length - 1];
    const ratio = worst.indice_mediano > 0 ? best.indice_mediano / worst.indice_mediano : Infinity;
    conclusion =
      ratio >= 1.3
        ? `"${best.grupo}" rinde ${ratio === Infinity ? "mucho" : `${r2(ratio)}×`} más que "${worst.grupo}" en tus vídeos.`
        : `No hay una diferencia clara (menos del 30 %) entre grupos: esta variable no parece decidir tus resultados.`;
  }
  return { dimension, nombre: dim.label, grupos: stats, conclusion };
}

// ---------------------------------------------------------------- experimentos A/B y resubidas

export interface VariantResult {
  variante: string;
  video_id: string;
  titulo: string;
  vistas: number;
  indice: number;
  engagement?: number;
  finalizacion?: number;
  hook?: string;
}

export function compareExperiment(scored: Scored[], experiment: string) {
  const rows: VariantResult[] = scored
    .filter(s => s.video.experiment === experiment)
    .map(s => ({
      variante: s.video.variant ?? s.video.id,
      video_id: s.video.id,
      titulo: s.video.title,
      vistas: s.video.latest!.views!,
      indice: r2(s.index),
      ...(s.engagement !== undefined ? { engagement: r2(s.engagement * 100) } : {}),
      ...(s.video.latest?.completion_pct !== undefined ? { finalizacion: s.video.latest.completion_pct } : {}),
      ...(s.video.hook_text ? { hook: s.video.hook_text } : {})
    }))
    .sort((a, b) => b.vistas - a.vistas);
  if (rows.length < 2) return { experimento: experiment, variantes: rows, ganador: undefined, mejora_pct: undefined, nota: "Hacen falta al menos 2 variantes con vistas medidas." };
  const [win, second] = rows;
  const lift = second.vistas > 0 ? Math.round(((win.vistas - second.vistas) / second.vistas) * 100) : undefined;
  return {
    experimento: experiment,
    variantes: rows,
    ganador: win.variante,
    mejora_pct: lift,
    nota:
      lift !== undefined && lift < 20
        ? "Diferencia pequeña (<20 %): puede ser azar. Repite la prueba antes de sacar conclusiones."
        : "Diferencia clara. Usa lo que cambió en la variante ganadora en tus próximos vídeos."
  };
}

export function repostAnalysis(scored: Scored[], all: VideoWithStats[]) {
  const byId = new Map(scored.map(s => [s.video.id, s]));
  const pairs = scored
    .filter(s => s.video.repost_of)
    .map(s => {
      const orig = byId.get(s.video.repost_of!);
      if (!orig) return undefined;
      const changed = [
        s.video.hook_text !== orig.video.hook_text ? "hook" : undefined,
        s.video.platform !== orig.video.platform ? "plataforma" : undefined,
        s.video.hour !== orig.video.hour ? "hora" : undefined
      ].filter(Boolean) as string[];
      return {
        resubida: s.video.title,
        original: orig.video.title,
        ratio: r2(s.video.latest!.views! / Math.max(orig.video.latest!.views!, 1)),
        cambios: changed
      };
    })
    .filter(<T>(x: T | undefined): x is T => x !== undefined);
  const unlinked = all.filter(v => v.repost_of && !byId.has(v.repost_of)).length;
  const same = pairs.filter(p => p.cambios.length === 0).map(p => p.ratio);
  const changed = pairs.filter(p => p.cambios.length > 0).map(p => p.ratio);
  return {
    pares: pairs,
    resubidas_identicas_ratio_mediano: same.length ? r2(median(same)) : undefined,
    resubidas_con_cambios_ratio_mediano: changed.length ? r2(median(changed)) : undefined,
    sin_original_medido: unlinked
  };
}

// ---------------------------------------------------------------- calibración del consejo

function ranks(xs: number[]) {
  const order = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const r = new Array<number>(xs.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) r[order[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}

export function councilCalibration(scored: Scored[]) {
  const pairs = scored.filter(s => s.video.council_score !== undefined);
  if (pairs.length < 5) {
    return { videos: pairs.length, correlacion: undefined, lectura: "Hacen falta al menos 5 vídeos con nota del consejo y vistas medidas para calibrarlo." };
  }
  const a = ranks(pairs.map(p => p.video.council_score!));
  const b = ranks(pairs.map(p => p.index));
  const n = a.length;
  const ma = a.reduce((x, y) => x + y, 0) / n;
  const mb = b.reduce((x, y) => x + y, 0) / n;
  const cov = a.reduce((acc, x, i) => acc + (x - ma) * (b[i] - mb), 0);
  const sa = Math.sqrt(a.reduce((acc, x) => acc + (x - ma) ** 2, 0));
  const sb = Math.sqrt(b.reduce((acc, x) => acc + (x - mb) ** 2, 0));
  const rho = sa && sb ? cov / (sa * sb) : 0;
  const lectura =
    rho >= 0.5
      ? "El consejo acierta bastante con tu audiencia: fíate de su veredicto."
      : rho >= 0.2
        ? "El consejo acierta a medias. Úsalo para detectar fallos, no para predecir vistas."
        : "El consejo no está prediciendo tus resultados. Revisa qué objetivo usas y qué perfiles pesan más; prueba otro objetivo.";
  const misses = pairs
    .map((p, i) => ({ titulo: p.video.title, nota_consejo: p.video.council_score!, indice: r2(p.index), desvio: a[i] - b[i] }))
    .sort((x, y) => Math.abs(y.desvio) - Math.abs(x.desvio))
    .slice(0, 3)
    .map(({ desvio, ...rest }) => ({ ...rest, error: desvio > 0 ? "lo sobrevaloró" : "lo infravaloró" }));
  return { videos: n, correlacion: r2(rho), lectura, mayores_fallos: misses };
}
