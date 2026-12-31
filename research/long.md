# When should a breeding program explore?

**Five simulation experiments · v0.3.0 · 31 December 2026**

A breeding program can spend a place on a high-scoring parent, an unusual parent or one held in reserve. Which decision helps when the definition of a good plant changes? We simulated 300 generations and then separated three questions. How much should the program explore? What survives selection? When is access to earlier material useful?

**The largest repeatable opportunity was timing.** With the same 120 stored entries and no more than two per generation, making entries available as soon as priorities changed gained 0.0164 on a zero-to-one score compared with spacing them evenly. Waiting five generations removed the apparent advantage. Immediate access also increased hidden screen failures. Screening reliability needs attention before using this idea.

| Question | Average difference | Interval |
|---|---:|---|
| Adaptive versus best fixed mix in development, tested on fresh cases | +0.0031 | −0.0020 to +0.0081 |
| Extra advantage of eight distinct founders over eight copies after a change | +0.0228 | +0.0118 to +0.0338 |
| Immediate versus regular access, two entries at a time | +0.0164 | +0.0103 to +0.0225 |

The middle interval uses 97.5% confidence. The others use 95%. Each paired estimate first reduces repeated measurements to one difference per simulated world. Intervals describe uncertainty from the finite number of worlds. Different rows come from different experiments and do not estimate one common effect.

### Why “elite” needs a definition

With two measured benefits, 7.0% of eligible founders belonged to the first Pareto front. These plants had no competitor that matched every benefit and improved at least one. The fraction rose to 13.0% with three benefits, 55.4% with six and 99.7% with twelve. In this population the tie-breaking rule effectively became the selection policy.

[Interactive comparisons](https://bionicles.github.io/sweetpotato/) · [Design record](SP05.md) · [Term guide](glossary.md)

## The 300-generation comparison

**SP-05.** Each generation chose eight of 48 plants after an imperfect pass or fail measurement. An actual hidden failure received zero credit. We gave one group of three traits 85% of the score and the other nine traits 15% together. Stable kept priorities fixed. Shift reassigned the main weight to a different group five times. Open returned two stored founding plants every fifth generation. Closed had no outside material.

On 32 development worlds we tried all nine fixed ratios and 18 rules that respond to lost genetic diversity. The chosen rule multiplies the fraction of initial variation lost by three, rounds to a whole number, and reserves that many random places. For eight generations starting with a change, it instead chooses only the highest scores. We locked the two choices and used 96 new worlds for testing.

| Open with shifts | Mean over 300 | First 15 after changes |
|---|---:|---:|
| Adaptive | 0.8694 | 0.7854 |
| Five elite and three random | 0.8663 | 0.7728 |
| Three random except during the pause | 0.8714 | 0.7913 |
| Tournament winners | 0.8638 | 0.7792 |
| First front, ties by score | 0.8555 | 0.7700 |
| Pareto spread across traits | 0.4928 | 0.5019 |
| Pure novelty | 0.4943 | 0.4952 |
| Six elite and two novel | 0.8498 | 0.7988 |
| Leaders in distinct traits | 0.8656 | 0.8012 |

The adaptive rule did not clear the planned +0.005 lower-bound requirement versus the chosen fixed rule. Its 97.5% interval was −0.0028 to +0.0089. The simpler pause-only rule averaged slightly more, without a clear difference. The other rows are exploratory. Selecting the apparent leader after inspecting all 21 alternatives would overstate confidence.

With changing goals and no outside material, adaptive selection averaged 0.7449. At generation 300 only 0.0104 of 30 genetic positions still varied on average. Sampling more often cannot bring back a lost variant in this closed model.

## Is retained diversity useful?

**SP-06 · Matched offers.** After 100 closed generations, we replaced eight candidate slots with eight distinct stored founders or eight copies of one. We rotated founders across eight branches, so the same material appeared equally often overall. We also kept a branch with no offer. All branches used the same elite rule. The outcome was mean selected value over generations 2–20 after the offer, excluding the immediate choice.

Under a new goal the wide offer beat the narrow one by 0.0228 on average. Under the old goal they tied. The wide offer helped in 35 of 96 worlds, tied in 60 and lost in one, treating differences below a trillionth as ties. The median gain was zero. Comparing the wide offer to no offer gave +0.1927 under the new goal, which combines the effects of access and assortment.

A second version copied each selected plant six times instead of producing new inherited combinations. The wide advantage persisted at +0.0666. Access to existing options and sorting among them can generate a benefit even without new combinations. Copying also changes the balance among families. This comparison cannot identify the share due to genetic reshuffling.

**SP-08 · No outside help.** We varied the first 100 generations of selection, then made all populations choose by weighted score. These are independent worlds from SP-06. Later scores average generations 102–120.

| Past policy | Earlier score | Later, same goal | Later, new goal |
|---|---:|---:|---:|
| Elite | 0.9019 | 0.9173 | 0.6043 |
| Adaptive | 0.9110 | 0.9275 | 0.6052 |
| Six elite and two genetically distant | 0.9038 | 0.9243 | 0.6576 |
| Pure novelty | 0.4971 | 0.7836 | 0.7795 |

Pure novelty gained 0.1752 against the elite history after the change (individual 95% interval +0.1037 to +0.2468). It cost 0.4048 during the earlier period. The genetically distant pair looks less costly, but its later difference of +0.0533 had an interval from −0.0047 to +0.1112. A past policy changes both the amount and the identity of variation. We cannot assign a universal return to diversity alone.

## Testing when to use the reserve

**SP-07.** We held the list of 120 founder entries fixed. Regular access used two every fifth generation. Triggered access used eight for three generations starting at each announced change. An independent schedule released the same bursts at unrelated dates in the same date ranges. All treatments kept the 48-candidate budget.

| Mean score over 300 generations | Regular | Unrelated bursts | Triggered bursts |
|---|---:|---:|---:|
| Adaptive | 0.8674 | 0.8204 | 0.8926 |
| Elite | 0.8471 | 0.8096 | 0.8838 |
| Tournament | 0.8589 | 0.8262 | 0.8894 |

Only the burst schedules matched peak capacity. We repeated the adaptive case in 96 fresh worlds, capping all schedules at two entries per generation.

**SP-09.** Each change made 24 founder entries available over 12 generations. The same complete list of 120 entries was used by every schedule.

| Schedule | Full mean | First 15 after changes | Hidden misses |
|---|---:|---:|---:|
| Regular | 0.8718 | 0.7931 | 0.62% |
| Immediate | 0.8882 | 0.8386 | 1.05% |
| Five generations late | 0.8674 | 0.7604 | 1.23% |
| Fifteen generations late | 0.8355 | 0.6781 | 1.01% |

Immediate access improved 76 of 96 worlds. The five-generation delay differed from regular access by −0.0044 (95% interval −0.0119 to +0.0030). The fifteen-generation delay differed by −0.0363. Here the hidden limit is an invented number, never a real food standard.

### Decision

Test timely access with independent repeat measurements near the cutoff. Price storage and retrieval. The simulator lacks measured crop outcomes, realistic inheritance and seasonal constraints. Field decisions need independent validation.

[Reproduction guide](https://github.com/bionicles/sweetpotato/tree/v0.3.0) · [Research directions](ideas.md)
