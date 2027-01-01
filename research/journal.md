# Research journal · Charleston scenario

### 2026-12-30 UTC · 01 · Scope
The named public repository was empty. Local main starts at protocol commit 920efc0. No records from a breeding program were supplied. Reference AAE.md (GitHub blob fca360bed7dcf04ec1b79462fee4528c4ee6eea3) informed hypothesis → benchmark → retain/discard. No contribution upstream. The named Markdown upload did not resolve to a readable workspace file. No procedures attributed to it. Read institutional pages for context and NOAA station data independently. No institutional endorsement assumed.

### 02 · After development, before validation
SP-01 locks sample counts, objective and decision before development. Using NumPy PCG64 seed components [30012027, split, channel, cycle], development split 1. Chose pareto-4 on unrounded average, 0.945628 versus 0.935139 for elite. One Pareto slot reproduced scalar truncation as expected since the positive weighted maximum of remaining benefit vectors is nondominated (barring numerical ties). Keep as an invariant in this study, prune redundant arms next time. Lower diversity for pareto-4 in development gives no evidence it preserves more variation. Test superiority as written, no substitution. Secondary comparisons are descriptive. Predefine the interaction as (shift minus stable at high noise) minus (shift minus stable at low noise), on the mixture vs elite difference. Slot and diversity means use the planned denominator with zeros on retirement, also report numbers active. Brier uses assayed worlds only.

### 03 · SP-01 validation and review
Validation split 2 gave +0.001059 [−0.005079, +0.007197]. No advancement. No retirements. Fresh adversarial review prompted a same-pool substitution audit, accounting decomposition, both exceedance windows and a leave-one-world-out check. These are post hoc. The protocol did not explicitly choose the window for exceedance. Both windows pass, neither changes the decision. Terminal is reported first. The review exposed an important design lesson. Counting nominal explorer slots overstated intervention intensity. The next experiment changes ranking near the screen, without granting latent information. See SP02.md for the new lock.

### 04 · SP-02 development
Split 3 selected λ = 0.25, development value 0.958108 versus 0.932267. Small differences across positive exponents do not establish an optimum. Fix this choice before the new holdout. No SP-01 outcome was used as an observation in SP-02.

### 05 · SP-02 validation
Split 4 gave +0.014005 [0.008312, 0.019697]. Positive average with insufficient evidence of the required magnitude. The discount reduces true synthetic exceedances at a cost to average benefit among clear slots in all cells. Mechanism decomposition is arithmetic, not a mediated causal effect. Compare rare-event tails with repeated measurements next. An unplanned rerun on these splits may test software equivalence only.

### 06 · Verification notes
Used the pinned Blood seed with its matching archive. Direct linking initially produced a duplicate runtime symbol. Followed the upstream linker's muldefs setting after emitting LLVM IR and compiling with LLVM 19. Both independent integer reductions matched. Replaced an exploratory profile wrapper with a read-only-by-copy observation hook. Replay checks guard against numerical drift. No external lab records or private breeding data were used.

### 07 · Release v0.1.0
Enabled GitHub Pages through the standard gh-pages publishing branch after the settings API declined direct activation. A desktop and mobile review exposed obscured month labels and a pointer event that could interfere with the year control. Moved labels, added a flat view, changed hover handling and checked both sizes offline. The research report combines the completed work with a clearly designated future study. Verified six rendered pages and extracted text. Research checks cover dosage transmission, boundaries, substitution, the identical-policy control, world pairing, score accounting, station coverage and Python dependency and duplication checks. Replayed all 18 numerical and web outputs. The remaining limitation is absent program-level evidence. Future updates require independent cases before making new performance claims.

### 08 · v0.2.0 · Stable, Shift and selection techniques
Defined both schedules and froze SP-04 at 0b37abc, then added 7+1, 6+2 and 4+4 elite/random mixtures at 57f6a5d before execution. The earlier development grid had not tested these mixtures against all alternatives on fresh cases. Stream 6 supplies a new common set of 192 worlds. SP-03 still denotes the future study of measurement allocation.

