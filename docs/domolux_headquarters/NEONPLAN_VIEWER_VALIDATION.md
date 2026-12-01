# DOMOLUX Phase 3.0 — NeonPlan Viewer Visual & Technical Validation

## 1. Test Environment & Persisted Build Input

- **Build Blueprint Source:** [domolux_hq_blueprint.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/domolux_hq_blueprint.mjs)
- **Exact Persisted Input Loaded:** [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json) (Revision `5`, exported from staging `domolux-ha-test` plan `padd70d65e8`)
- **Asset Validation Script:** [validate_phase_3_0_assets.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/validate_phase_3_0_assets.mjs)
- **HQ Scene Capture Script:** [render_and_inspect_hq_phase_3_0.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/render_and_inspect_hq_phase_3_0.mjs)
- **Viewer Mode:** `preview/index.html?nopro&lang=en&style=cozy`, `presentation_tier: true` (`ACESFilmicToneMapping`, key + hemisphere lighting), `wallMode: "auto"`

---

## 2. Iterative Visual Defect Found & Fixed During Inspection

During the initial visual inspection pass (`floor.cut_height = 1.5 m`, `wallMode = "cut"`), full-height (`2.4 m – 2.8 m`) signature assets (`builtin_media_wall`, `arch_fluted_wall_panel`, `arch_column_cladding`, `bio_moss_acoustic_hex`, `builtin_pantry_cabinet`) exhibited diagonal split-quad artifacts when `build.ts` invoked `cutAbove(furnBuf, start, cut, FURN_OFFSET)` across batched material groups, and initial `radius: 52` cropped the southernmost wing on individual floor shots.

Without modifying any viewer/Three.js engine files:
1. Updated blueprint `cut_height` per floor to clear tall furniture (`3.75 m` on L1, `3.35 m` on L2–L4, `2.95 m` on Roof) while maintaining `wallMode: "auto"` for transparent front-wall cutaway sightlines.
2. Refined Level 03 receptions/showroom wall clearances (`l3_rec_console`, `l3_rec_col_n`, `l3_rec_col_s`, `l3_sh_media`, `l3_brd_media`) and widened full-building/full-floor camera radii (`60–70`).
3. Re-persisted to HA staging (`revision 5`), restarted `domolux-ha-test`, and re-captured all 15 views. Visual re-inspection confirmed **100% solid, crease-free, unclipped PBR geometry across all 15 perspectives**.

---

## 3. Captured Views & WebGL Telemetry Summary

From [viewer_validation_telemetry.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/viewer_validation_telemetry.json):

- **Textures Loaded:** `12 / 12` (`HTTP 200` — Calacatta marble, smoked oak, American walnut, brushed brass diffuse/roughness/normal maps)
- **Asset/Shader Runtime Errors:** `0` (`3` HTTP `404` console messages belonged solely to optional `private/packs/starter.json`, `private/packs/src/index.json`, and `favicon.ico` requested by `preview/index.html`)

| # | Capture File | Description | Draw Calls | Rendered Tris |
| --- | --- | --- | --- | --- |
| 01 | [01_exterior_3_4_perspective.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/01_exterior_3_4_perspective.png) | Full 5-level exterior 3/4 view | `543` | `170,862` |
| 02 | [02_full_isometric_view.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/02_full_isometric_view.png) | Elevated architectural isometric view | `543` | `170,862` |
| 03 | [03_four_floor_cutaway_exploded.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/03_four_floor_cutaway_exploded.png) | Exploded 4-floor + rooftop stack | `543` | `170,862` |
| 04 | [04_roof_inclusive_overview.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/04_roof_inclusive_overview.png) | Roof crown, skylight & pergolas | `541` | `170,290` |
| 05 | [05_level_01_medical_clinic.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/05_level_01_medical_clinic.png) | Level 01 — Premium Medical Clinic | `110` | `36,182` |
| 06 | [06_level_02_design_startup.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/06_level_02_design_startup.png) | Level 02 — Contemporary Design Startup | `116` | `33,865` |
| 07 | [07_level_03_domolux_headquarters.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/07_level_03_domolux_headquarters.png) | Level 03 — DOMOLUX Headquarters | `167` | `43,963` |
| 08 | [08_level_04_law_firm.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/08_level_04_law_firm.png) | Level 04 — Premium Law Firm | `104` | `39,283` |
| 09 | [09_level_05_rooftop_terrace.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/09_level_05_rooftop_terrace.png) | Roof — Landscaped Terrace & Sky Pavilion | `69` | `19,695` |
| 10 | [10_l3_zone_a_executive_reception.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/10_l3_zone_a_executive_reception.png) | L3 Zone A — Executive Reception & Stairs | `163` | `43,393` |
| 11 | [11_l3_zone_b_smart_home_showroom.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/11_l3_zone_b_smart_home_showroom.png) | L3 Zone B — Smart-Home Showroom | `160` | `42,805` |
| 12 | [12_l3_zone_c_boardroom.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/12_l3_zone_c_boardroom.png) | L3 Zone C — Flagship Boardroom | `160` | `42,805` |
| 13 | [13_l3_zone_d_executive_office.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/13_l3_zone_d_executive_office.png) | L3 Zone D — CEO Executive Office | `165` | `43,959` |
| 14 | [14_l3_zone_e_collaboration_hospitality.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/14_l3_zone_e_collaboration_hospitality.png) | L3 Zone E — Washrooms & Hospitality Spine | `163` | `43,957` |
| 15 | [15_l3_zone_f_tech_lab_tasting_bar.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/15_l3_zone_f_tech_lab_tasting_bar.png) | L3 Zone F — Tech Lab & Tasting Bar | `164` | `43,959` |
