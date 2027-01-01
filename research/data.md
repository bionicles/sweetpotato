# Reproduce the long-horizon experiments

[Design](SP05.md) · [Findings](long.md) · [Definitions](glossary.md) · [Run instructions](../README.md)

## Execution order

The command `OPENBLAS_NUM_THREADS=1 python3 -m checks.replay` writes an independent tree beneath `.build/replay`, including all earlier studies. The replay uses four worker processes. Reserve several minutes and at least 1 GB of free space. Data files, the final web page and comparison tables are checked byte by byte. The generated PDF and screenshot have separate visual checks because system fonts, document identifiers and rendering versions can differ.

Study IDs identify the experimental question. A stream is a reproducible sequence of random draws. The numeric seed components are 30012027, the stream, the event channel and the generation. World index is the row within the fixed-size batch. Changing the batch size changes some draws. Do not append worlds by increasing this number and assuming the earlier cases remain unchanged.

| Directory | New random streams | Primary archive and axes in order |
|---|---|---|
| [SP05](../reports/SP05/) | 71 development, 72 validation | development.npy holds rule × world × generation values. In validation.npz, runs is rule × setting × world × generation × metric. Dates and target group indices accompany it. |
| [SP06](../reports/SP06/) | 73 | branches.npz holds mode × schedule × offer × rotation × world × response generation × metric. The no-offer arm repeats the same outcome across rotations. |
| [SP07](../reports/SP07/) | 74 and 75 for unrelated burst dates | timing.npz holds rule × calendar × world × generation × metric, with the founder sequence and dates. |
| [SP08](../reports/SP08/) | 76 | carry.npz stores past as rule × world × generation × metric. Runs adds a schedule axis after rule for the follow-up. |
| [SP09](../reports/SP09/) | 77 | Same format as SP-07. The unrelated dates are unused. |

Use the accompanying design.json for label order. The nine fixed rules in development run in ascending order of number of random places. The feedback grid follows in baseline, gain and pause order as listed in choice.json. Always load numerical files with object deserialization disabled.

```python
import json
import numpy as np
from pathlib import Path

root = Path("reports/SP05")
design = json.loads((root/"design.json").read_text())
choice = json.loads((root/"choice.json").read_text())
with np.load(root/"validation.npz", allow_pickle=False) as archive:
    a = archive["runs"]
j = design["settings"].index("open-shift")
k = design["metrics"].index("value")
def score(name):
    return a[design["arms"].index(name), j, :, :, k].mean(axis=1)
paired = score(choice["adaptive"]) - score(choice["fixed"])
print(len(paired), paired.mean())  # 96, about 0.00305135
```

## Mechanics and inputs

* Founder frequencies and six-copy counts reuse the SP-01 generator. Event 11 creates four centered genetic effects at each position. Subtract the four-group average and divide by √0.75. Each benefit combines 0.8 times its shared group effect and 0.6 times independent normal noise. The hidden burden uses 0.2 times the first benefit's effect plus independent noise scaled by √0.96. Scale each dimension by its expected founder standard deviation. The negative correlations across groups were constructed to make priorities conflict. These are neither measured traits nor a model of crop physiology.
* Event 11 also selects eight initial distinct founder indices uniformly and generates the schedules. Dates are one-based. At every change advance by one, two or three group labels with equal probability and wrap around at four. Events 12–15 supply parent indices and transmitted counts, regular founder access, measurement errors and candidate lottery numbers. Event 22 controls the matched offer and carryover targets. Event 23 supplies the common front diagnostic. Event 24 supplies the shared sequence of founder entries for timing tests.
* Before producing offspring, sort selected indices so a different ordering of the same set cannot change the outcome. Parent slots are distinct, but entries may be genetically identical. Each hidden benefit z is scored as 1/(1+exp(−z)). Only the selected eight contribute to realized value. An observed burden above 1.5 is ineligible. A hidden burden above 1.5 earns zero credit. Both scales are artificial. Fewer than eight qualifying entries retires a world and zeros its recorded metrics. Hidden failure fractions use eight scheduled places per world, with zero after retirement.
* In the diversity measure, p is the frequency of one variant across candidate chromosome copies at a position. Average 2p(1−p) across the 30 positions. The number of variable positions counts frequencies strictly between zero and one. In open SP-05, generation 300 is an introduction generation. It includes two returned founders, so high final diversity there need not mean variation persisted in the descendants. Inspect generation 299 or the entire curve as well.
* In SP-06 each wide offer is a rotation of eight founders. Each narrow offer repeats one of those founders. Their average offered variant frequencies, and the preselection candidate benefits averaged over rotations, must match. The difference in initial diversity equals twice the between-rotation variance of narrow frequencies, averaged over positions. A test verifies this identity. The difference by itself is an arithmetic consequence of the design. Selection and later scores are the outcomes of interest.

