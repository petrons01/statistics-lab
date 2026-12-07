/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Section 04 — Lab: both regression lines on any dataset
 *
 * Sources: two bundled datasets (Galton 1886, Anscombe 1973), points
 * drawn by clicking on the chart, or a CSV file chosen by the visitor
 * (read in the browser, never sent anywhere).
 */

import { DATASETS, getDataset, loadCsv, numericColumns, pairsFrom, regressionSummary, angleBetween } from './regression.js';
import { renderScatter, scatterGeometry, paddedDomain, LINE_COLORS } from './scatter-chart.js';
import { parseCsv } from '../hmw9/dataset.js';
import { escapeHtml, plural } from '../hmw9/format.js';
import { createRandom } from '../hmw4/random.js';

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_DRAWN = 200;
const DRAW_DOMAIN = [0, 10];
const DRAW_START = [[1.5, 2.2], [2.8, 3.9], [4.1, 3.4], [5.3, 5.6], [6.6, 5.1], [7.9, 7.4], [8.7, 6.6]];

const UNITS = [
  { id: 'raw', label: 'Original units' },
  { id: 'z', label: 'Standard units' }
];

/** Number with a true minus sign and the given significant decimals. */
export function num(value, digits = 4) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  if (value !== 0 && Math.abs(value) < 10 ** -digits) {
    const [m, e] = value.toExponential(2).split('e');
    return `${m.replace('-', '−')} × 10${superscript(Number(e))}`;
  }
  return value.toFixed(digits).replace('-', '−');
}
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const superscript = n => String(n).split('').map(c => SUP[c] ?? c).join('');

/** "a + b x" written with the right sign. */
const lineText = (left, a, b, right, digits) =>
  `${left} = ${num(a, digits)} ${b < 0 ? '−' : '+'} ${num(Math.abs(b), digits)} ${right}`;

const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;

export function renderHmw12Lab() {
  return `
    <section class="panel hmw4-lab" id="hmw12-lab" aria-labelledby="hmw12-lab-title">

      <div class="panel-label">04 / LAB — BOTH REGRESSION LINES ON ANY DATASET</div>

      <h2 id="hmw12-lab-title">Two Lines, One Correlation</h2>

      <p>
        Choose a dataset and two numeric columns, load your own CSV file, or draw points by clicking
        on the chart. The program computes the means, variances and covariance in two passes, then
        both regression lines and r, and checks numerically that r = sign(b)·√(b·b′). Your file is
        read by your browser and is not sent anywhere.
      </p>

      <div class="hmw4-controls">

        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw12-dataset">Dataset</label>
          <select id="hmw12-dataset" class="hmw4-select">
            ${DATASETS.map((d, i) => `<option value="${d.id}" ${i === 0 ? 'selected' : ''}>${d.label}</option>`).join('')}
            <option value="draw">Draw points</option>
          </select>
        </div>

        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-x">Variable X</label>
          <select id="hmw12-x" class="hmw4-select"></select>
        </div>

        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-y">Variable Y</label>
          <select id="hmw12-y" class="hmw4-select"></select>
        </div>

        <div class="hmw4-field">
          <span class="hmw4-label" id="hmw12-file-label">Your own data</span>
          <label class="hmw9-upload">
            <input id="hmw12-file" class="hmw9-file-input" type="file"
                   accept=".csv,.tsv,.txt,text/csv,text/plain"
                   aria-labelledby="hmw12-file-label hmw12-file-button" />
            <span id="hmw12-file-button">Load a CSV file</span>
          </label>
        </div>

      </div>

      <div class="hmw4-controls hmw12-draw-controls" id="hmw12-draw" hidden>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-draw-x">New point x (0–10)</label>
          <input id="hmw12-draw-x" class="hmw4-input" type="number" min="0" max="10" step="0.1" value="5" />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-draw-y">New point y (0–10)</label>
          <input id="hmw12-draw-y" class="hmw4-input" type="number" min="0" max="10" step="0.1" value="5" />
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw12-draw-add" class="button button-ghost">Add point</button>
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw12-draw-undo" class="button button-ghost">Undo</button>
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw12-draw-clear" class="button button-ghost">Clear</button>
        </div>
      </div>

      <div class="hmw4-segmented hmw4-segmented-small" role="radiogroup" aria-label="Units of the chart and of the statistics">
        ${UNITS.map((u, i) => `
          <label class="hmw4-segment">
            <input type="radio" name="hmw12-units" value="${u.id}" ${i === 0 ? 'checked' : ''} />
            <span>${u.label}</span>
          </label>`).join('')}
      </div>

      <p id="hmw12-status" class="hmw4-status" role="status" aria-live="polite">Loading the dataset…</p>

      <p id="hmw12-note" class="hmw9-chart-note"></p>

      <div class="hmw4-chart" id="hmw12-chart"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${LINE_COLORS.yOnX}"></i> Y on X: ŷ = a + b x</span>
        <span><i style="background:${LINE_COLORS.xOnY}"></i> X on Y: x̂ = a′ + b′ y (dashed)</span>
        <span><i style="background:${LINE_COLORS.centroid}"></i> Centroid (x̄, ȳ)</span>
        <span id="hmw12-diagonal-key" hidden><i style="background:#c4dde3"></i> Diagonal z<sub>y</sub> = z<sub>x</sub> (dotted)</span>
      </div>

      <div class="hmw4-metrics" id="hmw12-metrics"></div>

      <h3>4.1 — The Two Lines and the Check</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw12-check">
          <caption>Both regressions from the same five sums, and r from their slopes.</caption>
          <thead>
            <tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">Value</th></tr>
          </thead>
          <tbody id="hmw12-check-body"></tbody>
        </table>
      </div>

      <div class="hmw4-interpretation" id="hmw12-interpretation"></div>

    </section>
  `;
}

