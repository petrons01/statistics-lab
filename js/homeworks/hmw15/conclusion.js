/*
 * Statistics-Lab — Homework 10.1 (internal folder: hmw15)
 * Section 06 — Comparison and conclusions (static text; the numbers are
 * those of the default settings: Poisson noise with λ = 100, exact
 * update, 400 paths, seed 2026)
 */

export function renderHmw15Conclusion() {
  return `
    <section class="panel" id="hmw15-conclusion" aria-labelledby="hmw15-conclusion-title">

      <div class="panel-label">06 / COMPARISON AND CONCLUSIONS</div>

      <h2 id="hmw15-conclusion-title">Compounding Against Mean Reversion</h2>

      <h3>6.1 — The Two Processes Side by Side</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw14-compare">
          <caption>Geometric Brownian motion and Ornstein–Uhlenbeck, driven by the same Brownian motion.</caption>
          <thead>
            <tr><th scope="col">Property</th><th scope="col">GBM: dS = μS dt + σS dW</th><th scope="col">OU: dX = θ(m − X) dt + σ dW</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Noise</th><td>Multiplicative: shocks proportional to the level</td><td>Additive: shocks of the same size at every level</td></tr>
            <tr><th scope="row">Drift</th><td>μS, pushes away from 0</td><td>θ(m − X), pulls towards m</td></tr>
            <tr><th scope="row">Law at time t</th><td>Lognormal, skewed, always positive</td><td>Normal, symmetric, can be negative</td></tr>
            <tr><th scope="row">Mean</th><td>S₀e<sup>μt</sup>, above the median S₀e<sup>(μ−σ²/2)t</sup></td><td>m + (X₀ − m)e<sup>−θt</sup>, equal to the median</td></tr>
            <tr><th scope="row">Variance</th><td>Grows exponentially, without limit</td><td>Grows to the limit σ²/(2θ)</td></tr>
            <tr><th scope="row">Stationary?</th><td>No</td><td>Yes: N(m, σ²/(2θ))</td></tr>
            <tr><th scope="row">Memory of a shock</th><td>Permanent: it stays in the level for ever</td><td>Fades like e<sup>−θτ</sup>, half-life ln 2/θ</td></tr>
            <tr><th scope="row">Typical uses</th><td>Prices, growth of a quantity that compounds</td><td>Levels with a normal value: latencies, rates, temperatures</td></tr>
          </tbody>
        </table>
      </div>

      <h3 class="hmw14-gap">6.2 — What the Simulation Showed</h3>

      <p class="hmw14-gap">
        With the default settings (Poisson noise with λ = 100, exact update, 400 paths, seed 2026), the
        noise at T = 10 has variance 11.1 (theory 10) and is close to N(0, 10) (KS distance 0.03). The token
        price ends with mean 177 and median 102, against 165 and 105 in theory: the mean is pulled up by
        a few large paths, and half of the paths (48.8%, theory 47.9%) end below the starting price even
        though the expected return is positive. The response time is back at 198.5 ms with standard
        deviation 39.4 ms, against 201.3 and 40.0, and its correlation over one unit of time is 0.615,
        against e<sup>−0.5</sup> = 0.607.
      </p>

      <p>
        With λ = 1 the noise is still visibly a Poisson process: jumps of size 1, a KS distance of 0.13
        from the normal law at T, and the same jumps in the price and the response time. As λ grows the
        jumps shrink like 1/√λ and the trajectories become those of the continuous processes. Euler–Maruyama
        differs from the exact update at T by about 2% for the price (12.9% with λ = 1, where the steps of
        the noise are large) and by 0.1 ms for the response time.
      </p>

      <h3>6.3 — In Monitoring and Security</h3>

      <ul class="hmw9-list">
        <li><strong>Mean-reverting metrics</strong> such as latency, error rates or CPU load have a normal band, m ± 1.645σ/√(2θ) for 90% of the time: a value that stays outside it for longer than a few half-lives is an anomaly, not noise.</li>
        <li><strong>Compounding quantities</strong> such as the value of an asset have no normal band: their spread grows without limit, and a fixed threshold on the level is meaningless. Their returns, not their levels, are the stationary quantity to monitor.</li>
        <li><strong>The noise matters</strong>: models driven by Brownian motion assume many small independent shocks. Rare large events (the Poisson noise with small λ) produce jumps that a Brownian model cannot reproduce.</li>
      </ul>

    </section>
  `;
}
