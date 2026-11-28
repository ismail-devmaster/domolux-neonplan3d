# DOMOLUX PHASE 2.3.1 — INDEPENDENT EXECUTIVE AUDIT REPORT
## Forensic Renderer Verification, Material Sampling Proof, Geometry Batching Validation, GPU Requalification & Bundle Audit

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Audit Target:** Phase 2.3 — Batched PBR Material Rendering System  
**Implementation Branch:** `feature/domolux-phase-2-3-batched-pbr-rendering`  
**Implementation Commit:** `8cd9570a054e6f4a832fa40a353612100b2b6fe8`  
**Previous Accepted Baseline:** Phase 2.2 (`f46af6e536150c0f792b066d0c6f18109469d299`)  
**Auditor:** Antigravity Engineering Agent  
**Execution Mode:** Read-Only Forensic Inspection & Physical GPU Verification  
**Audit Classification:** Release Acceptance Verification  
**Overall Decision:** **CONDITIONALLY_ACCEPTED**

---

### 1. Executive Summary

An independent, evidence-driven forensic audit of DOMOLUX Phase 2.3 was conducted on the physical host machine equipped with an Intel Skylake GT2 graphics processing unit (Intel HD Graphics 520). The audit investigated every technical claim made in the Phase 2.3 implementation report, including PBR shader execution, texture sampling, procedural UV unwrapping, normal generation, multi-material geometry batching, GPU frame timings, package security, and bundle size accounting.

#### Key Verdicts & Direct Findings:
1. **PBR Architecture & Geometry Batching:** The mathematical and architectural design of multi-material group batching (`geometry.addGroup`) and physical material separation (`material?: string`) is **fundamentally sound and verified**. In unit tests, components are sorted by material, contiguous index ranges are created, and draw calls are bounded strictly by material count rather than part count.
2. **Forensic Discovery — Texture Serving Path Flaw (HIGH):** In the Phase 2.3 verification test script (`tools/verify_phase_2_3_viewer.mjs`), texture requests returned **HTTP 404** because the static handler lacked an alias mapping for `textures/` to `custom_components/neonplan3d/frontend/textures/`. Furthermore, in `texture-loader.ts`, `textureBasePath` is hardcoded to `"textures/"` and `setTextureBasePath` is never called, meaning that under Home Assistant (`/neonplan3d`), textures would also request `/textures/*` rather than `/neonplan3d_static/textures/*`. During Phase 2.3 qualification, textures were never actually loaded or sampled by WebGL shaders. In our Phase 2.3.1 audit with proper path routing, textures loaded successfully, increasing active textures to 20.
3. **Forensic Discovery — In-Memory Pack Reload Gap (MEDIUM):** In `tools/verify_phase_2_3_viewer.mjs`, packs were imported via WebSocket, but `panel.building.reloadPacks()` was not called. The browser runtime fell back to generic unbatched procedural furniture and door geometry. The reported 12–14 draw calls in Phase 2.3 were measured against fallback geometry.
4. **UV Algorithm Classification (MEDIUM):** The procedural UV projection algorithm in `GeoBuffer.tri()` selects a single projection plane based on the dominant face normal component. It is classified as **`DOMINANT_AXIS_PLANAR_PROJECTION`** (Box Projection), **not** true 3-axis shader-blended triplanar mapping (`TRUE_TRIPLANAR_BLEND`).
5. **GPU Performance Qualification (MEDIUM):** An extended 1,500-frame benchmark (3 runs $\times$ 500 frames) on the physical Intel HD Graphics 520 GPU revealed an average frame rate of **57.6 FPS** and a mean frame time of **17.36 ms** (Median P50: **16.67 ms**, P95: **27.2 ms**). While the median matches the 60 Hz threshold, periodic P95 spikes cause 50.3% of frames to exceed 16.67 ms. Claiming strict compliance with $\le 16.67$ ms was an arithmetic overstatement.
6. **Bundle Size & Headroom (MEDIUM):** Distribution bundle `neonplan3d-3d.js` measures **985,690 bytes** against the 988,160 byte ceiling. While technically compliant, the remaining headroom of **2,470 bytes (0.25%)** is dangerously low and falls far short of the recommended 5% buffer (46,938 bytes below reference).
7. **Environment Inaccuracies (LOW):** The Phase 2.3 report copied historical strings from Phase 1.6 (`i5-6200U`, `Mesa 24.0.9`, `Chrome 131`). The actual host environment is `Intel Core i3-6100U`, `Mesa 26.1.6-1`, and `Google Chrome 149.0.7827.200`.

---

### 2. Comprehensive Gate Summary

| Gate | Status | Evidence Confidence | Key Finding |
| :--- | :--- | :--- | :--- |
| **PBR Material Sampling** | `CONDITIONAL_PASS` | High | Shaders and materials support PBR, but texture loading was blocked by missing HTTP path alias in Phase 2.3 script. |
| **Semantic / Physical Separation** | `PASS` | Absolute | `PackPart.material` cleanly decoupled from finish roles; `finish: "metal"` strictly rejected. |
| **UV Projection Algorithm** | `CONDITIONAL_PASS` | Absolute | Verified as `DOMINANT_AXIS_PLANAR_PROJECTION` (box projection), not `TRUE_TRIPLANAR_BLEND`. |
| **Normal Integrity** | `PASS` | Absolute | Unindexed vertex normals preserve 100% hard edges on chamfers and box faces. |
| **Geometry Material Batching** | `PASS` | High | Three.js geometry groups correctly consolidate 28 parts into 3 contiguous material groups. |
| **Shared Resource Lifecycle** | `PASS` | High | 20 Performance $\leftrightarrow$ Presentation transitions executed with zero texture or geometry leaks. |
| **GPU Performance** | `CONDITIONAL_PASS` | High | Measured 57.6 FPS / 17.36 ms mean frame time across 1,500 frames; smooth but exceeds 16.67 ms budget. |
| **Bundle & Deployment** | `CONDITIONAL_PASS` | Absolute | 985,690 B is within 988,160 B ceiling, but headroom is critically depleted (2,470 B / 0.25%). |
| **Visual Acceptance** | `PASS` | High | 6 high-resolution PNG captures verified with genuine PBR texture loading in Phase 2.3.1. |
| **Package Security** | `PASS` | Absolute | Ed25519 signatures valid for all pilot packs against trusted key `d08c59237e4f`. |
| **Backward Compatibility** | `PASS` | Absolute | 748/748 frontend tests and 20/20 root tests pass; Performance tier fallback intact. |
| **Repository Protection** | `PASS` | Absolute | `main / 2620` and `p26e3877b1c / 6` remain 100% frozen; zero MCP writes issued. |

---

### 3. Release & Deployment Recommendations

Phase 2.3 is approved as **CONDITIONALLY_ACCEPTED**. Mass production of DOMOLUX assets should **not** begin until a tightly scoped Phase 2.3.2 remediation addresses:
1. Setting `textureBasePath` dynamically in the frontend to prefix `/neonplan3d_static/textures/`.
2. Providing a static texture alias route in standalone preview servers.
3. Conducting a targeted bundle optimization to recover at least 30–50 KiB of bundle headroom before large-scale asset rollout.
