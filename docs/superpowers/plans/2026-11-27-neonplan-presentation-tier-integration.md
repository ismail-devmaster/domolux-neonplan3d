# NEONPLAN 3D — PHASE 1 IMPLEMENTATION PLAN
## Architecture Integration & Presentation Rendering Tier

**Date:** 2026-11-27  
**Spec Reference:** `docs/superpowers/specs/neonplan-presentation-tier-integration.md`  
**Working Mode:** Test-Driven Development (TDD) & Autonomous Verification

---

### Task 1: Data Model & Schema Extension
- **Files Modified:**
  - `custom_components/neonplan3d/schema.py`
  - `frontend/src/model.ts`
  - `frontend/src/viewer/build.ts`
- **Actions:**
  - Add `presentation_tier` to `SETTINGS_SCHEMA` in `schema.py`.
  - Add `presentation_tier?: boolean | null` to `BuildingSettings` in `model.ts`.
  - Add `"marble_calacatta"` and `"walnut_american"` to `FLOOR_MATERIALS` in `model.ts`.
  - Update `FLOOR_LOOK` in `build.ts` with natural warm tones for fallback rendering.
  - Add `material: string` to `roomTris` in `build.ts`.
- **Verification:**
  - Run `python3 -m unittest` or python schema validation script.
  - Run `cd frontend && npm run typecheck`.

---

### Task 2: PBR Texture Asset Creation & Pipeline
- **Files Created/Modified:**
  - `frontend/src/textures/calacatta_diffuse.png`
  - `frontend/src/textures/calacatta_roughness.png`
  - `frontend/src/textures/calacatta_normal.png`
  - `frontend/src/textures/walnut_diffuse.png`
  - `frontend/src/textures/walnut_roughness.png`
  - `frontend/src/textures/walnut_normal.png`
  - `frontend/src/viewer/texture-loader.ts`
  - `frontend/build.mjs` (ensure textures are copied to output)
- **Actions:**
  - Generate high-fidelity PBR procedural texture sets (veined Calacatta Italian marble & rich American dark walnut).
  - Implement `texture-loader.ts` with canvas-based procedural generation and texture loading fallback for reliable offline operation.
  - Configure proper color spaces (`SRGBColorSpace` for diffuse, linear for normal/roughness) and repeat wrapping.
- **Verification:**
  - Verify texture files exist and have valid dimensions and color spaces.
  - Test `texture-loader.ts` unit tests.

---

### Task 3: Presentation Material Resolver
- **Files Created:**
  - `frontend/src/viewer/presentation-materials.ts`
- **Actions:**
  - Define `PresentationMaterialRegistry` returning `MeshStandardMaterial` / `MeshPhysicalMaterial`.
  - Implement material definitions for `marble_calacatta`, `walnut_american`, and `default_presentation`.
  - Configure roughness, metalness, clearcoat, normal scale, and map repeating.
  - Implement full disposal methods to avoid memory leaks.
- **Verification:**
  - Unit tests for material construction and property checks.

---

### Task 4: Viewer Integration & Tier-Aware Renderer
- **Files Modified:**
  - `frontend/src/viewer/viewer3d.ts`
- **Actions:**
  - Add `presentationTier?: boolean` to `ViewerOptions`.
  - In `makeRenderer()`: configure `ACESFilmicToneMapping` and `toneMappingExposure = 1.15` when enabled.
  - Add presentation lighting rig (`DirectionalLight` and `HemisphereLight`) toggled by tier.
  - In floor mesh construction: assign geometry groups (`geo.floor.addGroup`) mapped to PBR materials when in Presentation Tier.
  - Expose `setPresentationTier(enabled: boolean)` method on `Viewer3D`.
  - Add cleanup logic in `dispose()`.
- **Verification:**
  - Run `npm run typecheck`.

---

### Task 5: Comprehensive Automated Test Suite
- **Files Created:**
  - `frontend/src/viewer/presentation-tier.test.ts`
  - `frontend/src/model-presentation.test.ts`
- **Actions:**
  - Test schema and model parsing for both tiers.
  - Test geometry group assignment and draw call preservation.
  - Test dynamic switching between Performance and Presentation tiers.
  - Run full test suite: `npm test`.
- **Verification:**
  - Confirm all 740+ existing tests pass, plus new tests pass cleanly.

---

### Task 6: Production Bundle Compilation
- **Files Modified:**
  - `frontend/build.mjs`
- **Actions:**
  - Update `build.mjs` to copy textures to `custom_components/neonplan3d/frontend/textures/`.
  - Verify size budgets for `neonplan3d-3d.js` and adjust with justification if needed.
  - Run `npm run build`.
- **Verification:**
  - Check exit code 0 and all bundle budgets OK.

---

### Task 7: Real Browser Verification & Benchmarking
- **Files Created:**
  - `tools/poc/browser_presentation_test.mjs`
- **Actions:**
  - Launch headless browser running real built bundle.
  - Test DOMOLUX headquarters scene in both Performance Tier and Presentation Tier.
  - Capture side-by-side screenshots (full scene, marble detail, walnut detail).
  - Measure frame times, median, 95th percentile, FPS, and draw calls.
- **Verification:**
  - Inspect visual artifacts and benchmark metrics.

---

### Task 8: Deliver Final Reports & Acceptance Documentation
- **Files Created:**
  - `docs/PHASE_1_PRESENTATION_TIER_INTEGRATION.md`
  - `docs/PHASE_1_VISUAL_VERIFICATION.md`
  - `docs/PHASE_1_PERFORMANCE_BENCHMARK.md`
  - `docs/PHASE_1_SAFETY_AND_REGRESSION_AUDIT.md`
- **Verification:**
  - Deliver comprehensive final response in Arabic per user specification.
