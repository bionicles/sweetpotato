# Is a second group worth the extra work?

**SP-10 · 2,400 simulated generations · 31 December 2026**

Keep one group as the starting point for the next simulation. Choose six parents for high scores and two because they differ from recent parents. In the test, two groups did about as well. A delay in learning what mattered hurt both plans far more than the difference between them.

### What did we measure?

Each round tested 48 plants and chose eight as parents. Every plan also nominated the eight best measured choices for a possible trial. Only plants that passed an imperfect check could advance. The computer scored trial choices against the real goal in that simulated round using values hidden from the breeder. Each hidden failure earned zero. We used a scale from zero to one. None of the scores predict farm yield, income, pest damage or safety.

| Priorities | Two groups | One group | Difference and 95% range |
|---|---:|---:|---|
| Four changing cases together | 0.8978 | 0.8982 | −0.0004 [−0.0019, +0.0010] |
| Random switches | 0.9083 | 0.9085 | −0.0002 [−0.0032, +0.0029] |
| Bursts of switches | 0.9071 | 0.9074 | −0.0002 [−0.0028, +0.0023] |
| News ten rounds late | 0.8655 | 0.8647 | +0.0008 [−0.0024, +0.0040] |
| Brief changes followed by returns | 0.9102 | 0.9124 | −0.0022 [−0.0056, +0.0013] |
| Same goal throughout, separate check | 0.9329 | 0.9304 | +0.0025 [−0.0022, +0.0072] |

We tested 32 independent sets of starting plants and events. Each plan faced the same events. We averaged the four changing cases within each set and then compared the 32 differences. Two groups won in 14 sets. The ranges reflect limited simulation runs. They cannot account for omissions in the model. Differences use the original numbers before rounding.

The lower end needed to exceed +0.005. It fell short. The largest increase in missed failures in any changing case was 0.328 percentage points, below the allowed 0.5. The plans passed that check but splitting did not earn a recommendation. [Read the plan](SP10.md) and [check the data](data.md).

## What changed when we split the group?

We tried 48 combinations of settings for two groups and 35 alternatives for one on eight practice sets under random and clustered changes. We chose one plan of each kind before the 32 fresh tests. We adjusted the rules for responding to new information during practice and used those rules unchanged during testing. This was a limited search. It cannot prove any rule is best.

The winning split normally gave four parent places to each group. For ten rounds after a change was announced, the main group got five and the second got three. Each place accounted for six tests. A better-scoring plant from the second group could displace a main parent, which moved in the opposite direction. The limit rose from one to two exchanges after news. The split averaged 3.81 second-group places, 0.58 exchanges and one unusual pick per round under changing priorities. Four parent places across these runs needed a replacement from the other group because too few qualified.

The split returned stored plants to the second group after news and at regular intervals during severe loss of genetic variety. The one-group plan made regular returns every fifth round. Both drew from the same 960 entries, including repeats from the original 48. Each return replaced a test place.

| Other choices under changing goals | Trial score | First 15 after changes |
|---|---:|---:|
| Two groups as chosen | 0.8978 | 0.8167 |
| One group as chosen | 0.8982 | 0.8144 |
| Two groups, always four parents each | 0.8986 | 0.8183 |
| Two groups, vary unusual places too | 0.8985 | 0.8181 |
| Two groups, parents can mix freely | 0.8977 | 0.8134 |
| Two groups, no voluntary exchanges | 0.8854 | 0.7986 |
| Two groups, no unusual choices | 0.8703 | 0.7972 |
| One group, four high scores and four random | 0.8801 | 0.7769 |
| One group, adjust random picks and pause | 0.8777 | 0.7828 |
| Winner of each of eight contests | 0.8625 | 0.7734 |
| Best trade-offs, then highest scores | 0.8631 | 0.7803 |

Only the first two rows formed the planned decision. Extra comparisons help choose new tests. Removing unusual picks or voluntary exchanges hurt the split more than letting every parent mix. The chosen plan kept a single unusual place. A version that changed this number averaged 1.39 and did about as well.

## How quickly does a breeder need to know?

A change could stand for a different buyer preference. It does not simulate an actual weather event or pest. Each round after the first had one chance in 50 of a switch in the random case. Holding the changes fixed, we delayed announcements. At ten rounds, the reported goal differed from the true one about 17% of the time. Both plans did worse in all 32 sets.

| Rounds late | Wrong goal in use | One group | Two groups |
|---:|---:|---:|---:|
| 0 | 0.0% | 0.9085 | 0.9083 |
| 1 | 1.9% | 0.9031 | 0.9032 |
| 2 | 3.8% | 0.8970 | 0.8984 |
| 5 | 9.2% | 0.8835 | 0.8844 |
| 10 | 17.1% | 0.8647 | 0.8655 |
| 20 | 29.9% | 0.8312 | 0.8310 |

Only zero and ten were part of the original comparison. We added the other delays after seeing those results. A ten-round wait cost one group 0.0437 points on average and two groups 0.0428. Ask how long it takes to get reliable buyer or field information before investing in a second group.

### Why the choice of measure matters

* The split improved the score of parents by 0.0281. It kept less genetic variety in every test set. The score for trial choices barely changed. A program judged only on its parents could reach the opposite conclusion.
* Across the first 15 rounds after true changes, two groups led by 0.0023, with a 95% range of −0.0004 to +0.0050. Overlapping periods counted once. In each run’s worst block of 100 rounds, the split averaged 0.0150 less. We used 24 consecutive blocks without overlap.
* Missed failures affected 1.15% of two-group trial choices and 0.98% for one group. Neither chosen plan stopped early. Among all 7,680 tests, 26 ended with too few qualified plants. Those runs kept zero scores for all remaining rounds. Only actual choices entered failure rates.

### What would change our decision?

Equal test counts can hide the costs of storage, separate parent groups and staff time. The plans also had different choices of when to bring plants back. Giving the one-group plan the same return rule as the split produced 0.8980. Matching the rule can still produce different dates. The model assumes independent inherited features at 30 positions, simplified inheritance and no seasonal limits. Test a realistic information delay, actual costs and a minimum acceptable saleable yield on new cases before changing a program.
