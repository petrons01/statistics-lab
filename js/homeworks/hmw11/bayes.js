/*
 * Statistics-Lab — Homework 7.2 (internal folder: hmw11)
 * The three Bayesian models of the page, computed exactly
 *
 *   1. Events: an intrusion-detection alert (Bayes' theorem for events)
 *   2. Beta prior, binomial likelihood: a click rate in a phishing test
 *   3. Normal prior, normal likelihood with known σ: a mean latency
 *
 * Models 2 and 3 are conjugate: the posterior belongs to the same family
 * as the prior, so it is known in closed form and no simulation or
 * numerical integration is needed.
 */

import { logGamma } from '../hmw9/chi-square.js';

export const Z975 = 1.959963984540054;   // Φ⁻¹(0.975)

/* =====================================================
 * 1. BAYES' THEOREM FOR EVENTS: THE IDS ALERT
 * =====================================================
 *
 *   P(A | +) = P(+ | A) P(A) / [ P(+ | A) P(A) + P(+ | N) P(N) ]
 *
 * with A = "the connection is an attack", N = "it is normal",
 * + = "the detector raises an alert". In odds form:
 *
 *   posterior odds = prior odds × likelihood ratio,
 *   LR+ = P(+ | A) / P(+ | N) = sensitivity / false-positive rate.
 */
export function alertPosterior({ prior, sensitivity, falsePositive }) {
  const pAlert = sensitivity * prior + falsePositive * (1 - prior);
  const attackGivenAlert = (sensitivity * prior) / pAlert;
  const pQuiet = 1 - pAlert;
  const attackGivenQuiet = ((1 - sensitivity) * prior) / pQuiet;
  return {
    pAlert,
    attackGivenAlert,
    attackGivenQuiet,
    likelihoodRatio: sensitivity / falsePositive,
    priorOdds: prior / (1 - prior),
    posteriorOdds: attackGivenAlert / (1 - attackGivenAlert)
  };
}

/** Expected counts out of `total` connections (natural frequencies). */
export function naturalFrequencies({ prior, sensitivity, falsePositive }, total = 100000) {
  const attacks = total * prior;
  const normal = total - attacks;
  return {
    total,
    attacks,
    normal,
    truePositives: attacks * sensitivity,
    falseNegatives: attacks * (1 - sensitivity),
    falsePositives: normal * falsePositive,
    trueNegatives: normal * (1 - falsePositive)
  };
}

/* =====================================================
 * 2. THE BETA DISTRIBUTION
 * ===================================================== */

export const logBeta = (a, b) => logGamma(a) + logGamma(b) - logGamma(a + b);

/** Density of Beta(a, b) at x. */
export function betaPdf(x, a, b) {
  if (x < 0 || x > 1) return 0;
  if (x === 0) return a < 1 ? Infinity : a === 1 ? b : 0;
  if (x === 1) return b < 1 ? Infinity : b === 1 ? a : 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - logBeta(a, b));
}

/* Continued fraction for the incomplete beta (Numerical Recipes §6.4, Lentz) */
function betaContinuedFraction(x, a, b) {
  const TINY = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 1000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-15) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b) = P(Beta(a, b) ≤ x). */
export function betaCdf(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(a * Math.log(x) + b * Math.log1p(-x) - logBeta(a, b));
  // The fraction converges fast for x < (a + 1)/(a + b + 2); use symmetry otherwise
  if (x < (a + 1) / (a + b + 2)) return (front * betaContinuedFraction(x, a, b)) / a;
  return 1 - (front * betaContinuedFraction(1 - x, b, a)) / b;
}

