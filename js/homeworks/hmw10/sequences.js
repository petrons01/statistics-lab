/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Six sequences of random variables on one probability space
 *
 * Every sequence is defined on the same space Ω: a point ω carries a
 * uniform U(ω) on [0, 1), a standard normal Z(ω) and an endless
 * stream of independent uniforms. A "path" is the sequence of numbers
 * X_1(ω), X_2(ω), … for one fixed ω. The four modes of convergence
 * ask four different questions about the differences X_n − X:
 *
 *   almost surely   P( X_n(ω) → X(ω) ) = 1
 *                   equivalently, for every ε > 0,
 *                   P( sup_{m ≥ n} |X_m − X| > ε ) → 0
 *   in probability  P( |X_n − X| > ε ) → 0 for every ε > 0
 *   in L² (mean square)  E[ (X_n − X)² ] → 0
 *   in distribution F_n(x) → F(x) at every x where F is continuous
 *
 * Each sequence below comes with the exact value of these four
 * quantities (when it has a closed form), so that the simulation can
 * be checked against the theory.
 */

import { createRandom } from '../hmw4/random.js';

/* =====================================================
 * 1. RANDOM HELPERS
 * ===================================================== */

/** Standard normal by the Box–Muller transform. */
export function normalFrom(uniform) {
  let u = uniform();
  while (u === 0) u = uniform();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform());
}

/** P(S = k) for S ~ Binomial(n, ½), as an array k = 0 … n. */
export function binomialHalf(n) {
  const out = new Array(n + 1);
  const half = n * Math.LN2;
  let logC = 0;
  for (let k = 0; k <= n; k++) {
    if (k > 0) logC += Math.log((n - k + 1) / k);
    out[k] = Math.exp(logC - half);
  }
  return out;
}

/* =====================================================
 * 2. LÉVY DISTANCE TO A POINT MASS
 * =====================================================
 *
 * Convergence in distribution only asks F_n(x) → F(x) at the points
 * where F is continuous. When the limit is a constant c, F jumps at c,
 * and sup_x |F_n(x) − F(x)| need not go to 0 (at x = c it stays near
 * ½ for the sample mean). The Lévy distance avoids that trap:
 *
 *   d_L(F_n, F) = inf { h > 0 : F(x − h) − h ≤ F_n(x) ≤ F(x + h) + h for all x }
 *
 * and d_L(F_n, F) → 0 exactly when X_n converges in distribution to X.
 * For a point mass at c the condition reduces to
 *
 *   P(X_n < c − h) ≤ h   and   P(X_n > c + h) ≤ h.
 */

/** d_L to the point mass at c, given h ↦ max(P(X_n < c − h), P(X_n > c + h)). */
export function levyToPointMass(outside) {
  let lo = 0;
  let hi = 1;
  if (outside(0) <= 0) return 0;
  for (let i = 0; i < 60; i++) {
    const h = (lo + hi) / 2;
    if (outside(h) <= h) hi = h;
    else lo = h;
  }
  return hi;
}

/** Lévy distance between the empirical CDF of `sorted` and a continuous CDF F. */
export function levyToContinuous(sorted, F) {
  const m = sorted.length;
  const ok = h => {
    for (let i = 0; i < m; i++) {
      const x = sorted[i];
      // just after x: F_n = (i + 1)/m must be ≤ F(x + h) + h
      if ((i + 1) / m > F(x + h) + h) return false;
      // just before x: F_n = i/m must be ≥ F(x − h) − h
      if (i / m < F(x - h) - h) return false;
    }
    return true;
  };
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const h = (lo + hi) / 2;
    if (ok(h)) hi = h;
    else lo = h;
  }
  return hi;
}

/* =====================================================
 * 3. THE SIX SEQUENCES
 * =====================================================
 *
 * Fields:
 *   limit       'point' (the constant c) or 'normal' (the variable Z)
 *   verdict     which modes hold, by theorem
 *   start(rng)  state of one path; step(state, n) returns X_n(ω)
 *   theory      exact values, all for ε < 1 (the lab uses ε ≤ 0.2):
 *               tail(n)   P(sup_{m ≥ n} |X_m − X| > ε), infinite horizon
 *               tailN(n, N) the same, with m only up to N
 *               prob(n)   P(|X_n − X| > ε)
 *               meanSq(n) E[(X_n − X)²]
 *               levy(n)   Lévy distance between the laws of X_n and X
 */

/* Typewriter: n = 2^k + j, 0 ≤ j < 2^k, X_n = 1 on [j/2^k, (j+1)/2^k) */
const sweep = n => {
  const k = Math.floor(Math.log2(n));
  return { k, j: n - 2 ** k, width: 2 ** -k };
};

/* The same, read from a table (the simulation calls it millions of times) */
const sweepTable = [];
const sweepOf = n => {
  while (sweepTable.length <= n) sweepTable.push(sweepTable.length === 0 ? null : sweep(sweepTable.length));
  return sweepTable[n];
};

