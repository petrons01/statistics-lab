/*
 * Statistics-Lab
 * Homework 7.1 — Modes of Convergence in Probability Theory
 *
 * Public route: #/hmw10
 * (internal name hmw10: the course numbering is shown on the page)
 *
 * Overview 01, definitions 02, implications and counterexamples 03,
 * lab 1 (04), LLN and CLT 05 with lab 2, why √n 06 with lab 3,
 * other results 07, conclusions 08.
 */

import { renderHmw10Modes } from '../homeworks/hmw10/modes-ui.js';
import { renderHmw10LlnClt } from '../homeworks/hmw10/lln-clt-ui.js';
import { renderHmw10SqrtN } from '../homeworks/hmw10/sqrt-n-ui.js';
import { renderHmw10Conclusion } from '../homeworks/hmw10/conclusion.js';

/* Implications between the modes, drawn as a diagram */
const DIAGRAM = `
  <svg viewBox="0 0 640 300" width="100%" role="img"
       aria-label="Almost sure convergence implies convergence in probability; convergence in L2 implies convergence in L1, which implies convergence in probability; convergence in probability implies convergence in distribution. Dashed arrows: partial converses under extra conditions.">
    <defs>
      <marker id="hmw10-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#8da6b6" />
      </marker>
      <marker id="hmw10-arrow-dash" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#f8c879" />
      </marker>
    </defs>

    <rect x="10" y="20" width="150" height="46" rx="10" fill="#102532" stroke="#67e2c5" />
    <text x="85" y="49" fill="#c4dde3" font-size="16" text-anchor="middle">Almost surely</text>

    <rect x="10" y="200" width="150" height="46" rx="10" fill="#102532" stroke="#67e2c5" />
    <text x="85" y="229" fill="#c4dde3" font-size="16" text-anchor="middle">In L² (mean sq.)</text>

    <rect x="200" y="200" width="100" height="46" rx="10" fill="#102532" stroke="#355464" />
    <text x="250" y="229" fill="#c4dde3" font-size="16" text-anchor="middle">In L¹</text>

    <rect x="290" y="110" width="150" height="46" rx="10" fill="#102532" stroke="#67e2c5" />
    <text x="365" y="139" fill="#c4dde3" font-size="16" text-anchor="middle">In probability</text>

    <rect x="480" y="110" width="150" height="46" rx="10" fill="#102532" stroke="#67e2c5" />
    <text x="555" y="139" fill="#c4dde3" font-size="16" text-anchor="middle">In distribution</text>

    <line x1="160" y1="50" x2="300" y2="112" stroke="#8da6b6" stroke-width="2" marker-end="url(#hmw10-arrow)" />
    <line x1="160" y1="223" x2="198" y2="223" stroke="#8da6b6" stroke-width="2" marker-end="url(#hmw10-arrow)" />
    <line x1="290" y1="205" x2="330" y2="158" stroke="#8da6b6" stroke-width="2" marker-end="url(#hmw10-arrow)" />
    <line x1="440" y1="126" x2="478" y2="126" stroke="#8da6b6" stroke-width="2" marker-end="url(#hmw10-arrow)" />

    <path d="M 330 108 C 300 70, 220 60, 164 46" fill="none" stroke="#f8c879" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#hmw10-arrow-dash)" />
    <text x="262" y="56" fill="#f8c879" font-size="12" text-anchor="middle">along a subsequence</text>

    <path d="M 380 158 C 380 200, 340 222, 304 228" fill="none" stroke="#f8c879" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#hmw10-arrow-dash)" />
    <text x="420" y="246" fill="#f8c879" font-size="12" text-anchor="middle">+ uniform integrability</text>

    <path d="M 555 158 C 555 190, 480 190, 444 150" fill="none" stroke="#f8c879" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#hmw10-arrow-dash)" />
    <text x="560" y="200" fill="#f8c879" font-size="12" text-anchor="middle">if the limit is a constant</text>
  </svg>`;

