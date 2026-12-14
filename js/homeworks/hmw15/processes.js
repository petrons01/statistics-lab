/*
 * Statistics-Lab — Homework 10.1 (internal folder: hmw15)
 * Geometric Brownian motion and Ornstein–Uhlenbeck, driven by the
 * Poisson process of Homework 9.1
 *
 * The noise. N(t) is a Poisson process of rate λ, simulated exactly as
 * in Homework 9.1 (independent coins in tiny slots). Its compensated,
 * rescaled version
 *
 *     M(t) = (N(t) − λt) / √λ
 *
 * has mean 0, variance t, independent and stationary increments and
 * jumps of size 1/√λ. As λ → ∞ it converges to a standard Brownian
 * motion W (functional central limit theorem). The Gaussian option uses
 * W itself, with increments √Δt·Z.
 *
 * The processes, on a grid t_k = kΔt, driven by the same increments ΔM:
 *
 *   GBM   dS = μS dt + σS dW         exact: S = S0 exp((μ − σ²/2) t + σ W(t))
 *                                    Euler: S ← S (1 + μΔt + σΔW)
 *   OU    dX = θ(m − X) dt + σ dW    exact: X ← m + (X − m)e^(−θΔt) + σ c ΔW,
 *                                           c = √((1 − e^(−2θΔt)) / (2θΔt))
 *                                    Euler: X ← X + θ(m − X)Δt + σΔW
 *
 * With Gaussian noise the "exact" updates have exactly the law of the
 * continuous-time process at the grid times; with Poisson noise they are
 * the same functions of the approximate Brownian path.
 */

import { createRandom } from '../hmw4/random.js';
import { normalFrom } from '../hmw10/sequences.js';
import { simulatePath } from '../hmw13/simulation.js';

export const STEPS = 500;
export const MAX_ARRIVALS = 3_000_000;
export const SLOT_P = 0.001;

/* =====================================================
 * 1. THEORY
 * ===================================================== */

export const gbmTheory = ({ s0, mu, sigma }) => ({
  mean: t => s0 * Math.exp(mu * t),
  variance: t => s0 * s0 * Math.exp(2 * mu * t) * Math.expm1(sigma * sigma * t),
  median: t => s0 * Math.exp((mu - sigma * sigma / 2) * t),
  // ln S_t ~ N(ln s0 + (μ − σ²/2)t, σ²t)
  logMean: t => Math.log(s0) + (mu - sigma * sigma / 2) * t,
  logSd: t => sigma * Math.sqrt(t),
  quantile: (t, z) => s0 * Math.exp((mu - sigma * sigma / 2) * t + z * sigma * Math.sqrt(t))
});

export const ouTheory = ({ x0, m, theta, sigma }) => ({
  mean: t => m + (x0 - m) * Math.exp(-theta * t),
  variance: t => (sigma * sigma / (2 * theta)) * -Math.expm1(-2 * theta * t),
  stationarySd: sigma / Math.sqrt(2 * theta),
  halfLife: Math.LN2 / theta,
  quantile(t, z) { return this.mean(t) + z * Math.sqrt(this.variance(t)); }
});

export function lognormalPdf(x, mu, sd) {
  if (x <= 0) return 0;
  const z = (Math.log(x) - mu) / sd;
  return Math.exp(-0.5 * z * z) / (x * sd * Math.sqrt(2 * Math.PI));
}

export const normalPdf = (x, mean, sd) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

/* =====================================================
 * 2. NOISE
 * ===================================================== */

/** Expected number of Poisson arrivals of a run. */
export const expectedArrivals = ({ lambda, horizon, paths }) => lambda * horizon * paths;

/**
 * Increments of the noise on the grid: compensated Poisson (λ finite) or
 * Brownian (λ = Infinity).
 */
function noiseIncrements(lambda, horizon, uniform) {
  const dt = horizon / STEPS;
  const inc = new Float64Array(STEPS);
  if (!Number.isFinite(lambda)) {
    const s = Math.sqrt(dt);
    for (let k = 0; k < STEPS; k++) inc[k] = s * normalFrom(uniform);
    return inc;
  }
  // Arrival times from the simulator of Homework 9.1, counted per step
  const times = simulatePath('slots', lambda, horizon, SLOT_P, uniform, 0);
  const counts = new Uint32Array(STEPS);
  for (const t of times) {
    if (t > horizon) break;
    counts[Math.min(STEPS - 1, Math.floor(t / dt))]++;
  }
  const scale = 1 / Math.sqrt(lambda);
  const drift = lambda * dt;
  for (let k = 0; k < STEPS; k++) inc[k] = (counts[k] - drift) * scale;
  return inc;
}

/* =====================================================
 * 3. SIMULATION
 * ===================================================== */

/**
 * @returns {object} grid t, shown paths (first 12) of W, S and X, the
 *   values at every grid time of all paths (for bands), final values,
 *   and the difference between the two schemes at T.
 */
