/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Scatter plot with the two regression lines (hand-written SVG)
 *
 * The geometry (margins and scales) is exported, so that the lab can
 * turn a click on the chart into data coordinates.
 */

import { CHART_COLORS, niceTicks, formatTick } from '../hmw4/chart.js';

const FONT = 'Inter, ui-sans-serif, -apple-system, "Segoe UI", sans-serif';

export const LINE_COLORS = Object.freeze({ yOnX: '#67e2c5', xOnY: '#f8c879', centroid: '#f28b82' });

const escapeText = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Margins and linear maps between data and pixel coordinates. */
export function scatterGeometry({ width, height, xDomain, yDomain }) {
  const w = Math.max(280, Math.round(width));
  const compact = w < 520;
  const margin = { top: 14, right: compact ? 14 : 20, bottom: 46, left: compact ? 48 : 60 };
  const plotW = w - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const [x0, x1] = xDomain;
  const [y0, y1] = yDomain;
  return {
    w, height, compact, margin, plotW, plotH,
    px: x => margin.left + ((x - x0) / (x1 - x0)) * plotW,
    py: y => margin.top + plotH - ((y - y0) / (y1 - y0)) * plotH,
    // inverse maps, for clicks
    dataX: px => x0 + ((px - margin.left) / plotW) * (x1 - x0),
    dataY: py => y0 + ((margin.top + plotH - py) / plotH) * (y1 - y0)
  };
}

/** Domain that contains the values, padded by 6%. */
export function paddedDomain(values, pad = 0.06) {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (!(hi > lo)) { lo -= 1; hi += 1; }
  const d = (hi - lo) * pad;
  return [lo - d, hi + d];
}

/**
 * @param {object} o
 * @param {number[]} o.xs, o.ys          points
 * @param {number[]} [o.jitterX, o.jitterY]  display offsets (Galton's classes)
 * @param {{ a: number, b: number } | null} o.yOnX     y = a + b x
 * @param {{ a: number, b: number } | null} o.xOnY     x = a′ + b′ y
 * @param {[number, number] | null} o.centroid
 * @param {{ points: [number, number][], color: string, width?: number, dash?: string }[]} [o.curves]
 *   Extra curves drawn as polylines (Homework 9.2: the parabola).
 * @param {{ xs: number[], ys: number[], color: string }[]} [o.extraPoints]
 *   Extra sets of points in other colours (Homework 9.2: residuals).
 * @param {number[]} [o.hLines]  Horizontal reference lines (dotted).
 */
