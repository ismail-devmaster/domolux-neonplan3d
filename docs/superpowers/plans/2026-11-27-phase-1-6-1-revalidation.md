# NeonPlan 3D — Phase 1.6.1 Benchmark Revalidation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Correct all statistical inconsistencies, execute 30-second benchmark runs, collect real WebGL2 asynchronous GPU timing via `EXT_disjoint_timer_query_webgl2`, reconcile texture memory with verified 1024x1024 PBR texture routing, benchmark against the original Git baseline bundle, and deliver the complete Phase 1.6.1 revalidation suite.

**Product Code Status:** FROZEN — READ-ONLY. Zero changes to product code. Baselines `main / 2620` and `p26e3877b1c / 6` remain immutable.

---

### Task 1: Environment Setup & Texture Route Correction
- [x] Create benchmark server with correct texture routing for `/preview/textures/*` and `/textures/*` to `custom_components/neonplan3d/frontend/textures/`.
- [x] Extract original pre-Phase-1 baseline bundle `neonplan3d-3d.original.js` from Git commit `c1e970c0` to `artifacts/phase-1.6.1-revalidation/baseline/`.
- [x] Verify Chrome 149 runs headed on X11 `DISPLAY=:0` on physical Intel HD Graphics 520 GPU.

### Task 2: Revalidation Benchmark Script Authoring (30s Runs + Asynchronous GPU Timing)
- [x] Author `tools/benchmark_phase_1_6_1_revalidation.mjs`:
  - 10-second warm-up (600 frames).
  - 30-second sampling window per run ($\approx 1800$ frames per run).
  - 3 independent counterbalanced runs per tier across `1920x1080` and `1320x785`.
  - Asynchronous GPU elapsed time query loop via `EXT_disjoint_timer_query_webgl2`.
  - Benchmark current Performance Tier, Presentation Tier, and original Git baseline bundle.
  - Record raw frame intervals and GPU queries into `artifacts/phase-1.6.1-revalidation/benchmarks/raw-frame-samples/`.

### Task 3: Statistical Consistency Test & Mathematical Validation
- [x] Author `tools/validate_statistical_consistency.mjs`:
  - Verify every raw frame sample file.
  - Assert that P50, P95, P99 strictly match `sorted[floor(p * N)]`.
  - Assert that threshold counts ($>16.7\text{ms}$, $>25.0\text{ms}$, $>33.3\text{ms}$, $>50.0\text{ms}$) agree with sample arrays.
  - Calculate 1% Low FPS using the exact formula: reciprocal of the mean of the slowest 1% samples.

### Task 4: Complete Texture Memory Accounting & VRAM Resolution
- [x] Verify all 6 loaded 1024x1024 PBR textures in WebGL memory (17 total textures in Presentation vs 11 in Performance).
- [x] Detail exact byte allocations:
  - Compressed PNG on disk (4.69 MB / 4.59 MB actual).
  - Decoded CPU image memory (24.0 MB).
  - GPU texture allocation with full mipmaps (32.0 MB).
  - Active compact VRAM working set (~10.8 MB).
  - Performance Tier procedural CanvasTextures (821 KB).
- [x] Save inventory to `artifacts/phase-1.6.1-revalidation/memory/texture_accounting_verified.json`.

### Task 5: 10-Cycle Resource Stability with Physical GPU Memory Tracking
- [x] Execute 10-cycle tier-switching test with full texture loading enabled.
- [x] Record texture counts, geometry counts, WebGL context status, and Chrome memory heap.
- [x] Save logs to `artifacts/phase-1.6.1-revalidation/memory/lifecycle_stability_10_cycles.json`.

### Task 6: Full Test Suite, Bundle Budgets & Git Integrity Audit
- [x] Run `npm test` in `frontend/` (verify 747/747 pass).
- [x] Run `npm run typecheck` and `npm run build`.
- [x] Verify Git working tree cleanliness and baseline immutability (`main / 2620` and `p26e3877b1c / 6`).

### Task 7: Author Deliverables & Issue Final Phase 1.6.1 Verdict
- [x] Author Deliverable A: `docs/PHASE_1_6_1_BENCHMARK_REVALIDATION.md`.
- [x] Author Deliverable B: `docs/PHASE_1_6_1_GPU_TIMING_REPORT.md`.
- [x] Author Deliverable C: `docs/PHASE_1_6_1_TEXTURE_MEMORY_RECONCILIATION.md`.
- [x] Generate Master Evidence Manifest: `artifacts/phase-1.6.1-revalidation/evidence-manifest.json`.
- [x] Issue final multi-category decision and deliver structured Arabic response.