export function renderHmw10() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 7.1 · MODES OF CONVERGENCE
      </div>
      <span class="module-status">DEFINITIONS · COUNTEREXAMPLES · INTERACTIVE LABS</span>
    </section>

    <section class="module-intro">
      <h1>
        "X<sub>n</sub> → X"<br />
        <span>Means Four Different Things.</span>
      </h1>
      <p>
        A sequence of numbers either converges or it does not. A sequence of random variables can
        converge in several senses, and the senses are not equivalent. We define the four main
        modes precisely, prove which implies which, show a counterexample for every implication
        that fails, and then see which mode the law of large numbers and the central limit theorem
        actually deliver, and why √n keeps appearing.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw10-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw10-overview-title">Four Questions About X<sub>n</sub> − X</h2>
        <p>
          The assignment asks to explain the differences between convergence in probability, almost
          sure convergence, mean-square (L²) convergence and convergence in distribution, to discuss
          their role in the law of large numbers (LLN), in the central limit theorem (CLT) and in
          other results of statistics, and to explain why the factor √n appears so often,
          in relation to the additivity of variance and to independence.
        </p>
        <p>
          Every mode asks a different question about the difference X<sub>n</sub> − X. Almost sure
          convergence looks at one path ω at a time. Convergence in probability looks at the
          probability of a large deviation at a single time n. Mean-square convergence looks at the
          average size of the squared deviation. Convergence in distribution forgets the pairing
          between X<sub>n</sub> and X altogether and compares only their laws. Three interactive
          labs make each difference visible.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw10-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw10-objectives-title">What will we investigate?</h2>
        <p>The four definitions, stated on one probability space.</p>
        <p>Which mode implies which, and why the converses fail.</p>
        <p>In which sense the LLN and the CLT hold.</p>
        <p>Why the variance of a sum makes √n appear.</p>
        <p>What changes without independence or without a variance.</p>
        <p class="panel-note">
          Homework 3 showed that the LLN and the CLT hold. This homework asks in which sense they
          hold.
        </p>
      </aside>

    </div>


    <!-- 02 / DEFINITIONS -->

    <section class="panel" aria-labelledby="hmw10-def-title">

      <div class="panel-label">02 / THE FOUR DEFINITIONS</div>

      <h2 id="hmw10-def-title">One Probability Space, Four Questions</h2>

      <p>
        Let (Ω, 𝓕, P) be a probability space. A random variable is a function X: Ω → ℝ; for each
        outcome ω, X(ω) is a number. A sequence X<sub>1</sub>, X<sub>2</sub>, … of random variables
        is therefore, for each fixed ω, an ordinary sequence of numbers X<sub>1</sub>(ω),
        X<sub>2</sub>(ω), …, called a <em>path</em>. Let X be another random variable, the candidate
        limit. For the first three modes X<sub>n</sub> and X must be defined on the same Ω, because
        the definitions involve the difference X<sub>n</sub> − X. Write F<sub>n</sub> and F for the
        cumulative distribution functions of X<sub>n</sub> and X.
      </p>


      <h3>2.1 — Almost Sure Convergence</h3>

      <div class="math-display">P( { ω : X<sub>n</sub>(ω) → X(ω) } ) = 1</div>

      <p>
        Written X<sub>n</sub> → X a.s. (almost surely, or with probability 1). The paths converge as
        ordinary sequences of numbers, except on a set of outcomes of probability 0. An equivalent
        form, which is the one we can measure: for every ε &gt; 0,
      </p>

      <div class="math-display">P( sup<sub>m ≥ n</sub> |X<sub>m</sub> − X| &gt; ε ) → 0</div>

      <p>
        that is, the probability that the path will still be outside the band [X − ε, X + ε] at
        some time m ≥ n vanishes. Equivalently, P(|X<sub>n</sub> − X| &gt; ε infinitely often) = 0.
      </p>


      <h3>2.2 — Convergence in Probability</h3>

      <div class="math-display">for every ε &gt; 0: P( |X<sub>n</sub> − X| &gt; ε ) → 0</div>

      <p>
        Written X<sub>n</sub> →<sup>P</sup> X. At each single time n, a deviation larger than ε is
        unlikely, and less and less likely as n grows. Nothing is said about the same path at
        different times: a path may still leave the band infinitely often, as long as the
        probability of being outside it at any given time vanishes. Compare with 2.1: the supremum
        over m ≥ n is gone.
      </p>


      <h3>2.3 — Convergence in Mean Square (L²)</h3>

      <div class="math-display">E[ (X<sub>n</sub> − X)² ] → 0</div>

      <p>
        Written X<sub>n</sub> →<sup>L²</sup> X, and defined when E[X<sub>n</sub>²] and E[X²] are
        finite. The average squared deviation vanishes. More generally, convergence in
        L<sup>p</sup> (in p-th mean) asks E|X<sub>n</sub> − X|<sup>p</sup> → 0; p = 2 is the
        quadratic mean, p = 1 the mean. Because it is an average, a deviation that is rare but very
        large still counts: this is what distinguishes L² from convergence in probability.
      </p>


      <h3>2.4 — Convergence in Distribution</h3>

      <div class="math-display">F<sub>n</sub>(x) → F(x) at every x where F is continuous</div>

      <p>
        Written X<sub>n</sub> →<sup>d</sup> X (also "in law", or "weakly"). Only the distributions
        are compared; X<sub>n</sub> and X need not even be defined on the same Ω, and the statement
        is really about the laws, not about the variables. An equivalent form: E[g(X<sub>n</sub>)] →
        E[g(X)] for every bounded continuous function g. The restriction to continuity points of F is
        essential. If X<sub>n</sub> = 1/n, then X<sub>n</sub> → 0 in every sense, yet
        F<sub>n</sub>(0) = 0 for every n while F(0) = 1: the CDFs disagree exactly at the jump of the
        limit, and the definition must ignore that point.
      </p>

      <p>
        To measure convergence in distribution, the labs use the Lévy distance
        d<sub>L</sub>(F<sub>n</sub>, F) = inf { h &gt; 0 : F(x − h) − h ≤ F<sub>n</sub>(x) ≤ F(x + h) + h
        for all x }, which tends to 0 exactly when X<sub>n</sub> →<sup>d</sup> X. The more familiar
        Kolmogorov distance sup<sub>x</sub> |F<sub>n</sub>(x) − F(x)| would be wrong here: for the
        sample mean of coin flips and its constant limit ½, it stays near ½ forever, because it
        looks at the jump.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>The four modes side by side.</caption>
          <thead>
            <tr>
              <th scope="col">Mode</th>
              <th scope="col">Notation</th>
              <th scope="col">What must tend to 0</th>
              <th scope="col">Looks at</th>
              <th scope="col">Same Ω needed</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Almost surely</th><td>→ a.s.</td><td>P(sup<sub>m≥n</sub> |X<sub>m</sub> − X| &gt; ε)</td><td>whole paths</td><td>yes</td></tr>
            <tr><th scope="row">In probability</th><td>→<sup>P</sup></td><td>P(|X<sub>n</sub> − X| &gt; ε)</td><td>one time n</td><td>yes</td></tr>
            <tr><th scope="row">In L²</th><td>→<sup>L²</sup></td><td>E[(X<sub>n</sub> − X)²]</td><td>average size</td><td>yes</td></tr>
            <tr><th scope="row">In distribution</th><td>→<sup>d</sup></td><td>d<sub>L</sub>(F<sub>n</sub>, F)</td><td>laws only</td><td>no</td></tr>
          </tbody>
        </table>
      </div>

    </section>


    <!-- 03 / IMPLICATIONS -->

    <section class="panel" aria-labelledby="hmw10-impl-title">

      <div class="panel-label">03 / IMPLICATIONS AND COUNTEREXAMPLES</div>

      <h2 id="hmw10-impl-title">Which Mode Implies Which</h2>

      <figure class="hmw9-dag hmw10-figure-scroll">
        ${DIAGRAM}
        <figcaption>
          Solid arrows always hold. Dashed arrows hold only under the condition written next to
          them.
        </figcaption>
      </figure>

      <h3>3.1 — The Four Implications, With Proofs</h3>

      <ul class="hmw9-list">
        <li>
          <strong>Almost surely ⇒ in probability.</strong> The event {|X<sub>n</sub> − X| &gt; ε}
          is contained in {sup<sub>m≥n</sub> |X<sub>m</sub> − X| &gt; ε}, so
          P(|X<sub>n</sub> − X| &gt; ε) ≤ P(sup<sub>m≥n</sub> |X<sub>m</sub> − X| &gt; ε) → 0.
        </li>
        <li>
          <strong>In L² ⇒ in L¹.</strong> By the Cauchy–Schwarz inequality,
          E|X<sub>n</sub> − X| ≤ √E[(X<sub>n</sub> − X)²] → 0. In general L<sup>p</sup> ⇒
          L<sup>q</sup> for p ≥ q.
        </li>
        <li>
          <strong>In L¹ (or L²) ⇒ in probability.</strong> By Markov's inequality,
          P(|X<sub>n</sub> − X| &gt; ε) ≤ E|X<sub>n</sub> − X| / ε, and by Chebyshev's inequality,
          P(|X<sub>n</sub> − X| &gt; ε) ≤ E[(X<sub>n</sub> − X)²] / ε². Both bounds tend to 0.
        </li>
        <li>
          <strong>In probability ⇒ in distribution.</strong> For any ε &gt; 0,
          F<sub>n</sub>(x) ≤ F(x + ε) + P(|X<sub>n</sub> − X| &gt; ε) and
          F<sub>n</sub>(x) ≥ F(x − ε) − P(|X<sub>n</sub> − X| &gt; ε). Letting n → ∞ and then
          ε → 0 gives F<sub>n</sub>(x) → F(x) wherever F is continuous at x.
        </li>
      </ul>

      <h3>3.2 — The Partial Converses</h3>

      <ul class="hmw9-list">
        <li>
          <strong>In distribution to a constant ⇒ in probability.</strong> If F is the step at c,
          P(|X<sub>n</sub> − c| &gt; ε) ≤ F<sub>n</sub>(c − ε) + 1 − F<sub>n</sub>(c + ε) → 0 + 1 − 1.
          This is why the weak LLN can be stated either way.
        </li>
        <li>
          <strong>In probability ⇒ almost surely along a subsequence.</strong> Choose
          n<sub>1</sub> &lt; n<sub>2</sub> &lt; … with P(|X<sub>n<sub>k</sub></sub> − X| &gt; 2<sup>−k</sup>)
          &lt; 2<sup>−k</sup>; the first Borel–Cantelli lemma does the rest.
        </li>
        <li>
          <strong>In probability + uniform integrability ⇔ in L¹.</strong> Uniform integrability,
          sup<sub>n</sub> E[|X<sub>n</sub>| 1{|X<sub>n</sub>| &gt; K}] → 0 as K → ∞, forbids the rare
          huge values that separate the two modes. A simpler sufficient condition is domination,
          |X<sub>n</sub>| ≤ Y with E[Y] &lt; ∞ (dominated convergence; with E[Y²] &lt; ∞ it gives L²).
        </li>
      </ul>

      <h3>3.3 — Borel–Cantelli, the Key to Almost Sure Convergence</h3>

      <p>
        For events A<sub>1</sub>, A<sub>2</sub>, …: (1) if Σ P(A<sub>n</sub>) &lt; ∞, then with
        probability 1 only finitely many A<sub>n</sub> occur; (2) if the A<sub>n</sub> are independent
        and Σ P(A<sub>n</sub>) = ∞, then with probability 1 infinitely many occur. Taking
        A<sub>n</sub> = {|X<sub>n</sub> − X| &gt; ε}, the first lemma turns a fast enough decay of
        P(|X<sub>n</sub> − X| &gt; ε) into almost sure convergence, and the second shows that a slow
        decay with independence prevents it.
      </p>

      <h3>3.4 — Six Sequences That Separate the Modes</h3>

      <p>
        Every arrow that is missing from the diagram has a counterexample. The six sequences below are
        all defined on one space: ω carries a uniform U, a standard normal Z and independent uniforms.
        Lab 1 simulates each of them.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw10-verdicts">
          <caption>✓ converges, ✗ does not. Each ✗ is proved in the lab's explanation of that sequence.</caption>
          <thead>
            <tr>
              <th scope="col">Sequence (limit)</th>
              <th scope="col">a.s.</th>
              <th scope="col">P</th>
              <th scope="col">L²</th>
              <th scope="col">d</th>
              <th scope="col">What it shows</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">X̄<sub>n</sub> of Bernoulli(½) (½)</th><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>the LLN: everything holds</td></tr>
            <tr><th scope="row">Bernoulli(1/n), independent (0)</th><td>✗</td><td>✓</td><td>✓</td><td>✓</td><td>P and L² do not imply a.s.</td></tr>
            <tr><th scope="row">Bernoulli(1/n²), independent (0)</th><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>a faster decay restores a.s.</td></tr>
            <tr><th scope="row">n · 1{U &lt; 1/n} (0)</th><td>✓</td><td>✓</td><td>✗</td><td>✓</td><td>a.s. and P do not imply L²</td></tr>
            <tr><th scope="row">Typewriter on [0, 1) (0)</th><td>✗</td><td>✓</td><td>✓</td><td>✓</td><td>converges on no path at all</td></tr>
            <tr><th scope="row">−Z (Z)</th><td>✗</td><td>✗</td><td>✗</td><td>✓</td><td>d does not imply P</td></tr>
          </tbody>
        </table>
      </div>

    </section>


    <!-- 04 / LAB 1 -->

    ${renderHmw10Modes()}


    <!-- 05 / LLN AND CLT -->

    <section class="panel" aria-labelledby="hmw10-lln-theory-title">

      <div class="panel-label">05 / THE LLN AND THE CLT</div>

      <h2 id="hmw10-lln-theory-title">In Which Sense Do They Hold?</h2>

      <p>
        Let X<sub>1</sub>, X<sub>2</sub>, … be independent and identically distributed (i.i.d.), with
        mean μ and, when needed, variance σ², and let X̄<sub>n</sub> = (X<sub>1</sub> + … +
        X<sub>n</sub>)/n.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>The three theorems and the mode each one delivers.</caption>
          <thead>
            <tr><th scope="col">Theorem</th><th scope="col">Statement</th><th scope="col">Mode</th><th scope="col">Assumption</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Weak LLN</th><td>X̄<sub>n</sub> → μ</td><td>in probability (and in L² if σ² &lt; ∞)</td><td>E|X| &lt; ∞ (Khinchin)</td></tr>
            <tr><th scope="row">Strong LLN</th><td>X̄<sub>n</sub> → μ</td><td>almost surely</td><td>E|X| &lt; ∞ (Kolmogorov, Etemadi)</td></tr>
            <tr><th scope="row">CLT</th><td>√n (X̄<sub>n</sub> − μ)/σ → N(0, 1)</td><td>in distribution only</td><td>0 &lt; σ² &lt; ∞ (Lindeberg–Lévy)</td></tr>
          </tbody>
        </table>
      </div>

      <ul class="hmw9-list">
        <li>
          <strong>The weak LLN in two lines, through L².</strong> If σ² &lt; ∞,
          E[(X̄<sub>n</sub> − μ)²] = Var(X̄<sub>n</sub>) = σ²/n → 0, so X̄<sub>n</sub> → μ in L²,
          and Chebyshev gives P(|X̄<sub>n</sub> − μ| &gt; ε) ≤ σ²/(nε²) → 0. This is the
          implication L² ⇒ P of section 03 at work, and the σ²/n is the variance of a sum of
          independent terms, the origin of √n (section 06).
        </li>
        <li>
          <strong>The strong LLN says more.</strong> Not only is a large deviation unlikely at each
          n: on almost every path the sample mean eventually stays within ε of μ for good. This is
          what justifies, in practice, the frequency interpretation of a probability: one long
          sequence of trials is enough.
        </li>
        <li>
          <strong>The CLT says something different, and weaker in kind.</strong> It describes the
          law of the fluctuations of X̄<sub>n</sub> around μ, magnified by √n. The standardized sum
          Z<sub>n</sub> = √n (X̄<sub>n</sub> − μ)/σ does not converge in probability (lab 2 proves it
          with Z<sub>2n</sub> − Z<sub>n</sub>), and on each path it oscillates forever, as the law of
          the iterated logarithm describes. What converges is P(Z<sub>n</sub> ≤ x) → Φ(x), for every
          x.
        </li>
        <li>
          <strong>Estimators.</strong> An estimator θ̂<sub>n</sub> of θ is <em>consistent</em> if
          θ̂<sub>n</sub> → θ in probability, <em>strongly consistent</em> if almost surely. The LLN
          makes X̄<sub>n</sub> a strongly consistent estimator of μ; the CLT gives its approximate
          sampling distribution, N(μ, σ²/n), from which confidence intervals and tests are built.
        </li>
      </ul>

    </section>

    ${renderHmw10LlnClt()}


    <!-- 06 / WHY √n -->

    <section class="panel" aria-labelledby="hmw10-sqrt-theory-title">

      <div class="panel-label">06 / WHY √n</div>

      <h2 id="hmw10-sqrt-theory-title">Variances Add, Standard Deviations Do Not</h2>

      <p>
        For any random variables with finite variances,
      </p>

      <div class="math-display">Var(X<sub>1</sub> + … + X<sub>n</sub>) = Σ<sub>i</sub> Var(X<sub>i</sub>) + Σ<sub>i≠j</sub> Cov(X<sub>i</sub>, X<sub>j</sub>)</div>

      <p>
        If the X<sub>i</sub> are uncorrelated (in particular if they are independent), every
        covariance is 0 and the variances simply add: Var(S<sub>n</sub>) = nσ². Variances add, but
        standard deviations do not: sd(S<sub>n</sub>) = σ√n, not nσ. Dividing by n,
      </p>

      <div class="math-display">sd(X̄<sub>n</sub>) = σ / √n</div>

      <p>
        Independent errors partly cancel: the sum grows like n, its random part only like √n. That
        single fact explains the √n in the convergence theorems:
      </p>

      <ul class="hmw9-list">
        <li>
          <strong>In the LLN</strong> it is the rate: X̄<sub>n</sub> − μ is of order σ/√n, so it
          tends to 0.
        </li>
        <li>
          <strong>In the CLT</strong> it is the only scaling that gives a non-trivial limit:
          n<sup>α</sup>(X̄<sub>n</sub> − μ) has standard deviation σ·n<sup>α − ½</sup>, which tends to 0
          for α &lt; ½ (a degenerate limit, the LLN again) and to ∞ for α &gt; ½. Only α = ½ keeps the
          spread fixed, and then the shape converges to the normal.
        </li>
        <li>
          <strong>In inference</strong> σ/√n is the standard error of the mean, estimated by
          s/√n; a 95% confidence interval for μ is x̄ ± 1.96·s/√n, and t = √n (x̄ − μ)/s is the basis of
          the t-test. The sample size needed for a margin of error E is n = (1.96 σ / E)²: halving the
          error requires four times the data.
        </li>
      </ul>

      <h3>6.1 — What Independence Does, and What Happens Without It</h3>

      <p>
        For the variance of the sum only uncorrelatedness matters. Independence is the usual way to
        guarantee it, and the classical CLT needs the stronger assumption. When the assumption fails,
        the covariance terms return, and there are n(n − 1) of them:
      </p>

      <ul class="hmw9-list">
        <li>
          <strong>Short memory</strong> (correlations that decay fast, like an AR(1) process with
          corr(X<sub>i</sub>, X<sub>i+k</sub>) = φ<sup>k</sup>): the covariances are summable,
          Var(X̄<sub>n</sub>) ≈ σ²(1 + φ)/((1 − φ) n). The rate is still 1/√n, with a larger constant;
          the data behave like n(1 − φ)/(1 + φ) independent observations.
        </li>
        <li>
          <strong>A shared component</strong> (every pair with correlation ρ &gt; 0):
          Var(X̄<sub>n</sub>) = σ²(ρ + (1 − ρ)/n) → ρσ². The mean does not converge to μ at all.
        </li>
        <li>
          <strong>No variance</strong> (heavy tails, like the Cauchy distribution): there is nothing to
          add. The mean of n Cauchy variables is again Cauchy, the LLN fails, and stable limit laws with
          other rates (n<sup>1/α</sup>) replace the CLT.
        </li>
      </ul>

    </section>

    ${renderHmw10SqrtN()}


    <!-- 07 / OTHER RESULTS -->

    <section class="panel" aria-labelledby="hmw10-other-title">

      <div class="panel-label">07 / OTHER RESULTS IN STATISTICS</div>

      <h2 id="hmw10-other-title">The Same Modes, Everywhere in Inference</h2>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>Results of statistics, the mode of convergence they use, and where √n appears.</caption>
          <thead>
            <tr><th scope="col">Result</th><th scope="col">Statement</th><th scope="col">Mode</th><th scope="col">√n</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Glivenko–Cantelli</th><td>sup<sub>x</sub> |F̂<sub>n</sub>(x) − F(x)| → 0 (empirical CDF)</td><td>a.s.</td><td>√n·sup|F̂<sub>n</sub> − F| has a limit law (Kolmogorov–Smirnov)</td></tr>
            <tr><th scope="row">Consistency</th><td>θ̂<sub>n</sub> → θ</td><td>P (weak) or a.s. (strong)</td><td>usual rate 1/√n</td></tr>
            <tr><th scope="row">Continuous mapping</th><td>X<sub>n</sub> → X ⇒ g(X<sub>n</sub>) → g(X), g continuous</td><td>a.s., P and d</td><td>—</td></tr>
            <tr><th scope="row">Slutsky</th><td>X<sub>n</sub> →<sup>d</sup> X, Y<sub>n</sub> →<sup>P</sup> c ⇒ X<sub>n</sub> + Y<sub>n</sub> →<sup>d</sup> X + c, X<sub>n</sub>Y<sub>n</sub> →<sup>d</sup> cX</td><td>d with P</td><td>justifies replacing σ by s in √n(x̄ − μ)/s</td></tr>
            <tr><th scope="row">Delta method</th><td>√n (g(X̄<sub>n</sub>) − g(μ)) →<sup>d</sup> N(0, g′(μ)²σ²)</td><td>d</td><td>inherited from the CLT</td></tr>
            <tr><th scope="row">Maximum likelihood</th><td>√n (θ̂<sub>n</sub> − θ) →<sup>d</sup> N(0, I(θ)<sup>−1</sup>)</td><td>d (and consistency in P)</td><td>the Fisher information adds over independent observations</td></tr>
            <tr><th scope="row">Bernstein–von Mises</th><td>the posterior of θ is approximately N(θ̂<sub>n</sub>, I(θ)<sup>−1</sup>/n)</td><td>in total variation, in P</td><td>posterior width ∝ 1/√n (Homework 7.2)</td></tr>
          </tbody>
        </table>
      </div>

      <p>
        Two warnings follow from the definitions. Convergence in distribution does not combine freely:
        X<sub>n</sub> →<sup>d</sup> X and Y<sub>n</sub> →<sup>d</sup> Y do not imply
        X<sub>n</sub> + Y<sub>n</sub> →<sup>d</sup> X + Y (take Y<sub>n</sub> = −X<sub>n</sub>); Slutsky's
        theorem is the case where it works, because one of the limits is a constant. And convergence in
        probability or in distribution does not imply convergence of moments: E[X<sub>n</sub>] can
        stay away from E[X], as the growing spike of section 03 shows.
      </p>

    </section>


    <!-- 08 / CONCLUSIONS -->

    ${renderHmw10Conclusion()}
  `;
}
