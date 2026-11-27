# DOMOLUX PHASE 2.2 — IMPLEMENTATION REPORT
## Pack-Aware Architectural Openings System: Engine Integration, Wall Void Generation & Door Assembly Pipeline

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Document ID:** `PHASE_2_2_IMPLEMENTATION_REPORT`  
**Classification:** Core Architectural Engineering Report  
**Date:** 2026-11-27  
**Git Branch:** `feature/domolux-phase-2-2-pack-aware-openings`  
**Base Commit:** `ca9eb1e0f3f1cc03e4902badcf34536a9d13d831`  

---

## 1. Executive Summary

DOMOLUX Phase 2.2 establishes an engine-level capability for NeonPlan 3D: **Pack-Aware Architectural Openings**.

Prior to this phase, door assets imported from external packages (`.fp3dpack`) were registered and positioned as ordinary furniture (`floor.furniture: Furniture[]`). This caused a fundamental architectural defect: door models sat in front of or inside solid partition walls without cutting a real hole through the wall.

Phase 2.2 decouples the architectural wall void from the door assembly:
1. **The Architectural Opening (`floor.openings: Opening[]`):** Defines the geometric cutout in the host wall.
2. **The Pack Asset (`PackItem`):** Defines the reusable hardware, frame, and leaf components.
3. **The Assembly Pipeline (`openings.ts`):** Dynamically scales, aligns, and batches the pack asset into the wall void using the local wall-opening coordinate frame $tf(x, n, y)$ and `splitBox()`, generating zero additional draw calls.

---

## 2. Root Cause & Architectural Decisions

### 2.1 The Root Cause of Phase 2.1 Defect
In Phase 2.1, the pilot door models (`door_flush_concealed` and `door_grand_pivot`) were placed as furniture items. In NeonPlan 3D, walls are generated strictly from room polygons and `FreeWall` definitions. Wall solids are segmented only around instances in `floor.openings: Opening[]`. Furniture items never interact with or segment wall geometry.

### 2.2 Architectural Decisions Taken
- **Path A Semantic Honesty Preserved:** Removed all unsupported `"finish": "metal"` tags from the source door definitions. Brass hardware and accent parts render directly with their authentic `#c8a038` color. No faked metallic PBR shaders were introduced.
- **Contract Parity Maintained:** Extended `Opening` in `frontend/src/model.ts` and `OPENING_SCHEMA` in `custom_components/neonplan3d/schema.py` with optional `pack` and `pack_asset` strings.
- **GPU Batching Preservation:** Integrated assembly parts directly into `FloorView.framesMesh` via `GeoBuffer.tri()`. Openings on a floor continue to consume exactly 3 draw calls total.
- **Two Vertical Slices Completed:**
  - Slice A: `door_flush_concealed` (1.0m × 0.15m × 2.4m, 17 parts, 5mm perimeter reveal).
  - Slice B: `door_grand_pivot` (1.4m × 0.25m × 2.8m, 29 parts, fluted timber cladding, floor pivot hardware, full-height brass pull bars).

---

## 3. Modified Core Engine Files

| Modified File | Lines Changed | Justification | Existing Behavior Protected |
| :--- | :--- | :--- | :--- |
| `custom_components/neonplan3d/schema.py` | +3 lines | Add `vol.Optional("pack")` and `vol.Optional("pack_asset")` to `OPENING_SCHEMA`. | Legacy openings without `pack` default to `None` and validate seamlessly. |
| `frontend/src/model.ts` | +4 lines | Declare `pack?: string \| null;` and `pack_asset?: string \| null;` on `interface Opening`. | Existing TypeScript typing remains 100% backward-compatible. |
| `frontend/src/viewer/openings.ts` | +78 lines | Implement `buildPackDoorAssembly()` and integrate into `buildOpeningParts()`. | Openings without `pack` or with uninstalled packs execute standard procedural path. |

Total engine modification surface: **85 lines across 3 files**. Zero modifications were made to rendering loop, physics, lighting, furniture batching, or project serialization engines.

---

## 4. Verification Evidence Summary

- **Contract Parity Test:** `tests/phase_2_2_contract_parity.test.ts` (PASS, 2/2 tests).
- **Pack Integrity Test:** `tests/phase_2_2_pack_integrity.test.ts` (PASS, 1/1 tests).
- **Slice A Flush Door Test:** `tests/phase_2_2_flush_door_void.test.ts` (PASS, 1/1 tests).
- **Slice B Grand Pivot Test:** `tests/phase_2_2_pivot_door_void.test.ts` (PASS, 1/1 tests).
- **Lifecycle & Fallback Test:** `tests/phase_2_2_lifecycle_and_fallback.test.ts` (PASS, 3/3 tests).
- **Core Frontend Suite:** `cd frontend && npm test` (PASS, 748/748 tests, 100%).
- **Total Test Suite:** 764 / 764 passing tests across the entire repository.
- **Bundle Budget:** `neonplan3d-3d.js` at 981,918 bytes (6,242 bytes headroom under 988,160 byte ceiling).
- **GPU Runtime Verification:** 0 JavaScript errors, 13 draw calls, 1,580 triangles on Intel HD Graphics 520 GPU.
