/*
 * Statistics-Lab
 * Homework 7.2 — Conditional Probability, Bayes' Theorem and Statistical Inference
 *
 * Public route: #/hmw11
 * (internal name hmw11: the course numbering is shown on the page)
 *
 * Overview 01, conditional probability and Bayes 02, prior,
 * likelihood and posterior 03, example 1 (04), example 2 (05),
 * example 3 (06), advantages and limitations 07, conclusions 08.
 */

import { renderHmw11Ids } from '../homeworks/hmw11/ids-ui.js';
import { renderHmw11BetaBinomial } from '../homeworks/hmw11/beta-binomial-ui.js';
import { renderHmw11Normal } from '../homeworks/hmw11/normal-ui.js';
import { renderHmw11Conclusion } from '../homeworks/hmw11/conclusion.js';

export function renderHmw11() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 7.2 · BAYES' THEOREM AND INFERENCE
      </div>
      <span class="module-status">CONDITIONAL PROBABILITY · PRIOR · LIKELIHOOD · POSTERIOR</span>
    </section>

    <section class="module-intro">
      <h1>
        Learning From Evidence,<br />
        <span>One Update at a Time.</span>
      </h1>
      <p>
        Conditional probability says how probabilities change when we learn that something happened.
        Bayes' theorem turns that rule around, from the probability of the evidence given a
        hypothesis to the probability of the hypothesis given the evidence, and Bayesian statistics
        applies it to unknown parameters. Three security examples, all computed exactly, show the
        roles of the prior, the likelihood and the posterior, and how much the prior can matter.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw11-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw11-overview-title">Prior, Likelihood, Posterior</h2>
        <p>
          The assignment asks to present conditional probability in probability theory and in
          statistics, and Bayes' theorem; to explain the role of and the relationship between the three
          components of Bayesian inference (prior probability, likelihood, posterior probability); to
          show how Bayes' theorem produces the posterior and why this updating is central to Bayesian
          inference; and to give examples of priors and likelihoods, with their applications,
          advantages, limitations and influence on the conclusions.
        </p>
        <p>
          The examples come from security: the alert of an intrusion-detection system (Bayes' theorem
          for events and the base-rate fallacy), the click rate of a phishing test (a Beta prior with a
          binomial likelihood, and four analysts with four different priors), and the mean latency of a
          new software release (a normal prior with a normal likelihood, where precisions add).
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw11-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw11-objectives-title">What will we investigate?</h2>
        <p>Conditional probability, total probability, Bayes.</p>
        <p>Why P(A | B) and P(B | A) are different numbers.</p>
        <p>The three components of Bayesian inference.</p>
        <p>Sequential updating and conjugate priors.</p>
        <p>When the prior matters, and when the data win.</p>
        <p class="panel-note">
          The likelihood is a function of the parameter, but it is not a probability distribution
          for it. Only the posterior is.
        </p>
      </aside>

    </div>


    <!-- 02 / CONDITIONAL PROBABILITY -->

    <section class="panel" aria-labelledby="hmw11-cond-title">

      <div class="panel-label">02 / CONDITIONAL PROBABILITY AND BAYES' THEOREM</div>

      <h2 id="hmw11-cond-title">Probabilities Given What We Know</h2>

      <h3>2.1 — Definition</h3>

      <p>For events A and B with P(B) &gt; 0, the conditional probability of A given B is</p>

      <div class="math-display">P(A | B) = P(A ∩ B) / P(B)</div>

      <p>
        Learning that B happened restricts the possible outcomes to B, and the probabilities inside B
        are rescaled so that they add up to 1 again. P(· | B) is itself a probability: it satisfies all
        the axioms. Rearranged, the definition gives the <strong>multiplication rule</strong>
        P(A ∩ B) = P(A | B) P(B) = P(B | A) P(A). When P(A | B) = P(A), learning B changes nothing:
        that is independence, the subject of Homework 6.
      </p>

      <h3>2.2 — Total Probability</h3>

      <p>
        If B<sub>1</sub>, …, B<sub>k</sub> are a partition of Ω (disjoint, with union Ω, each of
        positive probability), every event A splits along them:
      </p>

      <div class="math-display">P(A) = Σ<sub>i</sub> P(A | B<sub>i</sub>) P(B<sub>i</sub>)</div>

      <h3>2.3 — Bayes' Theorem</h3>

      <p>Combining the multiplication rule with total probability:</p>

      <div class="math-display">P(B<sub>j</sub> | A) = P(A | B<sub>j</sub>) P(B<sub>j</sub>) / Σ<sub>i</sub> P(A | B<sub>i</sub>) P(B<sub>i</sub>)</div>

      <p>
        Read the B<sub>j</sub> as competing hypotheses (attack or normal traffic) and A as the evidence
        (an alert). Bayes' theorem converts P(evidence | hypothesis), which a model or a test
        specification gives us, into P(hypothesis | evidence), which is what we want to know. The two
        are different numbers: P(alert | attack) = 99% does not mean P(attack | alert) = 99%. Mistaking
        one for the other is the <em>base-rate fallacy</em>, and example 1 shows how large the
        difference can be. For two hypotheses the theorem has a compact <strong>odds form</strong>:
      </p>

      <div class="math-display">P(H | A) / P(H<sup>c</sup> | A) = [P(A | H) / P(A | H<sup>c</sup>)] × [P(H) / P(H<sup>c</sup>)]</div>

      <p>posterior odds = likelihood ratio × prior odds.</p>

      <h3>2.4 — Conditioning in Statistics</h3>

      <p>
        In statistics the evidence is a dataset x and the hypotheses are values of an unknown parameter
        θ. A statistical model specifies f(x | θ), the probability (or density) of the data for each
        value of θ. Both schools of inference use it, but differently. Frequentist inference treats θ
        as fixed and conditions only on θ: a p-value is P(data at least this extreme | H<sub>0</sub>), a
        statement about the data, never about the probability of H<sub>0</sub>. Bayesian inference
        treats the unknown θ as a random variable, describing uncertainty about it, and conditions on
        the observed data, which gives probabilities of statements about θ.
      </p>

    </section>


    <!-- 03 / PRIOR, LIKELIHOOD, POSTERIOR -->

    <section class="panel" aria-labelledby="hmw11-three-title">

      <div class="panel-label">03 / THE THREE COMPONENTS OF BAYESIAN INFERENCE</div>

      <h2 id="hmw11-three-title">Posterior ∝ Likelihood × Prior</h2>

      <p>Bayes' theorem for a parameter θ and data x reads</p>

      <div class="math-display">π(θ | x) = f(x | θ) π(θ) / m(x)</div>

      <p>
        with m(x) = ∫ f(x | θ) π(θ) dθ (a sum for a discrete θ), the <em>marginal likelihood</em> or
        <em>evidence</em>. Since m(x) does not depend on θ, the theorem is often written
        π(θ | x) ∝ f(x | θ) π(θ): the shape of the posterior is the product of likelihood and prior, and
        m(x) only rescales it to area 1.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw11-components">
          <caption>The three components.</caption>
          <thead>
            <tr><th scope="col">Component</th><th scope="col">Notation</th><th scope="col">What it is</th><th scope="col">A distribution for θ?</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Prior</th><td>π(θ)</td><td>What is known about θ before these data: earlier studies, expert knowledge, physical constraints, or a deliberately vague choice.</td><td>Yes</td></tr>
            <tr><th scope="row">Likelihood</th><td>L(θ; x) = f(x | θ)</td><td>The probability the model gives to the data actually observed, read as a function of θ. It measures how well each θ explains the data.</td><td>No: it need not integrate to 1 over θ, and only its ratios matter</td></tr>
            <tr><th scope="row">Posterior</th><td>π(θ | x)</td><td>What is known about θ after the data: the prior reweighted by the likelihood. All conclusions are drawn from it.</td><td>Yes</td></tr>
          </tbody>
        </table>
      </div>

      <h3>3.1 — Updating Is Sequential</h3>

      <p>
        If x<sub>1</sub> and x<sub>2</sub> are independent given θ, then
        π(θ | x<sub>1</sub>, x<sub>2</sub>) ∝ f(x<sub>2</sub> | θ) π(θ | x<sub>1</sub>): the posterior
        after the first batch is the prior for the second. Processing the data all at once, batch by
        batch or one observation at a time gives the same result, in any order. This is what makes
        Bayesian updating natural for data that arrive over time, such as alerts, log events or
        measurements, and it is why the posterior is central to the method: it is at the same time the
        conclusion of one analysis and the starting point of the next.
      </p>

      <h3>3.2 — What the Posterior Gives</h3>

      <ul class="hmw9-list">
        <li><strong>Point estimates</strong>: the posterior mean, median or mode (MAP). With a flat prior the MAP equals the maximum-likelihood estimate.</li>
        <li><strong>Credible intervals</strong>: an interval with posterior probability 0.95 of containing θ, given the data.</li>
        <li><strong>Probabilities of hypotheses</strong>: P(θ &gt; c | x), directly usable for a decision.</li>
        <li><strong>Predictions</strong>: the posterior predictive f(x<sub>new</sub> | x) = ∫ f(x<sub>new</sub> | θ) π(θ | x) dθ, which carries the uncertainty about θ into the prediction.</li>
      </ul>

      <h3>3.3 — Conjugate Priors</h3>

      <p>
        A prior is <em>conjugate</em> to a likelihood when the posterior belongs to the same family as
        the prior, so that updating only changes its parameters. Examples 2 and 3 use the first two rows
        and are computed exactly, with no simulation.
      </p>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table">
          <caption>Common conjugate pairs.</caption>
          <thead>
            <tr><th scope="col">Likelihood</th><th scope="col">Prior</th><th scope="col">Posterior after the data</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Binomial, k successes in n</th><td>Beta(a, b)</td><td>Beta(a + k, b + n − k)</td></tr>
            <tr><th scope="row">Normal, n values with mean x̄, σ known</th><td>N(μ<sub>0</sub>, τ<sub>0</sub>²)</td><td>N(μ<sub>n</sub>, τ<sub>n</sub>²), 1/τ<sub>n</sub>² = 1/τ<sub>0</sub>² + n/σ²</td></tr>
            <tr><th scope="row">Poisson, counts with sum s in n periods</th><td>Gamma(α, β)</td><td>Gamma(α + s, β + n)</td></tr>
            <tr><th scope="row">Multinomial, counts n<sub>1</sub>, …, n<sub>K</sub></th><td>Dirichlet(α<sub>1</sub>, …, α<sub>K</sub>)</td><td>Dirichlet(α<sub>1</sub> + n<sub>1</sub>, …)</td></tr>
          </tbody>
        </table>
      </div>

    </section>


    ${renderHmw11Ids()}

    ${renderHmw11BetaBinomial()}

    ${renderHmw11Normal()}


    <!-- 07 / ADVANTAGES AND LIMITATIONS -->

    <section class="panel" aria-labelledby="hmw11-limits-title">

      <div class="panel-label">07 / ADVANTAGES, LIMITATIONS AND THE INFLUENCE OF THE PRIOR</div>

      <h2 id="hmw11-limits-title">What the Prior Buys, and What It Costs</h2>

      <div class="hmw4-chart-pair hmw11-pros-cons">
        <div>
          <h3>Advantages</h3>
          <ul class="hmw9-list">
            <li><strong>Direct answers.</strong> P(θ &gt; 10% | data) or P(attack | alert) are the quantities a decision needs; frequentist methods give statements about data under hypotheses instead.</li>
            <li><strong>Prior knowledge is used, not wasted.</strong> Previous campaigns, months of monitoring or published error rates enter the analysis explicitly.</li>
            <li><strong>Small samples.</strong> With 10 requests or 40 emails, a sensible prior stabilizes the estimate (shrinkage), where a maximum-likelihood estimate such as 0/10 = 0% can be extreme.</li>
            <li><strong>Natural updating.</strong> Evidence arriving over time is absorbed one piece at a time, as in alert triage and monitoring.</li>
            <li><strong>Uncertainty propagates</strong> into predictions and decisions through the posterior predictive distribution.</li>
          </ul>
        </div>
        <div>
          <h3>Limitations</h3>
          <ul class="hmw9-list">
            <li><strong>The prior is a choice.</strong> Two analysts with different priors reach different conclusions from the same small dataset (example 2). Priors must be stated, justified and checked with a sensitivity analysis.</li>
            <li><strong>"Non-informative" is not unique.</strong> Uniform and Jeffreys priors differ, and a uniform prior on θ is not uniform on log(θ/(1 − θ)): ignorance depends on the parametrization.</li>
            <li><strong>Prior–data conflict.</strong> A confident but wrong prior needs many observations to be overcome (example 3, with τ₀ = 10 ms).</li>
            <li><strong>Improper priors</strong> (that do not integrate to 1) can give improper posteriors and must be used with care.</li>
            <li><strong>Computation.</strong> Outside conjugate models the integral m(x) has no closed form, and the posterior is approximated by Markov chain Monte Carlo or variational methods, at a computational cost.</li>
            <li><strong>The likelihood is an assumption too.</strong> Independence of the emails or of the two detectors in example 1 is part of the model: when it fails, the posterior is overconfident (the effective sample size of Homework 7.1).</li>
          </ul>
        </div>
      </div>

      <h3>7.1 — How Much Does the Prior Influence the Conclusion?</h3>

      <p>
        In the conjugate examples the answer is a single number. In the Beta–binomial model the prior
        counts as a + b observations, in the normal model as n<sub>0</sub> = σ²/τ<sub>0</sub>²
        observations, and the posterior mean is a weighted average with weights proportional to
        information: prior weight (a + b)/(a + b + n), or n<sub>0</sub>/(n<sub>0</sub> + n). The prior
        dominates while n is small compared with its equivalent sample size, and fades as n grows. By
        the Bernstein–von Mises theorem, for regular models and any prior that gives positive density
        to the true θ, the posterior becomes approximately normal, centred at the maximum-likelihood
        estimate, with width of order 1/√n: Bayesian and frequentist conclusions then agree.
      </p>

      <h3>7.2 — Bayesian Methods in Security</h3>

      <ul class="hmw9-list">
        <li><strong>Spam and phishing filters</strong>: naive Bayes classifiers compute P(spam | words) from P(word | spam) estimated on labelled mail.</li>
        <li><strong>Alert triage</strong>: the base rate of each alert type turns detector error rates into the probability that an alert is real, as in example 1.</li>
        <li><strong>Risk with scarce data</strong>: rare incidents give few observations, and priors from industry data or experts make estimates possible, as long as they are stated.</li>
        <li><strong>Anomaly detection</strong>: a posterior for the normal behaviour (latency, traffic volume) flags observations that are improbable under it, as in example 3.</li>
      </ul>

    </section>


    ${renderHmw11Conclusion()}
  `;
}
