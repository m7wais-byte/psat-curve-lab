# Changelog

## Unreleased — Headerless dew-point tables

- Volume units that are not in the column headers are no longer assumed silently: a notice names the assumed units (µL / mL by default) with **Confirm units**; choosing a unit also confirms it.
- An unidentified scan type can be confirmed with **Confirm CCE scan** instead of staying flagged. Confirmations are recorded in the analysis details and JSON export and reset when a new table is read.
- The status line counts every item to review, matching the "Review flags" status.
- The dew-point data card scrolls with the page, so the column mapping is always reachable (it was pinned and taller than the window).

## Unreleased — Relative total volume and published-dataset check

- Dew point: total volume can be relative to the dew-point volume (**Vtot/Vsat**, dimensionless). Headers such as `Relative Vol` or `Vtot/Vsat` are mapped to the total-volume column and select this unit; Graph 2, the result strip and both reports label it accordingly instead of mL.
- Documented a check against a published SLB gas-condensate CCE with a visually observed dew point (4,661 psia): default four-point Psat 4,630.9 psia (−0.65 %). See `docs/DEW_POINT_RESEARCH.md`. Numerical methods unchanged.

## Unreleased — Usability review

- Bubble-point P–V chart is drawn at its real width below 700 px (square grid, 4 × 5 divisions, readable ticks and axis titles, Psat label at the top right with a leader line). Desktop drawing, calculation and the A4 report are unchanged.
- Each analysis keeps its own case name. The field is labelled "Case name · bubble point / dew point" and notes the other analysis's case; reports and JSON exports use the name stored with their analysis.
- "3. Adjust fit" is now "Adjust fit" under "3 · Results & graphs", matching the step bar (1 Analysis type → 2 Data → 3 Results & graphs → 4 Print report).
- Dew-point tests and the research comparison now use a synthetic dataset with the same regression cases; laboratory verification readings are not committed.

## Unreleased — One tool, two modes

- Bubble point and dew point now share one layout: data on the left, the case row with **Print report** / **Save PDF** in the same place, the Psat result strip, warnings next to the result with an action, the graphs, then 3. Adjust fit.
- Both modes label the primary result **Psat · Bubble point / Dew point** and use the report number format on screen (psi to 0.01, volume to 0.0001). Bubble-point numbers are unchanged.
- Dew point: one chart card with Graph 1 and Graph 2, each with a one-sentence explanation and a live caption; charts restyled to the bubble-point grid, typography and markers; routine settings in 3. Adjust fit; sensitivity, manual selection and diagnostics in a collapsed Analysis details; column mapping opens only when the import needs it.
- Shared A4 report for both modes, as print preview and native vector PDF. Dew reports show Psat, cell volume at Psat, both graphs, the columns used and any result-affecting warning; an unavailable value is replaced by its reason. "Include analysis details" (both modes, off by default) adds R²/Y-function (bubble) or a details page (dew).

## Unreleased — Dew-point two-graph workflow

- Dew point now uses a dedicated workflow: Graph 1 estimates Pdew from the zero-liquid intercept of a local line through the first four positive readings after onset; Graph 2 reads the total cell volume at Pdew by linear interpolation between the bracketing readings.
- Multi-column table import with column mapping, raw/corrected selection per graph, run selection, blank-versus-zero handling, unconfirmed `psi` basis, temperature-variation and CVD-only checks, duplicate-pressure rules and an observation interval.
- Fit sensitivity (3/4/5 points), optional visual dew point and reported values, dew-point and full-range chart views, SVG and JSON export.
- Bubble-point workflow unchanged. Research and method comparison in `docs/DEW_POINT_RESEARCH.md`.

## Unreleased — Point number visibility

- Added Show point numbers beside Show fit ranges.
- Applied the setting to the main graph, detail panel, SVG, printed report and PDF; recorded it in analysis JSON.
- Kept measured points, point-table IDs and numerical results unchanged.

## Clear report measurements

- Enlarged the PDF overview by compacting the report header and case details.
- Drew larger, white-separated measurement markers above the fitted curves; excluded readings are hollow crossed circles.
- Numbered points by input row for cases with up to 32 measurements, consistently in the overview and detail panel.
- Kept all measurements visible in dense cases without adding crowded number labels.

## Graph navigation and PDF curve rendering

- Added always-visible Move/zoom, cursor-anchored wheel zoom, drag panning and Fit all recovery.
- Bounded gesture zoom/pan and preserved fitting results during navigation.
- Changed native PDF curves to explicit continuous clipped paths, outside marker clipping state.
- Included fitted pressure samples in report bounds and labelled the low-pressure detail curve.

## Unreleased — Automatic site publishing

- Added `.github/workflows/publish.yml`: every push to `main` runs `npm run verify` and, if it passes, publishes `public/` to the `gh-pages` branch served by GitHub Pages (`scripts/publish-pages.sh`). Unchanged files produce no commit. It can also be run manually.

