/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * The LLN and the CLT seen on single paths
 *
 * X_1, X_2, … independent Rademacher variables (±1 with probability ½),
 * so μ = 0, σ = 1, S_n = X_1 + … + X_n. Two sequences are built from
 * the same paths:
 *
 *   X̄_n = S_n / n          converges to 0 almost surely (strong LLN)
 *   Z_n = S_n / √n         converges to N(0, 1) in distribution (CLT)
 *                          but NOT in probability, nor almost surely
 *
 * Why Z_n cannot converge in probability: if it did, Z_2n − Z_n would
 * go to 0 in probability. But
 *
 *   Z_2n − Z_n = S_n (1/√(2n) − 1/√n) + (S_2n − S_n)/√(2n),
 *
 * a sum of two independent terms with variances (1/√2 − 1)² and ½,
 * so Var(Z_2n − Z_n) = 2 − √2 ≈ 0.586 for every n, and by the CLT
 * P(|Z_2n − Z_n| > ½) → 2(1 − Φ(½ / √(2 − √2))) ≈ 0.514.
 *
 * On one path Z_n keeps oscillating forever: by the law of the
 * iterated logarithm, limsup Z_n / √(2 log log n) = 1 almost surely.
 */

import { createRandom } from '../hmw4/random.js';
import { standardNormalCdf, binomialHalf } from './sequences.js';

export const DIFF_THRESHOLD = 0.5;
export const DIFF_VARIANCE = 2 - Math.SQRT2;
export const DIFF_LIMIT = 2 * (1 - standardNormalCdf(DIFF_THRESHOLD / Math.sqrt(DIFF_VARIANCE)));

/** Log-spaced points from 1 to N for drawing paths. */
function drawGrid(N, count = 260) {
  const set = new Set([1, N]);
  for (let i = 0; i <= count; i++) set.add(Math.round(Math.exp((Math.log(N) * i) / count)));
  return [...set].sort((a, b) => a - b);
}

/**
 * A few whole paths up to N, sampled on a log grid:
 * returns [{ mean: [[n, X̄_n]…], z: [[n, Z_n]…] }].
 */
export function samplePaths({ paths = 6, N = 100000, seed = 2026 } = {}) {
  const uniform = createRandom(seed);
  const grid = drawGrid(N);
  const out = [];
  for (let p = 0; p < paths; p++) {
    const mean = [];
    const z = [];
    let s = 0;
    let g = 0;
    for (let n = 1; n <= N; n++) {
      s += uniform() < 0.5 ? 1 : -1;
      if (n === grid[g]) {
        mean.push([n, s / n]);
        z.push([n, s / Math.sqrt(n)]);
        g++;
      }
    }
    out.push({ mean, z });
  }
  return { grid, paths: out };
}

/**
 * Over M independent paths, at each checkpoint n:
 *   lln   share with |X̄_n| > eps          (→ 0: the LLN)
 *   clt   share with |Z_n| > 1.96         (→ 0.05: the CLT)
 *   diff  share with |Z_2n − Z_n| > ½     (→ 0.514, not 0)
 * with the exact values for the first two (S_n = 2B − n, B binomial).
 */
export function checkpointStats({ M = 1000, checkpoints = [10, 100, 1000, 10000], eps = 0.05, seed = 2027 } = {}) {
  const uniform = createRandom(seed);
  const top = 2 * Math.max(...checkpoints);
  const marks = new Map();
  checkpoints.forEach((n, i) => { marks.set(n, { i, kind: 'n' }); });
  const lln = new Array(checkpoints.length).fill(0);
  const clt = new Array(checkpoints.length).fill(0);
  const diff = new Array(checkpoints.length).fill(0);
  const zAt = checkpoints.map(() => new Float64Array(M));
  const doubles = new Map(checkpoints.map((n, i) => [2 * n, i]));

  for (let p = 0; p < M; p++) {
    let s = 0;
    for (let n = 1; n <= top; n++) {
      s += uniform() < 0.5 ? 1 : -1;
      const mark = marks.get(n);
      if (mark) {
        const z = s / Math.sqrt(n);
        zAt[mark.i][p] = z;
        if (Math.abs(s / n) > eps) lln[mark.i]++;
        if (Math.abs(z) > 1.96) clt[mark.i]++;
      }
      const i = doubles.get(n);
      if (i !== undefined && Math.abs(s / Math.sqrt(n) - zAt[i][p]) > DIFF_THRESHOLD) diff[i]++;
    }
  }

  return checkpoints.map((n, i) => {
    const law = binomialHalf(n);
    let exactLln = 0;
    let exactClt = 0;
    for (let b = 0; b <= n; b++) {
      const sn = 2 * b - n;
      if (Math.abs(sn / n) > eps) exactLln += law[b];
      if (Math.abs(sn / Math.sqrt(n)) > 1.96) exactClt += law[b];
    }
    return {
      n,
      lln: lln[i] / M,
      clt: clt[i] / M,
      diff: diff[i] / M,
      exactLln,
      exactClt,
      z: zAt[i]
    };
  });
}

/** The law-of-the-iterated-logarithm envelope ±√(2 log log n), for n ≥ 3. */
export function lilEnvelope(N, count = 200) {
  const points = [];
  for (let i = 0; i <= count; i++) {
    const n = Math.exp(Math.log(3) + ((Math.log(N) - Math.log(3)) * i) / count);
    points.push([n, Math.sqrt(2 * Math.log(Math.log(n)))]);
  }
  return points;
}
