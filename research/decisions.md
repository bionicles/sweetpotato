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
