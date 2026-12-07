/*
 * Statistics-Lab — Homework 9.1 (internal folder: hmw13)
 * Sections 04–06 — One simulation, three views
 *
 * 04 controls, paths of N(t) and the distribution of N(T)
 * 05 interarrival times against Exp(λ)
 * 06 arrival times S_n against Gamma(n, λ)
 */

import { METHODS, ARRIVAL_ORDERS, SLOT_PROBABILITIES, N_MAX, MAX_ARRIVALS, expectedArrivals, simulatePoisson } from './simulation.js';
import { expPdf, expCdf, gammaPdf, erlangCdf, poissonPmf, ksStatistic, ksPValue, meanVar, histogram, lagCorrelation } from './poisson.js';
import { renderLineChart, renderHistogram, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { standardNormalCdf } from '../hmw10/sequences.js';

const NORMAL_COLOR = '#c58af9';
const PATH_COLORS = ['#67e2c5', '#8ab4ff', '#f28b82', '#c58af9', '#7fd1ae'];

const ordinal = n => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
const fmt = (v, d = 3) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−') : '—');
const pFmt = p => (p < 1e-4 ? '< 0.0001' : p.toFixed(4));
const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;

const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

/* =====================================================
 * 1. RENDER
 * ===================================================== */

export function renderHmw13Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw13-lab" aria-labelledby="hmw13-lab-title">

      <div class="panel-label">04 / LAB — SIMULATING THE LOGIN ATTEMPTS</div>

      <h2 id="hmw13-lab-title">Failed Logins as a Poisson Process</h2>

      <p>
        Failed login attempts reach an authentication server at an average rate of λ per minute,
        independently of each other. Each simulated path is one observation window of T minutes,
        continued if needed until the ${N_MAX}th attempt, so that the first ${N_MAX} gaps and arrival
        times are observed on every path. Sections 05 and 06 analyse the same simulation.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw13-method">Simulation method</label>
          <select id="hmw13-method" class="hmw4-select">
            ${METHODS.map((m, i) => `<option value="${m.id}" ${i === 0 ? 'selected' : ''}>${m.label}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw13-slot">Slot probability p = λΔ</label>
          <select id="hmw13-slot" class="hmw4-select">
            ${SLOT_PROBABILITIES.map(p => `<option value="${p}" ${p === 0.001 ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        ${field('hmw13-lambda', 'Rate λ (attempts per minute)', 2, 0.1, 20, 0.1)}
        ${field('hmw13-horizon', 'Window T (minutes)', 60, 1, 600, 1)}
        ${field('hmw13-paths', 'Windows simulated m', 1000, 50, 5000, 50)}
        ${field('hmw13-seed', 'Random seed', DEFAULT_SEED, 0, 4294967295, 1)}
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw13-reseed" class="button button-ghost">New random seed</button>
        </div>
      </div>

      <p id="hmw13-status" class="hmw4-status" role="status" aria-live="polite">Simulating…</p>

      <h3>4.1 — Paths of the Counting Process</h3>

      <p>
        Twenty paths of N(t), the number of attempts up to minute t. Each one is a staircase that
        climbs by 1 at every attempt; all of them follow the line λt, the mean E[N(t)], with
        fluctuations of order √(λt).
      </p>

      <div class="hmw4-chart" id="hmw13-paths-chart"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${PATH_COLORS[0]}"></i> Simulated paths of N(t)</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Mean λt (dashed: λt ± 2√(λt))</span>
      </div>

      <h3>4.2 — The Number of Attempts in the Window</h3>

      <div class="hmw4-chart" id="hmw13-count-chart"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Share of windows with N(T) = k</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Poisson(λT) probabilities</span>
      </div>

      <div class="hmw4-metrics" id="hmw13-count-metrics"></div>

    </section>


    <section class="panel hmw4-lab" id="hmw13-gaps" aria-labelledby="hmw13-gaps-title">

      <div class="panel-label">05 / INTERARRIVAL TIMES</div>

      <h2 id="hmw13-gaps-title">The Gaps Between Attempts Are Exp(λ)</h2>

      <p>
        The gaps T<sub>1</sub>, …, T<sub>${N_MAX}</sub> of all the paths, pooled: section 03 proves
        they are independent with the same Exp(λ) law, so pooling them is legitimate, and the lag
        correlation below checks the independence of consecutive gaps.
      </p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Histogram and density λe<sup>−λt</sup></h3>
          <div class="hmw4-chart" id="hmw13-gap-hist"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Empirical and theoretical CDF</h3>
          <div class="hmw4-chart" id="hmw13-gap-cdf"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Simulated gaps</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Exp(λ): density and CDF 1 − exp(−λt)</span>
      </div>

      <div class="hmw4-metrics" id="hmw13-gap-metrics"></div>

      <div class="hmw4-interpretation" id="hmw13-gap-interpretation"></div>

    </section>


    <section class="panel hmw4-lab" id="hmw13-arrivals" aria-labelledby="hmw13-arrivals-title">

      <div class="panel-label">06 / ARRIVAL TIMES</div>

      <h2 id="hmw13-arrivals-title">The n-th Attempt Arrives at a Gamma(n, λ) Time</h2>

      <p>
        S<sub>n</sub> is the minute of the n-th attempt: think of an account locked after n failed
        logins, and S<sub>n</sub> is the time of the lockout. There is one value per path.
      </p>

      <div class="hmw4-segmented hmw4-segmented-small" role="radiogroup" aria-label="Arrival number n">
        ${ARRIVAL_ORDERS.map(n => `
          <label class="hmw4-segment">
            <input type="radio" name="hmw13-order" value="${n}" ${n === 5 ? 'checked' : ''} />
            <span>n = ${n}</span>
          </label>`).join('')}
      </div>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Histogram and Gamma(n, λ) density</h3>
          <div class="hmw4-chart" id="hmw13-arr-hist"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Empirical CDF, Erlang CDF and normal approximation</h3>
          <div class="hmw4-chart" id="hmw13-arr-cdf"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Simulated Sₙ</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Gamma(n, λ)</span>
        <span><i style="background:${NORMAL_COLOR}"></i> Normal N(n/λ, n/λ²) (dashed)</span>
      </div>

      <div class="hmw4-metrics" id="hmw13-arr-metrics"></div>

      <div class="hmw4-interpretation" id="hmw13-arr-interpretation"></div>

    </section>
  `;
}

/* =====================================================
 * 2. BEHAVIOUR
 * ===================================================== */

/** The empirical CDF of sorted values, evaluated on a grid. */
function ecdfOnGrid(sorted, lo, hi, points = 300) {
  const out = [];
  let i = 0;
  for (let j = 0; j <= points; j++) {
    const t = lo + ((hi - lo) * j) / points;
    while (i < sorted.length && sorted[i] <= t) i++;
    out.push([t, i / sorted.length]);
  }
  return out;
}

/** The empirical CDF as an exact staircase, for small samples. */
function ecdfSteps(sorted, lo, hi) {
  const out = [[lo, 0]];
  sorted.forEach((v, i) => { out.push([v, i / sorted.length], [v, (i + 1) / sorted.length]); });
  out.push([hi, 1]);
  return out;
}

export function initHmw13Lab() {
  const root = document.getElementById('hmw13-lab');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const method = $('hmw13-method');
  const slot = $('hmw13-slot');
  const inputs = { lambda: $('hmw13-lambda'), horizon: $('hmw13-horizon'), paths: $('hmw13-paths'), seed: $('hmw13-seed') };
  const status = $('hmw13-status');
  const boxes = ['hmw13-paths-chart', 'hmw13-count-chart', 'hmw13-gap-hist', 'hmw13-gap-cdf', 'hmw13-arr-hist', 'hmw13-arr-cdf'].map($);

  const controller = new AbortController();
  const { signal } = controller;
  let run = null;
  let derived = null;
  let timer = null;
  const widths = new Map();

  const order = () => Number(document.querySelector('input[name="hmw13-order"]:checked')?.value ?? 5);

  function read() {
    const v = Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value.trim() === '' ? NaN : Number(el.value)]));
    if (!(v.lambda >= 0.1 && v.lambda <= 20)) return 'λ must be between 0.1 and 20 attempts per minute.';
    if (!(v.horizon >= 1 && v.horizon <= 600)) return 'The window T must be between 1 and 600 minutes.';
    if (!Number.isInteger(v.paths) || v.paths < 50 || v.paths > 5000) return 'The number of windows m must be a whole number from 50 to 5000.';
    if (!Number.isInteger(v.seed) || v.seed < 0 || v.seed > 4294967295) return 'The seed must be a whole number from 0 to 4294967295.';
    const total = expectedArrivals(v);
    if (total > MAX_ARRIVALS) return `That is about ${Math.round(total).toLocaleString('en-US')} attempts to simulate; the limit is ${MAX_ARRIVALS.toLocaleString('en-US')}. Reduce λT or m.`;
    return v;
  }

  function schedule() {
    clearTimeout(timer);
    slot.disabled = method.value !== 'slots';
    const v = read();
    if (typeof v === 'string') { status.textContent = v; return; }
    status.textContent = 'Simulating…';
    timer = setTimeout(() => simulate(v), 40);
  }

  function simulate(v) {
    const t0 = performance.now();
    run = simulatePoisson({ method: method.value, lambda: v.lambda, horizon: v.horizon, paths: v.paths, slotP: Number(slot.value), seed: v.seed });
    const ms = performance.now() - t0;
    const sortedGaps = Float64Array.from(run.gaps).sort();
    derived = { sortedGaps, sortedArrivals: {} };
    for (const n of ARRIVAL_ORDERS) derived.sortedArrivals[n] = Float64Array.from(run.arrivals[n]).sort();

    const m = METHODS.find(x => x.id === run.method);
    const delta = run.slotP / run.lambda;
    status.textContent = `${m.label}${run.method === 'slots' ? ` (Δ = ${Number((60 * delta).toPrecision(3))} s)` : ''}: ${run.paths.toLocaleString('en-US')} windows, ${run.gaps.length.toLocaleString('en-US')} gaps analysed, in ${ms.toFixed(0)} ms.`;

    countNumbers();
    gapNumbers();
    arrivalNumbers();
    drawAll();
  }

  /* ---------- 04: counts ---------- */

  function countNumbers() {
    const mu = run.lambda * run.horizon;
    const mv = meanVar(run.counts);
    // how often a window falls outside the band λT ± 2√(λT): empirical and exact
    const lo = mu - 2 * Math.sqrt(mu);
    const hi = mu + 2 * Math.sqrt(mu);
    const outside = run.counts.filter(c => c < lo || c > hi).length / run.paths;
    let inside = 0;
    for (let k = Math.max(0, Math.ceil(lo)); k <= Math.floor(hi); k++) inside += poissonPmf(k, mu);
    $('hmw13-count-metrics').innerHTML = [
      metric(`MEAN OF N(T) (λT = ${fmt(mu, 2)})`, fmt(mv.mean, 2)),
      metric(`VARIANCE OF N(T) (λT = ${fmt(mu, 2)})`, fmt(mv.variance, 2)),
      metric(`WINDOWS OUTSIDE λT ± 2√(λT) (POISSON: ${(100 * (1 - inside)).toFixed(1)}%)`, `${(100 * outside).toFixed(1)}%`)
    ].join('');
  }

  /* ---------- 05: gaps ---------- */

  function gapNumbers() {
    const { lambda } = run;
    const g = derived.sortedGaps;
    const mv = meanVar(run.gaps);
    const d = ksStatistic(g, t => expCdf(t, lambda));
    const p = ksPValue(d, g.length);
    // memorylessness: P(T > s + t | T > s) with s = t = 1/λ
    const s = 1 / lambda;
    const over = x => g.length - upperBound(g, x);
    const memory = over(2 * s) / over(s);
    const lag = lagCorrelation(run.lagPairs);
    derived.gap = { d, p, memory, lag, mv };

    $('hmw13-gap-metrics').innerHTML = [
      metric(`MEAN GAP, MIN (1/λ = ${fmt(1 / lambda, 4)})`, fmt(mv.mean, 4)),
      metric(`VARIANCE (1/λ² = ${fmt(1 / lambda ** 2, 4)})`, fmt(mv.variance, 4)),
      metric('KS DISTANCE D', fmt(d, 4)),
      metric('KS p-VALUE', pFmt(p)),
      metric(`P(T > 2/λ | T > 1/λ) (e⁻¹ = ${fmt(Math.exp(-1), 4)})`, fmt(memory, 4)),
      metric('CORRELATION OF CONSECUTIVE GAPS', fmt(lag, 4))
    ].join('');

    const n = g.length;
    const slotNote = run.method === 'slots'
      ? (run.slotP >= 0.1
        ? `<strong>Slots too wide.</strong> With p = λΔ = ${run.slotP}, a gap is Δ times a geometric number of slots: its values sit on a lattice of step Δ and its variance is (1 − p)/λ² = ${fmt((1 - run.slotP) / lambda ** 2, 4)}, not 1/λ². The KS test sees the difference. Make the slots narrower and the geometric law turns into the exponential: P(T > t) = (1 − λΔ)<sup>t/Δ</sup> → e<sup>−λt</sup> as Δ → 0.`
        : `<strong>Nothing exponential was put in.</strong> Each slot of Δ = ${Number((60 * run.slotP / lambda).toPrecision(3))} s had an attempt with probability ${run.slotP}, independently. The exponential law of the gaps emerges, as the theory says, because (1 − λΔ)<sup>t/Δ</sup> → e<sup>−λt</sup>.`)
      : run.method === 'exponential'
        ? '<strong>A circular check.</strong> This method builds the process from exponential gaps, so finding exponential gaps only checks the random generator. The other two methods are the real test.'
        : '<strong>No gaps were drawn.</strong> This method draws only Poisson counts and uniform positions; the exponential gaps are a consequence (section 3.6).';
    $('hmw13-gap-interpretation').innerHTML = [
      slotNote,
      `<strong>The comparison.</strong> The largest distance between the empirical CDF of the ${n.toLocaleString('en-US')} gaps and 1 − e<sup>−λt</sup> is D = ${fmt(d, 4)}; the critical value at 5% is about 1.36/√n = ${fmt(1.36 / Math.sqrt(n), 4)}: ${p < 0.05 ? 'the KS test rejects the exponential law at 5%.' : `p = ${pFmt(p)}, no evidence against the exponential law.`} The sample mean and variance match 1/λ and 1/λ².`,
      `<strong>No memory.</strong> Among the gaps longer than 1/λ, the share longer than 2/λ is ${fmt(memory, 3)}, the same as the unconditional P(T > 1/λ) = e<sup>−1</sup> = ${fmt(Math.exp(-1), 3)}: a quiet minute does not make the next attempt more or less imminent. Consecutive gaps are uncorrelated (${fmt(lag, 3)}), as independence requires.`
    ].map(x => `<p>${x}</p>`).join('');
  }

  /* ---------- 06: arrival times ---------- */

  function arrivalNumbers() {
    const n = order();
    const { lambda, horizon } = run;
    const sorted = derived.sortedArrivals[n];
    const mv = meanVar(Array.from(sorted));
    const d = ksStatistic(sorted, t => erlangCdf(t, n, lambda));
    const p = ksPValue(d, sorted.length);
    // the identity {Sₙ ≤ t} = {N(t) ≥ n}, at t = n/λ (the mean time of the n-th attempt)
    const tLock = n / lambda;
    const empLock = upperBound(sorted, tLock) / sorted.length;
    const empCount = countAtLeast(n);
    const theoLock = erlangCdf(tLock, n, lambda);
    // normal approximation, the CLT for a sum of n gaps
    const normalAt = t => standardNormalCdf((t - n / lambda) / (Math.sqrt(n) / lambda));
    const dNormal = ksStatistic(sorted, normalAt);
    derived.arr = { n, d, p, dNormal };

    $('hmw13-arr-metrics').innerHTML = [
      metric(`MEAN OF Sₙ, MIN (n/λ = ${fmt(n / lambda, 3)})`, fmt(mv.mean, 3)),
      metric(`VARIANCE (n/λ² = ${fmt(n / lambda ** 2, 3)})`, fmt(mv.variance, 3)),
      metric('KS DISTANCE TO GAMMA', fmt(d, 4)),
      metric('KS p-VALUE', pFmt(p)),
      metric('KS DISTANCE TO THE NORMAL', fmt(dNormal, 4)),
      metric(`SHARE WITH Sₙ ≤ n/λ (THEORY ${fmt(theoLock, 4)})`, fmt(empLock, 4))
    ].join('');

    $('hmw13-arr-interpretation').innerHTML = [
      `<strong>The n-th attempt.</strong> S<sub>${n}</sub> is the sum of ${n} independent Exp(λ) gaps, so its
       law is Gamma(${n}, λ), with mean n/λ = ${fmt(n / lambda, 2)} min and variance n/λ² = ${fmt(n / lambda ** 2, 3)}.
       The KS distance is D = ${fmt(d, 4)} on ${sorted.length.toLocaleString('en-US')} paths:
       ${p < 0.05 ? 'the test rejects at 5%.' : `p = ${pFmt(p)}, the simulation agrees with the Gamma law.`}`,
      `<strong>Lockout by the mean time.</strong> In ${fmt(100 * empLock, 1)}% of the paths the ${ordinal(n)} attempt came
       within n/λ = ${fmt(tLock, 2)} minutes; counting attempts instead, ${fmt(100 * empCount, 1)}% of the paths had at
       least ${n} attempts by then: the same number, because "the n-th attempt has arrived by t" and "at least n
       attempts by t" are the same event, {S<sub>n</sub> ≤ t} = {N(t) ≥ n}. The theory gives
       P(N(t) ≥ n) = ${fmt(theoLock, 4)}, the identity behind the first proof of section 3.5.`,
      `<strong>Towards the normal.</strong> For n = 1 the law is the exponential, far from symmetric; as n grows
       the Gamma becomes bell-shaped, as the central limit theorem predicts for a sum of n i.i.d. gaps. The KS
       distance to N(n/λ, n/λ²) is ${fmt(dNormal, 4)}${n >= 20 ? ', already small' : ''}; it shrinks like 1/√n
       because the skewness of Gamma(n, λ) is 2/√n.`
    ].map(x => `<p>${x}</p>`).join('');
  }

  /** Share of paths with at least n attempts by n/λ, counting the attempts. */
  function countAtLeast(n) {
    return run.countsAtMean[n].filter(k => k >= n).length / run.paths;
  }

  /* ---------- charts ---------- */

  function drawAll() {
    drawPaths();
    drawCounts();
    drawGaps();
    drawArrivals();
  }

  function drawPaths() {
    const box = boxes[0];
    widths.set(box, box.clientWidth);
    const { lambda, horizon } = run;
    const lines = run.shown.map((times, j) => {
      const pts = [[0, 0]];
      let c = 0;
      for (const t of times) {
        if (t > horizon) break;
        pts.push([t, c], [t, c + 1]);
        c++;
      }
      pts.push([horizon, c]);
      return { points: pts, color: PATH_COLORS[j % PATH_COLORS.length], width: 1.2, opacity: 0.75 };
    });
    const mu = lambda * horizon;
    const grid = Array.from({ length: 101 }, (_, i) => (horizon * i) / 100);
    const top = Math.max(mu + 3 * Math.sqrt(mu) + 2, ...run.shown.map(t => t.filter(x => x <= horizon).length));
    box.innerHTML = renderLineChart({
      width: box.clientWidth, height: 320,
      title: `Twenty paths of the number of attempts N(t) over ${horizon} minutes`,
      xLabel: 't (minutes)', yLabel: 'N(t)',
      xDomain: [0, horizon], yDomain: [0, top],
      lines: [
        ...lines,
        { points: grid.map(t => [t, Math.max(0, lambda * t - 2 * Math.sqrt(lambda * t))]), color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: grid.map(t => [t, lambda * t + 2 * Math.sqrt(lambda * t)]), color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: [[0, 0], [horizon, mu]], color: CHART_COLORS.theory, width: 2.4 }
      ]
    });
  }

  function drawCounts() {
    const box = boxes[1];
    widths.set(box, box.clientWidth);
    const mu = run.lambda * run.horizon;
    const sd = Math.sqrt(mu);
    const lo = Math.max(0, Math.floor(Math.min(mu - 4.5 * sd, Math.min(...run.counts))) - 1);
    const hi = Math.ceil(Math.max(mu + 4.5 * sd, Math.max(...run.counts))) + 1;
    const freq = new Map();
    run.counts.forEach(c => freq.set(c, (freq.get(c) ?? 0) + 1));
    const bins = [];
    const curve = [];
    for (let k = lo; k <= hi; k++) {
      bins.push({ from: k - 0.5, to: k + 0.5, density: (freq.get(k) ?? 0) / run.paths });
      curve.push([k, poissonPmf(k, mu)]);
    }
    box.innerHTML = renderHistogram({
      width: box.clientWidth, height: 280,
      title: `Distribution of the number of attempts in ${run.horizon} minutes, against Poisson(${fmt(mu, 1)})`,
      xLabel: 'Attempts in the window, k', yLabel: 'Probability',
      bins, xDomain: [lo - 0.5, hi + 0.5], curve,
      markers: [{ x: mu, color: CHART_COLORS.title, dash: '2 4' }]
    });
  }

  function drawGaps() {
    const { lambda } = run;
    const g = derived.sortedGaps;
    const hi = Math.min(g[g.length - 1], 6 / lambda);
    const histBox = boxes[2];
    widths.set(histBox, histBox.clientWidth);
    const grid = Array.from({ length: 201 }, (_, i) => (hi * i) / 200);
    histBox.innerHTML = renderHistogram({
      width: histBox.clientWidth, height: 280,
      title: 'Histogram of the gaps between attempts, with the exponential density',
      xLabel: 'Gap (minutes)', bins: histogram(g, 0, hi, 40), xDomain: [0, hi],
      curve: grid.map(t => [t, expPdf(t, lambda)]),
      markers: [{ x: 1 / lambda, color: CHART_COLORS.title, dash: '2 4' }]
    });
    const cdfBox = boxes[3];
    widths.set(cdfBox, cdfBox.clientWidth);
    cdfBox.innerHTML = renderLineChart({
      width: cdfBox.clientWidth, height: 280,
      title: 'Empirical CDF of the gaps and the exponential CDF',
      xLabel: 'Gap (minutes)', yLabel: 'P(T ≤ t)',
      xDomain: [0, hi], yDomain: [0, 1],
      lines: [
        { points: grid.map(t => [t, expCdf(t, lambda)]), color: CHART_COLORS.theory, width: 4, opacity: 0.55 },
        { points: ecdfOnGrid(g, 0, hi), color: CHART_COLORS.path, width: 1.6 }
      ]
    });
  }

  function drawArrivals() {
    const n = order();
    const { lambda } = run;
    const s = derived.sortedArrivals[n];
    const mean = n / lambda;
    const sd = Math.sqrt(n) / lambda;
    const lo = Math.max(0, Math.min(s[0], mean - 4 * sd));
    const hi = Math.min(s[s.length - 1], mean + (n === 1 ? 6 : n < 5 ? 5 : 4.5) * sd);
    const grid = Array.from({ length: 201 }, (_, i) => lo + ((hi - lo) * i) / 200);

    const histBox = boxes[4];
    widths.set(histBox, histBox.clientWidth);
    histBox.innerHTML = renderHistogram({
      width: histBox.clientWidth, height: 280,
      title: `Histogram of the time of attempt number ${n}, with the Gamma(${n}, λ) density`,
      xLabel: `Time of attempt ${n} (minutes)`, bins: histogram(s, lo, hi, Math.min(30, Math.max(12, Math.round(2.5 * Math.cbrt(s.length))))), xDomain: [lo, hi],
      curve: grid.map(t => [t, gammaPdf(t, n, lambda)]),
      markers: [{ x: mean, color: CHART_COLORS.title, dash: '2 4' }]
    });

    const cdfBox = boxes[5];
    widths.set(cdfBox, cdfBox.clientWidth);
    cdfBox.innerHTML = renderLineChart({
      width: cdfBox.clientWidth, height: 280,
      title: `Empirical CDF of the time of attempt ${n}, the Erlang CDF and the normal approximation`,
      xLabel: `Time of attempt ${n} (minutes)`, yLabel: `P(S ≤ t)`,
      xDomain: [lo, hi], yDomain: [0, 1],
      lines: [
        { points: grid.map(t => [t, standardNormalCdf((t - mean) / sd)]), color: NORMAL_COLOR, width: 1.4, dash: '6 4' },
        { points: grid.map(t => [t, erlangCdf(t, n, lambda)]), color: CHART_COLORS.theory, width: 4, opacity: 0.55 },
        { points: s.length <= 400 ? ecdfSteps(s, lo, hi) : ecdfOnGrid(s, lo, hi), color: CHART_COLORS.path, width: 1.6 }
      ]
    });
  }

  /* ---------- events ---------- */

  [method, slot].forEach(el => el.addEventListener('change', schedule, { signal }));
  Object.values(inputs).forEach(el => el.addEventListener('input', schedule, { signal }));
  $('hmw13-reseed').addEventListener('click', () => {
    inputs.seed.value = String(Math.floor(Math.random() * 4294967296));
    schedule();
  }, { signal });
  document.querySelectorAll('input[name="hmw13-order"]').forEach(r => r.addEventListener('change', () => {
    if (!run) return;
    arrivalNumbers();
    drawArrivals();
  }, { signal }));

  const observer = new ResizeObserver(() => {
    if (!run) return;
    if (boxes.some(b => Math.abs(b.clientWidth - (widths.get(b) ?? 0)) > 4)) drawAll();
  });
  boxes.forEach(b => observer.observe(b));

  schedule();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}

/** Number of sorted values ≤ x. */
function upperBound(sorted, x) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] <= x) lo = mid + 1; else hi = mid;
  }
  return lo;
}
