# NEONPLAN 3D — PROOF OF CAPABILITY REPRODUCTION GUIDE
## Independent Verification & Execution Instructions

**Document ID:** `DOC-ENG-REPRO-2026-11`  
**Classification:** Engineering Reproducibility Specification  
**Environment:** Linux / Node.js 22+ / Python 3 (libcairo, libgdk_pixbuf)  
**Date:** 2026-11-26  

---

## 1. Prerequisites & Environment Setup

All PoC code is self-contained within this repository. Ensure Node.js (v22+) and Python 3 with Cairo/GDK libraries are present.

Verify dependencies from the workspace root:
```bash
# Verify Node and Three.js
node -e "import('./frontend/node_modules/three/build/three.module.js').then(m => console.log('Three.js revision:', m.REVISION))"

# Verify Python Cairo library
python3 -c "import ctypes; cairo = ctypes.CDLL('libcairo.so.2'); print('libcairo available')"
```

---

## 2. Running Unit Tests

The PoC includes comprehensive unit tests verifying PBR materials, entrance geometry, human figure proportions, lighting configuration, and micro-details.

### Run PoC Unit Tests Specifically:
```bash
# Test PBR materials and Architectural Entrance (Capability A & B)
node --test frontend/src/poc/pbr-materials.test.ts

# Test Human Scale Asset Pipeline (Capability C)
node --test frontend/src/poc/human-asset.test.ts

# Test Lighting Harness and Micro-Architectural Details (Capability D & E)
node --test frontend/src/poc/lighting-details.test.ts
```

### Run Full Repository Regression Test Suite:
```bash
cd frontend && npm test
```
*Expected Result: 740 tests passing (731 baseline tests + 9 new PoC tests), 0 failures.*

---

## 3. Running the Multi-Mode Benchmark Rig

The benchmark rig profiles Mode 1 (Baseline), Mode 2 (Core Improvements), and Mode 3 (Advanced Visuals):

```bash
# Execute benchmark suite
node tools/poc/benchmark_suite.mjs
```

*Output:*
- Prints console summary table with Triangle counts, Draw Calls, Geometry Memory (KB), and Setup Time (ms).
- Writes detailed JSON metrics to `tools/poc/output/benchmark_results.json`.

---

## 4. Re-Generating Perspective Visualization Renders

To re-render all visual comparison images from source:

```bash
# 1. Export 3D scene data
node tools/poc/baseline_renderer.mjs
node tools/poc/export_advanced_scene.mjs

# 2. Render high-resolution perspectives
python3 tools/poc/render_perspective_view.py tools/poc/output/baseline_metrics.json tools/poc/output/baseline_scene.png baseline
python3 tools/poc/render_perspective_view.py tools/poc/output/improved_scene_data.json tools/poc/output/improved_scene.png pbr
python3 tools/poc/render_perspective_view.py tools/poc/output/material_lab_data.json tools/poc/output/material_lab.png pbr
python3 tools/poc/render_perspective_view.py tools/poc/output/human_figure_data.json tools/poc/output/human_scale_figure.png pbr
python3 tools/poc/render_perspective_view.py tools/poc/output/micro_details_data.json tools/poc/output/micro_details_reveal.png pbr

# 3. Synchronize to documentation directory
cp tools/poc/output/*.png docs/images/
```

Generated outputs will be saved to:
- `docs/images/baseline_scene.png`
- `docs/images/improved_scene.png`
- `docs/images/material_lab.png`
- `docs/images/human_scale_figure.png`
- `docs/images/micro_details_reveal.png`
