/*
 * Statistics-Lab
 * Homework 10.1 — Geometric Brownian Motion and Ornstein–Uhlenbeck
 *
 * Public route: #/hmw15
 * (internal name hmw15: the course numbering is shown on the page)
 *
 * Overview 01, from the Poisson process to Brownian motion 02, GBM 03,
 * OU 04, lab 05, comparison and conclusions 06.
 */

import { renderHmw15Lab } from '../homeworks/hmw15/lab-ui.js';
import { renderHmw15Conclusion } from '../homeworks/hmw15/conclusion.js';

export function renderHmw15() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 10.1 · GEOMETRIC BROWNIAN MOTION AND ORNSTEIN–UHLENBECK
      </div>
      <span class="module-status">POISSON NOISE · BROWNIAN LIMIT · GBM · OU</span>
    </section>

    <section class="module-intro">
      <h1>
        One Source of Noise,<br />
        <span>Growth That Compounds, Levels That Return.</span>
      </h1>
      <p>
        The Poisson simulation of Homework 9.1 is turned into a noise that, as the rate grows, becomes a
        Brownian motion. The same noise then drives two classic continuous-time models: geometric
        Brownian motion, where shocks compound and never fade, and the Ornstein–Uhlenbeck process, where a
        restoring force pulls the level back to its mean. Here S is the price of a token and X the response
        time of a server.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw15-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw15-overview-title">Modify the Previous Simulation</h2>
        <p>
          The assignment asks to modify the previous simulation to generate a geometric Brownian
          motion and a mean-reverting Ornstein–Uhlenbeck process, and to compare their trajectories.
        </p>
        <p>
          The previous simulation is the Poisson process of Homework 9.1. Section 02 shows how its
          compensated, rescaled count becomes a Brownian motion; sections 03 and 04 define the two
          processes and solve their equations; the lab of section 05 drives both with the same random
          paths, so that every difference between the trajectories comes from the dynamics, not from the
          luck of the draw.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw15-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw15-objectives-title">What will we investigate?</h2>
        <p>From Poisson arrivals to Brownian motion.</p>
        <p>The GBM equation and its lognormal solution.</p>
        <p>The OU equation and its stationary law.</p>
        <p>Exact updates against Euler–Maruyama.</p>
        <p>What compounding and mean reversion do to a path.</p>
        <p class="panel-note">
          Same increments, two dynamics: one multiplies the shocks, the other absorbs them.
        </p>
      </aside>

    </div>


    <!-- 02 / FROM POISSON TO BROWNIAN MOTION -->

    <section class="panel" aria-labelledby="hmw15-bm-title">

      <div class="panel-label">02 / FROM THE POISSON PROCESS TO BROWNIAN MOTION</div>

      <h2 id="hmw15-bm-title">Compensate, Rescale, Let the Rate Grow</h2>

      <h3>2.1 — Brownian Motion</h3>

      <p>A <strong>standard Brownian motion</strong> (Wiener process) W(t), t ≥ 0, is a process with</p>

      <ul class="hmw9-list">
        <li>W(0) = 0;</li>
        <li><strong>independent increments</strong>: W(t<sub>1</sub>) − W(t<sub>0</sub>), …, W(t<sub>n</sub>) − W(t<sub>n−1</sub>) are independent for t<sub>0</sub> &lt; t<sub>1</sub> &lt; … &lt; t<sub>n</sub>;</li>
        <li><strong>Gaussian stationary increments</strong>: W(t) − W(s) ~ N(0, t − s) for s &lt; t;</li>
        <li><strong>continuous paths</strong>.</li>
      </ul>

      <p class="hmw14-gap">
        Its increments over a step Δt are of size √Δt, much larger than Δt when Δt is small: the paths are
        continuous but nowhere differentiable, and (ΔW)² ≈ Δt. This last fact is why calculus with W
        needs Itô's correction (section 3.2).
      </p>

      <h3>2.2 — The Compensated Poisson Process</h3>

      <p>
        The Poisson process N(t) of Homework 9.1 has independent, stationary increments, but its mean λt
        grows and its jumps have size 1. Subtracting the mean (compensating) and dividing by the standard
        deviation √λ gives
      </p>

      <div class="math-display">M<sub>λ</sub>(t) = (N(t) − λt) / √λ</div>

      <p>
        M<sub>λ</sub> keeps the independent, stationary increments, and E[M<sub>λ</sub>(t)] = 0,
        Var[M<sub>λ</sub>(t)] = λt/λ = t: the first two moments of a Brownian motion. Its path rises by
        1/√λ at every arrival and falls with slope −√λ between arrivals.
      </p>

      <h3>2.3 — The Limit λ → ∞</h3>

      <p>
        For a fixed t, N(t) ~ Poisson(λt) is the sum of λt independent Poisson(1) counts (if λt is a whole
        number), so by the central limit theorem M<sub>λ</sub>(t) = (N(t) − λt)/√λ → N(0, t) in
        distribution. Its characteristic function shows it directly:
      </p>

      <div class="math-display hmw12-math">E[e<sup>iuM<sub>λ</sub>(t)</sup>] = exp(λt (e<sup>iu/√λ</sup> − 1 − iu/√λ)) → exp(−u²t/2)</div>

      <p>
        because e<sup>iu/√λ</sup> − 1 − iu/√λ = −u²/(2λ) + O(λ<sup>−3/2</sup>). Applied to the increments,
        which are independent, the same argument gives the convergence of every finite set of times to
        those of W; with the jumps of size 1/√λ → 0, the whole path converges to a Brownian motion
        (functional central limit theorem, the Poisson analogue of Donsker's theorem for random walks).
        The lab uses this noise on a grid of 500 steps, with λ from 1 to 1000, and the Gaussian increments
        √Δt·Z as the limit.
      </p>

    </section>


    <!-- 03 / GBM -->

    <section class="panel" aria-labelledby="hmw15-gbm-title">

      <div class="panel-label">03 / GEOMETRIC BROWNIAN MOTION</div>

      <h2 id="hmw15-gbm-title">Shocks That Compound</h2>

      <h3>3.1 — The Equation</h3>

      <div class="math-display">dS(t) = μ S(t) dt + σ S(t) dW(t),  S(0) = S<sub>0</sub> &gt; 0</div>

      <p>
        Read in small steps, ΔS/S ≈ μΔt + σΔW: the <em>relative</em> change (the return) has mean μΔt and
        standard deviation σ√Δt, whatever the level. A 1% move is as likely at 10 as at 1,000. This is the
        standard model for prices, here the price of a token: μ is the drift (expected growth rate) and σ
        the volatility.
      </p>

      <h3>3.2 — The Solution, Through Itô's Formula</h3>

      <p>
        Take Y = ln S. Ordinary calculus would give dY = dS/S, but a second-order term survives because
        (dW)² = dt (section 2.1). Itô's formula for a function f(S) is
        df = f′(S) dS + ½ f″(S) (dS)², with (dS)² = σ²S² dt. For f = ln, f′ = 1/S and f″ = −1/S²:
      </p>

      <div class="math-display hmw12-math">d ln S = (μ dt + σ dW) − ½ σ² dt = (μ − σ²/2) dt + σ dW</div>

      <p>The right side has constant coefficients, so it integrates directly:</p>

      <div class="math-display">S(t) = S<sub>0</sub> exp((μ − σ²/2) t + σ W(t))</div>

      <h3>3.3 — Its Law</h3>

      <p>
        ln S(t) ~ N(ln S<sub>0</sub> + (μ − σ²/2)t, σ²t): S(t) is <strong>lognormal</strong>. Using
        E[e<sup>σW(t)</sup>] = e<sup>σ²t/2</sup> (the moment generating function of N(0, t)):
      </p>

      <div class="math-display hmw12-math">E[S(t)] = S<sub>0</sub> e<sup>μt</sup>,  Var[S(t)] = S<sub>0</sub>² e<sup>2μt</sup> (e<sup>σ²t</sup> − 1),  median = S<sub>0</sub> e<sup>(μ − σ²/2)t</sup></div>

      <ul class="hmw9-list">
        <li><strong>Always positive</strong>: S is an exponential.</li>
        <li><strong>Mean above median</strong>: the law is skewed to the right; a few paths grow enormously and pull the mean up.</li>
        <li><strong>Typical path against average path</strong>: (1/t) ln S(t) → μ − σ²/2 almost surely, so if μ &lt; σ²/2 almost every path tends to 0 while the mean grows like e<sup>μt</sup>.</li>
        <li><strong>Spread without limit</strong>: the 5–95% band of ln S widens like ±1.645 σ√t.</li>
        <li><strong>Probability of a loss</strong> at T: P(S(T) &lt; S<sub>0</sub>) = Φ(−(μ − σ²/2)√T / σ).</li>
      </ul>

      <h3 class="hmw14-gap">3.4 — Simulation</h3>

      <p>
        The exact update applies the closed form to the simulated noise path:
        S(t<sub>k</sub>) = S<sub>0</sub> exp((μ − σ²/2)t<sub>k</sub> + σW(t<sub>k</sub>)). Euler–Maruyama
        follows the equation step by step, S<sub>k+1</sub> = S<sub>k</sub>(1 + μΔt + σΔW<sub>k</sub>); its
        error at a fixed time shrinks like √Δt, and it can even cross zero if a step σΔW is below −1.
      </p>

    </section>


    <!-- 04 / OU -->

    <section class="panel" aria-labelledby="hmw15-ou-title">

      <div class="panel-label">04 / THE ORNSTEIN–UHLENBECK PROCESS</div>

      <h2 id="hmw15-ou-title">Levels That Return</h2>

      <h3>4.1 — The Equation</h3>

      <div class="math-display">dX(t) = θ (m − X(t)) dt + σ dW(t),  X(0) = X<sub>0</sub></div>

      <p>
        The drift θ(m − X) pushes X down when it is above the long-run level m and up when it is below,
        with strength θ &gt; 0 (the speed of reversion); the noise is additive, of fixed size σ. Here X is
        the response time of a server, back towards its normal level m = 200 ms after a spike to 400 ms.
        The same equation models interest rates, temperatures, and the velocity of a particle with
        friction, its original physical meaning (Uhlenbeck and Ornstein, 1930).
      </p>

      <h3>4.2 — The Solution, Through an Integrating Factor</h3>

      <p>
        Multiply by e<sup>θt</sup>. Since e<sup>θt</sup> is deterministic, the product rule needs no Itô
        correction: d(e<sup>θt</sup>X) = e<sup>θt</sup>(dX + θX dt) = θm e<sup>θt</sup> dt + σe<sup>θt</sup> dW.
        Integrating from 0 to t and dividing by e<sup>θt</sup>:
      </p>

      <div class="math-display hmw12-math">X(t) = m + (X<sub>0</sub> − m) e<sup>−θt</sup> + σ ∫<sub>0</sub><sup>t</sup> e<sup>−θ(t−s)</sup> dW(s)</div>

      <h3>4.3 — Its Law</h3>

      <p>
        The integral of a deterministic function against W is Gaussian with mean 0, and by the Itô
        isometry its variance is ∫<sub>0</sub><sup>t</sup> e<sup>−2θ(t−s)</sup> ds = (1 − e<sup>−2θt</sup>)/(2θ). So X(t) is normal, with
      </p>

      <div class="math-display hmw12-math">E[X(t)] = m + (X<sub>0</sub> − m) e<sup>−θt</sup>,  Var[X(t)] = σ²/(2θ) · (1 − e<sup>−2θt</sup>)</div>

      <ul class="hmw9-list">
        <li><strong>Mean reversion</strong>: the distance from m halves every ln 2/θ units of time (the half-life).</li>
        <li><strong>Stationary law</strong>: as t → ∞, X(t) → N(m, σ²/(2θ)) in law, whatever X<sub>0</sub>; started from this law, the process stays in it.</li>
        <li><strong>Exponential memory</strong>: in the stationary regime Corr(X(t), X(t + τ)) = e<sup>−θτ</sup>.</li>
        <li><strong>Not positive</strong>: X is Gaussian, so it can go below 0. For a response time this is a flaw of the model, negligible when m is many standard deviations above 0 (here m = 200 ms against σ/√(2θ) = 40 ms).</li>
      </ul>

      <h3 class="hmw14-gap">4.4 — Simulation</h3>

      <p>
        Over a step Δt the solution gives X(t + Δt) = m + (X(t) − m)e<sup>−θΔt</sup> + ε, with ε normal of
        variance σ²(1 − e<sup>−2θΔt</sup>)/(2θ), independent of the past: an AR(1) sequence. The exact update
        uses ε = σ c ΔW with c = √((1 − e<sup>−2θΔt</sup>)/(2θΔt)), so that the same noise ΔW drives it.
        Euler–Maruyama uses X + θ(m − X)Δt + σΔW, that is 1 − θΔt instead of e<sup>−θΔt</sup>; it is close when
        θΔt is small and unstable when θΔt &gt; 2.
      </p>

    </section>


    ${renderHmw15Lab()}

    ${renderHmw15Conclusion()}
  `;
}
