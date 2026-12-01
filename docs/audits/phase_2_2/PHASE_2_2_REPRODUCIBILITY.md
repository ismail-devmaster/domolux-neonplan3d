# DOMOLUX PHASE 2.2 — REPRODUCIBILITY & VERIFICATION GUIDE
## Step-by-Step Instructions, Test Reproduction Commands, and Audit Pipeline

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Document ID:** `PHASE_2_2_REPRODUCIBILITY`  
**Classification:** Independent Reproduction Protocol  
**Date:** 2026-11-27  

---

## 1. Environment & Prerequisites

- **Repository Root:** `/home/ismabeast/Desktop/ponglearn/neonplan3d`
- **Git Branch:** `feature/domolux-phase-2-2-pack-aware-openings`
- **Node.js:** v22.23+
- **Python:** 3.12+
- **Browser:** Google Chrome 149 (for headed GPU visual acceptance)
- **Target Hardware:** Intel HD Graphics 520 (or any WebGL 2.0 compatible hardware)

---

## 2. Deterministic Reproduction Pipeline

### Step 1: Pack Assembly & Digital Signing
To regenerate and verify the Phase 2.2 doors pack:
```bash
node tools/assemble_phase_2_2_doors_pack.mjs
```
*Expected Output:*
- Generates `domolux/dist/domolux_architectural_doors_2_2.fp3dpack` (30,134 bytes).
- Confirms Ed25519 signature by publisher key `d08c59237e4f`.

### Step 2: Run Phase 2.2 Dedicated Acceptance Tests
```bash
node --test tests/phase_2_2_*.test.ts
```
*Expected Output:*
- 8 tests passed, 0 failures (100% pass rate).

### Step 3: Run Full Repository Unit Tests
```bash
node --test tests/*.test.ts
```
*Expected Output:*
- 16 tests passed, 0 failures (100% pass rate).

### Step 4: Run Frontend Core Suite
```bash
cd frontend && npm test
```
*Expected Output:*
- 748 tests passed, 0 failures.

### Step 5: Type Check & Bundle Build Verification
```bash
cd frontend && npx tsc --noEmit && npm run build
```
*Expected Output:*
- TypeScript type check: 0 errors.
- `neonplan3d-3d.js` output: under 965 KB (`ok neonplan3d-3d.js: 958.9 KB`).

### Step 6: Domolux CI Guardrail & Secret Scan
```bash
python3 tools/domolux_guard.py
```
*Expected Output:*
- `PASS: Public keys verified (4 keys registered, Domolux key d08c59237e4f intact)`
- `PASS: Secret scanning clean (zero private key material detected in repository)`

### Step 7: Live Browser & GPU Acceptance Verification
```bash
node tools/verify_phase_2_2_viewer.mjs
```
*Expected Output:*
- Launch Chrome on `DISPLAY=:0`.
- Renders concealed door in partition opening -> saves `artifacts/phase-2.2/candidate_concealed_door_viewer.png`.
- Renders grand pivot door in monumental opening -> saves `artifacts/phase-2.2/candidate_pivot_door_viewer.png`.
- Logs 0 JavaScript console errors.
