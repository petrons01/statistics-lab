/*
 * Statistics-Lab — Homework 10.2 (internal folder: hmw16)
 * The multinomial distribution with p_i = λ_i / n and its Poisson limit
 *
 * n independent trials (connections); each is of type i = 1…k with
 * probability p_i = λ_i / n, or of no interest with probability
 * p_0 = 1 − Λ/n, Λ = λ_1 + … + λ_k. The counts (N_1, …, N_k) are the
 * first k cells of a Multinomial(n; p_1, …, p_k, p_0). As n → ∞ with the
 * λ_i fixed they converge to independent Poisson(λ_i).
 *
 * Everything is exact (log-probabilities with ln Γ) except the
 * simulation, which draws the multinomial as a chain of binomials.
 */

import { logGamma } from '../hmw9/chi-square.js';
import { createRandom } from '../hmw4/random.js';

const logFactorial = k => logGamma(k + 1);

/* =====================================================
 * 1. PROBABILITIES
 * ===================================================== */

/** ln P(Poisson(λ) = k). */
export const logPoisson = (k, lambda) => (lambda === 0 ? (k === 0 ? 0 : -Infinity) : k * Math.log(lambda) - lambda - logFactorial(k));

/** ln P(Binomial(n, p) = k). */
export function logBinomial(k, n, p) {
  if (k < 0 || k > n) return -Infinity;
  if (p === 0) return k === 0 ? 0 : -Infinity;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k) + k * Math.log(p) + (n - k) * Math.log1p(-p);
}

/**
 * ln P(N_1 = c_1, …, N_k = c_k) for the first k cells of the
 * multinomial with p_i = λ_i / n (the last cell takes the rest).
 */
export function logMultinomial(counts, n, lambdas) {
  let s = 0;
  let out = logFactorial(n);
  for (let i = 0; i < counts.length; i++) {
    const c = counts[i];
    s += c;
    out += c * Math.log(lambdas[i] / n) - logFactorial(c);
  }
  if (s > n) return -Infinity;
  const total = lambdas.reduce((a, b) => a + b, 0);
  return out + (n - s) * Math.log1p(-total / n) - logFactorial(n - s);
}

/** Largest count worth enumerating for rate λ: the rest has negligible mass. */
export const countCap = lambda => Math.ceil(lambda + 8 * Math.sqrt(lambda) + 10);

/* =====================================================
 * 2. TOTAL VARIATION DISTANCES
 * ===================================================== */

/**
 * d_TV = ½ Σ |P(A = x) − P(B = x)|, over a box that holds all but a
 * negligible mass of both laws; the mass outside the box is added as
 * |missing P| + |missing Q|, which bounds its contribution.
 */
export function tvMarginal(n, lambda) {
  let sum = 0;
  let mp = 0;
  let mq = 0;
  for (let k = 0; k <= countCap(lambda); k++) {
    const p = Math.exp(logBinomial(k, n, lambda / n));
    const q = Math.exp(logPoisson(k, lambda));
    sum += Math.abs(p - q);
    mp += p;
    mq += q;
  }
  return 0.5 * (sum + Math.abs(1 - mp) + Math.abs(1 - mq));
}

export function tvJoint(n, lambdas) {
  const caps = lambdas.map(countCap);
  const k = lambdas.length;
  const counts = new Array(k).fill(0);
  let sum = 0;
  let mp = 0;
  let mq = 0;
  // iterate over the box ∏ [0, cap_i]
  for (;;) {
    const p = Math.exp(logMultinomial(counts, n, lambdas));
    let lq = 0;
    for (let i = 0; i < k; i++) lq += logPoisson(counts[i], lambdas[i]);
    const q = Math.exp(lq);
    sum += Math.abs(p - q);
    mp += p;
    mq += q;
    let i = 0;
    while (i < k && counts[i] === caps[i]) { counts[i] = 0; i++; }
    if (i === k) break;
    counts[i]++;
  }
  return 0.5 * (sum + Math.abs(1 - mp) + Math.abs(1 - mq));
}

/** Le Cam-type bound: d_TV(multinomial cells, product of Poissons) ≤ Λ²/n. */
export const leCamBound = (n, lambdas) => lambdas.reduce((a, b) => a + b, 0) ** 2 / n;

/** n values on a logarithmic grid, never below Λ (so that p_0 ≥ 0). */
export function nGrid(minN, maxN = 100000, perDecade = 10) {
  const out = [];
  const lo = Math.log10(minN);
  const hi = Math.log10(maxN);
  for (let i = 0; i <= Math.round((hi - lo) * perDecade); i++) {
    const v = Math.round(10 ** (lo + i / perDecade));
    if (!out.length || v > out[out.length - 1]) out.push(v);
  }
  return out;
}

/* =====================================================
 * 3. SIMULATION
 * ===================================================== */

/** Binomial(n, p) by inversion, walking from 0 (np small here). */
function binomialDraw(n, p, uniform) {
  if (p <= 0 || n === 0) return 0;
  if (p >= 1) return n;
  const u = uniform();
  let k = 0;
  let prob = Math.exp(n * Math.log1p(-p));
  let cdf = prob;
  const ratio = p / (1 - p);
  while (u > cdf && k < n) {
    prob *= ((n - k) / (k + 1)) * ratio;
    k++;
    cdf += prob;
    if (prob < 1e-300 && k > n * p) break;
  }
  return k;
}

/**
 * m draws of (N_1, …, N_k): N_1 ~ Bin(n, p_1), then
 * N_2 ~ Bin(n − N_1, p_2 / (1 − p_1)), and so on, which is exactly the
 * multinomial (the trials not of type 1 split among the others).
 */
export function simulateMultinomial(n, lambdas, m, seed) {
  const uniform = createRandom(seed);
  const k = lambdas.length;
  const out = Array.from({ length: k }, () => new Int32Array(m));
  for (let j = 0; j < m; j++) {
    let left = n;
    let used = 0;
    for (let i = 0; i < k; i++) {
      const p = lambdas[i] / n;
      const c = binomialDraw(left, Math.min(1, p / (1 - used)), uniform);
      out[i][j] = c;
      left -= c;
      used += p;
    }
  }
  return out;
}

export function moments(a, b) {
  const n = a.length;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n;
  mb /= n;
  let va = 0;
  let vb = 0;
  let cov = 0;
  for (let i = 0; i < n; i++) {
    va += (a[i] - ma) ** 2;
    vb += (b[i] - mb) ** 2;
    cov += (a[i] - ma) * (b[i] - mb);
  }
  return { meanA: ma, meanB: mb, varA: va / (n - 1), varB: vb / (n - 1), cov: cov / (n - 1), corr: cov / Math.sqrt(va * vb) };
}
