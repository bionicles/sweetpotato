# Term guide

Here “synthetic” or “in silico” means made by computer simulation. A **digital twin** is a model repeatedly checked and updated against a particular real program. We have simulated examples and a plan to build that link. No measured crop response enters the pilot.

## Plant and trial terms

| Term | Meaning here |
|---|---|
| Sweetpotato, storage root, accession | Sweetpotato is *Ipomoea batatas*. The enlarged edible part is a storage root. An accession is an identifiable sample maintained in a collection. Germplasm is plant material retained for breeding. |
| Trait, phenotype, genotype | A trait is an attribute of interest. Its observable expression is a phenotype. Genotype refers to inherited makeup. The same genotype can perform differently in different settings. |
| Clone, propagation, cultivar | A clone is a vegetatively copied plant. Propagation makes more plants. A cultivar is a named cultivated variety. A clone can be evaluated without becoming a cultivar. |
| Family, pedigree, cross, offspring | A family shares parents. A pedigree lists ancestors. A cross combines parents through reproduction. Offspring are the resulting plants. |
| Parent value and clone value | Parent or breeding value estimates what a plant will pass on on average. Clone value includes combinations of traits retained when the whole plant is copied. |
| Compatibility, selfing, fertility | Whether a given pair can produce offspring, whether an individual can fertilize itself, and its ability to reproduce. |
| Chromosome, ploidy, hexaploid, diploid | Chromosomes carry inherited information. Ploidy counts sets of chromosomes. Hexaploid means six sets and diploid two. Each sweetpotato set contains 15 chromosomes. |
| Locus, allele, marker, dosage | A locus is a position on inherited material. An allele is a variant there. A marker is a measurable inherited feature. Dosage counts copies of a particular allele, from zero to six here. |
| Gamete, segregation, inheritance | A gamete contributes half the chromosome sets. Segregation is how copies separate when gametes form. Inheritance describes transmission to offspring. |
| Linkage, recombination, phasing | Nearby variants tend to travel together. Recombination reshuffles sections of chromosomes. Phasing finds which variants reside on the same copy. |
| Pairing and double reduction | Copies may associate in pairs or larger groups before separation. Double reduction occurs when copies derived from one parental chromosome segment enter the same gamete. The pilot omits this. |
| Additive, dominance, interaction | Additive effects sum. Dominance changes the effect of replacing a copy depending on other copies at that position. An interaction means the effect of one factor depends on another. |
| Diversity, relatedness, inbreeding | Diversity is inherited variation. Relatedness measures ancestry in common. Inbreeding brings together copies from shared ancestors. The pilot's diversity measure averages the chance two independent allele draws differ. |
| Selection, generation, cycle, cohort | Selection chooses entries. A generation is a parent-to-offspring step. A cycle here scores one cohort, meaning a group considered together. There are 24 evaluations and 23 offspring transitions. |
| Trial, plot, block, replicate, check | A trial compares plants. A plot is a field unit. Blocks group similar plots. Replicates repeat a treatment in distinct units. A check is a known comparison variety. |
| Yield, dry matter, stress | Yield is harvest per area. Dry matter is what remains after removing water. A stress is a condition such as drought that may reduce performance. |
| Assay, batch, proxy, screen, cutoff | An assay is a measurement. A batch is a set measured together. A proxy is a stand-in. A screen uses a rule to pass or reject. A cutoff is its boundary. Latent means hidden from the observer. |
| Curing, postharvest, salinity | Curing allows wounds to heal after harvest. Postharvest covers handling and storage. Salinity describes salt content. |
| Pest, pathogen, nematode, wireworm | A pest causes harm. A pathogen causes disease. Nematodes are roundworms, some of which damage roots. Wireworms are beetle larvae that can injure roots. |
| Resistance, tolerance, exposure | Resistance reduces injury at comparable pressure. Tolerance preserves performance despite injury. Exposure is the pressure actually experienced. |

## Decisions and statistics

