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
* Use the downloaded plan file (JSON, structured text) to restore the site, roster, completed sheets, owner assignments, active settings and checked tasks. This version accepts its own plans only. There is no remote synchronization, automatic saving, access control, digital signature or tamper detection. Keep independent dated originals, especially before correcting a paper record. Use a new file per site and do not change the roster between matched seasons. Use a new plan when identities change. The date limits and one-cohort-per-year rule are software assumptions.
* The forecast download lists expected total, graded and accepted weight per acre and dry matter percent for each line. The final row covers the combined trial. P10 and P90 are the 10th and 90th percentiles of the weighted scenarios. Probability is the modeled fraction at or above the target. The export is an audit record. Restore from the plan file for scoring. Predictions are regenerated using the versioned settings and records. The plan is not automatically locked before observation.
* The work sheet lists each planned date, role, job, hours and completion flag. The calendar file uses the iCalendar format for all-day events without recipients or instructions to send invitations. The event date may fall on a weekend. Review before importing. Calendar timestamps and user exports are outside the research replay.
