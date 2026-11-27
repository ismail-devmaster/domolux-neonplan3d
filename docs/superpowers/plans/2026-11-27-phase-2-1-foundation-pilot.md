# DOMOLUX Phase 2.1: Foundation Pilot Pack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create, validate, render, benchmark, and package the first production DOMOLUX architectural asset collection (`domolux_foundation_pilot.fp3dpack`) containing 3 hero architectural assets (`fur_exec_partner_desk`, `door_grand_pivot`, `door_flush_concealed`) and 2 shared PBR materials (`brass_brushed`, `oak_smoked`), maintaining strict zero-draw-call batching and frozen core engine boundaries.

**Architecture:** Procedural CSG `.fp3dpack` format signed with Domolux Studio Ed25519 key, batched into NeonPlan's unified floor geometry buffers (`wallBuf`), integrated with the Presentation Tier PBR registry (`presentation-materials.ts`), and verified against physical Intel HD 520 GPU rendering.

**Tech Stack:** Three.js (WebGL 2.0 / PBR), Node.js (v22.23.2), TypeScript, Python 3 / Cairo (texture synthesis), Ed25519 Cryptography, Puppeteer (headed Chrome on `DISPLAY=:0`).

**Spec:** [docs/PHASE_2_ASSET_ECOSYSTEM_MASTER_SPECIFICATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/PHASE_2_ASSET_ECOSYSTEM_MASTER_SPECIFICATION.md) and [docs/specs/domolux-asset-taxonomy.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/specs/domolux-asset-taxonomy.json)

