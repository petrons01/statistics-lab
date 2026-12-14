/*
 * Statistics-Lab — Homework 10.3 (internal folder: hmw17)
 * Section 05 — Lab: exact tails, simulated tails and the bounds
 */

import { DISTRIBUTIONS, getDistribution, upperTail, twoSided, markovBound, chebyshevBound, chernoffBound, sampleSorted, empiricalUpper, empiricalTwoSided } from './inequalities.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { createRandom, DEFAULT_SEED } from '../hmw4/random.js';
import { logTicks, powerLabel, sci } from '../hmw10/chart-helpers.js';

const EMPIRICAL = '#8ab4ff';
const CHERNOFF = '#c58af9';
const FLOOR = 1e-9;

const fmt = (v, d = 4) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : v.toFixed(d).replace('-', '−'));
const prob = v => (v === null || v === undefined ? '—' : v === 0 ? '0' : v < 1e-3 ? sci(v, 2) : v.toFixed(4));
const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;
const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

/** Range of thresholds a for the Markov chart: from the mean to well into the tail. */
const markovRange = d => [Math.max(d.mean, 0.05), Math.max(d.mean + 6 * d.sd, 3 * d.mean)];

function comparisonTable() {
  const rows = DISTRIBUTIONS.map(d => {
    const a = 3 * d.mean;
    const markovCells = d.nonNegative && d.mean > 0
      ? `<td>${prob(upperTail(d, a))}</td><td>${prob(markovBound(d, a))}</td>`
      : '<td>—</td><td>not applicable</td>';
    return `<tr><th scope="row">${d.label}</th>${markovCells}<td>${prob(twoSided(d, 2 * d.sd))}</td><td>${prob(twoSided(d, 3 * d.sd))}</td></tr>`;
  }).join('');
  return `
    <div class="hmw4-table-wrap">
      <table class="hmw4-table hmw9-table">
        <caption>Exact tail probabilities and the bounds. Markov at a = 3μ gives 1/3; Chebyshev gives 1/4 at k = 2 and 1/9 = 0.1111 at k = 3.</caption>
        <thead>
          <tr><th scope="col">Distribution</th><th scope="col">P(X ≥ 3μ)</th><th scope="col">Markov μ/a</th><th scope="col">P(|X − μ| ≥ 2σ)</th><th scope="col">P(|X − μ| ≥ 3σ)</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

export function renderHmw17Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw17-lab" aria-labelledby="hmw17-lab-title">

      <div class="panel-label">05 / LAB — HOW TIGHT ARE THE BOUNDS?</div>

      <h2 id="hmw17-lab-title">Exact Tails, Simulated Tails, and What the Inequalities Promise</h2>

      <p>
        Choose a distribution, a threshold a for Markov's inequality and a number of standard deviations
        k for Chebyshev's. The program computes the exact probabilities, estimates them on a simulated
        sample, and compares them with the bounds, and with the Chernoff bound of section 4.2 where the
        moment generating function exists. The charts use a logarithmic scale: each grid line is ten
        times smaller than the one above, and probabilities that are zero (beyond the largest value, or
        beyond the largest simulated value) are drawn at the bottom of the chart.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw17-dist">Distribution</label>
          <select id="hmw17-dist" class="hmw4-select">
            ${DISTRIBUTIONS.map((d, i) => `<option value="${d.id}" ${i === 0 ? 'selected' : ''}>${d.label}</option>`).join('')}
          </select>
        </div>
        ${field('hmw17-a', 'Threshold a (Markov)', 3, 0.01, 1000, 0.1)}
        ${field('hmw17-k', 'Standard deviations k (Chebyshev)', 2, 0.1, 20, 0.1)}
        ${field('hmw17-m', 'Sample size', 10000, 100, 200000, 100)}
        ${field('hmw17-seed', 'Random seed', DEFAULT_SEED, 0, 4294967295, 1)}
      </div>

      <p id="hmw17-status" class="hmw4-status" role="status" aria-live="polite">Computing…</p>
      <p id="hmw17-note" class="hmw9-chart-note"></p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Markov: P(X ≥ a) against E[X]/a</h3>
          <div class="hmw4-chart" id="hmw17-markov"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Chebyshev: P(|X − μ| ≥ kσ) against 1/k²</h3>
          <div class="hmw4-chart" id="hmw17-cheb"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Exact probability</span>
        <span><i style="background:${EMPIRICAL}"></i> Simulated sample (dashed)</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Markov or Chebyshev bound</span>
        <span><i style="background:${CHERNOFF}"></i> Chernoff bound (dashed)</span>
      </div>

      <div class="hmw4-metrics" id="hmw17-metrics"></div>

      <div class="hmw4-interpretation" id="hmw17-interpretation"></div>

      <h3>5.1 — All the Distributions at Once</h3>

      ${comparisonTable()}

    </section>
  `;
}

