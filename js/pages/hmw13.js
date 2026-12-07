/*
 * Statistics-Lab
 * Homework 9.1 — The Poisson Process
 *
 * Public route: #/hmw13
 * (internal name hmw13: the course numbering is shown on the page)
 *
 * Overview 01, definitions 02, theorems and proofs 03, lab: paths and
 * counts 04, interarrival times 05, arrival times 06, conclusions 07.
 */

import { renderHmw13Lab } from '../homeworks/hmw13/lab-ui.js';
import { renderHmw13Conclusion } from '../homeworks/hmw13/conclusion.js';

export function renderHmw13() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 9.1 · THE POISSON PROCESS
      </div>
      <span class="module-status">COUNTS · INTERARRIVAL TIMES · ARRIVAL TIMES</span>
    </section>

    <section class="module-intro">
      <h1>
        Random Arrivals,<br />
        <span>Exponential Gaps, Gamma Times.</span>
      </h1>
      <p>
        The Poisson process is the standard model for events that happen one at a time, at random,
        at a constant average rate: requests to a server, failed logins, alerts, packets. This page
        defines it, proves the laws of its interarrival and arrival times, and checks them on
        simulated attempts against an authentication server, simulated from the definition so that
        the results are not built in.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw13-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw13-overview-title">Simulate, Compare, Prove</h2>
        <p>
          The assignment asks to simulate a Poisson process with rate λ, to determine the empirical
          distributions of the arrival times and of the interarrival times, to compare them with the
          corresponding theoretical distributions, and to prove the theoretical results.
        </p>
        <p>
          The running example is a stream of failed login attempts against an authentication server,
          λ per minute on average. The theory (section 03) proves that the gaps between attempts are
          independent Exp(λ) and that the n-th attempt arrives at a Gamma(n, λ) time; the lab
          (sections 04–06) measures both on thousands of simulated observation windows.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw13-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw13-objectives-title">What will we investigate?</h2>
        <p>Three equivalent definitions of the process.</p>
        <p>Why the counts are Poisson(λt).</p>
        <p>Why the gaps are i.i.d. Exp(λ), without memory.</p>
        <p>Why the n-th arrival time is Gamma(n, λ).</p>
        <p>How to compare an empirical and a theoretical law.</p>
        <p class="panel-note">
          The simulation tosses a coin in tiny time slots: the exponential law is never put in, it
          comes out.
        </p>
      </aside>

    </div>


    <!-- 02 / DEFINITIONS -->

    <section class="panel" aria-labelledby="hmw13-def-title">

      <div class="panel-label">02 / DEFINITIONS</div>

      <h2 id="hmw13-def-title">Counting Events in Continuous Time</h2>

      <h3>2.1 — Three Ways to Describe the Same Process</h3>

      <p>
        A <strong>counting process</strong> N(t), t ≥ 0, gives the number of events in [0, t]: N(0) = 0,
        its values are whole numbers, and it never decreases. Its <strong>arrival times</strong> are
        S<sub>n</sub> = the time of the n-th event (S<sub>0</sub> = 0), and its <strong>interarrival
        times</strong> are the gaps T<sub>k</sub> = S<sub>k</sub> − S<sub>k−1</sub>. So
        S<sub>n</sub> = T<sub>1</sub> + … + T<sub>n</sub>, and N(t) ≥ n exactly when S<sub>n</sub> ≤ t.
      </p>

      <p>N(t) is a <strong>Poisson process with rate λ &gt; 0</strong> if one of these equivalent conditions holds:</p>

      <ul class="hmw9-list">
        <li>
          <strong>(A) Counts.</strong> Its increments are <em>independent</em> (the counts in disjoint
          intervals are independent random variables) and, for every s, t ≥ 0,
          N(s + t) − N(s) ~ Poisson(λt): P(k events in an interval of length t) = e<sup>−λt</sup>(λt)<sup>k</sup>/k!.
        </li>
        <li>
          <strong>(B) Infinitesimal.</strong> Its increments are independent and <em>stationary</em>
          (the law of N(s + h) − N(s) does not depend on s), and in a short interval of length h
          P(one event) = λh + o(h) and P(two or more) = o(h).
        </li>
        <li>
          <strong>(C) Gaps.</strong> T<sub>1</sub>, T<sub>2</sub>, … are independent with the same
          Exp(λ) law, and N(t) = max{n : S<sub>n</sub> ≤ t}.
        </li>
      </ul>

      <p class="hmw14-gap">
        Here o(h) is any quantity that vanishes faster than h: o(h)/h → 0. (B) is the closest to
        intuition: events are rare in a short interval, never simultaneous, and the past does not
        influence the future. (A) ⇒ (B) by expanding e<sup>−λh</sup>; section 03 proves (B) ⇒ (A)
        and (A) ⇒ (C); the converse (C) ⇒ (A) follows from the convolution of 3.5 and the absence of memory of 3.4. For failed logins, λ is the average number of
        attempts per minute, and the assumptions mean: attempts from many independent sources, at a
        constant average rate, one at a time.
      </p>

      <h3>2.2 — The Mean Rate</h3>

      <p>
        E[N(t)] = Var[N(t)] = λt. The rate λ is events per unit of time; 1/λ will turn out to be the
        mean gap between events. With λ = 2 attempts per minute, a one-hour window holds 120 attempts
        on average, and the attempts are 30 seconds apart on average.
      </p>

    </section>


    <!-- 03 / THEORY -->

    <section class="panel" aria-labelledby="hmw13-theory-title">

      <div class="panel-label">03 / THE THEORETICAL RESULTS, WITH PROOFS</div>

      <h2 id="hmw13-theory-title">From Coins in Time Slots to Exponentials and Gammas</h2>

      <h3>3.1 — The Counts Are Poisson(λt)</h3>

      <p>
        Start from (B) and let P<sub>k</sub>(t) = P(N(t) = k). For N(t + h) = 0 there must be no event
        in [0, t] and none in (t, t + h], which are independent by assumption:
        P<sub>0</sub>(t + h) = P<sub>0</sub>(t)(1 − λh + o(h)). Subtracting P<sub>0</sub>(t), dividing
        by h and letting h → 0:
      </p>

      <div class="math-display hmw12-math">P<sub>0</sub>′(t) = −λ P<sub>0</sub>(t),  P<sub>0</sub>(0) = 1  ⇒  P<sub>0</sub>(t) = e<sup>−λt</sup></div>

      <p>
        For k ≥ 1, N(t + h) = k happens with k events by t and none after, or k − 1 by t and one after
        (two or more in (t, t + h] has probability o(h)):
        P<sub>k</sub>(t + h) = P<sub>k</sub>(t)(1 − λh) + P<sub>k−1</sub>(t) λh + o(h), so
      </p>

      <div class="math-display hmw12-math">P<sub>k</sub>′(t) = −λ P<sub>k</sub>(t) + λ P<sub>k−1</sub>(t),  P<sub>k</sub>(0) = 0</div>

      <p>
        Multiplying by e<sup>λt</sup> gives d/dt [e<sup>λt</sup> P<sub>k</sub>(t)] = λ e<sup>λt</sup> P<sub>k−1</sub>(t).
        If P<sub>k−1</sub>(t) = e<sup>−λt</sup>(λt)<sup>k−1</sup>/(k − 1)!, the right side is
        λ(λt)<sup>k−1</sup>/(k − 1)!, whose integral from 0 is (λt)<sup>k</sup>/k!. By induction on k:
      </p>

      <div class="math-display">P(N(t) = k) = e<sup>−λt</sup> (λt)<sup>k</sup> / k!</div>

      <p>
        Stationarity gives the same law for N(s + t) − N(s): that is (A). The same result comes from
        the <strong>binomial limit</strong>, which is how the simulation works: cut [0, t] into m slots
        of width Δ = t/m, each with an event with probability p = λΔ, independently. Then
        N(t) ~ Binomial(m, λt/m), and P(N(t) = k) = C(m, k) (λt/m)<sup>k</sup>(1 − λt/m)<sup>m−k</sup>
        → e<sup>−λt</sup>(λt)<sup>k</sup>/k! as m → ∞, because m(m − 1)…(m − k + 1)/m<sup>k</sup> → 1 and
        (1 − λt/m)<sup>m</sup> → e<sup>−λt</sup>.
      </p>

      <h3>3.2 — The First Gap Is Exp(λ)</h3>

      <p>The first event comes after t exactly when there is no event in [0, t]:</p>

      <div class="math-display">P(T<sub>1</sub> &gt; t) = P(N(t) = 0) = e<sup>−λt</sup></div>

      <p>
        so F(t) = 1 − e<sup>−λt</sup> and f(t) = λe<sup>−λt</sup> for t ≥ 0: T<sub>1</sub> ~ Exp(λ),
        with E[T<sub>1</sub>] = 1/λ and Var[T<sub>1</sub>] = 1/λ².
      </p>

      <h3>3.3 — All the Gaps Are Independent Exp(λ)</h3>

      <p>
        Take 0 &lt; s<sub>1</sub> &lt; … &lt; s<sub>n</sub> and small h<sub>1</sub>, …, h<sub>n</sub>,
        with the intervals I<sub>i</sub> = (s<sub>i</sub>, s<sub>i</sub> + h<sub>i</sub>] disjoint. The
        event "S<sub>i</sub> ∈ I<sub>i</sub> for every i" happens, up to o(h) terms, when there is
        exactly one event in each I<sub>i</sub> and none in the rest of [0, s<sub>n</sub> + h<sub>n</sub>].
        The rest has total length s<sub>n</sub> − (h<sub>1</sub> + … + h<sub>n−1</sub>), and by independent
        increments the probabilities multiply:
      </p>

      <div class="math-display hmw12-math">P(S<sub>i</sub> ∈ I<sub>i</sub>, i = 1…n)<br />= exp(−λ(s<sub>n</sub> − h<sub>1</sub> − … − h<sub>n−1</sub>)) · ∏<sub>i</sub> λh<sub>i</sub> exp(−λh<sub>i</sub>) + o(h<sub>1</sub>⋯h<sub>n</sub>)</div>

      <p>Dividing by h<sub>1</sub>⋯h<sub>n</sub> and letting the h<sub>i</sub> → 0 gives the joint density of the arrival times:</p>

      <div class="math-display hmw12-math">f(s<sub>1</sub>, …, s<sub>n</sub>) = λ<sup>n</sup> exp(−λs<sub>n</sub>),  0 &lt; s<sub>1</sub> &lt; … &lt; s<sub>n</sub></div>

      <p>
        Now change variables to the gaps: t<sub>1</sub> = s<sub>1</sub>, t<sub>k</sub> = s<sub>k</sub> − s<sub>k−1</sub>.
        The map is linear and triangular with ones on the diagonal, so its Jacobian is 1, and
        s<sub>n</sub> = t<sub>1</sub> + … + t<sub>n</sub>. The region becomes t<sub>k</sub> &gt; 0 for all k, and
      </p>

      <div class="math-display hmw12-math">f(t<sub>1</sub>, …, t<sub>n</sub>) = λ<sup>n</sup> exp(−λ(t<sub>1</sub> + … + t<sub>n</sub>)) = ∏<sub>k</sub> λ exp(−λt<sub>k</sub>)</div>

      <p>
        The joint density is the product of n Exp(λ) densities: T<sub>1</sub>, …, T<sub>n</sub> are
        <strong>independent and identically Exp(λ)</strong>, for every n. This proves (A) ⇒ (C). ∎
      </p>

      <h3>3.4 — No Memory</h3>

      <p>For T ~ Exp(λ) and s, t ≥ 0:</p>

      <div class="math-display hmw12-math">P(T &gt; s + t | T &gt; s) = e<sup>−λ(s+t)</sup> / e<sup>−λs</sup> = e<sup>−λt</sup> = P(T &gt; t)</div>

      <p>
        Having waited s minutes since the last attempt says nothing about how much longer the wait
        will be. The exponential is the only continuous law with this property: G(t) = P(T &gt; t) must
        satisfy G(s + t) = G(s)G(t), and the only monotone solutions are G(t) = e<sup>−λt</sup>. It is the
        gap-level form of independent increments.
      </p>

      <h3>3.5 — The n-th Arrival Time Is Gamma(n, λ)</h3>

      <p>
        <strong>First proof, through the counts.</strong> The n-th event has arrived by t exactly when
        at least n events happened in [0, t]: {S<sub>n</sub> ≤ t} = {N(t) ≥ n}. Hence
      </p>

      <div class="math-display hmw12-math">F<sub>S<sub>n</sub></sub>(t) = P(N(t) ≥ n) = 1 − Σ<sub>k=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>k</sup> / k!</div>

      <p>Differentiating term by term, the sum telescopes:</p>

      <div class="math-display hmw12-math">f<sub>S<sub>n</sub></sub>(t) = Σ<sub>k=0</sub><sup>n−1</sup> [λe<sup>−λt</sup>(λt)<sup>k</sup>/k! − λe<sup>−λt</sup>(λt)<sup>k−1</sup>/(k − 1)!]<br />= λe<sup>−λt</sup> (λt)<sup>n−1</sup> / (n − 1)!</div>

      <p>
        (the second term is absent for k = 0). This is the <strong>Gamma(n, λ)</strong> density, called
        Erlang for an integer n. ∎
      </p>

      <p>
        <strong>Second proof, by convolution.</strong> S<sub>n+1</sub> = S<sub>n</sub> + T<sub>n+1</sub>
        with T<sub>n+1</sub> independent of S<sub>n</sub> (3.3), so its density is the convolution. If
        S<sub>n</sub> has the Gamma(n, λ) density (true for n = 1, by 3.2):
      </p>

      <div class="math-display hmw12-math">f<sub>S<sub>n+1</sub></sub>(t) = ∫<sub>0</sub><sup>t</sup> λe<sup>−λs</sup>(λs)<sup>n−1</sup>/(n − 1)! · λe<sup>−λ(t−s)</sup> ds<br />= λe<sup>−λt</sup> (λt)<sup>n</sup> / n!</div>

      <p>
        because e<sup>−λs</sup>e<sup>−λ(t−s)</sup> = e<sup>−λt</sup> does not depend on s and
        ∫<sub>0</sub><sup>t</sup> s<sup>n−1</sup> ds = t<sup>n</sup>/n. By induction the claim holds for
        every n. ∎ As a sum of n independent gaps, E[S<sub>n</sub>] = n/λ and Var[S<sub>n</sub>] = n/λ²,
        and by the central limit theorem S<sub>n</sub> is approximately N(n/λ, n/λ²) for large n.
      </p>

      <h3>3.6 — Given the Count, the Times Are Uniform</h3>

      <p>
        Given N(T) = n, the joint density of S<sub>1</sub>, …, S<sub>n</sub> is λ<sup>n</sup>e<sup>−λT</sup>
        (n arrivals at the s<sub>i</sub>, none in the rest of [0, T]) divided by
        P(N(T) = n) = e<sup>−λT</sup>(λT)<sup>n</sup>/n!:
      </p>

      <div class="math-display hmw12-math">f(s<sub>1</sub>, …, s<sub>n</sub> | N(T) = n) = n! / T<sup>n</sup>,  0 &lt; s<sub>1</sub> &lt; … &lt; s<sub>n</sub> &lt; T</div>

      <p>
        a constant: the law of n independent uniform points on [0, T], sorted. Events of a Poisson
        process are "scattered completely at random". This gives the second simulation method.
      </p>

      <h3>3.7 — How the Simulation Avoids a Circular Argument</h3>

      <ul class="hmw9-list">
        <li>
          <strong>From the definition (default).</strong> Time is cut into slots of width Δ, each with
          an attempt with probability p = λΔ, independently: this is definition (B), up to o(h). The
          number of empty slots before the next attempt is geometric, P(K = k) = (1 − p)<sup>k</sup>p,
          so a gap is Δ(K + 1) and P(gap &gt; t) ≈ (1 − λΔ)<sup>t/Δ</sup> → e<sup>−λt</sup> as Δ → 0. The
          program draws K directly instead of tossing every empty slot, which gives exactly the same
          distribution, faster. Choosing a large p (0.1) shows the discrete law before the limit.
        </li>
        <li>
          <strong>Poisson counts + uniform times.</strong> Uses (A) and 3.6: in blocks of length
          L = 30/λ, draw N ~ Poisson(30) by inverting its CDF, then N uniform times in the block.
        </li>
        <li>
          <strong>Sums of exponential gaps.</strong> Uses (C) directly. Checking that its gaps are
          exponential is circular; it is there for comparison.
        </li>
      </ul>

      <h3>3.8 — Comparing an Empirical and a Theoretical Law</h3>

      <p>
        The <strong>empirical CDF</strong> of a sample x<sub>1</sub>, …, x<sub>n</sub> is
        F̂<sub>n</sub>(t) = (number of x<sub>i</sub> ≤ t)/n, a staircase that rises by 1/n at each value.
        By the Glivenko–Cantelli theorem, sup<sub>t</sub> |F̂<sub>n</sub>(t) − F(t)| → 0 almost surely
        when the sample comes from F. The <strong>Kolmogorov–Smirnov distance</strong>
        D = sup<sub>t</sub> |F̂<sub>n</sub>(t) − F(t)| measures the agreement; if the sample does come from
        F, √n·D has a known limit law (Kolmogorov's), which gives a p-value. Around 1.36/√n is the
        critical value at 5%. The histogram is compared with the density in the same way, by eye.
      </p>

    </section>


    ${renderHmw13Lab()}

    ${renderHmw13Conclusion()}
  `;
}
