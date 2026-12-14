/*
 * Statistics-Lab — Homework 10.1 (internal folder: hmw15)
 * Section 05 — Lab: Brownian motion, GBM and OU from the same noise
 */

import { simulateProcesses, gbmTheory, ouTheory, lognormalPdf, normalPdf, meanVar, quantile, bands, ouAutocorrelation, expectedArrivals, MAX_ARRIVALS, STEPS } from './processes.js';
import { renderLineChart, renderHistogram, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { standardNormalCdf } from '../hmw10/sequences.js';
import { histogram, ksStatistic } from '../hmw13/poisson.js';

const PATH_COLORS = ['#67e2c5', '#8ab4ff', '#f28b82', '#c58af9', '#7fd1ae', '#78d9ec', '#ff8bcb', '#9aa0a6'];
const NOISES = [
  { value: '1', label: 'Poisson, λ = 1' },
  { value: '10', label: 'Poisson, λ = 10' },
  { value: '100', label: 'Poisson, λ = 100' },
  { value: '1000', label: 'Poisson, λ = 1000' },
  { value: 'inf', label: 'Gaussian (λ → ∞)' }
];
const Z95 = 1.6448536269514722;
const HORIZON = 10;
const GBM_S0 = 100;
const OU_M = 200;

const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−') : '—');
const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;
const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

/** Ticks for a log10 axis: 1, 2, 5 × 10^k inside [lo, hi] (values in log10). */
function logTicks(lo, hi) {
  const out = [];
  for (let e = Math.floor(lo) - 1; e <= Math.ceil(hi); e++) {
    for (const m of [1, 2, 5]) {
      const v = Math.log10(m) + e;
      if (v >= lo && v <= hi) out.push(v);
    }
  }
  return out;
}
const logFormat = v => {
  const x = 10 ** v;
  return x >= 1000 ? `${Math.round(x / 1000)}k` : x >= 1 ? String(Math.round(x)) : x.toPrecision(1);
};

export function renderHmw15Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw15-lab" aria-labelledby="hmw15-lab-title">

      <div class="panel-label">05 / LAB — ONE NOISE, THREE PROCESSES</div>

      <h2 id="hmw15-lab-title">Brownian Motion, GBM and OU on the Same Random Path</h2>

      <p>
        Each simulated path starts from the Poisson process of Homework 9.1 (arrivals simulated
        from the definition, in tiny slots), turned into the noise M(t) = (N(t) − λt)/√λ on a grid of
        ${STEPS} steps over [0, ${HORIZON}]. The same increments then drive the token price S (GBM, from
        S₀ = ${GBM_S0}) and the server response time X (OU, back towards m = ${OU_M} ms after a spike). The
        Gaussian option replaces M by Brownian motion itself, the limit λ → ∞.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw15-noise">Noise</label>
          <select id="hmw15-noise" class="hmw4-select">
            ${NOISES.map(n => `<option value="${n.value}" ${n.value === '100' ? 'selected' : ''}>${n.label}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw15-scheme">Scheme</label>
          <select id="hmw15-scheme" class="hmw4-select">
            <option value="exact" selected>Exact update</option>
            <option value="euler">Euler–Maruyama</option>
          </select>
        </div>
        ${field('hmw15-paths', 'Paths simulated', 400, 50, 2000, 50)}
        ${field('hmw15-seed', 'Random seed', DEFAULT_SEED, 0, 4294967295, 1)}
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw15-reseed" class="button button-ghost">New random seed</button>
        </div>
      </div>

      <div class="hmw4-controls">
        ${field('hmw15-mu', 'GBM drift μ', 0.05, -0.5, 0.5, 0.01)}
        ${field('hmw15-sigma', 'GBM volatility σ', 0.3, 0.01, 1, 0.01)}
        ${field('hmw15-theta', 'OU reversion speed θ', 0.5, 0.05, 5, 0.05)}
        ${field('hmw15-ou-sigma', 'OU noise σ (ms)', 40, 1, 200, 1)}
        ${field('hmw15-x0', 'OU start X₀ (ms)', 400, 0, 1000, 10)}
      </div>

      <p id="hmw15-status" class="hmw4-status" role="status" aria-live="polite">Simulating…</p>

      <h3>5.1 — The Same Noise, Three Trajectories</h3>

      <p>
        The first eight paths, with the same colour in the three charts: each colour is one
        realisation of the noise, seen through three different dynamics.
      </p>

      <h3 class="hmw7-chart-title">Noise M(t), approximately a Brownian motion W(t)</h3>
      <div class="hmw4-chart" id="hmw15-w-chart"></div>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">GBM: token price S(t), log scale</h3>
          <div class="hmw4-chart" id="hmw15-s-chart"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">OU: response time X(t), ms</h3>
          <div class="hmw4-chart" id="hmw15-x-chart"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${PATH_COLORS[0]}"></i> One colour per noise path</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Theoretical mean; dashed: 90% band of W, or GBM median, or OU stationary 90% band</span>
      </div>

      <h3>5.2 — Mean and Spread Over Time</h3>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">GBM: mean and 5–95% quantiles, log scale</h3>
          <div class="hmw4-chart" id="hmw15-s-band"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">OU: mean and 5–95% quantiles</h3>
          <div class="hmw4-chart" id="hmw15-x-band"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Simulated: mean (solid) and 5%, 95% quantiles (dashed)</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Theory: mean and 90% band (shaded)</span>
      </div>

      <h3>5.3 — Distribution at Time T = ${HORIZON}</h3>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">GBM: S(T) against the lognormal density</h3>
          <div class="hmw4-chart" id="hmw15-s-hist"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">OU: X(T) against the normal density</h3>
          <div class="hmw4-chart" id="hmw15-x-hist"></div>
        </div>
      </div>

      <div class="hmw4-metrics" id="hmw15-metrics"></div>

      <div class="hmw4-interpretation" id="hmw15-interpretation"></div>

    </section>
  `;
}

export function initHmw15Lab() {
  const root = document.getElementById('hmw15-lab');
  if (!root) return () => {};
  const $ = id => document.getElementById(id);
  const noise = $('hmw15-noise');
  const scheme = $('hmw15-scheme');
  const status = $('hmw15-status');
  const inputs = {
    paths: $('hmw15-paths'), seed: $('hmw15-seed'), mu: $('hmw15-mu'), sigma: $('hmw15-sigma'),
    theta: $('hmw15-theta'), ouSigma: $('hmw15-ou-sigma'), x0: $('hmw15-x0')
  };
  const boxes = ['hmw15-w-chart', 'hmw15-s-chart', 'hmw15-x-chart', 'hmw15-s-band', 'hmw15-x-band', 'hmw15-s-hist', 'hmw15-x-hist'].map($);
  const controller = new AbortController();
  const { signal } = controller;
  const widths = new Map();
  let run = null;
  let timer = null;

  function read() {
    const v = Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value.trim() === '' ? NaN : Number(el.value)]));
    if (!Number.isInteger(v.paths) || v.paths < 50 || v.paths > 2000) return 'The number of paths must be a whole number from 50 to 2000.';
    if (!Number.isInteger(v.seed) || v.seed < 0 || v.seed > 4294967295) return 'The seed must be a whole number from 0 to 4294967295.';
    if (!(v.mu >= -0.5 && v.mu <= 0.5)) return 'μ must be between −0.5 and 0.5.';
    if (!(v.sigma >= 0.01 && v.sigma <= 1)) return 'σ of the GBM must be between 0.01 and 1.';
    if (!(v.theta >= 0.05 && v.theta <= 5)) return 'θ must be between 0.05 and 5.';
    if (!(v.ouSigma >= 1 && v.ouSigma <= 200)) return 'σ of the OU must be between 1 and 200 ms.';
    if (!(v.x0 >= 0 && v.x0 <= 1000)) return 'X₀ must be between 0 and 1000 ms.';
    v.lambda = noise.value === 'inf' ? Infinity : Number(noise.value);
    if (Number.isFinite(v.lambda)) {
      const total = expectedArrivals({ lambda: v.lambda, horizon: HORIZON, paths: v.paths });
      if (total > MAX_ARRIVALS) return `That is about ${total.toLocaleString('en-US')} Poisson arrivals; the limit is ${MAX_ARRIVALS.toLocaleString('en-US')}. With λ = 1000 use at most 300 paths.`;
    }
    return v;
  }

  function schedule() {
    clearTimeout(timer);
    const v = read();
    if (typeof v === 'string') { status.textContent = v; return; }
    status.textContent = 'Simulating…';
    timer = setTimeout(() => simulate(v), 40);
  }

  function simulate(v) {
    const t0 = performance.now();
    run = simulateProcesses({
      lambda: v.lambda, horizon: HORIZON, paths: v.paths, seed: v.seed, scheme: scheme.value,
      gbm: { s0: GBM_S0, mu: v.mu, sigma: v.sigma },
      ou: { x0: v.x0, m: OU_M, theta: v.theta, sigma: v.ouSigma }
    });
    const ms = performance.now() - t0;
    run.sBands = bands(run.allS);
    run.xBands = bands(run.allX);
    const noiseText = Number.isFinite(run.lambda)
      ? `Poisson noise, λ = ${run.lambda} (about ${Math.round(run.lambda * HORIZON * run.paths).toLocaleString('en-US')} arrivals, jumps of 1/√λ = ${fmt(1 / Math.sqrt(run.lambda), 3)})`
      : 'Gaussian noise';
    status.textContent = `${noiseText}, ${scheme.value === 'exact' ? 'exact update' : 'Euler–Maruyama'}, ${run.paths.toLocaleString('en-US')} paths of ${STEPS} steps, in ${ms.toFixed(0)} ms.`;
    numbers();
    drawAll();
  }

  /* ---------- numbers ---------- */

  function numbers() {
    const T = HORIZON;
    const g = gbmTheory(run.gbm);
    const o = ouTheory(run.ou);
    const sT = run.allS[STEPS];
    const xT = run.allX[STEPS];
    const w = meanVar(run.finalW);
    const sortedW = Float64Array.from(run.finalW).sort();
    const ksW = ksStatistic(sortedW, v => standardNormalCdf(v / Math.sqrt(T)));
    const s = meanVar(sT);
    const medianS = quantile(sT, 0.5);
    const belowS0 = sT.filter(v => v < run.gbm.s0).length / sT.length;
    const belowTheory = standardNormalCdf(-(run.gbm.mu - run.gbm.sigma ** 2 / 2) * Math.sqrt(T) / run.gbm.sigma);
    const x = meanVar(xT);
    // autocorrelation at lag 1 time unit, after 2 half-lives have passed
    const lagSteps = Math.round(STEPS / T);
    const from = Math.min(STEPS - lagSteps - 1, Math.round(2 * o.halfLife * STEPS / T));
    const ac = ouAutocorrelation(run.allX, lagSteps, Math.max(0, from));
    run.summary = { w, ksW, s, medianS, belowS0, belowTheory, x, ac, g, o };

    $('hmw15-metrics').innerHTML = [
      metric(`VAR OF THE NOISE AT T (THEORY ${T})`, fmt(w.variance, 2)),
      metric('KS DISTANCE OF M(T) TO N(0, T)', fmt(ksW, 3)),
      metric(`MEAN OF S(T) (THEORY ${fmt(g.mean(T), 1)})`, fmt(s.mean, 1)),
      metric(`MEDIAN OF S(T) (THEORY ${fmt(g.median(T), 1)})`, fmt(medianS, 1)),
      metric(`SHARE WITH S(T) < S₀ (THEORY ${fmt(100 * belowTheory, 1)}%)`, `${fmt(100 * belowS0, 1)}%`),
      metric(`MEAN OF X(T), MS (THEORY ${fmt(o.mean(T), 1)})`, fmt(x.mean, 1)),
      metric(`SD OF X(T), MS (THEORY ${fmt(Math.sqrt(o.variance(T)), 1)})`, fmt(Math.sqrt(x.variance), 1)),
      metric(`OU CORRELATION AT LAG 1 (e^−θ = ${fmt(Math.exp(-run.ou.theta), 3)})`, fmt(ac, 3)),
      metric('EULER VS EXACT AT T, GBM', `${fmt(100 * run.schemeGapS, 2)}%`),
      metric('EULER VS EXACT AT T, OU', `${fmt(run.schemeGapX, 2)} ms`)
    ].join('');

    const lam = run.lambda;
    const ps = [];
    ps.push(Number.isFinite(lam)
      ? `<strong>Poisson noise with λ = ${lam}.</strong> M(t) climbs in jumps of 1/√λ = ${fmt(1 / Math.sqrt(lam), 3)} and falls
         linearly between them, at slope −√λ. It has the mean 0 and the variance t of a Brownian motion
         (here ${fmt(w.variance, 2)} at T = ${T}), but ${lam <= 10 ? 'its jumps are clearly visible, and M(T) is still far from normal (KS distance ' + fmt(ksW, 3) + '): the paths of S and X inherit the jumps.' : `its jumps are already small: M(T) is close to N(0, T) (KS distance ${fmt(ksW, 3)}), and the paths look continuous at this scale.`}
         As λ grows, M converges to a Brownian motion, and S and X converge to the GBM and the OU process.`
      : `<strong>Gaussian noise.</strong> The increments are √Δt·Z with Z standard normal: a Brownian motion sampled on the grid. With the
         exact update, the simulated S and X have exactly the laws of section 03 and 04 at every grid time.`);
    ps.push(`<strong>GBM: multiplicative, always positive, skewed.</strong> The mean of S(T) is ${fmt(s.mean, 1)} against
      S₀e<sup>μT</sup> = ${fmt(g.mean(T), 1)}, but the median is only ${fmt(medianS, 1)} (theory S₀e<sup>(μ−σ²/2)T</sup> = ${fmt(g.median(T), 1)}):
      a few paths that grow a lot pull the mean up, while the typical path ${run.gbm.mu < run.gbm.sigma ** 2 / 2 ? 'loses value, because μ < σ²/2' : 'grows more slowly than the mean'}.
      ${fmt(100 * belowS0, 1)}% of the paths end below S₀ (theory ${fmt(100 * belowTheory, 1)}%). The spread keeps growing: the 90% band
      widens like e<sup>±1.645σ√t</sup>, without limit.`);
    ps.push(`<strong>OU: additive, mean-reverting, stationary.</strong> From X₀ = ${fmt(run.ou.x0, 0)} ms the mean returns towards
      m = ${OU_M} ms with half-life ln 2/θ = ${fmt(o.halfLife, 2)}, and the spread stops growing at the stationary standard deviation
      σ/√(2θ) = ${fmt(o.stationarySd, 1)} ms: at T the simulated standard deviation is ${fmt(Math.sqrt(x.variance), 1)} ms. The process
      forgets its past exponentially: the correlation between X(t) and X(t + 1) is ${fmt(ac, 3)}, against e<sup>−θ</sup> = ${fmt(Math.exp(-run.ou.theta), 3)}.
      A spike in response time is absorbed; a shock to the token price is never undone.`);
    ps.push(`<strong>The two schemes.</strong> On the same noise, Euler–Maruyama differs from the exact update at T by
      ${fmt(100 * run.schemeGapS, 2)}% for the price and ${fmt(run.schemeGapX, 2)} ms for the response time, on average: the error of
      the discretization with Δt = ${fmt(run.dt, 3)}. For the OU process the exact update replaces 1 − θΔt with e<sup>−θΔt</sup>; for the
      GBM it uses the closed form, which keeps S positive${run.belowZeroEuler ? `, while Euler went to zero or below on ${run.belowZeroEuler} paths` : ''}.`);
    $('hmw15-interpretation').innerHTML = ps.map(p => `<p>${p}</p>`).join('');
  }

  /* ---------- charts ---------- */

  function drawAll() {
    boxes.forEach(b => widths.set(b, b.clientWidth));
    const T = HORIZON;
    const t = run.t;
    const every = 2;
    const pick = arr => arr.filter((_, k) => k % every === 0 || k === arr.length - 1);
    const ts = pick(t);
    const { g, o } = run.summary;
    const grid = Array.from({ length: 101 }, (_, i) => (T * i) / 100);
    const shownN = 8;

    // Noise
    const wPaths = run.shown.W.slice(0, shownN);
    const wMax = Math.max(Z95 * Math.sqrt(T) * 1.25, ...wPaths.flat().map(Math.abs)) * 1.05;
    boxes[0].innerHTML = renderLineChart({
      width: boxes[0].clientWidth, height: 260, title: 'Eight paths of the noise M(t)',
      xLabel: 'Time t', yLabel: 'M(t)', xDomain: [0, T], yDomain: [-wMax, wMax],
      lines: [
        { points: grid.map(s => [s, Z95 * Math.sqrt(s)]), color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: grid.map(s => [s, -Z95 * Math.sqrt(s)]), color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        ...wPaths.map((p, i) => ({ points: pick(p).map((v, k) => [ts[k], v]), color: PATH_COLORS[i], width: 1.3, opacity: 0.85 }))
      ]
    });

    // GBM paths, log10 scale
    const sPaths = run.shown.S.slice(0, shownN);
    const sVals = sPaths.flat();
    const sLo = Math.log10(Math.max(1e-3, Math.min(...sVals, g.quantile(T, -2.5)))) - 0.05;
    const sHi = Math.log10(Math.max(...sVals, g.quantile(T, 2.5))) + 0.05;
    boxes[1].innerHTML = renderLineChart({
      width: boxes[1].clientWidth, height: 300, title: 'Eight GBM paths, log scale',
      xLabel: 'Time t', yLabel: 'S(t)', xDomain: [0, T], yDomain: [sLo, sHi],
      yTicks: logTicks(sLo, sHi), yFormat: logFormat,
      lines: [
        { points: grid.map(s => [s, Math.log10(g.median(s))]), color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: grid.map(s => [s, Math.log10(g.mean(s))]), color: CHART_COLORS.theory, width: 2 },
        ...sPaths.map((p, i) => ({ points: pick(p).map((v, k) => [ts[k], Math.log10(Math.max(v, 1e-3))]), color: PATH_COLORS[i], width: 1.3, opacity: 0.85 }))
      ]
    });

    // OU paths
    const xPaths = run.shown.X.slice(0, shownN);
    const xVals = xPaths.flat();
    const xLo = Math.min(...xVals, OU_M - 2.5 * o.stationarySd);
    const xHi = Math.max(...xVals, OU_M + 2.5 * o.stationarySd, run.ou.x0);
    const pad = (xHi - xLo) * 0.05;
    boxes[2].innerHTML = renderLineChart({
      width: boxes[2].clientWidth, height: 300, title: 'Eight OU paths',
      xLabel: 'Time t', yLabel: 'X(t) (ms)', xDomain: [0, T], yDomain: [xLo - pad, xHi + pad],
      lines: [
        { points: [[0, OU_M + Z95 * o.stationarySd], [T, OU_M + Z95 * o.stationarySd]], color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: [[0, OU_M - Z95 * o.stationarySd], [T, OU_M - Z95 * o.stationarySd]], color: CHART_COLORS.theory, width: 1.2, dash: '5 4' },
        { points: grid.map(s => [s, o.mean(s)]), color: CHART_COLORS.theory, width: 2 },
        ...xPaths.map((p, i) => ({ points: pick(p).map((v, k) => [ts[k], v]), color: PATH_COLORS[i], width: 1.3, opacity: 0.85 }))
      ]
    });

    // Bands
    const sb = run.sBands;
    const tb = k => run.t[k];
    const lg = v => Math.log10(Math.max(v, 1e-3));
    const bLo = Math.min(lg(g.quantile(T, -Z95)), ...sb.map(b => lg(b.q05))) - 0.05;
    const bHi = Math.max(lg(g.quantile(T, Z95)), lg(g.mean(T)), ...sb.map(b => lg(b.q95))) + 0.05;
    boxes[3].innerHTML = renderLineChart({
      width: boxes[3].clientWidth, height: 280, title: 'GBM: simulated mean and quantiles against the theory, log scale',
      xLabel: 'Time t', yLabel: 'S(t)', xDomain: [0, T], yDomain: [bLo, bHi],
      yTicks: logTicks(bLo, bHi), yFormat: logFormat,
      band: { points: grid.map(s => [s, lg(g.quantile(s, -Z95)), lg(g.quantile(s, Z95))]), color: CHART_COLORS.theory, opacity: 0.16 },
      lines: [
        { points: grid.map(s => [s, lg(g.mean(s))]), color: CHART_COLORS.theory, width: 2.4 },
        { points: sb.map(b => [tb(b.k), lg(b.mean)]), color: CHART_COLORS.path, width: 1.8 },
        { points: sb.map(b => [tb(b.k), lg(b.q05)]), color: CHART_COLORS.path, width: 1.3, dash: '5 4' },
        { points: sb.map(b => [tb(b.k), lg(b.q95)]), color: CHART_COLORS.path, width: 1.3, dash: '5 4' }
      ]
    });

    const xb = run.xBands;
    const yLo = Math.min(...xb.map(b => b.q05), ...grid.map(s => o.quantile(s, -Z95)));
    const yHi = Math.max(...xb.map(b => b.q95), ...grid.map(s => o.quantile(s, Z95)), run.ou.x0);
    const p2 = (yHi - yLo) * 0.05;
    boxes[4].innerHTML = renderLineChart({
      width: boxes[4].clientWidth, height: 280, title: 'OU: simulated mean and quantiles against the theory',
      xLabel: 'Time t', yLabel: 'X(t) (ms)', xDomain: [0, T], yDomain: [yLo - p2, yHi + p2],
      band: { points: grid.map(s => [s, o.quantile(s, -Z95), o.quantile(s, Z95)]), color: CHART_COLORS.theory, opacity: 0.16 },
      lines: [
        { points: grid.map(s => [s, o.mean(s)]), color: CHART_COLORS.theory, width: 2.4 },
        { points: xb.map(b => [tb(b.k), b.mean]), color: CHART_COLORS.path, width: 1.8 },
        { points: xb.map(b => [tb(b.k), b.q05]), color: CHART_COLORS.path, width: 1.3, dash: '5 4' },
        { points: xb.map(b => [tb(b.k), b.q95]), color: CHART_COLORS.path, width: 1.3, dash: '5 4' }
      ]
    });

    // Histograms at T
    const sT = Array.from(run.allS[STEPS]);
    const hHi = Math.min(quantile(sT, 0.98), g.quantile(T, 2.2));
    const sGrid = Array.from({ length: 201 }, (_, i) => (hHi * (i + 0.5)) / 201);
    boxes[5].innerHTML = renderHistogram({
      width: boxes[5].clientWidth, height: 260, title: 'Histogram of S(T) with the lognormal density',
      xLabel: 'S(T) (values above the 98th percentile not shown)', bins: histogram(sT, 0, hHi, 30), xDomain: [0, hHi],
      curve: sGrid.map(x => [x, lognormalPdf(x, g.logMean(T), g.logSd(T))]),
      markers: [{ x: g.median(T), color: CHART_COLORS.title, dash: '2 4' }]
    });
    const xT = Array.from(run.allX[STEPS]);
    const sdT = Math.sqrt(o.variance(T));
    const lo = Math.min(quantile(xT, 0.005), o.mean(T) - 4 * sdT);
    const hi = Math.max(quantile(xT, 0.995), o.mean(T) + 4 * sdT);
    const xGrid = Array.from({ length: 201 }, (_, i) => lo + ((hi - lo) * i) / 200);
    boxes[6].innerHTML = renderHistogram({
      width: boxes[6].clientWidth, height: 260, title: 'Histogram of X(T) with the normal density',
      xLabel: 'X(T) (ms)', bins: histogram(xT, lo, hi, 30), xDomain: [lo, hi],
      curve: xGrid.map(x => [x, normalPdf(x, o.mean(T), sdT)]),
      markers: [{ x: o.mean(T), color: CHART_COLORS.title, dash: '2 4' }]
    });
  }

  noise.addEventListener('change', schedule, { signal });
  scheme.addEventListener('change', schedule, { signal });
  Object.values(inputs).forEach(el => el.addEventListener('input', schedule, { signal }));
  $('hmw15-reseed').addEventListener('click', () => {
    inputs.seed.value = String(Math.floor(Math.random() * 4294967296));
    schedule();
  }, { signal });

  const observer = new ResizeObserver(() => {
    if (run && boxes.some(b => Math.abs(b.clientWidth - (widths.get(b) ?? 0)) > 4)) drawAll();
  });
  boxes.forEach(b => observer.observe(b));

  schedule();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
