/*
 * Statistics-Lab
 * Homework 10.3 — Markov's and Chebyshev's Inequalities
 *
 * Public route: #/hmw17
 * (internal name hmw17: the course numbering is shown on the page)
 *
 * Overview 01, Markov 02, Chebyshev 03, extensions 04, lab 05,
 * conclusions 06.
 */

import { renderHmw17Lab } from '../homeworks/hmw17/lab-ui.js';

export function renderHmw17() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 10.3 · MARKOV'S AND CHEBYSHEV'S INEQUALITIES
      </div>
      <span class="module-status">TAIL BOUNDS · DISCRETE AND CONTINUOUS PROOFS · SHARPNESS</span>
    </section>

    <section class="module-intro">
      <h1>
        Bounding the Tail<br />
        <span>With Only a Mean, or a Variance.</span>
      </h1>
      <p>
        If all you know about a non-negative quantity is its mean, how likely can a large value be? If you
        also know its variance, how much mass can lie far from the mean? Markov's and Chebyshev's
        inequalities give answers that hold for every distribution. This page proves them for discrete,
        continuous and general random variables, shows that they cannot be improved, and measures how far
        they are from the truth for common distributions.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw17-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw17-overview-title">Two Inequalities, Three Settings</h2>
        <p>
          The assignment asks to prove Markov's and Chebyshev's inequalities, optionally extending the
          argument to continuous distributions.
        </p>
        <p>
          Each inequality is proved for discrete distributions (sums), for continuous ones (integrals),
          and in general with one pointwise inequality between random variables, which covers both and
          every mixture. Section 04 adds what grows out of the same idea: Markov for any increasing
          function, the Chernoff bound, and the weak law of large numbers.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw17-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw17-objectives-title">What will we investigate?</h2>
        <p>Markov: P(X ≥ a) ≤ E[X]/a for X ≥ 0.</p>
        <p>Chebyshev: P(|X − μ| ≥ kσ) ≤ 1/k².</p>
        <p>Proofs with sums, integrals and indicators.</p>
        <p>Distributions that attain the bounds.</p>
        <p>How loose the bounds are in practice.</p>
        <p class="panel-note">
          The whole proof of Markov is one line: a·1{X ≥ a} ≤ X.
        </p>
      </aside>

    </div>


    <!-- 02 / MARKOV -->

    <section class="panel" aria-labelledby="hmw17-markov-title">

      <div class="panel-label">02 / MARKOV'S INEQUALITY</div>

      <h2 id="hmw17-markov-title">A Mean Limits the Tail</h2>

      <h3>2.1 — Statement</h3>

      <p>Let X be a random variable with X ≥ 0 and finite mean E[X]. For every a &gt; 0,</p>

      <div class="math-display">P(X ≥ a) ≤ E[X] / a</div>

      <p>
        Example: if the mean time between two alerts is 1 minute, at most 1/3 of the gaps last 3 minutes
        or more, whatever the distribution of the gaps.
      </p>

      <h3>2.2 — Proof for a Discrete Distribution</h3>

      <p>
        Let X take the values x<sub>1</sub>, x<sub>2</sub>, … ≥ 0 with probabilities p(x<sub>i</sub>). Split the sum that
        defines the mean, drop the terms with x<sub>i</sub> &lt; a (they are ≥ 0), and use x<sub>i</sub> ≥ a in the others:
      </p>

      <div class="math-display hmw12-math">E[X] = Σ<sub>i</sub> x<sub>i</sub> p(x<sub>i</sub>) ≥ Σ<sub>x<sub>i</sub> ≥ a</sub> x<sub>i</sub> p(x<sub>i</sub>) ≥ a Σ<sub>x<sub>i</sub> ≥ a</sub> p(x<sub>i</sub>) = a P(X ≥ a)</div>

      <p>Dividing by a &gt; 0 gives the inequality. ∎</p>

      <h3>2.3 — Proof for a Continuous Distribution</h3>

      <p>If X has a density f, with f(x) = 0 for x &lt; 0, the same steps work with integrals:</p>

      <div class="math-display hmw12-math">E[X] = ∫<sub>0</sub><sup>∞</sup> x f(x) dx ≥ ∫<sub>a</sub><sup>∞</sup> x f(x) dx ≥ a ∫<sub>a</sub><sup>∞</sup> f(x) dx = a P(X ≥ a)  ∎</div>

      <p>
        A second continuous proof uses the tail formula E[X] = ∫<sub>0</sub><sup>∞</sup> P(X &gt; t) dt for X ≥ 0: since
        P(X &gt; t) ≥ P(X ≥ a) for every t &lt; a, the integral over [0, a) alone is at least a·P(X ≥ a). In a
        picture: the area under the tail curve is the mean, and it contains a rectangle of width a and height
        P(X ≥ a).
      </p>

      <h3>2.4 — Proof for Any Distribution</h3>

      <p>
        For every outcome, a·1{X ≥ a} ≤ X: when X ≥ a the left side is a ≤ X, otherwise it is 0 ≤ X.
        Expectation preserves inequalities between random variables and E[1{X ≥ a}] = P(X ≥ a), so
      </p>

      <div class="math-display">a P(X ≥ a) = E[a·1{X ≥ a}] ≤ E[X]  ∎</div>

      <p>
        This version needs neither a density nor a list of values: it covers discrete, continuous and mixed
        distributions at once. The previous two proofs are this one written out with sums and with
        integrals.
      </p>

      <h3>2.5 — The Bound Cannot Be Improved</h3>

      <p>
        Equality holds exactly when the inequality a·1{X ≥ a} ≤ X is an equality almost surely, that is when
        X takes only the values 0 and a. With P(X = a) = μ/a and P(X = 0) = 1 − μ/a, E[X] = μ and
        P(X ≥ a) = μ/a. So no better bound can hold for all non-negative X with mean μ. Two remarks: the bound is
        informative only for a &gt; E[X] (otherwise it is ≥ 1), and X ≥ 0 is necessary. Without it, X = −10 with
        probability ½ and 10 with probability ½ has mean 0, yet P(X ≥ 10) = ½ &gt; 0 = E[X]/10.
      </p>

    </section>


    <!-- 03 / CHEBYSHEV -->

    <section class="panel" aria-labelledby="hmw17-cheb-title">

      <div class="panel-label">03 / CHEBYSHEV'S INEQUALITY</div>

      <h2 id="hmw17-cheb-title">A Variance Limits the Spread</h2>

      <h3>3.1 — Statement</h3>

      <p>Let X have finite mean μ and finite variance σ². For every ε &gt; 0, and equivalently for every k &gt; 0 with ε = kσ (σ &gt; 0),</p>

      <div class="math-display hmw12-math">P(|X − μ| ≥ ε) ≤ σ² / ε²,  P(|X − μ| ≥ kσ) ≤ 1 / k²</div>

      <p>
        So at least 1 − 1/k² of the mass lies within k standard deviations of the mean, for every
        distribution: at least 75% within 2σ, at least 88.9% within 3σ. X need not be non-negative.
      </p>

      <h3>3.2 — Proof From Markov</h3>

      <p>
        Y = (X − μ)² is non-negative, with E[Y] = σ². The events {|X − μ| ≥ ε} and {Y ≥ ε²} are the same,
        because squaring preserves the order of non-negative numbers. Markov's inequality for Y with
        threshold ε²:
      </p>

      <div class="math-display">P(|X − μ| ≥ ε) = P(Y ≥ ε²) ≤ E[Y] / ε² = σ² / ε²  ∎</div>

      <h3>3.3 — Direct Proofs, Discrete and Continuous</h3>

      <p>The same argument written out, dropping the values within ε of μ and using (x − μ)² ≥ ε² for the others:</p>

      <div class="math-display hmw12-math">σ² = Σ<sub>i</sub> (x<sub>i</sub> − μ)² p(x<sub>i</sub>) ≥ Σ<sub>|x<sub>i</sub> − μ| ≥ ε</sub> (x<sub>i</sub> − μ)² p(x<sub>i</sub>) ≥ ε² P(|X − μ| ≥ ε)</div>

      <div class="math-display hmw12-math">σ² = ∫ (x − μ)² f(x) dx ≥ ∫<sub>|x − μ| ≥ ε</sub> (x − μ)² f(x) dx ≥ ε² P(|X − μ| ≥ ε)  ∎</div>

      <h3>3.4 — The Bound Cannot Be Improved</h3>

      <p>
        For k ≥ 1, take X = μ − kσ and X = μ + kσ with probability 1/(2k²) each, and X = μ with probability
        1 − 1/k². Then E[X] = μ, Var[X] = 2·(1/(2k²))·k²σ² = σ², and P(|X − μ| ≥ kσ) = 1/k² exactly. With
        μ = 2, σ = 1 and k = 2 this is the three-point law {0, 2, 4} of the lab. For k &lt; 1 the bound
        exceeds 1 and is empty.
      </p>

    </section>


    <!-- 04 / EXTENSIONS -->

    <section class="panel" aria-labelledby="hmw17-ext-title">

      <div class="panel-label">04 / EXTENSIONS</div>

      <h2 id="hmw17-ext-title">One Idea, Many Bounds</h2>

      <h3>4.1 — Markov for an Increasing Function</h3>

      <p>
        If φ ≥ 0 is increasing and φ(a) &gt; 0, then {X ≥ a} ⊆ {φ(X) ≥ φ(a)}, and Markov applied to φ(X)
        gives P(X ≥ a) ≤ E[φ(X)]/φ(a). With φ(x) = |x − μ|<sup>p</sup>: P(|X − μ| ≥ ε) ≤ E|X − μ|<sup>p</sup>/ε<sup>p</sup>.
        Chebyshev is the case p = 2; higher moments give tails that decay faster, when they exist.
      </p>

      <h3>4.2 — The Chernoff Bound</h3>

      <p>With φ(x) = e<sup>tx</sup>, t &gt; 0, and then the best t:</p>

      <div class="math-display hmw12-math">P(X ≥ a) ≤ inf<sub>t &gt; 0</sub> e<sup>−ta</sup> E[e<sup>tX</sup>]</div>

      <p>
        For a Poisson(λ) count and a &gt; λ it gives e<sup>−λ</sup>(eλ/a)<sup>a</sup>, and for N(0, 1) it gives
        e<sup>−a²/2</sup>: exponentially small tails, where Markov and Chebyshev only give 1/a and 1/a². The price is
        the assumption that the moment generating function exists; for heavy tails like the Pareto law it does
        not.
      </p>

      <h3>4.3 — The Weak Law of Large Numbers</h3>

      <p>
        For the mean X̄<sub>n</sub> of n independent variables with mean μ and variance σ², E[X̄<sub>n</sub>] = μ and
        Var[X̄<sub>n</sub>] = σ²/n. Chebyshev gives, for every ε &gt; 0,
      </p>

      <div class="math-display">P(|X̄<sub>n</sub> − μ| ≥ ε) ≤ σ² / (n ε²) → 0</div>

      <p>
        which is the weak law of large numbers simulated in Homework 3 and placed among the modes of
        convergence in Homework 7.1: convergence in probability, proved with nothing but a variance.
      </p>

      <h3>4.4 — One Side Only</h3>

      <p>
        When only large values matter, Cantelli's one-sided inequality improves Chebyshev:
        P(X − μ ≥ ε) ≤ σ²/(σ² + ε²). It is proved with Markov applied to (X − μ + u)² for the best u &gt; 0.
      </p>

    </section>


    ${renderHmw17Lab()}


    <!-- 06 / CONCLUSIONS -->

    <section class="panel" id="hmw17-conclusion" aria-labelledby="hmw17-conclusion-title">

      <div class="panel-label">06 / CONCLUSIONS</div>

      <h2 id="hmw17-conclusion-title">Always True, Rarely Tight</h2>

      <p>
        Markov's inequality follows from a·1{X ≥ a} ≤ X, and Chebyshev's is Markov applied to (X − μ)²; the
        proofs with sums and with integrals are the same argument written for discrete and for continuous
        distributions. Both bounds are attained by distributions with two or three values, so neither can be
        improved using only a mean or a variance.
      </p>

      <p>
        For common distributions they are far from the truth. Beyond 2σ, Chebyshev allows 25%; the normal law
        has 4.55%, the exponential 4.98%, the Poisson(4) 6.9%, the uniform none at all. At a = 3 times the mean,
        Markov allows 1/3, while the exponential has 5.0% and the Pareto tail 1.8%. Their strength is that they
        hold without knowing the distribution, which makes them the tool of proofs (the weak law of large
        numbers) and of worst-case guarantees; when the distribution is known, its exact tail or a Chernoff
        bound is much sharper.
      </p>

    </section>
  `;
}
