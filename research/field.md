# Is this a digital twin of a breeding program?

**Field planner · version 0.9.0 · 1 January 2027**

The earlier software was a selection experiment. It could test how to choose parents over many simulated generations. It had no record of a particular farm's plants, field work or actual harvests.

The new planner can track one trial across seasons from local files. It can generate a field list, estimate workloads, compare possible harvests and check forecasts after the harvest. **It remains an unvalidated model of a hypothetical program.** There is no verified connection to Clemson University or the U.S. Department of Agriculture. We checked [published Charleston averages](charleston.md). We lack local plot records, actual decisions and independent results from a future season.

### Where to start

1. Open the [planner](https://bionicles.github.io/sweetpotato/) and choose the planting date, harvest age, land, staff time and water limit. Change the starting yield, price, sorting losses and costs to match your records. All starting values are examples or transfers from other regions.
2. In Trials, set optional [buyer requirements](quality.md) and choose three lines beside the comparison. A line is a group of plants tracked under one name. A block is a group of four plots. Each line appears once per block. Shuffle before printing labels. Do not shuffle after associating a plot with planted material.
3. In Jobs, set the planning date. Check stock, other bookings, closures and team absences. A staff hour is one person's work for one hour. Review the [work calendar](operations.md) before downloading it. The app cannot book resources.
4. In Records, save the plan and export the forecast and blank plot sheet. Keep an independent dated copy before planting. The files stay on the device unless you share them. Files contain names and farm information. Store them appropriately. Closing the page loses unsaved work.
5. Reopen the original plan before loading results. Compare with last year and the [three-year site estimate](carolina.md), then advance to the next season and save again. Review the [gap list and assumptions](https://bionicles.github.io/sweetpotato/#audit) as evidence arrives.

### A decision boundary

Never use this model to clear a food lot, infer disease resistance, prescribe inputs, or approve a variety for release. Hold a decision if a required safety, identity or performance check is missing. A simulated probability cannot certify any of these.

## Measurements from three different settings

**SP-11.** We tested three ideas on published numbers. The [check plan](SP11.md) was recorded before fitting, after inspecting the sources. All checks are retrospective. The table reports average absolute errors. For example, a prediction of 12 when the measurement was 9 contributes 3. Smaller errors are better.

| Test | Cases | Model error | Simple error |
|---|---:|---:|---:|
| North Carolina yield, pounds per acre | 6 | 1,861 | 2,917 |
| Mozambique drought yield, tonnes per hectare | 47 | 2.59 | 4.70 |
| Karama yield, tonnes per hectare | 56 | 2.71 | 3.59 |
| Masoro yield, tonnes per hectare | 56 | 2.66 | 2.98 |
| Rubona yield, tonnes per hectare | 56 | 3.10 | 3.85 |
| Karama dry matter, percentage points | 37 | 4.69 | 4.95 |
| Masoro dry matter, percentage points | 40 | 4.03 | 3.89 |
| Rubona dry matter, percentage points | 42 | 3.18 | 1.96 |

[US agricultural statistics](https://esmis.nal.usda.gov/publication/vegetables-annual-summary) supplied North Carolina state yields. Starting in 2020, the earlier years' average beat the previous year alone across six predictions. State averages do not show differences among farms.

[Mwanga and colleagues, Table 7](https://doi.org/10.3389/fsufs.2021.616674) supplied the irrigation and drought comparison. We withheld each line's drought yield. We multiplied its irrigated yield by the drought-to-irrigation ratio calculated from all other lines. The simpler guess used the average drought yield of the other lines. Only four of the best eight irrigated lines were also in the best eight under drought.

[Rukundo and colleagues, Table 5](https://doi.org/10.3389/fpls.2016.01981) reported families in three locations in Rwanda. We predicted a family's outcome at one site from that family's other sites. The simple guess averaged all available values across the other sites. Excluding printed zero yields reversed the comparison at all sites. Errors became 3.01 versus 3.00, 3.31 versus 3.03 and 3.45 versus 3.24 respectively. This is why we distinguish failed harvests from missing observations. A dry matter reading of zero was treated as missing.

These 460 comparisons reuse families, sites and years. They are not 460 independent trials or a test of Charleston forecast accuracy.

## How weather and inheritance enter the plan

### Weather and uncertainty

The app replays 35 May–October weather histories from Charleston International Airport. Each history gets weight 1/35. For each day from planting until the day before harvest it adds part of the rain to stored soil water, caps the total at the soil capacity and subtracts estimated use. Automatic watering can contribute up to five millimeters per day under the assumed trigger, within the seasonal limit. The model has no drainage or flooding forecast.

The drought comparison in Mozambique supplies a ratio of 0.648 across 47 named rows. We apply that reference loss at a quarter of modeled demand unmet. Above that, loss increases to total crop loss at zero water, before applying the chosen multiplier. This translation is a guess. A separate guessed penalty for heat starts at a daily high of 35 °C. We divide by the average weather effect for the reference line in the default plan so ordinary weather is not penalized twice at that reference.

We give each year three possible outcomes. The central case gets weight 60%. Cases 18% below and above it each get 20%. You can change the distance. The probabilities are assumptions. The displayed range spans the 10th through 90th percentiles. A predicted 100% means success in every included case. Unseen losses could still occur.

### Inheritance and measured features

A genotype is the genetic makeup of a plant. A phenotype is a feature we observe, such as root weight. The demonstration uses the original six-copy model at 30 positions. Simulated effects change expected yield, dry matter and response to water shortage. Real line names receive no invented genetic advantage. The starting estimate is the same for each until earlier records are available.

For the three candidate lines, the app averages the chance of two different copies at each position. It separately estimates how many positions could carry both variants in an offspring. It assumes equally likely parent pairs and random transmission of three copies from each. A variant is one of the two modeled versions at a position. [Mollinari and colleagues](https://doi.org/10.1534/g3.119.400620) describe more complex inheritance in sweetpotato. Nearby positions can be inherited together. Missing marker counts block a positive minimum diversity requirement.

### What this leaves out

The app does not predict local nutrition, sweetness, color, heavy metals, disease, pests or tolerance of floods, cold and salt. Each outcome needs separate measurements. Weather from one airport cannot identify soil conditions in a particular bed.

## What an optimization result means

The search compares every group of three candidates with a fixed comparison line, three dates plus your choice, harvest ages of 95, 105 and 115 days plus your own age up to 120 days, and rain alone or automatic watering. [Schultheis and colleagues](https://doi.org/10.21273/HORTSCI.34.7.1229) found a 100–110 day window suitable for Beauregard in their study. That evidence does not determine the best date for another variety. The assumed growth and grading changes around day 105 are guesses.

### A worked example

The demonstration compares 1,008 plans. Its initial plan estimates 14,054 accepted pounds per acre. The highest average in the search is about 19,868, planting June 1 with 105 growing days and automatic watering limited to 100 millimeters per season. The example still spends about $497 more on this small trial than the roots might earn. No return from research knowledge is priced. This is an illustration of model assumptions, with no experimental evidence of such a gain on a farm.

We screen plans against the busiest day, total area, maximum modeled cost and minimum genetic variety. Prices are per accepted pound. We account for sorting and later loss once each. Net means possible receipts less trial costs. The other choices maximize average accepted pounds, the low end of the range, or dry matter in accepted roots. We hold the number of plots and the comparison fixed. The same histories are used to search and report results. A winning plan can look better here than on new farms.

### How many new lines could fit?

The separate nursery illustration uses all six parent orders from three candidates. For each order we draw a joint set of success, seed count and germination values from 56 combinations in [Rukundo and colleagues, Table 3](https://doi.org/10.3389/fpls.2016.01981). Actual compatibility is unknown. Each of the 512 simulations limits the number of plants the nursery can take. Each remaining plant gets the assumed chance of advancement. No costs from this separate exercise enter the field budget.

In the example, 50 spaces and a 5% advancement chance leave room for an average of 2.15 new lines to advance. At least three advance in 191 of 512 cases. This describes the model. No local survival probability is known. Before relying on the result, substitute actual family records, staffing and space.

## Moving from scenarios to a local twin

### First priority — preserve the original forecast

Keep a dated, independently stored copy of the plan and forecast. Use an unchanged comparison line, field layout and measurement protocol. Record whether a zero is a failed crop. Flag missing observations. The planner compares harvest weight, sorted weight and dry matter with the stored settings. For a fully measured trial with the planned area in every plot, it also checks the final weight delivered and whether the trial reached its target.

A probability forecast can be assessed by its Brier score. Subtract the outcome, one for success or zero for failure, from the predicted chance and square the difference. Lower scores are better. A forecast of 0.7 scores 0.09 on success or 0.49 on failure. Compare against a simple prediction over fresh seasons. Count how often actual results land inside the displayed range. Inspect results by farm, family and adverse season.

### Second priority — verify what a new observation changes

The next year uses earlier measured plots of the same line at the same named site available before the planning date for all planting options. The initial estimate has the weight of three plots by default. The update adds the sum of observations to the weighted starting estimate and divides by total weight. Measured sorting shares require a positive harvest. No weight enters for missing plots. This simple averaging mixes inherited performance with site and management. A historical plan still uses the complete public reference data. Only imported records have a date limit.

Use repeated lines at multiple sites before separating family, site and weather effects. Withhold an entire site, later year and related families in separate checks. Compare with previous local averages and the program's actual choices. Agree on acceptable errors and costs before seeing new results.

### Third priority — close the operational gaps

Reconcile local line IDs, cross records, physical plots and stocks. Check work dates against actual staff, equipment and competing cohorts. Measure water in the root zone. Account for storage grades and buyer requirements. Track later performance for a sample of eligible lines that would otherwise be dropped. Make new decisions only under local review.

The app keeps judgments about verification separate from data entry. Loading a spreadsheet cannot certify an institution, prove a method works or replace independent measurements. See the [research journal](journal.md) and [decision records](decisions.md).
