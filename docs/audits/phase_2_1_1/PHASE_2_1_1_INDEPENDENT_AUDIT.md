# DOMOLUX — PHASE 2.1.1
## INDEPENDENT ENGINEERING AUDIT & EXECUTIVE ACCEPTANCE REPORT

**Project:** DOMOLUX Foundation Pilot Pack  
**Platform:** NeonPlan 3D  
**Audit Classification:** Critical Release-Readiness Verification  
**Audit Authority:** Independent Antigravity Engineering Authority  
**Audit Date:** 2026-11-27  
**Overall Verdict:** `CONDITIONALLY_ACCEPTED`  
**Audit Status:** COMPLETE

---

## 1. Executive Summary

An independent, evidence-driven, read-only forensic engineering audit was conducted on the deliverables and claims of **DOMOLUX Phase 2.1: Foundation Pilot Pack**. 

The audit evaluated the repository state, source asset JSON definitions, procedural geometry compilation, cryptographic packaging, PBR material pipeline, GPU hardware benchmark data, visual render authenticity, and repository integrity.

### Primary Audit Verdict: `CONDITIONALLY_ACCEPTED`

Phase 2.1 successfully demonstrates an exceptional procedural luxury furniture implementation (`fur_exec_partner_desk`), proves absolute draw-call invariance (14 draw calls constant across all scenarios), verifies authentic Ed25519 cryptographic signing, and achieves stable 60 FPS performance on physical Intel HD Graphics 520 hardware. 

However, unconditional acceptance is **strictly withheld** due to three significant architectural and schema findings:
1. **Architectural Opening Integration Failure (HIGH):** The two door assets (`door_grand_pivot` and `door_flush_concealed`) are authored solely as furniture objects (`fp3dpack` items). They do not cut wall openings, do not bind to `floor.openings`, and lack opening kinematics. If placed against a wall, they intersect solid wall geometry. They are classified as `VALID_ASSEMBLY_BUT_NOT_OPENING_INTEGRATED`.
2. **Schema Incompatibility — Invalid Semantic Finish Role (HIGH):** All three assets assign `"finish": "metal"` to hardware parts. In NeonPlan 3D's schema (`packs.py` line 70 and `finishes.ts` line 16), valid finish roles are strictly `["wood", "fabric", "front", "body"]`. This causes the 3D viewer to ignore the finish (falling back to static hex colors) and triggers `PackError("needs_update")` during strict Home Assistant backend schema validation.
3. **PBR Material Pipeline Scope Disconnect (MEDIUM):** In the NeonPlan 3D engine, `PresentationMaterialRegistry` is wired exclusively to room floor meshes (`resolveFloorMaterials`). All furniture (including the desk and doors) is merged into `wallBuf` with vertex colors (`MeshBasicMaterial`). The procedural normal and roughness maps of `oak_smoked` and `brass_brushed` were evaluated only when assigned as room floor materials, not on the furniture itself.

---

## 2. Gate-by-Gate Audit Summary

| Audit Gate | Status | Confidence | Key Forensic Finding |
| :--- | :---: | :---: | :--- |
| **Gate 1: Asset Identity & Geometry** | `CONDITIONAL_PASS` | High | Dimensional specs match perfectly. However, hardware parts use invalid `"finish": "metal"`. Redundant with existing `villa_200` door assets under different IDs. |
| **Gate 2: Opening Integration** | `FAIL` | High | Doors do not integrate with NeonPlan's wall cutting pipeline (`OpeningInfo`). They are rendered as furniture and collide with solid walls. |
| **Gate 3: PBR Materials & Renderer** | `CONDITIONAL_PASS` | High | Textures exist and are valid 1024×1024 PNGs. However, PBR textures apply only to floor geometry; furniture is vertex-colored in `wallBuf`. |
| **Gate 4: Pack & Cryptography** | `PASS` | High | Ed25519 signature verified with Domolux public key (`d08c59237e4f`). 19,423 bytes vs 1MB budget. Tamper rejection mathematically verified. |
| **Gate 5: GPU Performance** | `PASS` | High | 14 Draw Calls CONSTANT verified across all 8 runs. 58.6–60.1 FPS steady-state on Intel HD 520 GPU. Initial 79.9ms spike confirmed as geometry upload transient. |
| **Gate 6: Visual Evidence** | `PASS` | High | All 9 screenshots are authentic, unique, 8-bit RGB PNGs. Actual resolution is 1280×800 (Puppeteer viewport), not reported 1280×720. |
| **Gate 7: Repository Integrity** | `CONDITIONAL_PASS` | High | Protected baselines (`main/2620`, `p26e3877b1c/6`) untouched. 748/748 tests passing. Bundle headroom is dangerously low at 7.3 KiB (0.76%). |

---

## 3. Findings Register

