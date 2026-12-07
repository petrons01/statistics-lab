/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Why √n: the spread of the sample mean under four kinds of data
 *
 * For X_1, …, X_n with common variance σ² and covariances c_ij,
 *
 *   Var(S_n) = Σ_i Var(X_i) + Σ_{i≠j} Cov(X_i, X_j).
 *
 * When the X_i are uncorrelated (for instance independent) the second
 * sum vanishes: Var(S_n) = nσ², so sd(S_n) = σ√n and sd(X̄_n) = σ/√n.
 * The four models below change exactly that assumption:
 *
 *   iid          X_i = ε_i                                 Var(X̄) = 1/n
 *   ar1          X_i = φ X_{i−1} + √(1 − φ²) ε_i (stationary)
 *                Var(X̄) = [n + 2 Σ_{k=1}^{n−1} (n − k) φ^k] / n²
 *                ≈ (1 + φ)/(1 − φ) · 1/n   still a 1/√n rate
 *   equicorr     X_i = √ρ W + √(1 − ρ) ε_i (one shared W)
 *                Var(X̄) = ρ + (1 − ρ)/n → ρ   no convergence at all
 *   cauchy       X_i standard Cauchy: no mean, no variance;
 *                X̄_n is again standard Cauchy for every n
 *
 * with ε_i, W independent N(0, 1). In the three Gaussian models X̄_n is
 * exactly normal, so its interquartile range is 2·0.6745·sd(X̄_n); the
 * standard Cauchy has IQR = 2. The IQR is used throughout because it
 * exists for all four models (the Cauchy has no standard deviation).
 */

import { createRandom } from '../hmw4/random.js';
import { normalFrom } from './sequences.js';

export const Q75 = 0.6744897501960817;   // Φ⁻¹(0.75)

export const MODELS = Object.freeze([
  { id: 'iid', label: 'Independent N(0, 1)', param: null },
  { id: 'ar1', label: 'Short memory, AR(1) with φ', param: { name: 'φ', min: -0.9, max: 0.95, step: 0.05, value: 0.8 } },
  { id: 'equicorr', label: 'A shared factor, correlation ρ', param: { name: 'ρ', min: 0, max: 0.9, step: 0.05, value: 0.1 } },
  { id: 'cauchy', label: 'Heavy tails, Cauchy', param: null }
]);

export const getModel = id => MODELS.find(m => m.id === id) ?? MODELS[0];

/** Exact standard deviation of X̄_n (Infinity for the Cauchy). */
export function theoreticalSd(id, n, param) {
  if (id === 'iid') return 1 / Math.sqrt(n);
  if (id === 'equicorr') return Math.sqrt(param + (1 - param) / n);
  if (id === 'ar1') {
    let s = n;
    let pk = 1;
    for (let k = 1; k < n; k++) { pk *= param; s += 2 * (n - k) * pk; }
    return Math.sqrt(s) / n;
  }
  return Infinity;
}

/** Exact interquartile range of X̄_n. */
export function theoreticalIqr(id, n, param) {
  if (id === 'cauchy') return 2;
  return 2 * Q75 * theoreticalSd(id, n, param);
}

/** Checkpoints 1, 2, 5, 10, 20, 50, … up to N. */
export function checkpoints(N = 10000) {
  const out = [];
  for (let d = 1; d <= N; d *= 10) for (const m of [1, 2, 5]) if (m * d <= N) out.push(m * d);
  return out;
}

const iqrOf = values => {
  const sorted = Float64Array.from(values).sort();
  const at = q => {
    const pos = q * (sorted.length - 1);
    const lo = Math.floor(pos);
    return sorted[lo] + (pos - lo) * ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]);
  };
  return at(0.75) - at(0.25);
};

/**
 * M independent sequences of length N; at each checkpoint n, the
 * interquartile range of X̄_n − μ over the M sequences (μ = 0, and 0 is
 * also the centre of the Cauchy).
 */
export function simulateSpread(id, param, { M = 1000, N = 10000, seed = 2026 } = {}) {
  const uniform = createRandom(seed);
  const ns = checkpoints(N);
  const at = new Map(ns.map((n, i) => [n, i]));
  const means = ns.map(() => new Float64Array(M));
  const innovation = id === 'ar1' ? Math.sqrt(1 - param * param) : 0;
  const shared = id === 'equicorr' ? Math.sqrt(param) : 0;
  const own = id === 'equicorr' ? Math.sqrt(1 - param) : 1;

  for (let r = 0; r < M; r++) {
    let sum = 0;
    let prev = id === 'ar1' ? normalFrom(uniform) : 0;
    const w = id === 'equicorr' ? normalFrom(uniform) : 0;
    for (let n = 1; n <= N; n++) {
      let x;
      if (id === 'cauchy') x = Math.tan(Math.PI * (uniform() - 0.5));
      else if (id === 'ar1') { x = n === 1 ? prev : param * prev + innovation * normalFrom(uniform); prev = x; }
      else if (id === 'equicorr') x = shared * w + own * normalFrom(uniform);
      else x = normalFrom(uniform);
      sum += x;
      const i = at.get(n);
      if (i !== undefined) means[i][r] = sum / n;
    }
  }

  return ns.map((n, i) => ({ n, iqr: iqrOf(means[i]), theory: theoreticalIqr(id, n, param) }));
}

/** Least-squares slope of log10(iqr) against log10(n), for n ≥ from. */
export function logSlope(points, from = 100) {
  const pts = points.filter(p => p.n >= from && p.iqr > 0);
  const xs = pts.map(p => Math.log10(p.n));
  const ys = pts.map(p => Math.log10(p.iqr));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let sxy = 0;
  let sxx = 0;
  xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
  return sxy / sxx;
}