Code inspection during execution caught a bug in a batch of Pareto spread selections. If some worlds still needed more groups, completed worlds could assign scores to extra groups. Isolated the first run, restricted scoring to worlds with open places and reran every rule under the original design before interpretation. Only the full spread rule's recorded values differed. Added a regression test with different front depths. Checked all 240 comparison rows against the result arrays. Tested both screen sizes and replayed the 22 data and web outputs.

A single random place increased diversity with a small score cost. Tournament selection gave a similar mean score with higher diversity. These are descriptive findings across many comparisons. The value of the additional diversity under a common future target is unknown. No rule is promoted for use in a real breeding program.

### 09 · 2026-12-31 · Long-horizon development
Design af1efdf. SP-05 stream 71, open and changing only. Fixed three random places gave mean 0.873261. Feedback with baseline zero, allowance three and eight rounds of exploitation after a change gave 0.879371. The controller uses current markers and change announcements, never future dates. All choices were frozen before the test. SP-05's anonymous 12-benefit problem has a different scoring distribution from previous releases. No direct comparison of the magnitudes of scores across releases is intended.

### 10 · 2026-12-31 · Long-run checks and negative findings
The fixed and feedback choices were committed at 8f8e0ef. Before testing on stream 72, added component removal tests and a strongest-trait comparator at b09d45e. The 300-generation estimate was +0.003051 versus fixed, below the planned minimum and uncertain in sign. Feedback averaged 2.04 random places, compared with three fixed. Simply pausing exploration after an announcement remains a strong comparator. In the closed shifting case the pure elite and first-front rules each retired one world. No other SP-05 cell retired any. We retained all zeros.

A fresh adversarial review suggested copying plants without producing new combinations and comparing equal numbers of returned founder entries on different calendars. Recorded these checks at 6780061. SP-06 found a positive wide-versus-narrow difference under changed priorities, driven by a minority of worlds. Stable histories tied for that comparison. Two out of 768 narrow, shifted, copy-only branches retired. No offspring branches retired. No-offer performance differs from the narrow offer, so the choice of control materially affects interpretation. SP-07 suggested timing matters. In the no-access adaptive arm one of 96 worlds retired. The comparisons with access retained all worlds.

After inspecting SP-05–07, recorded SP-08 and SP-09 at feff106. The former separates the earlier selection cost of pursuing novelty from later value when a common policy takes over. The latter caps peak introductions at two for every arm. With that cap the immediate treatment improved 76 of 96 worlds, with more hidden cutoff misses. Five generations of delay erased the apparent mean benefit. These are model-specific results. No rule is promoted for a real program.

### 11 · Release checks
An initial replay completed the numerical runs while the web template was changing and reported a page mismatch. Re-rendered from the independent numerical outputs, then repeated the entire replay on the finished template. All 53 files matched byte for byte. The optional independent Blood audit still applies to the first two studies. New checks cover exact transmission probabilities, paired random histories, the matched-offer identity, locked choices, cumulative founder budgets and uncertainty calculations. Reviewed the twelve-page print edition and desktop and mobile atlas.

### 12 · How much separation is useful?

The plan for SP-10 was recorded at 41904c1, e0281c4 and 1cdb34d. Practice results were locked at 4688a98. The fresh review raised the possibility that timing and selection would explain a gain attributed to separate parent groups. Added three descriptive checks in 640e2ec, before opening the new test. The two chosen plans completed all runs. An initial reporting check stopped on finding 26 incomplete runs among the other 46 plans. Retain all assigned scores, count early stops, and report errors among actual trial choices. The original development and validation files reproduced exactly.

The measured difference on the main comparison was −0.00044. The change from a ten-round delay was much larger. After seeing those results we added a descriptive check with delays of one, two, five and twenty on the same random histories, keeping zero and ten as replay checks. This is a sensitivity analysis, meaning we vary one assumption to see how much it matters. These cases are already public test material and cannot support another independent test. No settings were changed.

### 13 · Public version 0.4.0

The extra delay comparisons used the locked rules and the same 32 random paths. One-round delays cost 0.0053 for one group and 0.0051 for two. At twenty rounds the losses were 0.0773 for both after rounding. Two-group parent scores alone suggested a misleading gain. Keep the single group with two unusual places as the next benchmark. The review of practical questions distinguishes direct interviews, field trials, official standards and future research plans. No score was converted to a farm return.