## Reading the evidence

The summary tables contain means. The differences tables include the paired mean, 95% endpoints, 97.5% endpoints, number of strictly positive differences and median. The corresponding paired tables retain one row per world. Labels describe the direction of subtraction. SP-06 uses wide minus the named reference and its interaction is the shifted difference minus the stable difference. SP-08 uses the historical rule minus the elite history. SP-05 and SP-07 early outcomes include the change generation. SP-06 and SP-08 later outcomes omit the first response generation. The public chart rounds series to six decimal places. Raw arrays preserve numerical precision.

The two jointly reviewed primary comparisons in SP-05 and SP-06 each receive a two-sided 97.5% interval to keep the sum of their error allowances at 5%. SP-09 is a later replication question. Many other comparisons are descriptive. No uncertainty interval covers model misspecification. The direct cost of marker counts, storing material, crossing delays, genotype-specific fertility, correlated measurement errors and changing pathogen exposure remain unmodeled.

## SP-10 · 2,400 rounds

The [plan](SP10.md) describes the inputs. The [study report](islands.md) interprets the results. Files below are relative to reports/SP10. Use Python 3.12, NumPy and SciPy at repository versions and g++ 14 with C++17 support. The native code is specific to the 48-candidate, eight-parent, six-copy experiment. The Python layer builds a fixed record of random draws per world and checks shapes and index ranges. Use only trusted inputs. Candidate positions, measurement errors and draws are shared. A different parent group maps the same draw to a different parent. SP-10 uses the previous round's diversity loss as the feedback signal in both families. SP-05 used the current round for its one-group feedback. Thus this is a new implementation of prior strategies under common information rules.

* development.json and validation.json give policy order, condition order and column names. Development stream 101 uses eight worlds, 83 policies and two conditions. Validation stream 102 uses 32 worlds, 48 policies and five conditions. The **seed** field identifies the stream under the repository's master seed. Event 80 supplies draws. Events 83, 84 and 86 supply random changes, bursts and reversals. Delayed reuses event 83. The unused development field spare becomes pooled in validation. Rule codes follow the Rule enumeration in twin/islands/kernel.cpp. Calendar codes follow CALENDARS in design.py. Each policy is fully specified by its settings.
* Each matching .npz file contains stats in order of world, condition, policy and field. Curves follow world, condition, policy, block and measure, storing 48 consecutive averages of 50 rounds each. Paths give world, condition, true or known goal and round. A goal is an integer from 0 to 3. The code regenerates individual rounds from the recorded stream.
* Product is the trial score and parent the selected-parent score. Misses in raw stats are fractions of scheduled places. Active is the fraction of rounds with nominations. In the summary and chart, divide the total misses by actual nominations. A stopped run keeps zeros in scores including the terminal round. Terminal reserve draws still count. Group, moves, novel, reserve and fallback record the average second-group parent count, voluntary swaps, unusual places, stored entries and emergency backfills per scheduled round. Early count is the number of rounds in the union of the first 15 after each actual change. Stable has no such rounds. Its raw zero for early value is a placeholder. Worst100 uses nonoverlapping blocks.
* Summary.csv lists mean results for each policy and condition. Mean, low, high and wins compare the chosen two-group plan minus that row’s policy on product. Changing gives each of four conditions one quarter weight within each world. Stopped is a count across the included runs, out of 32 in a single case or 128 for changing. Pairs.csv repeats each world for the combined and individual cases. Do not count those rows as independent. Chart.json holds rounded series for offline viewing. Diagnostics.csv includes the secondary outcomes and delayed comparisons. Changes.csv counts events and the share of time the announced goal differs from the true one.
* Delay-worlds.csv reuses the same random paths with announcement lags of 0, 1, 2, 5, 10 and 20 rounds. Delay.csv aggregates those observations. Zero and ten are checked against the original test to 12 decimal places. The other lags were added later. For this follow-up, changes subtract the zero-lag comparison. Lower counts use a tolerance of 0.000000000001.

