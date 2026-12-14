/*
 * Statistics-Lab — Homework 10.2 (internal folder: hmw16)
 * Section 04 — Lab: connections classified by attack type
 */

import { logBinomial, logPoisson, logMultinomial, tvMarginal, tvJoint, leCamBound, nGrid, countCap, simulateMultinomial, moments } from './multinomial.js';
import { renderLineChart, renderHistogram, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { logTicks, powerLabel, sci } from '../hmw10/chart-helpers.js';

const TYPES = ['Port scans', 'Brute-force logins', 'Malware downloads'];
const N_VALUES = [5, 10, 20, 50, 100, 1000, 10000, 100000];
const JOINT_COLOR = '#f28b82';

const fmt = (v, d = 3) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−') : '—');
const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;
const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

export function renderHmw16Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw16-lab" aria-labelledby="hmw16-lab-title">

      <div class="panel-label">04 / LAB — CONNECTIONS CLASSIFIED BY ATTACK TYPE</div>

      <h2 id="hmw16-lab-title">More Connections, Rarer Attacks, Same Expected Counts</h2>

      <p>
        In one minute a server receives n connections. Each one, independently, is a port scan with
        probability λ₁/n, a brute-force login with probability λ₂/n, a malware download with probability
        λ₃/n, or legitimate traffic otherwise. The expected number of each type stays λᵢ whatever n is;
        as n grows each connection becomes less likely to be an attack. The program computes the exact
        multinomial probabilities and compares them with independent Poisson(λᵢ) counts, then simulates
        the multinomial to look at the covariances.
      </p>

      <div class="hmw4-controls">
        ${field('hmw16-l1', 'λ₁ port scans per minute', 2, 0.05, 10, 0.05)}
        ${field('hmw16-l2', 'λ₂ brute-force logins', 1, 0.05, 10, 0.05)}
        ${field('hmw16-l3', 'λ₃ malware downloads', 0.5, 0.05, 10, 0.05)}
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw16-n">Connections per minute n</label>
          <select id="hmw16-n" class="hmw4-select">
            ${N_VALUES.map(n => `<option value="${n}" ${n === 20 ? 'selected' : ''}>${n.toLocaleString('en-US')}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw16-type">Type shown</label>
          <select id="hmw16-type" class="hmw4-select">
            ${TYPES.map((t, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        ${field('hmw16-m', 'Minutes simulated', 20000, 1000, 100000, 1000)}
        ${field('hmw16-seed', 'Random seed', DEFAULT_SEED, 0, 4294967295, 1)}
      </div>

      <p id="hmw16-status" class="hmw4-status" role="status" aria-live="polite">Computing…</p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title" id="hmw16-pmf-title">Exact distribution of one count</h3>
          <div class="hmw4-chart" id="hmw16-pmf"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Distance from the Poisson limit, as n grows</h3>
          <div class="hmw4-chart" id="hmw16-tv"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Multinomial (left: its marginal, a binomial); right: distance of the marginal</span>
        <span><i style="background:${JOINT_COLOR}"></i> Distance of the joint law of the three counts</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Poisson(λᵢ) (left); bound Λ²/n (right, dashed)</span>
      </div>

      <div class="hmw4-metrics" id="hmw16-metrics"></div>

      <h3>4.1 — Joint Probabilities of the First Two Types</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption id="hmw16-joint-caption">P(N₁ = a, N₂ = b): in each cell the multinomial probability above and the product of the two Poisson probabilities below, in amber.</caption>
          <thead id="hmw16-joint-head"></thead>
          <tbody id="hmw16-joint-body"></tbody>
        </table>
      </div>

      <div class="hmw4-interpretation" id="hmw16-interpretation"></div>

    </section>
  `;
}

export function initHmw16Lab() {
  const root = document.getElementById('hmw16-lab');
  if (!root) return () => {};
  const $ = id => document.getElementById(id);
  const lInputs = ['hmw16-l1', 'hmw16-l2', 'hmw16-l3'].map($);
  const nSelect = $('hmw16-n');
  const typeSelect = $('hmw16-type');
  const mInput = $('hmw16-m');
  const seedInput = $('hmw16-seed');
  const status = $('hmw16-status');
  const boxes = [$('hmw16-pmf'), $('hmw16-tv')];
  const controller = new AbortController();
  const { signal } = controller;
  const widths = new Map();
  let state = null;
  let curveCache = { key: '', curve: null };
  let timer = null;

  function read() {
    const lambdas = lInputs.map(el => (el.value.trim() === '' ? NaN : Number(el.value)));
    if (lambdas.some(l => !(l >= 0.05 && l <= 10))) return 'Each λ must be between 0.05 and 10.';
    const total = lambdas.reduce((a, b) => a + b, 0);
    const n = Number(nSelect.value);
    if (n <= total) return `With n = ${n} and Λ = λ₁ + λ₂ + λ₃ = ${fmt(total, 2)} the probabilities λᵢ/n would add up to more than 1: choose n > Λ.`;
    const m = mInput.value.trim() === '' ? NaN : Number(mInput.value);
    if (!Number.isInteger(m) || m < 1000 || m > 100000) return 'The number of simulated minutes must be a whole number from 1000 to 100000.';
    const seed = seedInput.value.trim() === '' ? NaN : Number(seedInput.value);
    if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) return 'The seed must be a whole number from 0 to 4294967295.';
    return { lambdas, total, n, m, seed, type: Number(typeSelect.value) };
  }

  function schedule() {
    clearTimeout(timer);
    const v = read();
    if (typeof v === 'string') { status.textContent = v; return; }
    status.textContent = 'Computing…';
    timer = setTimeout(() => compute(v), 30);
  }

  function compute(v) {
    const t0 = performance.now();
    const { lambdas, n, type } = v;
    // the TV curves depend only on the λ (and on the type for the marginal)
    const key = `${lambdas.join(',')}|${type}`;
    if (curveCache.key !== key) {
      const grid = nGrid(Math.max(2, Math.floor(v.total) + 1), 100000, 6);
      curveCache = {
        key,
        curve: grid.map(nn => ({ n: nn, joint: tvJoint(nn, lambdas), marginal: tvMarginal(nn, lambdas[type]) }))
      };
    }
    const tvJ = tvJoint(n, lambdas);
    const tvM = tvMarginal(n, lambdas[type]);
    const sim = simulateMultinomial(n, lambdas, v.m, v.seed);
    const m01 = moments(sim[0], sim[1]);
    const mT = moments(sim[type], sim[type === 0 ? 1 : 0]);
    state = { ...v, tvJ, tvM, m01, mT, curve: curveCache.curve };
    status.textContent = `n = ${n.toLocaleString('en-US')} connections, Λ = ${fmt(v.total, 2)} attacks per minute on average; ${v.m.toLocaleString('en-US')} simulated minutes; ${(performance.now() - t0).toFixed(0)} ms.`;
    numbers();
    drawAll();
  }

  function numbers() {
    const { lambdas, n, type, tvJ, tvM, m01, mT, total } = state;
    const p = lambdas[type] / n;
    const covTheory = -lambdas[0] * lambdas[1] / n;
    $('hmw16-pmf-title').textContent = `Exact distribution of the number of ${TYPES[type].toLowerCase()}`;
    $('hmw16-metrics').innerHTML = [
      metric(`TV DISTANCE, ${TYPES[type].toUpperCase()}`, sci(tvM, 2)),
      metric('TV DISTANCE, JOINT LAW', sci(tvJ, 2)),
      metric('BOUND Λ²/n', sci(leCamBound(n, lambdas), 2)),
      metric('n × TV (JOINT)', fmt(n * tvJ, 3)),
      metric(`SIMULATED MEAN (THEORY ${fmt(n * p, 3)})`, fmt(mT.meanA, 3)),
      metric(`SIMULATED VARIANCE (np(1−p) = ${fmt(n * p * (1 - p), 3)})`, fmt(mT.varA, 3)),
      metric(`COV(N₁, N₂) (THEORY ${fmt(covTheory, 4)})`, fmt(m01.cov, 4)),
      metric('CORRELATION OF N₁ AND N₂', fmt(m01.corr, 4))
    ].join('');

    // joint table for types 1 and 2: the multinomial with three cells (1, 2, rest)
    const A = 5;
    const twoL = [lambdas[0], lambdas[1]];
    const head = `<tr><th scope="col">N₁ \\ N₂</th>${Array.from({ length: A }, (_, b) => `<th scope="col">${b}</th>`).join('')}</tr>`;
    $('hmw16-joint-head').innerHTML = head;
    const twoTotal = twoL[0] + twoL[1];
    const body = Array.from({ length: A }, (_, a) => `<tr><th scope="row">${a}</th>${Array.from({ length: A }, (_, b) => {
      // marginal of (N1, N2) in the multinomial: cells 1, 2 and "rest" with probability 1 − (λ1 + λ2)/n
      const pm = twoTotal < n ? Math.exp(logMultinomial([a, b], n, twoL)) : 0;
      const pq = Math.exp(logPoisson(a, twoL[0]) + logPoisson(b, twoL[1]));
      return `<td><span class="hmw16-cell-m">${pm.toFixed(4)}</span><span class="hmw16-cell-q">${pq.toFixed(4)}</span></td>`;
    }).join('')}</tr>`).join('');
    $('hmw16-joint-body').innerHTML = body;

    const ps = [];
    ps.push(`<strong>Each count is binomial, and close to Poisson.</strong> The number of ${TYPES[type].toLowerCase()} is
      Binomial(n, λ/n) = Binomial(${n.toLocaleString('en-US')}, ${sci(p, 3)}), with mean λ = ${fmt(lambdas[type], 2)} and variance
      λ(1 − λ/n) = ${fmt(n * p * (1 - p), 3)}, just below the Poisson variance λ. Its total variation distance from Poisson(λ),
      the largest difference between the probabilities the two laws give to any event, is ${sci(tvM, 2)}.`);
    ps.push(`<strong>The counts become independent.</strong> In the multinomial the counts compete for the same n
      connections, so they are negatively correlated: Cov(N₁, N₂) = −λ₁λ₂/n = ${fmt(covTheory, 4)} (simulated ${fmt(m01.cov, 4)}).
      The covariance vanishes like 1/n, and the joint law of the three counts is at distance ${sci(tvJ, 2)} from three independent
      Poisson counts. ${n <= 20 ? 'With so few connections the difference is visible in the table: the multinomial gives less probability to many attacks of both types at once.' : 'At this n the two rows of each cell of the table agree to three or four decimals.'}`);
    ps.push(`<strong>The rate of convergence.</strong> On the right, both distances fall like 1/n: n × TV tends to a constant
      (${fmt(n * tvJ, 3)} here), and the curve stays under the bound Λ²/n = ${sci(leCamBound(n, lambdas), 2)} of section 3.4.
      Ten times more connections, ten times closer to the Poisson model, with Λ = ${fmt(total, 2)} fixed.`);
    $('hmw16-interpretation').innerHTML = ps.map(x => `<p>${x}</p>`).join('');
  }

  function drawAll() {
    boxes.forEach(b => widths.set(b, b.clientWidth));
    const { lambdas, n, type } = state;
    const lam = lambdas[type];
    const cap = Math.min(countCap(lam), Math.max(8, Math.ceil(lam + 5 * Math.sqrt(lam) + 3)));
    const bins = [];
    const curve = [];
    for (let k = 0; k <= cap; k++) {
      bins.push({ from: k - 0.5, to: k + 0.5, density: Math.exp(logBinomial(k, n, lam / n)) });
      curve.push([k, Math.exp(logPoisson(k, lam))]);
    }
    boxes[0].innerHTML = renderHistogram({
      width: boxes[0].clientWidth, height: 290,
      title: `Binomial(${n}, λ/n) probabilities of the number of ${TYPES[type].toLowerCase()}, against Poisson(${lam})`,
      xLabel: `${TYPES[type]} in one minute`, yLabel: 'Probability', bins, xDomain: [-0.5, cap + 0.5], curve,
      markers: [{ x: lam, color: CHART_COLORS.title, dash: '2 4' }]
    });

    const c = state.curve;
    const xs = c.map(d => Math.log10(d.n));
    const floor = 1e-10;
    const lg = v => Math.log10(Math.max(v, floor));
    const bound = c.map(d => lg(leCamBound(d.n, lambdas)));
    const yLo = Math.max(Math.log10(floor), Math.floor(Math.min(...c.map(d => lg(d.marginal)))) - 0.2);
    const yHi = Math.min(1, Math.max(...c.map(d => lg(d.joint)), bound[0])) + 0.2;
    const xLo = xs[0];
    const xHi = xs[xs.length - 1];
    boxes[1].innerHTML = renderLineChart({
      width: boxes[1].clientWidth, height: 290,
      title: 'Total variation distance from the Poisson limit against n, log–log',
      xLabel: 'Connections per minute n', yLabel: 'TV distance', xDomain: [xLo, xHi], yDomain: [yLo, Math.min(yHi, 0.3)],
      xTicks: logTicks(xLo, xHi), xFormat: powerLabel, yTicks: logTicks(yLo, yHi), yFormat: powerLabel,
      lines: [
        { points: xs.map((x, i) => [x, bound[i]]), color: CHART_COLORS.theory, width: 1.6, dash: '6 4' },
        { points: xs.map((x, i) => [x, lg(c[i].joint)]), color: JOINT_COLOR, width: 2.2 },
        { points: xs.map((x, i) => [x, lg(c[i].marginal)]), color: CHART_COLORS.path, width: 2.2 },
        { points: [[Math.log10(n), yLo], [Math.log10(n), Math.min(yHi, 0.3)]], color: CHART_COLORS.title, width: 1, dash: '2 4' }
      ]
    });
  }

  [...lInputs, mInput, seedInput].forEach(el => el.addEventListener('input', schedule, { signal }));
  [nSelect, typeSelect].forEach(el => el.addEventListener('change', schedule, { signal }));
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
