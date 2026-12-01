# DOMOLUX — PHASE 2.1.1
## PBR MATERIAL PIPELINE, SHADER MAPPING & RENDERER AUDIT

**Target Materials:**
1. `oak_smoked` (Smoked European Oak)
2. `brass_brushed` (Architectural Brushed Brass)

---

## 1. Texture Map Inventory & Validation

All six texture maps were physically inspected on disk in both `frontend/src/textures/` and `custom_components/neonplan3d/frontend/textures/`:

| Texture File | Path | Resolution | Format | Color Space | File Size | Valid PNG? |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `oak_smoked_diffuse.png` | `frontend/src/textures/oak_smoked_diffuse.png` | 1024 × 1024 | 8-bit RGB | sRGB | 1.13 MB | **Yes** |
| `oak_smoked_roughness.png`| `frontend/src/textures/oak_smoked_roughness.png` | 1024 × 1024 | 8-bit Grayscale | Linear | 0.82 MB | **Yes** |
| `oak_smoked_normal.png` | `frontend/src/textures/oak_smoked_normal.png` | 1024 × 1024 | 8-bit RGB | Linear (Normal) | 1.45 MB | **Yes** |
| `brass_brushed_diffuse.png`| `frontend/src/textures/brass_brushed_diffuse.png` | 1024 × 1024 | 8-bit RGB | sRGB | 0.74 MB | **Yes** |
| `brass_brushed_roughness.png`|`frontend/src/textures/brass_brushed_roughness.png`| 1024 × 1024 | 8-bit Grayscale | Linear | 0.58 MB | **Yes** |
| `brass_brushed_normal.png` | `frontend/src/textures/brass_brushed_normal.png` | 1024 × 1024 | 8-bit RGB | Linear (Normal) | 1.28 MB | **Yes** |

All images are valid, uncorrupted, and correctly formatted for WebGL texture sampler ingestion.

---

## 2. Material Registration & Shader Mapping

In `frontend/src/viewer/presentation-materials.ts`, both materials are registered in `PresentationMaterialRegistry`:
```typescript
case "oak_smoked":
  return new MeshStandardMaterial({
    name: "pbr_smoked_oak",
    color: new Color(0xffffff),
    map: diffuse,
    roughnessMap: roughness,
    roughness: 0.58,
    metalness: 0.02,
    normalMap: normal,
    normalScale: new Vector2(0.45, 0.45),
  });

case "brass_brushed":
  return new MeshStandardMaterial({
    name: "pbr_brushed_brass",
    color: new Color(0xffffff),
    map: diffuse,
    roughnessMap: roughness,
    roughness: 0.32,
    metalness: 0.92,
    normalMap: normal,
    normalScale: new Vector2(0.35, 0.35),
  });
```

Unit test `src/viewer/presentation-materials.test.ts` executes and passes (1/1), confirming that the registry instantiates these materials correctly.

---

## 3. Core Engine Forensic Discovery: Material Scope Disconnect

### 3.1 Trace of Material Utilization in `viewer3d.ts`
The audit traced how `PresentationMaterialRegistry` interacts with the rendering pipeline:
1. In `viewer3d.ts` (lines 3296–3325):
   ```typescript
   if (this.presentationTier) {
     if (!this.presRegistry) this.presRegistry = new PresentationMaterialRegistry();
     const { materials: presMats, indexMap } = this.presRegistry.resolveFloorMaterials(geo.roomTris.map((r) => r.material));
     ...
     floorMesh = new Mesh(geo.floor, presMats);
   }
   ```
2. **`PresentationMaterialRegistry` is wired exclusively to `geo.floor` (`floorMesh`).**
3. It resolves materials based solely on room floor assignments (`room.floor_material`).
4. All furniture geometry (including `fur_exec_partner_desk`, `door_grand_pivot`, and `door_flush_concealed`) is compiled into `wallBuf` (`geo.walls`).
5. In `viewer3d.ts` (line 3384):
   ```typescript
   const wallMesh = new Mesh(geo.walls, materials.wall);
   ```
   Where `materials.wall` (line 3180) is:
   ```typescript
   wall: Object.assign(themed(makeFoldable(new MeshBasicMaterial({ vertexColors: true, ... }), ...)))
   ```

### 3.2 Forensic Finding: Furniture Does Not Sample PBR Maps
- **Finding:** Furniture in NeonPlan 3D does **not** use `MeshStandardMaterial` or `MeshPhysicalMaterial`. It is rendered using a vertex-colored `MeshBasicMaterial`.
- **Impact on Previous Claims:** The previous implementation claim that the desk and doors "utilize the PBR material pipeline with roughness and normal maps" is **incorrect**. The normal and roughness maps of `oak_smoked` and `brass_brushed` are never bound to or sampled by furniture meshes.
- **Why the Screenshots Looked Convincing:** In `tools/capture_pilot_gate_visuals.mjs` (line 97), the test room was configured with `floor_material: "oak_smoked"`. The floor beneath the desk displayed the PBR smoked oak texture, while the desk itself was shaded via high-polygon CSG bevels, chamfers, and baked vertex colors.

---

## 4. Semantic Finish Role Analysis

The pilot JSON definitions assign `"finish": "metal"` to hardware components.
- In `frontend/src/finishes.ts` (line 16):
  `export type FinishRole = "wood" | "fabric" | "front" | "body";`
- When `furniture.ts` evaluates `finishTargetOf(p.finish)` for `"metal"`, it resolves to `undefined`.
- In `furniture.ts` (line 2836):
  `const side = lit ? glow : (ownSide ?? packColor(p.color, false) ?? C.body);`
- Because `ownSide` is undefined, the part falls back to its static hex color `p.color` (`#c8a038`).
- **Conclusion:** The semantic finish role `"metal"` is completely non-functional in the 3D viewer, and serves merely as an unvalidated metadata string.

---

## 5. Texture Memory & GPU Caching

- `loadPbrTexture()` in `frontend/src/viewer/texture-loader.ts` caches textures by filename in a `Map<string, Texture>()`.
- Identical maps referenced multiple times are loaded exactly once.
- VRAM Accounting:
  - 6 maps × 1024 × 1024 px × 4 bytes (RGBA8) = 24.0 MB base.
  - Complete mipmap chain (+33.3%) = 31.98 MB total VRAM.
  - Fits comfortably within standard integrated GPU memory allocations.
