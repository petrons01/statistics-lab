/*
 * Statistics-Lab
 * Homework 8 — Correlation and Regression
 *
 * Public route: #/hmw12
 * (internal name hmw12: the course numbering is shown on the page)
 *
 * Overview 01, correlation 02, the regression problem and the two
 * lines 03, lab 04, independence and uncorrelation 05, conclusions 06.
 */

import { renderHmw12Lab } from '../homeworks/hmw12/regression-ui.js';
import { renderHmw12Independence } from '../homeworks/hmw12/independence-ui.js';
import { renderHmw12Conclusion } from '../homeworks/hmw12/conclusion.js';

export function renderHmw12() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 8 · CORRELATION AND REGRESSION
      </div>
      <span class="module-status">COVARIANCE · LEAST SQUARES · TWO LINES · INDEPENDENCE</span>
    </section>

    <section class="module-intro">
      <h1>
        Two Regression Lines,<br />
        <span>One Correlation Between Them.</span>
      </h1>
      <p>
        The correlation coefficient measures how closely a cloud of points follows a straight line;
        least-squares regression finds that line. There are two of them, one to predict Y from X and
        one to predict X from Y, and r is exactly the geometric mean of their slopes. This page derives
        the coefficients, checks the identity on real and drawn data, and proves that independent
        variables are uncorrelated, while showing that the converse fails.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw12-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw12-overview-title">Correlation Meets Regression</h2>
        <p>
          The assignment asks to explore the concept of correlation and its relationship with
          regression; to solve the regression problem, finding the coefficients a and b; to compute
          both regression lines on any dataset of two variables and verify that r equals the geometric
          mean of the regression coefficients; and to prove that independence implies uncorrelation.
        </p>
        <p>
          The data are Galton's 1886 heights of parents and children, the dataset where regression got
          its name, and Anscombe's 1973 quartet, four datasets with the same r and the same lines. You
          can also draw your own points or load a CSV file.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw12-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw12-objectives-title">What will we investigate?</h2>
        <p>Covariance and Pearson's correlation r.</p>
        <p>The least-squares problem and its solution a, b.</p>
        <p>Why there are two regression lines.</p>
        <p>r = ±√(b·b′), the geometric mean of the slopes.</p>
        <p>Independence ⇒ uncorrelation, and not the converse.</p>
        <p class="panel-note">
          Regression toward the mean is not a force: it is what |r| &lt; 1 means, in both directions.
        </p>
      </aside>

    </div>


    <!-- 02 / CORRELATION -->

    <section class="panel" aria-labelledby="hmw12-corr-title">

      <div class="panel-label">02 / CORRELATION</div>

      <h2 id="hmw12-corr-title">How Well Does a Line Describe the Cloud?</h2>

      <h3>2.1 — Covariance</h3>

      <p>
        For n pairs (x<sub>i</sub>, y<sub>i</sub>) with means x̄ and ȳ, the sample covariance is
      </p>

      <div class="math-display">s<sub>xy</sub> = Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ) / (n − 1)</div>

      <p>
        A point above both means, or below both, adds a positive product; a point above one mean and
        below the other adds a negative one. So s<sub>xy</sub> &gt; 0 when large x tend to go with
        large y, and s<sub>xy</sub> &lt; 0 when large x go with small y. With x = y it is the variance
        s<sub>x</sub>². For random variables the population version is
        Cov(X, Y) = E[(X − μ<sub>X</sub>)(Y − μ<sub>Y</sub>)] = E[XY] − E[X] E[Y]. Its size depends on
        the units (inches × inches, here), so it cannot say by itself whether the association is strong.
      </p>

      <h3>2.2 — Pearson's Correlation Coefficient</h3>

      <p>Dividing by both standard deviations removes the units:</p>

      <div class="math-display hmw12-math">r = s<sub>xy</sub> / (s<sub>x</sub> s<sub>y</sub>)<br />= Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ) / √(Σ (x<sub>i</sub> − x̄)² · Σ (y<sub>i</sub> − ȳ)²)</div>

      <p>
        Equivalently, r is the average product of the z-scores z<sub>x</sub> = (x − x̄)/s<sub>x</sub> and
        z<sub>y</sub> = (y − ȳ)/s<sub>y</sub> (dividing by n − 1). The divisors n − 1 cancel, so dividing
        by n everywhere gives the same r. The population coefficient is
        ρ = Cov(X, Y)/(σ<sub>X</sub> σ<sub>Y</sub>).
      </p>

      <h3>2.3 — Properties</h3>

      <ul class="hmw9-list">
        <li><strong>Symmetric</strong>: r(x, y) = r(y, x). It does not distinguish an explanatory variable from a response.</li>
        <li><strong>No units</strong>: replacing x with c + d·x (inches to centimetres, say) leaves r unchanged if d &gt; 0 and changes its sign if d &lt; 0.</li>
        <li>
          <strong>−1 ≤ r ≤ 1.</strong> By the Cauchy–Schwarz inequality applied to the vectors of
          deviations u = (x<sub>i</sub> − x̄) and v = (y<sub>i</sub> − ȳ),
          |Σ u<sub>i</sub> v<sub>i</sub>| ≤ √(Σ u<sub>i</sub>²) √(Σ v<sub>i</sub>²), which is |r| ≤ 1.
        </li>
        <li><strong>|r| = 1 exactly</strong> when equality holds in Cauchy–Schwarz, that is when v is a multiple of u: all points lie on one line with non-zero slope.</li>
        <li><strong>Linear only</strong>: r measures how well a straight line fits. A perfect curve can have r far from ±1, and r = 0 does not exclude a strong non-linear relation (section 05).</li>
        <li><strong>Sensitive to outliers</strong>: one far point can create or destroy a large r (Anscombe III and IV in the lab).</li>
        <li><strong>Not causation</strong>: as with the association of Homework 6, r ≠ 0 can come from a common cause, from selection, or from chance.</li>
      </ul>

    </section>


    <!-- 03 / REGRESSION -->

    <section class="panel" aria-labelledby="hmw12-reg-title">

      <div class="panel-label">03 / THE REGRESSION PROBLEM AND THE TWO LINES</div>

      <h2 id="hmw12-reg-title">Least Squares, Solved</h2>

      <h3>3.1 — The Problem</h3>

      <p>
        We look for the line y = a + b x that predicts y from x best, in the sense of least squares:
        a and b minimize the sum of the squared vertical errors (the residuals)
      </p>

      <div class="math-display">S(a, b) = Σ (y<sub>i</sub> − a − b x<sub>i</sub>)²</div>

      <h3>3.2 — The Solution</h3>

      <p>
        S is a quadratic function of (a, b), so its minimum is where both partial derivatives vanish.
        These are the <strong>normal equations</strong>:
      </p>

      <div class="math-display hmw12-math">∂S/∂a = −2 Σ (y<sub>i</sub> − a − b x<sub>i</sub>) = 0<br />∂S/∂b = −2 Σ x<sub>i</sub> (y<sub>i</sub> − a − b x<sub>i</sub>) = 0</div>

      <p>
        The first, divided by −2n, gives ȳ − a − b x̄ = 0, that is
      </p>

      <div class="math-display">a = ȳ − b x̄</div>

      <p>
        so the line passes through the centroid (x̄, ȳ). Substituting a into the second equation gives
        Σ x<sub>i</sub> [(y<sub>i</sub> − ȳ) − b (x<sub>i</sub> − x̄)] = 0. Since
        Σ (y<sub>i</sub> − ȳ) = Σ (x<sub>i</sub> − x̄) = 0, x<sub>i</sub> can be replaced by
        x<sub>i</sub> − x̄ without changing the sums, and
      </p>

      <div class="math-display hmw12-math">b = Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ) / Σ (x<sub>i</sub> − x̄)²<br />= s<sub>xy</sub> / s<sub>x</sub>² = r · s<sub>y</sub> / s<sub>x</sub></div>

      <p>
        This is a minimum: the matrix of second derivatives is 2·[[n, Σx<sub>i</sub>], [Σx<sub>i</sub>,
        Σx<sub>i</sub>²]], with positive diagonal and determinant 4n Σ (x<sub>i</sub> − x̄)² &gt; 0
        whenever the x<sub>i</sub> are not all equal. If they are all equal, b is not determined: no
        data say how y changes with x.
      </p>

      <h3>3.3 — What the Solution Says</h3>

      <ul class="hmw9-list">
        <li><strong>Residuals</strong> e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub> add up to 0 and are uncorrelated with x (the two normal equations).</li>
        <li>
          <strong>Decomposition of the variance.</strong> Σ (y<sub>i</sub> − ȳ)² = Σ (ŷ<sub>i</sub> − ȳ)² + Σ e<sub>i</sub>²
          (total = explained + residual), and the share explained is R² = r². The minimum is
          S(a, b) = (n − 1) s<sub>y</sub>² (1 − r²): it is 0 only when |r| = 1, another proof that r² ≤ 1.
        </li>
        <li>
          <strong>Regression toward the mean.</strong> In standard units the line is
          ẑ<sub>y</sub> = r z<sub>x</sub>: a point k standard deviations from the mean of x is predicted
          only r·k standard deviations from the mean of y. Galton found that the children of tall parents
          are on average taller than average, but less tall than their parents, and called it
          "regression towards mediocrity". The name stayed with the method.
        </li>
      </ul>

      <h3>3.4 — The Second Line: X on Y</h3>

      <p>
        Exchanging the roles, the line x = a′ + b′ y that predicts x from y minimizes the horizontal
        squared errors Σ (x<sub>i</sub> − a′ − b′ y<sub>i</sub>)², and the same computation gives
      </p>

      <div class="math-display hmw12-math">b′ = s<sub>xy</sub> / s<sub>y</sub>² = r · s<sub>x</sub> / s<sub>y</sub><br />a′ = x̄ − b′ ȳ</div>

      <p>
        It also passes through the centroid, but it is not the first line solved for x, which would have
        slope 1/b in the (x, y) plane: drawn in that plane, X on Y has slope 1/b′. The two lines answer
        two different questions, and each one is optimal only for its own question.
      </p>

      <h3>3.5 — r Is the Geometric Mean of the Two Regression Coefficients</h3>

      <p>Multiplying the two slopes, the covariance appears twice and each variance once:</p>

      <div class="math-display hmw12-math">b · b′ = (s<sub>xy</sub> / s<sub>x</sub>²) · (s<sub>xy</sub> / s<sub>y</sub>²) = s<sub>xy</sub>² / (s<sub>x</sub>² s<sub>y</sub>²) = r²</div>

      <p>
        b, b′ and r have the same sign, that of s<sub>xy</sub>, because the denominators are positive.
        Taking the square root and restoring the sign:
      </p>

      <div class="math-display">r = sign(b) · √(b · b′)</div>

      <p>
        r is the geometric mean of the two regression coefficients, with their common sign. Three
        consequences: |b′| = r²/|b| ≤ 1/|b|, so the X-on-Y line is always at least as steep as the
        Y-on-X line in the (x, y) plane; the lines coincide if and only if r² = 1; and when r = 0 both
        slopes are 0, so Y on X is horizontal and X on Y vertical. The angle θ between them satisfies
      </p>

      <div class="math-display hmw12-math">tan θ = [(1 − r²) / |r|] · s<sub>x</sub> s<sub>y</sub> / (s<sub>x</sub>² + s<sub>y</sub>²)</div>

      <p>so the lines open up as |r| falls. The lab below computes all of this and checks the identity numerically.</p>

    </section>


    ${renderHmw12Lab()}

    ${renderHmw12Independence()}

    ${renderHmw12Conclusion()}


    <section class="panel hmw8-sources" aria-labelledby="hmw12-sources-title">
      <div class="panel-label">SOURCES</div>
      <h2 id="hmw12-sources-title">Data and References</h2>
      <ul class="hmw9-list">
        <li>
          F. Galton (1886), "Regression towards mediocrity in hereditary stature", <em>Journal of the
          Anthropological Institute of Great Britain and Ireland</em> 15, 246–263. Data: the
          <code class="hmw5-inline-code">Galton</code> table of the R package HistData (M. Friendly),
          928 children of 205 couples, file <code class="hmw5-inline-code">data/regression/galton-1886.csv</code>.
          Female heights were multiplied by 1.08 by Galton himself.
        </li>
        <li>
          F. J. Anscombe (1973), "Graphs in statistical analysis", <em>The American Statistician</em>
          27(1), 17–21. Data: the four sets, file <code class="hmw5-inline-code">data/regression/anscombe-1973.csv</code>.
        </li>
      </ul>
    </section>
  `;
}