To check the main result without the simulation code, read the recorded choice and use a tabulated 95% Student t multiplier for 31 degrees of freedom, meaning 32 independent differences minus one estimated mean.

```python
import json, numpy as np
from pathlib import Path
p = Path('reports/SP10')
names = list(json.loads((p/'validation.json').read_text())['policies'])
one = json.loads((p/'choice.json').read_text())['single']
v = np.load(p/'validation.npz', allow_pickle=False)['stats'][:,1:,:,0]
d = (v[:,:,names.index('two')] - v[:,:,names.index(one)]).mean(axis=1)
print(d.mean(), d.mean() + np.array([-1,1])*2.039513*d.std(ddof=1)/np.sqrt(32))
```

## SP-11 and the trial planner

See the [field study](field.md), [plan](SP11.md), [source details](../evidence/trials/README.md) and [manifest](../field/manifest.json). Rebuild the retrospective checks with `python3 -m twin.field`. The table in reports/SP11/external.csv uses the units in its task label. Unit identifies a year, variety or family. Actual is the printed value. Predicted and simple are the two predictions. Error and simple_error are the absolute differences from actual. The summary uses arithmetic means. The printed articles' own overall means are not used as training data.

### Local file contracts

Use ordinary comma-separated text (CSV), with one record per line and periods for decimals. The first row of each downloaded sheet is the exact header. Keep the names supplied. Input keys start with an English letter or digit, then letters, digits, spaces, dots, dashes or underscores, up to 32 characters. Do not include other identifying information in a public report. The simple format does not use quoting or embedded commas.

* Lines use `line,markers`. Include 4–12 unique names, putting the comparison first. The optional second column contains 30 characters from 0 through 6 in a common order. Each digit is the number of copies carrying the variant. Keep leading zeros and the comma even with no data. For imported lines starting estimates are identical until measurements arrive. Default demonstration effects never attach to user lines.
* Plot sheets use `site,plot,line,area_sqft,harvest,available,status,total_lb,passed_lb,dry_pct,accepted_lb`. Site, plot and line must match. Each plot belongs to one year, block and position. Enter positive measured area. Harvest and first available date use year-month-day, with availability on or after harvest. Use the latest date needed for all columns in this row. The parser accepts harvest from planting through 90 days after planned harvest and availability through 365 days after planned harvest. These are format choices. It cannot check the truth of a date.
* A status of ok requires a positive total weight and a first-sort weight from zero through the total. Failed means two zeros. Missing leaves all measurements blank. Optional dry matter must be positive through 100 percent with roots present. Optional accepted weight is what remained at delivery, between zero and first-sort pounds. A complete accepted-weight score requires all plots and their planned areas, including a zero accepted weight for each failed plot. Actual weights are converted to pounds per acre using 43,560 square feet per acre.
* Use the downloaded plan file (JSON, structured text) to restore the site, roster, completed sheets, owner assignments, active settings and checked tasks. Version 0.9.0 opens saved plans from 0.5.0, 0.6.0, 0.7.0 and 0.8.0 except when a record could change which information enters a decision under the earlier cutoff. Use the original release in that case. Recomputed labor and costs can change for older plans because of the rounding correction. There is no remote synchronization, automatic saving, access control, digital signature or tamper detection. Keep independent dated originals, especially before correcting a paper record. Use a new file per site and do not change the roster between matched seasons. Use a new plan when identities change. The date limits and one-cohort-per-year rule are software assumptions.
* The forecast download lists expected total, graded and accepted weight per acre and dry matter percent for each line. The final row covers the combined trial. P10 and P90 are the 10th and 90th percentiles of the weighted scenarios. Probability is the modeled fraction at or above the target. The export is an audit record. Restore from the plan file for scoring. Predictions are regenerated using the versioned settings and records. The plan is not automatically locked before observation.
* The work sheet lists each planned date, role, job, hours and completion flag. The calendar file uses the iCalendar format for all-day events without recipients or instructions to send invitations. The event date may fall on a weekend. Review before importing. Calendar timestamps and user exports are outside the research replay.

