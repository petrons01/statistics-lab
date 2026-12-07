/*
 * Statistics-Lab — Homework 7.2 (internal folder: hmw11)
 * Section 04 — Example 1: an intrusion-detection alert
 *
 * Bayes' theorem for events. The base rate (how rare attacks are)
 * is the prior, the detector's error rates give the likelihood, and
 * the probability that an alert is a real attack is the posterior.
 */

import { alertPosterior, naturalFrequencies } from './bayes.js';
import { renderLineChart, CHART_COLORS } from '../hmw4/chart.js';
import { dot, logTicks, powerLabel } from '../hmw10/chart-helpers.js';

const TOTAL = 100000;
const DEFAULTS = { attacks: 100, sensitivity: 99, falsePositive: 1, sensitivity2: 95, falsePositive2: 2 };

const pct = (v, d = 1) => `${(100 * v).toFixed(d)}%`;
const count = v => Math.round(v).toLocaleString('en-US');

const field = (id, label, value, min, max, step) => `
  <div class="hmw4-field">
    <label class="hmw4-label" for="${id}">${label}</label>
    <input id="${id}" class="hmw4-input" type="number" min="${min}" max="${max}" step="${step}" value="${value}" />
  </div>`;

export function renderHmw11Ids() {
  return `
    <section class="panel hmw4-lab" id="hmw11-ids" aria-labelledby="hmw11-ids-title">

      <div class="panel-label">04 / EXAMPLE 1 — AN INTRUSION-DETECTION ALERT</div>

      <h2 id="hmw11-ids-title">The Alarm Rings: How Likely Is an Attack?</h2>

      <p>
        A network intrusion-detection system (IDS) inspects every connection. It recognizes an
        attack with probability P(alert | attack), its <em>sensitivity</em>, and wrongly flags a
        normal connection with probability P(alert | normal), its <em>false-positive rate</em>. These
        two numbers are the likelihood of the evidence "alert". The <em>base rate</em> P(attack),
        the share of connections that are attacks, is the prior. The security analyst needs the
        posterior, P(attack | alert).
      </p>

      <div class="hmw4-controls">
        ${field('hmw11-ids-attacks', `Attacks per ${TOTAL.toLocaleString('en-US')} connections`, DEFAULTS.attacks, 1, 50000, 1)}
        ${field('hmw11-ids-sens', 'Sensitivity, %', DEFAULTS.sensitivity, 0.1, 100, 0.1)}
        ${field('hmw11-ids-fpr', 'False-positive rate, %', DEFAULTS.falsePositive, 0.01, 50, 0.01)}
      </div>

      <p id="hmw11-ids-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <div class="hmw4-metrics" id="hmw11-ids-metrics"></div>

      <h3>4.1 — The Same Calculation in Natural Frequencies</h3>
      <p>Expected counts among ${TOTAL.toLocaleString('en-US')} connections.</p>
      <figure class="hmw9-dag hmw11-tree hmw10-figure-scroll" id="hmw11-ids-tree"></figure>

      <h3>4.2 — The Base Rate Decides</h3>
      <p>P(attack | alert) for every base rate, with the detector fixed; the dot is the current setting.</p>
      <div class="hmw4-chart" id="hmw11-ids-chart"></div>

      <h3>4.3 — A Second, Independent Detector</h3>
      <p>
        After the first alert, the posterior becomes the prior for the next piece of evidence. A
        second detector, with its own error rates and errors independent of the first given the true
        status, also raises an alert.
      </p>
      <div class="hmw4-controls">
        ${field('hmw11-ids-sens2', 'Second detector: sensitivity, %', DEFAULTS.sensitivity2, 0.1, 100, 0.1)}
        ${field('hmw11-ids-fpr2', 'Second detector: false-positive rate, %', DEFAULTS.falsePositive2, 0.01, 50, 0.01)}
      </div>
      <div class="hmw4-metrics" id="hmw11-ids-second"></div>

      <div class="hmw4-interpretation" id="hmw11-ids-interpretation"></div>

    </section>
  `;
}

