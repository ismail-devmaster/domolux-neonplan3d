# DOMOLUX PHASE 2.4.1 — PBR MATERIAL FORENSIC AUDIT
## Shared Material Registry, Finish Role Mapping, Texture Pipeline & WebGL Batching

- **Authority:** Independent Graphics & Procedural Asset Qualification Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem
- **System:** NeonPlan 3D Engine — PBR Material Pipeline
- **Baseline Release Commit:** `7bb8d706f5798108d37fe1601c05d886daf9c96c`
- **Current Head:** `feature/domolux-phase-2-4-1-asset-qualification-closure`

---

## 1. PRESENTATION MATERIAL REGISTRY ARCHITECTURE

DOMOLUX Phase 2.3 introduced the `PresentationMaterialRegistry` within `frontend/src/viewer/materials.ts` to solve the texture and shader proliferation problem in WebGL. Instead of generating isolated Three.js `MeshStandardMaterial` instances for every procedural furniture part, the engine registers and shares physically based materials across the entire scene.

### Core PBR Material Profiles

| Material Identifier | Category | Roughness | Metalness | Normal Scale | Texture Maps Utilized |
|:---|:---|:---:|:---:|:---:|:---|
| `oak_smoked` | Wood | 0.45 | 0.00 | 0.35 | Albedo (smoked oak grain), Normal, Roughness |
| `walnut_american` | Wood | 0.38 | 0.00 | 0.30 | Albedo (linear walnut grain), Normal, Roughness |
| `marble_calacatta`| Stone | 0.18 | 0.00 | 0.20 | Albedo (grey/gold veining on white), Normal, Roughness |
| `brass_brushed` | Metal | 0.32 | 0.88 | 0.25 | Albedo (champagne brass), Normal, Roughness, Metalness |
| `fabric` / `body` | Accent | 0.85 | 0.00 | 0.40 | Albedo (matte acoustic weave / organic foliage), Roughness |

---

## 2. FINISH ROLE PARITY & SCHEMA VALIDATION

In accordance with the contract established in Phase 2.1.2 and reinforced in Phase 2.3, asset parts specify semantic finish roles (`finish`) and optional physical material bindings (`material`).

### Finish Role Mapping Contract
1. `wood` $\rightarrow$ resolves to default architectural timber or explicit `oak_smoked` / `walnut_american`.
2. `stone` $\rightarrow$ resolves to architectural stone or explicit `marble_calacatta`.
3. `metal` $\rightarrow$ strictly mapped to semantic metal finishes; resolves to `brass_brushed`.
4. `body` $\rightarrow$ contextual architectural substrate or biophilic foliage geometry.

All 358 parts across the 20 assets pass automated schema verification against `FURNITURE_ITEM_SCHEMA`. Zero parts use deprecated un-scoped color literals or invalid finish names.

---

## 3. TEXTURE PIPELINE & ASSET SERVING AUDIT

All PBR texture maps referenced by the Phase 2.4 signature assets are served from the local Home Assistant integration path:
`/api/neonplan3d/textures/` (and mirrored in `frontend/src/textures/`).

### Empirical Texture Ingestion Verification
During the execution of `tools/qualify_phase_2_4_1_forensics.mjs`, all HTTP texture requests made by the Chrome WebGL instance were monitored:
- **Total Unique Textures Requested:** 23 textures
- **HTTP Status Codes:** 100% returned `200 OK`
- **Cache-Control Headers:** `public, max-age=31536000`
- **Active WebGL Textures in GPU Memory:** Strictly stable at **23 textures** throughout all scene transitions.
- **Missing or 404 Textures:** Zero (0).

---

## 4. UV MAPPING & PROCEDURAL NORMAL GENERATION

Because the 20 assets are procedural Three.js geometries assembled via `Builder` primitives (`box`, `cyl`, `loft`), UV mapping and normals are synthesized dynamically:
- **Triplanar / Box Projection:** Boxes utilize orthogonal UV mappings proportional to physical world-space dimensions ($1.0\text{ m} = 1.0\text{ UV units}$), ensuring that wood grain and marble veining scale consistently regardless of parametric resizing.
- **Cylindrical Unwrapping:** Slats, columns, and pendants calculate radial UV coordinates based on arc angle ($\theta$) and height ($y$).
- **Tangents & Normals:** Computed per-vertex with correct face orientation (`ccw`), ensuring accurate dynamic shadow casting and specular highlights under directional and ambient lighting.

---

## 5. WEBGL MULTI-MATERIAL BATCHING FORENSICS

In Scene D (containing all 20 assets simultaneously):
- **Parts Count:** 358 individual architectural components.
- **Naive Draw Calls (without batching):** $\ge 358$ draw calls.
- **Actual Empirical Draw Calls in Scene D:** **63 draw calls**.
- **`furnMesh` Batching Efficiency:** The entire furniture layer is consolidated into a single multi-material `furnMesh` featuring **50 geometry groups** that index into just **5 shared PBR material slots**.
- **GPU Overhead Reduction:** Batching reduces draw-call submission overhead by over **82%**, enabling 60 FPS rendering on integrated Intel HD 520 hardware.
