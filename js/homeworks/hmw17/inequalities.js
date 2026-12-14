/*
 * Statistics-Lab — Homework 10.3 (internal folder: hmw17)
 * Markov's and Chebyshev's inequalities against exact tails
 *
 *   Markov     X ≥ 0, a > 0:   P(X ≥ a) ≤ E[X] / a
 *   Chebyshev  k > 0:          P(|X − μ| ≥ kσ) ≤ 1 / k²
 *   Chernoff   t > 0:          P(X ≥ a) ≤ inf_t e^(−ta) E[e^(tX)]   (Markov applied to e^(tX))
 *
 * Each distribution gives its mean, standard deviation, P(X ≤ x) and
 * P(X < x) (they differ at the atoms of a discrete law), its moment
 * generating function where it exists, and a sampler.
 */

import { normalFrom } from '../hmw10/sequences.js';
import { hybridCdf } from '../hmw8/normal-cdf.js';

const standardNormalCdf = z => hybridCdf(z).value;
import { logGamma } from '../hmw9/chi-square.js';

const poissonPmf = (k, l) => Math.exp(k * Math.log(l) - l - logGamma(k + 1));

function discrete(values, probs) {
  const mean = values.reduce((s, v, i) => s + v * probs[i], 0);
  const variance = values.reduce((s, v, i) => s + (v - mean) ** 2 * probs[i], 0);
  return {
    mean, sd: Math.sqrt(variance),
    cdf: x => values.reduce((s, v, i) => s + (v <= x + 1e-12 ? probs[i] : 0), 0),
    cdfBelow: x => values.reduce((s, v, i) => s + (v < x - 1e-12 ? probs[i] : 0), 0),
    mgf: t => values.reduce((s, v, i) => s + probs[i] * Math.exp(t * v), 0),
    tMax: 50,
    sample(u) {
      const r = u();
      let c = 0;
      for (let i = 0; i < values.length; i++) { c += probs[i]; if (r < c) return values[i]; }
      return values[values.length - 1];
    }
  };
}

export const DISTRIBUTIONS = Object.freeze([
  {
    id: 'exponential', label: 'Exponential (mean 1)', nonNegative: true, continuous: true,
    note: 'Time between two alerts, in minutes: light, exponentially decaying tail.',
    mean: 1, sd: 1,
    cdf: x => (x <= 0 ? 0 : -Math.expm1(-x)), cdfBelow: x => (x <= 0 ? 0 : -Math.expm1(-x)),
    mgf: t => 1 / (1 - t), tMax: 0.999,
    sample: u => -Math.log(1 - u())
  },
  {
    id: 'poisson', label: 'Poisson (λ = 4)', nonNegative: true, continuous: false,
    note: 'Alerts in one hour: a discrete count with mean and variance 4.',
    mean: 4, sd: 2,
    cdf: x => { let s = 0; for (let k = 0; k <= Math.floor(x + 1e-12); k++) s += poissonPmf(k, 4); return Math.min(1, s); },
    cdfBelow: x => { let s = 0; for (let k = 0; k < Math.ceil(x - 1e-12); k++) s += poissonPmf(k, 4); return Math.min(1, s); },
    mgf: t => Math.exp(4 * Math.expm1(t)), tMax: 10,
    sample(u) { const r = u(); let k = 0; let p = Math.exp(-4); let c = p; while (r > c && k < 200) { k++; p *= 4 / k; c += p; } return k; }
  },
  {
    id: 'uniform', label: 'Uniform [0, 2]', nonNegative: true, continuous: true,
    note: 'A bounded variable: no tail at all beyond 2.',
    mean: 1, sd: 1 / Math.sqrt(3),
    cdf: x => Math.min(1, Math.max(0, x / 2)), cdfBelow: x => Math.min(1, Math.max(0, x / 2)),
    mgf: t => (t === 0 ? 1 : Math.expm1(2 * t) / (2 * t)), tMax: 50,
    sample: u => 2 * u()
  },
  {
    id: 'normal', label: 'Normal N(0, 1)', nonNegative: false, continuous: true,
    note: 'Takes negative values, so Markov does not apply; Chebyshev does.',
    mean: 0, sd: 1,
    cdf: standardNormalCdf, cdfBelow: standardNormalCdf,
    mgf: t => Math.exp(t * t / 2), tMax: 50,
    sample: u => normalFrom(u)
  },
  {
    id: 'pareto', label: 'Pareto (α = 2.5)', nonNegative: true, continuous: true,
    note: 'Sizes of files or transfers, from 1 upwards: a heavy, polynomial tail; no moment generating function.',
    mean: 2.5 / 1.5, sd: Math.sqrt(2.5 / (1.5 ** 2 * 0.5)),
    cdf: x => (x <= 1 ? 0 : 1 - x ** -2.5), cdfBelow: x => (x <= 1 ? 0 : 1 - x ** -2.5),
    mgf: null, tMax: 0,
    sample: u => (1 - u()) ** (-1 / 2.5)
  },
  {
    id: 'markov-extreme', label: 'Two points {0, 4}', nonNegative: true, continuous: false,
    note: 'P(0) = 3/4, P(4) = 1/4, built so that Markov is an equality at a = 4: E[X]/4 = 1/4 = P(X ≥ 4).',
    ...discrete([0, 4], [0.75, 0.25])
  },
  {
    id: 'chebyshev-extreme', label: 'Three points {0, 2, 4}', nonNegative: true, continuous: false,
    note: 'P(0) = P(4) = 1/8, P(2) = 3/4: mean 2, σ = 1, and Chebyshev is an equality at k = 2.',
    ...discrete([0, 2, 4], [0.125, 0.75, 0.125])
  }
]);

