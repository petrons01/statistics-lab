/*
 * Statistics-Lab — Homework 8 (internal folder: hmw12)
 * Section 06 — Conclusions (static text; the numbers are those of the
 * bundled datasets and of the default settings)
 */

export function renderHmw12Conclusion() {
  return `
    <section class="panel" id="hmw12-conclusion" aria-labelledby="hmw12-conclusion-title">

      <div class="panel-label">06 / CONCLUSIONS</div>

      <h2 id="hmw12-conclusion-title">One Number, Two Lines, and What r Cannot See</h2>

      <h3>6.1 — Correlation</h3>

      <p>
        Pearson's r = s<sub>xy</sub>/(s<sub>x</sub>s<sub>y</sub>) is the covariance of the two
        variables measured in standard units. It has no unit, does not change under positive linear
        transformations, lies in [−1, 1] by the Cauchy–Schwarz inequality, and equals ±1 exactly when
        the points lie on a line. It measures how well a <em>straight line</em> describes the cloud,
        and nothing else: the four Anscombe sets share r = 0.816 and the same lines, and look nothing
        alike.
      </p>

      <h3>6.2 — Regression and the Two Lines</h3>

      <p>
        Minimizing the sum of squared vertical errors gives b = s<sub>xy</sub>/s<sub>x</sub>² and
        a = ȳ − b x̄; minimizing the horizontal errors gives the other line,
        b′ = s<sub>xy</sub>/s<sub>y</sub>² and a′ = x̄ − b′ ȳ. Both pass through the centroid, and they
        differ because they answer different questions: predict Y from X, or X from Y. On Galton's 928
        children, ŷ = 23.94 + 0.646 x and x̂ = 46.14 + 0.326 y, 39° apart.
      </p>

      <h3>6.3 — r Is the Geometric Mean of the Two Slopes</h3>

      <p>
        b · b′ = s<sub>xy</sub>²/(s<sub>x</sub>² s<sub>y</sub>²) = r², and b, b′ and r all have the sign
        of s<sub>xy</sub>, so r = sign(b)·√(b·b′). The lab verifies it on every dataset, to the last
        digits of floating-point arithmetic: on Galton's data 0.6463 × 0.3256 = 0.2105 = 0.4588². The
        identity also explains the geometry: the lines coincide only when |r| = 1, separate as |r|
        falls, and are perpendicular (horizontal and vertical) when r = 0. In standard units both slopes
        equal r, and |r| &lt; 1 is regression toward the mean, which Galton saw in heights and which works
        in both directions.
      </p>

      <h3>6.4 — Independence and Uncorrelation</h3>

      <p>
        Independence factorizes the joint distribution, hence E[XY] = E[X]E[Y] and Cov(X, Y) = 0. The
        converse is false: Y = X² and points on a circle are uncorrelated and completely dependent. In
        the simulation, at n = 200, r averages 0.00 for both, while the χ² test on quartiles rejects
        independence in every sample; for independent data it rejects in about 5% of samples, its
        nominal level. Only for jointly normal variables does ρ = 0 imply independence.
      </p>

      <h3>6.5 — In Practice</h3>

      <ul class="hmw9-list">
        <li><strong>Always plot the data</strong> before trusting r or a regression line.</li>
        <li><strong>r ≈ 0 does not mean "no relation"</strong>, only "no linear relation": look for curves, clusters and rings.</li>
        <li><strong>A regression line is directional.</strong> Use Y on X to predict Y; do not invert it to predict X.</li>
        <li><strong>One point can decide everything</strong> (Anscombe III and IV): check influential observations.</li>
        <li><strong>Correlation is not causation</strong>, as for the association of Homework 6: a common cause or a selection effect can produce r ≠ 0 between variables that do not influence each other.</li>
      </ul>

    </section>
  `;
}
