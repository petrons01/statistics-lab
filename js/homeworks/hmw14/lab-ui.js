/*
 * Statistics-Lab — Homework 9.2 (internal folder: hmw14)
 * Section 04 — Lab: line and parabola on the same data
 *
 * Data: the datasets of Homework 8 (Galton, Anscombe), points drawn by
 * clicking on the chart, or a CSV file chosen by the visitor (read in
 * the browser, never sent anywhere).
 */

import { DATASETS, getDataset, loadCsv, numericColumns, pairsFrom } from '../hmw12/regression.js';
import { renderScatter, scatterGeometry, paddedDomain } from '../hmw12/scatter-chart.js';
import { num } from '../hmw12/regression-ui.js';
import { parseCsv } from '../hmw9/dataset.js';
import { escapeHtml, plural } from '../hmw9/format.js';
import { createRandom } from '../hmw4/random.js';
import { compareFits } from './quadratic.js';

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_DRAWN = 200;
const DRAW_DOMAIN = [0, 10];
const DRAW_START = [[1, 2.1], [2, 4.2], [3, 5.9], [4, 6.6], [5, 7.3], [6, 7.0], [7, 6.4], [8, 4.9], [9, 3.2]];
const COLORS = Object.freeze({ line: '#f8c879', parabola: '#67e2c5', points: '#8ab4ff', resLine: '#f8c879', resQuad: '#67e2c5' });

const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;
const pct = v => (v === null || v === undefined || !Number.isFinite(v) ? '—' : `${(100 * v).toFixed(2)}%`);

