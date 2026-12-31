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