Verification used the separate replay tree for the new raw arrays, both analysis steps and the site together with the earlier reproduced studies. Compared 66 files byte for byte, including the web page. The PDF uses a separate visual and layout check. The page now provides shorter tables of the earlier experiments and links to the previous version for detailed historical controls. The full report retains earlier manuscripts.

### 14 · 1 January 2027 · Audit and evidence

At version 0.4.0 no plot ledger, work schedule or local forecast existed. The published 2,400-round scores had no physical units. The available Charleston airport observations did not affect the simulation. Reviewed the [plan](plan.md), records in the repository and supplied files before drawing the boundary around the new app. A local trial registry, soil profiles, staffing schedules and independent harvests were unavailable. No permission to speak for an institution is assumed.

Recorded SP-11 at 1b8e17d before computing the errors. The published extracts from North Carolina, Rwanda and Mozambique are described in [source notes](../evidence/trials/README.md). A coastal South Carolina trial supports grade and injury as separate outcomes. Its abstract alone does not provide a plot dataset. The farmer review retains the distinction between direct interviews and inferred needs.

### 15 · Results and revisions

The family-mean yield comparison looked favorable at all three sites in Rwanda until restricting predictions to measured positive cells. The direction then reversed at all three. Retain both and distinguish failure from missing values. The paired field table in Mozambique has 47 named rows. Four of eight leading lines under irrigation overlapped with the top eight under drought. Among the two trade-off leaders, Atacana led under irrigation by 0.18 tonnes per hectare and Sumaia led under drought by 5.58. The straight-line weighting switches at 0.18 / (0.18 + 5.58), or 3.125%. Sampling error in such small differences could move that boundary substantially.

A first unlimited watering search in the demonstration selected May 1 with up to 260 millimeters of added water. Introduced an adjustable seasonal allowance. At 100 millimeters the simulated choice moved to June 1. A no-rain check then found the model produced the same yield with no added water and with a 100-millimeter allowance. The first drought formula stopped changing at 25% unmet demand. Replaced that plateau with a straight decline toward crop failure at zero water. The estimated shortfall in possible trial receipts changed from $513 to $507 after rounding. This is a documented modeling decision, with no claim of measured response. Keep the original comparison and revised scenario out of any future independent test.

### 16 · Verification boundary

The old simulations, published-data checks and planning arithmetic are separate. The first answer which selection rules scored better under invented objectives. The second test simple estimates on published summaries. The third updates a trial plan with local files and explicit estimates. None proves that a new local forecast will be reliable. See the [14-part gap list](../field/manifest.json) for missing evidence and the check that could close each item. Additional controls can be evaluated against the [field guide](field.md).

### 17 · Release verification

31 tests passed. The planner completed offline file, navigation and assignment checks at 390 pixels in light mode and 1,280 pixels in both modes. The 320-pixel dark screen also passed navigation and width checks. The axe-core 4.10.3 automated accessibility scan reported no violations on those five active screens at all four settings. The full 24-page PDF cleared the footer checks. The research page retained its separate offline browser tests.

A numerical replay started before the measured irrigation trade-off panel was added. All outputs matched except the planner page. Inspection confirmed the running process had loaded the previous Python renderer, which omitted the new panel data and code. Rebuilt SP-11 and both pages from the independent replay directory using the final renderer. All 69 files then matched byte for byte. These tests verify the software and calculation, not predictions for a local breeding program.

### 18 · 1 January 2027 · A buyer's minimum

[SP-12](SP12.md) fixed three ranking rules, three dry matter targets and two interpretations of zero before making the shortlists. The underlying data were already known from SP-11. Every site served once as the unseen location for each combination. At 30%, the stricter rule produced 10.93 versus 5.30 qualifying tonnes per hectare per planned place at Rubona and 1.83 versus 2.67 at Masoro. Masoro had no eligible choices at 35%. This prompted the additional count of exclusions recorded at af333ab.

