/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Independence, correlation and dependence on simulated data
 *
 * Four populations for (X, Y), with X ~ N(0, 1) unless stated:
 *
 *   independent   Y ~ N(0, 1) independent of X              ρ = 0
 *   linear        Y = ρX + √(1 − ρ²) Z                      ρ as chosen
 *   square        Y = X² + 0.3 Z                            ρ = 0
 *                 Cov(X, Y) = E[X³] − E[X] E[X²] = 0, yet Y depends on X
 *   circle        θ ~ U(0, 2π), X = cos θ + 0.05 Z₁, Y = sin θ + 0.05 Z₂
 *                                                          ρ = 0
 *                 E[cos θ sin θ] = ½ E[sin 2θ] = 0, yet X² + Y² ≈ 1
 *
 * Z, Z₁, Z₂ standard normal, independent of everything else.
 * Dependence that r misses is detected with the χ² test of Homework 6
 * on a 4 × 4 table of quartiles of X and of Y.
 */

import { createRandom } from '../hmw4/random.js';
import { normalFrom } from '../hmw10/sequences.js';
import { tableFromCounts, chiSquareTest } from '../hmw9/contingency.js';
import { logChiSquareTail } from '../hmw9/chi-square.js';
import { regressionSummary } from './regression.js';

export const MODELS = Object.freeze([
  { id: 'independent', label: 'Independent', rho: () => 0 },
  { id: 'linear', label: 'Linear: Y = ρX + noise', rho: rho => rho, param: true },
  { id: 'square', label: 'Parabola: Y = X² + noise', rho: () => 0 },
  { id: 'circle', label: 'Circle: X = cos θ, Y = sin θ', rho: () => 0 }
]);

export const getModel = id => MODELS.find(m => m.id === id) ?? MODELS[0];

/** n pairs from the model. */
export function samplePairs(id, n, uniform, rho = 0.6) {
  const xs = new Array(n);
  const ys = new Array(n);
  for (let i = 0; i < n; i++) {
    if (id === 'circle') {
      const t = 2 * Math.PI * uniform();
      xs[i] = Math.cos(t) + 0.05 * normalFrom(uniform);
      ys[i] = Math.sin(t) + 0.05 * normalFrom(uniform);
      continue;
    }
    const x = normalFrom(uniform);
    xs[i] = x;
    if (id === 'linear') ys[i] = rho * x + Math.sqrt(1 - rho * rho) * normalFrom(uniform);
    else if (id === 'square') ys[i] = x * x + 0.3 * normalFrom(uniform);
    else ys[i] = normalFrom(uniform);
  }
  return { xs, ys };
}

/** Quartile class (0–3) of each value. */
function quartileCodes(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const q = [0.25, 0.5, 0.75].map(p => sorted[Math.floor(p * (sorted.length - 1))]);
  return values.map(v => (v <= q[0] ? 0 : v <= q[1] ? 1 : v <= q[2] ? 2 : 3));
}

/** χ² test of independence on the 4 × 4 table of quartiles. */
export function quartileTest(xs, ys) {
  const cx = quartileCodes(xs);
  const cy = quartileCodes(ys);
  const counts = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  cx.forEach((c, i) => { counts[c][cy[i]]++; });
  // Drop empty rows or columns (possible with many ties)
  const rows = counts.filter(r => r.some(v => v > 0));
  const keep = [0, 1, 2, 3].filter(j => rows.some(r => r[j] > 0));
  const table = tableFromCounts(rows.map(r => keep.map(j => r[j])));
  if (table.counts.length < 2 || table.counts[0].length < 2) return null;
  const test = chiSquareTest(table);
  return { counts, statistic: test.statistic, df: test.df, logP: logChiSquareTail(test.statistic, test.df) };
}

/**
 * One sample to show, then M more to describe the sampling behaviour:
 * mean and standard deviation of r̂, and the share of samples in
 * which the χ² test rejects independence at 5%.
 */
export function runIndependence(id, { n = 200, rho = 0.6, M = 1000, seed = 2026 } = {}) {
  const uniform = createRandom(seed);
  const first = samplePairs(id, n, uniform, rho);
  const firstSummary = regressionSummary(first.xs, first.ys);
  const firstTest = quartileTest(first.xs, first.ys);

  const rs = [];
  let rejected = 0;
  let tested = 0;
  for (let m = 0; m < M; m++) {
    const s = samplePairs(id, n, uniform, rho);
    const summary = regressionSummary(s.xs, s.ys);
    if (summary.r !== null) rs.push(summary.r);
    const t = quartileTest(s.xs, s.ys);
    if (t) { tested++; if (t.logP < Math.log(0.05)) rejected++; }
  }
  const mean = rs.reduce((a, b) => a + b, 0) / rs.length;
  const sd = Math.sqrt(rs.reduce((a, b) => a + (b - mean) ** 2, 0) / (rs.length - 1));

  return {
    first, firstSummary, firstTest,
    rs, meanR: mean, sdR: sd,
    rejectRate: tested ? rejected / tested : null,
    populationRho: getModel(id).rho(rho)
  };
}
