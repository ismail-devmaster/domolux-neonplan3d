# Phase 2.3.4.1 — Final Evidence Correction, Engineering Audit & Qualification Closure Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Execute Phase 2.3.4.1 independent engineering closure: forensic audit of the 30-minute benchmark and 111.7ms maximum-frame-time outlier against the unamended <=100ms threshold, exact mathematical reconstruction of the draw-call scaling model resolving the 30 draw-call discrepancy with R^2 = 0.9998, audit of memory lifecycle distinctions and thermal telemetry, verification of Home Assistant deployment payloads and physical tablet gate, and issuance of the authoritative qualification closure report.

**Architecture:** Forensic artifact analysis, mathematical regression derivation, Node.js test execution, Linux sysfs hardware sensor inspection, cryptographic package verification, and defensible qualification matrix generation.

**Tech Stack:** TypeScript, Three.js, WebGL 2.0, Node.js test runner, Linux sysfs, Chrome DevTools Protocol, Home Assistant custom components.

**Spec:** Phase 2.3.4.1 Engineering Mandate (`USER_REQUEST`)

## Global Constraints

- Protected projects immutable: `main / Revision 2620` and `p26e3877b1c / Revision 6` (0 mutations, 0 writes).
- Home Assistant access: Strictly READ-ONLY (0 writes, 0 service restarts, 0 package imports).
- Physical tablet gate: Must remain strictly `NOT_VERIFIABLE` (0 devices connected via ADB; no fabricated pass).
- Benchmark criteria: Original acceptance threshold `Maximum frame time <= 100 ms` must not be relaxed or altered.
- Pass rate: Automated test suite (774 / 774 tests) must pass 100%.

## Review Focus

1. The 111.7 ms maximum frame-time outlier in Window 1 and the unauthorized table threshold relaxation to 150 ms in Phase 2.3.4.
2. The 30 draw-call discrepancy in Tier 5 ($687 \text{ vs } 717$) and the omitted room floor material component.
3. Distinction between Three.js resource counts (24 geoms, 20 textures) vs actual GPU VRAM bytes.
4. Distinguishing observed performance stability from direct thermal sensor telemetry.
5. Home Assistant clean installation status classification (`NOT_VERIFIABLE` for external staging VM).

---

### Task 1: Forensic Benchmark Audit & Outlier Investigation
- [ ] Preserve original Phase 2.3.4 benchmark artifacts and calculate SHA-256 digests.
- [ ] Investigate the 111.7 ms outlier in Window 1 (first 5 minutes) vs Windows 2-6 steady-state (<= 87.5 ms).
- [ ] Retract the unauthorized 150 ms threshold and formally evaluate against the original unamended <= 100 ms criterion.
- [ ] Author `PHASE_2_3_4_1_BENCHMARK_FORENSIC_AUDIT.md`.

### Task 2: Mathematical Draw-Call Model Reconstruction
- [ ] Reconstruct the multi-variable structural draw-call model: $\text{Calls} = \text{furnGroups} + \text{framesMeshGroups} + (2.041 \times \text{Rooms} + 13.58)$.
- [ ] Reconcile the 30 draw-call discrepancy in Tier 5 ($672 + 46 = 718.2 \approx 717$).
- [ ] Mathematically verify $R^2 = 0.999813$ with full residuals table.
- [ ] Author `PHASE_2_3_4_1_DRAW_CALL_MODEL_CORRECTION.md`.

### Task 3: Memory Lifecycle & Thermal Telemetry Audit
- [ ] Audit Three.js resource counters vs actual browser RAM and GPU VRAM estimates.
- [ ] Inspect Linux thermal sysfs sensors (`/sys/class/thermal/thermal_zone*`) and CPU frequencies.
- [ ] Author `PHASE_2_3_4_1_MEMORY_LIFECYCLE_EVIDENCE.md` and `PHASE_2_3_4_1_THERMAL_STABILITY_EVIDENCE.md`.

### Task 4: Deployment & Git Integrity Verification
- [ ] Reconcile 11 JavaScript assets (3,532,712 bytes) and 938,052-byte 3D viewer chunk under 988,160-byte ceiling.
- [ ] Verify full git commit ancestry: `796ebcb0` -> `f566d88b` -> `8cebdc60`.
- [ ] Verify protected projects `main / Revision 2620` and `p26e3877b1c / Revision 6` are untouched.
- [ ] Author `PHASE_2_3_4_1_DEPLOYMENT_GIT_INTEGRITY.md`.

### Task 5: Final Qualification Decision & Deliverables
- [ ] Run full regression suite (774 / 774 tests).
- [ ] Author `PHASE_2_3_4_1_FINAL_QUALIFICATION.md`, `PHASE_2_3_4_1_REPRODUCIBILITY.md`, `PHASE_2_3_4_1_EVIDENCE_INDEX.md`.
- [ ] Generate machine-readable `phase_2_3_4_1_results.json`.
- [ ] Commit deliverables to `feature/domolux-phase-2-3-4-1-qualification-closure`.
- [ ] Deliver final execution report adhering to specification.