function treeSvg(f) {
  const box = (x, y, w, label, value, colour) => `
    <rect x="${x}" y="${y}" width="${w}" height="52" rx="9" fill="#102532" stroke="${colour}" />
    <text x="${x + w / 2}" y="${y + 21}" fill="#93aeb9" font-size="12" text-anchor="middle">${label}</text>
    <text x="${x + w / 2}" y="${y + 41}" fill="#e3f2f4" font-size="16" font-weight="700" text-anchor="middle">${value}</text>`;
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#466874" stroke-width="1.6" />`;
  const alerts = f.truePositives + f.falsePositives;
  return `
    <svg viewBox="0 0 640 300" width="100%" role="img"
         aria-label="Of ${count(f.total)} connections, ${count(f.attacks)} are attacks and ${count(f.normal)} normal; ${count(f.truePositives)} attacks and ${count(f.falsePositives)} normal connections raise an alert.">
      ${box(240, 6, 160, 'All connections', count(f.total), '#355464')}
      ${line(320, 58, 160, 92)}${line(320, 58, 480, 92)}
      ${box(80, 92, 160, 'Attacks', count(f.attacks), '#f28b82')}
      ${box(400, 92, 160, 'Normal', count(f.normal), '#67e2c5')}
      ${line(160, 144, 85, 178)}${line(160, 144, 235, 178)}${line(480, 144, 405, 178)}${line(480, 144, 555, 178)}
      ${box(10, 178, 150, 'Alert (true +)', count(f.truePositives), '#f8c879')}
      ${box(165, 178, 150, 'Missed', count(f.falseNegatives), '#355464')}
      ${box(325, 178, 150, 'Alert (false +)', count(f.falsePositives), '#f8c879')}
      ${box(480, 178, 150, 'Quiet', count(f.trueNegatives), '#355464')}
      <text x="320" y="268" fill="#f8c879" font-size="15" text-anchor="middle">
        Alerts: ${count(f.truePositives)} + ${count(f.falsePositives)} = ${count(alerts)}, of which attacks: ${count(f.truePositives)} / ${count(alerts)} = ${pct(f.truePositives / alerts)}
      </text>
    </svg>
    <figcaption>Bayes' theorem is this ratio: true alerts over all alerts.</figcaption>`;
}