## Global Constraints
- **FROZEN CORE PRODUCT CODE:** No modifications to `viewer3d.ts`, `build.ts`, `texture-loader.ts`, `model.ts`, `schema.py`, or existing signing verification logic.
- **PROTECTED BASELINES (IMMUTABLE):** `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly read-only and immutable.
- **BATCHING & ZERO DRAW-CALL CONTRIBUTION:** Furniture assets must batch directly into floor `GeoBuffer` (`wallBuf`), contributing 0 additional draw calls.
- **PACK RESOURCE LIMITS:** Total pack size `< 1,000,000` bytes; individual asset parts $\le 60$; total asset triangles $\le 1,500$ (hero items $\le 2,500$).
- **TEXTURE MAP BUDGET:** Shared PBR textures strictly $1024 \times 1024$ RGBA8 with mipchains (5.33 MB VRAM per map).
- **REAL VISUAL EVIDENCE:** All visual acceptance evidence must come from genuine Chrome headed screenshots on `DISPLAY=:0` (no Cairo/SVG mockups for final Deliverable D).

## Review Focus
1. Non-uniform scaling of chamfered desk edge lofts and fluted reveals under `fix: "wdh"` constraints.
2. Door assembly pivot offset clearance when placed against standard 0.15m interior partitions and 0.25m exterior walls.
3. Presentation tier material resolution fallback when `oak_smoked` or `brass_brushed` are viewed in Performance Tier (must fallback to semantic roles `wood` and `metal`).
4. Ed25519 signature canonical byte serialization determinism between Node.js `node:crypto` and Python `packs.canonical`.
5. Draw call invariance verification when placing 1, 5, and 10 instances of the pilot assets in the viewer scene.

---

### Task 1: Shared PBR Materials Preparation & Texture Generation (Stage B)
**Files:**
- Create: `tools/generate_pilot_pbr_textures.py`
- Create: `frontend/src/textures/oak_smoked_diffuse.png`
- Create: `frontend/src/textures/oak_smoked_roughness.png`
- Create: `frontend/src/textures/oak_smoked_normal.png`
- Create: `frontend/src/textures/brass_brushed_diffuse.png`
- Create: `frontend/src/textures/brass_brushed_roughness.png`
- Create: `frontend/src/textures/brass_brushed_normal.png`
- Modify: `frontend/src/viewer/presentation-materials.ts:80-115`
- Test: `frontend/src/viewer/presentation-materials.test.ts`

**Interfaces:**
- Consumes: `loadPbrTexture` from `texture-loader.ts`
- Produces: `PresentationMaterialRegistry.getMaterial("oak_smoked")` and `PresentationMaterialRegistry.getMaterial("brass_brushed")` returning valid Three.js `MeshStandardMaterial` instances.

- [ ] **Step 1: Write the failing unit test for `oak_smoked` and `brass_brushed`** in `frontend/src/viewer/presentation-materials.test.ts`
- [ ] **Step 2: Run test to verify it fails** (`node --test src/viewer/presentation-materials.test.ts`)
- [ ] **Step 3: Implement `tools/generate_pilot_pbr_textures.py`** to synthesize photorealistic 1024x1024 PBR texture maps for `oak_smoked` and `brass_brushed`
- [ ] **Step 4: Register materials in `frontend/src/viewer/presentation-materials.ts`**
- [ ] **Step 5: Run tests and verify passing** (`node --test src/viewer/presentation-materials.test.ts`)
- [ ] **Step 6: Build frontend and verify bundle limits** (`npm run build` in `frontend/`)

---

### Task 2: Implement & Validate Asset 01 — Executive Partner Desk (`fur_exec_partner_desk`) (Gate 1)
**Files:**
- Create: `domolux/source/pilot/fur_exec_partner_desk.json`
- Create: `domolux/specs/pilot/fur_exec_partner_desk.md`
- Test: `tests/pilot_asset_desk.test.ts`
- Artifacts: Captures of `fur_exec_partner_desk` in Performance & Presentation Tiers

**Interfaces:**
- Consumes: `PackItem` schema and palette roles (`wood`, `metal`, `dark`, `front`)
- Produces: Validated, bounded CSG geometry for 2.0m x 0.9m x 0.76m desk with dual pedestals, leather blotter, brass shadow reveal, $\le 35$ parts, $\le 1,000$ triangles.

- [ ] **Step 1: Write failing geometry validation test** for `fur_exec_partner_desk` in `tests/pilot_asset_desk.test.ts`
- [ ] **Step 2: Author asset source JSON** `domolux/source/pilot/fur_exec_partner_desk.json`
- [ ] **Step 3: Run validation test to verify geometry meets specification**
- [ ] **Step 4: Generate technical specification** `domolux/specs/pilot/fur_exec_partner_desk.md`
- [ ] **Step 5: Render and capture headed Chrome screenshots on `DISPLAY=:0`** in Performance Tier and Presentation Tier
- [ ] **Step 6: Gate 1 Acceptance Sign-Off**

---

### Task 3: Implement & Validate Asset 02 — Grand Monumental Pivot Door (`door_grand_pivot`) (Gate 2)
**Files:**
- Create: `domolux/source/pilot/door_grand_pivot.json`
- Create: `domolux/specs/pilot/door_grand_pivot.md`
- Test: `tests/pilot_asset_pivot_door.test.ts`
- Artifacts: Captures of `door_grand_pivot` in Performance & Presentation Tiers

**Interfaces:**
- Consumes: `PackItem` schema, group `door`, mount `floor`, size `[1.4, 0.25, 2.8]`
- Produces: Monumental pivot door with fluted smoked oak slab, bronze pivot hardware, brushed brass vertical pull bar, $\le 45$ parts, $\le 1,400$ triangles.

- [ ] **Step 1: Write failing geometry validation test** for `door_grand_pivot`
- [ ] **Step 2: Author asset source JSON** `domolux/source/pilot/door_grand_pivot.json`
- [ ] **Step 3: Run validation test to verify geometry conforms to architectural spec**
- [ ] **Step 4: Generate technical specification** `domolux/specs/pilot/door_grand_pivot.md`
- [ ] **Step 5: Render and capture headed Chrome screenshots on `DISPLAY=:0`** in Performance Tier and Presentation Tier
- [ ] **Step 6: Gate 2 Acceptance Sign-Off**

---

### Task 4: Implement & Validate Asset 03 — Flush Concealed Minimalist Interior Door (`door_flush_concealed`) (Gate 3)
**Files:**
- Create: `domolux/source/pilot/door_flush_concealed.json`
- Create: `domolux/specs/pilot/door_flush_concealed.md`
- Test: `tests/pilot_asset_flush_door.test.ts`
- Artifacts: Captures of `door_flush_concealed` in Performance & Presentation Tiers

**Interfaces:**
- Consumes: `PackItem` schema, group `door`, mount `floor`, size `[1.0, 0.15, 2.4]`
- Produces: Flush door coplanar with wall, 5mm shadow gap reveal, brushed brass recessed edge latch, $\le 25$ parts, $\le 600$ triangles.

- [ ] **Step 1: Write failing geometry validation test** for `door_flush_concealed`
- [ ] **Step 2: Author asset source JSON** `domolux/source/pilot/door_flush_concealed.json`
- [ ] **Step 3: Run validation test to verify geometry conforms to architectural spec**
- [ ] **Step 4: Generate technical specification** `domolux/specs/pilot/door_flush_concealed.md`
- [ ] **Step 5: Render and capture headed Chrome screenshots on `DISPLAY=:0`** in Performance Tier and Presentation Tier
- [ ] **Step 6: Gate 3 Acceptance Sign-Off**

---

### Task 5: Pilot Pack Assembly, Cryptographic Signing & Integrity Verification (Gate 4)
**Files:**
- Create: `tools/assemble_pilot_pack.mjs`
- Create: `domolux/dist/domolux_foundation_pilot.fp3dpack`
- Test: `tests/pilot_pack_integrity.test.ts`

**Interfaces:**
- Consumes: The 3 authored asset sources and Domolux Studio key `d08c59237e4f`
- Produces: Signed, self-contained `domolux_foundation_pilot.fp3dpack` with valid Ed25519 signature, size $< 1,000,000$ bytes.

- [ ] **Step 1: Write failing pack integrity test** asserting valid payload, 3 items, Ed25519 signature verification against `d08c59237e4f`, and tamper rejection
- [ ] **Step 2: Implement `tools/assemble_pilot_pack.mjs`** to bundle the 3 assets with multilingual metadata and generate the signed `.fp3dpack`
- [ ] **Step 3: Run integrity tests to verify signature validity and tamper rejection**
- [ ] **Step 4: Verify pack size is within limits** ($< 1,000,000$ bytes)

---

### Task 6: Real-World Viewer Testing & Hardware Performance Benchmark (Gate 5)
**Files:**
- Create: `tools/benchmark_pilot_pack.mjs`
- Create: `docs/data/pilot_pack_benchmark_results.json`
- Test: Physical Intel HD 520 GPU benchmark in headed Chrome on `DISPLAY=:0`

**Interfaces:**
- Consumes: `domolux_foundation_pilot.fp3dpack`, local viewer server
- Produces: Verified metrics for draw calls (0 delta assertion), triangle counts, VRAM usage, and frame rate across Single Asset, Multi-Asset Room, and High-Density Reuse scenarios.

- [ ] **Step 1: Implement automated Puppeteer benchmark script** `tools/benchmark_pilot_pack.mjs`
- [ ] **Step 2: Execute benchmark on physical Intel HD 520 GPU** across both Performance Tier and Presentation Tier
- [ ] **Step 3: Assert draw-call invariance** (0 additional draw calls for batched furniture)
- [ ] **Step 4: Assert 60 FPS in Performance Tier and $\ge 40$ FPS in Presentation Tier**
- [ ] **Step 5: Record JSON metrics into `docs/data/pilot_pack_benchmark_results.json`**

---

### Task 7: Comprehensive Documentation & Final Deliverables Authoring
**Files:**
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_IMPLEMENTATION.md` (Deliverable C)
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_VISUAL_ACCEPTANCE.md` (Deliverable D)
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_PERFORMANCE.md` (Deliverable E)
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_PACK_INTEGRITY.md` (Deliverable F)
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_TEST_AND_SAFETY.md` (Deliverable G)
- Create: `docs/PHASE_2_1_FOUNDATION_PILOT_REPRODUCTION.md` (Deliverable H)

- [ ] **Step 1: Write Implementation Report** (`docs/PHASE_2_1_FOUNDATION_PILOT_IMPLEMENTATION.md`)
- [ ] **Step 2: Write Visual Acceptance Report with embedded real Chrome screenshots** (`docs/PHASE_2_1_FOUNDATION_PILOT_VISUAL_ACCEPTANCE.md`)
- [ ] **Step 3: Write Performance & Budget Qualification Report** (`docs/PHASE_2_1_FOUNDATION_PILOT_PERFORMANCE.md`)
- [ ] **Step 4: Write Pack Integrity & Cryptographic Security Report** (`docs/PHASE_2_1_FOUNDATION_PILOT_PACK_INTEGRITY.md`)
- [ ] **Step 5: Write Test & Safety Report** (`docs/PHASE_2_1_FOUNDATION_PILOT_TEST_AND_SAFETY.md`)
- [ ] **Step 6: Write Reproduction & Verification Runbook** (`docs/PHASE_2_1_FOUNDATION_PILOT_REPRODUCTION.md`)
- [ ] **Step 7: Run full regression test suite** (`npm test` in `frontend/`) and run `tools/domolux_guard.py`
- [ ] **Step 8: Produce final Arabic executive summary** with English technical terms and file links
