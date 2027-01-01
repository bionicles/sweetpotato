# What would make the planner a verified twin?

Version 0.9.0 · Read this before using an output for a program decision.

A credible twin needs a real counterpart, a way of keeping its records current and an independent test that the forecasts improve decisions. This software passes a narrower test. It can take a trial from an initial plan to a matched harvest and into a new season. The first local check found substantial misses. We have no independent test on later plots. A file import is never evidence of institutional affiliation.

## What was checked

| Area | Evidence available | What could still go wrong |
|---|---|---|
| Inputs | Published numerical rows and station data in the repository. Daily values checked against 210 monthly summaries. | Rounding, zero coding, unobserved management differences, station versus field conditions. |
| Charleston | [SP-14](charleston.md) checked 96 table entries with their group labels against a local study. Compared 180 estimates with 36 line outcomes in 2019. Automatic watering overestimated every line’s marketable yield. | The forecasts reuse one site and one later year. The study watered and graded differently. No plot histories, measured daily applications or independent forecast dates. |
| North Carolina | [SP-15](carolina.md) matched 464 listed plots to the source, with eight missing harvests. Compared six forecasts. Checked grade totals, identifier consistency and dependence on which lines returned. | Plot area, receipt date and reasons for missing follow-up are unknown. These historical station comparisons cannot validate local irrigation, genetic effects or delivered weight. |
| Inheritance | Six-copy calculation checked on identical and opposite parents. Candidate variety compared with the Python implementation. | Missing chromosome relationships, double reduction (inheriting copies descended from the same chromosome), fertility and local variant effects. |
| Decisions | Same 35 weather histories and constraints for every choice. Checks on land, peak hours, costs, no available water, empty feasible sets and known reference plans. | Favorable guesses can cause a plan to win. No independent comparison of selected plans. |
| Buyer requirements | [SP-12](quality.md) checked choices across sites. Tests cover missing values, mixed methods, signed color readings, conflicting plots, cutoff dates and empty shortlists. | Local choice of requirements, completeness, future accuracy and the cost of dropping useful lines remain unknown. |
| Operations | [SP-13](operations.md) checked invented schedules, equipment conflicts, staff limits, field overlaps, stock windows and calendar files. | No independent team, machine or inventory ledger. No real bookings. A date change could affect yield or quality. |
| Records | Synthetic trial round trip with a saved plan, failed crop, unmeasured plot, invalid weights and a later season. Date ordering and delayed availability checked. | The app cannot know if the plan was saved before harvest or if someone changed IDs outside the program. |
| Prediction checks | Same-plot comparison against last year’s line average and up to three years of site averages. Absolute errors for total and graded weights and dry matter. Probability score only with full accepted weights at the planned areas. | Missing delivery lots can bias the sample. Calibration needs independent seasons with a range of conditions. |
| Access | Keyboard-operable controls, local files, screen-size checks and automated accessibility checks with system light and dark colors. | Automated checks cannot establish full accessibility. Test with a screen reader, bright sunlight, field gloves and users who prefer other languages. |

## What to collect first

**Before another model change**, take a permitted, de-identified trial export. Match plot area, planting and actual harvest date, line identity, comparison line and first available date across records. Reconcile the full list, including every failed or missing plot. Record the reason separately if a row is unmeasured. Keep a copy of original and corrected records. Never place confidential records in this public repository.

**Before choosing the next set of parents**, check identities, relatedness, family fertility and local propagation results. Estimate how well family predictions transfer when an entire family is excluded. Observe whether rejected lines receive follow-up. Quantify the cost of missing a useful line relative to advancing a weak one.

**Before using weather or economic rankings**, gather plot moisture, rain, irrigation and drainage histories. Get buyer specifications by outlet and measured weights at harvest, sorting and delivery. Reconcile labor, equipment, fixed and variable costs per trial and across competing trials. Ask which field decision could change if a forecast improved.

**Before relying on the model**, agree on acceptable errors in pounds, staffing hours, dollars and missed targets. Set these using decision costs with the people affected. Freeze a prediction, an ordinary local comparison and the actual program plan before outcomes arrive. Score in later years and at unseen locations. Publish missing and failed cases alongside successes. Keep each use unverified until these checks pass.

## What to build in order

1. An authorized read-only connector with stable IDs and a change log. Compare its output against the manual sheets. Connect one program before generalizing to several.
2. A calibration comparison between the present simple update, a local historical mean and a model separating inherited differences from block, site, season and handling effects. Reserve whole later years. Verify each individual trait with independent measurements.
3. Reconcile the draft calendar with shared land, equipment and labor records for overlapping trials. Test missed work and delays against a season recorded before development. Include plant stock and actual propagation losses.
4. A paired comparison of shortlists chosen with present information versus shortlists chosen after an extra measurement. Price the delay, storage and testing. Evaluate the quality of later decisions using actual buyer requirements.
5. Additional crops only after the first program's measurement and identity checks work. Replace inheritance, calendars and evidence together. A different crop name on the same equations would be misleading.

The [machine-readable manifest](../field/manifest.json) contains the current statuses, estimated parameters, draft task hours, scenario weights and data requests. The [local file guide](data.md) defines what the app actually reads. Wider operational records will require new inputs.
