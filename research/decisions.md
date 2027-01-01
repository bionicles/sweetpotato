# Architecture decision records

An architecture decision record (ADR) explains a consequential design choice, its cost and the evidence that could change it. “Accepted” refers to this pilot.

| Record | Choice and reason | Consequence and reason to revisit |
|---|---|---|
| 001 · accepted | Use one frozen comparison per question. Log the development search, freeze the candidate, then open a fresh validation sample. | Less room for opportunistic tuning. If continuous monitoring becomes necessary, predefine a valid stopping rule. |
| 002 · accepted | Keep selection of a saleable clone distinct from population improvement. The pilot measures selected portfolios and recycles parents. | No release probability or production forecast until the second path has its own stages and costs. |
| 003 · accepted | Start with an auditable six-copy dosage model. | Fast exact checks, unrealistic long-term linkage and mating. Replace after held-out family evidence is available. |
| 004 · accepted | Compose small interchangeable strategies through ordinary Python callables. Keep a single common simulation loop and accounting path. | No dynamic code loading. Introduce a separate process for untrusted strategies if a public competition is ever needed. |
| 005 · accepted | Use shared initial populations and random inputs across competitors, fixed sample sizes and world-level paired comparisons. | Once selections differ the lineages differ. Index draws by biological event in any future variable-size simulation. |
| 006 · accepted | Use a small independent Blood reduction for agreement checks. | Fixed-point rounding and an experimental compiler rule out sole reliance on this result. Retain only if the independent check justifies upkeep. |
| 007 · accepted | Make the outcome table the source for web views and preserve the raw numerical arrays. | Reports can expose single-policy overfitting. Never tune on these now-public holdouts. |
| 008 · proposed | Add an assumption or rule only when it has an owner, a real failure case, a test and a retirement condition. | A review may remove redundant checks. Revisit after a failure or a change of decision, with no standing expansion of reviewer authority. |

## Replacement boundaries

A plugin is a replaceable implementation of a defined job. A strategy is the particular rule used for that job. Documentation uses “DRY” for “do not repeat yourself,” keeping each rule in one authoritative place.

| Job | Pilot entry point and information | Example replacement or test |
|---|---|---|
| Crop | `Dosage.start`, `latent`, `cross`, `diversity` in model.py. A population, hidden state and selected parents in, plant scores or next population out | Two-copy smoke test (a small check it runs), zero-effect crop, future linked inheritance |
| Measurement | `Assay.observe` and `score` consume simulated truth and independent error streams | Biased or correlated measurements, model for results below detection limits |
| Representation and scoring | `Profile.weights`, `measured` and `evaluate`. The discount overrides only the measured ranking | Test that improving a prediction leaves hidden scoring identical |
| Selection | `Select` receives observed benefits, scalar scores, eligibility, lottery and capacity, and returns unique candidate indices | Swap the rule for reserved slots, or provide a new callable |
| Experiment | `STUDIES` maps each question to a rule factory and separate random stream range. `study.run` assembles the parts | Reuse the trial evaluator, replace the search schedule in a new version |
| Review | Optional observation hook receives copies of observed values and chosen indices | Count actual substitutions without changing draws |
| Reporting | `analysis` reads immutable results, `render` converts tables to an offline report, `weather` independently reads station observations | Compare to the independent Blood sum and table audit |

Arrays use world × candidate × feature before aggregation. Hidden truth is never supplied as a selector argument. This is an interface boundary for trusted code, not a security boundary. The current engine assumes equal cohort sizes, fixed-length portfolios, a fixed outcome schema and a final burden column. Each rule can supply a factory, a function that creates its measured scoring strategy. Names have no effect on behavior. General crop substitution still needs a typed trait dictionary, variable-duration calendar and budget adapter. Keep these changes tied to the next real study. Do not add a framework for every function.

## Duplication audit

The test suite scans the Python research package for matching nontrivial function bodies by parsed syntax and checks dependency direction. Both experiments share selection, simulation, interval, decomposition and reporting logic. Data exports, human-readable summaries and the independent arithmetic checks deliberately repeat results for audit. Manual review must still check semantically equivalent logic, hard-coded dimensions, explanatory text and visual labels. A syntax test cannot prove absolute modularity or absence of duplication. Review each new rule by asking what existing rule it replaces.

