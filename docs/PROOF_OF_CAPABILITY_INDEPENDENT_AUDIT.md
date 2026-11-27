# INDEPENDENT ENGINEERING ACCEPTANCE AUDIT
## NEONPLAN 3D — VERIFIED PROOF OF CAPABILITY
### Phase 0.5: Integration, Visual Authenticity & Performance Verification

**Document ID:** `AUDIT-NP3D-POC-2026-11-27`  
**Classification:** Independent Principal Engineering Acceptance Audit  
**Auditor:** Principal Architectural Visualization & Platform Engineering Auditor  
**Audit Scope:** Codebase under `frontend/src/poc/`, `tools/poc/`, `frontend/src/viewer/`, and runtime assets  
**Date:** 2026-11-27  

---

## 1. Executive Summary & Audit Mandate

This independent acceptance audit was convened to critically assess whether the Proof-of-Capability (PoC) completed in Phase 0 genuinely proves capabilities of the **NeonPlan 3D application itself**, or whether it merely demonstrates isolated Three.js functionality in an external harness.

### Key Audit Findings:
1. **Application Integration: 0% (STANDALONE PoC ONLY)**  
   Not a single file in `frontend/src/poc/` is imported, referenced, or executed by the production NeonPlan 3D viewer (`frontend/src/viewer/viewer3d.ts`), editor (`frontend/src/components/editor.ts`), or Home Assistant integration (`custom_components/neonplan3d/`). The production bundle `neonplan3d-3d.js` does not contain any PoC code.
2. **Material Authenticity: Scalar Parameters Only (No Textures)**  
   All 5 evaluated materials in `pbr-materials.ts` are pure scalar parameter configurations. The Calacatta Italian marble has **no stone veining or texture maps**. The American dark walnut has **no wood grain or normal maps**. The architectural glass has no HDRI environment reflections.
3. **Human Asset: Low-Poly Primitive Scale Proxy**  
   The human asset in `human-asset.ts` is an untextured, unrigged, procedural assembly of Three.js boxes and cylinders totaling exactly **404 triangles**. It is a geometric scale proxy, not a photorealistic or scanned 3D character model.
4. **Benchmark Methodology Correction**  
   The previously reported `Time (ms)` (0.95 ms, 14.53 ms, 10.13 ms) was **CPU scene preparation time (in-memory object allocation)**, not GPU frame render time. Furthermore, Mode 3 previously appeared faster than Mode 2 purely because Mode 2 ran first on cold V8 JIT, while Mode 3 ran second on hot JIT. With warmed JIT, Mode 3 is genuinely 2.3x slower in scene preparation (1.86 ms vs 0.80 ms).
5. **Target ARM Hardware: Unverified**  
   No physical ARM tablet was available in the local execution container. Tablet performance remains **UNVERIFIED**.
6. **Project & Repository Integrity: 100% Preserved**  
   Protected baselines `main / Rev 2620` and `p26e3877b1c / Rev 6` remained 100% immutable and unmodified. The full frontend test suite passes with **740 passing tests, 0 failures**.

---

## 2. Actual Viewer Integration Call Graph & Trace

### 2.1 Import & Bundle Dependency Trace
A comprehensive symbol and import trace across the entire codebase revealed the following dependency graph:

```
[Home Assistant Frontend / Lovelace Dashboard]
       |
       v
[custom_components/neonplan3d/frontend/neonplan3d.js] (Lovelace Card)
       |
       v
[custom_components/neonplan3d/frontend/neonplan3d-3d.js] (3D Viewer Bundle)
       |
       +--> Entry: frontend/src/viewer/viewer3d.ts
       |       |
       |       +--> makeRenderer() [WebGLRenderer: NoToneMapping, shadowMap=false]
       |       +--> makeMaterials() [MeshBasicMaterial ONLY]
       |       +--> buildOpeningParts() [openings.ts: splitBox, flat box leaves]
       |       +--> buildFloorGeometry() [build.ts: GeoBuffer batching]
       |       +--> lighting.ts [CPU raycast shadowed(), additive glowMesh]
       |       +--> sun-shadow.ts [2D ground polygon projection]
       |
       X-- DISCONNECTED (NO IMPORT) --X
                                       |
                       [frontend/src/poc/]
                               |
                               +--> pbr-materials.ts (Standalone)
                               +--> architectural-entrance.ts (Standalone)
                               +--> human-asset.ts (Standalone)
                               +--> lighting-harness.ts (Standalone)
                               +--> micro-details.ts (Standalone)
                                       |
                                       v
                               [tools/poc/ & Unit Tests ONLY]
```