| Term | Meaning here |
|---|---|
| Policy, heuristic, strategy, portfolio | A policy is a decision rule. A heuristic is a practical shortcut without guaranteed optimality. A strategy implements a rule. The portfolio is the group chosen together. An arm is one approach in a comparison. |
| Utility, scalar, weight, index | Utility assigns value to an outcome. A scalar is one number. An index is a combined score in which weights express the importance of each benefit. |
| Stable, Shift | Stable keeps yield, dry matter and stress performance at 50%, 30% and 20% of the score throughout. Shift starts the same way, then changes to 20%, 20% and 60% at cycle 13. Neither describes the weather. |
| Low and high error | Independent random measurement errors with standard deviations of 0.45 and 1.10 respectively in the simulation's artificial units. |
| Elite plus random | Take a fixed number of highest scores, then randomly fill open places from the remaining eligible plants. Nobody can be picked twice. |
| Tournament, rank lottery | A tournament chooses a winner from each randomly formed group. A rank lottery gives better-ranked plants higher chances without guaranteeing their selection. |
| Pareto spread | Remove successive groups of undominated plants and favor distinct combinations of benefits when a group is too big for the places left. The gap to nearby plants is measured in observed traits. |
| Elite, truncation, uniform sampling | Elite or truncation selection takes the top fixed number by score. Uniform sampling gives each eligible entry the same chance. Random search can instead mean randomly trying different settings for a rule. |
| Pareto front, domination, backfill | One entry dominates another if it is at least as good on every benefit and better on one. The first front contains all undominated entries. Backfill fills remaining places after priorities are met. |
| Mixture, exploration, contribution | A mixture combines rules. Exploration reserves some capacity for uncertain alternatives. A parent's contribution is its share of the next generation's ancestry. |
| World, scenario, paired, stream | A world is one randomly generated case. A scenario changes conditions for that case. Pairing compares two rules within the same case. A stream is a reproducible sequence of random numbers, initialized by a seed. |
| Development, validation, holdout, leakage | Development data help choose settings. A holdout is kept separate to test the chosen method in validation. Leakage means information reached the decision before it should have. |
| Baseline, benchmark, state of the art | A baseline is a comparison method. A benchmark is a defined test. State of the art (SOTA) means the strongest relevant current methods, which must be identified and tested fairly. |
| Mean, median, quantile, tail | Mean is the arithmetic average. Median divides ordered values in half. A quantile marks a specified fraction of ordered results. Tails are the extremes of the distribution. |
| Variance, standard deviation, correlation, covariance | Variance is average squared spread around the mean. Standard deviation is its square root. Covariance describes how variables move together. Correlation scales this to between −1 and 1. |
| Normal distribution, Φ, standardization | The normal distribution is bell-shaped. Φ gives the fraction below a specified value in a normal distribution centered on zero with unit standard deviation. Standardization centers a variable and scales its spread. |
| Monte Carlo, confidence interval, paired t interval | Monte Carlo estimates an average using random simulations. In repeated comparable studies, a valid 95% interval covers the target about 95% of the time. The paired t method uses the spread of within-world differences and adjusts for estimating that spread. |
| Interaction, sensitivity, leave-one-out | Interaction measures how an effect changes with another factor. Sensitivity tests what happens under other assumptions. Leave-one-out removes one world at a time and recalculates the estimate. |
| Calibration, coverage, Brier loss | Calibration compares forecast probabilities with observed frequencies. Coverage counts how often intervals contain actual outcomes. Brier loss averages squared differences between a probability and a zero-or-one event. |
| Prior, posterior, Bayesian, variational inference | A prior describes initial uncertainty. Bayesian updating combines it with information in observations to give a posterior. Variational inference fits a simpler approximation to that updated distribution. |
| Causal effect, confounding, randomization | A causal effect is the change that intervening would produce. Confounding occurs when a shared cause affects both the decision and outcome. Randomization assigns strategies by chance to reduce systematic differences. |
| Regret, value of information, counterfactual | Regret is loss relative to a better decision. Value of information is expected loss avoided by learning more. A counterfactual is what would have happened under a different action. |
| Anytime validity, α, multiple testing | A guarantee valid across repeated looks. Alpha (α) is the allowed chance of a false positive under specified assumptions. Testing many claims can raise that chance unless the allowance is managed across claims. |
| Genomic prediction, mixed model, simulation | Genomic prediction estimates performance from inherited markers. A mixed model estimates shared patterns and differences among groups. Simulation generates possible outcomes using stated rules. |

## Reproduction and software

