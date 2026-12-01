# DOMOLUX PHASE 2.3 — BATCHED PBR ARCHITECTURAL DESIGN
## Master Architectural Design Specification for Shared Material Registry & Geometry Batching

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.3 — Batched PBR Material Rendering System  
**Audit Date:** 2026-11-27  
**Branch:** `feature/domolux-phase-2-3-batched-pbr-rendering`  
**Base Commit:** `34e1554bca8a5229fe68f583a2b3d333b5ff443e`  

---

### A. Existing Architecture & The Missing PBR Link

In NeonPlan 3D, 3D floor scenes are built by `buildFloorGeometry()` in `frontend/src/viewer/build.ts`:
- **Floors (`geo.floor`):** Triangulated room polygons. In Presentation Tier, `roomTris` are partitioned into material groups via `geo.floor.addGroup(start, count, matIndex)` and rendered with an array of PBR materials (`floorMesh = new Mesh(geo.floor, presMats)`).
- **Walls & Furniture (`geo.walls`):** All host walls, interior partitions, and placed furniture pieces (`pushFurniture`) are merged into a single geometry buffer `wallBuf`. In `viewer3d.ts:3384`, this is rendered by `wallMesh = new Mesh(geo.walls, materials.wall)` using an unlit `MeshBasicMaterial` with vertex colors (`vertexColors: true`).
- **Openings & Doors (`geo.openings`):** In Phase 2.2, pack door assemblies were integrated into `openings.ts:buildOpeningParts()`, merging frames, leaves, and hardware into `frames` (`GeoBuffer`), rendered by `framesMesh = new Mesh(new Geometry(), materials.frames)`. This also uses `MeshBasicMaterial` with vertex colors.

**The Gap:** Because `wallMesh` and `framesMesh` used `MeshBasicMaterial`, furniture components and door assemblies had zero PBR shading, zero normal mapping, zero roughness variation, and brass parts appeared as flat `#c8a038` vertex colors.

---

### B. Material Contract: Semantic Finish Roles vs Physical Material References

To maintain 100% backward compatibility and semantic integrity:
1. **Semantic Finish Role (`finish`):**
   - Describes customizable functional parts in the editor UI: `wood`, `fabric`, `front`, `body`.
   - Constrained by `FINISH_ROLES` in `finishes.ts` and `FURNITURE_SCHEMA` in `schema.py`.
   - Maps to user-selected hex colors in homely styles.
   - `finish: "metal"` is strictly prohibited.
2. **Physical Material Reference (`material`):**
   - Refers to an authoritative physically based material registered in `PresentationMaterialRegistry`.
   - Declared on `PackPart` in `packs.ts` as `material?: string`.
   - Examples: `oak_smoked`, `brass_brushed`, `walnut_american`, `marble_calacatta`.
   - In Performance Tier: ignored; parts render using `color` / `finish` palette colors.
   - In Presentation Tier: resolved to physically based `MeshStandardMaterial` / `MeshPhysicalMaterial`.

---

### C. Chosen Batching Strategy: Multi-Material Geometry Grouping

**Mandate:** Zero draw call explosion. We must not create 1 mesh per procedural component (which would add 74 meshes for the 3 pilot assets).

#### Evaluation of Viable Batching Strategies:
1. **Separate Mesh per Component (Rejected):**
   - Creates 28 meshes for desk, 17 for concealed door, 29 for pivot door.
   - Draw calls jump from 13 to 87+. Severe GPU performance degradation.
2. **Texture Atlasing (Rejected):**
   - Packs oak and brass textures into a single mega-texture.
   - Breaks independent tiling/repeats and forces common metalness across materials (oak cannot have metalness 0 while brass has metalness 0.92 in standard shaders).
3. **Multi-Material Grouping on Shared Batched Geometry (SELECTED):**
   - In `viewer3d.ts` (or dedicated presentation batching), geometry is partitioned into contiguous vertex ranges per material ID:
     - Group 0: Non-PBR / standard components (casing fallback, walls).
     - Group 1: `oak_smoked` components.
     - Group 2: `brass_brushed` components.
   - Geometry groups are registered via `geometry.addGroup(start, count, materialIndex)`.
   - The mesh is rendered using `new Mesh(geometry, materialArray)`.
   - **Result:** WebGL performs exactly 1 draw call per distinct material. For the desk and both doors, all 74 components render in just **2 PBR draw calls** (1 for Oak, 1 for Brass). Total scene draw calls remain bounded at ~15.

---

### D. UV and Geometry Strategy: Tri-Planar Procedural Projection & Normals

Procedural boxes and cylinders require valid UV coordinates and normals for PBR texture sampling:
1. **Procedural Tri-Planar UV Generation:**
   - For any box primitive, each of the 6 faces receives planar UV coordinates scaled to metric dimensions:
     - Top/Bottom ($Y$-normal): $u = x \cdot \text{scale}_u, v = z \cdot \text{scale}_v$.
     - Front/Back ($Z$-normal): $u = x \cdot \text{scale}_u, v = y \cdot \text{scale}_v$.
     - Left/Right ($X$-normal): $u = z \cdot \text{scale}_u, v = y \cdot \text{scale}_v$.
   - Scale factor matches the physical material's natural repeat (e.g. 1.0 m = 1 texture repetition).
   - This ensures wood grain runs naturally along the length of the desk and door leaves without stretching across chamfers or thickness edges.