### 3.1 Critical Findings (Severity: CRITICAL)
*None.* (No repository corruption, no private key exposure, no broken digital signatures, and no baseline project modifications).

### 3.2 High Severity Findings (Severity: HIGH)
- **FINDING-2.1.1-01 (Gate 2): Doors are Furniture Objects, Not Architectural Openings**
  - *Affected:* `door_grand_pivot`, `door_flush_concealed`, `domolux_foundation_pilot.fp3dpack`.
  - *Evidence:* In `packs.py`, `fp3dpack` items only support `mount: "floor" | "surface" | "wall" | "ceiling"`. In `frontend/src/viewer/build.ts`, wall openings are created exclusively via `floor.openings: Opening[]`. The pilot doors do not cut walls and collide with walls.
  - *Impact:* The doors cannot be marketed or deployed as architectural openings. They are classified as `VALID_ASSEMBLY_BUT_NOT_OPENING_INTEGRATED`.
- **FINDING-2.1.1-02 (Gate 1 & Gate 4): Invalid Semantic Finish Role `"metal"`**
  - *Affected:* `fur_exec_partner_desk.json`, `door_grand_pivot.json`, `door_flush_concealed.json`.
  - *Evidence:* Part definitions declare `"finish": "metal"`. In `custom_components/neonplan3d/packs.py` (line 70), valid finishes are strictly `vol.In(["wood", "fabric", "front", "body"])`. In `frontend/src/finishes.ts` (line 16), `FinishRole = "wood" | "fabric" | "front" | "body"`.
  - *Impact:* The viewer ignores the finish, and standard Home Assistant backend validation raises `PackError("needs_update")`.

### 3.3 Medium Severity Findings (Severity: MEDIUM)
- **FINDING-2.1.1-03 (Gate 3): Furniture Does Not Sample PBR Normal/Roughness Maps**
  - *Affected:* `frontend/src/viewer/presentation-materials.ts`, `frontend/src/viewer/viewer3d.ts`.
  - *Evidence:* In `viewer3d.ts` (line 3298), `PresentationMaterialRegistry` is called only for `geo.roomTris.map(r => r.material)` on `floorMesh`. Furniture geometry is compiled into `wallBuf` with vertex colors (`MeshBasicMaterial`).
  - *Impact:* The visual fidelity of the pilot furniture stems from procedural geometry bevels and vertex shading, not Three.js PBR shader pipelines.
- **FINDING-2.1.1-04 (Gate 7): Dangerously Low Bundle Budget Headroom**
  - *Affected:* `custom_components/neonplan3d/frontend/neonplan3d-3d.js` (980,678 bytes).
  - *Evidence:* Budget ceiling is 965 KiB (988,160 bytes). The built bundle is 957.69 KiB, leaving only 7,482 bytes (0.76%) headroom. In decimal KB, it exceeds 965,000 bytes by 1.62%.
  - *Impact:* Any future additions to `presentation-materials.ts` will breach the hard bundle limit.

### 3.4 Low & Informational Findings (Severity: LOW / INFORMATIONAL)
- **FINDING-2.1.1-05 (Gate 6): Viewport Resolution Discrepancy**
  - *Evidence:* Screenshots in `artifacts/phase-2.1-pilot/` are 1280×800 px, whereas documentation reported 1280×720 px.
- **FINDING-2.1.1-06 (Gate 1): Unregistered Existing Door Precedents**
  - *Evidence:* `domolux/dist/villa_200/` contains `concealed_flush_door.fp3dpack` and `grand_pivot_entrance_door.fp3dpack`. Phase 2.1 created redesigned versions with higher part counts under new IDs rather than updating existing packs.
- **FINDING-2.1.1-07 (Gate 4): Portability Dependency on Host Files**
  - *Evidence:* Texture PNGs are not embedded in the `.fp3dpack` (format does not support binary textures). Pack requires host application texture deployment.

---

## 4. Authorized Next Steps Under Conditional Acceptance

1. **Authorized Baseline:**
   - `fur_exec_partner_desk` is **APPROVED** as an official DOMOLUX luxury furniture baseline.
   - The 14 draw-call batching architecture via `wallBuf` is **APPROVED** for all future furniture assets.
   - The Ed25519 signing and verification pipeline is **APPROVED**.
2. **Prohibited Actions:**
   - Do **NOT** market or deploy `door_grand_pivot` or `door_flush_concealed` as functional architectural openings until an architectural opening pack schema is developed in the core engine.
   - Do **NOT** deploy the current `.fp3dpack` to external Home Assistant installations without correcting `"finish": "metal"` to a valid role or adding `"metal"` to `packs.py` and `finishes.ts`.
   - Do **NOT** add new built-in materials to `neonplan3d-3d.js` without code splitting or raising the bundle budget.