At Rubona the strict 30% rule screened out 33 of 43 locally qualifying families before ranking by yield. At Masoro it excluded all 21 local successes at 35%. Success among selected families does not measure what was lost from the wider population. A separate calculation using decimal arithmetic agreed on rankings, qualifying yields and all exclusion counts. See the [paper](quality.md).

### 19 · Local decision and verification

Added optional ranges for 15 measured qualities and a check across earlier harvest years. The strict rule is a design choice. The researcher can still observe a line that the automated search skips. New follow-up draws sample lines missing comparable evidence separately from those with known out-of-range values. Keep the first draw file. The draw does not revise the trial or predict its success.

Found that a later planting date could previously use information unavailable at the earliest date. All options now use imported results available before May 1. A saved practice trial from the tagged 0.5.0 page loaded with identical starting forecast and recommended lines. The importer rejects old plans with potentially changed information. Keep the original version for those plans. Historical public reference values still use all published years.

### 20 · Release 0.6.0 verification

34 tests passed. Offline browser exercises passed at widths 320 and 390 for the two-group follow-up draw, eligibility changes, file round trips, missed-family display and empty search. The broader field workflow ran at 390 and 1,280 pixels. Automated accessibility checks ran on the five initial tabs at 390 light, 320 dark and 1,280 in both themes. Earlier research interactions passed at 390 and 1,380. Inspected the two additional pages in the 26-page report. Automated checks leave user testing open.

The numerical replay started before the exploratory follow-up and page changes were complete. Its first comparison flagged the planner HTML. All numerical files already included in that process matched. The new missed-family file was absent from that process. Repeated SP-12 and both page builds in the replay folder with the final modules. All 72 outputs then matched byte for byte. The two published PDF copies also match each other. Printed metadata and random follow-up draws remain outside the numerical replay.

### 21 · 1 January 2027 · Scheduling and supply

The [calendar plan](SP13.md) was recorded at 6f0e2ab. Trials compete for the same field every day they occupy it, even when nobody works on a plot. In the invented example, a second trial blocked the entire search on land alone. Recorded the first table and a follow-up at dd16d38. Adding 800 square feet restored 560 choices with the neighbor alone. With the weekday and limited material assumptions as well, only the flexible schedule found options, 70 in total. Moving support work saved eight of twelve individual closures for the original plan. Across 28 calendars, four years with no weekday-only plan at fixed dates gained a choice. These are consequences of the assumptions. See the [paper](operations.md).

### 22 · Timing and arithmetic corrections

Preparation can start before May 1. The decision date now defaults to April 1, the earliest permitted job in the default search. The same date limits incoming plot and quality measurements and prevents proposing past work. Airport weather still begins on May 1. The full simulation uses public historical data even if a historical plan is selected.

The 12-plot example previously rounded five jobs up by an extra tenth of an hour because of small numerical representation errors. Converted task durations to hundredths before rounding up once to tenths. This changed total time from 29.6 to 29.1 hours, saving ten modeled dollars at the starting wage. Repeated the calendar experiment. Its feasibility counts, dates and yield results were unchanged. A test now checks that exactly 5.8 hours suffice for the harvest job.

### 23 · Version 0.7.0 verification

37 tests passed. Independent checks verified every selected schedule against dates, hours, equipment, material and field limits in the example. Exhaustive combinations of support dates matched the search counts for two weekday calendars. An initial test undercounted the number of scenarios. The corrected check uses two modes times five base cases, 28 calendars, twelve closures and two follow-ups, giving 94 rows and 94,752 candidate evaluations.

The full replay matched 73 files byte for byte. Mobile tests at 320 and 390 pixels created a closure, moved a job, checked both exports, loaded a second trial, rejected repeat bookings, added example stock, diagnosed the space shortage, found the 70 feasible choices and reopened the plan. Initial tabs passed automated accessibility checks in both themes. The wider planner and earlier research page also passed offline exercises. Tested practice plans from tagged 0.5.0 and 0.6.0 pages. Both kept the starting yield estimate and preferred lines. Checked the two additional pages of the 28-page report. No local crew, inventory or independent field measurements were available to validate these assumptions.

### 24 · 1 January 2027 · The first Charleston harvest check

