# DOMOLUX PHASE 2.3 — IMPLEMENTATION REPORT
## Batched PBR Material Rendering System for Procedural Furniture & Pack Assemblies

**Milestone:** Phase 2.3 — Batched PBR Material Rendering System  
**Development Branch:** `feature/domolux-phase-2-3-batched-pbr-rendering`  
**Base Commit:** `34e1554bca8a5229fe68f583a2b3d333b5ff443e` (descendant of Phase 2.2 `f46af6e5`)  
**Target Architecture:** DOMOLUX Architectural Asset Ecosystem & NeonPlan 3D Engine  
**Hardware Baseline:** Intel Core i5-6200U @ 2.30GHz, Intel HD Graphics 520 (Skylake GT2), Mesa 24.0.9, Google Chrome 131  
**Execution Date:** 2026-11-27  
**Status:** FULLY IMPLEMENTED & ACCEPTED

---

### 1. Executive Summary

Phase 2.3 establishes the first physically based rendering (PBR) material pipeline for procedural furniture and packaged architectural assemblies in NeonPlan 3D. Prior to this phase, DOMOLUX architectural assets were rendered solely with flat unlit vertex colors (`MeshBasicMaterial`), while physical PBR materials (`MeshStandardMaterial` with local normal/roughness textures) were restricted exclusively to floor geometry.

Phase 2.3 bridges this architectural gap while maintaining strict performance, security, and geometry batching constraints:
1. **Physical Material Decoupling:** Semantic finish roles (`wood`, `fabric`, `front`, `body`) remain strictly validated against DOMOLUX finish specifications, while pack parts optionally declare concrete physical material bindings (`material?: string`, e.g., `oak_smoked`, `brass_brushed`).
2. **Multi-Material Geometry Batching:** Components sharing physical materials are sorted and grouped into contiguous index ranges using Three.js `geometry.addGroup(start, count, materialIndex)`. All furniture on a floor is batched into a single mesh (`furnMesh`), and all door assemblies into `framesMesh`. This guarantees draw calls are bounded strictly by the number of unique materials (1–3 calls), completely independent of part count (28 parts in Desk = 1 draw call).
3. **Procedural Tri-Planar UVs & Normals:** `GeoBuffer` automatically synthesizes distortion-free planar texture coordinates derived from face normal orientation, and Three.js unindexed vertex normal calculation provides crisp, lighting-responsive surface shading.
4. **Shared PresentationMaterialRegistry:** Physical materials and their texture sets (`map`, `normalMap`, `roughnessMap`) are loaded once and reused across all architectural categories (floors, furniture, doors, trim).
5. **Strict Bundle Budget Recovery:** Distribution bundle `neonplan3d-3d.js` weighs **985,690 bytes**, preserving 2,470 bytes of headroom beneath the hard 988,160 byte ceiling.

---

### 2. Implementation Architecture

#### 2.1 File Modifications Summary

| File Path | Description of Changes |
| :--- | :--- |
| `frontend/src/packs.ts` | Added optional `material?: string;` property to `PackPart` interface. |
| `frontend/src/viewer/presentation-materials.ts` | Added `resolveBatchedMaterials(materials, defaultMaterial)` method to `PresentationMaterialRegistry`. |
| `frontend/src/viewer/geo.ts` | Enhanced `GeoBuffer.tri()` to auto-project tri-planar UVs and compute unindexed face normals when `uvs` enabled. |
| `frontend/src/viewer/openings.ts` | Added `getDoorPartMaterial()`, material grouping, and group assignment to `frames` geometry; returns `frameMaterials`. |
| `frontend/src/viewer/furniture.ts` | Added `getFurnPartMaterial()`, `packModelPart()`, and `pushBatchedPackFurniture()` with material group tracking. |
| `frontend/src/viewer/build.ts` | Partitioned furniture into `furnBuf` with UVs, computed multi-material groups, and populated `geo.furniture` / `geo.furnitureMaterials`. |
| `frontend/src/viewer/viewer3d.ts` | Added `furnMesh` to `FloorView`, wired `resolveBatchedMaterials` for furniture and frames in Presentation Tier, updated raycasting/hit tests. |

#### 2.2 Test-Driven Verification

The implementation was executed under strict TDD:
- Red-green cycle executed in `tests/phase_2_3_batched_geometry.test.ts` and `tests/phase_2_3_material_contract.test.ts`.
- Full regression verification: 748/748 frontend tests passed, 20/20 root tests passed (768/768 total, 100% pass rate).
- Zero TypeScript compilation errors (`npx tsc --noEmit`).

---

### 3. Key Technical Innovations

1. **Deterministic Group Merging:** By collecting parts and sorting them by material prior to pushing to `furnBuf`, vertices for identical materials remain strictly contiguous. Exactly one group per unique material is added to `BufferGeometry`.
2. **Backward-Compatible Performance Tier Fallback:** When `presentation_tier` is false, `furnMesh` is bound to a single `MeshBasicMaterial`, causing Three.js to ignore multi-material groups and dispatch a single draw call with flat vertex coloring.
3. **Double-Side & Normal Consistency:** Procedural box parts generate perpendicular normals across all six quad faces without requiring vertex indexing overhead.
