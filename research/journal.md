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
