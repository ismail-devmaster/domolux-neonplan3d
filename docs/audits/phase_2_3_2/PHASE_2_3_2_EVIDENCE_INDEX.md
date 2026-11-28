# DOMOLUX PHASE 2.3.2 — EVIDENCE & ARTIFACT CATALOG INDEX

## Comprehensive Forensic Registry of Engineering Proof, Test Artifacts & Deliverables

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.3.2 — PBR Production Readiness Remediation  
**Status:** **COMPLETE — ACCEPTED**

---

## 1. Documentation Deliverables Index

| Deliverable | Title | Path | Description |
| :--- | :--- | :--- | :--- |
| **Deliverable A** | Implementation Report | [PHASE_2_3_2_IMPLEMENTATION_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_IMPLEMENTATION_REPORT.md) | Executive summary, remediation matrix, and acceptance statement |
| **Deliverable B** | Texture Serving Audit | [PHASE_2_3_2_TEXTURE_SERVING.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_TEXTURE_SERVING.md) | Forensic report on deterministic URL resolution and zero 404 audit |
| **Deliverable C** | Bundle Budget Recovery | [PHASE_2_3_2_BUNDLE_RECOVERY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_BUNDLE_RECOVERY.md) | Code splitting architecture, Three-shim analysis, and byte accounting |
| **Deliverable D** | Live Pack Sync Audit | [PHASE_2_3_2_LIVE_PACK_SYNC.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_LIVE_PACK_SYNC.md) | Real-time WebSocket protocol and reactive client updates |
| **Deliverable E** | Runtime Acceptance | [PHASE_2_3_2_RUNTIME_ACCEPTANCE.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_RUNTIME_ACCEPTANCE.md) | Deep introspection metrics across all 5 qualification scenes |
| **Deliverable F** | Performance & Regression | [PHASE_2_3_2_PERFORMANCE_AND_REGRESSION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_PERFORMANCE_AND_REGRESSION.md) | Physical GPU frame timings, memory leak audit, and test matrix |
| **Deliverable G** | Security & Compatibility | [PHASE_2_3_2_SECURITY_COMPATIBILITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_SECURITY_COMPATIBILITY.md) | Ed25519 signatures, path traversal defense, and backward compatibility |
| **Deliverable H** | Reproducibility Guide | [PHASE_2_3_2_REPRODUCIBILITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_REPRODUCIBILITY.md) | Step-by-step instructions for reproducing all test results |
| **Deliverable I** | Results JSON | [phase_2_3_2_results.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/phase_2_3_2_results.json) | Full machine-readable benchmark and audit telemetry data |
| **Deliverable J** | Evidence Index | [PHASE_2_3_2_EVIDENCE_INDEX.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_2/PHASE_2_3_2_EVIDENCE_INDEX.md) | This master catalog document |

---

## 2. Visual Qualification Artifacts

| Scene | Output Image | File Path | Resolution | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Scene 1** | Executive Desk | [scene1_desk_pbr_presentation.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.2/scene1_desk_pbr_presentation.png) | $1280 \times 800$ | Smoked oak & brushed brass desk in Presentation Tier PBR |
| **Scene 2** | Concealed Door | [scene2_concealed_door_pbr_presentation.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.2/scene2_concealed_door_pbr_presentation.png) | $1280 \times 800$ | Minimalist flush door leaf coplanar with wall cutout |
| **Scene 3** | Grand Pivot Door | [scene3_pivot_door_pbr_presentation.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.2/scene3_pivot_door_pbr_presentation.png) | $1280 \times 800$ | Monumental pivot leaf rotated on offset vertical pivot axis |
| **Scene 4** | Batched Showcase | [scene4_showcase_batched_pbr.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.2/scene4_showcase_batched_pbr.png) | $1280 \times 800$ | Complete architectural suite rendered with batched geometry |
| **Scene 5** | Negative Control | [scene5_negative_control_performance_tier.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.2/scene5_negative_control_performance_tier.png) | $1280 \times 800$ | Performance Tier fallback verifying basic unlit rendering |

---

## 3. Engineering Source Modifications

| File | Purpose | Key Additions / Modifications |
| :--- | :--- | :--- |
| `custom_components/neonplan3d/const.py` | Backend Constants | Added `SIGNAL_PACKS_UPDATED = "neonplan3d_packs_updated"` |
| `custom_components/neonplan3d/storage.py` | Storage Layer | Dispatched `SIGNAL_PACKS_UPDATED` on pack mutations |
| `custom_components/neonplan3d/websocket.py` | WebSocket Layer | Added `neonplan3d/packs/subscribe` command handler |
| `frontend/src/api.ts` | Frontend Client API | Exported `subscribePacks` WebSocket subscription client |
| `frontend/src/building-controller.ts` | Reactive State Controller | Implemented long-lived pack subscription and UI refresh |
| `frontend/src/building-controller.test.ts` | Automated Testing | Added test verifying live WebSocket pack updates without reload |
| `frontend/src/load3d.ts` | Dynamic 3D Loader | Pre-initializes deterministic base path from bundle origin |
| `frontend/src/viewer/texture-loader.ts` | Texture Pipeline | Hierarchical resolution (`__NEONPLAN3D_TEXTURE_BASE__` $\to$ `import.meta.url` $\to$ `/neonplan3d_static/textures/`) |
| `frontend/src/viewer/texture-loader.test.ts` | Automated Testing | Unit test matrix for texture path normalization and fallback |
| `frontend/src/viewer/three-shim.ts` | Shared Three.js Bridge | Exposes in-memory Three.js instance to secondary bundles |
| `frontend/src/viewer/viewer3d.ts` | 3D Engine Core | Exports texture path setters and exports Three.js classes |
| `frontend/src/load-walk.ts` | Code Splitting | Asynchronous on-demand loader for first-person walk engine |
| `frontend/src/viewer/effects.ts` | Code Splitting | Entry point for secondary visual enhancements bundle |
| `frontend/build.mjs` | Build Configuration | Configured `effectsConfig`, `walkConfig`, Three alias, and budgets |
| `tools/verify_phase_2_3_2_readiness.mjs`| Verification Suite | Full automated headed testing, texture audit, and benchmark script |
