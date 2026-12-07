/*
 * Statistics-Lab — Homework 9.2 (internal folder: hmw14)
 * Least-squares parabola y = a + b x + c x², and R² compared with r²
 *
 * The normal equations XᵀX β = Xᵀy are solved on u = (x − x̄)/s, not
 * on x: with Galton's heights x ≈ 68 and x² ≈ 4,600, the columns 1, x,
 * x² are almost parallel and XᵀX is badly conditioned (its condition
 * number is about 2 · 10¹³), while on u it is about 6. The fitted
 * values and R² do not depend on this change of variable, because 1, u,
 * u² span the same functions as 1, x, x²; the coefficients are mapped
 * back to x at the end.
 */

import { regressionSummary } from '../hmw12/regression.js';

/** Solves a 3 × 3 system by Gaussian elimination with partial pivoting. */
function solve3(A, rhs) {
  const M = A.map((row, i) => [...row, rhs[i]]);
  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let r = col + 1; r < 3; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    if (Math.abs(M[col][col]) < 1e-12) return null;
    for (let r = col + 1; r < 3; r++) {
      const f = M[r][col] / M[col][col];
      for (let k = col; k < 4; k++) M[r][k] -= f * M[col][k];
    }
  }
  const x = [0, 0, 0];
  for (let r = 2; r >= 0; r--) {
    let sum = M[r][3];
    for (let k = r + 1; k < 3; k++) sum -= M[r][k] * x[k];
    x[r] = sum / M[r][r];
  }
  return x;
}

const correlation = (xs, ys) => {
  const s = regressionSummary(xs, ys);
  return s.r ?? null;
};

/** Number of distinct values (exact comparison). */
export const distinctCount = values => new Set(values).size;

/**
 * The parabola of least squares. Returns ok = false, with a reason,
 * when fewer than three distinct x make it undetermined.
 */
export function fitQuadratic(xs, ys) {
  const n = xs.length;
  const distinct = distinctCount(xs);
  if (n < 3 || distinct < 3) {
    return { ok: false, distinct, reason: distinct < 3 ? `the data have ${distinct} distinct x value${distinct === 1 ? '' : 's'}, and a parabola needs at least 3` : 'at least three points are needed' };
  }
  let m = 0;
  for (const x of xs) m += x;
  m /= n;
  let v = 0;
  for (const x of xs) v += (x - m) ** 2;
  const s = Math.sqrt(v / n);
  const u = xs.map(x => (x - m) / s);

  // Sums of powers of u and of u^k y
  const S = [0, 0, 0, 0, 0];
  const T = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    let p = 1;
    for (let k = 0; k <= 4; k++) {
      S[k] += p;
      if (k <= 2) T[k] += p * ys[i];
      p *= u[i];
    }
  }
  const coef = solve3([[S[0], S[1], S[2]], [S[1], S[2], S[3]], [S[2], S[3], S[4]]], T);
  if (!coef) return { ok: false, distinct, reason: 'the normal equations are singular to working precision' };
  const [alpha, beta, gamma] = coef;

  // Back to x: α + β (x − m)/s + γ (x − m)²/s²
  const c = gamma / (s * s);
  const b = beta / s - 2 * gamma * m / (s * s);
  const a = alpha - beta * m / s + gamma * m * m / (s * s);

  const fitted = u.map(t => alpha + beta * t + gamma * t * t);
  let my = 0;
  for (const y of ys) my += y;
  my /= n;
  let sse = 0;
  let sst = 0;
  let ssr = 0;
  for (let i = 0; i < n; i++) {
    sse += (ys[i] - fitted[i]) ** 2;
    sst += (ys[i] - my) ** 2;
    ssr += (fitted[i] - my) ** 2;
  }
  const r2 = sst > 0 ? 1 - sse / sst : null;
  const rYHat = sst > 0 ? correlation(ys, fitted) : null;
  return {
    ok: true, distinct, a, b, c, fitted, sse, sst, ssr,
    r2,
    adjR2: r2 !== null && n > 3 ? 1 - (1 - r2) * (n - 1) / (n - 3) : null,
    rYHat2: rYHat === null ? null : rYHat * rYHat,
    vertex: c !== 0 ? -b / (2 * c) : null,
    fitAt: x => { const t = (x - m) / s; return alpha + beta * t + gamma * t * t; }
  };
}

/**
 * Everything the lab compares: the line (Homework 8), the parabola,
 * and the quantities linking their R².
 */
export function compareFits(xs, ys) {
  const line = regressionSummary(xs, ys);
  const quad = fitQuadratic(xs, ys);
  const out = { n: xs.length, line, quad };
  if (!line.ok || line.b === null) return out;

  const linFitted = xs.map(x => line.a + line.b * x);
  const residuals = ys.map((y, i) => y - linFitted[i]);
  out.linFitted = linFitted;
  out.linResiduals = residuals;
  out.lineSSE = line.sse;
  out.lineR2 = line.rSquared;
  out.lineAdjR2 = line.rSquared !== null && xs.length > 2 ? 1 - (1 - line.rSquared) * (xs.length - 1) / (xs.length - 2) : null;
  out.rYX2 = line.r === null ? null : line.r * line.r;

  const x2 = xs.map(x => x * x);
  const rYX2sq = correlation(ys, x2);
  out.rYXsquared2 = rYX2sq === null ? null : rYX2sq * rYX2sq;

  if (quad.ok) {
    out.quadResiduals = ys.map((y, i) => y - quad.fitted[i]);
    // the share of what the line leaves unexplained that x² explains
    out.partial = line.sse > 1e-12 * line.sst ? (line.sse - quad.sse) / line.sse : null;
    if (out.partial !== null && out.rYX2 !== null) out.identity = out.rYX2 + (1 - out.rYX2) * out.partial;
    // ĉ = 0 exactly when the line's residuals are uncorrelated with x²
    out.residualX2 = correlation(residuals, x2);
  }
  return out;
}
