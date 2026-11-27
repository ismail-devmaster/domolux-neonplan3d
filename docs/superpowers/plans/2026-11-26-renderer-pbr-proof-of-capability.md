# NeonPlan 3D — Verified Proof of Capability (Renderer, PBR Materials, Architectural Detail, Human Assets & Real-Time Visual Fidelity) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a verified, independently testable, backward-compatible Proof of Capability (PoC) for the next generation of DOMOLUX visualization in NeonPlan 3D, covering high-detail architectural geometry, physically based materials (PBR), human scale assets, advanced lighting/shadows/tone mapping, and micro-architectural detailing.

**Architecture:** Build an isolated, modular enhancement suite (`frontend/src/poc/` and `tools/poc/`) that extends Three.js rendering pipelines with ACESFilmic tone mapping, PCF soft shadows, Cook-Torrance/GGX PBR materials, micro-architectural detailing (flush negative reveal baseboards, ceiling coves), parametric human scale figures, and an automated multi-mode benchmarking harness (Mode 1: Baseline, Mode 2: Improved Core, Mode 3: Advanced Visuals) without altering production baselines.

**Tech Stack:** Three.js v0.186, TypeScript, Node.js 22, Python 3 (libcairo, libgdk_pixbuf), WebGL/PBR Shaders, GLTF/GLB Asset Pipeline.

**Spec:** MASTER ENGINEERING DIRECTIVE: NEONPLAN 3D — VERIFIED PROOF OF CAPABILITY

## Global Constraints

- Protected Project A: `main / Revision 2620` is STRICTLY IMMUTABLE. Never modify, overwrite, or delete.
- Protected Project B: `p26e3877b1c / Revision 6` is STRICTLY IMMUTABLE. Never modify, overwrite, or delete.
- Production Home Assistant instance: Never write experimental test schemas or unverified mutations directly to production.
- Backward Compatibility: Zero regressions on existing plan formats, existing schemas, and existing 731 passing unit tests.
- Performance Transparency: All advanced rendering features must be opt-in / feature-flagged with measured impact (draw calls, triangles, render time).
- Evidence Before Assertions: Every capability claim must be proven with executable code, reproducible test runs, and generated visual artifacts.

## Review Focus

1. Existing 731 frontend unit tests must remain 100% passing without breaking any existing functionality.
2. WebGLRenderer fallback behavior when hardware lacks high-end WebGL2/PBR features (graceful degradation to standard palette).
3. Memory and draw-call scaling when detailed geometry (casing, bevels, hardware, cove) is enabled.
4. Correct color space conversion and tone mapping curve (sRGB to linear, ACESFilmic compression without washed-out highlights).
5. Accurate dimensioning and architectural realism adhering to the DOMOLUX reference Villa (2.8m - 3.2m ceiling, 1200mm door pull, 12mm shadow reveal, 3000K warm interior illumination).

---

### Task 1: Forensic Codebase & Renderer Architecture Audit

**Files:**
- Read: `frontend/src/viewer/viewer3d.ts`
- Read: `frontend/src/viewer/lighting.ts`
- Read: `frontend/src/viewer/openings.ts`
- Read: `frontend/src/viewer/furniture.ts`
- Read: `frontend/src/finishes.ts`
- Read: `frontend/src/looks.ts`
- Create: `docs/PROOF_OF_CAPABILITY_AUDIT.md`

**Interfaces:**
- Produces: Architectural findings, exact line-by-line documentation of current limitations, and technical capability baseline.

- [ ] **Step 1: Document exact rendering pipeline in `docs/PROOF_OF_CAPABILITY_AUDIT.md`**
- [ ] **Step 2: Document material creation and shader limitations**
- [ ] **Step 3: Document lighting and shadow computation methods**
- [ ] **Step 4: Document opening, furniture, and asset pipelines**
- [ ] **Step 5: Verify all existing tests pass (`npm test`)**

---

### Task 2: Reproducible Baseline Test Scene & Benchmark Rig

**Files:**
- Create: `tools/poc/test_scene_definition.mjs`
- Create: `tools/poc/baseline_renderer.mjs`
- Output: `tools/poc/output/baseline_scene.png`

**Interfaces:**
- Produces: Isolated test scene containing standard room, entrance door opening, marble floor slab, walnut wall feature, glass partition, and ambient light.
- Measures: Baseline draw calls, triangle count, memory footprint, render timing.

- [ ] **Step 1: Write test scene definition with exact architectural dimensions matching DOMOLUX standards**
- [ ] **Step 2: Implement baseline renderer replicating current NeonPlan 3D pipeline (`MeshBasicMaterial`, NoToneMapping, flat ambient)**
- [ ] **Step 3: Run baseline benchmark and capture baseline output image**
- [ ] **Step 4: Record baseline metrics (triangles, draw calls, frame time)**

---

### Task 3: PBR Materials & High-Detail Architectural Geometry (Capability A & B)

**Files:**
- Create: `frontend/src/poc/pbr-materials.ts`
- Create: `frontend/src/poc/architectural-entrance.ts`
- Create: `frontend/src/poc/pbr-materials.test.ts`
- Test: `frontend/src/poc/pbr-materials.test.ts`