| Term | Meaning here |
|---|---|
| Autoresearch, optimization, grid | Repeatedly propose changes, measure them and keep or reject them. Optimization seeks the best settings under constraints. A grid is a finite list of settings to try. |
| Representation, evaluation, algorithm | Representation encodes information. Evaluation measures results. An algorithm is a sequence of computational steps. |
| Plugin, interface, adapter, registry | A replaceable component, its agreed inputs and outputs, a translator between formats, and a list of available choices. |
| DRY, ADR | “Do not repeat yourself” means one authoritative source per rule. An architecture decision record explains a design choice and when to reconsider it. |
| Repository, branch, commit, tag, revision | A repository stores project history. A branch is a line of work. A commit saves a version. A tag names one revision, such as v0.1.0. GitHub Pages publishes the web version. |
| Checksum, SHA-256, byte | A checksum is a compact identifier calculated from file contents. SHA-256 is the standard algorithm used here. A byte is a unit of digital data. Matching files byte for byte means exactly the same contents. |
| CSV, JSON, NPY, HTML, PDF | A table of comma-separated values, structured text data, a NumPy numerical array, a web page and a printable document, respectively. A tensor here is an array indexed on several axes. |
| Python, NumPy, SciPy, Blood | Python is the primary programming language. NumPy handles numerical arrays and SciPy statistical functions. Blood is an experimental language used for a separate arithmetic check. |
| Compiler, LLVM IR, GCC, fixed point | A compiler translates programs into executable instructions. LLVM is a compiler toolkit and IR is its intermediate representation. GCC is the GNU compiler collection used to link the executable. Fixed point stores decimals as scaled integers. |
| PCG64, BLAS, CPU | PCG64 is the numerical random-sequence generator. BLAS is a collection of basic linear algebra operations. CPU means the computer's main processor. A thread is one sequence of work on a processor. |

## Long-run studies

| Term | Meaning here |
|---|---|
| Founder, reserve, bank, introduction | A founder is a member of the original population. A reserve or bank stores copies for possible future use. An introduction returns a stored copy to a candidate place. |
| Closed and open | Closed uses descendants only. Open in SP-05 replaces two of the 48 candidate places every fifth generation with stored entries. A return need not advance. |
| Stable and Shift in SP-05 | These use a separate 12-benefit model. Stable gives one group of three benefits 85% of the weight throughout. Shift changes the favored group five times. The other nine share 15%. |
| Feedback, adaptive ratio, pause | A feedback rule uses its present observations to change future actions. Here the number of random places changes with diversity loss. A pause temporarily assigns all places by weighted score. |
| Novelty, archive, nearest neighbor | Novelty means distance from earlier measured trait combinations. The archive remembers the last four selected groups. A nearest neighbor is the earlier plant with the most similar measured benefits. |
| Genetic distance versus novelty | The first uses differences in inherited variant counts. The second uses observed benefits, including measurement error. Either can be large when the other is small. |
| Variable position, fixation | At a variable genetic position both modeled versions remain in the population. Fixation means only one version remains. The closed model cannot restore the lost version. |
| Matched intervention, branch, carryover | Change one feature deliberately, starting from a common state. A branch is one possible continuation of that state. Carryover means effects of past choices that persist after the rule changes. |
| Interaction, sorting-only control | Here the interaction subtracts the wide-versus-narrow difference under stable priorities from the same difference after a shift. The control replaces offspring with exact plant copies to see whether sorting alone can create the effect. |
| Development grid, locked rule, ablation | A grid lists settings to try. A locked rule is fixed before new tests. An ablation removes one component to see whether it contributed. |
| Mean, early, late and final in SP-05, SP-07 and SP-09 | Mean covers all 300 generations, early covers the first 15 beginning with each change, late covers the last 50, and final is generation 300 alone. Stable uses matching dates. |
| Maximin, niche, quality diversity | Maximin ranks by the worst benefit. A niche is a category of plants sharing a feature. Quality diversity seeks high-performing examples in several categories. |
| Uniform, independent and paired | Uniform gives each eligible option equal chance. Independent worlds do not share random histories. Paired policies encounter common underlying events in a given world. |
| NPZ | A compressed file holding named numerical arrays. Open with NumPy, keeping object deserialization disabled. |

## Two-group study and farm questions

| Term | Meaning here |
|---|---|
| Marketable yield, grade, packout | Marketable yield is the weight per area meeting sale requirements. A grade is a category with rules such as size and condition. Packout is the share that passes sorting, measured here by weight. |
| Break-even price, return | The break-even price covers the costs entered. Return here means sales minus those costs. Missing costs will overstate the amount left. |
| Nomination, trial score | A nomination is a plant put forward for testing. Trial score is the mean hidden score of the eight nominations, giving zero to hidden failures. All plants in the exercise are simulated. |
| Population, island, migration | A population is a set of plants considered together. An island is one group with its own parent choices. Migration is an exchange that lets a plant become a parent in the other group. |
| Pooled parents, backfill | With pooled parents each new plant may draw from all eight parents. Backfill means using a qualified plant from the other group when a group has too few. |
| Delay, reversal, burst | Delay means the announcement trails the actual goal change. A reversal returns to the starting goal. A burst is several changes close together. |
| Sensitivity analysis | Repeating a comparison with a changed assumption, such as how quickly the program learns of a change. |
| Kernel, compiler | The kernel is the code that repeats one simulation step. A compiler translates its source into instructions the computer can run. |

