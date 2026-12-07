/*
 * Statistics-Lab — Homework 7.2 (internal folder: hmw11)
 * Section 05 — Example 2: the click rate of a phishing test
 *
 * Beta prior × binomial likelihood = Beta posterior. Four priors are
 * compared on the same simulated emails, to show how much the prior
 * matters with few data and how little with many.
 */

import { PRIORS, getPrior, betaPdf, betaQuantile, betaBinomialPosterior, clopperPearson } from './bayes.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { createRandom, DEFAULT_SEED } from '../hmw4/random.js';
import { logTicks, powerLabel } from '../hmw10/chart-helpers.js';

const MAX_N = 1000;
const THRESHOLD = 0.1;
const PRIOR_COLORS = { uniform: '#67e2c5', jeffreys: '#8ab4ff', history: '#f8c879', vendor: '#f28b82' };
const LIKELIHOOD_COLOR = '#c58af9';

const pct = (v, d = 1) => `${(100 * v).toFixed(d)}%`;

export function renderHmw11BetaBinomial() {
  return `
    <section class="panel hmw4-lab" id="hmw11-beta" aria-labelledby="hmw11-beta-title">

      <div class="panel-label">05 / EXAMPLE 2 — A PHISHING TEST</div>

      <h2 id="hmw11-beta-title">What Fraction of Employees Would Click?</h2>

      <p>
        The security team sends a simulated phishing email to n employees and counts the k who
        click the link. The unknown is θ, the probability that an employee clicks. The policy:
        if θ is above ${pct(THRESHOLD, 0)}, the awareness training is repeated. The likelihood is
        binomial, L(θ; k) ∝ θ<sup>k</sup>(1 − θ)<sup>n−k</sup>. With a Beta(a, b) prior the posterior
        is Beta(a + k, b + n − k): the prior acts as a + b emails already observed, a of them clicked.
        The emails are simulated from a true click rate that the analyst does not know.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw11-beta-prior">Prior</label>
          <select id="hmw11-beta-prior" class="hmw4-select">
            ${PRIORS.map((p, i) => `<option value="${p.id}" ${i === 0 ? 'selected' : ''}>${p.short}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw11-beta-n">Emails sent n</label>
          <input id="hmw11-beta-n" class="hmw4-input" type="number" min="0" max="${MAX_N}" step="1" value="40" />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw11-beta-true">True click rate, % (hidden)</label>
          <input id="hmw11-beta-true" class="hmw4-input" type="number" min="0" max="100" step="1" value="20" />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw11-beta-seed">Seed</label>
          <input id="hmw11-beta-seed" class="hmw4-input" type="number" min="0" max="4294967295" step="1" value="${DEFAULT_SEED}" />
        </div>
      </div>

      <p id="hmw11-beta-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <h3>5.1 — Prior × Likelihood = Posterior</h3>
      <div class="hmw4-chart" id="hmw11-beta-chart"></div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${CHART_COLORS.theory}"></i> Prior (dashed)</span>
        <span><i style="background:${LIKELIHOOD_COLOR}"></i> Likelihood, scaled to area 1</span>
        <span><i style="background:${CHART_COLORS.path}"></i> Posterior</span>
        <span><i style="background:${CHART_COLORS.title}"></i> ${pct(THRESHOLD, 0)} threshold (dotted)</span>
      </div>

      <div class="hmw4-metrics" id="hmw11-beta-metrics"></div>

      <h3>5.2 — Four Analysts, Four Priors, the Same Emails</h3>
      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption id="hmw11-beta-caption"></caption>
          <thead>
            <tr>
              <th scope="col">Prior</th>
              <th scope="col">Prior mean</th>
              <th scope="col">Weight of the prior</th>
              <th scope="col">Posterior mean</th>
              <th scope="col">95% credible interval</th>
              <th scope="col">P(θ &gt; ${pct(THRESHOLD, 0)} | data)</th>
            </tr>
          </thead>
          <tbody id="hmw11-beta-table"></tbody>
        </table>
      </div>

      <h3>5.3 — Updating Email by Email</h3>
      <p>The posterior mean of each analyst after each email, up to n = ${MAX_N.toLocaleString('en-US')}; the vertical line is the current n.</p>
      <div class="hmw4-chart" id="hmw11-beta-path"></div>
      <div class="hmw4-legend" aria-hidden="true">
        ${PRIORS.map(p => `<span><i style="background:${PRIOR_COLORS[p.id]}"></i> ${p.label}</span>`).join('')}
        <span><i style="background:${CHART_COLORS.title}"></i> True rate (dotted)</span>
      </div>

      <div class="hmw4-interpretation" id="hmw11-beta-interpretation"></div>

    </section>
  `;
}

/* Which analysts reach the minority decision, and why */
function minorityText(decisions) {
  const above = decisions.filter(d => d.prob > 0.5);
  const below = decisions.filter(d => d.prob <= 0.5);
  const minority = above.length <= below.length ? above : below;
  const side = minority === above ? 'above' : 'below';
  const names = minority.map(d => `${d.p.label} (a prior worth ${d.p.a + d.p.b} emails, mean ${pct(d.p.a / (d.p.a + d.p.b))})`);
  return `with ${names.join(' and ')} the analyst concludes that θ is more likely ${side} the threshold, unlike the others, because the prior outweighs the evidence.`;
}

export function initHmw11BetaBinomial() {
  const root = document.getElementById('hmw11-beta');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const priorSelect = $('hmw11-beta-prior');
  const nInput = $('hmw11-beta-n');
  const trueInput = $('hmw11-beta-true');
  const seedInput = $('hmw11-beta-seed');
  const status = $('hmw11-beta-status');
  const chartBox = $('hmw11-beta-chart');
  const pathBox = $('hmw11-beta-path');

  const controller = new AbortController();
  const { signal } = controller;
  let state = null;
  let lastWidth = 0;

  function compute() {
    const n = Number(nInput.value);
    const truth = Number(trueInput.value);
    const seed = Number(seedInput.value);
    if ([nInput, trueInput, seedInput].some(i => i.value.trim() === '') || !Number.isInteger(n) || n < 0 || n > MAX_N || !(truth >= 0 && truth <= 100)
      || !Number.isInteger(seed) || seed < 0 || seed > 0xFFFFFFFF) {
      status.textContent = `n must be a whole number from 0 to ${MAX_N}, the true rate from 0 to 100%, the seed from 0 to 4294967295.`;
      return;
    }

    // One fixed stream of emails: increasing n only adds emails at the end
    const uniform = createRandom(seed);
    const clicks = Array.from({ length: MAX_N }, () => (uniform() < truth / 100 ? 1 : 0));
    const cumulative = [0];
    clicks.forEach(c => cumulative.push(cumulative[cumulative.length - 1] + c));
    const k = cumulative[n];

    const prior = getPrior(priorSelect.value);
    const post = betaBinomialPosterior(prior, k, n);
    const ci = clopperPearson(k, n);
    state = { n, k, truth: truth / 100, prior, post, cumulative };

    status.textContent = `${k} click${k === 1 ? '' : 's'} out of ${n} email${n === 1 ? '' : 's'}. Prior ${prior.label}: ${prior.note}. Posterior Beta(${post.a}, ${post.b}).`;

    $('hmw11-beta-metrics').innerHTML = [
      ['OBSERVED k / n', n ? `${k} / ${n} = ${pct(k / n)}` : 'no data'],
      ['POSTERIOR MEAN', pct(post.mean)],
      ['95% CREDIBLE INTERVAL', `${pct(post.lower)} – ${pct(post.upper)}`],
      ['95% CONFIDENCE INTERVAL (CLOPPER–PEARSON)', n ? `${pct(ci.lower)} – ${pct(ci.upper)}` : '—'],
      [`P(θ &gt; ${pct(THRESHOLD, 0)} | DATA)`, pct(post.above(THRESHOLD))],
      ['WEIGHT OF THE PRIOR', pct(post.priorWeight, 0)]
    ].map(([l, v]) => `<div class="hmw4-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');

    $('hmw11-beta-caption').innerHTML = `The same ${k} click${k === 1 ? '' : 's'} out of ${n}, analysed with each prior. The weight of the prior is (a + b)/(a + b + n), its share in the posterior mean.`;
    const rows = PRIORS.map(p => ({ p, post: betaBinomialPosterior(p, k, n) }));
    $('hmw11-beta-table').innerHTML = rows.map(({ p, post: q }) => `
      <tr${p.id === prior.id ? ' class="hmw4-row-selected"' : ''}>
        <th scope="row">${p.label}</th>
        <td>${pct(p.a / (p.a + p.b))}</td>
        <td>${pct(q.priorWeight, 0)}</td>
        <td>${pct(q.mean)}</td>
        <td>${pct(q.lower)} – ${pct(q.upper)}</td>
        <td>${pct(q.above(THRESHOLD))}</td>
      </tr>`).join('');

    const decisions = rows.map(({ p, post: q }) => ({ p, prob: q.above(THRESHOLD) }));
    const agree = decisions.every(d => d.prob > 0.5) || decisions.every(d => d.prob <= 0.5);
    const spread = Math.max(...rows.map(r => r.post.mean)) - Math.min(...rows.map(r => r.post.mean));
    const paragraphs = [
      `<strong>The posterior is a compromise, weighted by information.</strong> Posterior mean =
       w · (prior mean) + (1 − w) · (k/n) with w = (a + b)/(a + b + n). With ${prior.label} the prior
       counts as ${prior.a + prior.b} email${prior.a + prior.b === 1 ? '' : 's'} against ${n} real ones,
       so its weight is ${pct(post.priorWeight, 0)}. The likelihood carries only the data: it is not a
       distribution for θ (it is drawn here rescaled to area 1, which is the posterior under a uniform
       prior).`,
      agree
        ? `<strong>Here the four analysts reach the same decision</strong>: P(θ &gt; ${pct(THRESHOLD, 0)})
           is ${decisions.every(d => d.prob > 0.5) ? 'above' : 'at most'} 50% for every prior, and their
           posterior means differ by ${(100 * spread).toFixed(1)} points.${n >= 300 ? ' With hundreds of emails the data dominate any reasonable prior (Bernstein–von Mises): the posterior concentrates around k/n with width about √(θ(1 − θ)/n).' : ''}`
        : `<strong>Here the prior changes the decision.</strong> With the same ${k} clicks out of ${n},
           P(θ &gt; ${pct(THRESHOLD, 0)}) ranges from ${pct(Math.min(...decisions.map(d => d.prob)))} to
           ${pct(Math.max(...decisions.map(d => d.prob)))}: ${minorityText(decisions)} This is the main
           limitation of the method: with few data, a strong prior can dominate the conclusion, so priors
           must be justified and the analysis repeated with alternatives (a sensitivity analysis), as this
           table does.`,
      `<strong>Credible and confidence intervals answer different questions.</strong> The 95% credible
       interval ${pct(post.lower)} – ${pct(post.upper)} means: given the data and the prior, θ lies in it
       with probability 0.95. The 95% confidence interval of Clopper and Pearson
       ${n ? `${pct(ci.lower)} – ${pct(ci.upper)}` : ''} means: the procedure that builds it covers the
       fixed true θ in at least 95% of repeated samples; θ is not random, and this particular interval
       either contains it or not. With a flat prior and many data the two intervals nearly coincide.`
    ];
    $('hmw11-beta-interpretation').innerHTML = paragraphs.map(p => `<p>${p}</p>`).join('');

    draw();
  }

  function draw() {
    if (!state) return;
    lastWidth = chartBox.clientWidth;
    const { n, k, prior, post, cumulative, truth } = state;

    // Densities on a range that contains most of the mass of all three curves
    const like = { a: k + 1, b: n - k + 1 };
    const top = Math.min(1, Math.max(
      betaQuantile(0.999, post.a, post.b),
      betaQuantile(0.999, like.a, like.b),
      betaQuantile(0.99, prior.a, prior.b),
      THRESHOLD
    ) * 1.15 + 0.01);
    const xs = Array.from({ length: 301 }, (_, i) => Math.max(1e-4, Math.min(1 - 1e-4, (top * i) / 300)));
    const curve = (a, b) => xs.map(x => [x, betaPdf(x, a, b)]);
    const postPts = curve(post.a, post.b);
    const likePts = curve(like.a, like.b);
    const priorPts = curve(prior.a, prior.b);
    const yMax = Math.max(...postPts.map(p => p[1]), ...likePts.map(p => p[1])) * 1.15;

    chartBox.innerHTML = renderLineChart({
      width: chartBox.clientWidth, height: 280,
      title: `Prior, likelihood and posterior for the click rate after ${k} clicks out of ${n}`,
      xLabel: 'Click rate θ', yLabel: 'Density',
      xDomain: [0, top], yDomain: [0, yMax],
      xFormat: v => `${+(v * 100).toFixed(1)}%`,
      lines: [
        { points: [[THRESHOLD, 0], [THRESHOLD, yMax]], color: CHART_COLORS.title, width: 1, dash: '2 4' },
        { points: priorPts, color: CHART_COLORS.theory, width: 2, dash: '6 4' },
        // drawn wide and under the posterior: with the uniform prior the two coincide
        { points: likePts, color: LIKELIHOOD_COLOR, width: 5, opacity: 0.55 },
        { points: postPts, color: CHART_COLORS.path, width: 2.2 }
      ]
    });

    // Posterior means along the stream, on a log scale of n
    const ns = [];
    for (let m = 1; m <= MAX_N; m = m < 20 ? m + 1 : Math.ceil(m * 1.06)) ns.push(m);
    if (ns[ns.length - 1] !== MAX_N) ns.push(MAX_N);
    const lines = PRIORS.map(p => ({
      points: ns.map(m => [Math.log10(m), (p.a + cumulative[m]) / (p.a + p.b + m)]),
      color: PRIOR_COLORS[p.id], width: p.id === prior.id ? 2.4 : 1.3
    }));
    pathBox.innerHTML = renderLineChart({
      width: pathBox.clientWidth, height: 260,
      title: 'Posterior mean of the click rate for each prior as the emails arrive',
      xLabel: 'Emails n (log scale)', yLabel: 'Posterior mean',
      xDomain: [0, 3], xTicks: logTicks(0, 3), xFormat: powerLabel,
      yDomain: [0, Math.max(0.5, truth + 0.15)],
      yFormat: v => `${Math.round(v * 100)}%`,
      lines: [
        { points: [[0, truth], [3, truth]], color: CHART_COLORS.title, width: 1.2, dash: '2 4' },
        ...(n >= 1 ? [{ points: [[Math.log10(n), 0], [Math.log10(n), 1]], color: CHART_COLORS.axis, width: 1.2 }] : []),
        ...lines
      ]
    });
  }

  priorSelect.addEventListener('change', compute, { signal });
  [nInput, trueInput, seedInput].forEach(el => el.addEventListener('input', compute, { signal }));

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
