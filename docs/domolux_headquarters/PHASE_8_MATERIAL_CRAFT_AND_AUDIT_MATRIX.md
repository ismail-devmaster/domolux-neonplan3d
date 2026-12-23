# Phase 8 Exterior Craft, PBR Material Calibration & Audit Matrix

## 1. No-HDR-EnvMap PBR Calibration Findings

Because NeonPlan 3D renders outdoors without a `scene.environment` HDR cubemap, high `metalness` values (`0.76..0.92`) attenuated diffuse irradiance by `(1 - metalness)` down to `8%–24%`, blackening slate-titanium rainscreens and bronze typography in shadows. Phase 8 calibrated architectural vertex materials in [facade-envelopes.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/facade-envelopes.ts) and [landmark-site.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/landmark-site.ts):

| Material Key | Roughness | Metalness | Emissive Lift | Purpose |
|---|---|---|---|---|
| `env_stone` / `site_stone` | `0.58` / `0.68` | `0.08` / `0.04` | None | Level 1 Alucobond panels, podium plaza stone tiles |
| `env_timber` / `site_timber` | `0.52` / `0.56` | `0.02` | None | Level 2 cedar louvers, Level 3 smoked oak soffits, canopy slats |
| `env_metal` / `site_metal` | `0.34` | `0.28` | None | Brushed aluminum mullions, Level 3 titanium cantilevers, stainless tie-rods |
| `env_obsidian` | `0.38` | `0.24` | None | Level 2 steel bay frames, Level 4 slate-zinc rainscreen, rooftop coping |
| `env_bronze` | `0.28` | `0.34` | `0x3b2c14 @ 0.14` | Champagne-bronze knife-fins, Level 4 micro-fins, Atrium Spine & 3D gold signage |
| `env_frosted_glass_*` | `0.34` | `0.02` | Clearcoat `0.5`, Opacity `0.56` | Level 1 ceramic-frit clinical privacy glazing band |
| `env_smoked_glass_*` | `0.06` | `0.14` | Clearcoat `0.95`, Opacity `0.30` | Sealed slab spandrels, curtain glazing, Juliet & Rooftop balustrades |
| `env_glow_*` / `site_glow` | `MeshBasicMaterial` | N/A | Solar `1.85x` at dusk | 3D sign halo strips, cantilever shadow blades, Atrium Spine, bollards, EV hubs |

## 2. Mandatory Exterior Craft & Signage Audit Matrix

Verified directly against live staging exports ([phase8_staging_plan.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase8/phase8_staging_plan.json), [phase8_staging_summary.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase8/phase8_staging_summary.json)) and all 14 Chromium WebGL captures:

| Criterion | Verified Metric / Observation | Status |
|---|---|---|
| Stacked multi-story silhouette (`explode = false` default for landmarks) | `defaultExplode: false` in live staging telemetry (`viewerMetrics`) | PASS |
| Slab-to-slab air gaps eliminated across Levels 1–4 | Spandrel glass extends `minY <= -0.18` to `maxY >= H + 0.16` across all 4 floor levels | PASS |
| Zero classical/Greek vertical columns on Levels 1 & 4 | Pillar geometry completely removed; Level 4 uses `0.04 m` bronze micro-fins + zinc rainscreen | PASS |
| Level 1 tenant rebranding (`"Dental Clinic"`) & interior preservation | `floors[0].name === "Dental Clinic"`; `resolveFloorArchetype` maps to `clinic_travertine`; F0 rooms/openings untouched | PASS |
| Physical extruded 3D tenant signage (`DENTAL CLINIC`, `POSITIVE AGENCY`, `DOMOLUX`, `LAW FIRM`) | All 4 tenant names rendered in extruded 3D channel geometry with halos and correct left-to-right winding (`signReadAxis`) | PASS |
| Plaza canopy, stainless tie-rods, glazed vestibule & 4-tenant totem | Verified in eye-level capture `03_plaza_eye_level_canopy_totem_vestibule.png` and scene meshes | PASS |
| Level 3 (`DOMOLUX`) Phase 7 interior preservation | `162` furniture items, all `8` rooms, finishes, walls, stairs, and `floors[1..4]` `deepEqual` to baseline `p519ad6c344` | PASS |
| Total rooms, openings, parking & landscaping preservation | `37` rooms, `66` openings (`0` drift vs `p519ad6c344`); parking, EV chargers, reflecting pools & trees intact | PASS |
| Bundle size & old-WebView guardrail budget | `neonplan3d-3d.js`: `960.1 KB` (budget `965 KB`); `build.mjs` old-WebView checks clean | PASS |
| Production HA instance isolation (`http://192.168.100.92:8123`) | Zero write calls or changes executed against production | PASS |
