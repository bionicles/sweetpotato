# Evidence and data lineage

[Definitions](glossary.md). Sources checked on 2026-12-30 UTC. Institutional pages support context only. Published-study notes below are based on bibliographic records and abstracts retrieved through OpenAlex. Read full methods, confirm terms and reconstruct comparators before treating external results as benchmarks.

## Local setting and crop evidence

| Key | Record | What it supports and what remains uncertain |
|---|---|---|
| S1 | [USDA Agricultural Research Service, Charleston Vegetable Research](https://www.ars.usda.gov/southeast-area/charleston-sc/vegetable-research/) and [project directory](https://www.ars.usda.gov/research/programs-projects/?modeCode=60-80-05-00) | The lab describes cooperation with Clemson and combining quality, yield and protection. Project titles include sweetpotato viruses, root-knot nematode and wireworm. Project titles are not local incidence records. One project explicitly targets the Pacific Northwest. |
| S2 | [Clemson Coastal Research and Education Center](https://www.clemson.edu/cafls/coastal/) | Describes vegetable research, protection and postharvest work. The laboratory complex and research fields have distinct listed addresses. No plot boundaries or trial data inferred. |
| S3 | [Mollinari et al. 2020](https://doi.org/10.1534/g3.119.400620) | A family study of six-copy inheritance reports predominantly paired chromosomes alongside more complex configurations. Independent positions are a deliberate simplification. |
| S4 | [Chaves et al. 2026](https://doi.org/10.1007/s00122-026-05204-x) | Compared ways to analyze 1,138 clones over six observation trials. Motivates benchmarking a single joint model against two-stage estimates that retain error correlations. |
| S5 | [Rickman et al. 2025](https://doi.org/10.1038/s41598-025-93415-5) and [Zhao et al. 2024](https://doi.org/10.3390/genes15081047) | Reported dry matter and beta-carotene tradeoff, and a public panel of 3,120 genetic positions. Neither supplies this simulation's effect sizes. |
| S6 | [Naidoo et al. 2024](https://doi.org/10.1007/s10681-023-03276-0) | Early testing across three sites measured protein and other traits. Test the cost of shortening the calendar locally. |
| S7 | [Swanckaert et al. 2023](https://doi.org/10.1002/csc2.20996) | Ugandan study reports 8,097 genotypes from 1,097 families evaluated across five environments. A useful parent-selection comparator with different populations. |
| S8 | [Mugisa et al. 2023](https://doi.org/10.1007/s10681-023-03225-x) | The reported association of weevil resistance and yield cost in Ugandan material motivates measuring tradeoffs. Do not import its coefficient. |
| S9 | [Gorjanc et al. 2018](https://doi.org/10.1007/s00122-018-3125-3) | Wheat simulation optimized crosses to manage diversity and gain. A comparison method, with no implied sweetpotato performance. |
| S10 | [Katayama et al. 2017](https://doi.org/10.1270/jsbbs.16129) and [SweetPotatoBase](https://sweetpotatobase.org/) | Different processing and fresh markets, crossing compatibility, and a potential data catalog. No permission or local data assumed. |

## Regional weather

[NOAA](https://www.ncei.noaa.gov/pub/data/ghcn/daily/), the US National Oceanic and Atmospheric Administration, maintains the Global Historical Climatology Network daily archive. See [station list](https://www.ncei.noaa.gov/pub/data/ghcn/daily/ghcnd-stations.txt), [file conventions](https://www.ncei.noaa.gov/pub/data/ghcn/daily/readme.txt), [station data](https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/USW00013880.dly) and [dataset citation](https://doi.org/10.7289/V5D21VHZ).

Station USW00013880, Charleston International Airport, 32.8994° N, 80.0408° W, elevation 11.9 m. Original file SHA-256 checksum at retrieval was `4f4ac8c3f64c6d339a68365f29e713098a41474da8252c802e70e5e88efc5e63`. This live file changes. The [archived extract](../evidence/charleston.dly) retains 350 complete fixed-width records selected by this expression on the original station file.

```sh
LC_ALL=C grep -E '^USW00013880(199[1-9]|20[01][0-9]|202[0-5])0[5-9](PRCP|TMAX)' USW00013880.dly > charleston.dly
```

The [reader](../twin/weather.py) divides tenths by ten and drops missing values (−9999) and nonblank quality flags. It preserves the reported numeric value of trace rainfall. No monthly result is reported with incomplete daily coverage. In this extract both elements have 5,355 accepted days. TMAX is the monthly average of daily highs in degrees Celsius, PRCP the monthly precipitation total in millimeters. May through September is an illustrative observation window. The station record is independent of the artificial stress priority shift.

## Methods for further work

* [Gneiting and Raftery on proper scoring](https://doi.org/10.1198/016214506000001437) and [Howard et al. on confidence sequences](https://doi.org/10.1214/20-AOS1991) give statistical background. The plan's simple bound uses a sum of error allowances across looks.
* [BrAPI](https://brapi.org/) is a standard for exchanging breeding data. [MIAPPE](https://www.miappe.org/) defines minimum information for reporting plant measurements. Check local fields against both before exporting.
* [AAE reference](https://github.com/CHSZLab/AgenticAlgorithmEngineering/blob/main/AAE.md) informed the research loop only. AAE means Agentic Algorithm Engineering, a process of testing an algorithm change against a stated prediction. No code was copied or contributed upstream.

## Charleston harvests and October weather

[Wadl and colleagues (2023)](https://doi.org/10.1017/wet.2022.99) provide local evidence on nine lines, weeding, marketable size grades and insect injury at the U.S. Vegetable Laboratory. See the [source, license and transcription check](../evidence/trials/README.md#charleston-field-experiment) and [SP-14](charleston.md). These are summaries. They cannot identify a particular line's response to extra weeding.

The planner adds [October](../evidence/october.dly) from the same archived station download described above. This gives 1,085 additional complete days, 6,440 in total. The earlier five-month weather chart keeps its original extent.

```sh
LC_ALL=C grep -E '^USW00013880(199[1-9]|20[01][0-9]|202[0-5])10(PRCP|TMAX)' USW00013880.dly > october.dly
```

## Repeated North Carolina harvests

The [NCSU study directory and checks](../evidence/trials/README.md#north-carolina-advanced-yield-trials) describe 16 trials at two stations, their data-use policy and a source-level replay. NCSU is North Carolina State University. The [analysis](carolina.md) uses public breeding records, which may include preliminary data. These records are separate from the statewide statistics used in SP-11. We did not find a peer-reviewed validation of these particular forecasts. The source provides weight, plot identity, line and check status. We still lack the actual forecast, measurement release dates, reason each candidate did or did not return, local water history and accepted delivery quantity.
