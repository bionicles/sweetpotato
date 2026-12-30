# Sweetpotato · Which eight plants should advance?

[**Explore the atlas**](https://bionicles.github.io/sweetpotato/) · [Research plan](research/plan.md) · [Printable study](reports/research.pdf) · [Plain-language glossary](research/glossary.md) · [Reproduction](#reproduce-v010)

This repository asks how a hypothetical Charleston breeding program should spend its next testing dollar. The long-term aim is a digital twin, a model that stays connected to real decisions and is checked against new observations. Version 0.1.0 provides a synthetic starting point. The plant data are artificial. Only the regional weather display uses measured conditions. No affiliation, endorsement, food safety decision or field performance is implied.

## What we learned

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

## Reproduce v0.1.0

Use Git, Python 3.12.14 and the pinned numerical packages. The tested computer ran 64-bit Debian Linux. Run these commands from a fresh directory. The file check verifies the downloaded copy. The replay rebuilds the evidence in a separate folder and compares it with the archived results.

```sh
git clone --branch v0.1.0 --depth 1 https://github.com/bionicles/sweetpotato.git
cd sweetpotato
sha256sum -c SHA256SUMS
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s checks -v
OPENBLAS_NUM_THREADS=1 python3 -m checks.replay
```

Exact reproduction covers 18 files including arrays, tables, decisions and the interactive page. Arithmetic libraries and processor differences can affect the last digits. Investigate differences before citing results. Checksums identify file changes relative to this version. They cannot establish scientific validity.

**Optional report checks.** Install `requirements-reports.txt` in the same environment. The tested setup used Chromium 156 at `/usr/bin/chromium`, Playwright 1.62.0, Pandoc 3.1.11.1 and Liberation fonts. Run `python3 -m checks.browser` to exercise both screen sizes offline and `python3 -m checks.print_report` to reprint the two manuscripts. PDF metadata and screenshots can vary by device and date. Check the archived files before reprinting. See [Blood instructions](blood/README.md) for the optional independent calculation.

### How to read the data

Each study uses independent simulated populations for development and validation. Stream identifiers are 1 and 2 for SP-01, 3 and 4 for SP-02. The shared seed is 30012027. Event channels 1–5 cover founders, offspring, measurement noise, repeat measurements and the lottery. The same events are paired within a comparison. Study-specific estimates must be compared against their own controls. Development data and now-public validation cases must never be used as fresh confirmation.

| File | Meaning |
|---|---|
| development.npy, validation.npy | Five axes in order of rule, scenario, world, evaluated cycle and metric. Read names and units alongside the matching JSON metadata. World indices begin at zero. |
| choice.json | All development means and the selected challenger. Recorded before the corresponding validation. |
| summary.json | Terminal paired interval, decision, per-scenario effects, interaction, sensitivity to removing one world and development overlap. |
| trajectories.csv | Cycle means across worlds. Value is average hidden benefit with zero for failed places. Diversity averages 2p(1−p), where p is the fraction of copies of a variant. Exceed is the share of scheduled places above the hidden cutoff. Active and assayed are proportions of worlds. Above and slots are counts. q10 and q90 mark the lower and upper tenths of the value distribution. |
| paired.csv | Per-world terminal score differences by scenario and the equally weighted mean. |
| climate.csv | Observed airport weather only. See [station details and units](research/sources.md). |

### Version history and updates

The SP-01 design was recorded at `920efc0` and its choice at `b97e38b`. The SP-02 design and choice are `13523cb` and `30fda85`. The release tag identifies the complete analysis and public page. Before publishing a new version, update VERSION and the dated interpretation, rerun the checks, review the changed assumptions, refresh SHA256SUMS, create a new tag and publish only the checked docs directory to the gh-pages branch. Keep prior study locks and release tags intact.
