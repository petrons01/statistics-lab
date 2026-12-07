/*
 * Statistics-Lab — Homework 7.2 (internal folder: hmw11)
 * Section 08 — Conclusions (static text; the numbers are those of the
 * default settings)
 */

export function renderHmw11Conclusion() {
  return `
    <section class="panel" id="hmw11-conclusion" aria-labelledby="hmw11-conclusion-title">

      <div class="panel-label">08 / CONCLUSIONS</div>

      <h2 id="hmw11-conclusion-title">Evidence Changes Beliefs, in Proportion to Its Weight</h2>

      <h3>8.1 — Conditional Probability and Bayes</h3>

      <p>
        P(A | B) = P(A ∩ B)/P(B) restricts the probabilities to what is known; with the law of total
        probability it gives Bayes' theorem, which reverses the conditioning. The two directions are
        different numbers: an IDS that detects 99% of attacks with 1% false positives, facing attacks in
        0.1% of the connections, produces alerts that are real only 9.0% of the time, because 999 false
        alarms are expected for every 99 true ones among 100,000 connections. In odds, the alert
        multiplies the odds of an attack by 99, from 1 : 999 to about 1 : 10. A second independent
        detector, starting from 9.0% as its prior, raises it to 82.5%.
      </p>

      <h3>8.2 — Prior, Likelihood, Posterior</h3>

      <p>
        The prior describes what is known about a parameter before the data, the likelihood how
        probable the observed data are for each value of the parameter, and the posterior, proportional
        to their product, what is known afterwards. The likelihood alone is not a distribution for the
        parameter; the posterior is, and every conclusion (estimates, credible intervals, probabilities
        of hypotheses, predictions) is read from it. Updating is sequential and coherent: each posterior
        is the prior for the next evidence, and the order of the evidence does not matter.
      </p>

      <h3>8.3 — The Influence of the Prior</h3>

      <p>
        In conjugate models the prior is equivalent to a number of observations (a + b emails, σ²/τ₀²
        requests), and the posterior mean is a weighted average of prior mean and data. With few data the
        prior can decide: in the phishing example four analysts reading the same small sample can
        disagree on whether the click rate exceeds 10%, and only the vendor's prior, worth 100 emails at
        1%, reverses the decision. With many data every reasonable prior leads to the same posterior,
        whose width shrinks like 1/√n, the same √n of Homework 7.1 and for the same reason, the
        additivity of information over independent observations. This is the strength and the risk of the
        method: prior knowledge helps when it is right and must be overcome when it is wrong, so priors
        must be stated, justified and tested.
      </p>

      <div class="hmw2-key-idea">
        <span>IN ONE SENTENCE</span>
        <p>
          Posterior ∝ likelihood × prior: the data speak through the likelihood, the prior speaks with
          the weight of the observations it is worth, and the posterior listens to both.
        </p>
      </div>

      <h3>Sources</h3>

      <ul class="hmw8-sources">
        <li>A. Gelman, J. B. Carlin, H. S. Stern, D. B. Dunson, A. Vehtari, D. B. Rubin, <em>Bayesian Data Analysis</em>, 3rd ed., CRC Press, 2013: ch. 1–2 (Bayes' rule, single-parameter models, Beta–binomial and normal models, prior choice), ch. 4 (large-sample theory, Bernstein–von Mises).</li>
        <li>R. V. Hogg, J. W. McKean, A. T. Craig, <em>Introduction to Mathematical Statistics</em>, Pearson: §1.4 (conditional probability, Bayes' theorem) and ch. 11 (Bayesian statistics).</li>
        <li>C. J. Clopper, E. S. Pearson, "The use of confidence or fiducial limits illustrated in the case of the binomial", <em>Biometrika</em> 26, 404–413, 1934.</li>
        <li>S. Axelsson, "The base-rate fallacy and the difficulty of intrusion detection", <em>ACM Transactions on Information and System Security</em> 3 (3), 186–205, 2000.</li>
        <li>H. Jeffreys, "An invariant form for the prior probability in estimation problems", <em>Proceedings of the Royal Society A</em> 186, 453–461, 1946.</li>
      </ul>

    </section>
  `;
}
