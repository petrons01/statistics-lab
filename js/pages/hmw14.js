/*
 * Statistics-Lab
 * Homework 9.2 — Quadratic Regression and R²
 *
 * Public route: #/hmw14
 * (internal name hmw14: the course numbering is shown on the page)
 *
 * Overview 01, the least-squares parabola 02, the coefficient of
 * determination 03, lab 04, conclusions 05.
 */

import { renderHmw14Lab } from '../homeworks/hmw14/lab-ui.js';
import { renderHmw14Conclusion } from '../homeworks/hmw14/conclusion.js';

export function renderHmw14() {
  return `
    <section class="module-header">
      <div class="eyebrow">
        <span class="eyebrow-line"></span>
        HOMEWORK 9.2 · QUADRATIC REGRESSION AND R²
      </div>
      <span class="module-status">NORMAL EQUATIONS · SST = SSR + SSE · R² VERSUS r²</span>
    </section>

    <section class="module-intro">
      <h1>
        From a Line to a Parabola,<br />
        <span>and What R² Really Measures.</span>
      </h1>
      <p>
        Homework 8 fitted a straight line and found R² = r². Fitting a parabola instead keeps the
        method, least squares, and the definition of R², but breaks the identity with Pearson's r.
        This page solves the quadratic problem, proves what R² is in general, and shows exactly when
        it coincides with r², on Galton's heights, Anscombe's quartet or your own data.
      </p>
    </section>


    <!-- 01 / OVERVIEW -->

    <div class="module-layout">

      <section class="panel panel-large" aria-labelledby="hmw14-overview-title">
        <div class="panel-label">01 / HOMEWORK OVERVIEW</div>
        <h2 id="hmw14-overview-title">A Second-Degree Model</h2>
        <p>
          The assignment asks to repeat the regression exercise of Homework 8 with a parabola instead
          of a straight line, and to discuss the coefficient of determination R²: its differences from
          the linear case, and whether, and under what conditions, it coincides with the square of
          Pearson's correlation coefficient.
        </p>
        <p>
          The answer, proved in section 03 and checked in the lab: R² is always the squared correlation
          between the data and the fitted values, r(y, ŷ)². For a line ŷ is a linear function of x and
          this is r(x, y)²; for a parabola R² ≥ r², with equality exactly when the fitted curvature is
          zero.
        </p>
      </section>

      <aside class="panel panel-side" aria-labelledby="hmw14-objectives-title">
        <div class="panel-label">LEARNING OBJECTIVES</div>
        <h2 id="hmw14-objectives-title">What will we investigate?</h2>
        <p>The normal equations for a, b and c.</p>
        <p>When the parabola is determined, and how to solve it stably.</p>
        <p>Why SST = SSR + SSE needs the intercept.</p>
        <p>R² = r(y, ŷ)² for every least-squares fit.</p>
        <p>R² = r² if and only if ĉ = 0.</p>
        <p class="panel-note">
          A parabola is still "linear regression": the model is linear in the coefficients a, b, c,
          not in x.
        </p>
      </aside>

    </div>


    <!-- 02 / THE PARABOLA -->

    <section class="panel" aria-labelledby="hmw14-fit-title">

      <div class="panel-label">02 / THE LEAST-SQUARES PARABOLA</div>

      <h2 id="hmw14-fit-title">Three Coefficients, Three Normal Equations</h2>

      <h3>2.1 — The Problem</h3>

      <p>We look for the parabola y = a + b x + c x² that minimizes the sum of the squared vertical errors:</p>

      <div class="math-display">S(a, b, c) = Σ (y<sub>i</sub> − a − b x<sub>i</sub> − c x<sub>i</sub>²)²</div>

      <h3>2.2 — The Normal Equations</h3>

      <p>
        S is a quadratic function of (a, b, c). Setting its three partial derivatives to zero, and
        writing e<sub>i</sub> = y<sub>i</sub> − a − b x<sub>i</sub> − c x<sub>i</sub>² for the residuals:
      </p>

      <div class="math-display hmw12-math">∂S/∂a = −2 Σ e<sub>i</sub> = 0<br />∂S/∂b = −2 Σ x<sub>i</sub> e<sub>i</sub> = 0<br />∂S/∂c = −2 Σ x<sub>i</sub>² e<sub>i</sub> = 0</div>

      <p>Expanded, they are a linear system in a, b, c:</p>

      <div class="math-display hmw12-math">a n + b Σx<sub>i</sub> + c Σx<sub>i</sub>² = Σy<sub>i</sub><br />a Σx<sub>i</sub> + b Σx<sub>i</sub>² + c Σx<sub>i</sub>³ = Σx<sub>i</sub>y<sub>i</sub><br />a Σx<sub>i</sub>² + b Σx<sub>i</sub>³ + c Σx<sub>i</sub>⁴ = Σx<sub>i</sub>²y<sub>i</sub></div>

      <p>
        In matrix form, with the design matrix X whose rows are (1, x<sub>i</sub>, x<sub>i</sub>²) and
        β = (a, b, c): <strong>XᵀX β = Xᵀy</strong>. For the line of Homework 8 the same system has two
        rows and gives b = s<sub>xy</sub>/s<sub>x</sub>² and a = ȳ − b x̄.
      </p>

      <h3>2.3 — When the Solution Is Unique</h3>

      <p>
        XᵀX is positive definite, so the solution exists, is unique and is the minimum, exactly when the
        columns 1, x, x² are linearly independent on the data: when no non-zero combination
        α + βx<sub>i</sub> + γx<sub>i</sub>² vanishes at every x<sub>i</sub>. A non-zero polynomial of
        degree at most 2 has at most two roots, so this holds if and only if the data contain
        <strong>at least three distinct values of x</strong>. Anscombe's set IV has only two (eight 8s and
        one 19): through two columns of points infinitely many parabolas fit equally well.
      </p>

      <h3>2.4 — Solving It Stably</h3>

      <p>
        On Galton's heights x ≈ 68 inches, so x² ≈ 4,600 and the columns x and x² are almost parallel:
        the condition number of XᵀX is about 2·10¹³, and solving the system as written would lose about
        13 of the 16 significant digits of floating-point arithmetic. The program first standardizes,
        u = (x − x̄)/s, solves for y = α + βu + γu² (condition number about 6), and maps back:
      </p>

      <div class="math-display hmw12-math">c = γ/s²,  b = β/s − 2γx̄/s²,  a = α − βx̄/s + γx̄²/s²</div>

      <p>
        The fitted values, the residuals and R² are the same in both variables, because 1, u, u² and 1,
        x, x² generate the same parabolas. The system is solved by Gaussian elimination with partial
        pivoting, and the results agree with NumPy's least squares to 10 or more significant digits.
      </p>

      <h3>2.5 — Reading the Coefficients</h3>

      <p>
        c is the curvature: c &gt; 0 opens upwards, c &lt; 0 downwards, and the vertex is at
        x = −b/(2c). b is the slope at x = 0, often far outside the data and then meaningless on its
        own: on Galton's data a = 184.8 and b = −4.07, yet the curve is increasing over the whole range.
        The model is <em>linear in the coefficients</em>, which is why the normal equations are linear:
        a parabola is a multiple linear regression with regressors x and x².
      </p>

    </section>


    <!-- 03 / R² -->

    <section class="panel" aria-labelledby="hmw14-r2-title">

      <div class="panel-label">03 / THE COEFFICIENT OF DETERMINATION</div>

      <h2 id="hmw14-r2-title">R², From the Line to the Parabola</h2>

      <h3>3.1 — Definition and Decomposition</h3>

      <p>For any fit with fitted values ŷ<sub>i</sub> and residuals e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, define</p>

      <div class="math-display hmw12-math">SST = Σ (y<sub>i</sub> − ȳ)²,  SSR = Σ (ŷ<sub>i</sub> − ȳ)²,  SSE = Σ e<sub>i</sub>²</div>

      <p>(total, regression or "explained", and residual sums of squares), and</p>

      <div class="math-display">R² = 1 − SSE / SST</div>

      <p>
        <strong>Theorem.</strong> For a least-squares fit whose model contains the intercept,
        SST = SSR + SSE, so R² = SSR/SST ∈ [0, 1].
      </p>

      <p>
        <strong>Proof.</strong> Write y<sub>i</sub> − ȳ = (ŷ<sub>i</sub> − ȳ) + e<sub>i</sub> and square:
        SST = SSR + SSE + 2 Σ (ŷ<sub>i</sub> − ȳ) e<sub>i</sub>. The normal equations say
        Σ e<sub>i</sub> = 0, Σ x<sub>i</sub>e<sub>i</sub> = 0 and Σ x<sub>i</sub>²e<sub>i</sub> = 0: the
        residuals are orthogonal to 1, x and x², hence to every combination of them, including
        ŷ<sub>i</sub> − ȳ = (a − ȳ) + b x<sub>i</sub> + c x<sub>i</sub>². The cross term is zero. ∎
      </p>

      <p>
        The first normal equation, Σ e<sub>i</sub> = 0, exists only because the model has an intercept
        a. Without it the cross term need not vanish, SSR + SSE ≠ SST, and 1 − SSE/SST can even be
        negative: R² is meaningful only for models with an intercept.
      </p>

      <h3>3.2 — R² Is Always a Squared Correlation: r(y, ŷ)²</h3>

      <p>
        <strong>Theorem.</strong> For a least-squares fit with intercept, R² = r(y, ŷ)², the squared
        Pearson correlation between the observed and the fitted values.
      </p>

      <p>
        <strong>Proof.</strong> The mean of ŷ is ȳ (because Σ e<sub>i</sub> = 0), and the residuals are
        orthogonal to ŷ − ȳ (3.1), so Σ (y<sub>i</sub> − ȳ)(ŷ<sub>i</sub> − ȳ) =
        Σ (ŷ<sub>i</sub> − ȳ + e<sub>i</sub>)(ŷ<sub>i</sub> − ȳ) = SSR. Then
      </p>

      <div class="math-display hmw12-math">r(y, ŷ)² = SSR² / (SST · SSR) = SSR / SST = R²  ∎</div>

      <p>
        So R² measures how well the fitted values follow the data, whatever the model. It is also the
        largest squared correlation between y and any function a + bx + cx², reached by the fit.
      </p>

      <h3>3.3 — The Linear Case: R² = r(x, y)²</h3>

      <p>
        For the line, ŷ<sub>i</sub> = a + b x<sub>i</sub> is a linear function of x<sub>i</sub>, and a
        correlation does not change under a linear transformation except for its sign: r(y, ŷ) =
        sign(b)·r(x, y). By 3.2, R² = r(x, y)². Directly: SSR = b² Σ (x<sub>i</sub> − x̄)² =
        (n − 1) s<sub>xy</sub>²/s<sub>x</sub>², and SSR/SST = s<sub>xy</sub>²/(s<sub>x</sub>² s<sub>y</sub>²) = r².
      </p>

      <h3>3.4 — The Parabola: R² ≥ r², With Equality If and Only If ĉ = 0</h3>

      <p>
        <strong>Inequality.</strong> Every line is a parabola with c = 0, so the minimum of S over
        parabolas is at most its minimum over lines: SSE<sub>par</sub> ≤ SSE<sub>lin</sub>, and hence
        R²<sub>par</sub> ≥ R²<sub>lin</sub> = r².
      </p>

      <p>
        <strong>Equality.</strong> R²<sub>par</sub> = r² ⟺ SSE<sub>par</sub> = SSE<sub>lin</sub> ⟺ ĉ = 0
        ⟺ the residuals e of the line satisfy Σ x<sub>i</sub>² e<sub>i</sub> = 0, that is, they are
        uncorrelated with x².
      </p>

      <p>
        <strong>Proof.</strong> If ĉ = 0, the best parabola is a line, so it is the best line and the
        two SSE are equal. If the SSE are equal, the line (a<sub>lin</sub>, b<sub>lin</sub>, 0) attains the
        minimum over parabolas, and by uniqueness (2.3) it is the parabola: ĉ = 0. Finally, the line's
        residuals already satisfy the first two normal equations of the parabola (they are the line's
        normal equations); (a<sub>lin</sub>, b<sub>lin</sub>, 0) solves all three, and is therefore the
        parabola, exactly when the third one, Σ x<sub>i</sub>² e<sub>i</sub> = 0, holds too. Since
        Σ e<sub>i</sub> = 0, that sum is (n − 1) times the covariance of e and x². ∎
      </p>

      <p><strong>How much more.</strong> The gain has an exact form:</p>

      <div class="math-display hmw12-math">R²<sub>par</sub> = r² + (1 − r²) · r²<sub>p</sub>,  r²<sub>p</sub> = (SSE<sub>lin</sub> − SSE<sub>par</sub>) / SSE<sub>lin</sub></div>

      <p>
        It follows from SSE<sub>lin</sub> = (1 − r²) SST. The line explains r² of the variance; of the
        1 − r² it leaves, the x² term explains the share r²<sub>p</sub>, the squared <em>partial
        correlation</em> of y and x² given x (the correlation of what is left of y and of x² after the
        linear effect of x is removed from both).
      </p>

      <h3>3.5 — Under What Conditions R² = r²</h3>

      <ul class="hmw9-list">
        <li><strong>Exactly on a line.</strong> If the points lie on a line, both fits pass through all of them: R² = r² = 1.</li>
        <li><strong>Residuals of the line uncorrelated with x².</strong> This is the exact condition of 3.4; in data it essentially never holds to the last digit, so in practice R²<sub>par</sub> &gt; r², slightly when the relation is linear and noisy.</li>
        <li><strong>A linear population.</strong> If E[Y | X] is a linear function of X, the population curvature is 0 and ĉ is only noise: R²<sub>par</sub> − r² is small and shrinks as n grows (Galton: 0.2144 against 0.2105, with 928 points).</li>
        <li><strong>Never for a curved relation.</strong> Anscombe II lies on a parabola: r² = 0.666 and R²<sub>par</sub> = 0.999999.</li>
      </ul>

      <p class="hmw14-gap">
        Two exact examples show how far apart they can be. For y = x² on 101 equally spaced points of
        [−5, 5], r = 0 by symmetry (the case of Homework 8, section 05) while R²<sub>par</sub> = 1. On
        [0, 10] the same function gives r² = 0.936, a "strong linear correlation", and still
        R²<sub>par</sub> = 1: a high r² does not show that the relation is linear, only that a line is a
        good approximation over that range. The residual plot shows the difference at once.
      </p>

      <h3>3.6 — Differences From the Linear Case</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw14-compare">
          <caption>R² for a line and for a parabola.</caption>
          <thead>
            <tr><th scope="col">Property</th><th scope="col">Line</th><th scope="col">Parabola</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">A squared correlation of what?</th><td>r(x, y)², of the two variables</td><td>r(y, ŷ)², of data and fit; not r(x², y)²</td></tr>
            <tr><th scope="row">Sign</th><td>r carries the direction of the relation</td><td>None: the relation can rise and fall</td></tr>
            <tr><th scope="row">Symmetric in x and y</th><td>Yes: Y on X and X on Y both give r²</td><td>No: Galton 0.2144 for y on (x, x²), 0.2216 for x on (y, y²); Anscombe II 1.000 against 0.677</td></tr>
            <tr><th scope="row">Adding a regressor</th><td>—</td><td>R² never decreases; use adjusted R² = 1 − (1 − R²)(n − 1)/(n − 3) to compare models</td></tr>
            <tr><th scope="row">Depends on</th><td>The data only</td><td>The data and the chosen model</td></tr>
            <tr><th scope="row">Shifting or rescaling x</th><td>Unchanged</td><td>Unchanged (same family of curves)</td></tr>
          </tbody>
        </table>
      </div>

      <p class="hmw14-gap">
        In both cases R² measures the share of the variance of y reproduced by the fitted curve, on these
        data. It does not say that the model is right (look at the residuals), that x causes y, or that
        the curve can be extrapolated: a parabola fitted on [0, 10] will bend back eventually.
      </p>

    </section>


    ${renderHmw14Lab()}

    ${renderHmw14Conclusion()}


    <section class="panel hmw8-sources" aria-labelledby="hmw14-sources-title">
      <div class="panel-label">SOURCES</div>
      <h2 id="hmw14-sources-title">Data</h2>
      <ul class="hmw9-list">
        <li>F. Galton (1886), "Regression towards mediocrity in hereditary stature", <em>Journal of the Anthropological Institute of Great Britain and Ireland</em> 15, 246–263 (R package HistData, table <code class="hmw5-inline-code">Galton</code>).</li>
        <li>F. J. Anscombe (1973), "Graphs in statistical analysis", <em>The American Statistician</em> 27(1), 17–21.</li>
        <li>Both files are those of Homework 8, in <code class="hmw5-inline-code">data/regression/</code>.</li>
      </ul>
    </section>
  `;
}