export const getDistribution = id => DISTRIBUTIONS.find(d => d.id === id) ?? DISTRIBUTIONS[0];

/** P(X ≥ a) */
export const upperTail = (d, a) => 1 - d.cdfBelow(a);

/** P(|X − μ| ≥ e) */
export const twoSided = (d, e) => Math.min(1, d.cdf(d.mean - e) + 1 - d.cdfBelow(d.mean + e));

export const markovBound = (d, a) => (d.nonNegative && a > 0 ? Math.min(1, d.mean / a) : null);
export const chebyshevBound = k => Math.min(1, 1 / (k * k));

/** inf over t in (0, tMax) of e^(−ta) M(t), by golden-section search on the logarithm. */
export function chernoffBound(d, a) {
  if (!d.mgf) return null;
  const f = t => -t * a + Math.log(d.mgf(t));
  let lo = 1e-9;
  let hi = d.tMax;
  const g = (Math.sqrt(5) - 1) / 2;
  let x1 = hi - g * (hi - lo);
  let x2 = lo + g * (hi - lo);
  let f1 = f(x1);
  let f2 = f(x2);
  for (let i = 0; i < 120; i++) {
    if (f1 < f2) { hi = x2; x2 = x1; f2 = f1; x1 = hi - g * (hi - lo); f1 = f(x1); } else { lo = x1; x1 = x2; f1 = f2; x2 = lo + g * (hi - lo); f2 = f(x2); }
  }
  return Math.min(1, Math.exp(Math.min(f1, f2, 0)));
}

/** A sorted sample of size m. */
export function sampleSorted(d, m, uniform) {
  return Float64Array.from({ length: m }, () => d.sample(uniform)).sort();
}

/** Share of sorted values ≥ a, and share with |x − μ| ≥ e. */
export function empiricalUpper(sorted, a) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < a) lo = mid + 1; else hi = mid; }
  return (sorted.length - lo) / sorted.length;
}

export function empiricalTwoSided(sorted, mean, e) {
  let below = 0;
  // values ≤ mean − e
  let lo = 0;
  let hi = sorted.length;
  const cut = mean - e;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= cut + 1e-12) lo = mid + 1; else hi = mid; }
  below = lo;
  return (below + sorted.length * empiricalUpper(sorted, mean + e - 1e-12)) / sorted.length;
}
