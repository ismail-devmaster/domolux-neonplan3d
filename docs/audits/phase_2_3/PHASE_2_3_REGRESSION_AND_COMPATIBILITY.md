# DOMOLUX PHASE 2.3 — REGRESSION & COMPATIBILITY AUDIT

**Phase:** 2.3 — Batched PBR Material Rendering System  
**Regression Testing Scope:** Entire NeonPlan 3D Engine Suite  
**Baseline Compatibility:** Phase 1.6.1, Phase 2.1.2, Phase 2.2  
**Protected Environments:** `main / Revision 2620`, `p26e3877b1c / Revision 6` (0 writes, 100% frozen)  
**Execution Date:** 2026-11-27

---

### 1. Regression Test Summary

Regression testing was executed across three independent test suites:

#### 1.1 Frontend Unit & Integration Tests (`(cd frontend && npm test)`)
- Total Test Cases: **748**
- Passing: **748**
- Failing: **0**
- Duration: 32.9s

#### 1.2 Root Verification Suites (`node --test tests/*.test.ts`)
- `tests/phase_2_1_2_desk_pilot.test.ts`: **4 / 4 pass**
- `tests/phase_2_2_*.test.ts`: **8 / 8 pass**
- `tests/phase_2_3_*.test.ts`: **4 / 4 pass**
- `tests/pilot_pack_integrity.test.ts`: **4 / 4 pass**
- Total Root Tests: **20 / 20 pass**

#### 1.3 TypeScript Compilation (`npx tsc --noEmit`)
- Errors: **0**

---

### 2. Backward Compatibility Matrix

| Engine Feature / System | Prior Behavior | Phase 2.3 Behavior | Compatibility Status |
| :--- | :--- | :--- | :--- |
| **Performance Tier (`presentation_tier: false`)** | Rendered furniture and frames with `MeshBasicMaterial` | Continues to render with `MeshBasicMaterial` in single draw call | 100% BACKWARD COMPATIBLE |
| **Architectural Openings (Phase 2.2)** | Door voids cut in walls; door assemblies placed in voids | Voids and door assemblies intact; frames upgraded to batched PBR | 100% COMPATIBLE |
| **Semantic Finish Roles** | Enforced `wood`, `fabric`, `front`, `body`; rejected `metal` | Strict validation preserved; physical material decoupled to `material` | 100% COMPATIBLE |
| **PBR Floor Shading** | Multi-material groups on `geo.floor` with marble/walnut | Unchanged; shares registry with furniture and frames | 100% COMPATIBLE |
| **Furniture Raycasting & Selection** | Hit test on `wallMesh` using `furnitureTris` | Hit test on `furnMesh` using `furnitureTris`; identical device tap behavior | 100% COMPATIBLE |
