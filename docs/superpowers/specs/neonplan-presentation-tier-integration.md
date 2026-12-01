# NEONPLAN 3D — PHASE 1: ARCHITECTURAL PRESENTATION TIER INTEGRATION
## Architecture Design Specification & Core Engine Integration

**Document Version:** 1.0.0  
**Status:** Approved for Implementation  
**Date:** 2026-11-27  
**Target Platform:** NeonPlan 3D Engine & Home Assistant Integration  
**Component Scope:** `frontend/src/viewer/`, `frontend/src/model.ts`, `custom_components/neonplan3d/schema.py`

---

## 1. Executive Summary & Objectives

NeonPlan 3D is an ultra-fast, mobile-friendly architectural floor plan viewer embedded directly within Home Assistant. Historically, NeonPlan achieved 60+ FPS on constrained mobile hardware (including low-end tablets) by strictly enforcing **unlit, vertex-colored rendering** using Three.js `MeshBasicMaterial`, merged geometries, pre-baked 2D occlusion overlays, and a single 256x256 pattern atlas.

While this architecture delivers outstanding performance, high-end commercial and luxury residential projects (such as the DOMOLUX Signature Headquarters) demand true **Physically Based Rendering (PBR)**, photographic material depth (such as book-matched Calacatta marble and warm American dark walnut), authentic specular reflection, normal mapping, and ACES filmic tone mapping.

The goal of **Phase 1** is to transition from isolated Proof-of-Capability experiments (`frontend/src/poc/`) into the **actual production NeonPlan engine**, establishing a clean, feature-flagged, two-tier rendering architecture that is 100% backward-compatible and maintains zero overhead for existing deployments.

---

## 2. Dual-Tier Rendering Architecture

To reconcile mobile performance with luxury photorealism, NeonPlan 3D implements two distinct rendering tiers:

```
+-----------------------------------------------------------------------------------+
|                                 NEONPLAN 3D VIEWER                                |
+-----------------------------------------------------------------------------------+
                                          |
                        Is `presentationTier` enabled?
                                          |
                +-------------------------+-------------------------+
                | NO (Default)                                      | YES (Opt-in)
                v                                                   v
   +---------------------------+                       +---------------------------+
   |   TIER 1: PERFORMANCE     |                       |   TIER 2: PRESENTATION    |
   +---------------------------+                       +---------------------------+
   | - MeshBasicMaterial       |                       | - MeshPhysicalMaterial /  |
   | - Vertex colors           |                       |   MeshStandardMaterial    |
   | - Pattern tile atlas      |                       | - Real local PBR maps     |
   | - No scene lights         |                       |   (diffuse, norm, rough)  |
   | - NoToneMapping           |                       | - Directional & Hemi light|
   | - Single Draw Call/Floor  |                       | - ACESFilmicToneMapping   |
   | - 0 extra texture memory  |                       | - Grouped Geometry Batch  |
   +---------------------------+                       +---------------------------+
```

### 2.1 Tier 1: Performance Tier (Default)
- **Target Audience:** Wall tablets, low-power mobile devices, real-time automation dashboards.
- **Rendering Pipeline:** `MeshBasicMaterial`, vertex coloring, 2D ambient occlusion mesh, pattern tile overlay.
- **Tone Mapping:** `NoToneMapping`, linear sRGB output.
- **Lighting:** No directional/ambient lights active; lit by vertex colors and glow shaders.
- **Memory Footprint:** Baseline (unchanged).

### 2.2 Tier 2: Architectural Presentation Tier (Opt-in)
- **Target Audience:** Executive presentations, architectural review, high-resolution desktop walkthroughs.
- **Activation:** `ViewerOptions.presentationTier = true` or `BuildingSettings.presentation_tier = true`.
- **Rendering Pipeline:** Three.js `MeshStandardMaterial` / `MeshPhysicalMaterial` for architectural floors and finishes.
- **Tone Mapping:** `ACESFilmicToneMapping` with `toneMappingExposure = 1.15`.
- **Lighting:** Physically balanced dual-light setup:
  - Primary Architectural Key Light: `DirectionalLight(0xfff5eb, 1.30)` angled to emphasize floor sheen and wall relief.
  - Soft Ambient Fill: `HemisphereLight(0xfff8f0, 0x1e2433, 0.65)` ensuring shadow details remain legible.
- **Material Realism:** Real PBR texture maps (diffuse veining/grain, roughness micro-roughness, normal maps for relief).
- **Batching Preservation:** Uses `BufferGeometry.addGroup` to render merged floor meshes with distinct PBR materials across rooms in minimal draw calls.

---

## 3. End-to-End Data Lifecycle & Persistence