## Report preview from live code

- The A4 report preview (HTML and PDF) is now generated from the live report code with `npm run preview`, so it includes the intersection detail panel and can no longer drift from real reports. A test fails if the committed preview is stale.
- Replaced the separate Python/ReportLab preview generator; ReportLab is no longer needed.
- Fixed the narrow report graph label, which still read "Psat" with two decimals instead of Pb/Pd with unit-appropriate digits.

## Unreleased — Review fixes, per-branch shapes and Y-function check

Numerical method:

- A crossing exactly at a selected end point is no longer misreported as extrapolated (gap tolerance `1e−9 × S`).
- Extrapolated and nearly parallel warnings are reported together instead of one replacing the other.
- Each branch can use its own trend shape (straight or quadratic); minimum counts and Deep fit limits follow each branch.
- Added a bubble-point Y-function cross-check: the Pb that makes Y most linear, its Vb, and the same measure at the graphical Pb. It never changes the graphical result.
- Data input: parse error line numbers match the pasted text; common headers such as `P (psig), V (cc)` are accepted; only plain decimal numbers are accepted (hexadecimal and `Infinity` are rejected).

Interface and reports:

- Fixed the black filled area under the intersection leader lines on the graph.
- Unit and temperature changes no longer cancel a running Deep fit or drop its record.
- Points left out by Deep fit are listed and marked (⊗) on the graph, legend and table, and exported.
- Graph and report axes use round tick steps on square grids; zoom and focus keep round values.
- Reports show Pb or Pd, trend shape, points used, unit-appropriate pressure digits and (bubble points) the Y-function check. The PDF pressure axis title is no longer clipped, and the printed report no longer spills onto a second page.
- Small fixes: status colour reset, custom zoom kept when presentation ends, tidy axis-limit inputs, readable Y-function chart on phones.
- Documentation notes that dew points are normally confirmed visually and that a graphical Pd is supporting evidence.
- The A4 report preview files match the live reports.

The method remains exploratory and is not validated against laboratory reference data.

## Clearer fitted curves

- Strengthened curve strokes and orange contrast, reduced grid emphasis, and used filled fitted-point markers in reports.
- Added a separate intersection/low-pressure detail panel with labelled zoomed axes on screen, SVG export and A4 HTML/PDF reports.
- Kept every measurement in the overview and numerical fitting unchanged.

## Deep fit

- Replaced the local adjusted-R² heuristic with exhaustive permitted-selection search for up to 20 nonzero readings.
- Added bounded multi-start beam search for larger cases, with clear search-scope disclosure.
- Prioritized the weaker branch R², then mean R² and retained count.
- Added a dedicated worker, progress, Stop and stale-result protection.
- Included search metadata in JSON exports and preserved manual editing/Undo.

## Automatic fit selection

- Added individual point exclusion/restoration search within automatic branch selection.
- Balanced adjusted R² for both branches with point and volume coverage.
- Retained visible excluded readings, manual editing, Undo and intersection safeguards.
- Automatic suggestions require 10 points for curved or 8 for straight trends.

## Header and pressure units

- Added the vector VAPS logo to the main header.
- Combined pressure unit and basis into one selector, including psig and psia.
- Kept unit/reference metadata in reports and JSON exports.

## A4 case reports

- Integrated the approved vector VAPS A4 layout with current edited measurements and fits.
- Added separate Print and direct Save as PDF actions.
- Preserved excluded points, both R² values, separate summary fields and the combined graph annotation.
- Kept numerical fitting unchanged.

## Simpler interface

- Changed to a softer teal, orange and neutral palette.
- Removed header export and processing notices; moved JSON download into the fit-details panel.
- Added pressure/volume column labels that follow selected input units.
- Shortened routine guidance while retaining fit warnings and detailed help.
- Consolidated the stylesheet without changing numerical fitting.

## Graph scale controls

- Added zoom in/out, focus on intersection, manual volume/pressure limits and automatic reset.
- Added adaptive tick labels, plot-boundary clipping and visible-point/out-of-view notes.
- Recorded display bounds in JSON exports.
- Kept display scaling independent of the numerical fitting method.

## 0.1.0 — Private review snapshot, 2026-11-17

Prepared from the current working Psat Curve Lab application (internal UI/export version v6).

- Independent linear/quadratic pressure-versus-volume fitting and graphical crossing.
- Phase-first setup for bubble/dew context, optional temperature and pressure path.
- Point-group selection, branch ranges, automatic suggestions and selection Undo.
- Pinned results, square-grid graph, optional range shading and point inspection.
- Case summary, presentation mode, print view, SVG and JSON exports.
- Friendly method background and visible equations/fit measures.
- Clean static source layout, local server, tests, CI checks and review documentation.

This snapshot does not add new physics or change the existing numerical method. Public release and laboratory validation remain pending.