/** The q-quantile of Beta(a, b), by bisection (60 halvings: full precision). */
export function betaQuantile(q, a, b) {
  if (q <= 0) return 0;
  if (q >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (betaCdf(mid, a, b) < q) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* =====================================================
 * 3. BETA PRIOR, BINOMIAL LIKELIHOOD
 * =====================================================
 *
 * θ = probability that an employee clicks the link of a simulated
 * phishing email. Data: k clicks out of n emails.
 *
 *   prior        π(θ) ∝ θ^(a−1) (1 − θ)^(b−1)            Beta(a, b)
 *   likelihood   L(θ; k) = C(n, k) θ^k (1 − θ)^(n−k)
 *   posterior    π(θ | k) ∝ θ^(a+k−1) (1 − θ)^(b+n−k−1)  Beta(a + k, b + n − k)
 *
 * Posterior mean = (a + k)/(a + b + n)
 *               = w · a/(a + b) + (1 − w) · k/n,  w = (a + b)/(a + b + n):
 * a weighted average of the prior mean and the observed proportion, in
 * which the prior counts as a + b emails already seen.
 */

export const PRIORS = Object.freeze([
  { id: 'uniform', label: 'Uniform, Beta(1, 1)', short: 'Uniform (1, 1)', a: 1, b: 1,
    note: 'every click rate equally plausible' },
  { id: 'jeffreys', label: 'Jeffreys, Beta(½, ½)', short: 'Jeffreys (½, ½)', a: 0.5, b: 0.5,
    note: 'the standard "objective" choice, invariant under reparametrization' },
  { id: 'history', label: 'Last campaign, Beta(4, 36)', short: 'Last campaign (4, 36)', a: 4, b: 36,
    note: 'a previous test: about 10%, worth 40 emails' },
  { id: 'vendor', label: "Vendor's claim, Beta(1, 99)", short: "Vendor's claim (1, 99)", a: 1, b: 99,
    note: 'a training vendor promises about 1%, held as firmly as 100 emails' }
]);

export const getPrior = id => PRIORS.find(p => p.id === id) ?? PRIORS[0];

export function betaBinomialPosterior(prior, k, n) {
  const a = prior.a + k;
  const b = prior.b + n - k;
  return {
    a,
    b,
    mean: a / (a + b),
    mode: a > 1 && b > 1 ? (a - 1) / (a + b - 2) : null,
    sd: Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1))),
    lower: betaQuantile(0.025, a, b),
    upper: betaQuantile(0.975, a, b),
    priorWeight: (prior.a + prior.b) / (prior.a + prior.b + n),
    above: threshold => 1 - betaCdf(threshold, a, b)
  };
}

/** Clopper–Pearson exact 95% confidence interval for a proportion. */
export function clopperPearson(k, n) {
  if (n === 0) return { lower: 0, upper: 1 };
  return {
    lower: k === 0 ? 0 : betaQuantile(0.025, k, n - k + 1),
    upper: k === n ? 1 : betaQuantile(0.975, k + 1, n - k)
  };
}

/* =====================================================
 * 4. NORMAL PRIOR, NORMAL LIKELIHOOD (σ KNOWN)
 * =====================================================
 *
 * μ = mean response time of a service (ms); one request has
 * X ~ N(μ, σ²) with σ known from monitoring.
 *
 *   prior        μ ~ N(μ₀, τ₀²)
 *   likelihood   L(μ; x₁…xₙ) ∝ exp(−n (x̄ − μ)² / (2σ²))
 *   posterior    μ | data ~ N(μₙ, τₙ²) with
 *                1/τₙ² = 1/τ₀² + n/σ²          (precisions add)
 *                μₙ = τₙ² (μ₀/τ₀² + n x̄/σ²)     (precision-weighted mean)
 *
 * The prior is worth n₀ = σ²/τ₀² observations; τₙ → σ/√n as n grows.
 */
export function normalPosterior({ mu0, tau0, sigma, n, xbar }) {
  const priorPrecision = 1 / (tau0 * tau0);
  const dataPrecision = n / (sigma * sigma);
  const precision = priorPrecision + dataPrecision;
  const tauN = Math.sqrt(1 / precision);
  const muN = n > 0 ? (mu0 * priorPrecision + xbar * dataPrecision) / precision : mu0;
  return {
    mean: muN,
    sd: tauN,
    lower: muN - Z975 * tauN,
    upper: muN + Z975 * tauN,
    dataWeight: dataPrecision / precision,
    priorSampleSize: (sigma * sigma) / (tau0 * tau0)
  };
}

export const normalPdf = (x, mean, sd) =>
  Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
