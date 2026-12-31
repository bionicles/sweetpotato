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
