# Which eight plants should advance?

**Two simulation studies of sweetpotato selection · Research draft v0.2.0**

A hypothetical Charleston program has 48 candidates and room for eight parents in each round. Does changing the ranking rule improve the group after repeated selection? We compared two ways to change which plants advance. Neither met our standard for a useful gain.

| Study | Change from taking the top eight scores | Mean difference | 95% interval |
|---|---|---:|---:|
| SP-01 | Give four places priority for candidates with distinctive combinations of benefits | +0.0011 | −0.0051 to +0.0072 |
| SP-02 | Reduce credit near an uncertain measurement cutoff | +0.0140 | +0.0083 to +0.0197 |

**Decision.** Keep the simple top-eight rule as a research benchmark. Test whether another measurement would be worth its cost. The second rule improved the average mainly by avoiding a severe scoring penalty. Among plants that truly passed the simulated screen, the other benefits declined in all four scenarios.

### What the numbers mean

Each difference is on a zero-to-one score. We required the lower end of the interval to exceed +0.010 and no scenario to increase the share above the hidden cutoff by more than 0.005. Both met the second condition. Neither met the first. These are study choices without physical units.

Each study used 48 simulated worlds to select settings, then 192 fresh worlds to estimate their effect. A world is one starting population and a sequence of chance events. The 95% interval describes uncertainty due to simulating a finite number of worlds. It says nothing about error in the model itself.

**Scope.** Every plant is artificial. The studies use no recorded crop outcomes from Clemson University or the US Department of Agriculture. They establish neither food safety nor superiority to a working breeding program. The separate Charleston airport weather graphic provides regional context.

[Interactive results](https://bionicles.github.io/sweetpotato/) · [Repository](https://github.com/bionicles/sweetpotato) · [Term guide](glossary.md)

## How we compared decisions

### Inherited and measured values

Each plant has six chromosome copies at each of 30 independent positions. At each position it has between zero and six copies of one of two variants. In each world, starting variant frequencies are drawn uniformly from 0.15 to 0.85. Initial counts come from six independent draws. Each offspring receives three randomly sampled copies without replacement from each of two distinct selected parents at each position. No parent is guaranteed equal realized offspring counts.

At each position four independent bell-shaped random effects initially have mean zero and variance one. Stress receives −0.6 times the yield effect plus 0.8 times its own effect. Burden receives 0.3 times the yield effect plus √0.91 times its own effect. Sum the effects multiplied by counts centered on their initial expectations. Divide by the expected starting standard deviation for that trait. These are deliberate assumptions, unrelated to local estimates.

The selector sees independent measurement errors with standard deviation 0.45 or 1.10 added to the four hidden scores. An observed burden above 1.5 disqualifies a candidate. For a benefit z the transformation 1/(1 + exp(−z)) puts the score between zero and one. Here exp is the exponential function. Stable keeps the weights for yield, dry matter and stress performance at 50%, 30% and 20%. Shift uses the same weights until cycle 13, when they become 20%, 20% and 60%. This changes priorities, not weather.

### Analysis and checks

Score the chosen eight on hidden benefits. Give zero credit to each hidden burden above 1.5. If fewer than eight qualify, the program retires with zero future value. No simulated program retired. We evaluated 24 cohorts, with 23 transitions to offspring. A cohort is the set evaluated together.

Each world is evaluated under both error levels and both schedules. Average the four paired score differences within a world, then estimate the mean and a fixed-sample paired t interval over 192 worlds. This uses the observed spread of world differences to quantify simulation uncertainty. Each study tests one selected rule. There is no joint guarantee across studies. The full development searches and choices were committed before their respective validation runs.

## Study 1 · Did the mixture really explore?

The elite rule takes the eight highest measured combined scores among eligible candidates. Random selection samples eight uniformly. A Pareto front contains candidates for whom no other eligible plant matches or improves every benefit and improves at least one. The front rule gives this group priority and uses combined scores to rank within it and fill remaining places.

We tried reserving one, two or four places for either a lottery or front priority after taking the other places by score. Four front-priority places won development by 0.01049 over elite. One such place always reproduced elite in this run. With strictly ordered scores and positive weights, the best remaining scalar score must already be on the front.

| Rule | Final mean score | Diversity | Above cutoff out of 6,144 |
|---|---:|---:|---:|
| Random | 0.4988 | 0.2710 | 16 |
| Elite | 0.9364 | 0.1655 | 135 |
| Front first | 0.9347 | 0.1660 | 117 |
| Four-place mixture | 0.9375 | 0.1655 | 128 |

Diversity is the average probability of two independent variant draws differing at a position, measured before final selection. Counts combine 192 worlds, four scenarios and eight places. Those places are related observations. We used the world as the independent unit.

### What changed in the selected group?

A follow-up audit applied elite to the mixture's own development candidates. The selected set was identical in **4,108 of 4,608 cohorts (89.1%)**. Only 540 individual places changed. This measures immediate overlap on common candidates, not how far lineages eventually diverged.

The middle world difference was +0.00014. Removing one world at a time moved the overall estimate between −0.00070 and +0.00235. The mixture's near-null comparison does not rule out broader exploration. A better experiment would vary the actual number of distinct families represented while keeping cost fixed. The same number of reserved places may yield very different diversity.

## Study 2 · What did the measurement rule buy?

We retained the same pass rule. For eligible candidates we multiplied the combined score by a reliability factor. The factor is Φ((1.5 − measured burden) / error scale) raised to a chosen power. Φ is the fraction of a standard bell-shaped distribution below a value. This is an approximate discount using known simulation error, without proof that the resulting numbers are calibrated probabilities. A search over powers 0.25, 0.5, 1 and 2 selected 0.25.

| Priorities and measurement error | Contribution from more clear places | Contribution from benefit among clear places | Total change |
|---|---:|---:|---:|
| Stable, low | +0.02733 | −0.00112 | +0.02621 |
| Stable, high | +0.01107 | −0.00831 | +0.00276 |
| Shift, low | +0.02604 | −0.00066 | +0.02538 |
| Shift, high | +0.00858 | −0.00690 | +0.00167 |

“Clear” means the hidden burden was within the invented limit. The mean score equals the fraction clear times their mean benefit. The two contributions multiply each change by the average of the other factor across rules. This exact accounting identity, apart from rounding, cannot establish a biological cause.

The discounted rule averaged 0.9571 against 0.9431. It selected **1 versus 117** above-cutoff places in 6,144 final places per rule. Over all 24 cycles those counts were 418 versus 2,895 out of 147,456. The mean improvement hid uneven results. Only 98 of 192 worlds improved at the independent arithmetic check's precision. The middle difference was +0.00024.

### Limits and next test

The scoring penalty and model assumptions make large gains from rare errors plausible. Test independent repeat measurements, systematic laboratory differences and alternative penalties before pursuing this rule. Neither study models linked inheritance, field behavior, actual contaminants, market prices, plant health or calendar constraints. No real deployment follows from these results.

[Data, assumptions and tests](https://github.com/bionicles/sweetpotato/tree/v0.2.0) · [Next experiment](next.md)