## Long-horizon additions · v0.3.0

| Record | Choice and reason | Cost or reversal condition |
|---|---|---|
| 009 · accepted | Give the 300-generation studies one common transition function, `twin.horizon.engine.step`. Use a policy receiving only measurements, marker counts and time since an announced change. Feed candidate sources through the optional `source` argument. | The short pilot remains frozen. Both versions reuse the scoring transformation, founder generator, ordinary rules, pairing statistics and output helpers. Merge version-specific state transitions only if identical pilot reproduction survives. |
| 010 · accepted | For speed, tabulate all 20 equally likely ways to draw three copies from six. Validate counts independently by enumerating combinations. | This is an independent-position toy model. It cannot substitute for linked chromosome inheritance. Regenerate a separate transfer model for another crop. |
| 011 · accepted | Use one world as the independent unit. Multiple dates, offer rotations and generations are averaged before constructing paired intervals. | Retains fewer independent observations than treating every plant as a new experiment. This prevents misleadingly narrow intervals. |
| 012 · accepted | Freeze two controllers before validation and use untouched worlds for later transfer and timing questions. Keep descriptive comparisons separate. | Additional reach beyond these cases requires new evidence. No routine promotion based on an exploratory leaderboard. |
| 013 · accepted | Store the raw history arrays in compressed numerical files. Embed only aggregate sequences in the offline page. | The largest archive is about 41 MB. If adding many studies, move immutable arrays to a versioned data release with content checksums. |

The Python syntax duplication scan includes the horizon package via a recursive scan. The test covers matching substantive function bodies and named dependency restrictions. A reviewer still has to inspect shared assumptions. Every reserve calendar uses the same cursor and draw logic, each policy pair uses the common transition, and the pilot and long runs share the interval calculation. The old and new score schedules are versioned separately to prevent an edit to one experiment from silently changing the other.

## Two groups and the farm decision

| Record | Choice and reason | Trade-off |
|---|---|---|
| 014 · accepted | Separate nominations for a trial from the choice of parents. Every method nominates the same way, so keeping an unusual parent need not take a trial place. | A different objective from SP-05. Both measures remain visible. |
| 015 · accepted | Use one compiled transition for all SP-10 policies and one Python configuration registry. Reuse the earlier founder, transmission, randomness and analysis helpers. Plug in new settings through Policy, replace decision functions for new types of rules. Keep the existing Python runners for the published studies. | The speed gain comes with a compiler requirement and crop-specific dimensions. Cross-language ranking and measurement arithmetic are separate implementations. The Python duplication scan does not establish equivalence across languages. Back-test a new kernel before swapping crops. |
| 016 · accepted | Use a matched parent-mixing comparison, reserve rule and individual component removals. Protect the original comparison by leaving its locked choices unchanged. | Matching a response rule cannot ensure identical actions. Extra comparisons are descriptive. |
| 017 · accepted | Lead with weight sold and dollars left on a consistent cost basis. Keep the arithmetic separate from simulated selection. No data submitted from the calculator. | One buyer per comparison. Growers need additional records for several outlets or split costs. Earlier interactive detail stays available at the v0.3.0 tag. |

## Season planner

