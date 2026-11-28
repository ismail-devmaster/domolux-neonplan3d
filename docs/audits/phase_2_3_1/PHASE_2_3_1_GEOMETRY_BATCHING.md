# DOMOLUX PHASE 2.3.1 — GEOMETRY BATCHING & DRAW CALL AUDIT
## Multi-Material Groups, Mesh Construction & Submission Pipeline Verification

**Audit Milestone:** Phase 2.3.1  
**Focus:** Verification of geometry batching claims in `viewer3d.ts`, `build.ts`, `furniture.ts`, and `openings.ts`

---

### 1. The Multi-Material Group Architecture

#### 1.1 Implementation Mechanism
In `frontend/src/viewer/furniture.ts`:
1. Parts of a pack item are sorted by physical material prior to geometry construction:
   ```typescript
   const sortedParts = [...parts].sort((p1, p2) => getFurnPartMaterial(p1).localeCompare(getFurnPartMaterial(p2)));
   ```
2. When the material changes during part generation, a group entry is recorded:
   ```typescript
   materialGroups.push({ material: currentMat, start: groupStartTri * 3, count: triCount * 3 });
   ```
3. In `buildFloorGeometry` (`build.ts`):
   ```typescript
   const furnitureMaterials = ["default", ...Array.from(usedFurnMaterials).filter((m) => m !== "default")];
   for (const g of furnMaterialGroups) {
     const idx = furnitureMaterials.indexOf(g.material);
     furnGeo.addGroup(g.start, g.count, idx >= 0 ? idx : 0);
   }
   ```
4. In `viewer3d.ts`:
   ```typescript
   furnMesh = new Mesh(geo.furniture, presMats);
   ```

#### 1.2 Mathematical Proof of Grouping
Unit test verification (`tests/phase_2_3_batched_geometry.test.ts`) confirms:
- An Executive Partner Desk consisting of **28 components** produces **3 contiguous groups**:
  - Group 0: `brass_brushed` (13 parts $\rightarrow$ 456 vertices, materialIndex 1)
  - Group 1: `default` (10 parts $\rightarrow$ 360 vertices, materialIndex 0)
  - Group 2: `oak_smoked` (5 parts $\rightarrow$ 168 vertices, materialIndex 2)
- Total vertices: 984 vertices (328 triangles).
- Total groups: **3 groups**.
- Instead of 28 separate `Mesh` instances issuing 28 draw calls, the desk issues **at most 3 draw calls**.

---

### 2. Draw Call Relationship & Three.js Submission Pipeline

#### 2.1 WebGLRenderer Group Handling
In Three.js, when a mesh geometry contains groups and its material is an array:
- `WebGLRenderer` loops over `geometry.groups`.
- For each group, it binds `mesh.material[group.materialIndex]`, updates uniforms, and issues `gl.drawArrays(gl.TRIANGLES, group.start, group.count)`.
- **Each group produces exactly 1 WebGL draw call.**
- When `mesh.material` is a single material (e.g. in Performance Tier), Three.js ignores groups and issues **exactly 1 draw call** for the entire geometry buffer.

#### 2.2 Forensic Inspection: Why Phase 2.3 Reported 1 Group
In the Phase 2.3 report, `phase_2_3_benchmark_results.json` recorded:
`furnMeshGroups: 1`, `furnMeshMaterials: 1`.
**Root Cause:**
In `tools/verify_phase_2_3_viewer.mjs`, packs were imported via WebSocket, but `panel.building.reloadPacks()` was not invoked. `packItem` returned `undefined`, causing the viewer to fall back to `pushFurniture` (generic 30-vertex box) with material `"default"`.
Thus, the Phase 2.3 benchmark script measured the fallback box rather than the batched desk assembly.

#### 2.3 Multi-Instance Scaling Verification (Phase 2.3.1 Audit)
In Phase 2.3.1, a scaling test with **5 Desks and 4 Doors** was executed:
- Triangles: 2,266
- Total scene draw calls: **20**
- In unbatched rendering, 5 desks (28 parts each = 140 parts) + 4 doors (70 parts) would require **>210 draw calls**, which would cause severe driver stalls on mobile Intel GPUs.
- Under NeonPlan's batching architecture, draw calls grew only from 14 to 20 across the entire scene.

---

### 3. Material Identity Preservation
- Vertices in `furnMesh` retain correct physical material references.
- Group 0 (brass) receives `metalness: 0.92, roughness: 0.32`.
- Group 2 (smoked oak) receives `metalness: 0.02, roughness: 0.58`.
- No cross-group attribute contamination or index bleeding occurs.