### 2.2 Integration Audit of PoC Modules:

| Module Under Audit | Imported by Production Viewer? | Schema / Serialization Support? | Bundled in `neonplan3d-3d.js`? | Actual Integration Classification |
| :--- | :--- | :--- | :--- | :--- |
| `frontend/src/poc/pbr-materials.ts` | **NO** (`viewer3d.ts` uses `MeshBasicMaterial`) | **NO** (`schema.py` only permits 4 hex colors) | **NO** | **STANDALONE PoC ONLY** |
| `frontend/src/poc/lighting-harness.ts` | **NO** (`viewer3d.ts:2709` never invokes it) | **NO** (No tone mapping or shadow settings in card config) | **NO** | **STANDALONE PoC ONLY** |
| `frontend/src/poc/architectural-entrance.ts` | **NO** (`openings.ts` uses legacy `splitBox()`) | **NO** (`OPENING_SCHEMA` lacks hardware/reveal fields) | **NO** | **STANDALONE PoC ONLY** |
| `frontend/src/poc/human-asset.ts` | **NO** (`furniture.ts` uses procedural batching) | **NO** (No character entity or pack entry) | **NO** | **STANDALONE PoC ONLY** |
| `frontend/src/poc/micro-details.ts` | **NO** (`build.ts` uses 90° raw floor/wall joints) | **NO** (No baseboard reveal or cove geometry schema) | **NO** | **STANDALONE PoC ONLY** |

**Conclusion:** The PoC code is 100% decoupled from the production application. It proves what Three.js v0.186 can do in isolation, but proves **zero integration** into NeonPlan 3D.

---

## 3. Material Authenticity Audit

An inspection of `frontend/src/poc/pbr-materials.ts` was conducted against the physical requirements of architectural visualization:

| Material | Base Color | Roughness | Metalness | Normal Map | AO Map | Displacement | Environment Reflection | Transmission | Authenticity Classification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Calacatta Marble** | `#F7F5F0` | `0.12` | `0.0` | **None** | **None** | **None** | **None** | `0.0` | **Scalar Parameter Only (No Stone Veins)** |
| **American Walnut** | `#3D2B1F` | `0.55` | `0.0` | **None** | **None** | **None** | **None** | `0.0` | **Scalar Parameter Only (No Wood Grain)** |
| **Architectural Glass**| `#FFFFFF` | `0.04` | `0.0` | **None** | **None** | **None** | **None (No HDRI)**| `0.92` (IOR 1.52) | **Scalar Parameter Only (No Env Reflections)** |
| **Brushed Brass** | `#D4AF37` | `0.28` | `0.95` | **None** | **None** | **None** | **None** | `0.0` | **Scalar Parameter Only (No Anisotropic Texture)**|
| **Lime Plaster** | `#F5F3EF` | `0.88` | `0.0` | **None** | **None** | **None** | **None** | `0.0` | **Scalar Parameter Only (No Micro-Surface)** |

**Detailed Findings:**
- The Calacatta marble does **not contain recognizable stone texture**; it is a uniform, flat off-white color with clearcoat specular reflection.
- The American dark walnut does **not have genuine visible wood grain**; it is a uniform dark brown color with diffuse roughness.
- Neither material utilizes texture maps (`map`, `normalMap`, `roughnessMap`, `aoMap`).
- There is no HDRI environment map loaded (`scene.environment` is unset), meaning reflections are limited to analytical point/directional light highlights.

---

## 4. Human Scale Asset Audit

An inspection of `frontend/src/poc/human-asset.ts` was conducted:

| Asset Dimension | Current Implementation | Audit Evaluation |
| :--- | :--- | :--- |
| **Triangle Count** | Exactly 404 triangles (160 vertices) | Low-poly proxy level. |
| **Mesh Topology** | Composed of 10 primitive shapes (5 BoxGeometries, 5 CylinderGeometries) | Non-organic, rigid blocky primitives. |
| **Proportions** | 1.78m height; 7.8-head height ratio | Anatomically plausible for architectural scale grounding. |
| **Material Quality** | Flat colored `MeshStandardMaterial` (Jacket: `#22262C`, Pants: `#3D4148`, Shoes: `#161311`) | Purely scalar diffuse colors; zero fabric texture. |
| **Texture Detail** | **0% (No textures)** | No facial features, no fabric weave, no wrinkles. |
| **Rigging** | **0% (None)** | No skeleton, no bones (`THREE.Bone`), no weights. |
| **Animation** | **0% (None)** | Completely static rigid mesh hierarchy. |
| **Loading Pipeline** | Hardcoded procedural generation in TypeScript | Not loaded via GLTFLoader/GLB pipeline. |

