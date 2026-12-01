# DOMOLUX — PHASE 2.1.2
## PERFORMANCE, BUNDLE BUDGET & BUILD INTEGRITY REPORT

**Branch:** `feature/domolux-phase-2-1-2-compatibility`  
**Platform:** NeonPlan 3D / Home Assistant  
**Verification Result:** `PASS` (Zero Regressions, Zero Bundle Growth, Draw-Call Invariance Preserved)

---

## 1. Bundle Budget & Size Recalculation

The exact byte sizes of the compiled production bundles were verified:

| Bundle File | Exact Size (Bytes) | Binary Size (KiB) | Release Ceiling | Remaining Headroom | Headroom % | Evaluation |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `custom_components/neonplan3d/frontend/neonplan3d-3d.js` | **980,678 bytes** | **957.69 KiB** | 965 KiB (988,160 B) | **7,482 bytes** | **0.76%** | **HEADROOM RISK (FROZEN)** |
| `custom_components/neonplan3d/frontend/neonplan3d.js` | **798,648 bytes** | **779.93 KiB** | 870 KiB (890,880 B) | **92,232 bytes** | **10.35%** | **HEALTHY** |

### 1.1 Zero Bundle Growth in Phase 2.1.2
Because Phase 2.1.2 resolved the compatibility defect via **Path A** (remediating the asset source JSON and candidate packaging without modifying frozen frontend bundles), **zero additional bytes were added to `neonplan3d-3d.js`**. The bundle size remains exactly identical to the Phase 2.1 baseline.

### 1.2 TypeScript Typings Check
Execution of `cd frontend && npx tsc --noEmit` completed with **exit code 0 and zero errors**.

---

## 2. WebGL Draw-Call & Geometry Invariance

During live headed viewer verification on the physical Intel HD 520 GPU (`tools/verify_desk_candidate_viewer.mjs`):
- **Measured Draw Calls:** **12 draw calls** (room floor + desk compiled in `wallBuf`).
- **Scene Triangles:** **1,394 triangles** (the executive desk adds only ~20 triangles to the floor's batched buffer).
- **Active Texture Units:** **11 textures**.
- **Draw-Call Invariance:** Confirmed. Merging the desk into `wallBuf` introduces zero additional WebGL draw calls.

---

## 3. Comprehensive Test Suite Execution

| Test Category | Command | Discovered | Passed | Failed | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Full Frontend Regression** | `cd frontend && npm test` | 748 | 748 | 0 | **PASSED** |
| **Contract Parity & TDD** | `node --test tests/phase_2_1_2_contract_parity.test.ts` | 3 | 3 | 0 | **PASSED** |
| **Backend Acceptance** | `node --test tests/phase_2_1_2_backend_acceptance.test.ts` | 1 | 1 | 0 | **PASSED** |
| **Desk Asset Schema** | `node --test tests/pilot_asset_desk.test.ts` | 1 | 1 | 0 | **PASSED** |
| **Door Prototype Specs** | `node --test tests/pilot_asset_pivot_door.test.ts tests/pilot_asset_flush_door.test.ts` | 2 | 2 | 0 | **PASSED** |
| **Historical Pack Check** | `node --test tests/pilot_pack_integrity.test.ts` | 1 | 1 | 0 | **PASSED** |
| **Total Test Surface** | | **756** | **756** | **0** | **100% PASS** |

Zero regressions were detected across the entire repository.