/* Binomial pieces for the sample mean of Bernoulli(½), cached per n */
const binomCache = new Map();
function meanLaw(n) {
  if (!binomCache.has(n)) binomCache.set(n, binomialHalf(n));
  return binomCache.get(n);
}

export const SEQUENCES = Object.freeze([
  {
    id: 'mean',
    label: 'Sample mean of coin flips',
    formula: 'X̄<sub>n</sub> = (B<sub>1</sub> + … + B<sub>n</sub>) / n, B<sub>i</sub> ~ Bernoulli(½) independent',
    limitLabel: 'the constant ½',
    limit: 'point',
    c: 0.5,
    verdict: { as: true, prob: true, l2: true, dist: true },
    start: uniform => ({ uniform, sum: 0 }),
    step: (s, n) => { s.sum += s.uniform() < 0.5 ? 1 : 0; return s.sum / n; },
    theory: {
      tail: null,
      tailN: null,
      prob: (n, eps) => {
        const p = meanLaw(n);
        let out = 0;
        for (let k = 0; k <= n; k++) if (Math.abs(k / n - 0.5) > eps) out += p[k];
        return out;
      },
      meanSq: n => 1 / (4 * n),
      levy: n => {
        const p = meanLaw(n);
        return levyToPointMass(h => {
          let below = 0;
          let above = 0;
          for (let k = 0; k <= n; k++) {
            if (k / n < 0.5 - h) below += p[k];
            else if (k / n > 0.5 + h) above += p[k];
          }
          return Math.max(below, above);
        });
      }
    }
  },
  {
    id: 'rare',
    label: 'Bernoulli(1/n), independent',
    formula: 'X<sub>n</sub> ~ Bernoulli(1/n), independent',
    limitLabel: 'the constant 0',
    limit: 'point',
    c: 0,
    verdict: { as: false, prob: true, l2: true, dist: true },
    start: uniform => ({ uniform }),
    step: (s, n) => (s.uniform() < 1 / n ? 1 : 0),
    theory: {
      tail: () => 1,
      // P(some X_m = 1, n ≤ m ≤ N) = 1 − Π (1 − 1/m) = 1 − (n − 1)/N
      tailN: (n, N) => 1 - (n - 1) / N,
      prob: n => 1 / n,
      meanSq: n => 1 / n,
      levy: n => Math.min(1 / n, 1)
    }
  },
  {
    id: 'rare2',
    label: 'Bernoulli(1/n²), independent',
    formula: 'X<sub>n</sub> ~ Bernoulli(1/n²), independent',
    limitLabel: 'the constant 0',
    limit: 'point',
    c: 0,
    verdict: { as: true, prob: true, l2: true, dist: true },
    start: uniform => ({ uniform }),
    step: (s, n) => (s.uniform() < 1 / (n * n) ? 1 : 0),
    theory: {
      // Π_{m ≥ n} (1 − 1/m²) = (n − 1)/n, so the tail is 1/n
      tail: n => 1 / n,
      // Π_{m = n}^{N} (1 − 1/m²) = (n − 1)(N + 1) / (n N)
      tailN: (n, N) => 1 - ((n - 1) * (N + 1)) / (n * N),
      prob: n => 1 / (n * n),
      meanSq: n => 1 / (n * n),
      levy: n => Math.min(1 / (n * n), 1)
    }
  },
  {
    id: 'spike',
    label: 'Growing spike n·1{U < 1/n}',
    formula: 'X<sub>n</sub> = n · 1{U &lt; 1/n}, one uniform U for the whole path',
    limitLabel: 'the constant 0',
    limit: 'point',
    c: 0,
    verdict: { as: true, prob: true, l2: false, dist: true },
    start: uniform => ({ u: uniform() }),
    step: (s, n) => (s.u < 1 / n ? n : 0),
    theory: {
      // sup_{m ≥ n} m·1{U < 1/m} > ε  ⇔  U < 1/n
      tail: n => 1 / n,
      tailN: n => 1 / n,
      prob: n => 1 / n,
      // E[X_n²] = n² · (1/n) = n: it grows instead of vanishing
      meanSq: n => n,
      levy: n => Math.min(1 / n, n)
    }
  },
  {
    id: 'typewriter',
    label: 'Typewriter (sweeping window)',
    formula: 'X<sub>n</sub> = 1{U ∈ [j/2<sup>k</sup>, (j+1)/2<sup>k</sup>)} for n = 2<sup>k</sup> + j, 0 ≤ j &lt; 2<sup>k</sup>',
    limitLabel: 'the constant 0',
    limit: 'point',
    c: 0,
    verdict: { as: false, prob: true, l2: true, dist: true },
    start: uniform => ({ u: uniform() }),
    step: (s, n) => {
      const { j, width } = sweepOf(n);
      return s.u >= j * width && s.u < (j + 1) * width ? 1 : 0;
    },
    theory: {
      // every sweep covers [0, 1): every ω is hit again after any n
      tail: () => 1,
      // With N = 2^K − 1 the horizon ends with a complete sweep: from any
      // n up to its start, that sweep covers [0, 1); inside it, only the
      // windows n … N are left, of total length (N − n + 1)·2^−(K−1).
      tailN: (n, N) => {
        const last = sweep(N);
        const startOfLast = 2 ** last.k;
        if (n <= startOfLast) return 1;
        return (N - n + 1) * last.width;
      },
      prob: n => sweep(n).width,
      meanSq: n => sweep(n).width,
      levy: n => Math.min(sweep(n).width, 1)
    }
  },
  {
    id: 'flip',
    label: 'Mirror image −Z',
    formula: 'X<sub>n</sub> = −Z for every n, with Z ~ N(0, 1); limit X = Z',
    limitLabel: 'the variable Z itself',
    limit: 'normal',
    c: 0,
    verdict: { as: false, prob: false, l2: false, dist: true },
    start: uniform => ({ z: normalFrom(uniform) }),
    step: s => -s.z,
    limitOf: s => s.z,
    theory: {
      // |X_n − Z| = 2|Z| never shrinks: P(2|Z| > ε) for every n
      tail: (n, eps) => 2 * (1 - standardNormalCdf(eps / 2)),
      tailN: (n, N, eps) => 2 * (1 - standardNormalCdf(eps / 2)),
      prob: (n, eps) => 2 * (1 - standardNormalCdf(eps / 2)),
      meanSq: () => 4,
      levy: () => 0
    }
  }
]);

