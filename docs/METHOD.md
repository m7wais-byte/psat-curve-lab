# Fitting method and equations

This document describes the current implementation, not a proposed universal thermodynamic method. The numerical source is `public/engine.js` and exports `parse`, `fit`, `analyze`, `autoAssign`, `deepFit` and `yFunction` through `PV` in the browser or CommonJS in Node.

## Physical context

The intended input is an equilibrated, constant-temperature P–V expansion/compression segment with unchanged overall composition. A bubble boundary separates a liquid from a liquid–gas region; a dew boundary separates a gas from a gas–liquid region. An upper retrograde dew point can be reached by reducing pressure. A lower dew boundary has a different phase arrangement.

Dew points of gas condensates usually show only a weak break in the P–V data, because the liquid that first appears occupies very little volume. In laboratory practice the dew point is normally confirmed by visual observation in a windowed (visual) PVT cell. A graphical Pd from this tool should therefore be treated as supporting evidence, not as a standalone determination. Bubble points of oils usually show a clearer break.

The user supplies the intended phase interpretation. The tool does not solve phase equilibrium, calculate a phase envelope, infer composition, confirm fluid phases, or correct measurements for temperature. Recording an increasing pressure path does not reverse the axes or change the fitted equations.

References for physical interpretation:

- [Penn State: Phase Behavior of Natural Gas and Condensate Fluids](https://courses.ems.psu.edu/png520/m12_p2.html)
- [SLB: Dewpoint](https://glossary.slb.com/en/terms/d/dewpoint)

## Point groups and coordinate normalization

Each measurement has `{id, p, v, group}`. `group` is `high`, `low` or `none`. Only selected points determine either fit. Points assigned to neither branch remain visible.

Across all selected points:

```text
V₀ = minimum selected volume
S  = maximum selected volume − V₀
z  = (V − V₀) / S
```

A zero volume span is rejected. High-pressure selected volumes must all precede low-pressure selected volumes: `max(V_high) < min(V_low)`. This is a constraint of the current model, not a general definition of a phase boundary.

## Independent least-squares regression

The default degree is 2:

```text
P_high(z) = a_h + b_h z + c_h z²
P_low(z)  = a_l + b_l z + c_l z²
```

Degree 1 omits the quadratic coefficient. Each branch has its own degree: `analyze(points, degree)` accepts one number for both branches or `{high, low}`, for example a straight high-pressure (single-phase) trend with a quadratic low-pressure trend. The degrees change only which terms each branch fits; the regression, intersection and screening below are otherwise identical. The result records `degrees: {high, low}`, and `degree` is the shared degree or `null` when they differ. For each branch, the objective is:

```text
RSS = Σ [P_i − P_fit(V_i)]²
```

With row vector `X_i = [1, z_i, z_i²]`, the implementation builds `XᵀX` and `XᵀP`, then solves the normal equations with Gauss–Jordan elimination and partial pivoting. A pivot magnitude below `1e−12` is treated as singular.

This is ordinary, unweighted least squares. It minimizes vertical **pressure** residuals, treats volume as the independent coordinate, and does not model error in both coordinates. Normalization helps conditioning but does not eliminate numerical sensitivity. A QR/SVD or errors-in-variables implementation would be a future numerical change requiring separate validation.

Minimum selection requirements:

| Shape               | Points per branch | Distinct volumes per branch |
| ------------------- | ----------------- | --------------------------- |
| Straight / degree 1 | At least 3        | At least 2                  |
| Curved / degree 2   | At least 4        | At least 3                  |

The requirement applies per branch, using that branch's shape. The curves are independent and are not constrained to join at a selected data point. When one branch is straight, the difference polynomial in the intersection step has a quadratic term only from the other branch.

## Intersection

Subtract the branch polynomials:

```text
A = c_h − c_l
B = b_h − b_l
C = a_h − a_l
A z² + B z + C = 0
```

Near-zero leading coefficients are handled as a linear equation using a coefficient-relative tolerance of `1e−10 × max(1, |A|, |B|, |C|)`. The quadratic uses a cancellation-resistant form:

```text
q = −0.5 [B + sign(B) sqrt(B² − 4AC)]
z₁ = q / A
z₂ = C / q
```

The implementation handles the `q = 0` case separately. Roots are converted back to volume:

```text
V_sat = V₀ + S z
P_sat = P_high(V_sat)
```

Here `P_high` is evaluated at the corresponding normalized volume internally.

### Root screening

Let `gap = [max(V_high), min(V_low)]`. Analysis considers nonnegative-pressure crossings in the gap or within **8% of S** outside either gap end. If any roots lie within the gap, those roots are preferred. "Within the gap" includes a tolerance of `1e−9 × S` at both ends, so a crossing exactly at a selected end point is not misreported as extrapolated because of floating-point rounding. There must be exactly one remaining root.

The pressure derivative and predicted pressure are checked at the ends of each fitted-plus-extended interval. The derivative is linear for quadratic models, so endpoint checks establish its sign throughout that interval. A branch that reverses direction or predicts negative pressure over that interval does not produce an accepted crossing.

A crossing outside the gap is reported with an extrapolation warning. Nearly parallel trends are flagged when:

```text
|slope_high − slope_low| < 0.05 × max(|slope_high|, |slope_low|, 1e−10)
```

When both conditions apply, both warnings are reported together. These thresholds are implementation choices; they have not been calibrated as laboratory acceptance criteria. A flagged intersection can still appear in the results. No confidence probability is assigned.

## Deep automatic selection

`deepFit(points, degree, progress)` (degree as in `analyze`: one number or `{high, low}`) returns assignments and an auditable search summary. `autoAssign` is a compatibility wrapper returning only those assignments. Selection runs on Plot graph and **Deep fit**. It changes membership, not the regression equations above.

### Permitted selections and objective

- Exactly zero-pressure readings remain unassigned for review; zero gauge pressure can be real. Sort nonzero readings by volume and then numeric point ID.
- Keep at least `degree + 3` points in each branch, using that branch's degree: five for quadratic or four for linear. At most `floor(0.25 × n)` nonzero readings may be excluded overall. The minimum input is therefore the sum of the two branch minimums: 10 curved/curved, 9 mixed or 8 straight/straight readings. `minimumPerBranch` in the summary is one number when both minimums match and `{high, low}` otherwise. The previous heuristic's per-region 80% count/span rules no longer apply.
- Every retained high-region volume precedes every retained low-region volume. Exclusions may be anywhere, including region interiors and endpoints.
- Use the same `analyze` safeguards as the displayed fit: distinct-volume requirements, supported unique crossing (preferring roots in the gap), nonnegative/decreasing fitted branches and the 8% selected-span root allowance. Candidates rejected by the displayed analysis cannot win the search. A warning, such as extrapolation or nearly parallel trends, remains visible if present.
- Both branch R² values must be defined. A constant-pressure branch has undefined R² and cannot win an R² optimization; it remains available for manual analysis.
- Maximize `min(R²_high, R²_low)` first, then `(R²_high + R²_low)/2`, then retained count. Differences no larger than `1e−12` are numerical ties. A final lexicographic group-key comparison makes tied results deterministic. This prioritizes the weaker branch rather than letting a strong high-pressure trend mask a poor low-pressure trend. There is no adjusted-R² or exclusion penalty; the count limits are hard constraints.

### Exhaustive mode: up to 20 nonzero readings

Enumerate every exclusion subset within the allowed count, then every ordered split of its retained readings meeting the branch minimums. This compares every permitted assignment. `complete: true` means the numerical optimum within these model, count, ordering and crossing constraints, to the stated tie tolerance. It does not mean a universal physical optimum or that every conceivable curve was considered.

### Bounded mode: 21–500 nonzero readings

Use deterministic multiple starts and beam refinement; a global maximum is not guaranteed:

1. Seed every split with gap sizes in `{0,1,2,4,8,16,32,64,floor(0.25 × n)}` that fit the count constraints.
2. Keep a beam of the best 16 numerically fitted candidates, including unresolved crossings so intermediate steps can reach a supported one. Only candidates accepted by `analyze` can become the returned result.
3. Explore single-point exclusions, restorations and changes of branch. For at most 80 readings, try each point. Above 80, inspect each branch's 12 largest absolute residuals, first/last two points, and 12 excluded readings closest to that branch's curve. Reject invalid count/order assignments.
4. Retain the best 16 beam states for up to 24 rounds. Stop if the beam is unchanged, 30,000 unique count-valid candidates have been examined, or the best lower-branch R² reaches `1 − 1e−12`.
5. Attempt compatible point restorations from the best result while the evaluation budget remains, up to the exclusion limit in passes. This recovers good readings omitted by wide bend-gap seeds.

The summary records mode, exhaustive completion, candidates examined/accepted, budget, minimum branch count, exclusion cap, zero/nonzero counts and winning scores. Progress is emitted every 256 examined candidates. A dedicated Web Worker runs the search in supported browsers; Stop terminates it. Manual edits, trend-shape or test-context (phase, boundary, pressure path) changes and new data invalidate in-flight results. Unit and temperature changes only relabel values, so they keep a running search and its metadata. Browsers without workers use a synchronous compatibility path. No candidate results in a manual-review message without replacing an existing selection. Successful manual requests are undoable. JSON exports include search metadata until the selection, trend shape or test context is edited.

R² is evaluated on selected points: excluding measurements can increase it without improving true Psat accuracy. Exclusions are fitting choices, not proof of instrument errors or phase identity. Laboratory validation and independent phase observations remain necessary.

## Fit measures

For each branch:

```text
RMSE = sqrt(RSS / n_branch)
R²   = 1 − RSS / Σ(P_i − mean(P))²
```

RMSE is in pressure units and uses `n_branch`, not residual degrees of freedom. R² is reported as undefined when the total sum of squares is at most `1e−20`. It is not a confidence percentage, and a high value can coexist with a sensitive or biased intersection.

## Bubble-point Y-function check

`yFunction(points, result, atmosphere)` is an independent cross-check for bubble-point cases. It does not change the selections, fits or the graphical result. For each selected low-pressure (two-phase) point and a trial bubble pressure `Pb`:

```text
Y = (Pb − P) / (P_abs · (V / Vb − 1))
P_abs = P + atmosphere
```

`Pb − P` is the same in gauge or absolute pressure; the denominator needs absolute pressure. `atmosphere` is 0 for absolute input. For gauge input the application adds one standard atmosphere (14.696 psi, 1.01325 bar, 101.325 kPa or 0.101325 MPa); this is an assumption, not the laboratory's measured barometric pressure. `Vb` is the volume on the fitted high-pressure (single-phase liquid) trend where it equals `Pb`, found by bisection between the first high-pressure volume and the first low-pressure volume. `Y` is dimensionless, so pressure and volume units cancel.

For a correct `Pb`, `Y` is expected to be close to a straight line in pressure; a wrong `Pb` bends `Y`, most strongly for the points nearest `Pb`. Linearity is measured as the RMSE of an unweighted least-squares line `Y = a + b·P` divided by the mean `Y` (scale-free).

- Trial `Pb` is limited to the physical bracket between the highest selected low-pressure reading and the lowest selected high-pressure reading. This keeps the same points in every trial.
- 400 equal steps across the bracket are evaluated, then golden-section refinement runs for 80 iterations between the neighbouring steps. A trial is skipped if `Vb` cannot be bracketed on the high-pressure trend or any `Y` is not positive and finite.
- The result reports the most linear `Pb`, its `Vb`, line coefficients and `Y` values, the same measure at the graphical intersection, the bracket, and whether the minimum lies at a bracket edge (unresolved).
- At least 4 low-pressure points are required, and every high-pressure reading must lie above every low-pressure reading.

Points just below `Pb` have small `V/Vb − 1`, so their `Y` values are sensitive to volume error. The check assumes the low-pressure branch is the two-phase region of a bubble-point expansion; it is not applied to dew points. Like the graphical method, it is not validated against laboratory references. A difference between the two estimates is a reason to review the selection and data, not proof that either is correct.

## Dew point: two-graph workflow

Selecting **Dew point** replaces the branch-intersection workspace with a dedicated workflow (`public/dew.js`, numerical functions `parseTable`, `detectColumns`, `dewPointFit`, `dewVolume`, `pchip` and `scanType` in `public/engine.js`). The bubble-point workflow above is unchanged. Research, sources and the comparison of alternatives are in [DEW_POINT_RESEARCH.md](DEW_POINT_RESEARCH.md).

### Data

- A delimited table with a header row. The delimiter is tab, then comma, then semicolon, from the first line; with any of these, empty cells stay **blank** (`null`) and are never read as zero. Whitespace-separated tables cannot hold blank cells. Text that is not a plain decimal is invalid and ignored. At most 2,000 rows.
- Column roles are guessed from header words and can be changed: pressure, liquid volume raw/corrected, total cell volume raw/corrected, temperature, run/test ID, test type/stage, source row ID. A header naming a relative volume (for example `Relative Vol` or `Vtot/Vsat`) is treated as a total-volume column. A liquid or total column without "corrected"/"adjusted" is treated as the raw (as-reported) column. Without a header, columns are assumed to be pressure, liquid, total; volume units not found in headers are shown as assumed until the user confirms them, and an unidentified scan type is flagged until the user confirms it is a constant-composition scan.
- One run is analysed at a time. Rows keep their source line number; a mapped row-ID column supplies the displayed label.
- Units are read from header labels (`psia`, `psig`, `psi`, `bar`, `kPa`, `MPa`; `µL`/`uL`, `mL`, `cc`, `cm³`, `%`) and only label values. A relative total-volume header selects the dimensionless unit **Vtot/Vsat** (relative to the dew-point volume); Graph 2 then reads relative volume at Psat. A plain `psi` (or `bar`) label is shown as **basis not confirmed** until the user selects absolute or gauge. Pdew is reported on the same basis as the input; no conversion is made.
- Each graph has its own volume basis. The default is **corrected** when the mapped corrected column has at least one valid reading in the selected run, otherwise raw. The whole graph uses that one column.
- Scan type comes from the test-type column, else the run label: `CCE`, `CME`, `constant composition/mass`, `saturation scan`, `original` or `pre-depletion` → saturation scan; `CVD`, `depletion` or `constant volume` → depletion stage; otherwise unknown (the user is asked to confirm). A depletion run is not analysed; if every run is a depletion stage, the user is told that the original CCE or pre-depletion scan is required. Reported Pdew and Vdew can be entered and are shown separately, never used in the calculation.
- Temperature: if the selected run's temperature range exceeds **0.5** (in the data's own unit), it is flagged as not isothermal. This threshold is an implementation choice.
- The workflow covers the **upper (retrograde)** dew point. With the lower boundary selected, no estimate is made.

### Graph 1 — liquid volume (Y) vs pressure (X)

1. Readings with a valid pressure are ordered by decreasing pressure (depressurization), ties in source order.
2. Each liquid reading is: flagged (operator exclusion), blank, invalid (non-numeric or negative), zero (exactly 0), at/below the detection limit (`0 < V ≤ limit`), or positive (`V > limit`). The detection limit defaults to 0.
3. **Onset** is the first positive reading followed by two more positive readings among the numeric, unflagged readings. Positive readings above onset are not used and are flagged as isolated. The **last zero** is the nearest zero/below-limit reading above onset; the **first positive** is the onset reading.
4. **Eligible** readings run from onset down to, not including, the next zero/below-limit reading.
5. Default fit: the first **4** eligible readings, or 3 if only 3 exist (selectable 3, 4 or 5). Manual selection may use any positive readings. At least **3 distinct pressures** are required.
6. Ordinary least squares, liquid residuals:

```text
V_liq = m·P + b          Pdew = −b / m
```

7. The result is suppressed, with the reason shown, unless `m < 0` and `Pdew > max(P_fit)`.
8. Observation interval `[P_firstPositive, P_lastZero]`. An estimate above the last zero or below the first positive (relative tolerance 1e−9) is flagged for review. A missing end is named.
9. **Fit sensitivity**: separate fits to the first 3, 4 and 5 eligible readings where available, with the rows used and the spread of valid estimates. It is not a confidence interval; none is reported because near-onset residuals are systematic rather than independent random errors.

### Graph 2 — pressure (Y) vs total cell volume (X)

1. Readings with a valid pressure and a positive numeric volume in the chosen column are used; others are listed as missing.
2. Readings at the same pressure are a duplicate level. Identical volumes (relative 1e−12) merge. Conflicting volumes need a rule — first, last or mean; with the default "ask", a conflict in the displayed window makes Vdew unavailable.
3. Displayed window: up to **5** nearest distinct pressures above Pdew and 5 below, with the count on each side.
4. If a level equals Pdew (relative tolerance 1e−9), its measured volume is used. Otherwise, with the nearest levels `P_hi > Pdew > P_lo`:

```text
Vdew = V_hi + (V_lo − V_hi) · (P_hi − Pdew) / (P_hi − P_lo)
```

Pdew is used at full precision; only displayed values are rounded. Without a level on both sides and no exact match, Vdew is unavailable.

5. `V_lo ≤ V_hi` across the bracket is flagged as an unexpected trend; any non-decreasing volume step with rising pressure in the window is flagged too.
6. The chart joins measured levels with straight segments, highlights the bracket segment and draws the Pdew/Vdew guides to the calculated point, which lies on that segment. A Fritsch–Carlson PCHIP value through the displayed window is reported as a comparison only.

## What is not implemented

- Calibrated confidence intervals, uncertainty propagation or intersection sensitivity analysis.
- Automatic model selection between line, quadratic and spline models.
- Peng–Robinson, compressibility-based phase detection or other thermodynamic analysis. The Y-function above is a check only; it does not smooth or replace the measured two-phase volumes.
- Instrument calibration, pressure-basis conversion, unit conversion or temperature correction.
- General curve shapes with increasing equilibrium P(V), overlapping fitting regions, or multiple resolved intersections.

See [VALIDATION.md](VALIDATION.md) for the validation plan and [REVIEW.md](REVIEW.md) for the release review.
