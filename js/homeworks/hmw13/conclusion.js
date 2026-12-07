/*
 * Statistics-Lab — Homework 9.1 (internal folder: hmw13)
 * Section 07 — Conclusions (static text; the numbers are those of the
 * default settings: slots with p = 0.001, λ = 2, T = 60, m = 1000,
 * seed 2026)
 */

export function renderHmw13Conclusion() {
  return `
    <section class="panel" id="hmw13-conclusion" aria-labelledby="hmw13-conclusion-title">

      <div class="panel-label">07 / CONCLUSIONS</div>

      <h2 id="hmw13-conclusion-title">Independent Increments Explain Everything</h2>

      <h3>7.1 — What Was Proved</h3>

      <p>
        From independent, stationary increments with rare, single events, three laws follow. The
        counts are Poisson: N(t) ~ Poisson(λt), from a differential equation or as the limit of a
        binomial count of tiny slots. The gaps are independent Exp(λ), because the joint density of the
        arrival times, λ<sup>n</sup> exp(−λs<sub>n</sub>), factorizes in the gaps. The n-th arrival
        time is Gamma(n, λ), because {S<sub>n</sub> ≤ t} = {N(t) ≥ n}, or by convolving n exponential
        densities. Absence of memory and the uniformity of the arrival times given their number are
        two faces of the same independence.
      </p>

      <h3>7.2 — What the Simulation Showed</h3>

      <p>
        With the default settings (slots with p = 0.001, λ = 2 attempts per minute, 1,000 one-hour
        windows, seed 2026), no exponential was put into the simulation, and yet the 50,000 gaps have
        mean 0.498 min and variance 0.251 against 1/λ = 0.5 and 1/λ² = 0.25, and a KS distance of
        0.0046 from 1 − e<sup>−2t</sup> (p = 0.23). Among gaps longer than 30 s, 36.6% exceed one
        minute, against e<sup>−1</sup> = 36.8%, and consecutive gaps are uncorrelated (−0.001). The
        counts in an hour have mean 120.3 and variance 126.1, against 120 for both. The arrival times
        S<sub>n</sub> agree with Gamma(n, λ) for each n shown; with seven tests at the 5% level, an
        occasional rejection by chance is expected (n = 50 here, p = 0.02), and changing the seed
        moves it.
      </p>

      <p>
        Wide slots (p = 0.1) show the limit at work: the gaps are then geometric multiples of Δ, with
        variance (1 − p)/λ² = 0.225, and the KS test rejects the exponential law decisively (D = 0.093).
        As Δ → 0 the geometric law becomes exponential, exactly as (1 − λΔ)<sup>t/Δ</sup> → e<sup>−λt</sup>.
      </p>

      <h3>7.3 — In Security Monitoring</h3>

      <ul class="hmw9-list">
        <li><strong>Baselines.</strong> If attempts are Poisson with rate λ, a window of length t holds λt ± 2√(λt) attempts most of the time; counts far above that band are evidence of a change in rate, such as a brute-force campaign.</li>
        <li><strong>Lockout policies.</strong> The time to the n-th failed attempt is Gamma(n, λ): P(n attempts within w minutes) = P(N(w) ≥ n) quantifies how often legitimate noise alone would trigger a lockout.</li>
        <li><strong>When the model fails.</strong> Bots retry at fixed intervals (gaps far from exponential), attacks come in bursts (rate not constant), and one source sends many attempts (increments not independent). Comparing the empirical gaps with Exp(λ), as in section 05, is a first test of the model.</li>
      </ul>

    </section>
  `;
}
