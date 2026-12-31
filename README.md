# Budget Compass

A resource-accounting review tool inspired by **DSAGEN: Synthesizing Programmable Spatial Accelerators** (Weng et al., ISCA 2020).

[Interactive website](https://harsh23kashyap.github.io/budget-compass/)

Four actual released FPGA resource predictors were run on a prospectively frozen authored grid of 2,160 feature vectors. 208 raw predictions passed a declared nonnegative LUT-accounting test. Conventional constrained reconciliation passed all 2,160. With 5% hypothetical capacity headroom, 271 raw/projected decisions differed.

**There are no synthesis labels for this grid. This is not an established accuracy improvement or a physical feasibility result.** The projection enforces a bookkeeping constraint; the website helps inspect its decision sensitivity. The full compiler, scheduler, gem5 and hardware evaluation were not run. These predictors are from a later framework release, not a verified copy of the ISCA 2020 artifact.

Read [FINDINGS.md](FINDINGS.md), [paper and source notes](PAPER_NOTES.md) and the [prospective protocol](study/PROTOCOL.md). The first outputs, independent validation and exact fresh CPU replay are in `results/`. Initial interpreter metadata was corrected before inference in `environment/EXECUTION_CORRECTION.json`; the original frozen note remains for provenance.

## Inspect the evidence and website

Python 3.11 or later, standard library only:

```sh
python3 study/check_seals.py
python3 study/check_results.py
python3 study/check_site.py
python3 -m http.server 8000 --directory website
```

Open http://localhost:8000. No backend, external web dependency or build step. Review notes stay in browser storage and are included in exports. Clear site storage to remove notes.

## Repeat actual predictor inference

The recorded environment was Python 3.11.14, Torch 2.2.2, macOS ARM64, CPU float32, one thread. Install Torch 2.2.2 from its official package distribution in a separate environment. The four released TorchScript checkpoints are vendored under their original license and hashes.

```sh
python study/run.py /absolute/path/to/new-predictions.jsonl
```

Use a new output path: the runner refuses an existing output and flushes every prediction to JSONL. Compare against `results/first-predictions.jsonl`. The recorded fresh execution was byte-identical; numeric differences across runtime/platform versions remain possible. No training occurs. Do not rerun `analyze.py` over the sealed first analysis; the independent checks inspect it without replacement.

The public page shows raw learned component-overhead outputs. The full original wrapper additionally adds PE functional-unit resource cost and scales output-port cost for its 64-bit bus case. No complete accelerator is estimated here. Feature vectors are authored stress inputs, with unknown training-domain membership and no claimed scheduling/synthesis legality.

## Provenance

Paper: https://polyarch.cs.ucla.edu/papers/isca2020-daegen.pdf

Framework pin: `273e141a519d12138ee0fbc9743059d13e9b5a64`

Scheduler and model pin: `d0dd8163c336d2909c1aa11784e312cfdc7b3256`

Source: https://github.com/PolyArch/dsa-scheduler/tree/d0dd8163c336d2909c1aa11784e312cfdc7b3256

Vendored source and checkpoints retain the University of California BSD 2-clause license in `vendor/LICENSE`. All vendored file hashes are in `vendor/SOURCE.json`. This independent study is not affiliated with or endorsed by the authors.
