/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Section 04 — Lab 1: the four modes on six sequences
 *
 * For the chosen sequence, M = 2,000 paths up to N = 2,047 are
 * simulated, and the four quantities that the four definitions require
 * to vanish are estimated and drawn against their exact values.
 */

import { SEQUENCES, getSequence, simulateModes } from './sequences.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { dot, logTicks, powerLabel, log10Floor, num, sci } from './chart-helpers.js';

const M = 2000;
const N = 2047;               // 2^11 − 1: the typewriter ends a full sweep
const TAIL_AT = 1024;         // where the almost-sure column is read
const EPS_OPTIONS = [0.05, 0.1, 0.2];
const PATH_COLORS = ['#67e2c5', '#8ab4ff', '#f28b82', '#c58af9', '#fdd663'];
const SIM = CHART_COLORS.path;
const THEORY = CHART_COLORS.theory;

/* Values of the four quantities as n → ∞, when they do not vanish */
const NO_LIMIT = {
  rare: { as: '1 (second Borel–Cantelli lemma)' },
  typewriter: { as: '1 (every sweep covers every ω)' },
  spike: { l2: '∞ (E[X<sub>n</sub>²] = n)' },
  flip: { as: 'P(2|Z| &gt; ε)', prob: 'P(2|Z| &gt; ε)', l2: '4 (E[(2Z)²])' }
};

/* What each sequence teaches */
const LESSONS = {
  mean: `<strong>All four quantities vanish.</strong> The sample mean of independent
    coin flips converges to ½ in every sense: E[(X̄<sub>n</sub> − ½)²] = 1/(4n) exactly
    (the L² curve is a straight line of slope −1 on log–log axes), Chebyshev turns this into
    convergence in probability, and the strong law of large numbers gives almost sure
    convergence: on almost every path, after some n the mean never again leaves
    (½ − ε, ½ + ε). This is the reference case for section 05.`,
  rare: `<strong>In probability and in L², but not almost surely.</strong> P(X<sub>n</sub> = 1) = 1/n
    vanishes, so X<sub>n</sub> → 0 in probability and in L². But the events {X<sub>n</sub> = 1}
    are independent and Σ 1/n = ∞, so by the second Borel–Cantelli lemma almost every path takes
    the value 1 infinitely often: P(X<sub>m</sub> = 1 for some m ≥ n) = 1 for every n. The
    simulation can only look up to N = ${N.toLocaleString('en-US')}; within that horizon the exact
    value is 1 − (n − 1)/N, which is the curve it follows, and it tends to 1 for every n as the
    horizon grows. The ones get rarer, but they never stop.`,
  rare2: `<strong>Every mode holds, including almost surely.</strong> The only change from
    Bernoulli(1/n) is the speed: Σ 1/n² &lt; ∞, so by the first Borel–Cantelli lemma almost every
    path has only finitely many ones, and P(some X<sub>m</sub> = 1 with m ≥ n) = 1/n exactly.
    Comparing the two sequences shows that almost sure convergence depends on how fast
    P(|X<sub>n</sub> − X| &gt; ε) vanishes, not only on whether it does.`,
  spike: `<strong>Almost surely, but not in L².</strong> On a fixed path X<sub>n</sub>(ω) = n only
    while n &lt; 1/U(ω), and is 0 forever after: every path converges to 0, and
    P(|X<sub>n</sub>| &gt; ε) = 1/n. Yet E[X<sub>n</sub>²] = n² · (1/n) = n grows without bound (and
    E[X<sub>n</sub>] = 1 for every n). A value that is rare but huge escapes the probability of
    an event and dominates an average: this is why L² convergence is not implied by the other
    modes without a bound on the tails (domination or uniform integrability).`,
  typewriter: `<strong>In probability and in L², but on no path at all.</strong> The window has width
    2<sup>−k</sup> → 0, so P(X<sub>n</sub> = 1) → 0 and E[X<sub>n</sub>²] → 0. But each sweep
    k = 0, 1, 2, … covers the whole of [0, 1): every ω is hit once per sweep, so every path
    takes the value 1 infinitely often and converges for no ω. The almost-sure curve stays at 1
    up to n = 1,024, the start of the last complete sweep in the horizon. Unlike Bernoulli(1/n),
    there is no independence and no randomness across n here: a single U decides everything.`,
  flip: `<strong>Only in distribution.</strong> −Z has the same law as Z, because the normal
    distribution is symmetric: the CDFs coincide and the Lévy distance is 0 (the simulation shows
    only Monte Carlo noise, about 1/√M). But X<sub>n</sub> − Z = −2Z does not shrink:
    P(|X<sub>n</sub> − Z| &gt; ε) = P(2|Z| &gt; ε) and E[(X<sub>n</sub> − Z)²] = 4 for every n.
    Convergence in distribution compares laws, not values: it says nothing about how
    X<sub>n</sub> and X are paired on Ω, and it does not even need them on the same space.`
};

