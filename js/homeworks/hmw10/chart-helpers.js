/*
 * Statistics-Lab — Homework 7 (internal folder: hmw10)
 * Small helpers for the charts of Homework 7.1 and 7.2, on top of the
 * SVG line chart of Homework 3 (hmw4/chart.js).
 */

import { formatTick } from '../hmw4/chart.js';

/** A single marker: a zero-length segment with round caps. */
export const dot = (x, y, color, width = 7) => ({ points: [[x, y], [x, y]], color, width });

/** Integer powers of ten between two log10 values, as tick positions. */
export function logTicks(minLog, maxLog) {
  const ticks = [];
  for (let t = Math.ceil(minLog - 1e-9); t <= Math.floor(maxLog + 1e-9); t++) ticks.push(t);
  return ticks;
}

/** Tick label for a log10 axis: 0 → 1, 3 → 1000, −4 → 10⁻⁴. */
export function powerLabel(t) {
  if (t >= 0 && t <= 4) return formatTick(10 ** t);
  return `10${superscriptInt(t)}`;
}

/** −4 → ⁻⁴ */
export const superscriptInt = t =>
  String(t).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

/** log10 with a floor, so that zeros can be drawn at the bottom of a log axis. */
export const log10Floor = (value, floor) => Math.log10(Math.max(value, floor));

/** Signed number with a true minus sign. */
export const num = (value, digits = 3) =>
  !Number.isFinite(value) ? '∞' : `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(digits)}`;

/** A small number in scientific notation with a true minus sign: 3.2·10⁻⁴. */
export function sci(value, digits = 2) {
  if (!Number.isFinite(value)) return '∞';
  if (value === 0) return '0';
  if (Math.abs(value) >= 0.01 && Math.abs(value) < 1e4) return num(value, Math.abs(value) < 1 ? 4 : 2);
  let e = Math.floor(Math.log10(Math.abs(value)));
  let m = value / 10 ** e;
  if (Math.abs(m) >= 9.95) { m /= 10; e += 1; }
  return `${num(m, digits - 1)}·10${superscriptInt(e)}`;
}
