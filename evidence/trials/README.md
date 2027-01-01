# External benchmarks for sweetpotato

The public numerical extracts were checked on 1 January 2027. Values describe the populations and measurements in the sources. The Charleston summaries describe an actual local experiment. No rows identify individual plots.

* [Mwanga et al. (2021), Table 7](https://doi.org/10.3389/fsufs.2021.616674). © 2021 the authors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Extracted and renamed the line, type and two root yield columns, removed summary rows and other columns. The HTML table contains 47 named lines with both columns from Umbeluzi, Mozambique, 2015–17. The starred column is optimum irrigation. The other is midseason drought. Use named rows as printed, including zeros and reversals. The discussion and summary rows do not consistently identify the same overall mean. We recompute from named rows.
* [Rukundo, Shimelis, Laing and Gahakwa (2017), Table 5](https://doi.org/10.3389/fpls.2016.01981). © 2017 the authors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retained 56 direct and reciprocal cross rows, keeping three site values per trait. Omitted parental rows and published means. A cross label is a family in this check. Source NA and zero cells preserved. Treat zero dry matter as missing. A printed zero yield might reflect a missing family, so test both retaining and excluding those rows. No individual plant or raw plot records inferred.
* US Department of Agriculture, National Agricultural Statistics Service, Vegetables Annual Summary, Sweet Potato for Fresh Market and Processing, North Carolina rows for yield and price. Publications from [2020](https://esmis.nal.usda.gov/sites/default/release-files/02870v86p/0r967m63g/g732ds90j/vegean20.txt), [2023](https://esmis.nal.usda.gov/sites/default/release-files/02870v86p/hq37x121v/nv936d86t/vegean23.txt) and [2026](https://esmis.nal.usda.gov/sites/default/release-files/795772/vegean26.txt) each supply the prior three years. One hundredweight (cwt) is 100 pounds. The series spans changes in the survey program. Prices mix outlets and grades. Do not substitute state total yield for a plot's paid weight.

The Mozambique and Rwanda tables report metric tonnes of storage roots per hectare. Dry matter is the percentage of root weight left after water removal. Our external checks are descriptive. Shared sites, years and parents prevent treating the rows as independent field replications.

The seedling example uses the same Rukundo et al. article, Table 3. © 2017 the authors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Kept the 56 named direction-specific family rows and three numerical columns. Omitted compatibility labels, row numbers and summary. Rates and mean seeds per capsule are rounded study summaries with different denominators. This is a source of joint example scenarios, without a mapping to the planner's parents.

## Charleston field experiment

Adapted from P. A. Wadl, H. T. Campbell, W. B. Rutter, L. H. Williams III, V. Murphey, J. Culbreath and M. Cutulle (2023), [A sustainable approach for weed and insect management in sweetpotato: breeding for weed and insect tolerant/resistant clones](https://doi.org/10.1017/wet.2022.99), Weed Technology 37, 60–66. [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The analysis and changes here are ours.

* [Lines](charleston-lines.csv) takes total, marketable and U.S. No. 1 weight from Table 5 and the percentage of roots free of soil insect damage from Table 7. Kept the printed comparison groups. Each row is an average for one line in one year across treatments.
* [Weeks](charleston-weeks.csv) takes three yield columns with groups from Table 4. Zero means cultivation alone. Each row averages across lines. A blank group means no letter was printed. Never merge the two tables as if each combination had been observed at these values.
* [Seasons](charleston-seasons.csv) transcribes planting dates, days and rainfall from the paper's methods and discussion. Dates at 120 days and airport totals are our calculations. Weights in kilograms per hectare were rounded by the authors to the nearest ten. We renamed columns and put years in separate rows. We omitted other traits.

The [publisher PDF](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/BB8AEF6DBFDE0FF92EF7F1E525E00E9B/S0890037X22000999a.pdf/div-class-title-a-sustainable-approach-for-weed-and-insect-management-in-sweetpotato-breeding-for-weed-and-insect-tolerant-resistant-clones-div.pdf) had SHA-256 digest `5a003784f6183b8c06371ccb016c652f8a19eb5c62750e48856d9e4b025aadff`. From the repository root run `python3 -m checks.source_charleston path/to/paper.pdf` with Poppler's pdftotext installed. This checks the 96 numerical entries and group labels against the printed tables. The seasons file was read separately. Published summaries do not fully reconcile. In 2019 the nine line means average 10,886 marketable kilograms per hectare and the four treatment means average 10,820. We cannot account for the difference without more information.

## North Carolina Advanced Yield Trials

North Carolina State University, sweetpotato breeding program, Advanced Yield Trials at Cunningham Research Station and Clinton Horticultural Crops Research Station, 2008–2015. Retrieved on 1 January 2027 from [SweetPotatoBase](https://sweetpotatobase.org/) via the [Breeding API, version 2](https://sweetpotatobase.org/brapi/v2/studies/1410). An API is a way to request standardized records from a database. These public records may be revised and have no individual license specified. The [site policy](https://sweetpotatobase.org/usage_policy) asks users to credit the producers and respect their first global analysis. This project reports a narrow forecast check with derived summaries. No raw plot records are redistributed. We found no associated analysis plans or study publications linked in these trial records. Check the policy again and resolve any overlap with the producers before a manuscript submission.

| Season | Cunningham | Clinton |
|---|---|---|
| 2008 | [1410](https://sweetpotatobase.org/breeders/trial/1410) | [1411](https://sweetpotatobase.org/breeders/trial/1411) |
| 2009 | [1428](https://sweetpotatobase.org/breeders/trial/1428) | [1429](https://sweetpotatobase.org/breeders/trial/1429) |
| 2010 | [1447](https://sweetpotatobase.org/breeders/trial/1447) | [1448](https://sweetpotatobase.org/breeders/trial/1448) |
| 2011 | [1464](https://sweetpotatobase.org/breeders/trial/1464) | [1465](https://sweetpotatobase.org/breeders/trial/1465) |
| 2012 | [1478](https://sweetpotatobase.org/breeders/trial/1478) | [1479](https://sweetpotatobase.org/breeders/trial/1479) |
| 2013 | [1498](https://sweetpotatobase.org/breeders/trial/1498) | [1499](https://sweetpotatobase.org/breeders/trial/1499) |
| 2014 | [1522](https://sweetpotatobase.org/breeders/trial/1522) | [1521](https://sweetpotatobase.org/breeders/trial/1521) |
| 2015 | [1544](https://sweetpotatobase.org/breeders/trial/1544) | [1543](https://sweetpotatobase.org/breeders/trial/1543) |

Each description gives 50-foot plots. We do not know the exact harvested area. The database reports kilograms per net plot, meaning the portion counted at harvest. Use the two reported weights tagged CO_331:0000220 (commercial) and CO_331:0000237 (total). Compare the commercial weight against the sum of grades 0000609, 0000610 and 0000611. Also check total less rejects (0000612). Plot 242458 in study 1543 had a 10.06 kg difference for the first calculation. All total-minus-reject checks agreed within 0.02 kg. We did not alter any weight. Eight plots had neither weight. We matched stable database line identifiers across sites and years, checked names, retained the source's check and test roles and verified four planned plots per line.

[carolina.json](carolina.json) stores trial references, a SHA-256 fingerprint of the normalized input, grade flags and station-year summaries. A fingerprint is a compact value for detecting a change in a file or collection. The ordinary offline replay starts at these summaries. To repeat the source step with network access, run the following from the repository root.

```sh
python3 -m checks.source_carolina
python3 -m checks.audit_carolina
```

The first command caches the public study list, plot lists and measurements in .build/nc-source and compares derived summaries with the release file. Use a new cache directory with `--cache` to request fresh records. The audit uses the default cache. It independently matches names, uses exact fractions for weight arithmetic and checks the primary commercial errors and choices. If a source changes, investigate the difference before citing new numbers. Keep any downloaded raw files outside the public archive.
