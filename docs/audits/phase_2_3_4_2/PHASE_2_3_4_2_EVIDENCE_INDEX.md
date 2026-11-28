# DOMOLUX PHASE 2.3.4.2 — MASTER EVIDENCE & DELIVERABLE INDEX

**Document ID:** `PHASE_2_3_4_2_EVIDENCE_INDEX.md`  
**Classification:** Complete Deliverable Catalog & Provenance Index  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4.2 Final Qualification Integrity  
**Baseline Commit:** `0340d1ede4aba17b3b8422543319c0b0adf3745b`  
**Development Branch:** `feature/domolux-phase-2-3-4-2-final-qualification-integrity`  

---

## 1. Master Documentation Catalog

| Document | Type | Scope & Primary Finding |
|:---|:---:|:---|
| [PHASE_2_3_4_2_FINAL_QUALIFICATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_FINAL_QUALIFICATION.md) | Release Decision | Authoritative qualification matrix; restored original criteria; separate complete-session vs steady-state verdicts. |
| [PHASE_2_3_4_2_BENCHMARK_DATA_RECONCILIATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_BENCHMARK_DATA_RECONCILIATION.md) | Forensic Audit | Explains the 56.91 vs 57.49 FPS discrepancy; reconciles 6 windows (102,431 frames); recalculates all percentiles from raw data. |
| [PHASE_2_3_4_2_MAX_FRAME_TIME_DISPOSITION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_MAX_FRAME_TIME_DISPOSITION.md) | Outlier Audit | Event-level audit of the 111.7 ms spike (1 frame in Window 1); Population A (FAIL) vs Population B (PASS $\le 87.5$ ms); waiver recommendation. |
| [PHASE_2_3_4_2_DRAW_CALL_MODEL_VERIFICATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_DRAW_CALL_MODEL_VERIFICATION.md) | Mathematical Model | Source tracing of `geo.floor.addGroup`; regression on T0–T5; condition number $\kappa(X)=443.49$; residual $-1.24$; $R^2=0.999476$. |
| [PHASE_2_3_4_2_MEMORY_LIFECYCLE_AUDIT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_MEMORY_LIFECYCLE_AUDIT.md) | Resource Audit | Distinguishes object wrappers from driver VRAM; audits `disposeRetired()` and `presentation-materials.ts`; analyzes +2.40 MB heap drift. |
| [PHASE_2_3_4_2_THERMAL_QUALIFICATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_THERMAL_QUALIFICATION.md) | Telemetry Report | Identifies CPU topology (2 physical cores / 4 threads); package temp 43.0°C; 2.30 GHz clock locking; +1.87 FPS delta over 30 min. |
| [PHASE_2_3_4_2_HA_STAGING_DEPLOYMENT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_HA_STAGING_DEPLOYMENT.md) | Deployment Report | Evaluates hypervisor unavailability; passes in-repo components and WS tests; honestly preserves Staging VM gate as NOT_VERIFIABLE. |
| [PHASE_2_3_4_2_GIT_RELEASE_INTEGRITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_GIT_RELEASE_INTEGRITY.md) | Release Audit | Full cryptographic commit IDs; linear ancestry from Phase 2.2; protected project safety; bundle budget (938,052 B for `3d.js`). |
| [PHASE_2_3_4_2_REPRODUCIBILITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/PHASE_2_3_4_2_REPRODUCIBILITY.md) | Replication Guide | Exact CLI commands to reproduce all 774 tests, typecheck, regression calculations, bundle sizes, and telemetry queries. |
| [phase_2_3_4_2_results.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_4_2/phase_2_3_4_2_results.json) | Structured Data | Machine-readable JSON summary of all Phase 2.3.4.2 criteria, metrics, regressions, and qualification statuses. |

---

## 2. Preserved Cryptographic Artifacts

The underlying binary artifacts preserved from Phase 2.3.4 into `artifacts/phase-2.3.4.2/`:

```
Artifact: artifacts/phase-2.3.4.2/long_run_benchmark.json
SHA-256:  889cd0d30628b519b108dfaff0195ec304944ccab465b99dd6d8f9189dac6332
Frames:   102,431 frames across 6 windows (1,800.03 seconds)

Artifact: artifacts/phase-2.3.4.2/phase_2_3_4_results.json
SHA-256:  99c270d77c262bf7abeaede3da54c3884b1737f457233a2b20455e6815aee30e

Artifact: artifacts/phase-2.3.4.2/tier5_sustained_30min.png
SHA-256:  add37f23aa788b85d0b54472db2edf343f5990df71cca6b14bb5063395d872c6
```
