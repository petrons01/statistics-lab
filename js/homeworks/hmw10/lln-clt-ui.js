/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Section 05 — Lab 2: the LLN and the CLT on the same paths
 */

import { samplePaths, checkpointStats, lilEnvelope, DIFF_LIMIT, DIFF_VARIANCE } from './lln-clt.js';
import { renderLineChart, renderHistogram, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { normalPdf } from '../hmw4/statistics.js';
import { logTicks, powerLabel, num } from './chart-helpers.js';

const N_PATHS = 100000;
const EPS = 0.05;
const CHECKPOINTS = [10, 100, 1000, 10000];
const PATH_COLORS = ['#67e2c5', '#8ab4ff', '#f28b82', '#c58af9', '#fdd663', '#7fd4f5'];

export function renderHmw10LlnClt() {
  return `
    <section class="panel hmw4-lab" id="hmw10-lln" aria-labelledby="hmw10-lln-title">

      <div class="panel-label">05 / LAB 2 — THE LLN AND THE CLT ON ONE PATH</div>

      <h2 id="hmw10-lln-title">One Sequence Settles, the Other Never Does</h2>

      <p>
        Six paths of independent ±1 steps (Rademacher variables: μ = 0, σ = 1), up to
        n = ${N_PATHS.toLocaleString('en-US')}. From the same partial sums S<sub>n</sub> we draw
        the sample mean X̄<sub>n</sub> = S<sub>n</sub>/n and the standardized sum
        Z<sub>n</sub> = S<sub>n</sub>/√n. The table then uses 1,000 further paths to estimate the
        probabilities that distinguish the modes.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-lln-seed">Seed</label>
          <input id="hmw10-lln-seed" class="hmw4-input" type="number" min="0" max="4294967295" step="1" value="${DEFAULT_SEED}" />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw10-lln-n">Histogram of Z<sub>n</sub> at n =</label>
          <select id="hmw10-lln-n" class="hmw4-select">
            ${CHECKPOINTS.map(n => `<option value="${n}" ${n === 1000 ? 'selected' : ''}>${n.toLocaleString('en-US')}</option>`).join('')}
          </select>
        </div>
      </div>

      <p id="hmw10-lln-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Sample mean X̄<sub>n</sub>: converges (LLN)</h3>
          <div class="hmw4-chart" id="hmw10-lln-mean"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Z<sub>n</sub> = S<sub>n</sub>/√n: keeps oscillating</h3>
          <div class="hmw4-chart" id="hmw10-lln-z"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span>Each colour is one path ω</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> ±ε = ±${EPS} (left), ±√(2 log log n) (right)</span>
        <span><i style="background:${CHART_COLORS.title}"></i> ±1.96 (right, dotted)</span>
      </div>

      <h3>5.1 — Across 1,000 Paths</h3>
      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>
            Simulated share of 1,000 paths, with the exact value in brackets (binomial distribution of
            S<sub>n</sub>; for the last column, the limit given by the CLT).
          </caption>
          <thead>
            <tr>
              <th scope="col">n</th>
              <th scope="col">P(|X̄<sub>n</sub>| &gt; ${EPS})</th>
              <th scope="col">P(|Z<sub>n</sub>| &gt; 1.96)</th>
              <th scope="col">P(|Z<sub>2n</sub> − Z<sub>n</sub>| &gt; ½)</th>
            </tr>
          </thead>
          <tbody id="hmw10-lln-table"></tbody>
        </table>
      </div>

      <h3>5.2 — The Law of Z<sub>n</sub></h3>
      <div class="hmw4-chart" id="hmw10-lln-hist"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.path};opacity:.55"></i> Zₙ on 1,000 paths</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> N(0, 1) density</span>
      </div>

      <div class="hmw4-interpretation">
        <p>
          <strong>Left: the strong law of large numbers.</strong> Every path of X̄<sub>n</sub> enters
          the band ±${EPS} and, from some n on, stays there; across paths,
          P(|X̄<sub>n</sub>| &gt; ${EPS}) falls to 0. That is convergence almost surely, and therefore
          in probability.
        </p>
        <p>
          <strong>Right: the central limit theorem.</strong> Z<sub>n</sub> does not settle on any
          path. It keeps crossing ±1.96, and by the law of the iterated logarithm it comes close to
          ±√(2 log log n) infinitely often. Yet at each fixed n its <em>distribution</em> is close to
          N(0, 1): P(|Z<sub>n</sub>| &gt; 1.96) stays near 5% and the histogram matches the bell curve.
        </p>
        <p>
          <strong>Why this is not convergence in probability.</strong> If Z<sub>n</sub> converged in
          probability to some Z, then Z<sub>2n</sub> − Z<sub>n</sub> would converge to 0 in probability.
          But Z<sub>2n</sub> − Z<sub>n</sub> has variance 2 − √2 ≈ ${num(DIFF_VARIANCE, 3)} for every n,
          and P(|Z<sub>2n</sub> − Z<sub>n</sub>| &gt; ½) tends to ${num(DIFF_LIMIT, 3)}, not 0: the last
          column does not move. The CLT is a statement about laws, and only about laws.
        </p>
      </div>

    </section>
  `;
}

export function initHmw10LlnClt() {
  const root = document.getElementById('hmw10-lln');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const seedInput = $('hmw10-lln-seed');
  const nSelect = $('hmw10-lln-n');
  const status = $('hmw10-lln-status');
  const meanBox = $('hmw10-lln-mean');
  const zBox = $('hmw10-lln-z');
  const histBox = $('hmw10-lln-hist');

  const controller = new AbortController();
  const { signal } = controller;
  let data = null;
  let timer = null;
  let lastWidth = 0;

  function compute() {
    const seed = Number(seedInput.value);
    if (seedInput.value.trim() === '' || !Number.isInteger(seed) || seed < 0 || seed > 0xFFFFFFFF) {
      status.textContent = 'The seed must be a whole number from 0 to 4294967295.';
      return;
    }
    status.textContent = 'Simulating…';
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (signal.aborted) return;
      data = {
        paths: samplePaths({ paths: 6, N: N_PATHS, seed }),
        stats: checkpointStats({ M: 1000, checkpoints: CHECKPOINTS, eps: EPS, seed: (seed + 1) >>> 0 })
      };
      status.textContent = `Six paths up to n = ${N_PATHS.toLocaleString('en-US')} (seed ${seed}); 1,000 more paths up to n = 20,000 for the table.`;
      $('hmw10-lln-table').innerHTML = data.stats.map(r => `
        <tr>
          <th scope="row">${r.n.toLocaleString('en-US')}</th>
          <td>${num(r.lln, 3)} (${num(r.exactLln, 3)})</td>
          <td>${num(r.clt, 3)} (${num(r.exactClt, 3)})</td>
          <td>${num(r.diff, 3)} (→ ${num(DIFF_LIMIT, 3)})</td>
        </tr>`).join('');
      draw();
    }, 20);
  }

  function draw() {
    if (!data) return;
    lastWidth = meanBox.clientWidth;
    const xMax = Math.log10(N_PATHS);
    const axis = { xDomain: [0, xMax], xTicks: logTicks(0, xMax), xFormat: powerLabel, xLabel: 'n (log scale)' };
    const band = y => ({ points: [[0, y], [xMax, y]], color: CHART_COLORS.theory, width: 1.3, dash: '5 4' });

    meanBox.innerHTML = renderLineChart({
      width: meanBox.clientWidth, height: 260,
      title: 'Six paths of the sample mean, converging to 0',
      ...axis, yLabel: 'X̄_n', yDomain: [-1.05, 1.05],
      lines: [band(EPS), band(-EPS), ...data.paths.paths.map((p, i) => ({
        points: p.mean.map(([n, v]) => [Math.log10(n), v]), color: PATH_COLORS[i], width: 1.2
      }))]
    });

    const env = lilEnvelope(N_PATHS);
    const zs = data.paths.paths.flatMap(p => p.z.map(([, v]) => Math.abs(v)));
    const zMax = Math.max(3.2, ...zs) * 1.05;
    zBox.innerHTML = renderLineChart({
      width: zBox.clientWidth, height: 260,
      title: 'Six paths of the standardized sum, oscillating without converging',
      ...axis, yLabel: 'Z_n', yDomain: [-zMax, zMax],
      lines: [
        { points: env.map(([n, v]) => [Math.log10(n), v]), color: CHART_COLORS.theory, width: 1.3, dash: '5 4' },
        { points: env.map(([n, v]) => [Math.log10(n), -v]), color: CHART_COLORS.theory, width: 1.3, dash: '5 4' },
        { points: [[0, 1.96], [xMax, 1.96]], color: CHART_COLORS.title, width: 1, dash: '2 4' },
        { points: [[0, -1.96], [xMax, -1.96]], color: CHART_COLORS.title, width: 1, dash: '2 4' },
        ...data.paths.paths.map((p, i) => ({ points: p.z.map(([n, v]) => [Math.log10(n), v]), color: PATH_COLORS[i], width: 1.2 }))
      ]
    });

    drawHist();
  }

  function drawHist() {
    if (!data) return;
    const n = Number(nSelect.value);
    const row = data.stats.find(r => r.n === n);
    // Z_n lives on the lattice (2b − n)/√n, b = 0 … n, with step 2/√n.
    // Each bin holds a whole number of lattice points (at least 0.25 wide),
    // so that no bin is favoured by the lattice.
    const step = 2 / Math.sqrt(n);
    const group = Math.max(1, Math.round(0.25 / step));
    const width = group * step;
    const lo = -4;
    const hi = 4;
    const first = Math.ceil((lo * Math.sqrt(n) + n) / 2);
    const bins = [];
    for (let b = first; (2 * b - n) / Math.sqrt(n) <= hi; b += group) {
      const left = (2 * b - n) / Math.sqrt(n) - step / 2;
      bins.push({ from: left, to: left + width, count: 0 });
    }
    for (const z of row.z) {
      const b = Math.round((z * Math.sqrt(n) + n) / 2);
      const k = Math.floor((b - first) / group);
      if (k >= 0 && k < bins.length) bins[k].count++;
    }
    bins.forEach(b => { b.density = b.count / (row.z.length * width); });
    const curve = [];
    for (let i = 0; i <= 200; i++) { const x = lo + ((hi - lo) * i) / 200; curve.push([x, normalPdf(x)]); }

    histBox.innerHTML = renderHistogram({
      width: histBox.clientWidth, height: 240,
      title: `Histogram of Z_n at n = ${n} over 1,000 paths, with the standard normal density`,
      xLabel: `Z_n at n = ${n.toLocaleString('en-US')}`,
      bins, xDomain: [lo, hi], curve,
      yMax: Math.max(0.45, ...bins.map(b => b.density)) * 1.08
    });
  }

  seedInput.addEventListener('change', compute, { signal });
  nSelect.addEventListener('change', drawHist, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(meanBox.clientWidth - lastWidth) > 4) draw();
  });
  observer.observe(meanBox);

  compute();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