export function initHmw17Lab() {
  const root = document.getElementById('hmw17-lab');
  if (!root) return () => {};
  const $ = id => document.getElementById(id);
  const distSelect = $('hmw17-dist');
  const inputs = { a: $('hmw17-a'), k: $('hmw17-k'), m: $('hmw17-m'), seed: $('hmw17-seed') };
  const status = $('hmw17-status');
  const boxes = [$('hmw17-markov'), $('hmw17-cheb')];
  const controller = new AbortController();
  const { signal } = controller;
  const widths = new Map();
  let state = null;
  let timer = null;
  let sampleKey = '';
  let sorted = null;

  function read() {
    const v = Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value.trim() === '' ? NaN : Number(el.value)]));
    if (!(v.a > 0 && v.a <= 1000)) return 'The threshold a must be a number greater than 0 and at most 1000.';
    if (!(v.k > 0 && v.k <= 20)) return 'k must be a number greater than 0 and at most 20.';
    if (!Number.isInteger(v.m) || v.m < 100 || v.m > 200000) return 'The sample size must be a whole number from 100 to 200000.';
    if (!Number.isInteger(v.seed) || v.seed < 0 || v.seed > 4294967295) return 'The seed must be a whole number from 0 to 4294967295.';
    return v;
  }

  function schedule() {
    clearTimeout(timer);
    const v = read();
    if (typeof v === 'string') { status.textContent = v; return; }
    timer = setTimeout(() => compute(v), 30);
  }

  function compute(v) {
    const d = getDistribution(distSelect.value);
    const key = `${d.id}|${v.m}|${v.seed}`;
    if (key !== sampleKey) {
      sorted = sampleSorted(d, v.m, createRandom(v.seed));
      sampleKey = key;
    }
    const e = v.k * d.sd;
    state = {
      d, ...v,
      exactUp: upperTail(d, v.a), empUp: empiricalUpper(sorted, v.a), markov: markovBound(d, v.a), chernoff: chernoffBound(d, v.a),
      exactTwo: twoSided(d, e), empTwo: empiricalTwoSided(sorted, d.mean, e), cheb: chebyshevBound(v.k)
    };
    status.textContent = `${d.label}: μ = ${fmt(d.mean, 3)}, σ = ${fmt(d.sd, 3)}; sample of ${v.m.toLocaleString('en-US')} values.`;
    $('hmw17-note').textContent = d.note;
    numbers();
    drawAll();
  }

  function numbers() {
    const s = state;
    const { d } = s;
    $('hmw17-metrics').innerHTML = [
      metric(`P(X ≥ ${fmt(s.a, 2)}) EXACT`, prob(s.exactUp)),
      metric('SIMULATED', prob(s.empUp)),
      metric('MARKOV E[X]/a', s.markov === null ? 'not applicable' : prob(s.markov)),
      metric('CHERNOFF', s.chernoff === null ? 'no MGF' : prob(s.chernoff)),
      metric(`P(|X − μ| ≥ ${fmt(s.k, 2)}σ) EXACT`, prob(s.exactTwo)),
      metric('SIMULATED', prob(s.empTwo)),
      metric('CHEBYSHEV 1/k²', prob(s.cheb)),
      metric('BOUND / EXACT (CHEBYSHEV)', s.exactTwo > 0 ? `${fmt(s.cheb / s.exactTwo, 1)}×` : '∞ (exact is 0)')
    ].join('');

    const ps = [];
    if (s.markov === null) {
      ps.push(`<strong>Markov does not apply.</strong> ${d.label} takes negative values, and Markov's inequality needs X ≥ 0: negative
        values can lower E[X] while leaving P(X ≥ a) unchanged. Applied to |X| or to (X − μ)², it becomes Chebyshev's inequality.`);
    } else if (s.a <= d.mean) {
      ps.push(`<strong>A useless bound.</strong> With a = ${fmt(s.a, 2)} ≤ E[X] = ${fmt(d.mean, 3)}, Markov gives E[X]/a ≥ 1, which every
        probability satisfies. Markov says something only for thresholds above the mean.`);
    } else {
      const ratio = s.exactUp > 0 ? s.markov / s.exactUp : Infinity;
      ps.push(`<strong>Markov.</strong> P(X ≥ ${fmt(s.a, 2)}) = ${prob(s.exactUp)} (simulated ${prob(s.empUp)}), and the bound
        E[X]/a = ${prob(s.markov)} holds, ${ratio === Infinity ? 'while the exact probability is 0' : ratio < 1.001 ? '<strong>with equality</strong>: this distribution puts all the mass above 0 exactly at a' : `${fmt(ratio, 1)} times larger than the truth`}.
        Markov uses only the mean, so it must hold for the worst distribution with that mean; ${d.id === 'pareto' ? 'for the heavy Pareto tail it is less far off, since such tails decay polynomially like the bound.' : 'a light tail decays much faster than 1/a.'}
        ${s.chernoff !== null && s.a > d.mean ? `Chernoff, using the whole moment generating function, gives ${prob(s.chernoff)}${s.chernoff > s.markov ? ': here weaker than Markov, because a is still close to the mean; its exponential decay wins further out in the tail (see the chart)' : s.chernoff < s.markov / 2 ? ', much sharper than Markov' : ''}.` : ''}`);
    }
    ps.push(`<strong>Chebyshev.</strong> P(|X − μ| ≥ ${fmt(s.k, 2)}σ) = ${prob(s.exactTwo)} (simulated ${prob(s.empTwo)}) against the bound
      1/k² = ${prob(s.cheb)}. ${s.k <= 1 ? 'For k ≤ 1 the bound is at least 1 and says nothing.' : `Equivalently, at least 1 − 1/k² = ${fmt(100 * (1 - s.cheb), 1)}% of the mass lies within ${fmt(s.k, 2)} standard deviations of the mean; here the exact share is ${fmt(100 * (1 - s.exactTwo), 2)}%.`}
      ${d.id === 'chebyshev-extreme' && Math.abs(s.k - 2) < 1e-9 ? 'At k = 2 this three-point law attains the bound exactly: Chebyshev cannot be improved without more information.' : ''}`);
    $('hmw17-interpretation').innerHTML = ps.map(p => `<p>${p}</p>`).join('');
  }

  function drawAll() {
    boxes.forEach(b => widths.set(b, b.clientWidth));
    const s = state;
    const { d } = s;
    const lg = v => Math.log10(Math.max(v, FLOOR));
    // lowest decade worth showing: just below the smallest positive exact value in the range
    const lowest = values => Math.max(Math.log10(FLOOR), Math.floor(Math.min(...values.filter(v => v > 0).map(Math.log10), -1)) - 0.3);

    // Markov chart
    const [aLo, aHi] = markovRange(d);
    const aMax = Math.max(aHi, Math.min(s.a * 1.1, 1000));
    const grid = Array.from({ length: 301 }, (_, i) => aLo + ((aMax - aLo) * i) / 300);
    let yLo = lowest(grid.map(a => upperTail(d, a)));
    let L = v => Math.max(lg(v), yLo);
    const lines = [
      { points: grid.map(a => [a, L(upperTail(d, a))]), color: CHART_COLORS.path, width: 2.4 },
      { points: grid.map(a => [a, L(empiricalUpper(sorted, a))]), color: EMPIRICAL, width: 1.4, dash: '5 4' }
    ];
    if (d.nonNegative) lines.unshift({ points: grid.map(a => [a, L(markovBound(d, a))]), color: CHART_COLORS.theory, width: 2 });
    if (d.mgf) lines.unshift({ points: grid.map(a => [a, L(chernoffBound(d, a))]), color: CHERNOFF, width: 1.6, dash: '6 4' });
    lines.push({ points: [[s.a, yLo], [s.a, 0]], color: CHART_COLORS.title, width: 1, dash: '2 4' });
    boxes[0].innerHTML = renderLineChart({
      width: boxes[0].clientWidth, height: 300,
      title: `Upper tail of ${d.label} against the Markov and Chernoff bounds, log scale`,
      xLabel: 'Threshold a', yLabel: 'Probability', xDomain: [aLo, aMax], yDomain: [yLo, 0.05],
      yTicks: logTicks(yLo, 0), yFormat: powerLabel, lines
    });

    // Chebyshev chart
    const kMax = Math.max(6, Math.min(s.k * 1.1, 20));
    const kGrid = Array.from({ length: 301 }, (_, i) => 0.5 + ((kMax - 0.5) * i) / 300);
    yLo = lowest(kGrid.map(k => twoSided(d, k * d.sd)));
    L = v => Math.max(lg(v), yLo);
    boxes[1].innerHTML = renderLineChart({
      width: boxes[1].clientWidth, height: 300,
      title: `Two-sided tail of ${d.label} against Chebyshev's bound, log scale`,
      xLabel: 'k (standard deviations)', yLabel: 'Probability', xDomain: [0.5, kMax], yDomain: [yLo, 0.05],
      yTicks: logTicks(yLo, 0), yFormat: powerLabel,
      lines: [
        { points: kGrid.map(k => [k, L(chebyshevBound(k))]), color: CHART_COLORS.theory, width: 2 },
        { points: kGrid.map(k => [k, L(twoSided(d, k * d.sd))]), color: CHART_COLORS.path, width: 2.4 },
        { points: kGrid.map(k => [k, L(empiricalTwoSided(sorted, d.mean, k * d.sd))]), color: EMPIRICAL, width: 1.4, dash: '5 4' },
        { points: [[s.k, yLo], [s.k, 0]], color: CHART_COLORS.title, width: 1, dash: '2 4' }
      ]
    });
  }

  distSelect.addEventListener('change', schedule, { signal });
  Object.values(inputs).forEach(el => el.addEventListener('input', schedule, { signal }));
  const observer = new ResizeObserver(() => {
    if (state && boxes.some(b => Math.abs(b.clientWidth - (widths.get(b) ?? 0)) > 4)) drawAll();
  });
  boxes.forEach(b => observer.observe(b));
  schedule();
  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
