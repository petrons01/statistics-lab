/*
 * Statistics-Lab — Homework 7.2 (internal folder: hmw11)
 * Section 06 — Example 3: the mean latency of a service
 *
 * Normal prior × normal likelihood (σ known) = normal posterior.
 * Precisions add: the posterior combines the prior and the data in
 * proportion to how much information each carries.
 */

import { normalPosterior, normalPdf, Z975 } from './bayes.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { createRandom, DEFAULT_SEED } from '../hmw4/random.js';
import { normalFrom } from '../hmw10/sequences.js';
import { hybridCdf } from '../hmw8/normal-cdf.js';

/* Φ, accurate to 10⁻¹⁵ (the method of Homework 5.2) */
const normalCdfStd = z => hybridCdf(z).value;

const SIGMA = 40;           // ms, spread of a single request, known from monitoring
const MAX_N = 2000;
const LIKELIHOOD_COLOR = '#c58af9';

const ms = (v, d = 1) => `${v.toFixed(d)} ms`;

const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

export function renderHmw11Normal() {
  return `
    <section class="panel hmw4-lab" id="hmw11-normal" aria-labelledby="hmw11-normal-title">

      <div class="panel-label">06 / EXAMPLE 3 — THE LATENCY OF A NEW RELEASE</div>

      <h2 id="hmw11-normal-title">Has the New Version Slowed Down the Service?</h2>

      <p>
        The response time of one request is X ~ N(μ, σ²), with σ = ${SIGMA} ms known from months of
        monitoring. The unknown is μ, the mean latency of a new release. Before measuring, the team
        expects about the old value: prior μ ~ N(μ<sub>0</sub>, τ<sub>0</sub>²). After n requests with
        mean x̄, the posterior is normal with
      </p>

      <div class="math-display">1/τ<sub>n</sub>² = 1/τ<sub>0</sub>² + n/σ²</div>

      <p>
        (precisions add) and mean μ<sub>n</sub> = w·x̄ + (1 − w)·μ<sub>0</sub>, where
        w = (n/σ²)/(1/τ<sub>n</sub>²) is the share of the information that comes from the data. The
        prior is worth n<sub>0</sub> = σ²/τ<sub>0</sub>² requests.
      </p>

      <div class="hmw4-controls">
        ${field('hmw11-normal-mu0', 'Prior mean μ₀, ms', 200, 0, 1000, 1)}
        ${field('hmw11-normal-tau0', 'Prior sd τ₀, ms', 10, 0.5, 500, 0.5)}
        ${field('hmw11-normal-n', 'Requests measured n', 10, 0, MAX_N, 1)}
        ${field('hmw11-normal-true', 'True mean μ, ms (hidden)', 230, 0, 1000, 1)}
      </div>

      <p id="hmw11-normal-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <div class="hmw4-chart" id="hmw11-normal-chart"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.theory}"></i> Prior (dashed)</span>
        <span><i style="background:${LIKELIHOOD_COLOR}"></i> Likelihood, scaled to area 1</span>
        <span><i style="background:${CHART_COLORS.path}"></i> Posterior</span>
        <span><i style="background:${CHART_COLORS.title}"></i> True μ (dotted)</span>
      </div>

      <div class="hmw4-metrics" id="hmw11-normal-metrics"></div>

      <div class="hmw4-interpretation" id="hmw11-normal-interpretation"></div>

    </section>
  `;
}