## Quality measurements and SP-12

In Trials, choose a range and a number of harvest years. Download a blank sheet. Keep the header `site,line,harvest,available,plot,trait,method,value`. Use one row per plot, harvest year and trait, up to 4,000 rows. Site and line must match the plan. Use the original plot name and harvest date for earlier plots. Result dates must be on or after harvest. Include missing values by leaving the final cell blank. A missing row cannot be detected without a complete plot register. Save the current sheet before loading a replacement.

| Code | Meaning and units |
|---|---|
| dry_pct | Dry solids as a percentage of fresh root weight, greater than zero |
| sweetness, texture | Cooked sweetness intensity and liking of cooked texture, each rated 1 to 9. Higher means sweeter or better liked. Use one agreed rating procedure. |
| sugars | Grams of total sugar per 100 grams of cooked root |
| protein, fiber, starch | Grams per 100 grams of fresh root |
| beta | Milligrams of beta-carotene per 100 grams of fresh root |
| lightness, redness, yellowness | Raw flesh color under a common measurement procedure. L* goes from black at 0 to white at 100. a* increases from green to red. b* increases from blue to yellow. Negative a* and b* readings are allowed. |
| skin, damage, decay | Percentage by count of skinned roots at packing, pest-damaged roots at harvest or decayed roots after 30 days, respectively |
| storage | Percentage of initial weight retained after 30 days |

Use a short method name that identifies the protocol, preparation, timing and units in your own records. Different names for a required trait put measured candidates on hold. Identical names alone cannot prove comparability. The input ranges in [the manifest](../field/manifest.json) are software limits. The user chooses actual limits. No requirements are enabled at first.

The comparison line stays outside these checks. Only earlier harvest years with results available strictly before the planning date count. The cutoff is common to all planting choices. Each candidate needs the requested number of distinct years for each trait. Every supplied reading must fit the inclusive range. Timely dry matter from plot sheets is included automatically with method name `Plot sheet`. Records matching a plot and reading count once. A quality row can fill a missing dry matter value for a harvested plot. Conflicting plot records put affected candidates on hold. The quality file does not alter the yield model or fill its historical dry matter column.

The check download reports the site, candidate, cutoff, trait, limits, required and observed years, plots, observed range, source, methods, result and reason. Save a dated copy with the plan and sheet before editing. The plan carries the current quality sheet. Prior harvest error reports recalculate weight predictions without re-evaluating old buyer decisions against a changed sheet.

### Following up on exclusions

When the check puts lines on hold, the optional draw samples one line per nonempty group. Unresolved missing years, absent readings, conflicting records or methods take precedence over out-of-range values. Other held lines are grouped by known readings outside the range. The check includes all held candidates, even if a researcher manually selected one for field observation. This is a suggestion for a records review. It creates no new plots, approvals, tasks or budget.

The browser supplies independent random whole numbers between zero and 4,294,967,295. Discard the last incomplete group of equally sized intervals before taking the remainder after division by group size. Each position has chance one divided by its group size. The separate draw file lists the complete group, one-based row positions, chosen positions and chances. Find the row matching each drawn position to reproduce the choice. Save it with the check results before recalculating. The draw itself is outside the plan file. Reopening a plan cannot recreate a lost draw. Do not keep drawing until a preferred line appears. If summarizing outcomes across groups, account for the different sampling chances. One observation per group cannot characterize uncertainty within it.

### Replaying the site study

Run `python3 -m twin.requirements`. See the [plan](SP12.md), [paper](quality.md) and [source and license](../evidence/trials/README.md).