export function initHmw11Ids() {
  const root = document.getElementById('hmw11-ids');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const inputs = ['attacks', 'sens', 'fpr', 'sens2', 'fpr2'].map(k => $(`hmw11-ids-${k}`));
  const status = $('hmw11-ids-status');
  const chartBox = $('hmw11-ids-chart');

  const controller = new AbortController();
  const { signal } = controller;
  let state = null;
  let lastWidth = 0;

  const read = (input, min, max) => {
    const v = Number(input.value);
    return input.value.trim() !== '' && v >= min && v <= max ? v : null;
  };

  function compute() {
    const attacks = read(inputs[0], 1, 50000);
    const sens = read(inputs[1], 0.1, 100);
    const fpr = read(inputs[2], 0.01, 50);
    const sens2 = read(inputs[3], 0.1, 100);
    const fpr2 = read(inputs[4], 0.01, 50);
    if ([attacks, sens, fpr, sens2, fpr2].includes(null)) {
      status.textContent = 'Attacks from 1 to 50,000; sensitivities from 0.1 to 100%; false-positive rates from 0.01 to 50%.';
      return;
    }

    const params = { prior: attacks / TOTAL, sensitivity: sens / 100, falsePositive: fpr / 100 };
    const r = alertPosterior(params);
    const f = naturalFrequencies(params, TOTAL);
    const second = alertPosterior({ prior: r.attackGivenAlert, sensitivity: sens2 / 100, falsePositive: fpr2 / 100 });
    state = { params, r, f, second };

    status.textContent = `Prior P(attack) = ${pct(params.prior, 3)}; P(alert | attack) = ${sens}%; P(alert | normal) = ${fpr}%.`;

    $('hmw11-ids-metrics').innerHTML = [
      ['PRIOR P(ATTACK)', pct(params.prior, 3)],
      ['P(ALERT)', pct(r.pAlert, 3)],
      ['POSTERIOR P(ATTACK | ALERT)', pct(r.attackGivenAlert, 1)],
      ['P(ATTACK | NO ALERT)', pct(r.attackGivenQuiet, 4)],
      ['LIKELIHOOD RATIO OF AN ALERT', r.likelihoodRatio.toFixed(1)],
      ['ODDS: PRIOR → POSTERIOR', `1 : ${(1 / r.priorOdds).toFixed(0)} → 1 : ${(1 / r.posteriorOdds).toFixed(1)}`]
    ].map(([l, v]) => `<div class="hmw4-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');

    $('hmw11-ids-tree').innerHTML = treeSvg(f);

    $('hmw11-ids-second').innerHTML = [
      ['PRIOR FOR THE 2ND ALERT', pct(r.attackGivenAlert, 1)],
      ['LIKELIHOOD RATIO, 2ND', second.likelihoodRatio.toFixed(1)],
      ['P(ATTACK | BOTH ALERTS)', pct(second.attackGivenAlert, 1)]
    ].map(([l, v]) => `<div class="hmw4-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');

    const lowPpv = r.attackGivenAlert < 0.5;
    $('hmw11-ids-interpretation').innerHTML = [
      `<strong>${lowPpv ? 'Most alerts are false alarms.' : 'Most alerts are real attacks.'}</strong>
       With a sensitivity of ${sens}% and a false-positive rate of only ${fpr}%, it is tempting to
       think that an alert means "attack" with probability near ${sens}%. That number is
       P(alert | attack), the likelihood. The posterior P(attack | alert) is
       ${pct(r.attackGivenAlert)}: of ${count(f.truePositives + f.falsePositives)} expected alerts,
       only ${count(f.truePositives)} are attacks, because the ${count(f.normal)} normal connections
       produce ${count(f.falsePositives)} false alarms. Confusing P(alert | attack) with
       P(attack | alert) is the <em>base-rate fallacy</em> (in law, the prosecutor's fallacy).`,
      `<strong>The odds form shows why.</strong> Posterior odds = prior odds × likelihood ratio:
       the alert multiplies the odds of an attack by ${r.likelihoodRatio.toFixed(0)}, but they start
       at 1 : ${(1 / r.priorOdds).toFixed(0)}, and end at 1 : ${(1 / r.posteriorOdds).toFixed(1)}. A
       detector is only as useful as its likelihood ratio is large compared with the rarity of what
       it looks for. The chart shows the same detector across base rates: the posterior goes from
       almost 0 to almost 1.`,
      `<strong>Updating is sequential.</strong> Yesterday's posterior is today's prior: a second
       alert from an independent detector raises the probability from ${pct(r.attackGivenAlert)} to
       ${pct(second.attackGivenAlert)}. The order of the two alerts does not matter, and the result is
       the same as applying both likelihood ratios at once. The independence of the two detectors'
       errors is an assumption: two detectors using the same signatures make the same mistakes, and
       the second alert would then add much less.`
    ].map(p => `<p>${p}</p>`).join('');

    draw();
  }

  function draw() {
    if (!state) return;
    lastWidth = chartBox.clientWidth;
    const { params } = state;
    const pts = [];
    for (let i = 0; i <= 240; i++) {
      const lp = -5 + (Math.log10(0.5) + 5) * (i / 240);
      const p = 10 ** lp;
      pts.push([lp, alertPosterior({ ...params, prior: p }).attackGivenAlert]);
    }
    const here = Math.log10(params.prior);
    chartBox.innerHTML = renderLineChart({
      width: chartBox.clientWidth, height: 260,
      title: 'Posterior probability of an attack given an alert, as a function of the base rate',
      xLabel: 'Base rate P(attack), log scale', yLabel: 'P(attack | alert)',
      xDomain: [-5, Math.log10(0.5)], xTicks: logTicks(-5, -1), xFormat: powerLabel,
      yDomain: [0, 1.02],
      lines: [
        { points: [[-5, 0.5], [Math.log10(0.5), 0.5]], color: CHART_COLORS.title, width: 1, dash: '3 4' },
        { points: pts, color: CHART_COLORS.theory, width: 2.2 },
        dot(here, state.r.attackGivenAlert, CHART_COLORS.path, 11)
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
