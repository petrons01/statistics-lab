/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Correlation and the two least-squares regression lines
 *
 * For n pairs (x_i, y_i), with means x̄, ȳ and
 *
 *   s_x² = Σ (x_i − x̄)² / (n − 1),   s_y² = Σ (y_i − ȳ)² / (n − 1),
 *   s_xy = Σ (x_i − x̄)(y_i − ȳ) / (n − 1),
 *
 *   r  = s_xy / (s_x s_y)                    Pearson's correlation
 *   y = a + b x,   b  = s_xy / s_x²,  a  = ȳ − b x̄     (Y on X)
 *   x = a′ + b′ y, b′ = s_xy / s_y²,  a′ = x̄ − b′ ȳ    (X on Y)
 *
 * and b · b′ = s_xy² / (s_x² s_y²) = r², so r = sign(b) √(b b′).
 * The divisor n − 1 cancels in r, b and b′: any common divisor gives
 * the same values.
 *
 * Sums are computed in two passes (means first, then deviations), the
 * numerically stable way of Homework 4.1.
 */

import { parseCsv } from '../hmw9/dataset.js';

/* =====================================================
 * 1. BUNDLED DATASETS
 * ===================================================== */

export const DATASETS = Object.freeze([
  {
    id: 'galton', label: 'Galton heights (1886)', file: 'galton-1886.csv',
    x: 'parent', y: 'child', unit: 'in',
    xLabel: 'Mid-parent height (in)', yLabel: 'Child height (in)', xName: 'mid-parent height', yName: 'child height',
    note: '928 adult children of 205 couples. Mid-parent = average of the father and 1.08 × the mother; daughters are also multiplied by 1.08. Heights are recorded in classes 1 inch wide, so many points coincide: the chart spreads them by up to ±0.3 in, for display only.',
    jitter: 0.3
  },
  { id: 'anscombe1', label: 'Anscombe set I (1973)', file: 'anscombe-1973.csv', x: 'x1', y: 'y1', xLabel: 'x', yLabel: 'y',
    note: 'A roughly linear cloud: the case r and least squares are made for.' },
  { id: 'anscombe2', label: 'Anscombe set II', file: 'anscombe-1973.csv', x: 'x2', y: 'y2', xLabel: 'x', yLabel: 'y',
    note: 'An exact curve (a parabola): the dependence is perfect, but not linear.' },
  { id: 'anscombe3', label: 'Anscombe set III', file: 'anscombe-1973.csv', x: 'x3', y: 'y3', xLabel: 'x', yLabel: 'y',
    note: 'A perfect line except for one outlier, which pulls both regression lines.' },
  { id: 'anscombe4', label: 'Anscombe set IV', file: 'anscombe-1973.csv', x: 'x4', y: 'y4', xLabel: 'x', yLabel: 'y',
    note: 'All x equal but one: a single point decides the whole slope.' }
]);

export const getDataset = id => DATASETS.find(d => d.id === id) ?? null;

const cache = new Map();

export async function loadCsv(file, signal) {
  if (cache.has(file)) return cache.get(file);
  const response = await fetch(new URL(`../../../data/regression/${file}`, import.meta.url), { signal });
  if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status}).`);
  const parsed = parseCsv(await response.text());
  cache.set(file, parsed);
  return parsed;
}

/* =====================================================
 * 2. NUMBERS FROM CSV CELLS
 * ===================================================== */

/**
 * Reads a number written as "3.5", "3,5" (decimal comma, as Excel
 * writes it in Italian) or "1e-3". Thousands separators are not
 * accepted. Returns NaN for anything else.
 */
export function readNumber(text) {
  const t = String(text).trim();
  if (t === '') return NaN;
  const normal = /^[-+]?\d*,\d+$/.test(t) ? t.replace(',', '.') : t;
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(normal) ? Number(normal) : NaN;
}

/** Columns with at least 3 numeric values. */
export function numericColumns(columns, records) {
  return columns
    .map((name, index) => ({ name, index, count: records.filter(r => Number.isFinite(readNumber(r[index]))).length }))
    .filter(c => c.count >= 3);
}

/** Pairs (x, y) where both cells are numbers; the others are counted. */
export function pairsFrom(records, xIndex, yIndex) {
  const xs = [];
  const ys = [];
  let skipped = 0;
  for (const r of records) {
    const x = readNumber(r[xIndex]);
    const y = readNumber(r[yIndex]);
    if (Number.isFinite(x) && Number.isFinite(y)) { xs.push(x); ys.push(y); } else skipped++;
  }
  return { xs, ys, skipped };
}

/* =====================================================
 * 3. THE STATISTICS
 * ===================================================== */

/**
 * Everything the page shows about a dataset. Returns null fields when
 * a quantity is undefined (fewer than 2 points, or a variable that
 * does not vary).
 */
export function regressionSummary(xs, ys) {
  const n = xs.length;
  if (n < 2) return { n, ok: false, reason: 'at least two points are needed' };

  let mx = 0;
  let my = 0;
  for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
  mx /= n;
  my /= n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const varX = sxx / (n - 1);
  const varY = syy / (n - 1);
  const cov = sxy / (n - 1);
  const out = { n, ok: true, meanX: mx, meanY: my, varX, varY, sdX: Math.sqrt(varX), sdY: Math.sqrt(varY), cov };

  // A variable that does not vary (all values equal, up to rounding)
  // has no regression on it: its sum of squares is then 0, or a few
  // units in the last digit of its mean.
  const constant = (ss, mean) => !(ss > n * (Math.abs(mean) * 1e-13) ** 2);
  out.xConstant = constant(sxx, mx);
  out.yConstant = constant(syy, my);

  out.b = out.xConstant ? null : sxy / sxx;                 // Y on X
  out.a = out.b === null ? null : my - out.b * mx;
  out.bPrime = out.yConstant ? null : sxy / syy;            // X on Y
  out.aPrime = out.bPrime === null ? null : mx - out.bPrime * my;
  out.r = out.xConstant || out.yConstant ? null : sxy / Math.sqrt(sxx * syy);

  if (out.b !== null && out.bPrime !== null) {
    out.product = out.b * out.bPrime;                       // = r²
    out.geometric = Math.sign(out.b) * Math.sqrt(out.product);
    out.check = out.geometric - out.r;
  }

  if (out.b !== null) {
    // Sums of squares for Y on X: SST = SSR + SSE and R² = SSR/SST = r²
    let sse = 0;
    for (let i = 0; i < n; i++) {
      const e = ys[i] - (out.a + out.b * xs[i]);
      sse += e * e;
    }
    out.sst = syy;
    out.sse = sse;
    out.rSquared = syy > 0 ? 1 - sse / syy : null;
  }

  return out;
}

/** Angle in degrees between the two regression lines, drawn in the (x, y) plane. */
export function angleBetween(summary) {
  const { b, bPrime } = summary;
  if (b === null || bPrime === null) return null;
  // Y on X has slope b; X on Y, x = a′ + b′y, has slope 1/b′ in the (x, y) plane
  const t1 = Math.atan(b);
  const t2 = bPrime === 0 ? Math.PI / 2 : Math.atan(1 / bPrime);
  let d = Math.abs(t1 - t2) * 180 / Math.PI;
  if (d > 90) d = 180 - d;
  return d;
}