* [choices.csv](../reports/SP12/choices.csv) has 162 planned places. Predicted means average yield from the training sites. Weight and dry_pct are the test site's measured tonnes per hectare and percent dry matter. Status distinguishes meets, below target, failed crop, unknown quality, absent yield and empty place.
* [summary.csv](../reports/SP12/summary.csv) has 54 combinations of site, minimum, rule and interpretation of zeros. Observed, lower and upper divide by three even with empty places. Lower counts known qualifying weight. Upper adds weight of uncertain quality and is blank if any selected yield is missing.
* [missed.csv](../reports/SP12/missed.csv) counts productive families meeting the target at the test site before ranking. Each of 27 rows separates those kept, those without both readings elsewhere and the rest below the limit. These families remain the same under either interpretation of zeros because each must have positive measured yield at the test site.

## Jobs, shared bookings and SP-13

Give each trial at the same site a different short name. In Jobs set the date the plan is made, the workweek, flexibility and slips per plot. April 1 is the default. A date from January 1 through May 1 is allowed in the trial year. No job can precede the decision. Only earlier plot and quality results available strictly before that day count. Bookings and supplies are user statements of what was known then. The app cannot establish when they were actually entered. Public weather and price examples still use all reference years.

The planning date affects the choice of records and available jobs. It does not shift the weather series. The new season starts with no bookings and resets the planning date to April 1. The previous plan and its entries stay with the harvest. Calendar settings such as weekday work and the requirement for inventory carry over. When inventory is required the new trial has no eligible choices until its supply is entered.

### Exchange work with another trial

Download **Save this trial’s bookings** after reviewing the plan. From a second trial with a different name at the same site, use **Add entries from file**. The trial sheet includes occupied field space and planned hours and equipment by date. It excludes imported bookings to prevent passing the same work on indefinitely. It excludes plant counts and names of staff. Enter named absences and free plant counts separately. Confirm the other plan is current. Replacing an earlier trial's dates requires removing its old entries first.

Use **Save other entries** for the rows you entered manually or loaded. The header is `site,source,from,through,resource,amount,line_or_team`. Keep every column. When the last field is blank, keep the final comma. Up to 240 rows can be active in one plan. Dates include both endpoints, use the planting year and have the form 2027-06-01. Source is the other trial, reason for a closure or supply batch identifier. Each entry applies to the whole range. Do not include the active trial as a source. Exact repeats are rejected. Separate overlapping bookings add together.

| Resource | Amount | Final field |
|---|---|---|
| staff | Hours already needed per day to the nearest tenth of an hour | Blank |
| land | Whole square feet occupied each day | Blank |
| planter, harvester, scale | 1 for the machine booked for that day or range | Blank |
| closed | 1 to rule out all trial work | Blank |
| away | 1 for a team or person who cannot work | Assigned name. Matching ignores letter case. |
| slips | Usable count in this batch over its window, after other commitments | Exact line name, including the comparison |

A stock entry turns on the supply check. Use a new batch label for each separate lot of the same line. The same batch cannot be entered twice for one line. Counts must represent distinct plants available for a single trial. The app does not reconcile stock across sites, track losses or decrement inventory when a plan is chosen.

### Decision rules and exports

The [manifest](../field/manifest.json) lists offsets, roles, times, allowed shifts and equipment per job. Time comes from a setup amount plus a per-plot amount. The two terms use hundredths of an hour before the total rounds up to tenths. The entire trial uses at most one job per day, in the listed order. For each possible date of a job the scheduling function retains the best earlier sequence that can reach it. Minimize changed jobs first, then total days moved, then choose the earliest sequence. With all other settings fixed, only the last work date of the earlier sequence affects which dates remain possible.

If no schedule fits, the app shows original dates and reasons for the conflicts. The search cannot select that plan. The work sheet includes original and planned dates, equipment and any unresolved job conflicts. Calendar events use the scheduled date and include the trial name in the event identifier. The calendar flags job conflicts only. Check the separate land, stock and buyer warnings before relying on a plan. An export creates no reservation. A newly saved plan records the full settings and checks.

Run `python3 -m twin.calendar` for [SP-13](SP13.md). The [94-row result](../reports/SP13/calendar.csv) uses fixed and flexible dates for five limits, 28 weekday calendars, 12 closures and two extra-land comparisons. Original_ok is one if the initial plan fits. Feasible counts all passing plans. A plan may count in several blocked columns. Best_lb is estimated accepted pounds per acre. Water is one for automatic watering and zero for rain alone. Moved counts changed support dates for the best plan. Dates follow the manifest task order. Empty result fields mean no feasible plan. See the [study](operations.md).

