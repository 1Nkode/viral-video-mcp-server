/**
 * Detección de ritmo (BPM) y de golpes de una pista de música, sin dependencias.
 * Envolvente de "novedad" espectral por bandas → autocorrelación para el tempo → fase con mejor encaje.
 */

export interface BeatInfo {
  bpm: number;
  /** Tiempos (s) de cada golpe detectado. */
  beats: number[];
  /** Confianza 0–1 de que haya un pulso regular. */
  confidence: number;
}

const SR = 22050;
const HOP = 512;
const FRAME = 1024;

/** Envolvente de inicio de notas (onset strength) por diferencia positiva de energía en 6 bandas. */
export function onsetEnvelope(samples: Float32Array, sampleRate = SR): { env: Float32Array; fps: number } {
  const nFrames = Math.max(0, Math.floor((samples.length - FRAME) / HOP));
  const bands = 6;
  const env = new Float32Array(nFrames);
  const prev = new Float64Array(bands);
  // Filtros simples: suavizados de distinto ancho → aproximación de bandas por diferencias.
  for (let f = 0; f < nFrames; f++) {
    const start = f * HOP;
    const energies = new Float64Array(bands);
    // Banda por "suavizado de primer orden" con coeficientes distintos y diferencias (pseudo filtro paso banda).
    let lp = [0, 0, 0, 0, 0, 0, 0];
    const coefs = [0.02, 0.05, 0.12, 0.25, 0.45, 0.7, 1];
    for (let i = 0; i < FRAME; i++) {
      const x = samples[start + i];
      for (let k = 0; k < coefs.length; k++) lp[k] += coefs[k] * (x - lp[k]);
      for (let b = 0; b < bands; b++) {
        const v = lp[b + 1] - lp[b];
        energies[b] += v * v;
      }
    }
    let flux = 0;
    for (let b = 0; b < bands; b++) {
      const e = Math.log1p(1000 * energies[b]);
      const d = e - prev[b];
      if (d > 0) flux += d;
      prev[b] = e;
    }
    env[f] = flux;
    lp = [0, 0, 0, 0, 0, 0, 0];
  }
  // Quitar tendencia local (media móvil) y normalizar.
  const w = 16;
  const out = new Float32Array(nFrames);
  let acc = 0;
  for (let i = 0; i < nFrames; i++) {
    acc += env[i];
    if (i >= w) acc -= env[i - w];
    const mean = acc / Math.min(i + 1, w);
    out[i] = Math.max(0, env[i] - mean);
  }
  let max = 0;
  for (const v of out) if (v > max) max = v;
  if (max > 0) for (let i = 0; i < nFrames; i++) out[i] /= max;
  return { env: out, fps: sampleRate / HOP };
}

export function detectBeats(samples: Float32Array, sampleRate = SR, minBpm = 70, maxBpm = 180): BeatInfo {
  const { env, fps } = onsetEnvelope(samples, sampleRate);
  if (env.length < fps * 4) return { bpm: 0, beats: [], confidence: 0 };
  const minLag = Math.floor((60 / maxBpm) * fps);
  const maxLag = Math.ceil((60 / minBpm) * fps);
  let bestLag = minLag;
  let best = -Infinity;
  let energy = 0;
  for (const v of env) energy += v * v;
  const scores: number[] = [];
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = lag; i < env.length; i++) s += env[i] * env[i - lag];
    // Preferencia suave por tempos alrededor de 120 BPM (como hacen los detectores clásicos).
    const bpm = (60 * fps) / lag;
    const prior = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 120) / 0.9, 2));
    s *= prior;
    scores.push(s);
    if (s > best) {
      best = s;
      bestLag = lag;
    }
  }
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const confidence = energy > 0 ? Math.max(0, Math.min(1, (best - mean) / (best + 1e-9))) : 0;
  // Refinar el periodo con interpolación parabólica.
  const idx = bestLag - minLag;
  let period = bestLag;
  if (idx > 0 && idx < scores.length - 1) {
    const a = scores[idx - 1], b = scores[idx], c = scores[idx + 1];
    const den = a - 2 * b + c;
    if (den !== 0) period = bestLag + (0.5 * (a - c)) / den;
  }
  // Fase: desplazamiento que más energía de onsets recoge.
  let bestPhase = 0;
  let bestPhaseScore = -1;
  for (let ph = 0; ph < period; ph++) {
    let s = 0;
    for (let t = ph; t < env.length; t += period) s += env[Math.round(t)] ?? 0;
    if (s > bestPhaseScore) {
      bestPhaseScore = s;
      bestPhase = ph;
    }
  }
  const beats: number[] = [];
  for (let t = bestPhase; t < env.length; t += period) {
    // Ajuste local al pico más cercano (±3 frames) para seguir pequeñas variaciones.
    const c = Math.round(t);
    let peak = c;
    for (let k = -3; k <= 3; k++) if ((env[c + k] ?? -1) > (env[peak] ?? -1)) peak = c + k;
    beats.push(Math.round(((peak * HOP + FRAME / 2) / sampleRate) * 1000) / 1000);
  }
  return { bpm: Math.round(((60 * fps) / period) * 10) / 10, beats, confidence: Math.round(confidence * 100) / 100 };
}

export const BEAT_SAMPLE_RATE = SR;