export function renderHmw14Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw14-lab" aria-labelledby="hmw14-lab-title">

      <div class="panel-label">04 / LAB — LINE AGAINST PARABOLA</div>

      <h2 id="hmw14-lab-title">Same Data, Two Models, Two R²</h2>

      <p>
        Choose a dataset and two numeric columns, load your own CSV file, or draw points by clicking
        on the chart. The program fits the line of Homework 8 and the least-squares parabola, and
        compares their R² with r², checking numerically the identities of section 03. Your file is
        read by your browser and is not sent anywhere.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw14-dataset">Dataset</label>
          <select id="hmw14-dataset" class="hmw4-select">
            ${DATASETS.map(d => `<option value="${d.id}" ${d.id === 'anscombe2' ? 'selected' : ''}>${d.label}</option>`).join('')}
            <option value="draw">Draw points</option>
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw14-x">Variable X</label>
          <select id="hmw14-x" class="hmw4-select"></select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw14-y">Variable Y</label>
          <select id="hmw14-y" class="hmw4-select"></select>
        </div>
        <div class="hmw4-field">
          <span class="hmw4-label" id="hmw14-file-label">Your own data</span>
          <label class="hmw9-upload">
            <input id="hmw14-file" class="hmw9-file-input" type="file"
                   accept=".csv,.tsv,.txt,text/csv,text/plain"
                   aria-labelledby="hmw14-file-label hmw14-file-button" />
            <span id="hmw14-file-button">Load a CSV file</span>
          </label>
        </div>
      </div>

      <div class="hmw4-controls hmw12-draw-controls" id="hmw14-draw" hidden>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw14-draw-x">New point x (0–10)</label>
          <input id="hmw14-draw-x" class="hmw4-input" type="number" min="0" max="10" step="0.1" value="5" />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw14-draw-y">New point y (0–10)</label>
          <input id="hmw14-draw-y" class="hmw4-input" type="number" min="0" max="10" step="0.1" value="5" />
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw14-draw-add" class="button button-ghost">Add point</button>
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw14-draw-undo" class="button button-ghost">Undo</button>
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw14-draw-clear" class="button button-ghost">Clear</button>
        </div>
      </div>

      <p id="hmw14-status" class="hmw4-status" role="status" aria-live="polite">Loading the dataset…</p>

      <p id="hmw14-note" class="hmw9-chart-note"></p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">Data, line and parabola</h3>
          <div class="hmw4-chart" id="hmw14-chart"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">Residuals of the two fits</h3>
          <div class="hmw4-chart" id="hmw14-residuals"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${COLORS.points}"></i> Data</span>
        <span><i style="background:${COLORS.line}"></i> Line ŷ = a + b x (dashed), and its residuals</span>
        <span><i style="background:${COLORS.parabola}"></i> Parabola ŷ = a + b x + c x², and its residuals</span>
      </div>

      <div class="hmw4-metrics" id="hmw14-metrics"></div>

      <h3>4.1 — The Two Fits Side by Side</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>Coefficients and sums of squares of the two models, on the same data.</caption>
          <thead>
            <tr><th scope="col">Quantity</th><th scope="col">Line</th><th scope="col">Parabola</th></tr>
          </thead>
          <tbody id="hmw14-fit-body"></tbody>
        </table>
      </div>

      <h3>4.2 — The Identities of Section 03, Checked</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw12-check">
          <caption>Each pair of rows should agree up to rounding.</caption>
          <thead>
            <tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">Value</th></tr>
          </thead>
          <tbody id="hmw14-check-body"></tbody>
        </table>
      </div>

      <div class="hmw4-interpretation" id="hmw14-interpretation"></div>

    </section>
  `;
}

export function initHmw14Lab() {
  const root = document.getElementById('hmw14-lab');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const datasetSelect = $('hmw14-dataset');
  const xSelect = $('hmw14-x');
  const ySelect = $('hmw14-y');
  const fileInput = $('hmw14-file');
  const status = $('hmw14-status');
  const note = $('hmw14-note');
  const chartBox = $('hmw14-chart');
  const resBox = $('hmw14-residuals');
  const drawBox = $('hmw14-draw');

  const controller = new AbortController();
  const { signal } = controller;

  let source = null;
  let upload = null;
  let drawn = DRAW_START.map(p => [...p]);
  let state = null;
  let geometry = null;
  let token = 0;
  const widths = { chart: 0, res: 0 };

  /* ---------- data sources ---------- */

  function fillSelects(numeric, xName, yName) {
    const options = numeric.map(c => `<option value="${c.index}">${escapeHtml(c.name)}</option>`).join('');
    xSelect.innerHTML = options;
    ySelect.innerHTML = options;
    const find = name => numeric.find(c => c.name === name)?.index;
    xSelect.value = String(find(xName) ?? numeric[0]?.index ?? '');
    ySelect.value = String(find(yName) ?? numeric[Math.min(1, numeric.length - 1)]?.index ?? '');
  }

  function setDrawMode(on) {
    drawBox.hidden = !on;
    xSelect.disabled = on;
    ySelect.disabled = on;
    if (on) {
      xSelect.innerHTML = '<option>x (click)</option>';
      ySelect.innerHTML = '<option>y (click)</option>';
    }
  }

  async function useBundled(id) {
    const meta = getDataset(id);
    const mine = ++token;
    setDrawMode(false);
    status.textContent = `Loading ${meta.file}…`;
    try {
      const parsed = await loadCsv(meta.file, signal);
      if (signal.aborted || mine !== token) return;
      const numeric = numericColumns(parsed.columns, parsed.records);
      source = { kind: 'bundled', ...parsed, numeric, meta };
      fillSelects(numeric, meta.x, meta.y);
      compute();
    } catch (error) {
      if (signal.aborted || mine !== token) return;
      status.textContent = `The dataset could not be loaded: ${error.message}`;
    }
  }

  function selectSource() {
    const id = datasetSelect.value;
    if (id === 'draw') {
      ++token;
      setDrawMode(true);
      source = { kind: 'draw', meta: null };
      compute();
    } else if (id === 'upload' && upload) {
      ++token;
      setDrawMode(false);
      source = { kind: 'upload', ...upload, meta: null };
      fillSelects(upload.numeric, null, null);
      compute();
    } else {
      useBundled(id);
    }
  }

  function readFile(file) {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      status.textContent = `${file.name} is ${(file.size / 1048576).toFixed(1)} MB; the limit is 20 MB. The previous selection is still shown.`;
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (signal.aborted) return;
      const parsed = parseCsv(reader.result);
      const numeric = numericColumns(parsed.columns, parsed.records);
      if (parsed.records.length < 3 || numeric.length < 1) {
        status.textContent = `${file.name}: the file needs a header line and at least 3 records with numeric values. The previous selection is still shown.`;
        return;
      }
      upload = { name: file.name, ...parsed, numeric };
      let option = datasetSelect.querySelector('option[value="upload"]');
      if (!option) {
        option = document.createElement('option');
        option.value = 'upload';
        datasetSelect.append(option);
      }
      option.textContent = `Your file: ${file.name}`;
      datasetSelect.value = 'upload';
      selectSource();
    };
    reader.onerror = () => { status.textContent = 'The file could not be read.'; };
    reader.readAsText(file);
  }

  /* ---------- computation ---------- */

  function currentPairs() {
    if (source.kind === 'draw') return { xs: drawn.map(p => p[0]), ys: drawn.map(p => p[1]), skipped: 0, xName: 'x', yName: 'y' };
    const xi = Number(xSelect.value);
    const yi = Number(ySelect.value);
    return { ...pairsFrom(source.records, xi, yi), xName: source.columns[xi], yName: source.columns[yi] };
  }

  function compute() {
    if (!source) return;
    const pairs = currentPairs();
    const fits = compareFits(pairs.xs, pairs.ys);
    const meta = source.meta;
    const sameDefault = meta && pairs.xName === meta.x && pairs.yName === meta.y;
    const xLabel = sameDefault ? meta.xLabel : pairs.xName;
    const yLabel = sameDefault ? meta.yLabel : pairs.yName;

    let jitterX = null;
    let jitterY = null;
    if (meta?.jitter) {
      const u = createRandom(2026);
      jitterX = pairs.xs.map(() => (2 * u() - 1) * meta.jitter);
      jitterY = pairs.ys.map(() => (2 * u() - 1) * meta.jitter);
    }
    state = { pairs, fits, xLabel, yLabel, jitterX, jitterY };

    const { line, quad } = fits;
    const what = source.kind === 'draw'
      ? `${plural(pairs.xs.length, 'point')} drawn (at most ${MAX_DRAWN}). Click inside the left chart to add one.`
      : `${plural(pairs.xs.length, 'pair')} of numbers${pairs.skipped ? `, ${plural(pairs.skipped, 'record')} skipped because a value is missing or not a number` : ''}.`;
    const problems = [];
    if (!line.ok) problems.push(`No fit: ${line.reason}.`);
    else if (line.xConstant) problems.push('X is constant: neither the line nor the parabola is determined.');
    else if (!quad.ok) problems.push(`No parabola: ${quad.reason}.`);
    if (line.ok && line.yConstant) problems.push('Y is constant: every fit is the horizontal line y = ȳ and R² is undefined (SST = 0).');
    status.textContent = [what, ...problems].join(' ');

    note.innerHTML = source.kind === 'bundled'
      ? escapeHtml(sameDefault ? meta.note : `${meta.label}, columns chosen by you.`)
      : source.kind === 'upload'
        ? `Your file <strong>${escapeHtml(upload.name)}</strong>: ${plural(upload.records.length, 'record')}, ${plural(upload.numeric.length, 'numeric column')}. Decimal commas are read as decimal points.`
        : 'Click on the chart or use the fields to add points. Try an arch, then a straight run, and compare the two R².';

    renderNumbers();
    draw();
  }

  function renderNumbers() {
    const { fits } = state;
    const { line, quad } = fits;
    const okLine = line.ok && line.b !== null;
    const okBoth = okLine && quad.ok && fits.lineR2 !== null && fits.lineR2 !== undefined;

    $('hmw14-metrics').innerHTML = !okLine ? '' : [
      metric('n', fits.n.toLocaleString('en-US')),
      metric('r² (LINE)', num(fits.rYX2, 4)),
      metric('R² (PARABOLA)', quad.ok ? num(quad.r2, 4) : '—'),
      metric('GAIN R²<sub>par</sub> − r²', okBoth ? num(quad.r2 - fits.rYX2, 4) : '—'),
      metric('ADJUSTED R² (LINE)', num(fits.lineAdjR2, 4)),
      metric('ADJUSTED R² (PARABOLA)', quad.ok ? num(quad.adjR2, 4) : '—')
    ].join('');

    const cell = v => num(v, 4);
    $('hmw14-fit-body').innerHTML = !okLine ? '<tr><td colspan="3">No fit.</td></tr>' : [
      ['Intercept a', cell(line.a), quad.ok ? cell(quad.a) : '—'],
      ['Slope b', cell(line.b), quad.ok ? cell(quad.b) : '—'],
      ['Curvature c', '0 (no x² term)', quad.ok ? cell(quad.c) : '—'],
      ['Vertex of the parabola −b/(2c)', '—', quad.ok && quad.vertex !== null ? cell(quad.vertex) : '—'],
      ['Residual sum of squares SSE', cell(fits.lineSSE), quad.ok ? cell(quad.sse) : '—'],
      ['Total sum of squares SST', cell(line.sst), quad.ok ? cell(quad.sst) : '—'],
      ['R² = 1 − SSE/SST', cell(fits.lineR2), quad.ok ? cell(quad.r2) : '—'],
      ['Adjusted R²', cell(fits.lineAdjR2), quad.ok ? cell(quad.adjR2) : '—']
    ].map(([q, a, b]) => `<tr><th scope="row">${q}</th><td>${a}</td><td>${b}</td></tr>`).join('');

    const six = v => num(v, 6);
    const rows = !okLine ? [] : [
      ['R² of the line', '1 − SSE<sub>lin</sub>/SST', six(fits.lineR2)],
      ['Square of Pearson r', 'r(x, y)²', six(fits.rYX2), true],
      ...(quad.ok ? [
        ['R² of the parabola', '1 − SSE<sub>par</sub>/SST', six(quad.r2)],
        ['Squared correlation of y and ŷ', 'r(y, ŷ)²', six(quad.rYHat2), true],
        ['Decomposition SSR + SSE', 'Σ(ŷ − ȳ)² + Σ(y − ŷ)²', num(quad.ssr + quad.sse, 4)],
        ['Total', 'SST = Σ(y − ȳ)²', num(quad.sst, 4), true],
        ['Share of SSE<sub>lin</sub> explained by x²', 'r²<sub>p</sub> = (SSE<sub>lin</sub> − SSE<sub>par</sub>)/SSE<sub>lin</sub>', six(fits.partial)],
        ['r² + (1 − r²)·r²<sub>p</sub>', 'should equal R² of the parabola', six(fits.identity), true],
        ['Correlation of the line\'s residuals with x²', 'zero exactly when c = 0', six(fits.residualX2)],
        ['Not R²: squared correlation of y with x²', 'r(x², y)²', six(fits.rYXsquared2)]
      ] : [])
    ];
    $('hmw14-check-body').innerHTML = rows.length
      ? rows.map(([q, f, v, sep]) => `<tr${sep ? ' class="hmw14-pair-end"' : ''}><th scope="row">${q}</th><td>${f}</td><td>${v}</td></tr>`).join('')
      : '<tr><td colspan="3">No fit.</td></tr>';

    $('hmw14-interpretation').innerHTML = interpretation();
  }

  function interpretation() {
    const { fits } = state;
    const { line, quad } = fits;
    if (!line.ok || line.b === null) {
      return '<p><strong>Nothing to fit.</strong> Least squares needs at least two points with different x; the parabola needs three different x.</p>';
    }
    const ps = [];
    if (!quad.ok) {
      ps.push(`<strong>The parabola is not determined.</strong> With only ${quad.distinct} distinct value${quad.distinct === 1 ? '' : 's'} of x,
        infinitely many parabolas fit equally well: through two points, a + bx + cx² can take any curvature c.
        In matrix terms the columns 1, x, x² are linearly dependent on these data and XᵀX is singular.
        ${state.pairs.xName === 'x4' ? 'Anscombe IV is the extreme case: ten points at x = 8 and one at x = 19.' : ''}`);
      return ps.map(p => `<p>${p}</p>`).join('');
    }
    if (fits.rYX2 === null || quad.r2 === null) {
      ps.push('<strong>R² is undefined</strong> when y does not vary: SST = 0 and there is nothing to explain.');
      return ps.map(p => `<p>${p}</p>`).join('');
    }
    const gain = quad.r2 - fits.rYX2;
    ps.push(`<strong>R² can only grow.</strong> The line is the parabola with c = 0, so the best parabola fits at least as well:
      SSE falls from ${num(fits.lineSSE, 4)} to ${num(quad.sse, 4)} and R² rises from r² = ${num(fits.rYX2, 4)} to
      ${num(quad.r2, 4)}. The x² term explains r²<sub>p</sub> = ${pct(fits.partial)} of what the line left unexplained.
      ${gain < 0.01 ? 'Here the gain is negligible: the curvature c is close to zero and the data are essentially linear, or simply noisy.' : gain > 0.2 ? 'Here the gain is large: the relation is curved, and the line was the wrong model.' : 'The gain is moderate.'}`);
    ps.push(`<strong>Which R² is a squared correlation?</strong> For the line, R² = r(x, y)²: the identity of Homework 8. For the
      parabola, R² = r(y, ŷ)² = ${num(quad.rYHat2, 6)}, the squared correlation between the data and the fitted values, and
      it is not r(x², y)² = ${num(fits.rYXsquared2, 4)}. R² equals r² only if c = 0, that is when the residuals of the line are
      uncorrelated with x²; here their correlation is ${num(fits.residualX2, 4)}.`);
    ps.push(`<strong>Adjusted R².</strong> Penalizing the extra coefficient, the line scores ${num(fits.lineAdjR2, 4)} and the parabola
      ${num(quad.adjR2, 4)}${quad.adjR2 < fits.lineAdjR2 ? ': after the penalty the parabola is worse, a sign that its gain is only fitting noise' : quad.adjR2 > fits.lineAdjR2 + 0.01 ? ': the curvature earns its place' : ': almost the same'}.
      Look at the residuals on the right: a curved pattern in the line's residuals is what the parabola removes.`);
    if (state.pairs.xName === 'x2' && state.pairs.yName === 'y2') {
      ps.push(`<strong>Anscombe II is a parabola.</strong> The line has r² = 0.666, like the other three sets, but the parabola
        passes through every point: R² = ${num(quad.r2, 6)}, short of 1 only because the data are rounded to two decimals.
        A respectable r² hid a relation that is deterministic and not linear.`);
    }
    return ps.map(p => `<p>${p}</p>`).join('');
  }

  /* ---------- charts ---------- */

  function draw() {
    if (!state) return;
    const { pairs, fits, xLabel, yLabel, jitterX, jitterY } = state;
    const { line, quad } = fits;
    const isDraw = source.kind === 'draw';
    const xs = pairs.xs;
    const ys = pairs.ys;
    const xDomain = isDraw ? DRAW_DOMAIN : paddedDomain(xs.length ? xs : [0, 1]);
    const yDomain = isDraw ? DRAW_DOMAIN : paddedDomain(ys.length ? ys : [0, 1]);
    const height = chartBox.clientWidth < 520 ? 300 : 340;

    widths.chart = chartBox.clientWidth;
    const curves = [];
    if (quad.ok) {
      const grid = Array.from({ length: 161 }, (_, i) => xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / 160);
      curves.push({ points: grid.map(x => [x, quad.fitAt(x)]), color: COLORS.parabola, width: 2.4 });
    }
    if (line.ok && line.b !== null) {
      curves.push({ points: [[xDomain[0], line.a + line.b * xDomain[0]], [xDomain[1], line.a + line.b * xDomain[1]]], color: COLORS.line, width: 2, dash: '7 4' });
    }
    const options = {
      width: chartBox.clientWidth, height,
      title: `Scatter plot of ${yLabel} against ${xLabel}, with the least-squares line and parabola`,
      xLabel, yLabel, xDomain, yDomain, xs, ys, jitterX, jitterY, curves,
      pointColor: COLORS.points, crosshair: isDraw
    };
    chartBox.innerHTML = renderScatter(options);
    geometry = scatterGeometry(options);

    widths.res = resBox.clientWidth;
    const sets = [];
    const rx = jitterX ? xs.map((x, i) => x + jitterX[i]) : xs;
    if (fits.linResiduals) sets.push({ xs: rx, ys: fits.linResiduals, color: COLORS.resLine });
    if (fits.quadResiduals) sets.push({ xs: rx, ys: fits.quadResiduals, color: COLORS.resQuad });
    const all = sets.flatMap(s => s.ys);
    const m = Math.max(1e-9, ...all.map(Math.abs)) * 1.12;
    resBox.innerHTML = renderScatter({
      width: resBox.clientWidth, height,
      title: `Residuals of the line and of the parabola against ${xLabel}`,
      xLabel, yLabel: 'Residual y − ŷ', xDomain, yDomain: [-m, m],
      xs: [], ys: [], extraPoints: sets, hLines: [0]
    });
  }

  /* ---------- drawing points ---------- */

  function addPoint(x, y) {
    if (drawn.length >= MAX_DRAWN) {
      status.textContent = `The limit is ${MAX_DRAWN} points: use Undo or Clear.`;
      return;
    }
    drawn.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
    compute();
  }

  chartBox.addEventListener('click', event => {
    if (source?.kind !== 'draw' || !geometry) return;
    const svg = chartBox.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scale = geometry.w / rect.width;
    const x = geometry.dataX((event.clientX - rect.left) * scale);
    const y = geometry.dataY((event.clientY - rect.top) * scale);
    if (x < DRAW_DOMAIN[0] || x > DRAW_DOMAIN[1] || y < DRAW_DOMAIN[0] || y > DRAW_DOMAIN[1]) return;
    addPoint(x, y);
  }, { signal });

  $('hmw14-draw-add').addEventListener('click', () => {
    const xIn = $('hmw14-draw-x');
    const yIn = $('hmw14-draw-y');
    const x = Number(xIn.value);
    const y = Number(yIn.value);
    if (xIn.value.trim() === '' || yIn.value.trim() === '' || !(x >= 0 && x <= 10) || !(y >= 0 && y <= 10)) {
      status.textContent = 'Both coordinates must be numbers from 0 to 10.';
      return;
    }
    addPoint(x, y);
  }, { signal });
  $('hmw14-draw-undo').addEventListener('click', () => { drawn.pop(); compute(); }, { signal });
  $('hmw14-draw-clear').addEventListener('click', () => { drawn = []; compute(); }, { signal });

  datasetSelect.addEventListener('change', selectSource, { signal });
  xSelect.addEventListener('change', compute, { signal });
  ySelect.addEventListener('change', compute, { signal });
  fileInput.addEventListener('change', () => { readFile(fileInput.files[0]); fileInput.value = ''; }, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(chartBox.clientWidth - widths.chart) > 4 || Math.abs(resBox.clientWidth - widths.res) > 4) draw();
  });
  observer.observe(chartBox);
  observer.observe(resBox);

  selectSource();

  return () => {
    controller.abort();
    observer.disconnect();
  };
}