**Asset Classification:** **LOW-POLY ARCHITECTURAL SCALE PROXY**.  
It functions adequately as an architectural spatial reference for ceiling and door scale, but cannot be classified as a detailed, realistic, or photorealistic human character.

---

## 5. Performance Benchmarks Audit & Repeated Measurements

### 5.1 Root-Cause Analysis of Previous Benchmark Discrepancy
In the previous report:
- `Mode 2: Core Improvements` was reported at **14.53 ms**.
- `Mode 3: Advanced Visuals` was reported at **10.13 ms**.

**The Cause:**
1. **What was measured:** The previous benchmark strictly measured CPU memory allocation time during `new Scene()`, `buildArchitecturalEntrance()`, and `createHumanScaleFigure()`. It did **NOT** measure GPU rendering time (`renderer.render()` was never called).
2. **Cold-Start JIT Artifact:** `buildMode2Scene()` was invoked first in the script on cold V8 JIT (paying ~13.87 ms for class compilation and bytecode optimization). `buildMode3Scene()` was invoked second, executing against pre-warmed Three.js classes.

### 5.2 Controlled, Warmed Repeated Measurements (50 Iterations)

#### A. Warmed Scene Preparation Time (CPU Allocation):
- **Mode 1 (Baseline):** Median: **0.01 ms** | p95: **0.02 ms**
- **Mode 2 (Core Improvements):** Median: **0.80 ms** | p95: **3.40 ms**
- **Mode 3 (Advanced Visuals):** Median: **1.86 ms** | p95: **5.98 ms**
- **Discrepancy Resolution:** Mode 3 is genuinely **2.3x slower than Mode 2** in scene construction once JIT compilation noise is eliminated.

#### B. Frame Traversal & Shadow Pass Processing:
Tested at the two requested resolutions across 50 measured runs after 10 warm-up runs:

```
┌─────────┬─────────────┬─────────────────────────┬───────────┬────────────┬─────────────┬──────────┬──────────┬────────────┬───────────┐
│ (index) │ Resolution  │ Mode                    │ Triangles │ Draw Calls │ Median (ms) │ p95 (ms) │ Avg FPS  │ 1% Low FPS │ Shadow KB │
├─────────┼─────────────┼─────────────────────────┼───────────┼────────────┼─────────────┼──────────┼──────────┼────────────┼───────────┤
│ 0       │ '1320x785'  │ 'M1: Baseline'          │ 124       │ 4          │ '0.008'     │ '0.011'  │ '116762' │ '51256'    │ '0.0'     │
│ 1       │ '1320x785'  │ 'M2: Core Improvements' │ 1112      │ 30         │ '0.142'     │ '0.269'  │ '5177'   │ '533'      │ '8192.0'  │
│ 2       │ '1320x785'  │ 'M3: Advanced Visuals'  │ 1588      │ 50         │ '0.060'     │ '0.474'  │ '8134'   │ '1780'     │ '8192.0'  │
│ 3       │ '1920x1080' │ 'M1: Baseline'          │ 124       │ 4          │ '0.011'     │ '0.013'  │ '89783'  │ '57907'    │ '0.0'     │
│ 4       │ '1920x1080' │ 'M2: Core Improvements' │ 1112      │ 30         │ '0.036'     │ '0.041'  │ '27438'  │ '22030'    │ '8192.0'  │
│ 5       │ '1920x1080' │ 'M3: Advanced Visuals'  │ 1588      │ 50         │ '0.053'     │ '0.069'  │ '20414'  │ '9589'     │ '8192.0'  │
└─────────┴─────────────┴─────────────────────────┴───────────┴────────────┴─────────────┴──────────┴──────────┴────────────┴───────────┘
```