Read the [published trial](https://doi.org/10.1017/wet.2022.99) before recording [SP-14](SP14.md) in 6750460. This was a retrospective check. Transcribed 96 numbers and comparison labels, then checked them against a separate extraction of the publisher's tables. The all-line and all-treatment marketable averages differ by about 66 kilograms per hectare in 2019. The paper provides no raw plots to reconcile them. Kept the two questions separate.

June planting and a 120-day season exposed an incomplete weather window. Added October from the same archived airport download. Compared measured trial rainfall with 120 days at the airport. The paper's second year had 26.42 centimeters more rain than its first. The corresponding airport difference was only 11.34. Dates, field locations and water applications need separate evidence.

The [comparison](charleston.md) gave a warning for planning. Automatic watering missed high on every line. Reusing each line's earlier marketable weight missed by 3,136 kg/ha on average versus 6,460 with that model. Neither error identifies the effect of irrigation. Kept the response curve unchanged and added a rain-only alternative. The strongest observed choice by insect injury deserves another test. No inference about inherited resistance follows from these two years.

### 25 · Version 0.8.0 verification

41 tests passed. Replacing all weather from 2019 onward changed the reporting totals but left every earlier-weather estimate unchanged. Checked 84 possible shortlists and both tied options. Verified all 180 estimates against the intended outcomes and checked the error summaries. The full replay matched 80 files. Rechecked both pages after clarifying the date search description.

The offline planner exercised selecting and replacing lines, changing the weeding budget, the rain-only plan, two consecutive harvests and review downloads. Automated accessibility checks passed on tested screens at 320, 390 and 1,280 pixels across system light and dark settings. The earlier reader passed at 390 and 1,380 pixels. Reviewed both new pages of the 30-page report. Next, test repeated lines against more independent seasons, preserving field management, outcome units and timing.

### 26 · 1 January 2027 · Eight years of North Carolina station trials

Read the [SweetPotatoBase policy](https://sweetpotatobase.org/usage_policy) and identified 16 trials that specified 50-foot plots. Reviewed the trial descriptions and part of the first season before recording [SP-15](SP15.md). No Charleston site appeared in that study list. Kept North Carolina State University's plot data outside the public repository. Archived derived station summaries, study references and an input fingerprint.

Matched 464 planned plots and 33 unique line identifiers. All had four planned plots per line within a station and year. Eight plots lacked both weights. After checking completeness and comparison roles, defined separate checks for incomplete lines and candidates alone. After computing results, found one grade discrepancy in study 1543 and added a fourth check. No weights were corrected. Held results left the complete-line error comparison unchanged.

### 27 · One forecast cannot answer every question

The [two-station comparison](carolina.md) found the longer site average had the smallest average commercial miss, 14.55 kg per plot. Repeating the same line missed by 17.16. Comparing candidates alone nearly erased that advantage. Giving every candidate result equal weight reversed it. A rule adapting to earlier performance did not beat the longer average. The earlier Charleston result compared a single previous year with a line’s own weight. These experiments can coexist.

The second question was which line to keep. Prior local commercial weight selected the later leader in all seven candidate-only comparisons with a choice. This striking result uses only a subset of returning lines and overlapping years. Of 69 earlier complete candidate results, 42 had no complete match. We cannot infer how unobserved alternatives would have performed. Do not use the result to eliminate follow-up trials.

### 28 · Version 0.9.0 verification

A second retrieval matched the source fingerprint and all 128 site summaries. The separate arithmetic audit used exact fractions and name matching to check the 84 primary commercial forecast rows and all 13 one-line choices. Tests covered a changed future season, a missing year, zero weight, ties, partial lines and same-year exclusion. All 45 unit tests passed.

During the long replay the running process still held the old list of browser modules when the new history reader was added. It stopped at the calendar check. Restarted the field analyses in a fresh process using the already regenerated simulation files. All 84 archived outputs matched byte for byte. Reviewed both new print pages and corrected a clipped mobile menu. The app keeps the separate history file out of the active plan. Earlier records with measured areas and planning dates now support a second forecast comparison using up to three years. The underlying yield model has not been refitted.
