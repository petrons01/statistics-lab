/*
 * Statistics-Lab — Homework 9.1 (internal folder: hmw13)
 * Three ways to simulate a Poisson process of rate λ
 *
 * slots        From the definition. Time is cut into slots of width Δ;
 *              each slot holds an arrival with probability p = λΔ,
 *              independently of the others. Nothing exponential is
 *              used: the exponential and Gamma laws must emerge as
 *              Δ → 0. Instead of tossing the coin of every empty slot,
 *              the program draws how many empty slots come before the
 *              next arrival, which for independent coins is geometric:
 *              P(K = k) = (1 − p)^k p. The result has exactly the same
 *              distribution as tossing every slot, only faster.
 * uniform      N ~ Poisson(λL) arrivals in each block of length L, placed
 *              uniformly at random in the block and sorted (the
 *              conditional uniformity of the arrival times).
 * exponential  Arrival times as cumulative sums of Exp(λ) gaps. Using it
 *              to "verify" that the gaps are exponential is circular:
 *              it is here only for comparison.
 *
 * Every path is simulated until it has at least N_MAX arrivals and has
 * reached the horizon T, so that T_1, …, T_N_MAX and S_1, …, S_N_MAX are
 * observed on every path, with no selection effect.
 */

import { createRandom } from '../hmw4/random.js';

export const N_MAX = 50;
export const ARRIVAL_ORDERS = [1, 2, 3, 5, 10, 20, 50];
export const SLOT_PROBABILITIES = [0.1, 0.01, 0.001, 0.0001];
export const MAX_ARRIVALS = 2_000_000;

export const METHODS = Object.freeze([
  { id: 'slots', label: 'From the definition: tiny slots' },
  { id: 'uniform', label: 'Poisson counts + uniform times' },
  { id: 'exponential', label: 'Sums of exponential gaps' }
]);

/** Expected number of arrivals the run will generate. */
export const expectedArrivals = ({ lambda, horizon, paths }) => paths * (Math.max(lambda * horizon, N_MAX) + 3);

/** One Poisson(μ) count by inversion, for μ ≤ 30. */
function poissonCount(mu, uniform) {
  const u = uniform();
  let k = 0;
  let p = Math.exp(-mu);
  let cdf = p;
  while (u > cdf && k < 1000) {
    k++;
    p *= mu / k;
    cdf += p;
  }
  return k;
}

/**
 * Arrival times of one path, until at least minCount arrivals and the
 * horizon are reached. Exported for Homework 10.1, which drives
 * Brownian-type processes with this Poisson noise (minCount = 0).
 */
export function simulatePath(method, lambda, horizon, slotP, uniform, minCount = N_MAX) {
  const times = [];
  const enough = () => times.length >= minCount && times.length > 0 && times[times.length - 1] >= horizon;

  if (method === 'slots') {
    const delta = slotP / lambda;
    const logQ = Math.log1p(-slotP);
    let slot = -1;                                  // index of the last arrival's slot
    while (!enough()) {
      // empty slots before the next arrival: geometric by inversion
      const k = Math.floor(Math.log(1 - uniform()) / logQ);
      slot += k + 1;
      times.push((slot + 0.5) * delta);             // middle of the slot
    }
  } else if (method === 'uniform') {
    const block = 30 / lambda;                      // λL = 30 per block
    let start = 0;
    // Blocks are added in time order, so once the last block ends after
    // the horizon and N_MAX arrivals are known, nothing earlier is missing.
    while (!(times.length >= minCount && start >= horizon)) {
      const count = poissonCount(30, uniform);
      const local = Array.from({ length: count }, () => start + block * uniform()).sort((x, y) => x - y);
      times.push(...local);
      start += block;
    }
  } else {
    let t = 0;
    while (!enough()) {
      t += -Math.log(1 - uniform()) / lambda;
      times.push(t);
    }
  }
  return times;
}

/**
 * Runs `paths` independent paths and extracts what the three labs use.
 */
export function simulatePoisson({ method = 'slots', lambda = 2, horizon = 60, paths = 1000, slotP = 0.001, seed = 2026 } = {}) {
  const uniform = createRandom(seed);
  const shown = [];
  const counts = new Array(paths);
  const gaps = [];
  const lagPairs = [];
  const arrivals = Object.fromEntries(ARRIVAL_ORDERS.map(n => [n, new Array(paths)]));
  // N(n/λ) for each n shown: the count at the mean time of the n-th arrival
  const countsAtMean = Object.fromEntries(ARRIVAL_ORDERS.map(n => [n, new Array(paths)]));

  for (let j = 0; j < paths; j++) {
    const times = simulatePath(method, lambda, horizon, slotP, uniform);
    // N(T): arrivals up to the horizon
    let c = 0;
    while (c < times.length && times[c] <= horizon) c++;
    counts[j] = c;
    for (let k = 0; k < N_MAX; k++) {
      const g = times[k] - (k ? times[k - 1] : 0);
      gaps.push(g);
      if (k) lagPairs.push([gaps[gaps.length - 2], g]);
    }
    for (const n of ARRIVAL_ORDERS) {
      arrivals[n][j] = times[n - 1];
      const t = n / lambda;
      let k = 0;
      while (k < times.length && times[k] <= t) k++;
      countsAtMean[n][j] = k;
    }
    if (j < 20) shown.push(times.slice(0, c + 1));
  }
  return { method, lambda, horizon, paths, slotP, seed, shown, counts, gaps, lagPairs, arrivals, countsAtMean };
}