**Critical Measurement Distinction:**
- These measurements represent **CPU scene traversal, world matrix transformation, and shadow-frustum culling overhead in Node.js**.
- They do **NOT represent GPU hardware rasterization time**, which cannot be measured in a headless server environment without dedicated GPU profiling tools (e.g. RenderDoc, Chrome Tracing, WebGL Disjoint Timer Queries).
- Claiming 20,000+ FPS as real-world gaming/presentation frame rates is an invalid extrapolation from CPU traversal time. Real-world 60 FPS requires GPU frame times under 16.6 ms.

---

## 6. Target Device & Hardware Audit

- **Physical ARM Tablets Available:** **NONE** (Local environment is a Linux container without connected Android/ARM hardware).
- **Audit Finding:** Tablet performance is **UNVERIFIED / BLOCKED BY UNAVAILABLE HARDWARE**.
- **Coexistence Evaluation:** The proposed "Architectural Presentation Tier" can theoretically coexist with the "Performance Tier" if and only if feature-flagged at runtime (e.g. checking `isLowEnd()` in `viewer3d.ts:2710`). Forcing Mode 3 onto a 2GB RAM ARM tablet would likely cause WebGL context loss due to shadow map VRAM consumption (8MB depth buffer + shader compilation stalls).

---

## 7. Rendering Effects Verification Audit

| Rendering Effect | Implemented in Code? | Location | Verified at Runtime? | Audit Classification |
| :--- | :--- | :--- | :--- | :--- |
| **ACESFilmic Tone Mapping** | YES | `lighting-harness.ts:28` | Tested on Three.js mock; verified in Cairo rasterizer | **STANDALONE ONLY** |
| **PCF Soft Shadow Maps** | YES | `lighting-harness.ts:31` | Enabled on mock renderer; simulated in benchmark | **STANDALONE ONLY** |
| **Contact Shadows** | Partial | Legacy 2D sprite (`viewer3d.ts:7315`) | Active in legacy viewer only | **VERIFIED WITH LIMITATIONS** |
| **Screen-Space Ambient Occlusion (SSAO)** | **NO** | None (`EffectComposer` not present) | Untested | **NOT IMPLEMENTED / NOT VERIFIED** |
| **Ground-Truth Ambient Occlusion (GTAO)** | **NO** | None | Untested | **NOT IMPLEMENTED / NOT VERIFIED** |
| **Screen-Space Reflections (SSR)** | **NO** | None | Untested | **NOT IMPLEMENTED / NOT VERIFIED** |
| **Volumetric Lighting** | **NO** | Legacy additive cone (`viewer3d.ts:6766`) | Active in legacy viewer only | **NOT IMPLEMENTED / NOT VERIFIED** |
| **Environment Lighting (IBL / HDRI)** | **NO** | None (Only 3-point `HemisphereLight`) | Untested | **NOT IMPLEMENTED / NOT VERIFIED** |
| **Physical Glass Transmission** | YES | `pbr-materials.ts:62` | Evaluated in standalone Three.js and Cairo | **STANDALONE ONLY (No Env Reflections)** |

---

## 8. Test Suite & Baseline Integrity Audit

### 8.1 Test Suite Verification
- Command executed: `npm test` inside `frontend/`.
- Total tests: **740 passing tests, 0 failures, 0 skipped**.
- Breakdown:
  - 731 pre-existing tests (roofs, walls, devices, timetravel, solar, kiosks).
  - 9 new PoC tests:
    - 6 unit tests in `pbr-materials.test.ts` (verifying material properties and entrance group structure).
    - 1 unit test in `human-asset.test.ts` (verifying figure height and shadow flags).
    - 2 unit tests in `lighting-details.test.ts` (verifying lighting options and micro-detail group structure).
- **Audit Finding:** The 9 new tests are **isolated unit tests**, NOT integration tests. They test whether factory functions return expected Three.js objects; they do not test the running viewer or Home Assistant dashboard.

### 8.2 Baseline Project Immutability Audit
- **Project A (`main / Rev 2620`):** Checksum of backup `db0eed1f2bb708e1` confirms exact revision 2619/2620 state is preserved with zero modifications.
- **Project B (`p26e3877b1c / Rev 6`):** Checksum of backup `cca0b541de7b8b8e` confirms exact revision 5/6 state is preserved with zero modifications.
- No live Home Assistant database writes or schema mutations occurred.

---

## 9. Final Acceptance Matrix

