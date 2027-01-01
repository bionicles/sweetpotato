# Sweetpotato · Plan a breeding trial

[**Open the planner**](https://bionicles.github.io/sweetpotato/) · [Trial guide](research/field.md) · [Validation audit](research/validation.md) · [Assumptions and gaps](field/manifest.json) · [Research and calculator](https://bionicles.github.io/sweetpotato/research.html) · [Printable report](reports/research.pdf) · [Reproduction](#reproduce-v090)

**Version 0.9.0 is a scenario planner with manual updates.** A digital twin should track the state of a specific real program and demonstrate reliable predictions on new data. We have no verified connection to a Charleston breeding program or independent test on a future season. None of these results represents an endorsement, release recommendation, food safety decision or prediction of commercial gain.

**Should we plan around last year's harvest?** [Test a trial history](https://bionicles.github.io/sweetpotato/#stations). We checked eight years of trials at two North Carolina stations. Using up to three years of site averages missed commercial weight by 14.55 kilograms per plot on average. Repeating the same line's previous result missed by 17.16. The longer average gives every line the same prediction, so it cannot tell you which one to keep. Of 95 prior line results, 44 had no complete follow-up. [Read how that affects the comparison](research/carolina.md).

**Did the model beat last year's harvest in Charleston?** [Try the nine lines](https://bionicles.github.io/sweetpotato/#local) from a [published USDA and Clemson study](https://doi.org/10.1017/wet.2022.99). For 2019 marketable yield, the average miss was 3,136 kilograms per hectare using each line’s 2018 result, 3,247 using the rain-only model and 6,460 with automatic watering. The study used a different watering schedule and grading time. See the [comparison](research/charleston.md) and [180 estimates](reports/SP14/predictions.csv). Compare your own forecasts in Records over two consecutive harvests.

**Can the trial run on those dates?** In [Jobs](https://bionicles.github.io/sweetpotato/#jobs) check other trials, free plants, staff hours and equipment. In the [calendar study](research/operations.md), moving one job restored 112 possible plans in a weekday-only example. Extra scheduling freedom could not replace missing land. These are invented stress tests.

**A high-yielding shortlist can hide useful lines.** At one Rwandan site a strict dry matter check more than doubled the qualifying yield of three choices while excluding 33 of 43 families that met the target locally. See the [cross-site study](research/quality.md) and [every choice](reports/SP12/choices.csv). The result supports checking some rejected lines locally.

## What you can do

1. Compare a fixed reference and three candidate lines across repeated plots. Set a water allowance, work hours, land, costs and a buyer target. Compare planting dates, harvest ages, watering and trial groups. A better plan inside the model can still be worse in the field.
2. Check the plot list, genetic variety, likely demand for nursery space and draft work dates. Assign owners and download a spreadsheet or calendar. Dates, costs and probabilities are examples until verified.
3. Use Records to save a local copy and export a forecast before harvest. Reopen that copy to score actual plot outcomes. Keep failures separate from missing measurements. Advance the season and save again. Imports stay in the browser. The model never promotes itself to verified status.
4. Check the [published data extracts](evidence/trials), [460 retrospective comparisons](reports/SP11/external.csv) and [manifest](field/manifest.json). Four of eight leading irrigated lines also ranked in the top eight under drought in one study. A three-site yield comparison reversed when printed zeros were excluded. The studies do not validate the full planner.
5. Open Trials to try invented measurements or load your own for up to 15 qualities. Require each candidate to meet all buyer limits, then compare plans. Check the reasons for every hold and draw a sample for separate review. Save the draw before updating the plan. Only results available before the planning date count.

The field guide describes what remains open, including compatibility, nursery and field histories, soil measurements, storage grades, safety, quality and weather-related losses. [Program plan](research/plan.md) · [Record formats and units](research/data.md) · [Glossary](research/glossary.md)

## What growers and breeders can use

[Farm questions and evidence](research/grower-needs.md) · [Compare two harvests](https://bionicles.github.io/sweetpotato/research.html#calculator) · [Two-group study](research/islands.md) · [Plan recorded in advance](research/SP10.md) · [Results](reports/SP10/summary.csv)

**For growers**, compare the weight a buyer accepts after sorting and storage, the price paid and the full cost per acre. The page includes a local calculator for one outlet and links to field comparisons, interviews, grades and handling guidance. These questions come from published evidence, without a representative survey of South Carolina growers.

**For breeders**, use one group with six high scores and two unusual parents as the comparison for the next simulation. Splitting into two groups did not clear the planned threshold. In 32 fresh test sets over 2,400 generations the split averaged 0.8978 against 0.8982 under four kinds of change. The difference was −0.0004 with a 95% range of −0.0019 to +0.0010. Both plans lost about 0.043 when the same random changes were announced ten rounds late.

We searched 48 two-group settings and 35 one-group alternatives on practice cases. The chosen split adjusted group size, exchanges and use of stored plants, keeping one unusual place. The fresh comparison includes 48 rules, including a version varying all four decisions. Every plan could test 48 plants and choose eight parents. We measured the eight best trial choices separately. These are simulated decisions, with no yield or price forecasts.

## 300 generations, 12 objectives and 21 selection rules

[**Long-run paper**](research/long.md) · [Protocols](research/SP05.md) · [Raw data guide](research/data.md) · [16 follow-up experiments](research/ideas.md)

The adaptive rule multiplied the fraction of starting genetic diversity lost by three, rounded to the nearest whole number of random places, then gave every place to the top scores for eight generations whenever priorities changed. Its comparison against five elite and three random picks was locked before validation. In the open population under changing priorities it gained **0.0031** on a zero-to-one scale. The 95% interval of −0.0020 to +0.0081 included zero.

* **What is elite?** With 12 artificial benefits, 99.7% of eligible founders were on the first Pareto front, the group that no other eligible option could beat on one benefit while matching all the rest. Ranking by today's score, the weakest trait, the contribution to a team and future offspring value answer different questions.
* **Can variety help?** After a change, offering eight distinct stored founders once rather than eight copies of one raised later mean score by 0.0228. The median effect was zero. In a separate closed experiment, spending 100 generations seeking novelty preserved later options at a substantial earlier score cost.
* **When should a reserve be used?** With the same number of introductions and a cap of two per generation, prompt access after a change gained 0.0164 over regular access in a separate repeat test. Hidden screen misses rose from 0.62% to 1.05%. Verify measurement reliability and the cost of delays before using this result to guide decisions.

The long runs use four groups of three artificial benefits. Stable keeps 85% of the score on one group. Shift moves that weight to a different group five times. The earlier three-benefit pilot below used a different definition.

## What does a random place buy in the earlier pilot?

[Explore 12 rules](https://bionicles.github.io/sweetpotato/research.html#earlier) · [SP-04 comparison](research/exploration.md) · [Design](research/SP04.md) · [Results](reports/SP04/contrasts.csv)

**Stable** assigns 50% of the score to yield, 30% to dry matter and 20% to performance under stress for all 24 cycles. **Shift** starts with those same priorities. At cycle 13 it changes them to 20%, 20% and 60%. This changes the scoring rule. Neither scenario introduces a weather event.

Among eight places, reserving one random pick after seven elite picks increased average final diversity by 4.6% relative to elite while reducing the average final score by 0.0057. Reserving two raised diversity by 10.2% and reduced the score by 0.0120. This exploratory result describes these simulations only. The comparison table includes every rule, both noise levels and both schedules. The 95% intervals describe the difference from elite for individual comparisons.

## What we learned in the first two studies

Two experiments each evaluated 24 rounds of choosing eight of 48 simulated candidates. Elite selection takes the highest eligible scores. Each alternative had to demonstrate a gain greater than 0.010 on a zero-to-one scale, including uncertainty in that estimate.

| Alternative to elite | Average change and 95% simulation interval | Conclusion |
|---|---|---|
| Reserve four places for candidates on a Pareto front, a group in which no other eligible option improves one benefit without sacrificing another | +0.0011 [−0.0051, +0.0072] | The chosen sets were identical in 89.1% of development comparisons. |
| Discount scores near a noisy measurement cutoff | +0.0140 [+0.0083, +0.0197] | Fewer above-limit choices, but the lower bound missed the required gain. |

**Next decision.** Compare the cost of retesting uncertain candidates with testing more candidates once. Keep a random retest group to distinguish the value of extra observations from the value of choosing whom to retest. Test explicitly for errors shared across repeated measurements.

[![Interactive study preview](reports/preview.png)](https://bionicles.github.io/sweetpotato/)

## Follow the evidence

* [Program design](research/plan.md) covers objectives, evidence gates, calendar, missing data, safety, resource allocation, long-run selection, inference, maps, papers, invention review and other crops.
* [SP-01 protocol](research/protocol.md) and [SP-02 protocol](research/SP02.md) record the decision rules. [Journal](research/journal.md) and [design decisions](research/decisions.md) document alternatives and limitations.
* [Study manuscript](research/paper.md) and [proposed SP-03 manuscript](research/next.md) explain the evidence and next test. [Sources](research/sources.md) identify the data and relevant published work.
* [SP-01 results](reports/) and [SP-02 results](reports/SP02/) include every development and validation run, averaged trajectories, world-level differences and decision summaries. The [Blood audit](blood/README.md) checks paired sums in a separate language.
* [Glossary](research/glossary.md) defines crop science, statistics and software terms. The site works offline from [docs/index.html](docs/index.html) with no remote code or data requests.

## Reproduce v0.9.0

For SP-10 alone, run `python3 -m twin.islands.study development`, `python3 -m twin.islands.study validation`, `python3 -m twin.islands.analysis` and `python3 -m twin.islands.delay` in sequence after setup in a disposable copy. These write to reports/SP10. The full replay below keeps the archived results separate.

Use Git, Node.js 24.22 for the JavaScript tests, g++ 14.2.0 with C++17 support, Python 3.12.14 and the pinned numerical packages. The tested computer ran 64-bit Debian Linux. Run these commands from a fresh directory. The file check verifies the downloaded copy. The replay rebuilds the evidence in a separate folder and compares it with the archived results.

```sh
git clone --branch v0.9.0 --depth 1 https://github.com/bionicles/sweetpotato.git
cd sweetpotato
sha256sum -c SHA256SUMS
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s checks -v
OPENBLAS_NUM_THREADS=1 python3 -m checks.replay
```

Exact reproduction covers 84 files including arrays, tables, decisions and both web pages. Arithmetic libraries and processor differences can affect the last digits. Investigate differences before citing results. Checksums identify file changes relative to this version. They cannot establish scientific validity.

**Optional report checks.** Install `requirements-reports.txt` in the same environment. The tested setup used Chromium 156 at `/usr/bin/chromium`, Playwright 1.62.0, Pandoc 3.1.11.1 and Liberation fonts. Run `python3 -m checks.planner` for local file and layout tests. Install optional accessibility checks first with `npm install --prefix .build/a11y axe-core@4.10.3`. Run `python3 -m checks.browser` to exercise the earlier interactive report offline and `python3 -m checks.print_report` to reprint the study manuscripts. PDF metadata and screenshots can vary by device and date. Check the archived files before reprinting. See [Blood instructions](blood/README.md) for the optional independent calculation.

To regenerate SP-11 through SP-15 and the two pages, run `python3 -m twin.field`, `python3 -m twin.requirements`, `python3 -m twin.calendar`, `python3 -m twin.charleston`, `python3 -m twin.carolina` and `python3 -m twin.render` from the repository root. These commands replace the SP-11 summary, its table of predictions, three SP-12 tables, the SP-13 calendar comparison, seven SP-14 files, four SP-15 tables and both web pages. The offline replay uses the archived inputs, including North Carolina site summaries. [Source check instructions](evidence/trials/README.md#north-carolina-advanced-yield-trials) explain how to recheck the public records independently. The standalone planner requires no server, cookies, account or data submission. Save both pages and the report together for offline navigation.

### How to read the data

SP-01 and SP-02 use independent simulated populations for development and validation. SP-04 uses a new set of 192 worlds (stream 6) without tuning. Stream identifiers are 1 and 2 for SP-01, 3 and 4 for SP-02. The earlier long runs use streams 71 through 77. SP-10 uses 101 and 102. Its [data layout](research/data.md#sp-10--2400-rounds) is different from the pilot files below. See the [data guide](research/data.md) for axes, diagnostic checks and an independent calculation. The shared seed is 30012027. Event channels 1–5 cover founders, offspring, measurement noise, repeat measurements and the lottery. The same events are paired within a comparison. Study-specific estimates must be compared against their own controls. Development data and now-public validation cases must never be used as fresh confirmation.

| File | Meaning |
|---|---|
| development.npy, validation.npy | Five axes in order of rule, scenario, world, evaluated cycle and metric. Read names and units alongside the matching JSON metadata. World indices begin at zero. |
| SP04/contrasts.csv | Each rule at cycles 1, 12, 13 and 24. Value is its score. Mean, low and high refer to the change from elite and its 95% interval. Average pools the four scenarios within each world. |
| choice.json | All development means and the selected challenger. Recorded before the corresponding validation. |
| summary.json | Terminal paired interval, decision, per-scenario effects, interaction, sensitivity to removing one world and development overlap. |
| trajectories.csv | Cycle means across worlds. Value is average hidden benefit with zero for failed places. Diversity averages 2p(1−p), where p is the fraction of copies of a variant. Exceed is the share of scheduled places above the hidden cutoff. Active and assayed are proportions of worlds. Above and slots are counts. q10 and q90 mark the lower and upper tenths of the value distribution. |
| paired.csv | Per-world terminal score differences by scenario and the equally weighted mean. |
| climate.csv | Observed airport weather only. See [station details and units](research/sources.md). |

### Version history and updates

The [SP-15 plan](research/SP15.md) was recorded in `f4c389c` with two sensitivity checks in `6ea05c0` and a later grade check in `19e6cc9`. The [SP-14 plan](research/SP14.md) is in `6750460`. The SP-13 plan is in `6f0e2ab` and its follow-up in `dd16d38`. The SP-12 plan is in `87a2918` and its exploratory follow-up in `af333ab`. The SP-01 design was recorded at `920efc0` and its choice at `b97e38b`. The SP-02 design and choice are `13523cb` and `30fda85`. The SP-04 comparison and amendment are `0b37abc` and `57f6a5d`. The long-run plan and training locks are `af1efdf` and `8f8e0ef`. Additional prospective checks were defined in `b09d45e`, `6780061` and `feff106`. The release tag identifies the complete analysis and public page. Before publishing a new version, update VERSION and the dated interpretation, rerun the checks, review the changed assumptions, refresh SHA256SUMS, create a new tag and publish only the checked docs directory to the gh-pages branch. Keep prior study locks and release tags intact.