export function renderScatter(o) {
  const { width, height = 360, title, xLabel = 'x', yLabel = 'y', xDomain, yDomain,
    xs, ys, jitterX, jitterY, yOnX = null, xOnY = null, centroid = null, pointColor = '#8ab4ff', crosshair = false,
    curves = [], extraPoints = [], hLines = [] } = o;
  const g = scatterGeometry({ width, height, xDomain, yDomain });
  const { w, margin, plotW, plotH, px, py, compact } = g;
  const fontSize = compact ? 10 : 11;
  const c = v => v.toFixed(1);
  const clipId = `hmw12-clip-${Math.random().toString(36).slice(2, 8)}`;

  const xTicks = niceTicks(xDomain[0], xDomain[1], compact ? 5 : 8);
  const yTicks = niceTicks(yDomain[0], yDomain[1], 6);

  const grid = [
    ...yTicks.map(t => `
      <line x1="${margin.left}" x2="${margin.left + plotW}" y1="${c(py(t))}" y2="${c(py(t))}" stroke="${CHART_COLORS.grid}" />
      <text x="${margin.left - 8}" y="${c(py(t))}" fill="${CHART_COLORS.text}" font-size="${fontSize}" text-anchor="end" dominant-baseline="middle">${formatTick(t)}</text>`),
    ...xTicks.map(t => `
      <line x1="${c(px(t))}" x2="${c(px(t))}" y1="${margin.top}" y2="${margin.top + plotH}" stroke="${CHART_COLORS.grid}" />
      <text x="${c(px(t))}" y="${margin.top + plotH + 18}" fill="${CHART_COLORS.text}" font-size="${fontSize}" text-anchor="middle">${formatTick(t)}</text>`)
  ].join('');

  const total = xs.length + extraPoints.reduce((sum, set) => sum + set.xs.length, 0);
  const radius = total > 300 ? 2.2 : total > 60 ? 3 : 4.5;
  const opacity = total > 300 ? 0.45 : 0.85;
  const dots = xs.map((x, i) => `<circle cx="${c(px(x + (jitterX ? jitterX[i] : 0)))}" cy="${c(py(ys[i] + (jitterY ? jitterY[i] : 0)))}" r="${radius}" fill="${pointColor}" fill-opacity="${opacity}" />`).join('');

  const lines = [];
  if (yOnX) {
    const [xa, xb] = xDomain;
    lines.push(`<line x1="${c(px(xa))}" y1="${c(py(yOnX.a + yOnX.b * xa))}" x2="${c(px(xb))}" y2="${c(py(yOnX.a + yOnX.b * xb))}" stroke="${LINE_COLORS.yOnX}" stroke-width="2.4" />`);
  }
  if (xOnY) {
    const [ya, yb] = yDomain;
    lines.push(`<line x1="${c(px(xOnY.a + xOnY.b * ya))}" y1="${c(py(ya))}" x2="${c(px(xOnY.a + xOnY.b * yb))}" y2="${c(py(yb))}" stroke="${LINE_COLORS.xOnY}" stroke-width="2.4" stroke-dasharray="7 4" />`);
  }
  const extraDots = extraPoints.map(set => set.xs.map((x, i) =>
    `<circle cx="${c(px(x))}" cy="${c(py(set.ys[i]))}" r="${radius}" fill="${set.color}" fill-opacity="${opacity}" />`).join('')).join('');
  const curveLines = curves.map(cv => `<polyline points="${cv.points.map(([x, y]) => `${c(px(x))},${c(py(y))}`).join(' ')}"
    fill="none" stroke="${cv.color}" stroke-width="${cv.width ?? 2.4}" stroke-linejoin="round"${cv.dash ? ` stroke-dasharray="${cv.dash}"` : ''} />`).join('');
  const refLines = hLines.map(v => `<line x1="${margin.left}" x2="${margin.left + plotW}" y1="${c(py(v))}" y2="${c(py(v))}" stroke="${CHART_COLORS.title}" stroke-width="1" stroke-dasharray="2 4" />`).join('');
  const centre = centroid
    ? `<circle cx="${c(px(centroid[0]))}" cy="${c(py(centroid[1]))}" r="6" fill="none" stroke="${LINE_COLORS.centroid}" stroke-width="2.4" />
       <circle cx="${c(px(centroid[0]))}" cy="${c(py(centroid[1]))}" r="1.8" fill="${LINE_COLORS.centroid}" />`
    : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 ${w} ${height}" role="img"
         aria-label="${escapeText(title)}" font-family='${FONT}' style="display:block${crosshair ? ';cursor:crosshair' : ''}">
      <title>${escapeText(title)}</title>
      <rect x="0" y="0" width="${w}" height="${height}" rx="9" fill="${CHART_COLORS.background}" />
      <clipPath id="${clipId}"><rect x="${margin.left}" y="${margin.top}" width="${plotW}" height="${plotH}" /></clipPath>
      ${grid}
      <g clip-path="url(#${clipId})">${refLines}${dots}${extraDots}${lines.join('')}${curveLines}${centre}</g>
      <rect x="${margin.left}" y="${margin.top}" width="${plotW}" height="${plotH}" fill="none" stroke="${CHART_COLORS.axis}" />
      <text x="${margin.left + plotW / 2}" y="${height - 6}" fill="${CHART_COLORS.title}" font-size="${fontSize + 1}" text-anchor="middle">${escapeText(xLabel)}</text>
      <text transform="translate(13 ${margin.top + plotH / 2}) rotate(-90)" fill="${CHART_COLORS.title}" font-size="${fontSize + 1}" text-anchor="middle">${escapeText(yLabel)}</text>
    </svg>`;
}
