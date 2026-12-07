/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Section 05 — Independence implies uncorrelation (proof, counterexamples
 * and a simulation)
 */

import { MODELS, getModel, runIndependence } from './simulation.js';
import { renderScatter, paddedDomain, LINE_COLORS } from './scatter-chart.js';
import { renderHistogram, CHART_COLORS } from '../hmw4/chart.js';
import { DEFAULT_SEED } from '../hmw4/random.js';
import { formatPValue } from '../hmw9/chi-square.js';
import { num } from './regression-ui.js';

const SIZES = [50, 200, 1000];
const REPETITIONS = 1000;

const metric = (label, value) => `<div class="hmw4-metric"><span>${label}</span><strong>${value}</strong></div>`;
const normalPdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

export function renderHmw12Independence() {
  return `
    <section class="panel hmw4-lab" id="hmw12-independence" aria-labelledby="hmw12-independence-title">

      <div class="panel-label">05 / INDEPENDENCE IMPLIES UNCORRELATION</div>

      <h2 id="hmw12-independence-title">Independent ⇒ Uncorrelated, Not the Converse</h2>

      <h3>5.1 — The Statement</h3>

      <p>
        Let X and Y be random variables with finite variances (so that E[XY] exists, by
        Cauchy–Schwarz). If X and Y are independent, then Cov(X, Y) = 0, and, when both variances are
        positive, ρ(X, Y) = 0.
      </p>

      <h3>5.2 — Proof</h3>

      <p>
        Recall that Cov(X, Y) = E[(X − μ<sub>X</sub>)(Y − μ<sub>Y</sub>)] = E[XY] − E[X] E[Y], by
        expanding the product and using linearity. So it is enough to show that independence gives
        E[XY] = E[X] E[Y].
      </p>

      <p>
        <strong>Discrete case.</strong> Independence means p(x, y) = p<sub>X</sub>(x) p<sub>Y</sub>(y)
        for every pair of values. Then
      </p>

      <div class="math-display hmw12-math">E[XY] = Σ<sub>x</sub> Σ<sub>y</sub> x y p<sub>X</sub>(x) p<sub>Y</sub>(y)<br />= (Σ<sub>x</sub> x p<sub>X</sub>(x)) · (Σ<sub>y</sub> y p<sub>Y</sub>(y)) = E[X] E[Y]</div>

      <p>
        <strong>Continuous case.</strong> Independence means f(x, y) = f<sub>X</sub>(x) f<sub>Y</sub>(y),
        and the double integral splits in the same way:
      </p>

      <div class="math-display hmw12-math">E[XY] = ∫∫ x y f<sub>X</sub>(x) f<sub>Y</sub>(y) dx dy<br />= ∫ x f<sub>X</sub>(x) dx · ∫ y f<sub>Y</sub>(y) dy = E[X] E[Y]</div>

      <p>
        Splitting the sum (or the integral) of a product into a product of sums is allowed because the
        series converge absolutely: E|XY| = E|X| E|Y| &lt; ∞ by the same factorization applied to |x||y|
        (Fubini–Tonelli). In general, without densities, independence means
        P(X ∈ A, Y ∈ B) = P(X ∈ A) P(Y ∈ B) for all sets A, B; it holds for indicator functions, then for
        simple functions by linearity, and then for X and Y by monotone limits, which gives
        E[XY] = E[X] E[Y] again. Therefore
      </p>

      <div class="math-display hmw12-math">Cov(X, Y) = E[XY] − E[X] E[Y] = 0<br />ρ(X, Y) = Cov(X, Y) / (σ<sub>X</sub> σ<sub>Y</sub>) = 0  ∎</div>

      <p>
        The same proof gives more: independence implies E[g(X) h(Y)] = E[g(X)] E[h(Y)] for
        <em>every</em> pair of functions g, h with finite expectations, so g(X) and h(Y) are
        uncorrelated too. Uncorrelation only asks it for g(x) = x and h(y) = y. This is why the converse
        fails. With the regression of section 03: if X and Y are independent, both population slopes,
        Cov(X, Y)/Var(X) and Cov(X, Y)/Var(Y), are 0, so the line of Y on X is horizontal at the mean
        of Y and the line of X on Y is vertical at the mean of X. Knowing X does not help to predict Y,
        with a line or with any other function.
      </p>

      <h3>5.3 — The Converse Is False</h3>

      <ul class="hmw9-list">
        <li>
          <strong>A parabola.</strong> Let X ~ N(0, 1) and Y = X². Y is a function of X, the strongest
          dependence there is, yet Cov(X, Y) = E[X³] − E[X] E[X²] = 0 − 0 = 0, since the odd moments
          of a symmetric distribution vanish. Any symmetric X with E[X⁴] &lt; ∞ works.
        </li>
        <li>
          <strong>A circle.</strong> Let θ be uniform on [0, 2π), X = cos θ and Y = sin θ. Then
          E[X] = E[Y] = 0 and E[XY] = ½ E[sin 2θ] = 0, but X² + Y² = 1: knowing X leaves only two
          possible values for Y.
        </li>
        <li>
          <strong>A small discrete example.</strong> X uniform on {−1, 0, 1} and Y = |X|. E[XY] =
          (−1·1 + 0 + 1·1)/3 = 0 = E[X] E[Y], but P(X = 0, Y = 0) = 1/3 while P(X = 0) P(Y = 0) = 1/9.
        </li>
      </ul>

      <p>
        Correlation measures only <em>linear</em> dependence. The one important exception is the
        bivariate normal distribution: when (X, Y) is jointly normal, ρ = 0 makes the joint density
        factor into the two marginals, so uncorrelated and independent coincide. "Jointly" matters: two
        normal variables that are not jointly normal can be uncorrelated and dependent.
      </p>

      <h3>5.4 — Simulation: r Against a Test of Independence</h3>

      <p>
        Each model draws n pairs. For the sample shown the program computes r and both regression
        lines, and runs the χ² test of independence of Homework 6 on the 4 × 4 table of the quartile
        classes of X and of Y. It then repeats the experiment ${REPETITIONS.toLocaleString('en-US')} times with new samples, to see how r
        varies from sample to sample and how often the χ² test detects the dependence at the 5% level.
      </p>

      <div class="hmw4-controls">
        <div class="hmw4-field hmw9-field-wide">
          <label class="hmw4-label" for="hmw12-ind-model">Model for (X, Y)</label>
          <select id="hmw12-ind-model" class="hmw4-select">
            ${MODELS.map((m, i) => `<option value="${m.id}" ${i === 0 ? 'selected' : ''}>${m.label}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-ind-rho">Correlation ρ (linear model)</label>
          <input id="hmw12-ind-rho" class="hmw4-input" type="number" min="-0.99" max="0.99" step="0.05" value="0.6" disabled />
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-ind-n">Sample size n</label>
          <select id="hmw12-ind-n" class="hmw4-select">
            ${SIZES.map(n => `<option value="${n}" ${n === 200 ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
        <div class="hmw4-field">
          <label class="hmw4-label" for="hmw12-ind-seed">Random seed</label>
          <input id="hmw12-ind-seed" class="hmw4-input" type="number" min="0" max="4294967295" step="1" value="${DEFAULT_SEED}" />
        </div>
        <div class="hmw4-field hmw4-field-action">
          <button type="button" id="hmw12-ind-reseed" class="button button-ghost">New random seed</button>
        </div>
      </div>

      <p id="hmw12-ind-status" class="hmw4-status" role="status" aria-live="polite"></p>

      <div class="hmw4-chart-pair">
        <div>
          <h3 class="hmw7-chart-title">One sample, with both regression lines</h3>
          <div class="hmw4-chart" id="hmw12-ind-scatter"></div>
        </div>
        <div>
          <h3 class="hmw7-chart-title">r over ${REPETITIONS.toLocaleString('en-US')} samples</h3>
          <div class="hmw4-chart" id="hmw12-ind-hist"></div>
        </div>
      </div>
      <div class="hmw4-legend" aria-hidden="true">
        <span><i style="background:${LINE_COLORS.yOnX}"></i> Y on X</span>
        <span><i style="background:${LINE_COLORS.xOnY}"></i> X on Y (dashed)</span>
        <span><i style="background:${CHART_COLORS.path}"></i> Histogram of r</span>
        <span><i style="background:${CHART_COLORS.theory}"></i> N(ρ, (1 − ρ²)²/n), the normal approximation for normal data</span>
      </div>

      <div class="hmw4-metrics" id="hmw12-ind-metrics"></div>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption id="hmw12-ind-caption">Counts of the sample shown by quartile class (each cell expects n/16 under independence).</caption>
          <thead>
            <tr><th scope="col">X quartile \\ Y quartile</th><th scope="col">Q1</th><th scope="col">Q2</th><th scope="col">Q3</th><th scope="col">Q4</th></tr>
          </thead>
          <tbody id="hmw12-ind-table"></tbody>
        </table>
      </div>

      <div class="hmw4-interpretation" id="hmw12-ind-interpretation"></div>

    </section>
  `;
}

export function initHmw12Independence() {
  const root = document.getElementById('hmw12-independence');
  if (!root) return () => {};

  const $ = id => document.getElementById(id);
  const modelSelect = $('hmw12-ind-model');
  const rhoInput = $('hmw12-ind-rho');
  const nSelect = $('hmw12-ind-n');
  const seedInput = $('hmw12-ind-seed');
  const status = $('hmw12-ind-status');
  const scatterBox = $('hmw12-ind-scatter');
  const histBox = $('hmw12-ind-hist');

  const controller = new AbortController();
  const { signal } = controller;
  let state = null;
  let timer = null;
  const widths = { scatter: 0, hist: 0 };

  function schedule() {
    clearTimeout(timer);
    status.textContent = 'Simulating…';
    timer = setTimeout(compute, 30);
  }

  function compute() {
    const id = modelSelect.value;
    rhoInput.disabled = id !== 'linear';
    const rho = Number(rhoInput.value);
    const n = Number(nSelect.value);
    const seed = Number(seedInput.value);
    if (id === 'linear' && (rhoInput.value.trim() === '' || !(rho >= -0.99 && rho <= 0.99))) {
      status.textContent = 'ρ must be a number from −0.99 to 0.99.';
      return;
    }
    if (seedInput.value.trim() === '' || !Number.isInteger(seed) || seed < 0 || seed > 4294967295) {
      status.textContent = 'The seed must be a whole number from 0 to 4294967295.';
      return;
    }
    const result = runIndependence(id, { n, rho, M: REPETITIONS, seed });
    state = { id, n, rho, result };
    const model = getModel(id);
    status.textContent = `${model.label}; population correlation ρ = ${num(result.populationRho, 2)}; n = ${n}; ${REPETITIONS.toLocaleString('en-US')} repetitions.`;

    const s = result.firstSummary;
    const t = result.firstTest;
    $('hmw12-ind-metrics').innerHTML = [
      metric('r OF THE SAMPLE SHOWN', num(s.r, 3)),
      metric('χ² ON QUARTILES (df 9)', t ? t.statistic.toFixed(1) : '—'),
      metric('p-VALUE OF THE χ² TEST', t ? formatPValue(t.logP) : '—'),
      metric(`MEAN OF r, ${REPETITIONS.toLocaleString('en-US')} SAMPLES`, num(result.meanR, 3)),
      metric(`SD OF r (1/√n = ${num(1 / Math.sqrt(n), 3)})`, num(result.sdR, 3)),
      metric('SAMPLES WHERE χ² REJECTS (5%)', result.rejectRate === null ? '—' : `${(100 * result.rejectRate).toFixed(1)}%`)
    ].join('');

    $('hmw12-ind-table').innerHTML = t
      ? t.counts.map((row, i) => `<tr><th scope="row">Q${i + 1}</th>${row.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')
      : '<tr><td colspan="5">—</td></tr>';
    $('hmw12-ind-caption').textContent = `Counts of the sample shown by quartile class: each cell expects n/16 = ${(n / 16).toFixed(1)} under independence.`;

    $('hmw12-ind-interpretation').innerHTML = interpretation();
    draw();
  }

  function interpretation() {
    const { id, n, result } = state;
    const rej = result.rejectRate === null ? '—' : `${(100 * result.rejectRate).toFixed(1)}%`;
    const se = num(1 / Math.sqrt(n), 3);
    const texts = {
      independent: [
        `<strong>Independent: uncorrelated, as the theorem says.</strong> ρ = 0, and the sample r
         scatters around 0 with standard deviation ${num(result.sdR, 3)}, close to 1/√n = ${se}: a sample
         r is never exactly 0, and |r| below about 2/√n is compatible with ρ = 0. Both regression lines
         are close to horizontal and vertical.`,
        `<strong>The χ² test agrees.</strong> It rejects independence in ${rej} of the samples, near the
         5% it must reject by chance when the null hypothesis is true.`
      ],
      linear: [
        `<strong>Linear dependence: what r is made for.</strong> r concentrates around ρ, with spread
         close to (1 − ρ²)/√n, and the two lines close in on each other as |ρ| grows. The χ² test also
         detects the dependence (${rej} of the samples), but r says more: the direction and the strength
         of a linear relation.`
      ],
      square: [
        `<strong>Perfect dependence, zero correlation.</strong> Y is X² plus a little noise, yet ρ = 0:
         the mean of r over the samples is ${num(result.meanR, 3)} and the line of Y on X is almost flat.
         A positive slope on the right half cancels a negative slope on the left half. The χ² test on
         quartiles sees the dependence in ${rej} of the samples: the middle quartiles of X go with the
         lowest quartile of Y.`,
        `<strong>Not the distribution of independent data.</strong> r is centred at 0, but its standard
         deviation is ${num(result.sdR, 3)}, not 1/√n = ${se}: the sampling distribution of r depends on the
         whole joint distribution, and the usual test of ρ = 0, built for independent data, is not valid
         here.`
      ],
      circle: [
        `<strong>A circle, zero correlation.</strong> The points lie on a ring, so X and Y are strongly
         dependent (given X, Y is close to ±√(1 − X²)), yet ρ = 0 and both regression lines are almost
         horizontal and vertical through the centre. The χ² test detects the dependence in ${rej} of the
         samples: the corner cells of the quartile table, far from the ring, are empty or nearly so.`
      ]
    };
    return texts[id].map(p => `<p>${p}</p>`).join('');
  }

  function draw() {
    if (!state) return;
    const { result, rho, id, n } = state;
    const { xs, ys } = result.first;
    const s = result.firstSummary;

    widths.scatter = scatterBox.clientWidth;
    scatterBox.innerHTML = renderScatter({
      width: scatterBox.clientWidth, height: 300,
      title: `One sample of ${n} pairs from the model, with both regression lines`,
      xLabel: 'X', yLabel: 'Y',
      xDomain: paddedDomain(xs), yDomain: paddedDomain(ys), xs, ys,
      yOnX: s.b !== null ? { a: s.a, b: s.b } : null,
      xOnY: s.bPrime !== null ? { a: s.aPrime, b: s.bPrime } : null,
      centroid: [s.meanX, s.meanY]
    });

    widths.hist = histBox.clientWidth;
    const rs = result.rs;
    const lo = Math.max(-1, Math.min(...rs) - 0.02);
    const hi = Math.min(1, Math.max(...rs) + 0.02);
    const bins = 30;
    const width = (hi - lo) / bins;
    const counts = new Array(bins).fill(0);
    rs.forEach(r => { counts[Math.min(bins - 1, Math.floor((r - lo) / width))]++; });
    const histogram = counts.map((c, i) => ({ from: lo + i * width, to: lo + (i + 1) * width, density: c / (rs.length * width) }));
    const centre = id === 'linear' ? rho : 0;
    const sd = (1 - centre * centre) / Math.sqrt(n);
    const curve = Array.from({ length: 201 }, (_, i) => {
      const x = lo + ((hi - lo) * i) / 200;
      return [x, normalPdf(x, centre, sd)];
    });
    histBox.innerHTML = renderHistogram({
      width: histBox.clientWidth, height: 300,
      title: `Histogram of r over ${REPETITIONS} samples of size ${n}`,
      xLabel: 'Sample correlation r', bins: histogram, xDomain: [lo, hi], curve,
      markers: [{ x: centre, color: CHART_COLORS.title, dash: '2 4' }]
    });
  }

  modelSelect.addEventListener('change', schedule, { signal });
  nSelect.addEventListener('change', schedule, { signal });
  rhoInput.addEventListener('input', schedule, { signal });
  seedInput.addEventListener('input', schedule, { signal });
  $('hmw12-ind-reseed').addEventListener('click', () => {
    seedInput.value = String(Math.floor(Math.random() * 4294967296));
    schedule();
  }, { signal });

  const observer = new ResizeObserver(() => {
    if (Math.abs(scatterBox.clientWidth - widths.scatter) > 4 || Math.abs(histBox.clientWidth - widths.hist) > 4) draw();
  });
  observer.observe(scatterBox);
  observer.observe(histBox);

  compute();

  return () => {
    clearTimeout(timer);
    controller.abort();
    observer.disconnect();
  };
}