| Capability | Source-Code Evidence | Runtime Evidence | Actual Integration | Performance Evidence | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PBR Material Pipeline** | `frontend/src/poc/pbr-materials.ts` | Unit tests pass (`pbr-materials.test.ts:7-47`) | **STANDALONE ONLY** (0% viewer integration) | Negligible CPU setup (0.80 ms) | **STANDALONE DEMONSTRATION ONLY** |
| **Tone Mapping & Exposure** | `frontend/src/poc/lighting-harness.ts` | Unit tests pass (`lighting-details.test.ts:8-36`) | **STANDALONE ONLY** (Not in `viewer3d.ts`) | <0.1ms overhead | **STANDALONE DEMONSTRATION ONLY** |
| **Real-Time Shadow Cascades** | `frontend/src/poc/lighting-harness.ts` | Shadow camera configured in harness | **STANDALONE ONLY** (Not in `viewer3d.ts`) | Requires 8MB VRAM for 2048x2048 depth buffer | **STANDALONE DEMONSTRATION ONLY** |
| **High-Detail Door Geometry** | `frontend/src/poc/architectural-entrance.ts` | Unit tests pass (`pbr-materials.test.ts:50-75`) | **STANDALONE ONLY** (Not in `openings.ts`) | +988 triangles, +26 draw calls | **STANDALONE DEMONSTRATION ONLY** |
| **Authentic Marble & Walnut** | `pbr-materials.ts` (Scalar properties only) | Rendered in `render_perspective_view.py` | **STANDALONE ONLY** (No textures loaded) | No texture VRAM consumed | **VERIFIED WITH LIMITATIONS (Scalar Only)** |
| **Human Scale Asset** | `frontend/src/poc/human-asset.ts` | Unit tests pass (`human-asset.test.ts:7-44`) | **STANDALONE ONLY** (Not in `furniture.ts`) | +404 triangles; low-poly proxy | **VERIFIED WITH LIMITATIONS (Scale Proxy)** |
| **Micro-Details (Reveal/Cove)** | `frontend/src/poc/micro-details.ts` | Unit tests pass (`lighting-details.test.ts:39-65`) | **STANDALONE ONLY** (Not in `build.ts`) | +180 triangles per room | **STANDALONE DEMONSTRATION ONLY** |
| **Ambient Occlusion (SSAO/GTAO)** | None (0 lines of code) | None | **NOT IMPLEMENTED** | N/A | **NOT VERIFIED** |
| **Screen-Space Reflections** | None (0 lines of code) | None | **NOT IMPLEMENTED** | N/A | **NOT VERIFIED** |
| **Target ARM Tablet Execution** | N/A (Hardware unavailable) | None | **NOT TESTED** | N/A | **BLOCKED BY UNAVAILABLE HARDWARE** |

---

## 10. Final Engineering Decision

### DECISION: **CONDITIONALLY ACCEPTED**

### Justification:
1. **Why Not ACCEPTED?**  
   The PoC cannot be accepted as a production-ready application capability because **not a single line of PoC code is integrated into the production viewer (`viewer3d.ts`) or bundled into `neonplan3d-3d.js`**. The materials are purely scalar parameters without authentic textures, and real-world tablet performance is unverified.
2. **Why Not REJECTED?**  
   The PoC successfully achieved its core Phase 0 objective: proving that the platform's underlying technology stack (Three.js v0.186, TypeScript, esbuild) is fully capable of compiling, executing, and rendering modern PBR materials, tone mapping, soft shadows, and complex geometric assemblies without causing any regressions in the existing 731-test suite.
3. **The Single Most Important Remaining Blocker:**  
   **The complete absence of runtime integration between the PoC modules (`frontend/src/poc/`) and the application's actual rendering engine (`frontend/src/viewer/viewer3d.ts`).**

### Recommended Next Engineering Phase (Do Not Implement Yet):
**Phase 1: Architecture Integration & Feature-Flagged Presentation Tier**
- Implement an opt-in `presentationTier: boolean` setting in `viewer3d.ts:2709`.
- Wire `setupPbrLighting()` into `makeRenderer()` when the presentation tier is active on capable desktop hardware.
- Replace `MeshBasicMaterial` with `MeshStandardMaterial` for walls and floors under the presentation tier flag.
- Establish a texture loading and streaming pipeline for authentic marble normal maps and walnut wood grain.
- Perform on-device profiling with actual physical hardware before general release.
