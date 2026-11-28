# DOMOLUX PHASE 2.3.3 — REPRODUCIBILITY & VERIFICATION RUNBOOK

## Step-by-Step Reproduction Guide for Hardware Stress Benchmarks, Profiling & Audits

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Branch:** `feature/domolux-phase-2-3-3-resource-scalability`  
**Execution Environment:** Linux (Debian/Ubuntu/Kali x86_64), Node.js v20+, Chrome / Chromium with Mesa WebGL 2.0  

---

## 1. Environment Setup & Dependency Verification

Clone or switch to the verified branch:
```bash
git checkout feature/domolux-phase-2-3-3-resource-scalability
```

Ensure build dependencies and Node packages are in place:
```bash
cd frontend
npm install
cd ..
```

---

## 2. Test Suite Execution

Run the complete 770-test regression verification suite:

```bash
# 1. Frontend Unit & Integration Tests (750 tests)
cd frontend
npm test

# 2. TypeScript Static Analysis (0 errors)
npx tsc --noEmit
cd ..

# 3. Root Architecture & Contract Tests (20 tests)
node --test tests/*.test.ts
```

All 770 tests should pass cleanly in approximately 30 seconds.

---

## 3. Workload Tier & Realistic Scenario Generation

Generate the synthetic stress scenarios (Tier 0 to Tier 5) and realistic residential/commercial scenarios:

```bash
node tools/generate_phase_2_3_3_scenarios.mjs
```

This generates `artifacts/phase-2.3.3/scenarios.json` containing complete floor plan layouts for all test workloads.

---

## 4. Hardware-Accelerated Scalability & GPU Frame Timing Qualification

To run the complete qualification runbook against the physical GPU:

1. Ensure an X11 or Wayland display session is active (`DISPLAY=:0`).
2. Run the qualification tool:
```bash
node tools/qualify_phase_2_3_3_scalability.mjs
```

This automated script performs:
- Forensic binary inspection of texture `IHDR` chunks.
- Workload Tier 0 to 5 scene construction, draw call enumeration, and triangle counting.
- 500-frame continuous orbital benchmark on Tiers 0, 2, 3, 4, 5.
- Simulated 4x CPU throttling profile for wall tablet qualification.
- 50 project transition / 50 camera jump memory leak lifecycle test.
- 5-way concurrent WebSocket synchronization test.
- Screenshot captures of all layouts and scenarios.
- Telemetry serialization to `docs/audits/phase_2_3_3/phase_2_3_3_results.json` and `artifacts/phase-2.3.3/phase_2_3_3_results.json`.
