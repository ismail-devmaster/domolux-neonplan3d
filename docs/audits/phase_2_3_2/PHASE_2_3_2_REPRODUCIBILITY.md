# DOMOLUX PHASE 2.3.2 — STEP-BY-STEP REPRODUCIBILITY GUIDE

## Complete Instructions for Independent Re-Verification & Benchmark Execution

**Author:** Antigravity Autonomous Engineering Agent  
**Host Environment:** Linux (x86_64), Node.js v22+, Python 3.13, Google Chrome  
**Repository Branch:** `feature/domolux-phase-2-3-2-production-readiness`  
**Status:** **REPRODUCIBLE & DETERMINISTIC**

---

## 1. Environment Preparation & Clean Checkout

Ensure you are working in a clean checkout of the dedicated development branch:

```bash
git checkout feature/domolux-phase-2-3-2-production-readiness
git status
```

Verify that the working tree is clean and baseline commit `8cd9570a054e6f4a832fa40a353612100b2b6fe8` is the immediate parent.

---

## 2. Automated Test Suite Execution

Run the complete automated verification suite (TypeScript compiler, frontend tests, and root integration tests):

```bash
# 1. Type checking
cd frontend && npx tsc --noEmit && cd ..

# 2. Frontend unit & integration tests (750 tests)
cd frontend && npm test && cd ..

# 3. Root integration & contract tests (20 tests)
node --test tests/*.test.ts
```

**Expected Result:**
- `npx tsc --noEmit`: 0 errors.
- `npm test`: `pass 750 / fail 0`.
- `tests/*.test.ts`: `pass 20 / fail 0`.
- **Total: 770 passed, 0 failed.**

---

## 3. Production Bundle Build & Budget Audit

Execute the ESBuild distribution builder and verify the exact byte sizes:

```bash
cd frontend && node build.mjs && cd ..

# Check exact byte sizes of the decomposed bundles
stat -c "%n: %s bytes" \
  custom_components/neonplan3d/frontend/neonplan3d-3d.js \
  custom_components/neonplan3d/frontend/neonplan3d-effects.js \
  custom_components/neonplan3d/frontend/neonplan3d-walk.js
```

**Expected Result:**
- `neonplan3d-3d.js`: $\le 938,752$ bytes (Actual: **938,052 bytes**).
- Net saved headroom: $\ge 46,938$ bytes (Actual: **50,108 bytes / 5.07%**).
- All 12 bundles print `ok` against their budgets.

---

## 4. Headed Runtime Scene & GPU Benchmark Execution

To run the complete physical headed verification suite in Google Chrome on `DISPLAY=:0`:

```bash
node tools/verify_phase_2_3_2_readiness.mjs
```

### What this script verifies:
1. Spawns an internal static server emulating Home Assistant's `/neonplan3d_static/` route.
2. Launches Google Chrome with hardware WebGL acceleration enabled.
3. Tests **Live Pack Synchronization** via WebSocket `neonplan3d/packs/subscribe`:
   - Imports `domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`.
   - Imports `domolux_architectural_doors_2_2.fp3dpack`.
   - Confirms pack counts increment without page reload.
4. Renders **Scene 1 (Desk)**, **Scene 2 (Concealed Door)**, **Scene 3 (Pivot Door)**, **Scene 4 (Showcase)**, and **Scene 5 (Negative Control)**.
5. Captures 5 high-resolution screenshots to `artifacts/phase-2.3.2/`.
6. Executes a continuous 500-frame orbital stress test measuring FPS, frame timings, and memory leak freedom.
7. Generates `artifacts/phase-2.3.2/phase_2_3_2_results.json`.

---

## 5. Artifact Inspection

Verify that the captured outputs exist:

```bash
ls -lh artifacts/phase-2.3.2/
cat artifacts/phase-2.3.2/phase_2_3_2_results.json
```

**Key Metrics in JSON to verify:**
- `texture_serving.allTextures200 === true`
- `texture_serving.total404s === 0`
- `bundle_recovery.targetMet === true`
- `live_sync.live_updated_without_reload === true`
- `performance.avgFps >= 55.0`
- `performance.geometryLeak === false`
- `runtime_errors.length === 0`