### 3.1 Python Schema (`custom_components/neonplan3d/schema.py`)
- `floor_material` on room schemas already accepts `vol.All(str, vol.Length(max=32))`. New material identifiers `marble_calacatta` and `walnut_american` are natively valid strings without requiring schema changes.
- In `SETTINGS_SCHEMA`:
  ```python
  # Presentation tier: physically based materials and tone-mapped presentation rendering
  vol.Optional("presentation_tier", default=False): bool,
  ```
- Any project saved without `presentation_tier` defaults to `False`. Existing projects load seamlessly without modification.

### 3.2 TypeScript Data Model (`frontend/src/model.ts`)
- In `BuildingSettings`:
  ```typescript
  export interface BuildingSettings extends StylePlan {
    ...
    /** Architectural presentation tier: PBR materials, ACES tone mapping, physically balanced lighting. */
    presentation_tier?: boolean | null;
  }
  ```
- In `FLOOR_MATERIALS`:
  ```typescript
  export const FLOOR_MATERIALS = [
    "wood", "oak", "tiles", "carpet", "stone", "concrete",
    "marble_calacatta", "walnut_american"
  ] as const;
  export type FloorMaterial = (typeof FLOOR_MATERIALS)[number];
  ```

### 3.3 Persistence & Deserialization
- Full round-trip fidelity: `Building` JSON saved to disk contains `settings.presentation_tier` and `rooms[].floor_material`.
- Reloading reads `presentation_tier` and passes it to `Viewer3D({ presentationTier: b.settings.presentation_tier ?? false })`.

---

## 4. Texture Asset Pipeline & Local Packaging

### 4.1 Asset Specifications
To prevent external network latency and ensure offline reliability within Home Assistant, all texture assets are stored locally and packaged with the frontend:
1. **Calacatta Italian Marble:**
   - Diffuse: Warm crystalline ivory-white base with dynamic warm grey and subtle gold veining (`calacatta_diffuse.png`). Color space: `SRGBColorSpace`.
   - Roughness: High specular polish (roughness ~0.15 - 0.28) with subtle cleft variations (`calacatta_roughness.png`). Linear space.
   - Normal: Micro-surface polished stone relief (`calacatta_normal.png`). Linear space.
2. **American Dark Walnut:**
   - Diffuse: Rich, deep chocolate-espresso walnut with straight and cathedral grain patterns (`walnut_diffuse.png`). Color space: `SRGBColorSpace`.
   - Roughness: Satin oil-rubbed architectural wood sheen (roughness ~0.42 - 0.58) (`walnut_roughness.png`). Linear space.
   - Normal: Fine longitudinal wood fiber relief (`walnut_normal.png`). Linear space.

### 4.2 Packaging & Distribution
- Source files: `frontend/src/textures/`.
- Distribution directory: `custom_components/neonplan3d/frontend/textures/`.
- Automated copy step added to `frontend/build.mjs`.
- Texture loader utility (`frontend/src/viewer/texture-loader.ts`) handles asynchronous loading, caching, color space configuration, and seamless procedural fallback in headless/test environments.

---

## 5. Geometry Batching & Grouped PBR Rendering

NeonPlan relies on single merged geometries per floor to minimize WebGL draw calls:
- `GeoBuffer` records planar world-space UV coordinates `[x, z]` in meters for every floor triangle.
- In `frontend/src/viewer/build.ts`:
  `roomTris` tracks `{ roomId, start, end, color, material }` for each room.
- In `frontend/src/viewer/viewer3d.ts`:
  - When `presentationTier === false`: `floorMesh` uses single `materials.floor` (`MeshBasicMaterial`).
  - When `presentationTier === true`:
    - Distinct materials used across the floor are collected: `[defaultMaterial, pbrCalacatta, pbrWalnut, ...]`.
    - `geo.floor.clearGroups()`.
    - For each room triangle range: `geo.floor.addGroup(start * 3, (end - start) * 3, materialIndex)`.
    - Slab sides and unassigned areas are assigned to `defaultMaterial` (material index 0).
    - `floorMesh.material = [defaultMaterial, pbrCalacatta, pbrWalnut, ...]`.
  - Draw calls scale strictly with the number of unique materials on that floor (typically 2-3), completely avoiding per-room draw call fragmentation.

---

## 6. Verification and Regression Defense

1. **Baseline Preservation:** Projects `main / Rev 2620` and `p26e3877b1c / Rev 6` are strictly read-only.
2. **Automated Unit & Integration Tests:**
   - Verify `schema.py` accepts and validates `presentation_tier` and new floor materials.
   - Verify `model.ts` types and serialization.
   - Verify `buildFloorGeometry` emits correct `roomTris` with material assignments.
   - Verify `Viewer3D` switches between tiers dynamically without WebGL leaks or state corruption.
   - Ensure all 740+ existing tests pass.
3. **Headless Browser Benchmarks:**
   - Execute real WebGL rendering in headless Firefox ESR / Chromium.
   - Measure frame times, draw calls, vertex counts, and capture photographic screenshots.