## Planning a trial

| Term | Meaning |
|---|---|
| Line, check, block | A line is plant material under one name. A check is the comparison line. A block groups nearby plots. Each of our blocks has every trial line once. |
| Marker and dosage | A marker is a genetic difference counted at a known position. Dosage is how many of the six copies carry the version being counted. |
| Parent order, capsule and germination | Parent order distinguishes which parent supplied the seed. A capsule is a fruit containing seeds. Germination is the start of seed growth. |
| Soil water storage | The modeled amount of rain and irrigation still available to plants. A millimeter of water means one liter over a square meter. |
| Forecast, case, percentile | A forecast is a prediction recorded before a measurement. A case represents one possible combination of events. The 10th percentile is the first value with at least 10% of the modeled weight at or below it. |
| Probability error or Brier score | Subtract 1 from the forecast probability if the target was reached, or 0 otherwise. Square the result. Smaller is better across repeated predictions. |
| Absolute error and baseline | Absolute error is the distance from a prediction to a measurement, ignoring the sign. A baseline is a simpler way of predicting used to check whether the added complexity helps. |
| Calibration | A 70% forecast is calibrated if about 70% of comparable cases reach the target over time. Entering a precise probability does not establish calibration. |
| Partial, open, implemented | Partial means a feature exists but still lacks necessary evidence or operations. Open means the stated prediction or clearance cannot be provided. Implemented means the specified software feature works in tests, without implying local scientific validation. |
| Buyer requirement | A limit chosen for a specific outlet, such as a minimum amount of dry matter. Software entry limits have no commercial or legal standing. |
| On hold | The line has missing, inconsistent or out-of-range evidence for a required quality. The automated search leaves it out. A researcher can still select it for observation. |
| Cutoff | The date by which a record must have been available. Here, anything first known on the planning date or later is left out of the seasonal comparison. |
| Panel rating | A score given by a group of tasters under an agreed procedure. A sweetness rating and a chemical measurement of sugar describe different things. |
| Qualifying weight per planned place | Total yield known to meet a requirement divided by the original number of places. Unfilled places contribute zero. |
| Slip | A young sweetpotato plant used to establish a plot. The stock check counts usable plants at planting time. |
| Booking | A note that another trial needs staff time, space or a machine on given days. Entering a booking here does not reserve anything outside the planner. |
| Work limits | The dates, people, equipment, available field area and plant counts used to check whether jobs fit. |
| Feasible plan | A plan that passes every enabled check. A requirement omitted from the inputs cannot be checked. |

### Comparing two Charleston harvests

* **Clone or line** means plants grouped under one name. A clone consists of plants copied from one original plant. These tables give averages across plots.
* **Cultivation alone** means the soil was worked to control weeds. The other treatments also kept plots free of weeds for a specified time after planting.
* **Marketable yield** here adds three grades by weight. U.S. No. 1 is a specified size range, canner roots are smaller and jumbo roots are larger. Total yield also counts rejected roots. A buyer can apply additional requirements.
* **Uninjured percentage** counts roots free of visible damage by the soil insects studied for every hundred examined. It is a count, independent of how heavy those roots were.
* **kg/ha** means kilograms per hectare. A hectare covers 10,000 square meters, or about 2.47 acres. One kg/ha is about 0.89 pounds per acre.
* **Comparison letters** group averages within one year and measurement. A shared letter means the authors' test did not detect a difference using their 5% cutoff for evidence against equal averages. It cannot prove two results are equal.
* **Average bias** is the average prediction minus the average measurement. Positive means too high overall. **Mean absolute error** averages the size of each miss, ignoring its direction so high and low errors cannot cancel.
* **Break-even weight** is how much more you must sell at the stated price to cover the extra cost. Divide extra cost by price per unit.

### Comparing harvest histories

* **Check variety** means a line included as a standard for comparison. A candidate is a line being tested. Returning lines appear at the same site in two consecutive years.
* **Site-year** means one location in one year. Each location contributes as many of these as it has usable test years.
* **Net plot weight** means the weight harvested from the portion counted in the trial. Commercial weight is the portion graded for sale by the trial.
* **Adaptive forecast** means a method that changes with experience. Here it uses the smallest average error seen before a test year. All locations in the test year wait until the following year to influence the choice.
* **Sensitivity check** repeats an analysis while changing one assumption. Here we check whether candidate-only scoring, incomplete lines or one disputed grade change the conclusion.
