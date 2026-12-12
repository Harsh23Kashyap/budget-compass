# Four predictors, one accounting identity

Actual released TorchScript inference on a prospective authored grid of **2,160 feature vectors** found **208 raw predictions** within the registered nonnegative LUT-accounting tolerance. A conventional Euclidean projection met that accounting test in all 2,160. No synthesis labels exist for this grid: the projection is **not established as more accurate**, and no physical feasibility, speedup or area-saving claim follows.

## What ran

Protocol 6c67749, runner/analyzer b11fee8, complete inventory 16e147e. All preceded checkpoint loading. Source framework 273e141a519d12138ee0fbc9743059d13e9b5a64, scheduler d0dd8163c336d2909c1aa11784e312cfdc7b3256, BSD 2-clause. Four actual released models executed on CPU, Torch 2.2.2, Python 3.11.14, float32 inputs, one thread, eval/inference mode. The initial note incorrectly assumed Python 3.12.12; environment/EXECUTION_CORRECTION.json corrected it before inference while retaining the frozen note. No training or full framework build was attempted.

The original wrapper feature order and output interpretation were retained. PE outputs here are only the learned component overhead; the original framework additionally adds functional-unit resources. Output-port predictions here are before the wrapper's bus64 scaling. No assembled accelerator is measured.

## Fixed-grid result

| Component | Inputs | Raw accounting pass | Clamp pass | Project pass | Mean absolute residual, LUTs |
|---|---:|---:|---:|---:|---:|
| Switch |216|39|39|216|7.724174|
| Processing element |648|109|109|648|9.411329|
| Output port |432|36|36|432|22.372224|
| Input port |864|24|24|864|15.938898|
| All |2160|208|208|2160|14.445820|

The residual is total−logic−RAM LUT. Maximum absolute residual 74.645285LUT. No negative output cases occurred. Mean Euclidean projection displacement 8.658272across the four output units. The accounting test permits absolute 1 LUT or relative 0.01%, whichever is larger, and minimum output −1e−6. This is a declared representational consistency test, not empirical model-error calibration. All2,160 authored cases are reported; no confidence interval or population-prevalence interpretation.

## Hypothetical capacity sensitivity

Each prediction sets an artificial nominal capacity max(1,abs(raw output)) for each component, multiplied by 0.95,1,1.05. This intentionally studies a boundary around the raw estimate; it does not sample real device budgets. In particular, all raw estimates fit the nominal 1.0 budget by construction, so that acceptance rate is not a model achievement.

| Capacity factor | Raw accepts | Projected accepts | Decisions differ | Review-policy accepts | Review-policy rejects | Needs review |
|---|---:|---:|---:|---:|---:|---:|
|.95|17|17|0|17|2143|0|
|1.00|2160|17|2143|17|0|2143|
|1.05|2160|1889|271|208|0|1952|

The review policy accepts only when both estimates fit and the raw record passes accounting, rejects when both fail, and otherwise abstains. Its 1,952 review requests at 1.05 include records with accounting disagreements even when both capacity decisions agree. Abstentions are not correctness wins. Reject-all accepts zero. Clamp-only equals raw for every case because there were no negatives.

## Validation and replay

The independent checker imports neither runner nor analyzer. It checks all 2,160raw records/inputs, projection KKT conditions,6,480 capacity reviews and5 aggregate blocks. Projection is a strictly convex quadratic over total=logic+RAM with nonnegative components; the KKT conditions independently verify optimality, rather than only mirroring candidate enumeration. Fresh CPU execution to a new append-only file reproduced all 2,160raw prediction records byte-identically. Original checkpoints, inputs, first prediction log and first analysis remain sealed.

## Boundaries and next useful work

The feature vectors are authored stress inputs reflecting released wrapper fields, not the original train/test split or guaranteed synthesizable nodes. Training-domain membership is unknown. The release postdates the paper; no exact ISCA 2020 artifact claim. No complete spatial scheduler, compiler, gem5, FPGA, ASIC synthesis or timing closure was run. LUT categories are a bookkeeping relation; imposing it does not reveal the physically correct count. The next substantive accuracy test would require held-out synthesized nodes and per-category labels, with projection and clamp baselines frozen before evaluation. No such labels or result are invented here.

Budget Compass makes these predictor records inspectable and exportable with their accounting diagnostics and explicitly hypothetical capacity decisions. It is a review aid, not a deployment certificate.