export function initHmw12Lab() {
  const root = document.getElementById('hmw12-lab');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const datasetSelect = $('hmw12-dataset');
  const xSelect = $('hmw12-x');
  const ySelect = $('hmw12-y');
  const fileInput = $('hmw12-file');
  const status = $('hmw12-status');
  const note = $('hmw12-note');
  const chartBox = $('hmw12-chart');
  const drawBox = $('hmw12-draw');

  const controller = new AbortController();
  const { signal } = controller;

  let source = null;          // { kind, columns, records, meta, numeric }
  let upload = null;          // the visitor's parsed file
  let drawn = DRAW_START.map(p => [...p]);
  let state = null;
  let lastWidth = 0;
  let geometry = null;
  let token = 0;

  const units = () => root.querySelector('input[name="hmw12-units"]:checked')?.value ?? 'raw';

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

  function useUpload() {
    ++token;
    setDrawMode(false);
    source = { kind: 'upload', ...upload, meta: null };
    fillSelects(upload.numeric, null, null);
    compute();
  }

  function useDraw() {
    ++token;
    setDrawMode(true);
    source = { kind: 'draw', meta: null };
    compute();
  }

  function selectSource() {
    const id = datasetSelect.value;
    if (id === 'draw') useDraw();
    else if (id === 'upload' && upload) useUpload();
    else useBundled(id);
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
      if (parsed.columns.length < 1 || parsed.records.length < 3 || numeric.length < 1) {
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
      useUpload();
    };
    reader.onerror = () => { status.textContent = 'The file could not be read.'; };
    reader.readAsText(file);
  }

  /* ---------- computation ---------- */

  function currentPairs() {
    if (source.kind === 'draw') {
      return { xs: drawn.map(p => p[0]), ys: drawn.map(p => p[1]), skipped: 0, xName: 'x', yName: 'y' };
    }
    const xi = Number(xSelect.value);
    const yi = Number(ySelect.value);
    const pairs = pairsFrom(source.records, xi, yi);
    return { ...pairs, xName: source.columns[xi], yName: source.columns[yi] };
  }

  function compute() {
    if (!source) return;
    const pairs = currentPairs();
    const raw = regressionSummary(pairs.xs, pairs.ys);
    const standard = units() === 'z';
    const meta = source.meta;
    const sameDefault = meta && pairs.xName === meta.x && pairs.yName === meta.y;

    // Labels of the axes
    let xLabel = meta && sameDefault ? meta.xLabel : pairs.xName;
    let yLabel = meta && sameDefault ? meta.yLabel : pairs.yName;
    // Names used in the sentences of the interpretation
    const xWord = meta && sameDefault && meta.xName ? meta.xName : pairs.xName;
    const yWord = meta && sameDefault && meta.yName ? meta.yName : pairs.yName;

    // Points in the units shown
    let xs = pairs.xs;
    let ys = pairs.ys;
    let summary = raw;
    const canStandardize = raw.ok && !raw.xConstant && !raw.yConstant;
    if (standard && canStandardize) {
      xs = xs.map(x => (x - raw.meanX) / raw.sdX);
      ys = ys.map(y => (y - raw.meanY) / raw.sdY);
      summary = regressionSummary(xs, ys);
      xLabel = `z-score of ${xLabel}`;
      yLabel = `z-score of ${yLabel}`;
    }

    // Display-only jitter for data recorded in classes (Galton)
    let jitterX = null;
    let jitterY = null;
    if (meta?.jitter && !standard) {
      const u = createRandom(2026);
      jitterX = xs.map(() => (2 * u() - 1) * meta.jitter);
      jitterY = ys.map(() => (2 * u() - 1) * meta.jitter);
    }

    state = { pairs, raw, summary, xs, ys, jitterX, jitterY, xLabel, yLabel, xWord, yWord, standard: standard && canStandardize };

    // Status line
    const what = source.kind === 'draw'
      ? `${plural(pairs.xs.length, 'point')} drawn (at most ${MAX_DRAWN}). Click inside the chart to add one.`
      : `${plural(pairs.xs.length, 'pair')} of numbers${pairs.skipped ? `, ${plural(pairs.skipped, 'record')} skipped because a value is missing or not a number` : ''}.`;
    const problem = !raw.ok ? ` No statistics: ${raw.reason}.`
      : raw.xConstant && raw.yConstant ? ' Both variables are constant: no line and no r.'
        : raw.xConstant ? ' X is constant: Y on X and r are undefined; X on Y is the vertical line x = x̄.'
          : raw.yConstant ? ' Y is constant: X on Y and r are undefined; Y on X is the horizontal line y = ȳ.' : '';
    const unitNote = standard && !canStandardize && raw.ok ? ' Standard units need two variables that vary: the original units are shown.' : '';
    status.textContent = what + problem + unitNote;

    note.innerHTML = source.kind === 'bundled'
      ? escapeHtml(sameDefault ? meta.note : `${meta.label}, columns chosen by you.`)
      : source.kind === 'upload'
        ? `Your file <strong>${escapeHtml(upload.name)}</strong>: ${plural(upload.records.length, 'record')}, ${plural(upload.numeric.length, 'numeric column')}. Decimal commas are read as decimal points.`
        : 'Click on the chart or use the fields to add points. Try a cloud, then one far-away point, and watch both lines move.';

    $('hmw12-diagonal-key').hidden = !state.standard;
    renderNumbers();
    draw();
  }

  function renderNumbers() {
    const { summary: s } = state;
    const d = 4;
    $('hmw12-metrics').innerHTML = !s.ok ? '' : [
      metric('n', s.n.toLocaleString('en-US')),
      metric('MEAN x̄', num(s.meanX, 3)),
      metric('MEAN ȳ', num(s.meanY, 3)),
      metric('STANDARD DEVIATION s<sub>x</sub>', num(s.sdX, 3)),
      metric('STANDARD DEVIATION s<sub>y</sub>', num(s.sdY, 3)),
      metric('COVARIANCE s<sub>xy</sub>', num(s.cov, 4)),
      metric('CORRELATION r', num(s.r, 4)),
      metric('R² OF Y ON X', s.rSquared === null || s.rSquared === undefined ? '—' : num(s.rSquared, 4)),
      metric('ANGLE BETWEEN THE LINES', s.b === null || s.bPrime === null ? '—' : `${angleBetween(s).toFixed(1)}°`)
    ].join('');

    const rows = [
      ['Slope of Y on X', 'b = s<sub>xy</sub> / s<sub>x</sub>²', num(s.b, d)],
      ['Intercept of Y on X', 'a = ȳ − b x̄', num(s.a, d)],
      ['Slope of X on Y', 'b′ = s<sub>xy</sub> / s<sub>y</sub>²', num(s.bPrime, d)],
      ['Intercept of X on Y', 'a′ = x̄ − b′ ȳ', num(s.aPrime, d)],
      ['Product of the slopes', 'b · b′', num(s.product, 6)],
      ['Square of r', 'r²', s.r === null || s.r === undefined ? '—' : num(s.r * s.r, 6)],
      ['Geometric mean, with the sign of b', 'sign(b) · √(b · b′)', num(s.geometric, 10)],
      ['Pearson correlation', 'r = s<sub>xy</sub> / (s<sub>x</sub> s<sub>y</sub>)', num(s.r, 10)],
      ['Difference (rounding only)', 'sign(b)√(b b′) − r', s.check === undefined ? '—' : s.check === 0 ? '0' : num(s.check, 2)]
    ];
    $('hmw12-check-body').innerHTML = s.ok
      ? rows.map(([q, f, v], i) => `<tr${i === 6 || i === 7 ? ' class="hmw9-total"' : ''}><th scope="row">${q}</th><td>${f}</td><td>${v}</td></tr>`).join('')
      : '<tr><td colspan="3">At least two points are needed.</td></tr>';

    $('hmw12-interpretation').innerHTML = interpretation();
  }

  function interpretation() {
    const { summary: s, standard, xWord, yWord } = state;
    if (!s.ok || s.r === null) {
      return `<p><strong>When a variable does not vary</strong>, its variance is 0 and the slope that
        divides by it does not exist; r divides by both standard deviations and is undefined as well.
        A line through points that all share the same x can only be vertical, and least squares in the
        vertical direction has no unique answer.</p>`;
    }
    const strength = Math.abs(s.r) >= 0.7 ? 'strong' : Math.abs(s.r) >= 0.3 ? 'moderate' : Math.abs(s.r) >= 0.1 ? 'weak' : 'very weak or no';
    const dir = s.r > 0 ? 'positive' : s.r < 0 ? 'negative' : 'no';
    const ps = [];
    ps.push(`<strong>The two equations.</strong> ${lineText('ŷ', s.a, s.b, 'x', 4)} predicts ${escapeHtml(yWord)}
      from ${escapeHtml(xWord)}, minimizing the vertical squared distances; ${lineText('x̂', s.aPrime, s.bPrime, 'y', 4)}
      predicts ${escapeHtml(xWord)} from ${escapeHtml(yWord)}, minimizing the horizontal ones. They are different
      lines, both through the centroid (${num(s.meanX, 3)}, ${num(s.meanY, 3)}). Drawn in the same plane, the second
      has slope 1/b′ = ${num(1 / s.bPrime, 4)}, steeper than b = ${num(s.b, 4)} because |r| &lt; 1: the lines coincide
      only when |r| = 1, and the angle between them grows as |r| falls.`);
    ps.push(`<strong>The check.</strong> b·b′ = ${num(s.product, 6)} equals r² = ${num(s.r * s.r, 6)}, and
      sign(b)·√(b·b′) = ${num(s.geometric, 6)} equals r = ${num(s.r, 6)}: the difference${s.check === 0 ? ' is exactly 0 in floating-point arithmetic here' : `, ${num(s.check, 2)}, is floating-point rounding`}. r is the geometric mean of the two regression coefficients, with
      their common sign, the sign of s<sub>xy</sub>. Here the linear association is ${strength}${dir === 'no' ? '' : ` and ${dir}`},
      and Y on X explains R² = r² = ${(100 * s.r * s.r).toFixed(1)}% of the variance of ${escapeHtml(yWord)}.`);
    if (standard) {
      ps.push(`<strong>In standard units</strong> both means are 0 and both standard deviations 1, so a = a′ = 0 and
        b = b′ = r: the line of z<sub>y</sub> on z<sub>x</sub> has slope r, the other slope 1/r, symmetric
        about the diagonal. A point 1 standard deviation above the mean in X is predicted only
        ${num(Math.abs(s.r), 2)} standard deviations ${s.r >= 0 ? 'above' : 'below'} the mean in Y, and
        the reverse prediction shrinks in the same way: this is regression toward the mean.`);
    } else if (source.kind === 'bundled' && source.meta.id === 'galton' && state.pairs.xName === 'parent' && state.pairs.yName === 'child') {
      ps.push(`<strong>Galton's regression toward mediocrity.</strong> A couple 1 inch taller than the
        average mid-parent has children ${num(s.b, 2)} in taller on average, about the "2 to 3" Galton found by
        eye. Yet children 1 inch taller than average had parents only ${num(s.bPrime, 2)} in taller on
        average: regression toward the mean works in both directions, so it is a consequence of r &lt; 1,
        not a biological force pulling generations to the average.`);
    } else if (source.kind === 'bundled' && source.meta.id.startsWith('anscombe')) {
      ps.push(`<strong>Same numbers, different data.</strong> The four Anscombe sets share, to two or three
        decimals, x̄ = 9, ȳ = 7.50, r = 0.816 and ŷ = 3.00 + 0.500 x, and so the same two lines. Only the
        chart shows that set I is a linear cloud, set II a curve, set III a line with an outlier and set IV
        a single influential point. r measures linear association only, and a summary never replaces a plot.`);
    }
    return ps.map(p => `<p>${p}</p>`).join('');
  }

  /* ---------- chart ---------- */

  function draw() {
    if (!state) return;
    lastWidth = chartBox.clientWidth;
    const { summary: s, xs, ys, jitterX, jitterY, xLabel, yLabel, standard } = state;
    const isDraw = source.kind === 'draw';

    let xDomain;
    let yDomain;
    if (isDraw) {
      xDomain = DRAW_DOMAIN;
      yDomain = DRAW_DOMAIN;
    } else if (standard) {
      const m = Math.max(3, ...xs.map(Math.abs), ...ys.map(Math.abs)) * 1.06;
      xDomain = [-m, m];
      yDomain = [-m, m];
    } else {
      xDomain = paddedDomain(xs.length ? xs : [0, 1]);
      yDomain = paddedDomain(ys.length ? ys : [0, 1]);
    }

    const height = chartBox.clientWidth < 520 ? 320 : 400;
    // Vertical line x = x̄ when Y is constant is drawn as X on Y with b′ = 0, and conversely
    const yOnX = s.ok && s.b !== null ? { a: s.a, b: s.b } : null;
    const xOnY = s.ok && s.bPrime !== null ? { a: s.aPrime, b: s.bPrime } : null;
    const options = {
      width: chartBox.clientWidth, height,
      title: `Scatter plot of ${yLabel} against ${xLabel}, with both regression lines`,
      xLabel, yLabel, xDomain, yDomain, xs, ys, jitterX, jitterY,
      yOnX, xOnY, centroid: s.ok ? [s.meanX, s.meanY] : null,
      crosshair: isDraw
    };
    let svg = renderScatter(options);
    if (standard) {
      // the diagonal z_y = z_x, between the two lines
      const g = scatterGeometry(options);
      const [lo, hi] = xDomain;
      svg = svg.replace('</svg>', `<line x1="${g.px(lo).toFixed(1)}" y1="${g.py(lo).toFixed(1)}" x2="${g.px(hi).toFixed(1)}" y2="${g.py(hi).toFixed(1)}" stroke="#c4dde3" stroke-width="1" stroke-dasharray="2 4" pointer-events="none" /></svg>`);
    }
    chartBox.innerHTML = svg;
    geometry = scatterGeometry(options);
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
    const px = (event.clientX - rect.left) * scale;
    const py = (event.clientY - rect.top) * scale;
    const x = geometry.dataX(px);
    const y = geometry.dataY(py);
    if (x < DRAW_DOMAIN[0] || x > DRAW_DOMAIN[1] || y < DRAW_DOMAIN[0] || y > DRAW_DOMAIN[1]) return;
    addPoint(x, y);
  }, { signal });

  $('hmw12-draw-add').addEventListener('click', () => {
    const xIn = $('hmw12-draw-x');
    const yIn = $('hmw12-draw-y');
    const x = Number(xIn.value);
    const y = Number(yIn.value);
    if (xIn.value.trim() === '' || yIn.value.trim() === '' || !(x >= 0 && x <= 10) || !(y >= 0 && y <= 10)) {
      status.textContent = 'Both coordinates must be numbers from 0 to 10.';
      return;
    }
    addPoint(x, y);
  }, { signal });

  $('hmw12-draw-undo').addEventListener('click', () => { drawn.pop(); compute(); }, { signal });
  $('hmw12-draw-clear').addEventListener('click', () => { drawn = []; compute(); }, { signal });

  /* ---------- events ---------- */

  datasetSelect.addEventListener('change', selectSource, { signal });
  xSelect.addEventListener('change', compute, { signal });
  ySelect.addEventListener('change', compute, { signal });
  root.querySelectorAll('input[name="hmw12-units"]').forEach(r => r.addEventListener('change', compute, { signal }));
  fileInput.addEventListener('change', () => { readFile(fileInput.files[0]); fileInput.value = ''; }, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(chartBox.clientWidth - lastWidth) > 4) draw();
  });
  observer.observe(chartBox);

  selectSource();

  return () => {
    controller.abort();
    observer.disconnect();
  };
}
