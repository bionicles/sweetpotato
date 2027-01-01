# Sweetpotato trial planner

[**Open the planner**](https://bionicles.github.io/sweetpotato/) · [Research and harvest calculator](https://bionicles.github.io/sweetpotato/research.html) · [Printable report](reports/research.pdf) · [Release v0.9.0](https://github.com/bionicles/sweetpotato/tree/v0.9.0)

Plan a sweetpotato field trial, check whether the crew can carry it out, and compare a saved forecast with the harvest. You can start with a practice farm in your browser. No account or installation is needed.

**Use the estimates for planning.** This project models a hypothetical Charleston program. It has no live connection to Clemson University or the U.S. Department of Agriculture. The field model has yet to prove its accuracy on a future local harvest. It cannot certify food safety, disease resistance or readiness to release a variety.

[Quick start](#quick-start) · [Orientation](#orientation) · [Reference](#reference) · [FAQ and troubleshooting](#faq-and-troubleshooting)

## Quick start

### Plan a trial that relies on rain

Suppose you have 12 plots and no irrigation equipment. Use the v0.9.0 practice farm to find a schedule, check the work and save a forecast. Start in a fresh tab so you can keep any existing work.

1. Open [Plan](https://bionicles.github.io/sweetpotato/#plan). Leave the defaults in place. The starting estimate is **14,054 pounds per acre** that a buyer might accept after sorting and storage.
2. Select **Compare plans**. The example checks 1,008 plans. The highest estimate assumes automatic watering. Scroll to **What if we rely on rain?** and select **Use rain-only plan**.
3. Check that the plan now shows **15,392 pounds per acre**, with planting on June 1 and harvest on September 14. The rain-only and automatic plans use different lines. Comparing those two plans cannot tell you what irrigation alone would do.
4. Open **Jobs** in the same tab. Check the work dates and the estimated 29.1 staff hours. **Stock unchecked** means you still need to confirm enough young plants are available.
5. Open **Records**. Choose **Save plan**, **Export forecast** and **Blank plot sheet**. You should have a plan you can reopen, a forecast to keep and a sheet with 12 plot rows.

To resume, choose **Records → Open saved plan** and select the file ending in `.json`. Files stay on your device. Closing the tab discards unsaved changes.

## Orientation

A **line** is a group of plants tracked under one name. Each **block** is a set of nearby plots containing the same comparison line and three candidates. The practice farm repeats this arrangement three times. The comparison line gives you a common reference across blocks. A line can be a named variety or a candidate still under evaluation.

| Your question | Where to go |
|---|---|
| Can I cover the costs at the price my buyer pays? | [Compare two harvests](https://bionicles.github.io/sweetpotato/research.html#calculator) using the weight the buyer accepts. |
| Which candidates meet the buyer’s requirements? | [Trials](https://bionicles.github.io/sweetpotato/#trials) shows the measurements behind each decision. Review a sample of excluded lines too. |
| Can we do the work on time? | [Jobs](https://bionicles.github.io/sweetpotato/#jobs) checks staff, equipment, other bookings and planting material. Exporting a calendar creates reminders only. |
| How well did the forecasts work? | [Records](https://bionicles.github.io/sweetpotato/#records) scores a saved plan. The [history checker](https://bionicles.github.io/sweetpotato/#stations) compares past seasons separately. |
| Which assumptions still need evidence? | [Evidence](https://bionicles.github.io/sweetpotato/#audit) lists gaps and the measurements needed to close them. |

### What the field checks tell us

**Estimating a harvest and choosing a line are different tasks.** At two [North Carolina stations](research/carolina.md), the average over up to three earlier years missed commercial root weight by 14.55 kilograms per plot. Repeating each line’s last result missed by 17.16. The site average gives every line the same estimate, so it cannot rank candidates. Of 95 earlier line results, 44 lacked complete follow-up.

**Check the watering assumptions before committing resources.** In a [Charleston study](research/charleston.md), repeating each line’s 2018 result missed 2019 marketable yield by 3,136 kilograms per hectare on average. The automatic watering model missed by 6,460 and overestimated all nine lines. The study used different watering and grading procedures. [Explore the nine lines](https://bionicles.github.io/sweetpotato/#local).

### What the simulations tell us

The [selection experiments](research/islands.md) ask which plants to keep as parents when priorities change. Over 2,400 simulated generations, splitting parents into two groups showed no clear advantage over keeping one group with six high-scoring parents and two unusual ones. The scores measure performance under invented priorities. They do not predict farm yield or profit.

## Reference

### Files and units

| File | What to do with it |
|---|---|
| Saved plan (`.json`, structured text) | Reopen the trial with its settings and earlier records. Keep a dated copy before planting. |
| Forecast (`.csv`, comma-separated values) | Keep the original predictions in pounds per acre. Use the saved plan to score the harvest. |
| Plot sheet (`.csv`) | Enter actual area in square feet and weights in pounds. Keep the original site, plot and line names. |
| History sheet (`.csv`) | Use kilograms per comparable plot. Loading this sheet leaves the active plan unchanged. |

[File formats and examples](research/data.md) · [Field methods](research/field.md) · [Glossary](research/glossary.md) · [Assumptions and estimates](field/manifest.json) · [Validation checklist](research/validation.md)

### Research index

Each SP number identifies a study. Follow the study links for methods, results and limitations.

| Studies | Question and supporting material |
|---|---|
| SP-01 to SP-04 | [How should we choose parents?](research/paper.md) · [Proposed retesting study](research/next.md) · [Random choices](research/exploration.md) |
| SP-05 to SP-09 | [How do diversity and stored plants affect adaptation?](research/long.md) · [Study plan](research/SP05.md) |
| SP-10 | [One group or two?](research/islands.md) · [Study plan](research/SP10.md) · [48 strategies](reports/SP10/summary.csv) |
| SP-11 to SP-13 | [Historical forecast errors](reports/SP11/external.csv) · [Buyer requirements](research/quality.md) · [Work schedules](research/operations.md) |
| SP-14 and SP-15 | [Charleston estimates](reports/SP14/predictions.csv) · [North Carolina comparisons](reports/SP15/) · [Sources and checks](evidence/trials/README.md) |

[Grower questions](research/grower-needs.md) · [Program design](research/plan.md) · [Research journal](research/journal.md) · [Design decisions](research/decisions.md) · [Published sources](research/sources.md) · [Future experiments](research/ideas.md)

For the original study files, random number settings and the commits recording the study rules, see the [v0.9.0 archive guide](https://github.com/bionicles/sweetpotato/blob/v0.9.0/README.md#how-to-read-the-data).

### Reproduce v0.9.0

To use the app offline, download the [release archive](https://github.com/bionicles/sweetpotato/archive/refs/tags/v0.9.0.zip), extract it and open `docs/index.html`. Keep the `docs` folder together for the research page and report.

To verify the calculations, use a fresh directory with at least 1 GB free. The tested setup used 64-bit Debian Linux, Git, Python 3.12.14, Node.js 24.22 and g++ 14.2 with C++17 support.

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

The checksum command checks downloaded files against the release. Expect **45 tests** and **84 matching files**. The replay takes several minutes and writes to `.build/replay`. It starts from archived inputs, including North Carolina summaries. [Recheck the original plot records](evidence/trials/README.md#north-carolina-advanced-yield-trials) separately with network access.

<details>
<summary>Optional browser checks, report generation and individual studies</summary>

Install the report tools in the same Python environment. The tested setup used Chromium 156 at `/usr/bin/chromium`, Playwright 1.62.0, Pandoc 3.1.11.1 and Liberation fonts.

```sh
python3 -m pip install -r requirements-reports.txt
npm install --prefix .build/a11y axe-core@4.10.3
python3 -m checks.planner
python3 -m checks.browser
python3 -m checks.print_report
```

The last command replaces the PDF. Fonts and document metadata can vary. Use a separate copy for commands that replace archived outputs.

* To regenerate SP-10, run `python3 -m twin.islands.study development`, `python3 -m twin.islands.study validation`, `python3 -m twin.islands.analysis` and `python3 -m twin.islands.delay` in order.
* To regenerate SP-11 through SP-15 and both pages, run `python3 -m twin.field`, `python3 -m twin.requirements`, `python3 -m twin.calendar`, `python3 -m twin.charleston`, `python3 -m twin.carolina` and `python3 -m twin.render` in order.
* See the [data guide](research/data.md) for the simulation files and the [Blood audit](blood/README.md) for an independent arithmetic check.

</details>

## FAQ and troubleshooting

### How do I use my own lines?

Save any current work first. In **Records → Start fresh with my lines**, download **Example line list**. Enter 4–12 unique names, with the comparison first. If you have no genetic measurements, leave the second column empty and keep the comma after each name. Import the list, set your site in **Plan** and choose **Update plan**.

### Why do zero plans fit?

Check the warnings in **Plan** and the blocked dates in **Jobs**. In **Trials**, confirm that at least three candidates meet the buyer’s requirements. If stock checking is on, missing counts mean zero available plants. Without genetic measurements, a positive minimum for genetic variety blocks the search. Only set it to zero if your trial can proceed without that check.

### Why is a measurement missing from the forecast?

The planner uses earlier results from the same site available **before** the planning date in Jobs. Check the result’s availability date, line name and site. A measurement received on the planning date is too late for that comparison.

### How do I record a failed or unmeasured plot?

Use `failed` with zero total weight and zero weight passing the first sort for a lost crop. Use `missing` with blank measurements if nobody measured it. Keep a row for every plot, including failed and unmeasured ones. Reopen the original plan, choose **Check completed sheet**, review the errors and save a new copy after advancing the season.

### Does a 100% chance mean the harvest is guaranteed?

No. It means every modeled case reached the target. The planner reuses 35 years of airport weather and assumed chances of better or worse harvests. Conditions at your field can fall outside those cases.

### What do “stable” and “shift” mean?

**Stable** keeps the scoring priorities fixed. **Shift** changes them during the simulation. In the [24-round example](research/exploration.md), the change starts at round 13. In the [300-generation study](research/long.md), priorities change five times. Neither label describes a weather event.

### What if the replay reports a difference?

Check the release tag and run `sha256sum -c SHA256SUMS` before regenerating files. Compare the first differing file with the archive. Processor and numerical library differences can affect the last digits. Record the discrepancy and investigate it before citing the result.