export function initHmw11Normal() {
  const root = document.getElementById('hmw11-normal');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const inputs = ['mu0', 'tau0', 'n', 'true'].map(k => $(`hmw11-normal-${k}`));
  const status = $('hmw11-normal-status');
  const chartBox = $('hmw11-normal-chart');

  const controller = new AbortController();
  const { signal } = controller;
  let state = null;
  let lastWidth = 0;

  function compute() {
    const [mu0, tau0, n, truth] = inputs.map(i => Number(i.value));
    const bad = inputs.some(i => i.value.trim() === '')
      || !(mu0 >= 0 && mu0 <= 1000) || !(tau0 >= 0.5 && tau0 <= 500)
      || !Number.isInteger(n) || n < 0 || n > MAX_N || !(truth >= 0 && truth <= 1000);
    if (bad) {
      status.textContent = `μ₀ and μ from 0 to 1000 ms, τ₀ from 0.5 to 500 ms, n a whole number from 0 to ${MAX_N}.`;
      return;
    }

    // A fixed stream of requests from N(μ, σ²): increasing n adds requests at the end
    const uniform = createRandom(DEFAULT_SEED);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += truth + SIGMA * normalFrom(uniform);
    const xbar = n > 0 ? sum / n : NaN;

    const post = normalPosterior({ mu0, tau0, sigma: SIGMA, n, xbar });
    state = { mu0, tau0, n, truth, xbar, post };

    status.textContent = n > 0
      ? `${n} request${n === 1 ? '' : 's'}, sample mean x̄ = ${ms(xbar)}. Prior worth n₀ = σ²/τ₀² = ${post.priorSampleSize.toFixed(1)} requests.`
      : 'No data yet: the posterior is the prior.';

    const se = n > 0 ? SIGMA / Math.sqrt(n) : NaN;
    $('hmw11-normal-metrics').innerHTML = [
      ['SAMPLE MEAN x̄', n ? ms(xbar) : '—'],
      ['POSTERIOR MEAN μₙ', ms(post.mean)],
      ['95% CREDIBLE INTERVAL', `${ms(post.lower)} – ${ms(post.upper)}`],
      ['95% CONFIDENCE INTERVAL x̄ ± 1.96 σ/√n', n ? `${ms(xbar - Z975 * se)} – ${ms(xbar + Z975 * se)}` : '—'],
      ['POSTERIOR SD τₙ  ·  σ/√n', `${ms(post.sd, 2)}  ·  ${n ? ms(se, 2) : '∞'}`],
      ['WEIGHT OF THE DATA w', `${(100 * post.dataWeight).toFixed(0)}%`]
    ].map(([l, v]) => `<div class="hmw4-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');

    const covers = truth >= post.lower && truth <= post.upper;
    $('hmw11-normal-interpretation').innerHTML = [
      `<strong>Shrinkage towards the prior.</strong> The posterior mean ${ms(post.mean)} lies between
       the prior mean ${ms(mu0, 0)} and the sample mean${n ? ` ${ms(xbar)}` : ''}, at a fraction
       w = ${(100 * post.dataWeight).toFixed(0)}% of the way towards the data. A confident prior
       (small τ₀) is worth many requests and pulls hard; a vague one (large τ₀) lets the data speak.
       ${covers ? 'Here the true mean lies inside the 95% credible interval.' : `Here the true mean, ${ms(truth, 0)}, lies outside the 95% credible interval: the prior was confidently wrong (the release did change the latency) and ${n} requests are not yet enough to correct it.`}`,
      `<strong>The √n of Homework 7.1 again.</strong> The data contribute precision n/σ², growing
       linearly in n because the requests are independent, so their variances add. As n grows the prior
       term 1/τ₀² becomes negligible: τₙ → σ/√n, μₙ → x̄, and the credible interval approaches the
       frequentist confidence interval x̄ ± 1.96 σ/√n. With n = ${MAX_N.toLocaleString('en-US')} the two
       differ by less than a millisecond whatever the prior, unless τ₀ is tiny.`,
      `<strong>A decision the posterior answers directly.</strong> P(μ &gt; ${ms(mu0, 0)} | data) =
       ${(100 * (1 - normalCdfStd((mu0 - post.mean) / post.sd))).toFixed(1)}%: the probability that the new
       release is slower than the old mean, a statement about μ that a confidence interval cannot make.`
    ].map(p => `<p>${p}</p>`).join('');

    draw();
  }

  function draw() {
    if (!state) return;
    lastWidth = chartBox.clientWidth;
    const { mu0, tau0, n, truth, xbar, post } = state;
    const se = n > 0 ? SIGMA / Math.sqrt(n) : null;
    const centres = [mu0, post.mean, truth, ...(n ? [xbar] : [])];
    const widths = [Math.min(tau0, 4 * SIGMA), post.sd, ...(se ? [se] : [])];
    const lo = Math.min(...centres) - 4 * Math.max(post.sd, Math.min(...widths));
    const hi = Math.max(...centres) + 4 * Math.max(post.sd, Math.min(...widths));
    const xs = Array.from({ length: 401 }, (_, i) => lo + ((hi - lo) * i) / 400);
    const postPts = xs.map(x => [x, normalPdf(x, post.mean, post.sd)]);
    const priorPts = xs.map(x => [x, normalPdf(x, mu0, tau0)]);
    const likePts = se ? xs.map(x => [x, normalPdf(x, xbar, se)]) : [];
    const yMax = Math.max(...postPts.map(p => p[1]), ...likePts.map(p => p[1]), ...priorPts.map(p => p[1])) * 1.12;

    chartBox.innerHTML = renderLineChart({
      width: chartBox.clientWidth, height: 280,
      title: `Prior, likelihood and posterior of the mean latency after ${n} requests`,
      xLabel: 'Mean latency μ (ms)', yLabel: 'Density',
      xDomain: [lo, hi], yDomain: [0, yMax],
      lines: [
        { points: [[truth, 0], [truth, yMax]], color: CHART_COLORS.title, width: 1, dash: '2 4' },
        { points: priorPts, color: CHART_COLORS.theory, width: 2, dash: '6 4' },
        ...(likePts.length ? [{ points: likePts, color: LIKELIHOOD_COLOR, width: 1.6 }] : []),
        { points: postPts, color: CHART_COLORS.path, width: 2.4 }
      ]
    });
  }

  inputs.forEach(input => input.addEventListener('input', compute, { signal }));

  const observer = new ResizeObserver(() => {
    if (Math.abs(chartBox.clientWidth - lastWidth) > 4) draw();
  });
  observer.observe(chartBox);

  compute();

  return () => {
    controller.abort();
    observer.disconnect();
  };
}