export function simulateProcesses({
  lambda = 100, horizon = 10, paths = 400, seed = 2026, scheme = 'exact',
  gbm = { s0: 100, mu: 0.05, sigma: 0.3 },
  ou = { x0: 400, m: 200, theta: 0.5, sigma: 40 }
} = {}) {
  const uniform = createRandom(seed);
  const dt = horizon / STEPS;
  const t = Array.from({ length: STEPS + 1 }, (_, k) => k * dt);
  const shown = { W: [], S: [], X: [] };
  // all paths at all grid times, row = time
  const allS = Array.from({ length: STEPS + 1 }, () => new Float64Array(paths));
  const allX = Array.from({ length: STEPS + 1 }, () => new Float64Array(paths));
  const finalW = new Float64Array(paths);
  let schemeGapS = 0;
  let schemeGapX = 0;
  let belowZeroEuler = 0;

  const phi = Math.exp(-ou.theta * dt);
  const c = Math.sqrt(-Math.expm1(-2 * ou.theta * dt) / (2 * ou.theta * dt));
  const driftLog = (gbm.mu - gbm.sigma ** 2 / 2);

  for (let j = 0; j < paths; j++) {
    const dW = noiseIncrements(lambda, horizon, uniform);
    let w = 0;
    let sExact = gbm.s0;
    let sEuler = gbm.s0;
    let xExact = ou.x0;
    let xEuler = ou.x0;
    const keep = j < 12;
    const pw = keep ? [0] : null;
    const ps = keep ? [gbm.s0] : null;
    const px = keep ? [ou.x0] : null;
    allS[0][j] = gbm.s0;
    allX[0][j] = ou.x0;
    let eulerNegative = false;

    for (let k = 0; k < STEPS; k++) {
      const d = dW[k];
      w += d;
      sExact = gbm.s0 * Math.exp(driftLog * t[k + 1] + gbm.sigma * w);
      sEuler = sEuler * (1 + gbm.mu * dt + gbm.sigma * d);
      if (sEuler <= 0) eulerNegative = true;
      xExact = ou.m + (xExact - ou.m) * phi + ou.sigma * c * d;
      xEuler = xEuler + ou.theta * (ou.m - xEuler) * dt + ou.sigma * d;
      const s = scheme === 'euler' ? sEuler : sExact;
      const x = scheme === 'euler' ? xEuler : xExact;
      allS[k + 1][j] = s;
      allX[k + 1][j] = x;
      if (keep) { pw.push(w); ps.push(s); px.push(x); }
    }
    finalW[j] = w;
    if (eulerNegative) belowZeroEuler++;
    schemeGapS += Math.abs(sEuler - sExact) / sExact;
    schemeGapX += Math.abs(xEuler - xExact);
    if (keep) { shown.W.push(pw); shown.S.push(ps); shown.X.push(px); }
  }

  return {
    lambda, horizon, paths, seed, scheme, gbm, ou, dt, t, shown, allS, allX, finalW,
    schemeGapS: schemeGapS / paths,
    schemeGapX: schemeGapX / paths,
    belowZeroEuler
  };
}

/* =====================================================
 * 4. SUMMARIES
 * ===================================================== */

export function meanVar(values) {
  const n = values.length;
  let m = 0;
  for (const v of values) m += v;
  m /= n;
  let ss = 0;
  for (const v of values) ss += (v - m) ** 2;
  return { mean: m, variance: ss / (n - 1) };
}

/** Empirical quantile (linear interpolation) of an unsorted array. */
export function quantile(values, p) {
  const s = Float64Array.from(values).sort();
  const h = (s.length - 1) * p;
  const lo = Math.floor(h);
  return s[lo] + (h - lo) * ((s[Math.min(lo + 1, s.length - 1)] ?? s[lo]) - s[lo]);
}

/** Mean, 5% and 95% quantiles of every grid column, on a sub-grid. */
export function bands(columns, every = 5) {
  const out = [];
  for (let k = 0; k < columns.length; k += every) {
    const col = columns[k];
    out.push({ k, mean: meanVar(col).mean, q05: quantile(col, 0.05), q95: quantile(col, 0.95) });
  }
  return out;
}

/**
 * Sample autocorrelation of the OU paths at lag τ = lagSteps·Δt. Each
 * grid column is first standardized with its own mean and standard
 * deviation, so that the remaining drift of the mean towards m does not
 * inflate the correlation; the products are averaged over the columns
 * from `fromStep` on.
 */
export function ouAutocorrelation(columns, lagSteps, fromStep) {
  const standardized = k => {
    const { mean, variance } = meanVar(columns[k]);
    const sd = Math.sqrt(variance);
    return Array.from(columns[k], v => (v - mean) / sd);
  };
  let sum = 0;
  let count = 0;
  for (let k = fromStep; k + lagSteps < columns.length; k += Math.max(1, lagSteps)) {
    const a = standardized(k);
    const b = standardized(k + lagSteps);
    for (let j = 0; j < a.length; j++) sum += a[j] * b[j];
    count += a.length - 1;
  }
  return sum / count;
}
