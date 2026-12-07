/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Section 06 — Lab 3: the √n law and what it needs
 */

import { MODELS, getModel, simulateSpread, logSlope, Q75 } from './sqrt-n.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { dot, logTicks, powerLabel, num } from './chart-helpers.js';

const N = 10000;
const M = 1000;
const ALPHAS = [0, 0.25, 0.5, 0.75, 1];

export function renderHmw10SqrtN() {
  return `
    <section class="panel hmw4-lab" id="hmw10-sqrt" aria-labelledby="hmw10-sqrt-title">

      <div class="panel-label">06 / LAB 3 — THE √n LAW</div>

      <h2 id="hmw10-sqrt-title">Independence, Dependence and Heavy Tails</h2>

      <p>
        ${M.toLocaleString('en-US')} sequences of length ${N.toLocaleString('en-US')} from one of four
        models, all centred at 0. At n = 1, 2, 5, 10, …, ${N.toLocaleString('en-US')} we measure the
        spread of X̄<sub>n</sub> across the sequences by its interquartile range (IQR), which, unlike
        the standard deviation, exists for all four models. On log–log axes a 1/√n law is a straight
        line of slope −½. The second chart multiplies X̄<sub>n</sub> by n<sup>α</sup>: only the right
        exponent gives a spread that neither vanishes nor explodes.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw10-sqrt-model">Data</label>
          <select id="hmw10-sqrt-model" class="hmw4-select">
            ${MODELS.map((m, i) => `<option value="${m.id}" ${i === 0 ? 'selected' : ''}>${m.label}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-sqrt-param" id="hmw10-sqrt-param-label">Parameter</label>
          <input id="hmw10-sqrt-param" class="hmw4-input" type="number" step="0.05" value="0" disabled />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-sqrt-alpha">Exponent α</label>
          <select id="hmw10-sqrt-alpha" class="hmw4-select">
            ${ALPHAS.map(a => `<option value="${a}" ${a === 0.5 ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
        </div>
      </div>

      <p id="hmw10-sqrt-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Spread of X̄<sub>n</sub> (IQR, log–log)</h3>
          <div class="hmw4-chart" id="hmw10-sqrt-chart"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title" id="hmw10-sqrt-scaled-title">Spread of n<sup>α</sup> X̄<sub>n</sub></h3>
          <div class="hmw4-chart" id="hmw10-sqrt-scaled"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path}"></i> Simulation</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> Exact</span>
        <span><i style="background:${CHART_COLORS.title}"></i> Slope −½ reference (left, dashed)</span>
      </div>

      <div class="hmw4-metrics" id="hmw10-sqrt-metrics"></div>

      <div class="hmw4-interpretation" id="hmw10-sqrt-interpretation"></div>

    </section>
  `;
}

function interpretation(model, param, slope, points) {
  const at = n => points.find(p => p.n === n);
  const ratio = at(100).iqr / at(N).iqr;
  if (model.id === 'iid' || (model.id !== 'cauchy' && param === 0)) {
    return `<strong>Independent data: the 1/√n law.</strong> The fitted slope is ${num(slope, 3)}
      (theory −0.5). From n = 100 to n = 10,000 the spread shrinks by ${num(ratio, 2)}, close to
      √100 = 10: a hundred times more data buys ten times more precision, and halving the error
      takes four times the data. With α = ½ the second chart is flat: √n·X̄<sub>n</sub> keeps the
      spread of a single observation (IQR 2·0.674 = 1.349), which is the scaling of the CLT.`;
  }
  if (model.id === 'ar1') {
    const factor = (1 + param) / (1 - param);
    return `<strong>Short-range dependence: still √n, with a larger constant.</strong> Neighbouring
      values are correlated (corr(X<sub>i</sub>, X<sub>i+k</sub>) = φ<sup>k</sup>), so the covariance
      terms of Var(S<sub>n</sub>) no longer vanish. They are summable, though:
      Var(X̄<sub>n</sub>) ≈ [(1 + φ)/(1 − φ)]/n = ${num(factor, 2)}/n. The slope is still about −½
      (fitted ${num(slope, 3)}), but the spread is √${num(factor, 2)} = ${num(Math.sqrt(factor), 2)}
      times that of independent data: n correlated values are worth about
      n(1 − φ)/(1 + φ) = ${num(1 / factor, 2)}·n independent ones (the effective sample size). Using
      σ/√n here would ${param > 0 ? 'understate' : 'overstate'} the uncertainty.`;
  }
  if (model.id === 'equicorr') {
    return `<strong>A shared factor: no convergence at all.</strong> Every pair has correlation
      ρ = ${param}, so Var(S<sub>n</sub>) = nσ² + n(n − 1)ρσ² and Var(X̄<sub>n</sub>) = ρ + (1 − ρ)/n
      → ρ. The spread levels off at 2·0.674·√ρ = ${num(2 * Q75 * Math.sqrt(param), 3)} (fitted slope
      ${num(slope, 3)}): the common term W never averages out, and no amount of data removes it. The
      law of large numbers fails, X̄<sub>n</sub> converges to √ρ·W, a random variable, not to μ. In
      inference this is the situation of data that share a hidden cause (the same sensor, the same
      day, the same network): more of them does not mean more information.`;
  }
  return `<strong>Heavy tails: no variance, no √n.</strong> The Cauchy distribution has no mean and
    no variance, so the additivity argument has nothing to add. In fact X̄<sub>n</sub> is again
    standard Cauchy for every n (its characteristic function e<sup>−|t|</sup> is unchanged by
    averaging): the IQR stays at 2 (fitted slope ${num(slope, 3)}), and averaging a million
    observations is no better than looking at one. The law of large numbers and the CLT both need
    moments: E|X| &lt; ∞ for the first, σ² &lt; ∞ for the second.`;
}

export function initHmw10SqrtN() {
  const root = document.getElementById('hmw10-sqrt');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const modelSelect = $('hmw10-sqrt-model');
  const paramInput = $('hmw10-sqrt-param');
  const paramLabel = $('hmw10-sqrt-param-label');
  const alphaSelect = $('hmw10-sqrt-alpha');
  const status = $('hmw10-sqrt-status');
  const chartBox = $('hmw10-sqrt-chart');
  const scaledBox = $('hmw10-sqrt-scaled');

  const controller = new AbortController();
  const { signal } = controller;
  let data = null;
  let timer = null;
  let lastWidth = 0;

  function syncParam() {
    const model = getModel(modelSelect.value);
    if (model.param) {
      paramInput.disabled = false;
      paramInput.min = model.param.min;
      paramInput.max = model.param.max;
      paramInput.step = model.param.step;
      paramInput.value = model.param.value;
      paramLabel.textContent = `Parameter ${model.param.name}`;
    } else {
      paramInput.disabled = true;
      paramInput.value = '';
      paramLabel.textContent = 'Parameter (none)';
    }
  }

  function compute() {
    const model = getModel(modelSelect.value);
    let param = null;
    if (model.param) {
      param = Number(paramInput.value);
      if (paramInput.value.trim() === '' || !(param >= model.param.min && param <= model.param.max)) {
        status.textContent = `${model.param.name} must be a number from ${model.param.min} to ${model.param.max}.`;
        return;
      }
    }
    status.textContent = 'Simulating…';
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (signal.aborted) return;
      const points = simulateSpread(model.id, param, { M, N, seed: DEFAULT_SEED });
      const slope = logSlope(points);
      data = { model, param, points, slope };
      status.textContent = `${model.label}${model.param ? `, ${model.param.name} = ${param}` : ''}: ${M.toLocaleString('en-US')} sequences of length ${N.toLocaleString('en-US')} (seed ${DEFAULT_SEED}).`;
      const theorySlope = { iid: -0.5, ar1: -0.5, equicorr: param > 0 ? 0 : -0.5, cauchy: 0 }[model.id];
      $('hmw10-sqrt-metrics').innerHTML = [
        ['FITTED SLOPE, n ≥ 100', num(slope, 3)],
        ['THEORETICAL SLOPE, n → ∞', num(theorySlope, 1)],
        ['IQR AT n = 100', num(points.find(p => p.n === 100).iqr, 4)],
        ['IQR AT n = 10,000', num(points.find(p => p.n === N).iqr, 4)]
      ].map(([l, v]) => `<div class="hmw4-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');
      $('hmw10-sqrt-interpretation').innerHTML = `<p>${interpretation(model, param, slope, points)}</p>`;
      draw();
    }, 20);
  }

  function draw() {
    if (!data) return;
    lastWidth = chartBox.clientWidth;
    const alpha = Number(alphaSelect.value);
    const xMax = Math.log10(N);
    const axis = { xDomain: [-0.05, xMax + 0.05], xTicks: logTicks(0, xMax), xFormat: powerLabel, xLabel: 'n (log scale)' };
    const { points } = data;

    const plot = (box, f, title, yLabel, withReference) => {
      const sim = points.map(p => [Math.log10(p.n), Math.log10(f(p.iqr, p.n))]);
      const th = points.map(p => [Math.log10(p.n), Math.log10(f(p.theory, p.n))]);
      const ys = [...sim, ...th].map(([, y]) => y);
      const lo = Math.floor(Math.min(...ys) - 0.05);
      const hi = Math.ceil(Math.max(...ys) + 0.05);
      const ref = withReference
        ? [{ points: [[0, Math.log10(2 * Q75)], [xMax, Math.log10(2 * Q75) - xMax / 2]], color: CHART_COLORS.title, width: 1.2, dash: '5 4' }]
        : [];
      box.innerHTML = renderLineChart({
        width: box.clientWidth, height: 260, title, ...axis, yLabel,
        yDomain: [lo, hi], yTicks: logTicks(lo, hi), yFormat: powerLabel,
        lines: [
          ...ref,
          { points: th, color: CHART_COLORS.theory, width: 2 },
          { points: sim, color: CHART_COLORS.path, width: 1.2, opacity: 0.6 },
          ...sim.map(([x, y]) => dot(x, y, CHART_COLORS.path))
        ]
      });
    };

    plot(chartBox, v => v, 'Interquartile range of the sample mean against n, log–log', 'IQR of X̄_n', true);
    $('hmw10-sqrt-scaled-title').innerHTML = `Spread of n<sup>${alpha}</sup> X̄<sub>n</sub>`;
    plot(scaledBox, (v, n) => v * n ** alpha, `Interquartile range of n to the ${alpha} times the sample mean`, `IQR of n^α X̄_n`, false);
  }

  modelSelect.addEventListener('change', () => { syncParam(); compute(); }, { signal });
  paramInput.addEventListener('change', compute, { signal });
  alphaSelect.addEventListener('change', draw, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(chartBox.clientWidth - lastWidth) > 4) draw();
  });
  observer.observe(chartBox);

  syncParam();
  compute();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
