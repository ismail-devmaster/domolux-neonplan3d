# DOMOLUX PHASE 2.3 — RENDERER & BATCHING ARCHITECTURE DISCOVERY
## Architectural Audit of NeonPlan 3D Presentation Pipeline & Furniture/Assembly Material Gap

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.3 — Batched PBR Material Rendering System  
**Audit Date:** 2026-11-27  
**Base Commit:** `34e1554bca8a5229fe68f583a2b3d333b5ff443e` (ancestry contains `f46af6e5`)  
**Branch:** `feature/domolux-phase-2-3-batched-pbr-rendering`  
**Classification:** Deep Engine Architecture Discovery  

---

### 1. Executive Summary & Root Cause Analysis

In Phase 1 and 1.5, DOMOLUX introduced an Architectural Presentation Tier into NeonPlan 3D, providing physically based rendering with ACES Filmic tone mapping, physically balanced lighting (`DirectionalLight` and `HemisphereLight`), local PBR texture maps (diffuse, roughness, normal), and the `PresentationMaterialRegistry`.

However, an in-depth forensic investigation of the rendering execution path reveals why furniture and door assemblies did not receive PBR rendering:

1. **Floor-Exclusive Presentation Wiring:**
   - In `viewer3d.ts:3296-3320`, `PresentationMaterialRegistry` was only wired to `geo.floor` (`floorMesh`). Room polygon triangles (`geo.roomTris`) were assigned material groups (`addGroup(cursor, count, matIndex)`) and rendered with an array of PBR materials (`[defaultMat, calacatta, walnut, oak, brass]`).
2. **Furniture Geometry Merged into `wallBuf` with Basic Material:**
   - In `build.ts:733`, `pushFurniture(wallBuf, lines, shadow, f, base)` appends procedural furniture primitives (boxes, cylinders, lofts) directly into `wallBuf`.
   - In `viewer3d.ts:3384`, `wallMesh` is created as `new Mesh(geo.walls, materials.wall)`.
   - In `viewer3d.ts:415, 3214`, `materials.wall` is an unlit `MeshBasicMaterial` with `vertexColors: true`.
   - Primitives are colored via vertex attributes (`buf.c`), completely discarding material identity, roughness, and normal mapping.
3. **Phase 2.2 Door Assemblies Batched into `framesMesh` with Basic Material:**
   - In `openings.ts:243-345`, `buildPackDoorAssembly` writes door leaves, frames, handles, and hardware into `frames` (`GeoBuffer`).
   - In `viewer3d.ts:3328, 4978`, `framesMesh = new Mesh(new Geometry(), materials.frames)`.
   - `materials.frames` is also a `MeshBasicMaterial({ vertexColors: true, side: DoubleSide })`.
   - Consequently, brass handles and fluted oak leaves render as flat vertex colors (`#c8a038` and `#28201a`), without PBR metallic reflection or roughness variation.
4. **Missing UVs and Normals on Wall & Frame GeoBuffers:**
   - `GeoBuffer` is instantiated in `build.ts:456` as `const wallBuf = new GeoBuffer();` (default `uvs = false`).
   - `GeoBuffer` is instantiated in `openings.ts:251` as `const frames = new GeoBuffer();` (default `uvs = false`).
   - Neither buffer generates UV coordinates (`uv` is `null`), nor does `GeoBuffer.geometry()` compute vertex normals.
   - Without vertex normals and UV coordinates, `MeshStandardMaterial` cannot calculate lighting or sample diffuse, roughness, and normal maps.

---

### 2. Complete Execution Path Audit

The existing pipeline from data model to GPU draw call:

```
[Floor / Furniture Model]
         │
         ▼
[buildFloorGeometry() in build.ts]
         ├── floorBuf (uvs=true, tiles=true) ────► geo.floor ──► [PresentationMaterialRegistry] ──► PBR (MeshPhysicalMaterial)
         │
         ├── wallBuf (uvs=false) ────────────────► geo.walls ──► materials.wall (MeshBasicMaterial, vertexColors: true)
         │         ▲
         │         └── pushFurniture() [Procedural boxes & cylinders, colors baked to vertex attributes]
         │
         └── geo.openings ───────────────────────► buildOpeningParts() in openings.ts
                                                           ├── frames (uvs=false) ──► materials.frames (MeshBasicMaterial)
                                                           │         ▲
                                                           │         └── buildPackDoorAssembly()
                                                           ├── glass (uvs=false)  ──► materials.glass (MeshBasicMaterial)
                                                           └── blinds (uvs=true)  ──► materials.blinds
```

---

### 3. Texture & Material Assets Inventory

The texture assets are located in `frontend/src/textures/` and mirrored during build into `custom_components/neonplan3d/frontend/textures/`:

