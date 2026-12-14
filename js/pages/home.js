export function renderHome() {
  return `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> PERSONAL WORKSPACE</div>
        <h1 id="hero-heading">Learn and Explore.<br /><span>Statistics and cryptography concepts.</span></h1>
        <p>Digital lab: collection of all statistics homework assignments done by Francesco Petrone.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#/hmw1">Explore Homework 1.1 <span aria-hidden="true">↗</span></a>
          <a class="button button-ghost" href="#homeworks">See all homeworks <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbital orbit-outer"></div><div class="orbital orbit-inner"></div>
        <div class="orbital-center">Q = kG</div>
        <span class="orbit-point point-a"></span><span class="orbit-point point-b"></span><span class="orbit-point point-c"></span>
        <span class="orbit-coordinate coord-a">(1, 5)</span><span class="orbit-coordinate coord-b">(5, 8)</span>
      </div>
    </section>

    <section class="section" id="homeworks" aria-labelledby="hw-title">
      <!-- Main collection heading -->
      <div class="section-heading">
        <div>
          <div class="eyebrow small">YOUR LABORATORIES</div>
          <h2 id="hw-title">Homework collection</h2>
        </div>

        <span class="section-counter">10 UNITS · 17 EXERCISES</span>
      </div>

      <!-- HOMEWORK 1 -->
      <section class="homework-unit" aria-labelledby="homework-1-title">

        
        <div class="section-heading">
          <h3 id="homework-1-title">Homework 1</h3>

          <span class="section-counter">2/2 COMPLETED</span>
        </div>

        <!-- Homework 1.1 and Homework 1.2 -->
        <div class="homework-grid">

          <!-- HOMEWORK 1.1 -->
          <a class="homework-card" href="#/hmw1">

            <div class="card-top">
              <span class="card-code">HMW / 1.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration ecc-illustration"
                aria-hidden="true">
              <span>G</span>
              <span>2G</span>
              <span>3G</span>
              <span>Q</span>
            </div>

            <h3>Elliptic Curve<br />Cryptography</h3>

            <p>
              From secret number to public key: modular arithmetic,
              points on the curve, and statistical analysis.
            </p>

            <div class="card-bottom">
              <span class="tag">SECP256K1 · TOY CURVE</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- HOMEWORK 1.2 -->
          <a class="homework-card" href="#/hmw2">

            <div class="card-top">
              <span class="card-code">HMW / 1.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>SEED</span>
              <i>→</i>
              <span>KEY</span>
              <i>→</i>
              <span>0x…</span>
            </div>

            <h3>Ethereum Wallet<br />Pipeline</h3>

            <p>
              From mnemonic phrases to Ethereum addresses:
              BIP-39, BIP-32, BIP-44, Keccak-256 and EIP-55.
            </p>

            <div class="card-bottom">
              <span class="tag">BIP · ETHEREUM</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>
          </a>
        </div>
      </section>

      <!-- ==========================================
          HOMEWORK 2
          ========================================== -->

      <section class="homework-unit" aria-labelledby="homework-2-title">

        <div class="section-heading">

          <h3 id="homework-2-title">
            Homework 2
          </h3>

          <span class="section-counter">
            1/1 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 2: Encryption & Cryptanalysis -->
          <a class="homework-card" href="#/hmw3">

            <div class="card-top">

              <span class="card-code">
                HMW / 02
              </span>

              <span class="card-arrow" aria-hidden="true">
                ↗
              </span>

            </div>


            <!-- Cryptography illustration -->
            <div class="card-illustration wallet-illustration"
                aria-hidden="true">

              <span>ECC</span>
              <i>→</i>
              <span>CAESAR</span>
              <i>→</i>
              <span>ATTACK</span>

            </div>


            <h3>
              Encryption, Decryption<br />
              &amp; Cryptanalysis
            </h3>

            <p>
              Compare Caesar and elliptic-curve-based encryption,
              explore statistical cryptanalysis, and recover weak
              cryptographic keys through experimental attacks.
            </p>


            <div class="card-bottom">

              <span class="tag">
                ECC · CAESAR · CRYPTANALYSIS
              </span>
              
              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>

            </div>

          </a>

        </div>

      </section>

      <!-- ==========================================
          HOMEWORK 3 (internal route /hmw4)
          ========================================== -->

      <section class="homework-unit" aria-labelledby="homework-3-title">

        <div class="section-heading">

          <h3 id="homework-3-title">
            Homework 3
          </h3>

          <span class="section-counter">
            1/1 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 3: Stochastic Processes, LLN & CLT -->
          <a class="homework-card" href="#/hmw4">

            <div class="card-top">

              <span class="card-code">
                HMW / 03
              </span>

              <span class="card-arrow" aria-hidden="true">
                ↗
              </span>

            </div>


            <!-- From increments to the normal law -->
            <div class="card-illustration wallet-illustration"
                aria-hidden="true">

              <span>X<sub>i</sub></span>
              <i>→</i>
              <span>S<sub>n</sub></span>
              <i>→</i>
              <span>N(0,1)</span>

            </div>


            <h3>
              Stochastic Processes,<br />
              LLN &amp; CLT
            </h3>

            <p>
              Simulate n systems and m attackers as random walks,
              compare Bernoulli and Rademacher scores, and watch
              the Law of Large Numbers and the Central Limit
              Theorem emerge.
            </p>


            <div class="card-bottom">

              <span class="tag">
                RANDOM WALKS · LLN · CLT
              </span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>

            </div>

          </a>

        </div>

      </section>

      <!-- ==========================================
          HOMEWORK 4 (internal routes /hmw5 and /hmw6)
          ========================================== -->

      <section class="homework-unit" aria-labelledby="homework-4-title">

        <div class="section-heading">

          <h3 id="homework-4-title">
            Homework 4
          </h3>

          <span class="section-counter">
            2/2 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 4.1: Welford's recurrence formulas -->
          <a class="homework-card" href="#/hmw5">

            <div class="card-top">
              <span class="card-code">HMW / 4.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>M<sub>k−1</sub></span>
              <i>→</i>
              <span>M<sub>k</sub></span>
              <i>→</i>
              <span>SS<sub>k</sub></span>
            </div>

            <h3>Welford's Recurrence<br />Formulas</h3>

            <p>
              Derive and implement the one-pass recurrences for the
              mean, the sum of squares and the variance, and see why
              they are numerically stable.
            </p>

            <div class="card-bottom">
              <span class="tag">KNUTH · WELFORD · STABILITY</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 4.2: Sampling mean and variance -->
          <a class="homework-card" href="#/hmw6">

            <div class="card-top">
              <span class="card-code">HMW / 4.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>SCORES</span>
              <i>→</i>
              <span>x̄, s²</span>
              <i>→</i>
              <span>μ, σ²</span>
            </div>

            <h3>Sampling Mean<br />and Variance</h3>

            <p>
              Give every attempt a score from 0 to 10 and compare the
              hackers' sampling means and variances with μ and σ²
              as the number of systems grows.
            </p>

            <div class="card-bottom">
              <span class="tag">ESTIMATORS · INFERENCE</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-5-title">

        <div class="section-heading">

          <h3 id="homework-5-title">
            Homework 5
          </h3>

          <span class="section-counter">
            2/2 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 5.1: Riemann and Lebesgue integration -->
          <a class="homework-card" href="#/hmw7">

            <div class="card-top">
              <span class="card-code">HMW / 5.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>DOMAIN</span>
              <i>↔</i>
              <span>RANGE</span>
              <i>→</i>
              <span>∫ f</span>
            </div>

            <h3>Riemann and Lebesgue<br />Integration</h3>

            <p>
              Integrate by slicing the domain or the range, compare
              accuracy, convergence and cost, and meet the functions
              only Lebesgue can integrate.
            </p>

            <div class="card-bottom">
              <span class="tag">MEASURE · CONVERGENCE</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 5.2: Numerical computation of the normal CDF -->
          <a class="homework-card" href="#/hmw8">

            <div class="card-top">
              <span class="card-code">HMW / 5.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>φ</span>
              <i>→</i>
              <span>erf</span>
              <i>→</i>
              <span>Φ(z)</span>
            </div>

            <h3>Numerical Computation<br />of the Normal CDF</h3>

            <p>
              See why Φ has no elementary formula, then compute it by
              integration, series, continued fractions and published
              approximations, against web references.
            </p>

            <div class="card-bottom">
              <span class="tag">LIOUVILLE · ERF · ACCURACY</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-6-title">

        <div class="section-heading">

          <h3 id="homework-6-title">
            Homework 6
          </h3>

          <span class="section-counter">
            1/1 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 6: Statistical independence (internal route /hmw9) -->
          <a class="homework-card" href="#/hmw9">

            <div class="card-top">
              <span class="card-code">HMW / 06</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>X × F</span>
              <i>→</i>
              <span>E</span>
              <i>→</i>
              <span>χ²</span>
            </div>

            <h3>Statistical<br />Independence</h3>

            <p>
              Build contingency tables from network traffic and
              admissions data, test independence with χ², and see
              why an association is not a cause.
            </p>

            <div class="card-bottom">
              <span class="tag">CONTINGENCY · χ² · CAUSALITY</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-7-title">

        <div class="section-heading">

          <h3 id="homework-7-title">
            Homework 7
          </h3>

          <span class="section-counter">
            2/2 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 7.1: Modes of convergence (internal route /hmw10) -->
          <a class="homework-card" href="#/hmw10">

            <div class="card-top">
              <span class="card-code">HMW / 7.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>a.s.</span><i>⇒</i><span>P</span><i>⇒</i><span>d</span>
            </div>

            <h3>Modes of<br />Convergence</h3>

            <p>
              Four meanings of X<sub>n</sub> → X, their implications and counterexamples, the sense in which the LLN and the CLT hold, and why √n.
            </p>

            <div class="card-bottom">
              <span class="tag">LLN · CLT · √n</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 7.2: Bayes' theorem (internal route /hmw11) -->
          <a class="homework-card" href="#/hmw11">

            <div class="card-top">
              <span class="card-code">HMW / 7.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>PRIOR</span><i>×</i><span>LIK.</span><i>→</i><span>POST.</span>
            </div>

            <h3>Bayes' Theorem and<br />Statistical Inference</h3>

            <p>
              Conditional probability, the base-rate fallacy of an IDS alert, and how priors and likelihoods shape the posterior of a phishing click rate.
            </p>

            <div class="card-bottom">
              <span class="tag">PRIOR · LIKELIHOOD · POSTERIOR</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-8-title">

        <div class="section-heading">

          <h3 id="homework-8-title">
            Homework 8
          </h3>

          <span class="section-counter">
            1/1 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 8: Correlation and regression (internal route /hmw12) -->
          <a class="homework-card" href="#/hmw12">

            <div class="card-top">
              <span class="card-code">HMW / 08</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>b</span><i>×</i><span>b′</span><i>=</i><span>r²</span>
            </div>

            <h3>Correlation and<br />Regression</h3>

            <p>
              Least squares solved, the two regression lines on Galton's heights and Anscombe's quartet, r as the geometric mean of the slopes, and why uncorrelated is not independent.
            </p>

            <div class="card-bottom">
              <span class="tag">r · LEAST SQUARES · INDEPENDENCE</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-9-title">

        <div class="section-heading">

          <h3 id="homework-9-title">
            Homework 9
          </h3>

          <span class="section-counter">
            2/2 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 9.1: Poisson process (internal route /hmw13) -->
          <a class="homework-card" href="#/hmw13">

            <div class="card-top">
              <span class="card-code">HMW / 9.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>N(t)</span><i>→</i><span>Exp(λ)</span><i>→</i><span>Γ(n, λ)</span>
            </div>

            <h3>The Poisson<br />Process</h3>

            <p>
              Failed logins simulated from the definition, with proofs that the gaps are exponential and the arrival times Gamma, checked against the simulation.
            </p>

            <div class="card-bottom">
              <span class="tag">COUNTS · GAPS · ARRIVAL TIMES</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 9.2: Quadratic regression (internal route /hmw14) -->
          <a class="homework-card" href="#/hmw14">

            <div class="card-top">
              <span class="card-code">HMW / 9.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>a+bx+cx²</span><i>→</i><span>R²</span><i>≥</i><span>r²</span>
            </div>

            <h3>Quadratic Regression<br />and R²</h3>

            <p>
              The least-squares parabola, why R² is always r(y, ŷ)², and exactly when it equals the square of Pearson's r.
            </p>

            <div class="card-bottom">
              <span class="tag">PARABOLA · R² · RESIDUALS</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

      <section class="homework-unit" aria-labelledby="homework-10-title">

        <div class="section-heading">

          <h3 id="homework-10-title">
            Homework 10
          </h3>

          <span class="section-counter">
            3/3 COMPLETED
          </span>

        </div>


        <div class="homework-grid">

          <!-- Homework 10.1 (internal route /hmw15) -->
          <a class="homework-card" href="#/hmw15">

            <div class="card-top">
              <span class="card-code">HMW / 10.1</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>N(t)</span><i>→</i><span>W(t)</span><i>→</i><span>S · X</span>
            </div>

            <h3>GBM and<br />Ornstein–Uhlenbeck</h3>

            <p>
              The Poisson simulation turned into Brownian noise, driving a compounding token price and a mean-reverting response time on the same random paths.
            </p>

            <div class="card-bottom">
              <span class="tag">BROWNIAN LIMIT · GBM · OU</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 10.2 (internal route /hmw16) -->
          <a class="homework-card" href="#/hmw16">

            <div class="card-top">
              <span class="card-code">HMW / 10.2</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>Mult(n, λ/n)</span><i>→</i><span>Poi(λ)</span>
            </div>

            <h3>Multinomial to<br />Poisson</h3>

            <p>
              Rare attack types among many connections: two proofs of the limit, independence in the limit, and the 1/n rate in total variation.
            </p>

            <div class="card-bottom">
              <span class="tag">RARE EVENTS · TV DISTANCE</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

          <!-- Homework 10.3 (internal route /hmw17) -->
          <a class="homework-card" href="#/hmw17">

            <div class="card-top">
              <span class="card-code">HMW / 10.3</span>
              <span class="card-arrow" aria-hidden="true">↗</span>
            </div>

            <div class="card-illustration wallet-illustration"
                aria-hidden="true">
              <span>P(X ≥ a)</span><i>≤</i><span>μ/a</span>
            </div>

            <h3>Markov and<br />Chebyshev</h3>

            <p>
              Proofs for discrete, continuous and general variables, distributions that attain the bounds, and how loose the bounds are in practice.
            </p>

            <div class="card-bottom">
              <span class="tag">TAIL BOUNDS · CHERNOFF</span>

              <span class="homework-status homework-status--done">
                <span aria-hidden="true">✓</span>
                Done
              </span>
            </div>

          </a>

        </div>

      </section>

    </section>

    <section class="section approach-section" aria-labelledby="approach-title">
      <div class="section-heading"><div><div class="eyebrow small">HOW IT WORKS</div><h2 id="approach-title">How the Lab is organized</h2><p>Each Homeworks unit is structured like this:</p></div></div>
      <div class="approach-grid">
        <div class="approach-item"><span class="approach-num">01 /</span><h3>Backgrounds</h3><p>Understand mathematical concepts, definitions, and formulas.</p></div>
        <div class="approach-item"><span class="approach-num">02 /</span><h3>Dynamic experiment</h3><p>Interact with algorithms, examples, and simulations..</p></div>
        <div class="approach-item"><span class="approach-num">03 /</span><h3>Analysis & Conclusion</h3><p>Examine results, distributions, and statistical properties.</p></div>
      </div>
    </section>`;
}
