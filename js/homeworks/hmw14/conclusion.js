/*
 * Statistics-Lab — Homework 9.2 (internal folder: hmw14)
 * Section 05 — Conclusions (static text; the numbers are those of the
 * bundled datasets)
 */

export function renderHmw14Conclusion() {
  return `
    <section class="panel" id="hmw14-conclusion" aria-labelledby="hmw14-conclusion-title">

      <div class="panel-label">05 / CONCLUSIONS</div>

      <h2 id="hmw14-conclusion-title">R² Belongs to the Model, r Belongs to the Data</h2>

      <h3>5.1 — The Parabola</h3>

      <p>
        Least squares with y = a + bx + cx² gives three normal equations, XᵀXβ = Xᵀy, with a unique
        solution when the data contain at least three distinct x. The residuals are then orthogonal to
        1, x and x². Solving on standardized x avoids the ill-conditioning of raw powers (condition number
        2·10¹³ on Galton's data, 6 after standardizing).
      </p>

      <h3>5.2 — R² and r²</h3>

      <div class="hmw4-table-wrap">
        <table class="hmw4-table hmw9-table hmw14-readings">
          <caption>The bundled datasets: R² of the line (r²) and of the parabola.</caption>
          <thead>
            <tr><th scope="col">Dataset</th><th scope="col">r²</th><th scope="col">R² parabola</th><th scope="col">Adjusted R² line · parabola</th><th scope="col">Reading</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Galton</th><td>0.2105</td><td>0.2144</td><td>0.2096 · 0.2127</td><td>Essentially linear; a tiny curvature</td></tr>
            <tr><th scope="row">Anscombe I</th><td>0.6665</td><td>0.6873</td><td>0.6295 · 0.6092</td><td>Linear and noisy: the gain is noise</td></tr>
            <tr><th scope="row">Anscombe II</th><td>0.6662</td><td>0.999999</td><td>0.6292 · 0.999999</td><td>A parabola, missed by the line</td></tr>
            <tr><th scope="row">Anscombe III</th><td>0.6663</td><td>0.6847</td><td>0.6292 · 0.6059</td><td>A line with an outlier: no curvature to find</td></tr>
            <tr><th scope="row">Anscombe IV</th><td>0.6667</td><td>—</td><td>0.6297 · —</td><td>Two distinct x: the parabola is not determined</td></tr>
          </tbody>
        </table>
      </div>

      <p class="hmw14-gap">
        For every least-squares fit with an intercept, SST = SSR + SSE and R² = r(y, ŷ)². For a line,
        ŷ is linear in x and R² = r(x, y)². For a parabola, R² ≥ r², with equality if and only if the
        fitted curvature ĉ is zero, which happens exactly when the residuals of the line are
        uncorrelated with x². The gain is R² − r² = (1 − r²)·r²<sub>p</sub>, where r²<sub>p</sub> is the
        share of the line's unexplained variance that x² explains.
      </p>

      <h3>5.3 — Differences, and How to Use R²</h3>

      <ul class="hmw9-list">
        <li><strong>R² has no sign and is not symmetric</strong> for a parabola; it is a property of the fitted model as much as of the data.</li>
        <li><strong>R² never decreases</strong> when a term is added: compare models with the adjusted R², which on Anscombe I and III prefers the line.</li>
        <li><strong>A high r² does not prove linearity</strong> (y = x² on [0, 10] has r² = 0.936), and r = 0 does not exclude a perfect relation (y = x² on [−5, 5]).</li>
        <li><strong>Always look at the residuals</strong>: a curved pattern in the residuals of the line is the visible sign that a parabola is needed.</li>
      </ul>

    </section>
  `;
}
