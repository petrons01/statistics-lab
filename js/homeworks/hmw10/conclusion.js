/*
 * Statistics-Lab — Homework 7.1 (internal folder: hmw10)
 * Section 08 — Conclusions (static text; the numbers are those of
 * the default settings, seed 2026)
 */

export function renderHmw10Conclusion() {
  return `
    <section class="panel" id="hmw10-conclusion" aria-labelledby="hmw10-conclusion-title">

      <div class="panel-label">08 / CONCLUSIONS</div>

      <h2 id="hmw10-conclusion-title">Four Modes, Three Theorems, One Square Root</h2>

      <h3>8.1 — The Modes Differ in What They Look At</h3>

      <p>
        Almost sure convergence is about whole paths: from some point on, the path stays close to the
        limit. Convergence in probability is about one time at a time: a large deviation at time n
        becomes unlikely. Mean-square convergence is about the average size of the deviation, so it is
        sensitive to rare but large values. Convergence in distribution is about laws only, and ignores
        how X<sub>n</sub> and X are paired. The implications go from the stronger notions to the weaker
        ones: a.s. ⇒ P, L² ⇒ L¹ ⇒ P, P ⇒ d. Each missing arrow has a counterexample in lab 1:
        Bernoulli(1/n) and the typewriter (P and L² without a.s.), the growing spike n·1{U &lt; 1/n}
        (a.s. without L²), and −Z (d without P). The difference between Bernoulli(1/n) and Bernoulli(1/n²)
        shows what decides almost sure convergence: whether Σ P(|X<sub>n</sub> − X| &gt; ε) is finite
        (Borel–Cantelli).
      </p>

      <h3>8.2 — The LLN and the CLT Live in Different Modes</h3>

      <p>
        The weak law of large numbers is convergence in probability, and with a finite variance it
        follows from convergence in L², Var(X̄<sub>n</sub>) = σ²/n → 0. The strong law is almost sure
        convergence. The central limit theorem is convergence in distribution only: in lab 2 the share
        of paths with |X̄<sub>n</sub>| &gt; 0.05 falls from about 0.77 at n = 10 to 0 at n = 10,000, while
        P(|Z<sub>n</sub>| &gt; 1.96) stays near 0.05 and P(|Z<sub>2n</sub> − Z<sub>n</sub>| &gt; ½) stays near
        its limit 0.514 at every n. The standardized sum has a limiting law, but no limiting value.
      </p>

      <h3>8.3 — √n Comes From the Variance of a Sum</h3>

      <p>
        For uncorrelated terms the variances add, Var(S<sub>n</sub>) = nσ², so the spread of the sum grows
        like √n and that of the mean shrinks like 1/√n. In lab 3 the fitted slope of the spread of
        X̄<sub>n</sub> on log–log axes is −0.49 for independent data and −0.49 for AR(1) data with φ = 0.8
        (same rate, three times the spread). It is about 0 with a shared factor of correlation 0.1, where
        the mean never converges, and about 0 for the Cauchy, which has no variance to add. √n is
        therefore not a universal constant of nature. It is the signature of finite variance and of
        (approximately) uncorrelated observations. In statistical inference it becomes the standard
        error σ/√n: the price of precision is quadratic, and dependent data carry less information than
        their number suggests.
      </p>

      <div class="hmw2-key-idea">
        <span>IN ONE SENTENCE</span>
        <p>
          The LLN says the mean settles (almost surely); the CLT says how it fluctuates on its way, in
          distribution, at the scale σ/√n that the additivity of variance imposes on independent data.
        </p>
      </div>

      <h3>Sources</h3>

      <ul class="hmw8-sources">
        <li>P. Billingsley, <em>Probability and Measure</em>, 3rd ed., Wiley, 1995: §4 (Borel–Cantelli), §6 (laws of large numbers), §25 (convergence in distribution), §27 (central limit theorem).</li>
        <li>G. Grimmett, D. Stirzaker, <em>Probability and Random Processes</em>, 3rd ed., Oxford University Press, 2001: §7.2 (modes of convergence and the implications between them, with counterexamples).</li>
        <li>A. W. van der Vaart, <em>Asymptotic Statistics</em>, Cambridge University Press, 1998: ch. 2 (stochastic convergence, Slutsky, continuous mapping), ch. 3 (delta method), ch. 5 (consistency and asymptotic normality of estimators), ch. 10 (Bernstein–von Mises).</li>
        <li>R. V. Hogg, J. W. McKean, A. T. Craig, <em>Introduction to Mathematical Statistics</em>, Pearson, ch. 5 (consistency and limiting distributions), the textbook of the course notes used in Homework 5.2.</li>
      </ul>

    </section>
  `;
}