2. **Vertex Normal Computation:**
   - Unindexed triangles are generated with distinct vertices per face.
   - `geometry.computeVertexNormals()` calculates exact perpendicular face normals for boxes and smooth radial normals for cylinders.
3. **Screen-Space Tangent Evaluation:**
   - Three.js `MeshStandardMaterial` natively evaluates tangent-space normal maps via screen-space derivatives (`dFdx`/`dFdy`) when UVs and normals are present, avoiding the need for heavy tangent attribute buffers.

---

### E. Registry & Resource Lifecycle

The `PresentationMaterialRegistry` manages the lifecycle of shared materials:
1. **Singleton & Shared Instances:**
   - Materials are cached in `Map<string, Material>()`.
   - If 10 desks and 5 doors use `oak_smoked`, only ONE `MeshStandardMaterial` and ONE set of textures are uploaded to GPU VRAM.
2. **Texture Loading & Caching:**
   - Managed via `loadPbrTexture()` in `texture-loader.ts`.
   - Textures are cached by key `${filename}_${sRGB}_${repeat}`.
   - Color textures (`diffuse`) use `SRGBColorSpace`.
   - Data textures (`roughness`, `normal`) use `NoColorSpace` (linear).
   - `generateMipmaps = true`, `minFilter = LinearMipmapLinearFilter`.
3. **Graceful Fallback:**
   - If a material ID is not registered, `PresentationMaterialRegistry` falls back to `pbr_standard_${id}` (neutral architectural standard material).
4. **Disposal:**
   - `registry.dispose()` disposes all material instances and textures cleanly upon viewer destruction.

---

### F. Two-Tier Rendering Architecture

| Feature | Performance Tier (Default) | Presentation Tier (Flagged) |
|---|---|---|
| **Shader Model** | `MeshBasicMaterial` (unlit) | `MeshStandardMaterial` & `MeshPhysicalMaterial` |
| **Lighting** | None (baked vertex tints) | `DirectionalLight` (key) + `HemisphereLight` (fill/ambient) |
| **Tone Mapping** | `NoToneMapping` | `ACESFilmicToneMapping` |
| **Textures Loaded** | 0 PBR maps | Shared 1024x1024 PBR diffuse, roughness, and normal maps |
| **Draw Calls** | 13 | ~15 (bounded by unique material count) |
| **Geometry** | Vertex-colored merged buffers | Batched multi-material groups with UVs and normals |
| **Target Hardware** | Low-power tablets, Fire 7 | Physical GPU (Intel HD Graphics 520, discrete GPUs) |

---

### G. Texture Dependency Model & Package Security

1. **Declared Application Dependencies:**
   - `.fp3dpack` packages reference trusted application-level material IDs (`oak_smoked`, `brass_brushed`).
   - Packages do not embed binary textures (preserving strict zip-slip and binary-execution security).
   - Material IDs are validated against an allowlist of registered materials.
2. **Tamper Resistance:**
   - Packs are signed with authorized Ed25519 key (`d08c59237e4f`).
   - Modifying a material reference invalidates the cryptographic signature.

---

### H. Bundle Recovery & Deployment Strategy

- **Constraint:** Hard ceiling of 988,160 bytes for `neonplan3d-3d.js` (6,246 bytes headroom).
- **Strategy:**
  - Three.js classes and `PresentationMaterialRegistry` are already bundled in the 3D entry point.
  - The batching integration utilizes Three.js's native `addGroup()` API and lean procedural UV calculation.
  - Zero external libraries or heavy dependencies are introduced.
  - Estimated implementation footprint: ~2.5 KiB, leaving >3.5 KiB headroom safely intact.

---

### I. Performance Budgets

- **Steady-State Median Frame Time:** $< 16.67\text{ ms}$ on Intel HD Graphics 520 GPU.
- **P95 Frame Time:** $< 22.0\text{ ms}$.
- **Draw Calls:** $\le 16$ draw calls in full three-asset presentation scene.
- **JavaScript Heap Growth:** $< 2\text{ MB}$ across 10 repeated tier transitions.
- **Runtime Errors:** 0 JS errors, 0 WebGL warnings.

---

### J. Verification Matrix

| Gate | Verification Target | Proof Method |
|---|---|---|
| **G2 / G3** | Material Contract & Semantic Separation | Automated tests (`tests/phase_2_3_material_contract.test.ts`) |
| **G4** | Texture Color Space & Channels | Texture inspection & unit tests |
| **G5** | Procedural UVs & Normals | Buffer attribute tests & geometry verification |
| **G6** | Shared Registry & Lifecycle | Multi-asset caching & disposal tests |
| **G7** | Furniture PBR Batching | Desk rendering & group allocation tests |
| **G8** | Architectural Door PBR Batching | Concealed & Pivot door group allocation tests |
| **G9** | Oak & Brass PBR Realism | High-resolution headed Chrome viewer inspection |
| **G10** | Performance Tier Invariance | Performance tier baseline comparison tests |
| **G11** | Bundle Size Ceiling | `build.mjs` execution and byte count measurement |
| **G14** | Phase 2.2 Opening Regressions | Running all 12 Phase 2.2 regression tests |
| **G15** | Real Viewer Acceptance | Headed Chrome 149 execution on Intel HD Graphics 520 |