export function getSequence(id) {
  return SEQUENCES.find(s => s.id === id) ?? SEQUENCES[0];
}

/* =====================================================
 * 4. SIMULATION OF THE FOUR QUANTITIES
 * ===================================================== */

/** About 40 log-spaced values of n from 1 to N, always including 1 and N. */
export function logGrid(N, count = 40) {
  const set = new Set([1, N]);
  for (let i = 0; i <= count; i++) set.add(Math.round(Math.exp((Math.log(N) * i) / count)));
  return [...set].filter(n => n >= 1 && n <= N).sort((a, b) => a - b);
}

/**
 * Simulates M paths up to n = N and estimates, for every n:
 *   tail[n]   share of paths with |X_m − X| > ε for some m in [n, N]
 *   prob[n]   share of paths with |X_n − X| > ε
 *   meanSq[n] average of (X_n − X)²
 * and, on a log grid of n, the Lévy distance between the empirical
 * law of X_n and the law of X. It also keeps a few whole paths.
 */
export function simulateModes(sequence, { M = 2000, N = 2047, eps = 0.1, seed = 2026, keep = 5 } = {}) {
  // N must be of the form 2^K − 1, so that the typewriter ends a sweep
  const uniform = createRandom(seed);
  const grid = logGrid(N);
  const gridIndex = new Map(grid.map((n, i) => [n, i]));

  const exceed = new Float64Array(N + 1);
  const squares = new Float64Array(N + 1);
  const lastExceed = new Int32Array(N + 2);      // histogram of the last n with |X_n − X| > ε
  const atGrid = grid.map(() => new Float64Array(M));
  const limits = new Float64Array(M);
  const paths = [];

  for (let p = 0; p < M; p++) {
    const state = sequence.start(uniform);
    const limit = sequence.limit === 'point' ? sequence.c : sequence.limitOf(state);
    limits[p] = limit;
    const path = p < keep ? new Float64Array(N + 1) : null;
    let last = 0;

    for (let n = 1; n <= N; n++) {
      const x = sequence.step(state, n);
      const d = x - limit;
      if (Math.abs(d) > eps) { exceed[n]++; last = n; }
      squares[n] += d * d;
      if (path) path[n] = x;
      const g = gridIndex.get(n);
      if (g !== undefined) atGrid[g][p] = x;
    }
    lastExceed[last]++;
    if (path) paths.push(path);
  }

  // tail[n] = P(last exceedance ≥ n)
  const tail = new Float64Array(N + 2);
  for (let n = N; n >= 1; n--) tail[n] = tail[n + 1] + lastExceed[n] / M;

  const prob = Array.from(exceed, v => v / M);
  const meanSq = Array.from(squares, v => v / M);

  const levy = grid.map((n, g) => {
    const values = atGrid[g];
    if (sequence.limit === 'point') {
      const c = sequence.c;
      const sorted = Float64Array.from(values).sort();
      // fraction below c − h and above c + h, by binary search
      const countBelow = t => { let lo = 0, hi = M; while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < t) lo = mid + 1; else hi = mid; } return lo; };
      const countAbove = t => { let lo = 0, hi = M; while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= t) lo = mid + 1; else hi = mid; } return M - lo; };
      return levyToPointMass(h => Math.max(countBelow(c - h), countAbove(c + h)) / M);
    }
    const sorted = Float64Array.from(values).sort();
    return levyToContinuous(sorted, standardNormalCdf);
  });

  return { N, M, eps, grid, tail, prob, meanSq, levy, paths };
}

/* Φ through erf (Abramowitz–Stegun 7.1.26): accurate to 10⁻⁷, ample here */
export function standardNormalCdf(x) {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
