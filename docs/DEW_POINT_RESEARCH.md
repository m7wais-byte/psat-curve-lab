# Dew-point two-graph workflow: research and method choice

This note records the evidence behind the dew-point workflow added in v19, the numerical comparison on the supplied verification readings, and why each default was chosen. Exact thresholds are in [METHOD.md](METHOD.md#dew-point-two-graph-workflow).

## Sources and what they support

Full texts of the SPE and journal papers below were not accessible from the build environment (paywalls and blocked hosts). Findings are taken from abstracts, publisher pages and search excerpts, and are stated no more strongly than those support.

| Source                                                                                                                                                                                                                                                                                         | Finding used                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whitson & Brulé, _Phase Behavior_, SPE Monograph 20, Ch. 6 ([course copy](https://www.ipt.ntnu.no/~curtis/courses/PVT-Flow/2013-TPG4145/e-notes/PVT-Papers/SPEPBM-Ch6.pdf))                                                                                                                    | In a gas-condensate CCE, total cell volume and liquid volume are recorded from above the dew point downward; the dew point is normally the pressure at which the first liquid is observed in a windowed cell. Supports a liquid-onset Graph 1 and a separate total-volume Graph 2 from the same scan.                                                       |
| Whitson, Fevang & Yang, _Gas Condensate PVT – What's Really Important and Why?_ (IBC 1999, [course copy](https://www.ipt.ntnu.no/~curtis/courses/PVT-Flow/2013-TPG4145/e-notes/GC-Papers/IBC1999paper.pdf))                                                                                    | Very small liquid volumes are difficult to detect and quantify; cell dead volume limits the smallest measurable volume; near-critical fluids can show "tail-like" dropout with little liquid just below the dew point. CCE liquid dropout may be reported against dew-point volume or total volume. Supports a detection limit and an observation interval. |
| Hosein, Mayrhoo & McCain, _Determination of Bubble-Point and Dew-Point Pressure Without a Visual Cell_, SPE Trinidad & Tobago Energy Resources Conf., 2014 ([OnePetro](https://onepetro.org/SPETTCE/proceedings-abstract/14TTCE/14TTCE/D021S007R004/220396))                                   | Liquid condensate volume is hard to measure without a visual cell; an extended Y-function on total-volume data gave dew points within about ±2 % of visual observation for two gas systems. An alternative method, not adopted here (it needs a full total-volume scan and is itself validated on two systems only).                                        |
| Hosein, _Determination of Dew Point Pressure With and Without a Visual Cell_, Pet. Sci. Technol. 32(10) ([publisher](https://www.tandfonline.com/doi/abs/10.1080/10916466.2011.627903))                                                                                                        | Visual observation remains the reference against which graphical dew points are judged. Supports the optional visual dew-point comparison.                                                                                                                                                                                                                  |
| US 8,380,446, _System and method for determining the phase envelope of a gas condensate_ ([USPTO](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8380446))                                                                                                                   | Conventional PVT cells become challenged for fluids with less than about 1–2 % liquid by volume. Supports treating the first readings after onset as the least reliable and allowing an instrument threshold.                                                                                                                                               |
| Fritsch & Carlson (1980), _Monotone piecewise cubic interpolation_, SIAM J. Numer. Anal. 17(2) 238–246, [doi:10.1137/0717021](https://doi.org/10.1137/0717021); [SciPy PchipInterpolator](https://docs.scipy.org/doc/scipy-1.1.0/reference/generated/scipy.interpolate.PchipInterpolator.html) | A monotone (PCHIP) cubic does not overshoot monotone data. Used only as a comparison for Graph 2.                                                                                                                                                                                                                                                           |
| [Penn State PNG 520 — retrograde phenomenon](https://courses.ems.psu.edu/png520/m4_p3.html)                                                                                                                                                                                                    | Retrograde liquid first appears as pressure falls below the upper dew point. The workflow is limited to that boundary.                                                                                                                                                                                                                                      |

A second check against a published CCE with a visually observed dew point is described in [Published-dataset check](#published-dataset-check) below.

## Graph 1 — liquid volume vs pressure

### Methods compared on a synthetic dataset

The project owner's verification readings reproduced the expected four-point Psat and cell volume, but they are laboratory data and are **not committed**. The comparison below uses a synthetic dataset with the same shape (also used in `test/dew.test.cjs`): last zero at 4100 psi; positive liquid readings (4000, 118.6), (3900, 231.4), (3800, 372.9), (3700, 521.7) µL; total cell volumes 71.2385 mL at 4100 psi and 73.0512 mL at 4000 psi. With four positive readings a five-point fit cannot be calculated.

| Method                                        | Psat (psi)  | Cell volume (mL) | Inside 4000–4100 interval | Note                                                                               |
| --------------------------------------------- | ----------- | ---------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| Line, first 3 positive readings               | 4089.51     | 71.4286          | Yes                       | Fit sensitivity window                                                             |
| **Line, first 4 positive readings (default)** | **4080.34** | **71.5948**      | **Yes**                   | Default                                                                            |
| Line, first 5 positive readings               | —           | —                | —                         | Not available: four positive readings                                              |
| Line, readings 2–4 (onset reading dropped)    | 4058.58     | 71.9893          | Yes                       | Effect of a detection limit or flag that removes the 4000 reading                  |
| Quadratic, first 4 readings                   | 4120.92     | —                | **No (above 4100)**       | One residual degree of freedom; intercept contradicts the zero reading at 4100 psi |

Fit sensitivity between the 3- and 4-point windows: **9.2 psi**.

### Findings

- **Curvature.** Successive liquid increments grow (113, 142, 149 µL per 100 psi), the convex "tail-like" shape described by Whitson et al. A straight line through readings further from onset therefore extrapolates to a lower pressure (3 → 4 points: −9.2 psi). A shorter window is closer to onset but rests on fewer, smaller and less reliable volumes.
- **Nonlinear fit rejected.** A quadratic through the same four points has a higher R² by construction but puts the zero-liquid intercept at 4120.9 psi, 21 psi above a measured zero reading, with only one residual degree of freedom. A higher R² is not a reason to select it. The linear fit remains inside the observation interval.
- **Noisy early readings.** Changing the first positive reading by ±10 µL moves the 4-point estimate by about ±7 psi and the 3-point estimate by about ±10 psi. Four points reduce the leverage of one noisy onset reading compared with three, which is why four is the default and three the minimum.
- **Pressure step.** With 100 psi steps the observation interval is 100 psi wide and the extrapolation spans 80 psi beyond the first positive reading. Coarser steps lengthen the extrapolation and widen the interval; the interval is shown on the graph so the user can see how much the line is extrapolated.
- **Detection limit.** A reading at or below the instrument threshold is treated like a zero reading. If a limit of 150 µL removed the 4000 psi reading, the estimate would move to 4058.6 psi (−21.8 psi). The limit is user-entered and documented in the export.
- **Confidence interval not reported.** A t-based interval for the x-intercept with 2 degrees of freedom would be about ±48 psi, but the residuals are systematic (curvature), not independent random errors, so the statistical assumptions do not hold. The tool reports **fit sensitivity**, not a confidence interval.

### Decision

Keep the local least-squares line through the first four reliable positive readings after onset (three if only three exist), Pdew = −b/m. Require a negative slope and an intercept above every fitted reading, show the observation interval, flag estimates outside it, and show the 3/4/5-point fit sensitivity. An isolated positive reading above the sustained onset (fewer than three consecutive positive readings) is not used and is flagged.

## Graph 2 — pressure vs total cell volume

### Comparison

| Approach                                                        | Synthetic test set (4100 / 4000 psi bracket)                                        | Example data in the app         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------- |
| Linear between nearest bracketing readings (default)            | 71.5948 mL                                                                          | 70.3374 mL                      |
| PCHIP through up to 5 + 5 readings                              | Not computable: two total volumes (PCHIP with two points is the same straight line) | 70.3063 mL (−0.031 mL, −0.04 %) |
| Illustration only: V = a + b/P through the two bracket readings | 71.5878 mL (−0.007 mL, −0.010 %)                                                    | —                               |

### Findings

- Total cell volume changes slope at the dew point, because liquid forms below it. A smooth cubic through points on both sides assumes a continuous derivative across that break, which is physically wrong at exactly the pressure of interest. The straight segment uses only the two measurements that bracket Pdew.
- For ~100 psi steps the difference between the straight segment and a curved interpolant is a few hundredths of a millilitre (≈ 0.01–0.04 %), much smaller than the effect of the Pdew estimate itself (9 psi of fit sensitivity moves the cell volume by about 0.17 mL).
- With sparse, uneven or noisy readings, a smooth curve depends on readings far from Pdew and can bend between them. Linear interpolation is reproducible by hand from two table rows.

### Decision

Use the measured volume at an exact pressure match, otherwise linear interpolation between the two nearest valid bracketing readings. The chart joins measured points with straight segments and highlights the segment used; the Pdew and Vdew guides meet that segment exactly. The PCHIP value is reported in the text as a comparison only and is not drawn.

## Published-dataset check

Source: [SLB/DBR gas-condensate PVT study for Encana (Duvernay), report 2012-10037190](<https://manual.pvt.whitson.com/files/Duvernay-PVT-Data/SLB-Gas-Condensate-SEP-REC-Sample%20(2.08-2.09).pdf>), Table 17 (CCE of the bottomhole fluid at 106 °C, p. 33). The report states that the dew point, **4,661 psia**, was determined by visual observation in a windowed PVT cell (p. 50), so it is an independent reference for Graph 1. The table is not copied into this repository.

Liquid is reported as % Vliq/Vsat (proportional to liquid volume, so the zero-liquid intercept is unchanged) and as % Vliq/Vtot; total volume is reported as relative volume Vtot/Vsat. The fit uses only readings below the dew point; the 4,661 psia row is the visual observation itself and removing it does not change Psat.

| Graph 1 fit                    | Psat (psia) | Psat − visual           |
| ------------------------------ | ----------- | ----------------------- |
| First 3 points                 | 4,643.4     | −17.6 psi (−0.38 %)     |
| **First 4 points (default)**   | **4,630.9** | **−30.1 psi (−0.65 %)** |
| First 5 points                 | 4,625.8     | −35.2 psi (−0.76 %)     |
| Default, liquid as % Vliq/Vtot | 4,637.4     | −23.6 psi (−0.51 %)     |

- The default estimate lies inside the observation interval (first positive reading 4,601 psia to the zero reading at 4,661 psia). Fit sensitivity across windows is 17.6 psi.
- All windows fall slightly below the visual dew point and longer windows fall lower, which is the bias expected from convex ("tail-like") dropout near onset (see Findings above).
- **Graph 2:** relative volume at the default Psat is 0.9955 Vtot/Vsat, but the app flags the bracket for review. The published relative volume is not monotonic around the dew point (below 1.000 at 4,601 psia, back near 1.000 at 4,500 psia), so the cell volume at Psat should not be used without reviewing those rows. The cause cannot be determined from the table.
- The same table imported through the app (CSV → column detection) gives the same Psat (4,630.91 psia) and the same flag; total volume is labelled Vtot/Vsat.

This is one fluid. It shows the method behaves as intended on a real visual-cell CCE; it does not establish general accuracy.

## Charts

- **Graph 1** has a dew-point view (fit window, observation interval and intercepts) and a full-range view. Zero / below-limit readings are diamonds on the zero line; fit points are filled; other measured points are open; flagged points are crosses; the fit is solid over the selected readings and dashed to zero; the 3- and 5-point sensitivity fits are dotted and can be hidden.
- **Graph 2** has a dew-point window (up to five distinct pressures each side) and a full-scan view.
- Both charts are drawn at the container width (320–900 px) so text stays readable on phones; the legends are HTML below each chart. Checked in Chromium at 1440 × 900 and 390 × 844 with no horizontal page scroll.
