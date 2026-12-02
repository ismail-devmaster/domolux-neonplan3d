# DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
## Phase 6 — Architectural Transformation Report

- **Date:** December 2, 2026
- **Feature Branch:** `feature/domolux-phase-6-iconic-landmark`
- **Production Reference Baseline (Read-Only, Unmodified):** `pb644b45f7d` (`"FINAL DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, `revision: 80`, canonical SHA-256 `82a04ed175ba19cfe6d0f673f020b467a05b4597fa2736c6962910af3ce2e5ee`)
- **Isolated Staging Working Project (`domolux-ha-test`):** **`pd5670f5a05`** (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — PHASE 6"`, `revision: 1`, `http://127.0.0.1:8125/neonplan3d`)
- **Status:** **`COMPLETE IN STAGING (READY FOR VISUAL APPROVAL BEFORE PRODUCTION PROMOTION)`**

---

## 1. Phase A — Diagnostic of Baseline Visual Deficiencies

Audit of the live production baseline export [pb644b45f7d_baseline_export.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/pb644b45f7d_baseline_export.json) (`15.64 m × 55.82 m` footprint `X ∈ [-15.03, +0.61]`, `Z ∈ [-26.38, +29.44]`, height `0.0 m .. 17.8 m`) and prior production captures identified four root visual flaws:

1. **Isolated Floating Digital Box:** The building rested over an ungrounded dark grid with no stone podium, no site hardscape, no arrival plaza or canopy over `l1_main_entrance` (`(-7.87, -0.50)`), no reflecting water, no executive parking, and no ground-level landscaping.
2. **Repetitive Floor Stacking:** All four commercial floors shared identical flat wall extrusions (`wallMesh`) and identical opening surrounds, reading as uniform horizontal slices despite distinct interior tenants.
3. **Unarticulated Presentation Material Fallbacks & Mechanical Exposure:** `PresentationMaterialRegistry` mapped `oak`, `tiles`, `stone`, and `concrete` to one shared flat gray default, while the four rooftop HVAC units (`roof_ac_1..4` at `x=-11.5, z=3.5..9.5`) sat visibly exposed above the West roof bay.
4. **Static Evening Contrast:** Evening (`"evening"`) theme renders retained daytime sky brightness when HA `sun.sun` was above the horizon.

---

## 2. Bold Architectural & Engineering Solutions Implemented

Implemented a clean, backward-compatible Phase 6 architectural engine across schema, material registry, site composer, five-world facade envelopes, and renderer (`neonplan3d` bundles rebuilt within budget):

- **Schema & Type Extensions (Backward-Compatible):**
  - [schema.py](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/custom_components/neonplan3d/schema.py) & [model.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/model.ts): added optional `SETTINGS_SCHEMA["landmark_site"]` and `FLOOR_SCHEMA["archetype"]` (`clinic_travertine`, `studio_timber_steel`, `domolux_monolith`, `law_colonnade`, `rooftop_sky_resort`).
- **Upgraded Material Palette ([presentation-materials.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/presentation-materials.ts)):**
  - Differentiated `oak`, `tiles` (clearcoat honed ivory porcelain), `stone` (honed travertine), and `concrete` (brushed slate concrete) alongside `marble_calacatta`, `walnut_american`, `oak_smoked`, and `brass_brushed` without inventing invalid IDs. Added `getArchitecturalVertexMaterial(...)` for unified PBR site and facade geometry.
- **Real-Time Directional Shadows & Twilight Sky Adaptation ([viewer3d.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/viewer3d.ts), [sun-arc.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/sun-arc.ts)):**
  - Enabled `PCFSoftShadowMap` (`2048×2048`) on `presKeyLight` with cool sky rim fill (`presRimLight`) and hemisphere fill, adjusted ground grid depth (`y - 0.36`) for `landmark_site` so site planes never Z-fight, expanded `sunArcFrame` to frame the full estate, and synchronized twilight lighting + horizon sunset glow when `style.dim` (`"evening"`) is active.

---

## 3. Immutable Structural Preservation Verification

Verified via automated readback on staging project `pd5670f5a05` ([staging_phase6_plan.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/staging_phase6_plan.json)):

| Structural Element | Production Baseline (`pb644b45f7d`) | Staging Phase 6 (`pd5670f5a05`) | Status |
|---|---|---|---|
| Levels | `5` | **`5`** | **Preserved 1:1** |
| Rooms | `37` (`9, 9, 8, 9, 2`) | **`37`** | **Preserved 1:1** |
| Doors & Windows | `66` | **`66`** | **Preserved 1:1** |
| Furniture & Lighting Placements | `286` (`260` + `26` migrated lamps) | **`286`** | **Preserved 1:1** |
| Signed Phase 2.4 Assets | `20` unique / `117` placements | **`20` / `117`** | **Preserved 1:1** |
| Rooftop Outdoor Zones | `11` | **`11`** | **Preserved 1:1** |
| Production Plan Safety | `main` (`rev 2647`), `p26e3877b1c` (`rev 41`), `pb644b45f7d` (`rev 80`) | Unmodified (`SHA: 82a04ed1...`) | **100% Read-Only** |
