/*
 * Statistics-Lab — Homework 9.1 (internal folder: hmw13)
 * The theoretical distributions of the Poisson process, and the
 * Kolmogorov–Smirnov comparison with the empirical ones
 *
 *   N(t) ~ Poisson(λt)             P(N(t) = k) = e^(−λt) (λt)^k / k!
 *   T_k  ~ Exp(λ)                  f(t) = λ e^(−λt),  F(t) = 1 − e^(−λt)
 *   S_n  ~ Gamma(n, λ) (Erlang)    f(t) = λⁿ tⁿ⁻¹ e^(−λt) / (n − 1)!
 *                                  F(t) = 1 − Σ_{k<n} e^(−λt) (λt)^k / k!
 */

import { logGamma } from '../hmw9/chi-square.js';

/* =====================================================
 * 1. DISTRIBUTIONS
 * ===================================================== */

export const expPdf = (t, lambda) => (t < 0 ? 0 : lambda * Math.exp(-lambda * t));
export const expCdf = (t, lambda) => (t <= 0 ? 0 : -Math.expm1(-lambda * t));

/** Density of Gamma(n, λ) (shape n, rate λ), computed in logs. */
export function gammaPdf(t, n, lambda) {
  if (t < 0) return 0;
  if (t === 0) return n === 1 ? lambda : 0;
  return Math.exp(n * Math.log(lambda) + (n - 1) * Math.log(t) - lambda * t - logGamma(n));
}

/** P(N(x / λ) ≤ n − 1) = Σ_{k<n} e^(−x) x^k / k!, for an integer n ≥ 1. */
function poissonLowerSum(n, x) {
  // terms in logs, so that e^(−x) never underflows on its own
  let logTerm = -x;
  let sum = Math.exp(logTerm);
  for (let k = 1; k < n; k++) {
    logTerm += Math.log(x) - Math.log(k);
    sum += Math.exp(logTerm);
  }
  return sum;
}

/** CDF of Gamma(n, λ) for an integer n (the Erlang distribution). */
export function erlangCdf(t, n, lambda) {
  if (t <= 0) return 0;
  const x = lambda * t;
  if (n === 1) return -Math.expm1(-x);
  if (x >= n) return Math.max(0, 1 - poissonLowerSum(n, x));
  // Left tail: sum the terms k ≥ n directly, to avoid 1 − (almost 1)
  let logTerm = n * Math.log(x) - x - logGamma(n + 1);
  let sum = 0;
  for (let k = n; k < n + 2000; k++) {
    const term = Math.exp(logTerm);
    sum += term;
    if (term < sum * 1e-17) break;
    logTerm += Math.log(x) - Math.log(k + 1);
  }
  return Math.min(1, sum);
}

/** P(N = k) for N ~ Poisson(μ). */
export function poissonPmf(k, mu) {
  if (k < 0 || !Number.isInteger(k)) return 0;
  if (mu === 0) return k === 0 ? 1 : 0;
  return Math.exp(k * Math.log(mu) - mu - logGamma(k + 1));
}

/* =====================================================
 * 2. KOLMOGOROV–SMIRNOV
 * ===================================================== */

/**
 * D = sup |F̂(t) − F(t)| for the sample against a continuous CDF.
 * The empirical CDF jumps at each sorted value, so the supremum is
 * attained just before or at a jump.
 */
export function ksStatistic(sorted, cdf) {
  const n = sorted.length;
  let d = 0;
  for (let i = 0; i < n; i++) {
    const f = cdf(sorted[i]);
    d = Math.max(d, (i + 1) / n - f, f - i / n);
  }
  return d;
}

/**
 * Asymptotic p-value P(D ≥ d) with Stephens' small-sample correction:
 * Q(λ) = 2 Σ (−1)^(k−1) e^(−2k²λ²), λ = (√n + 0.12 + 0.11/√n) d.
 */
export function ksPValue(d, n) {
  const s = Math.sqrt(n);
  const lam = (s + 0.12 + 0.11 / s) * d;
  if (lam < 0.2) return 1;
  let sum = 0;
  for (let k = 1; k <= 100; k++) {
    const term = Math.exp(-2 * k * k * lam * lam);
    sum += (k % 2 ? 1 : -1) * term;
    if (term < 1e-17) break;
  }
  return Math.min(1, Math.max(0, 2 * sum));
}

/* =====================================================
 * 3. SMALL HELPERS
 * ===================================================== */

export function meanVar(values) {
  const n = values.length;
  let m = 0;
  for (const v of values) m += v;
  m /= n;
  let ss = 0;
  for (const v of values) ss += (v - m) ** 2;
  return { mean: m, variance: n > 1 ? ss / (n - 1) : NaN };
}

/** Histogram on [lo, hi) with `bins` equal bins, as densities. */
export function histogram(values, lo, hi, bins) {
  const width = (hi - lo) / bins;
  const counts = new Array(bins).fill(0);
  for (const v of values) {
    const i = Math.floor((v - lo) / width);
    if (i >= 0 && i < bins) counts[i]++;
  }
  const n = values.length;
  return counts.map((c, i) => ({ from: lo + i * width, to: lo + (i + 1) * width, density: c / (n * width) }));
}

/** Sample correlation of consecutive pairs (x_i, x_{i+1}). */
export function lagCorrelation(pairs) {
  const xs = pairs.map(p => p[0]);
  const ys = pairs.map(p => p[1]);
  const a = meanVar(xs);
  const b = meanVar(ys);
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += (xs[i] - a.mean) * (ys[i] - b.mean);
  return s / (xs.length - 1) / Math.sqrt(a.variance * b.variance);
}