/* =====================================================
 * 1. RENDER
 * ===================================================== */

const chartBlock = (id, title) => `
  <div>
    <h3 class="hmw7-chart-title">${title}</h3>
    <div class="hmw4-chart" id="${id}"></div>
  </div>`;

export function renderHmw10Modes() {
  return `
    <section class="panel hmw4-lab" id="hmw10-modes" aria-labelledby="hmw10-modes-title">

      <div class="panel-label">04 / LAB 1 — FOUR MODES, SIX SEQUENCES</div>

      <h2 id="hmw10-modes-title">Which Quantity Goes to Zero?</h2>

      <p>
        Choose one of the six sequences of section 03. The lab simulates
        ${M.toLocaleString('en-US')} paths ω up to n = ${N.toLocaleString('en-US')} and estimates,
        for every n, the four quantities that the four definitions require to tend to 0. The
        teal curves are the simulation, the amber ones the exact values.
      </p>

      <div class="hmw4-controls">

        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw10-modes-seq">Sequence</label>
          <select id="hmw10-modes-seq" class="hmw4-select">
            ${SEQUENCES.map((s, i) => `<option value="${s.id}" ${i === 0 ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select>
        </div>

        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-modes-eps">Tolerance ε</label>
          <select id="hmw10-modes-eps" class="hmw4-select">
            ${EPS_OPTIONS.map(e => `<option value="${e}" ${e === 0.1 ? 'selected' : ''}>${e}</option>`).join('')}
          </select>
        </div>

        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-modes-seed">Seed</label>
          <input id="hmw10-modes-seed" class="hmw4-input" type="number" min="0" max="4294967295" step="1" value="${DEFAULT_SEED}" />
        </div>

      </div>

      <p id="hmw10-modes-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <h3>4.1 — Five Paths</h3>
      <p>Five values of ω, and the sequence X<sub>n</sub>(ω) along each of them.</p>
      <div class="hmw4-chart" id="hmw10-modes-paths"></div>
      <div class="hmw4-legend" aria-hidden="true" id="hmw10-modes-paths-legend"></div>

      <h3>4.2 — The Four Quantities</h3>
      <div class="hmw4-chart-pair">
        ${chartBlock('hmw10-modes-as', 'Almost sure: P(|X<sub>m</sub> − X| &gt; ε for some m in [n, N])')}
        ${chartBlock('hmw10-modes-prob', 'In probability: P(|X<sub>n</sub> − X| &gt; ε)')}
      </div>
      <div class="hmw4-chart-pair">
        ${chartBlock('hmw10-modes-l2', 'In L²: E[(X<sub>n</sub> − X)²] (log scale)')}
        ${chartBlock('hmw10-modes-dist', 'In distribution: Lévy distance d<sub>L</sub>(F<sub>n</sub>, F)')}
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${SIM}"></i> Simulation, ${M.toLocaleString('en-US')} paths</span>
        <span><i style="background:${THEORY}"></i> Exact value (dashed)</span>
      </div>
      <p class="hmw9-chart-note">
        The almost-sure chart can only look up to the horizon N, so its exact curve is the one for
        m ≤ N; the value for an infinite horizon is in the table. In the L² chart the simulated
        values are points on a grid of n, and an exact 0 (no path deviated) cannot be drawn on a
        log axis.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption id="hmw10-modes-caption"></caption>
          <thead>
            <tr>
              <th scope="col">Mode</th>
              <th scope="col">Must tend to 0</th>
              <th scope="col">Simulated</th>
              <th scope="col">Exact limit, n → ∞</th>
              <th scope="col">Converges?</th>
            </tr>
          </thead>
          <tbody id="hmw10-modes-table"></tbody>
        </table>
      </div>

      <div class="hmw4-interpretation" id="hmw10-modes-interpretation"></div>

    </section>
  `;
}

/* =====================================================
 * 2. INITIALIZE
 * ===================================================== */

export function initHmw10Modes() {
  const root = document.getElementById('hmw10-modes');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const seqSelect = $('hmw10-modes-seq');
  const epsSelect = $('hmw10-modes-eps');
  const seedInput = $('hmw10-modes-seed');
  const status = $('hmw10-modes-status');
  const boxes = ['paths', 'as', 'prob', 'l2', 'dist'].map(k => $(`hmw10-modes-${k}`));

  const controller = new AbortController();
  const { signal } = controller;
  let result = null;
  let timer = null;
  let lastWidth = 0;

  const xLog = n => Math.log10(n);
  const xAxis = {
    xDomain: [0, Math.log10(N)],
    xTicks: logTicks(0, Math.log10(N)),
    xFormat: powerLabel,
    xLabel: 'n (log scale)'
  };

  function compute() {
    const seed = Number(seedInput.value);
    if (seedInput.value.trim() === '' || !Number.isInteger(seed) || seed < 0 || seed > 0xFFFFFFFF) {
      status.textContent = 'The seed must be a whole number from 0 to 4294967295.';
      return;
    }
    const sequence = getSequence(seqSelect.value);
    const eps = Number(epsSelect.value);
    status.textContent = 'Simulating…';
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (signal.aborted) return;
      result = { sequence, eps, sim: simulateModes(sequence, { M, N, eps, seed }) };
      status.innerHTML = `${sequence.formula}. Limit X: ${sequence.limitLabel}. ε = ${eps}.`;
      draw();
      renderTable();
      $('hmw10-modes-interpretation').innerHTML = `<p>${LESSONS[sequence.id]}</p>`;
    }, 20);
  }

  function draw() {
    if (!result) return;
    lastWidth = boxes[0].clientWidth;
    const { sequence, eps, sim } = result;
    const th = sequence.theory;
    const ns = Array.from({ length: N }, (_, i) => i + 1);
    const every = ns.filter(n => n <= 30 || n % Math.ceil(n / 60) === 0 || n === N);

    // Paths: every n, so that no isolated value is skipped
    const pathLines = sim.paths.map((path, p) => ({
      points: ns.map(n => [xLog(n), path[n]]),
      color: PATH_COLORS[p], width: 1.3
    }));
    const values = sim.paths.flatMap(path => ns.map(n => path[n]));
    let lo = Math.min(...values, sequence.limit === 'point' ? sequence.c : 0);
    let hi = Math.max(...values, sequence.limit === 'point' ? sequence.c : 0);
    if (hi - lo < 1e-9) { lo -= 0.5; hi += 0.5; }
    const pad = (hi - lo) * 0.08;
    boxes[0].innerHTML = renderLineChart({
      width: boxes[0].clientWidth, height: 260,
      title: `Five paths of the sequence ${sequence.label}`,
      ...xAxis, yLabel: 'X_n(ω)',
      yDomain: [lo - pad, hi + pad],
      lines: [
        ...(sequence.limit === 'point'
          ? [{ points: [[0, sequence.c], [Math.log10(N), sequence.c]], color: THEORY, width: 1.2, dash: '5 4' }]
          : []),
        ...pathLines
      ]
    });
    $('hmw10-modes-paths-legend').innerHTML = sequence.limit === 'point'
      ? `<span><i style="background:${THEORY}"></i> Limit ${sequence.c} (dashed)</span><span>Each colour is one ω</span>`
      : '<span>Each colour is one ω; the limit Z(ω) is different on each path, and equals minus the value drawn</span>';

    const small = (box, title, yLabel, simPts, theoryPts, yDomain, opts = {}) => {
      box.innerHTML = renderLineChart({
        width: box.clientWidth, height: 230, title, ...xAxis, yLabel, yDomain, ...opts,
        lines: [
          ...(theoryPts ? [{ points: theoryPts, color: THEORY, width: 2, dash: '6 4' }] : []),
          { points: simPts, color: SIM, width: 1.6 }
        ]
      });
    };

    // Almost sure (within the horizon N)
    small(boxes[1], 'Share of paths that still leave the ε-band after n', 'Probability',
      every.map(n => [xLog(n), sim.tail[n]]),
      th.tailN ? every.map(n => [xLog(n), th.tailN(n, N, eps)]) : null,
      [0, 1.05]);

    // In probability
    small(boxes[2], 'Probability of a deviation larger than ε at time n', 'Probability',
      every.map(n => [xLog(n), sim.prob[n]]),
      th.prob ? every.map(n => [xLog(n), th.prob(n, eps)]) : null,
      [0, 1.05]);

    // L² on a log scale. The simulated values are drawn as points on the
    // log grid; a value of exactly 0 (no path deviated at that n) has no
    // place on a log axis and is left out.
    const floor = 1e-7;
    const l2Sim = sim.grid.filter(n => sim.meanSq[n] > 0).map(n => [xLog(n), Math.log10(sim.meanSq[n])]);
    const l2Th = every.map(n => [xLog(n), log10Floor(th.meanSq(n), floor)]);
    const ys = [...l2Sim, ...l2Th].map(([, y]) => y);
    const yMin = Math.floor(Math.min(...ys));
    const yMax = Math.ceil(Math.max(...ys) + 0.01);
    boxes[3].innerHTML = renderLineChart({
      width: boxes[3].clientWidth, height: 230, title: 'Mean squared deviation at time n',
      ...xAxis, yLabel: 'E[(X_n − X)²]',
      yDomain: [yMin, yMax === yMin ? yMin + 1 : yMax], yTicks: logTicks(yMin, yMax), yFormat: powerLabel,
      lines: [
        { points: l2Th, color: THEORY, width: 2, dash: '6 4' },
        ...l2Sim.map(([x, y]) => dot(x, y, SIM, 6))
      ]
    });

    // Lévy distance on the grid
    small(boxes[4], 'Lévy distance between the laws of X_n and X', 'd_L',
      sim.grid.map((n, i) => [xLog(n), sim.levy[i]]),
      sim.grid.map(n => [xLog(n), th.levy(n)]),
      [0, 1.05]);
  }

  function renderTable() {
    const { sequence, eps, sim } = result;
    const v = sequence.verdict;
    const missing = NO_LIMIT[sequence.id] ?? {};
    const flipValue = num(sequence.theory.prob ? sequence.theory.prob(1, eps) : 0, 3);
    const limitText = key => (v[key] ? '0' : (missing[key] ?? '').replace('P(2|Z| &gt; ε)', `P(2|Z| &gt; ε) = ${flipValue}`));
    const lastLevy = sim.levy[sim.levy.length - 1];
    const yes = '<strong class="hmw10-yes">Yes</strong>';
    const no = '<strong class="hmw10-no">No</strong>';

    $('hmw10-modes-caption').innerHTML = `${sequence.label}: the quantity of each definition, simulated
      (almost sure: at n = ${TAIL_AT.toLocaleString('en-US')}, with m only up to the horizon N; the others at
      n = ${N.toLocaleString('en-US')}), and its exact limit. The verdicts are theorems, not simulation results.`;

    $('hmw10-modes-table').innerHTML = [
      ['Almost surely', 'P(|X<sub>m</sub> − X| &gt; ε for some m ≥ n)', num(sim.tail[TAIL_AT], 3), limitText('as'), v.as],
      ['In probability', 'P(|X<sub>n</sub> − X| &gt; ε)', num(sim.prob[N], 4), limitText('prob'), v.prob],
      ['In L² (mean square)', 'E[(X<sub>n</sub> − X)²]', sci(sim.meanSq[N]), limitText('l2'), v.l2],
      ['In distribution', 'd<sub>L</sub>(F<sub>n</sub>, F)', num(lastLevy, 4), '0', v.dist]
    ].map(([mode, what, simValue, limit, ok]) => `
      <tr${ok ? '' : ' class="hmw10-row-fail"'}>
        <th scope="row">${mode}</th><td>${what}</td><td>${simValue}</td><td>${limit}</td><td>${ok ? yes : no}</td>
      </tr>`).join('');
  }

  seqSelect.addEventListener('change', compute, { signal });
  epsSelect.addEventListener('change', compute, { signal });
  seedInput.addEventListener('change', compute, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(boxes[0].clientWidth - lastWidth) > 4) draw();
  });
  observer.observe(boxes[0]);

  compute();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
