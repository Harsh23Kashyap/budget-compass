# DSAGEN reading and extension intake

Tony Nowatzki is a current UCLA associate professor. His official faculty page, PolyArch projects page and recruiting instructions were checked on 12 December 2026. Tony/Anthony Nowatzki do not match the 294 owner-reported contacted identities. No Gmail was consulted and no outreach was sent. Recruiting instructions request a PDF CV and a paper review; a website alone is not a substitute.

## Reading coverage

**DSAGEN: Synthesizing Programmable Spatial Accelerators**, Jian Weng, Sihao Liu, Vidushi Dadu, Zhengrong Wang, Preyas Shah and Tony Nowatzki, ISCA 2020. Full author-hosted 14-page paper, layout lines 1–1265, read through references. The conclusion/reference overlap at lines1070–1160 was reread after an output truncation. Figure text was read, but plot values were not digitized.

Paper: https://polyarch.cs.ucla.edu/papers/isca2020-daegen.pdf

The design space is a graph of processing, routing, memory, synchronization and delay primitives. A modular compiler explores transformations supported by the chosen hardware. A repairing scheduler reuses a partial mapping after architecture edits. DSE uses a model of performance and hardware cost; model fidelity therefore affects the decisions it can justify. The paper separately validates modeled cost against synthesis, and notes limitations in timing and control-instruction modeling. Those reported measurements are the authors' results, not measurements made here.

The released framework at 273e141a519d12138ee0fbc9743059d13e9b5a64 pins scheduler d0dd8163c336d2909c1aa11784e312cfdc7b3256 and RISC-V extension65822cda53c32f58c2c0c08bfe24f06b8f7e5bd8. This later release describes MICRO2022 tools. It is not asserted to be the exact ISCA2020 artifact. The source license is BSD2-clause; LLVM/gem5/RISC-V retain their own licenses.

## Source coverage

Read framework LICENSE/README/Makefile/.gitmodules; scheduler README/CMakeLists/config/Makefile; full estimation.h/predict.h/singleton.h; full resource_estimator.h and all four released model-info text files; estimation.cpp lines1–521; singleton.cpp lines1–120; dse.h only relevant budget/normalization/objective call sites around1465–1550 and1670–1750. Read short graph-pass helpers and inspected released configuration schemas. This is not a complete source-repository read.

The current FPGA estimator contains four TorchScript predictors for processing elements, switches and input/output ports. Each returns total LUT, logic LUT, RAM LUT and flip-flop estimates. The original wrappers embed these outputs in nine resource categories; processing elements add functional-unit cost separately. A physical accounting identity is total LUT = logic LUT + RAM LUT, visible in the rounded synthesis aggregates in the released model notes. Separately predicted outputs need not obey that identity.

## Selected bounded extension

Audit the four actual released predictors on a prospectively frozen authored feature grid, then study a conventional nonnegative accounting projection and a conservative budget-review interface. This extends the practical use of the released resource model without claiming a better hardware estimator. There are no synthesis labels for the grid, so no accuracy, speedup, area-saving or silicon-feasibility claim is possible. The original compiler, gem5, full spatial scheduler, synthesis and actual accelerator deployment are not being run.

No checkpoints have been loaded or predictions inspected at this protocol stage. Only the installed Python/Torch version was queried. Full framework setup would include LLVM, RISC-V and gem5 and is outside this bounded study. No setup failure has occurred because that build was not attempted.