**Interfaces:**
- Consumes: Three.js math and geometry primitives.
- Produces: `PbrMaterialLab` (Calacatta marble, American dark walnut, architectural glass, brushed brass, architectural plaster) and `ArchitecturalEntrance` (beveled casing, reveals, pull handles, pivot hardware, threshold).

- [ ] **Step 1: Write unit tests in `frontend/src/poc/pbr-materials.test.ts` for PBR material properties and entrance geometry generator**
- [ ] **Step 2: Implement `frontend/src/poc/pbr-materials.ts` with physically accurate roughness, metalness, clearcoat, and transmission**
- [ ] **Step 3: Implement `frontend/src/poc/architectural-entrance.ts` with 15mm reveal casing, dual stiles/rails, 1200mm pull handle, pivot hardware**
- [ ] **Step 4: Run unit test suite to verify all assertions pass**

---

### Task 4: Static Human Figure Pipeline & Integration (Capability C)

**Files:**
- Create: `frontend/src/poc/human-asset.ts`
- Create: `frontend/src/poc/human-asset.test.ts`
- Test: `frontend/src/poc/human-asset.test.ts`

**Interfaces:**
- Produces: `createHumanScaleFigure(options)` generating an architecturally accurate, natural standing 3D scale figure (1.78m height, realistic proportion, PBR clothing and skin tones, contact shadow casting).

- [ ] **Step 1: Write unit test verifying human figure dimensions, geometry validity, bounding box, and shadow flags**
- [ ] **Step 2: Implement `frontend/src/poc/human-asset.ts` with natural posture, head/torso/limbs articulated geometry, and clothing materials**
- [ ] **Step 3: Run unit test to confirm human figure generation passes**

---

### Task 5: Advanced Lighting, Tone Mapping, Soft Shadows & Micro-Architectural Details (Capability D & E)

**Files:**
- Create: `frontend/src/poc/lighting-harness.ts`
- Create: `frontend/src/poc/micro-details.ts`
- Create: `frontend/src/poc/lighting-details.test.ts`
- Test: `frontend/src/poc/lighting-details.test.ts`

**Interfaces:**
- Produces: `LightingHarness` (ACESFilmic tone mapping, PCFSoftShadowMap, directional daylight, 3000K warm interior accent, indirect cove emissive) and `MicroDetails` (12mm flush negative baseboard reveal, recessed LED ceiling cove, brass floor transition divider).

- [ ] **Step 1: Write unit test verifying lighting configuration and micro-detail geometry attributes**
- [ ] **Step 2: Implement `frontend/src/poc/lighting-harness.ts` and `frontend/src/poc/micro-details.ts`**
- [ ] **Step 3: Run unit test to verify lighting harness and micro-details**

---

### Task 6: Comprehensive Benchmark Suite & Regression Verification (Mode 1 vs Mode 2 vs Mode 3)

**Files:**
- Create: `tools/poc/benchmark_suite.mjs`
- Create: `tools/poc/run_comparison_suite.py`
- Output: Rendered images in `docs/images/` and artifacts directory.

**Interfaces:**
- Executes: Automated side-by-side execution of Mode 1 (Baseline), Mode 2 (Core Improvements), and Mode 3 (Advanced Visuals).
- Compares: Triangles, draw calls, frame time, texture memory, visual fidelity.

- [ ] **Step 1: Implement benchmark suite measuring all 3 modes under identical camera conditions**
- [ ] **Step 2: Generate visual comparison suite (baseline vs improved entrance, material lab, lighting, human figure, micro-details)**
- [ ] **Step 3: Copy rendered images to `docs/images/` and brain artifact directory**
- [ ] **Step 4: Run full frontend test suite (`cd frontend && npm test`) to confirm zero regressions across all 731+ tests**

---

### Task 7: Definitive Technical Reports, Capability Matrix & Visual Documentation

**Files:**
- Create: `docs/PROOF_OF_CAPABILITY_REPORT.md` (Engineering Investigation Report)
- Create: `docs/PROOF_OF_CAPABILITY_VISUAL_REPORT.md` (Visual Comparison Report)
- Create: `docs/PROOF_OF_CAPABILITY_REPRODUCTION.md` (Reproduction Instructions)
- Create: `docs/PROOF_OF_CAPABILITY_SAFETY_AUDIT.md` (Change and Safety Audit)

**Interfaces:**
- Produces: Complete, exhaustive documentation fulfilling all sections of the Master Engineering Directive.

- [ ] **Step 1: Compile Technical Capability Matrix with all 5 core capabilities across existing support, verification, changes, performance, and status**
- [ ] **Step 2: Author `docs/PROOF_OF_CAPABILITY_REPORT.md`**
- [ ] **Step 3: Author `docs/PROOF_OF_CAPABILITY_VISUAL_REPORT.md` with side-by-side figures and analysis**
- [ ] **Step 4: Author `docs/PROOF_OF_CAPABILITY_REPRODUCTION.md` with exact reproduction commands**
- [ ] **Step 5: Author `docs/PROOF_OF_CAPABILITY_SAFETY_AUDIT.md` confirming zero modification to protected baselines**
- [ ] **Step 6: Deliver final structured executive summary**
