# DOMOLUX PHASE 2.3.4 — REPRODUCIBILITY & INDEPENDENT VERIFICATION RUNBOOK

## Complete Step-by-Step Instructions to Reproduce All Phase 2.3.4 Audits, Benchmarks & Measurements

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.3.4 — Final Field Hardware & Long-Run Qualification  
**Target Hardware:** Linux x86_64, Mesa DRI Intel HD Graphics 520, Node.js v20+, Chrome/Chromium  

---

## 1. Branch & Environment Setup

Check out the verified qualification branch:
```bash
git checkout feature/domolux-phase-2-3-4-field-qualification
```

Ensure all dependencies are installed:
```bash
cd frontend
npm install
cd ..
```

---

## 2. Regression Test Suite Execution

Run the complete 774-test regression verification suite:

```bash
# 1. Frontend Unit & Integration Tests (750 tests)
cd frontend
npm test

# 2. TypeScript Static Analysis (0 errors)
npx tsc --noEmit
cd ..

# 3. Root Architecture, Contracts & Extended WebSocket Tests (24 tests)
node --test tests/*.test.ts
```

**Expected Result:** 774 passed, 0 failed, 0 errors.

---

## 3. Physical Tablet Hardware Gate Check

Verify whether an Android / touch panel target is connected via ADB:
```bash
HOME=/tmp adb devices -l
```
- If output lists `List of devices attached` with 0 devices, the hardware gate is formally classified as `NOT_VERIFIABLE`.

---

## 4. 30-Minute Sustained Continuous Tier 5 Benchmark

To execute the 30-minute uninterrupted sustained benchmark on the physical Mesa Intel HD Graphics 520 GPU:

1. Ensure display server is active on `DISPLAY=:0`.
2. Run the automated long-run qualification script:
```bash
node tools/qualify_phase_2_3_4_long_run.mjs
```

### Execution Details:
- The script initializes a deterministic static HTTP server on an ephemeral port.
- Launches Google Chrome with hardware acceleration flags targeting `DISPLAY=:0`.
- Validates the unmasked WebGL renderer string `ANGLE (Intel, Mesa Intel(R) HD Graphics 520 (SKL GT2), OpenGL 4.6)`.
- Loads the Tier 5 layout (16 rooms, 256 desks, 64 door openings, 320 assets, 86,400 triangles).
- Performs 10 seconds of shader warm-up.
- Renders continuously for 30 minutes (1,800,000 ms), recording every frame duration and aggregating 5-minute sampling windows.
- Captures `artifacts/phase-2.3.4/tier5_sustained_30min.png`.
- Outputs telemetry to `artifacts/phase-2.3.4/long_run_benchmark.json` and `docs/audits/phase_2_3_4/long_run_benchmark.json`.

---

## 5. Texture & Deployment File Verification

Verify all 12 texture files and 11 JavaScript assets:
```bash
# Check textures
ls -lh custom_components/neonplan3d/frontend/textures/

# Check JS assets and compute SHA-256 digests
sha256sum custom_components/neonplan3d/frontend/*.js site/import/neonplan-import.js
```
