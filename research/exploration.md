# How many places should be random?

**SP-04 · Exploratory comparison across 192 fresh simulated worlds**

Choose the best eligible plants first. Then draw the remaining places at random from plants that passed the same screen, without picking any plant twice. A random draw can still select the next highest score. With more random places, the program retained more inherited variation and gave up some final score.

| Eight places | Final score | Change from elite and 95% interval | Diversity |
|---|---:|---|---:|
| 8 elite | 0.9475 | Reference | 0.1696 |
| 7 elite + 1 random | 0.9418 | −0.0057 [−0.0094, −0.0019] | 0.1774 |
| 6 elite + 2 random | 0.9355 | −0.0120 [−0.0162, −0.0078] | 0.1869 |
| 4 elite + 4 random | 0.9110 | −0.0365 [−0.0418, −0.0312] | 0.2113 |
| 8 random | 0.4828 | −0.4647 [−0.4790, −0.4504] | 0.2772 |

Diversity is the chance that two independently drawn copies at a genetic position carry different variants, averaged over the 30 positions among candidates before the final selection. The one-place lottery raised this measure by 4.6% relative to elite. The two-place lottery raised it by 10.2%. Neither comparison establishes that the extra variation will be useful in future environments.

### Stable and Shift

**Stable** keeps the same scoring priorities for 24 rounds. Yield accounts for 50%, dry matter 30% and performance under stress 20%. **Shift** starts identically. At round 13 the corresponding shares change to 20%, 20% and 60%. Only the scoring priorities change. A change in score can occur without any change in a plant.

We tested both schedules under low and high measurement error. We averaged the four comparisons against elite within each world before calculating the intervals. The intervals describe simulation uncertainty for one comparison at a time. They do not correct for trying many rules. This experiment had no tuning stage and selected no winner.

[Explore every rule](https://bionicles.github.io/sweetpotato/#selection) · [Design and definitions](SP04.md)

## Which alternatives deserve another test?

The other seven selection rules used the same simulated populations as the lottery comparisons. The table reports the mean at cycle 24 across both schedules and both measurement error levels. All twelve rules retained eight parents in every round.

| Rule | Score | Diversity | How it selects |
|---|---:|---:|---|
| Screen discount | 0.9553 | 0.1691 | Reduce credit near the measurement cutoff |
| Four elite and four front | 0.9446 | 0.1696 | Choose four by score, then favor the best tradeoffs |
| First front | 0.9433 | 0.1704 | Favor tradeoffs and break ties by score |
| Tournament | 0.9413 | 0.1846 | Take the best from each of eight random groups |
| Six elite and two spread | 0.9384 | 0.1795 | Use two places for widely separated trait combinations |
| Rank lottery | 0.9319 | 0.1961 | Give higher ranks better odds |
| Pareto spread | 0.8317 | 0.2508 | Favor distinct tradeoffs without using score weights |

A Pareto front is the set of candidates for whom nobody can improve one benefit without giving up another. Spreading picks across those tradeoffs preserves different observed traits. It cannot guarantee unrelated parents.

### The next question

**Tournament and seven elite plus one random** produced similar average scores. Tournament preserved more diversity in these runs. A useful follow-up would compare them against a direct limit on related parents. Match costs and initial diversity, then score offspring under a common future target, regardless of which priorities selected their parents.

When measurement error was high and priorities changed, the seven-plus-one rule trailed elite by 0.0134 in round 13 and 0.0076 in round 24. These comparisons do not establish that a lottery improves adaptation. The scoring formula itself changed. The larger discount score also needs independent measurements to determine how much comes from the penalty definition.

[Full comparison table](https://github.com/bionicles/sweetpotato/blob/v0.2.0/reports/SP04/contrasts.csv) · [Term guide](glossary.md)
