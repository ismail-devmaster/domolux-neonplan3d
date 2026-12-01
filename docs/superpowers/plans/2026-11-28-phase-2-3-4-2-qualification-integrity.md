# DOMOLUX Phase 2.3.4.2 Implementation Plan — Qualification Integrity, Forensic Data Reconciliation & Staging Deployment Gate Closure

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Execute DOMOLUX Phase 2.3.4.2 to forensically reconcile benchmark metrics, audit draw-call regressions and memory lifecycles, evaluate Home Assistant staging deployment, freeze original acceptance criteria, and issue a defensible engineering qualification decision.

**Architecture:** Evidence-based verification methodology operating on an isolated development branch (`feature/domolux-phase-2-3-4-2-final-qualification-integrity`). Conducts deterministic recalculations on raw benchmark telemetry, performs statistical condition number/VIF analysis on draw call models, verifies disposal call paths in Three.js, audits staging and hardware gates, and produces comprehensive documentation and machine-readable JSON results.

**Tech Stack:** Three.js / WebGL 2.0, TypeScript, Node.js v22, Linux x86_64, Home Assistant custom components, Vitest/Node test runner.

**Spec:** Phase 2.3.4.2 Executive Mandate (`USER_REQUEST`)

## Global Constraints

- Protected production projects `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly immutable: zero writes, zero mutations.
- Home Assistant production access is strictly READ-ONLY: zero service restarts, zero configuration changes, zero deployments.
- Original performance acceptance criteria (Average FPS ≥ 50, P95 ≤ 30.0 ms, Max ≤ 100.0 ms, StdDev ≤ 6.0 ms, Duration ≥ 1800s) are immutable and must not be relaxed.
- Physical tablet qualification gate remains strictly `NOT_VERIFIABLE` if zero physical ADB devices are connected.
- All historical benchmark artifacts in `artifacts/phase-2.3.4/` must be preserved with their original identities and hashes.

## Review Focus

- Reconciliation of 56.91 FPS vs 57.49 FPS discrepancy across Phase 2.3.4 and Phase 2.3.4.1.
- Exact arithmetic and percentiles across the 6 sampling windows (102,431 total frames).
- Root-cause forensic verification and full-session vs steady-state disposition of the 111.7 ms outlier.
- Multicollinearity, condition number, degrees of freedom, and residual sign convention in the draw-call regression model.
- Distinction between Three.js object counters and GPU VRAM bytes, plus code-level disposal audit.

---

### Task 1: Artifact Integrity & Raw Benchmark Data Extraction
- Recompute SHA-256 hashes of `artifacts/phase-2.3.4/long_run_benchmark.json`, `phase_2_3_4_results.json`, and `tier5_sustained_30min.png`.
- Inspect internal structure of `long_run_benchmark.json` (window metrics, timestamps, per-window frames, durations).
- Trace `tools/qualify_phase_2_3_4_long_run.mjs` to understand frame measurement mechanics.

### Task 2: Forensic Benchmark Reconciliation & Mathematical Recalculation
- Calculate exact arithmetic ratio $\text{FPS} = \text{TotalFrames} / \text{ElapsedSeconds} = 102431 / 1800.0 = 56.9061$.
- Trace the origin of Phase 2.3.4.1 reported 57.49 FPS (e.g., average of window average FPS vs overall aggregate, or steady-state average across Windows 2–6).
- Reconcile six-window frame counts ($16634 + 17138 + 17181 + 17210 + 17073 + 17195 = 102431$).
- Recalculate percentiles (P50, P90, P95, P99, Max, Min, StdDev) and document exact calculation method.
- Construct the provenance table comparing Phase 2.3.4, Phase 2.3.4.1, and recalculated ground truth.

### Task 3: Outlier Forensic Audit & Threshold Disposition
- Trace the 111.7 ms spike in Window 1 (first 5 minutes, around second 280).
- Correlate with browser warmup, shader compilation, and buffer allocation.
- Enforce original $\le 100.0$ ms criterion:
  - Population A (Full 1800s session): FAIL (or CONDITIONAL_PASS recommended for user waiver, clearly labeled FAIL under strict letter).
  - Population B (Steady State, min 5–30): PASS ($\le 87.5$ ms).

### Task 4: Draw-Call Regression Model Independent Verification
- Trace source code in `viewer3d.ts:3345-3365`, `furniture.ts`, `openings.ts`, `build.ts`.
- Verify how room floor groups contribute to draw calls.
- Analyze Tier 0 through Tier 5 dataset ($N=6$, 3 predictors + intercept $\to$ degrees of freedom $df=2$).
- Compute predictor correlation matrix, condition number, VIF, and residual analysis.
- Enforce standard residual convention $\text{Residual} = \text{Observed} - \text{Predicted}$.
- Clarify structural limits: linear regression on 6 points vs architectural grouping reality.

### Task 5: Memory Lifecycle & Hardware Telemetry Audit
- Inspect Three.js memory tracking (`renderer.info.memory.geometries = 24`, `textures = 20`).
- Audit disposal methods in `viewer3d.ts` (`disposeRetired()`, `packLive` deletion, `presentationRegistry.dispose()`).
- Explain the 2.40 MB V8 heap growth (0.08 MB/min) as telemetry buffers / GC headroom, not a catastrophic leak.
- Verify Linux sysfs thermal telemetry (`thermal_zone4` 43.0°C, 2.30 GHz flat clock on 2 physical cores / 4 threads).
- Formalize classifications: `STABLE WEBGL RESOURCE COUNTERS`, `NO OBSERVED SUSTAINED PERFORMANCE DEGRADATION`.

### Task 6: Home Assistant Staging Environment & Tablet Gate Evaluation
- Assess staging environment options (isolated test server / mock environment vs dedicated VM).
- Verify clean installation capabilities, asset paths, WebSocket protocol, and HACS structure.
- Document exact status of staging VM gate and physical tablet gate (`NOT_VERIFIABLE` if physical hardware is absent).

### Task 7: Full Regression Suite & Security Verification
- Execute root test suite (`npm test -- --run`).
- Execute frontend test suite (`cd frontend && npm test`).
- Execute TypeScript check (`npx tsc --noEmit`).
- Verify package integrity and public key validation.

### Task 8: Deliverables Authoring & Release Packaging
- Author all 10 required audit reports in `docs/audits/phase_2_3_4_2/`.
- Author structured `phase_2_3_4_2_results.json` in `docs/audits/phase_2_3_4_2/` and `artifacts/phase-2.3.4.2/`.
- Verify Git commit integrity, diff purity, and commit on branch.
- Generate final Arabic execution report.