## Comparing harvests

The forecast sheet includes the previous season's average total and first-sort pounds per acre for each line, when available. The review sheet exports a row per current plot with its status, recorded weights and both estimates. A paired row has a measured current result and a previous-year comparison for the same line and site. Each previous plot has equal weight after conversion to pounds per acre. If any prior plot for that line is missing or late, the comparison is unavailable. Failed crops count as zero. Both methods are scored on exactly the paired rows. Repeated plots can share the same estimate.

## SP-14 · Charleston

Run `python3 -m twin.charleston` after the earlier benchmarks. See [inputs](../evidence/trials/README.md), [protocol](SP14.md) and [results](../reports/SP14). Total, market and no1 are yield in kilograms per hectare. Uninjured is the percentage of roots free of visible damage from the soil insects studied.

* Predictions includes one estimate per line, measure and rule. Bias equals predicted minus measured. Error drops the sign. Errors averages these across the nine lines. MAE means average absolute error. Gain is the common-average error minus the rule's error. Wins, minimum and maximum gain omit one line at a time from scoring only.
* Choices records every possible list for each rule, its chance within that rule and 2019 performance. Overlap counts the three highest 2019 marketable yields included. Selection averages across tied choices. Low and high span those choices. Random includes all 84 equally likely lists.
* Management compares each treatment with cultivation alone that year. Extra_market gives the difference. Weather includes trial rainfall and airport totals over 120 days in centimeters. Study.json gathers data for the interactive page.

## SP-15 · Testing a history file

In the [history checker](https://bionicles.github.io/sweetpotato/#stations), download the invented example. Use the header `site,year,plot,line,role,total_kg,commercial_kg`. Names follow the line-list rules above. Keep capitalization and role consistent. A plot name is unique within site and year. Role is check for a reference variety, test for a candidate. Enter the same line name across stations only for the same material. Keep to 1–10,000 plots, at most 50 sites and years 1900–2100. These are software limits. All weights are kilograms per comparable plot. Enter blank weights for unknown records and zero for observed zero. A commercial weight needs a total at least as large. The upload does not change the active field plan. It assumes earlier weights were known by the following season. It cannot detect missing rows, incompatible grading, or different plot sizes.

The custom export gives the actual line mean, five predictions, the adaptive prediction and the method it used. The adaptive method picks the lowest average miss across strictly earlier test years for the chosen outcome and completeness rule. A site-year is one combination of a station and year. All scored site-years get equal weight. Near ties within a billionth of a kilogram in summed errors use the order of the [study plan](SP15.md). Raw uploads stay in the tab.

Run `python3 -m twin.carolina` to rebuild the [tables](../reports/SP15) from the [derived inputs](../evidence/trials/carolina.json). The [source audit](../evidence/trials/README.md#north-carolina-advanced-yield-trials) starts earlier, at the public plot records.

* Coverage gives plot and line counts. Complete counts usable lines under that rule, including checks. Prior and present count eligible results after role restrictions. N counts matches and unscored_prior counts prior results without a match. Missing includes held measurements in the grades check.
* Errors gives each station and year’s average miss and signed error, in kilograms per plot. Used names the method actually applied. Summary averages them. Weighted gives each matched line result equal weight instead. Wins, ties and gain compare to the same line locally last year. Positive gain means a smaller miss. Min and max remove each test year from scoring in turn.
* Selection gives the next weight from choosing one returning line by its prior local or cross-site weight, choosing randomly or knowing the best outcome. Equal weight goes to every tied choice. A station-year needs two or more matches to enter this table.

The active planner separately exports previous and site-average comparisons in pounds per acre. The site estimate uses up to three preceding calendar years, with one vote per available year and then equal weight per complete line within each year. A missing or late observation excludes its line that year. The comparison sheet gives each eligible current plot one vote. It requires a previous-year match for all three forecasts to be scored together. This is a different unit and weighting from the historical file.
