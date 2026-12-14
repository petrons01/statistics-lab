/*
 * Statistics-Lab
 * Homework 10.2 — From the Multinomial to the Poisson Distribution
 *
 * Public route: #/hmw16
 * (internal name hmw16: the course numbering is shown on the page)
 *
 * Overview 01, the multinomial distribution 02, the Poisson limit with
 * proofs 03, lab 04, conclusions 05.
 */

import { renderHmw16Lab } from '../homeworks/hmw16/lab-ui.js';

export function renderHmw16() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 10.2 · FROM THE MULTINOMIAL TO THE POISSON DISTRIBUTION
      </div>
      <span class="module-status">MULTINOMIAL · LAW OF RARE EVENTS · INDEPENDENT POISSON COUNTS</span>
    </section>

    <section class="module-intro">
      <h1>
        Many Trials, Rare Outcomes,<br />
        <span>Independent Poisson Counts.</span>
      </h1>
      <p>
        Classify n independent connections into a few rare attack types and the rest. When n grows while
        the expected number λᵢ of each type stays fixed, the counts stop competing with each other: the
        multinomial law of the counts converges to independent Poisson laws. This page proves it twice
        and measures how fast it happens.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw16-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw16-overview-title">The Law of Rare Events, in Several Colours</h2>
        <p>
          The assignment asks to show that the Poisson distribution is the limiting distribution of the
          multinomial distribution as n → ∞, while keeping λ fixed.
        </p>
        <p>
          "Keeping λ fixed" means that the probability of each rare category is λᵢ/n, so that its expected
          count nλᵢ/n = λᵢ does not change. With one category this is the classical limit of the binomial,
          which the Poisson simulation of Homework 9.1 already used (one coin per tiny time slot); with
          several categories the limit gives independent Poisson counts, one per category.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw16-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw16-objectives-title">What will we investigate?</h2>
        <p>The multinomial law, its marginals and covariances.</p>
        <p>The limit through the probabilities.</p>
        <p>The limit through generating functions.</p>
        <p>Why the counts become independent.</p>
        <p>How fast: the 1/n rate and the Λ²/n bound.</p>
        <p class="panel-note">
          The "no event" category is essential: it absorbs almost all the n trials.
        </p>
      </aside>

    </div>


    <!-- 02 / MULTINOMIAL -->

    <section class="panel" aria-labelledby="hmw16-multi-title">

      <div class="panel-label">02 / THE MULTINOMIAL DISTRIBUTION</div>

      <h2 id="hmw16-multi-title">Counting n Trials Into k + 1 Categories</h2>

      <h3>2.1 — Definition</h3>

      <p>
        n independent trials each fall in one of the categories 0, 1, …, k with probabilities
        p<sub>0</sub>, p<sub>1</sub>, …, p<sub>k</sub> (p<sub>0</sub> + … + p<sub>k</sub> = 1). The counts
        (N<sub>0</sub>, …, N<sub>k</sub>), with N<sub>0</sub> + … + N<sub>k</sub> = n, have the
        <strong>multinomial</strong> law:
      </p>

      <div class="math-display hmw12-math">P(N<sub>0</sub> = n<sub>0</sub>, …, N<sub>k</sub> = n<sub>k</sub>) = n! / (n<sub>0</sub>! ⋯ n<sub>k</sub>!) · p<sub>0</sub><sup>n<sub>0</sub></sup> ⋯ p<sub>k</sub><sup>n<sub>k</sub></sup></div>

      <p>
        The coefficient counts the ways of choosing which trials go in each category; each such sequence
        has probability p<sub>0</sub><sup>n<sub>0</sub></sup> ⋯ p<sub>k</sub><sup>n<sub>k</sub></sup> by independence. With k = 1 it is the binomial law.
      </p>

      <h3>2.2 — Moments</h3>

      <p>
        Write N<sub>i</sub> = Σ<sub>t</sub> 1{trial t is in category i}. Each count is a sum of n
        independent Bernoulli(p<sub>i</sub>), so its marginal law is <strong>Binomial(n, p<sub>i</sub>)</strong>:
        E[N<sub>i</sub>] = np<sub>i</sub>, Var[N<sub>i</sub>] = np<sub>i</sub>(1 − p<sub>i</sub>). For i ≠ j, one trial
        cannot be in both categories, so the product of the two indicators of the same trial is 0, while
        indicators of different trials are independent:
      </p>

      <div class="math-display">Cov(N<sub>i</sub>, N<sub>j</sub>) = Σ<sub>t</sub> Cov(1<sub>t,i</sub>, 1<sub>t,j</sub>) = n(0 − p<sub>i</sub>p<sub>j</sub>) = −n p<sub>i</sub> p<sub>j</sub></div>

      <p>
        The counts are negatively correlated, because they compete for the same n trials: they cannot be
        independent, since their sum is fixed.
      </p>

    </section>


    <!-- 03 / THE LIMIT -->

    <section class="panel" aria-labelledby="hmw16-limit-title">

      <div class="panel-label">03 / THE POISSON LIMIT</div>

      <h2 id="hmw16-limit-title">n → ∞ With λ Fixed</h2>

      <h3>3.1 — The Theorem</h3>

      <p>
        Fix λ<sub>1</sub>, …, λ<sub>k</sub> &gt; 0, let Λ = λ<sub>1</sub> + … + λ<sub>k</sub>, and for n &gt; Λ take
        p<sub>i</sub> = λ<sub>i</sub>/n for the rare categories and p<sub>0</sub> = 1 − Λ/n for "no event". Then
        for every fixed n<sub>1</sub>, …, n<sub>k</sub> ≥ 0
      </p>

      <div class="math-display hmw12-math">P(N<sub>1</sub> = n<sub>1</sub>, …, N<sub>k</sub> = n<sub>k</sub>) → ∏<sub>i=1</sub><sup>k</sup> e<sup>−λ<sub>i</sub></sup> λ<sub>i</sub><sup>n<sub>i</sub></sup> / n<sub>i</sub>!</div>

      <p>
        that is, (N<sub>1</sub>, …, N<sub>k</sub>) converges in distribution to <strong>independent</strong>
        Poisson(λ<sub>1</sub>), …, Poisson(λ<sub>k</sub>). For k = 1: Binomial(n, λ/n) → Poisson(λ).
      </p>

      <h3>3.2 — First Proof: the Probabilities</h3>

      <p>
        Let s = n<sub>1</sub> + … + n<sub>k</sub>, fixed, and n<sub>0</sub> = n − s. The multinomial formula
        gives
      </p>

      <div class="math-display hmw12-math">P = n! / ((n − s)! n<sub>1</sub>! ⋯ n<sub>k</sub>!) · ∏<sub>i</sub> (λ<sub>i</sub>/n)<sup>n<sub>i</sub></sup> · (1 − Λ/n)<sup>n − s</sup><br />= [n(n − 1)⋯(n − s + 1) / n<sup>s</sup>] · (1 − Λ/n)<sup>n</sup> · (1 − Λ/n)<sup>−s</sup> · ∏<sub>i</sub> λ<sub>i</sub><sup>n<sub>i</sub></sup> / n<sub>i</sub>!</div>

      <p>As n → ∞, with s fixed:</p>

      <ul class="hmw9-list">
        <li>n(n − 1)⋯(n − s + 1)/n<sup>s</sup> = ∏<sub>j&lt;s</sub> (1 − j/n) → 1 (s factors, each tending to 1);</li>
        <li>(1 − Λ/n)<sup>n</sup> → e<sup>−Λ</sup> = e<sup>−λ<sub>1</sub></sup> ⋯ e<sup>−λ<sub>k</sub></sup>;</li>
        <li>(1 − Λ/n)<sup>−s</sup> → 1.</li>
      </ul>

      <p class="hmw14-gap">
        The limit is e<sup>−Λ</sup> ∏ λ<sub>i</sub><sup>n<sub>i</sub></sup>/n<sub>i</sub>! = ∏ e<sup>−λ<sub>i</sub></sup>λ<sub>i</sub><sup>n<sub>i</sub></sup>/n<sub>i</sub>!. These
        limits add up to 1 over all (n<sub>1</sub>, …, n<sub>k</sub>), so convergence of the probabilities of every
        point is convergence in distribution (Scheffé's lemma gives even convergence in total variation). ∎
      </p>

      <h3>3.3 — Second Proof: Generating Functions</h3>

      <p>
        The probability generating function of the counts is G<sub>n</sub>(z<sub>1</sub>, …, z<sub>k</sub>) =
        E[z<sub>1</sub><sup>N<sub>1</sub></sup> ⋯ z<sub>k</sub><sup>N<sub>k</sub></sup>]. Each trial contributes
        the factor p<sub>0</sub> + p<sub>1</sub>z<sub>1</sub> + … + p<sub>k</sub>z<sub>k</sub>, and the trials are independent:
      </p>

      <div class="math-display hmw12-math">G<sub>n</sub>(z) = (1 + Σ<sub>i</sub> λ<sub>i</sub>(z<sub>i</sub> − 1)/n)<sup>n</sup> → exp(Σ<sub>i</sub> λ<sub>i</sub>(z<sub>i</sub> − 1)) = ∏<sub>i</sub> e<sup>λ<sub>i</sub>(z<sub>i</sub> − 1)</sup></div>

      <p>
        using (1 + x/n)<sup>n</sup> → e<sup>x</sup>. Each factor e<sup>λ<sub>i</sub>(z<sub>i</sub> − 1)</sup> is the generating
        function of Poisson(λ<sub>i</sub>), and a generating function that factorizes in the variables
        belongs to independent counts. By the continuity theorem for generating functions, the limit of the
        generating functions identifies the limit law. ∎
      </p>

      <h3>3.4 — Why Independence Appears, and How Fast</h3>

      <p>
        The covariance of section 2.2 becomes −n(λ<sub>i</sub>/n)(λ<sub>j</sub>/n) = −λ<sub>i</sub>λ<sub>j</sub>/n → 0:
        the constraint N<sub>0</sub> + … + N<sub>k</sub> = n is carried almost entirely by the "no event"
        count N<sub>0</sub> ≈ n, and the rare counts no longer feel it. Without that category (if every
        trial had to be an attack) the counts would add up to n and could never become Poisson.
      </p>

      <p>
        The speed is measured by the total variation distance d<sub>TV</sub>(P, Q) = ½ Σ<sub>x</sub> |P(x) − Q(x)|, the
        largest difference between the probabilities that P and Q give to the same event. Couple each trial
        with an independent Poisson(Λ/n) number of events, each of a random type (type i with probability
        λ<sub>i</sub>/Λ): the two disagree with probability at most (Λ/n)², and summing over the n trials gives
        Le Cam's bound
      </p>

      <div class="math-display">d<sub>TV</sub>(multinomial counts, independent Poissons) ≤ n (Λ/n)² = Λ² / n</div>

      <p>
        The coupled side is exactly a vector of independent Poisson(λ<sub>i</sub>), by the colouring property of the
        Poisson law: splitting a Poisson(Λ) number of events into types independently gives independent
        Poisson counts. The exact distance computed in the lab indeed falls like 1/n.
      </p>

      <h3>3.5 — Link With the Poisson Process</h3>

      <p>
        Cut a time interval of length t into n slots and let each slot hold an event of type i with
        probability λ<sub>i</sub>t/n: this is the slot simulation of Homework 9.1 with several colours. The
        theorem says that the counts of each type are independent Poisson(λ<sub>i</sub>t): a Poisson process of
        rate Λ whose events are marked independently splits into independent Poisson processes of rates
        λ<sub>i</sub>. Port scans, brute-force logins and malware downloads arriving at a server can be modelled
        as three independent Poisson streams exactly when they are rare outcomes of many independent
        connections.
      </p>

    </section>


    ${renderHmw16Lab()}


    <!-- 05 / CONCLUSIONS -->

    <section class="panel" id="hmw16-conclusion" aria-labelledby="hmw16-conclusion-title">

      <div class="panel-label">05 / CONCLUSIONS</div>

      <h2 id="hmw16-conclusion-title">Rare Outcomes of Many Trials Are Poisson, and Independent</h2>

      <p>
        With p<sub>i</sub> = λ<sub>i</sub>/n and n → ∞, the multinomial counts of the rare categories converge to
        independent Poisson(λ<sub>i</sub>): the factor n!/((n − s)! n<sup>s</sup>) tends to 1, (1 − Λ/n)<sup>n</sup>
        tends to e<sup>−Λ</sup>, and the generating function (1 + Σλ<sub>i</sub>(z<sub>i</sub> − 1)/n)<sup>n</sup> tends to the
        product of Poisson generating functions. The negative covariance −λ<sub>i</sub>λ<sub>j</sub>/n of the
        multinomial vanishes, and the dependence created by the fixed total disappears into the "no event"
        category.
      </p>

      <p>
        With the default rates (2 port scans, 1 brute-force login and 0.5 malware downloads per minute), the
        exact distance between the joint law and three independent Poisson counts is 0.107 at n = 10, 0.0085 at
        n = 100 and 0.00083 at n = 1,000: n × TV settles at about 0.83, below Le Cam's bound Λ² = 12.25. In
        practice the Poisson model is accurate as soon as each category is rare (λ<sub>i</sub>/n small); how many
        trials there are matters only through that ratio.
      </p>

    </section>
  `;
}