| Record | Choice and reason | Trade-off and next check |
|---|---|---|
| 018 · accepted | Call this a scenario planner until independently dated local records and forecasts can be reconciled. Preserve the research report and its old anchor destinations. | A manually updated model does not establish a live connection. Verify each cohort against a named program before making operational claims. |
| 019 · accepted | Use the same parser for daily and monthly weather. Keep field forecasts, nursery sampling, empirical trade-offs, file parsing, illustration and interface in separate modules. The browser and Node tests use the same model functions. | Three separate research generations stay versioned. The 30-position diversity calculation is checked across Python and JavaScript. The repetition scan on Python bodies cannot establish full cross-language equivalence. |
| 020 · accepted | Keep field data in the user's browser and downloaded plan. Load historical observations only when available before planting. Recompute estimates under the archived settings. | No independent timestamps or persistence. Restore the original plan before scoring and keep the original copy independently. A future integration should use authorized records with change history and permissions. |
| 021 · accepted | Explicitly model water availability and show the estimated cost of research work. Limit additions by a seasonal allowance and prevent a search from quietly assuming access when the allowance is zero. | Neither the soil model nor the water penalty curve has local validation. Compare daily moisture and management costs with field logs before considering adoption. |
| 022 · accepted | Distinguish failed crops, missing observations and missing delivery weights. Do not calculate a probability score for an incomplete trial. | Reporting only complete delivery trials could itself introduce bias. Retain losses and missingness for follow-up. Require comparable plots and measurement dates before comparing programs. |
| 023 · accepted | Separate illustrative nursery capacity from the current field budget. Use the three numerical columns together from each published family. | This preserves some joint variation within the external study. Independence of family draws, survival and local compatibility all need evidence. Do not count simulated seedlings as planting stock. |
| 024 · accepted | Check every required quality first, then optimize one selected benefit within eligible plans. Exempt the fixed comparison. Keep manual trial choices visible and flagged. | A strict check can miss useful material. Record exclusions and assess a sample locally. Quality checks do not establish food safety, resistance or future saleability. |
| 025 · accepted | Give all planting choices the same information available strictly before the earliest planting date. Refuse to convert an older plan if a late plot could change an archived forecast. | Results arriving during May wait until the next comparison. A future design should record the real decision date separately for each trial. |
| 026 · accepted | Share one measurement catalogue, file parser utilities and browser library between the interface and tests. Keep screening separate from yield estimation. Allow a quality sheet to fill an unmeasured dry matter check without changing an older harvest forecast. | The program must verify measurement procedures and row completeness externally. Keep the original files for audit. |
| 027 · accepted | Let a researcher sample held candidates separately from the commercial shortlist. Draw one per nonempty group and save the full group order, chosen position and probability. | Records review does not authorize growing, testing or selling a line. A new draw can differ. Keep the original and account for unequal chances across groups. |
| 028 · accepted | Use one schedule calculation for the search, calendar, task list and bookings file. Keep the best sequence ending on each possible day. Minimize moves before travel in days. | Requires one ordered job per trial per day and fixed machine assignments. The result cannot guarantee travel time, shift coverage or equipment condition. |
| 029 · accepted | Treat incoming reservations as fixed constraints. Export only the current trial's demands and require separate entries for available slips after other commitments. | This prevents automatic copying of other trials' reservations. Changed bookings and remaining stock must be reconciled manually. No calendar entry makes a booking. |
| 030 · accepted | Move the common information cutoff from May 1 to an editable planning day, initially April 1. Exclude earlier jobs as well as observations that arrived too late. Protect the May 1 weather origin from this change. | The actual decision time and booking history still need independent evidence. Reopen prior versions when changing the cutoff could silently alter forecasts. |
| 031 · accepted | Calculate time in hundredths of an hour before rounding each task up to tenths. | The earlier floating point calculation added half an hour to the demonstration. An older imported budget can change. Keep the original release and saved plan for an exact historical audit. |
| 032 · accepted | Keep published annual line averages, management averages and a user's plot records separate. Compare choices against every group of three using only 2018 to rank. | Joining averages invents outcomes. Summary tables do not exactly reconcile. An observed rank difference can be too small to distinguish from noise. |
| 033 · accepted | Run the same field model in the browser and historical test. Restrict all weather in the historical prediction to years before the outcome. Extend the daily record through October to cover 120 days. | Automatic watering missed high on all nine marketable estimates. Show the strongest feasible rain-only alternative and the caveat. No change to the watering response based on a single season. |
| 034 · accepted | Score the previous season’s same-line estimate alongside the current forecast on matched plots. Require complete timely prior rows for each line. | Missing lines can make this subset unrepresentative. Show the excluded counts and export results for every plot. Archive the original forecast independently. |