| Material ID | Texture Map File | Dimensions | Size (Bytes) | Color Space | Sampling Role |
|---|---|---|---|---|---|
| `oak_smoked` | `oak_smoked_diffuse.png` | 1024x1024 | 378,463 | sRGB | Base color reflectance |
| `oak_smoked` | `oak_smoked_roughness.png` | 1024x1024 | 6,522 | Linear | Microfacet roughness (0.58) |
| `oak_smoked` | `oak_smoked_normal.png` | 1024x1024 | 1,021,464 | Linear | Tangent-space surface relief |
| `brass_brushed` | `brass_brushed_diffuse.png` | 1024x1024 | 63,656 | sRGB | Metallic base tint |
| `brass_brushed` | `brass_brushed_roughness.png` | 1024x1024 | 728,546 | Linear | Anisotropic brushed roughness (0.32) |
| `brass_brushed` | `brass_brushed_normal.png` | 1024x1024 | 220,475 | Linear | Directional brush lines |
| `walnut_american` | `walnut_diffuse.png` | 1024x1024 | 488,733 | sRGB | American walnut wood grain |
| `walnut_american` | `walnut_roughness.png` | 1024x1024 | 6,522 | Linear | Surface finish (0.52) |
| `walnut_american` | `walnut_normal.png` | 1024x1024 | 1,262,074 | Linear | Wood pores and grain depth |
| `marble_calacatta` | `calacatta_diffuse.png` | 1024x1024 | 981,878 | sRGB | Italian marble veining |
| `marble_calacatta` | `calacatta_roughness.png` | 1024x1024 | 368,381 | Linear | Polished stone sheen (0.20) |
| `marble_calacatta` | `calacatta_normal.png` | 1024x1024 | 1,700,273 | Linear | Subtle marble cleft relief |

---

### 4. Semantic Finish vs Physical Material Separation

The audit confirms the exact distinction required by Section 6:
- **Semantic Finish Role (`finish`):**
  - Managed by `frontend/src/finishes.ts` and `custom_components/neonplan3d/schema.py`.
  - Allowed roles: `wood`, `fabric`, `front`, `body`.
  - Used for user customization in the editor UI (swatches, colors).
  - Must remain strictly constrained; `finish: "metal"` was correctly rejected in Phase 2.1.2.
- **Physical Material Reference (`material`):**
  - Specifies the PBR material ID to be sampled from `PresentationMaterialRegistry`.
  - Registered IDs: `oak_smoked`, `brass_brushed`, `walnut_american`, `marble_calacatta`.
  - Declared on `PackPart` as `material?: string`.
  - In Performance Tier: ignored; parts fall back to `color` / `finish` palette colors.
  - In Presentation Tier: resolved to physically based `MeshStandardMaterial` / `MeshPhysicalMaterial`.

---

### 5. Geometry Batching Constraints & Solution Strategy

A critical engineering mandate is:
**"Do not solve PBR by creating one independent mesh and material instance for every procedural component."**

If we created 28 meshes for the desk, 17 meshes for the concealed door, and 29 meshes for the pivot door:
- Total new meshes: 74 meshes.
- Draw calls would skyrocket from 13 to 87+.
- Performance on Intel HD Graphics 520 would degrade catastrophically.

#### The Material-Aware Multi-Group Batching Solution:
1. Primitives (boxes and cylinders) are sorted / partitioned into contiguous triangle ranges by material:
   - Group 0: Non-PBR / standard geometry (walls, casings, non-material parts).
   - Group 1: `oak_smoked` components.
   - Group 2: `brass_brushed` components.
   - Group $N$: Other PBR materials if present.
2. Geometry buffers generate valid UV coordinates via continuous planar/tri-planar projection and calculate vertex normals.
3. A single batched `BufferGeometry` with multiple material groups is rendered using `new Mesh(geometry, materialsArray)`:
   - WebGL submits **only 1 draw call per distinct material in the scene**.
   - All 74 parts of the desk, concealed door, and pivot door are rendered in just **2 PBR draw calls** (1 for Oak, 1 for Brass).
   - Draw calls remain strictly controlled (~15 draw calls total), preserving the 60 Hz rendering budget.

---

### 6. Bundle Budget & Deployment Constraints

- Entry bundle file: `custom_components/neonplan3d/frontend/neonplan3d-3d.js`
- Current size: 981,914 bytes (958.90 KiB).
- Hard budget ceiling: 988,160 bytes (965.00 KiB).
- Available headroom: 6,246 bytes (0.63%).
- Three.js PBR classes (`MeshStandardMaterial`, `MeshPhysicalMaterial`, `TextureLoader`, `DirectionalLight`, `HemisphereLight`, `ACESFilmicToneMapping`) and `PresentationMaterialRegistry` are **already bundled** in `neonplan3d-3d.js`.
- The material-aware batching logic only requires lean, highly optimized mathematical transformations without adding new external dependencies, staying well within the 6,246-byte budget headroom.
