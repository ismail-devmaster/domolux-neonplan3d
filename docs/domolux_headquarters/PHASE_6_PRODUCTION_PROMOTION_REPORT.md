# DOMOLUX PHASE 6 — PRODUCTION PROMOTION REPORT

- **Date:** December 2, 2026
- **Final Classification:** **`COMPLETE`**
- **Release Branch & Version:** `feature/domolux-phase-6-production-release` (`NeonPlan 3D v4.0.4`, tag `v4.0.4` published `2026-12-02T13:51:23Z`)
- **Production Environment:** `Domolux` (`http://192.168.100.92:8123`, Home Assistant `2026.8.3`, ConfigEntry `01M86J0QAPN9D1BVJ9N16EF1XV`, HACS `update.neonplan_3d_update_2` `v4.0.4`)
- **Authoritative Staging Source (`http://127.0.0.1:8125`):** `pd5670f5a05` (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — PHASE 6"`, **`revision: 11`**, canonical SHA-256 `256a1fd3f5a6fccc162b32fd881b360a5e680874c94ad44ff95ad1f5df418176`)
- **Updated Production Target:** **`pb644b45f7d`** (`"FINAL DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, **`revision: 80 -> 81`**, canonical SHA-256 `256a1fd3f5a6fccc162b32fd881b360a5e680874c94ad44ff95ad1f5df418176`)

---

## 1. Pre-Promotion Production Verification & Backup

1. **Live Integration & Runtime Verification (`v4.0.4`):**
   - Backend `neonplan3d/building/get` reported `"version": "4.0.4"`.
   - Frontend bundles served HTTP `200` and matched [release_manifest_4.0.4.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/release_manifest_4.0.4.json) SHA-256 `1:1`:
     - `neonplan3d.js`: `799,499` B, SHA-256 `d33b57ea4de40e50a14283e173f3d15739abc35568e0538a9db5c27c1a7bbab9` (embeds `"4.0.4"`)
     - `neonplan3d-3d.js`: `968,370` B, SHA-256 `84ebc5651e8eb78406a3de03b85e7458faf8344b602ad302c7a6783dbc233bd1` (verified `landmark_site`, `sun_arc`, `presKeyLight`, and all 5 floor archetypes present)
     - `neonplan3d-editor.js`: `1,182,410` B, SHA-256 `ff4116a02f311c7d7ad3b4fdb57ed58468c5f17bd1df5413df7153ebdc658638`
     - `12 / 12` PBR texture endpoints (`/neonplan3d_static/textures/*.png`) returned HTTP `200` with exact SHA-256 parity.
2. **Pre-Promotion Target Readback (`pb644b45f7d` rev `80`):**
   - Exported to [pb644b45f7d_v404_prepromotion_snapshot.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/pb644b45f7d_v404_prepromotion_snapshot.json) (`revision: 80`, `v4.0.4`-loaded canonical SHA-256 `f4689e08db78cd7bba93fc5610d15d92a1ae81340c06b6605bf9aac9c10dafc7`).
3. **Fresh Full Home Assistant Backup (`e521c5a4`):**
   - Created via native WS `backup/generate`: **`e521c5a4`** (`"Domolux Phase 6 Pre-Promotion 2026-12-02"`, `2026-12-02T15:03:05.356547+01:00`, `1,108,060,160` bytes, `homeassistant_included: true`, `database_included: true`, `failed_addons: []`, `failed_agent_ids: []`, `failed_folders: []`, manager `state: "idle"`).

---

## 2. In-Place Project Promotion & Parity Proof

Executed via official WebSocket APIs (`neonplan3d/history/snapshot` on `pb644b45f7d`, followed by `neonplan3d/building/save` with `base_revision: 80`) using the complete live export of `pd5670f5a05` (`rev 11`) in [staging_pd5670f5a05_full_export.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/staging_pd5670f5a05_full_export.json), documented in [phase6_production_promotion_result.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/phase6_production_promotion_result.json):

| Verification Metric | Staging Source (`pd5670f5a05` rev `11`) | Production `pb644b45f7d` (rev `81`) | Status |
|---|---:|---:|---|
| Canonical Building SHA-256 | `256a1fd3...df418176` | **`256a1fd3...df418176`** | **Exact 1:1 Match** |
| Floors / Archetypes (`5`) | `5` (`clinic_travertine`, `studio_timber_steel`, `domolux_monolith`, `law_colonnade`, `rooftop_sky_resort`) | **`5` (all 5 preserved)** | **Exact Match** |
| Rooms (`37`, `0` duplicates) | `37` | **`37`** | **Preserved** |
| Openings (`66`, `0` orphans) | `66` | **`66`** | **Preserved** |
| Furniture / Lighting (`286`) | `286` (`260` master source IDs + `26` `lamp_ceiling` placements) | **`286`** | **Preserved** |
| Signed Phase 2.4 Assets | `20` unique / `117` placements | **`20` / `117` (`0` unresolved)** | **Preserved** |
| Rooftop Outdoor Zones / HVAC Units | `11` outdoor zones / `4` AC units | **`11` / `4`** | **Preserved** |
| `landmark_site` / `sun_arc` | `true` / `"plot"` | **`true` / `"plot"`** | **Enabled** |
| Active Plans Count / Restore History | N/A | `23 -> 23` (no duplicate created) / `4` restore snapshots | **Safe In-Place Update** |

---

## 3. Live Production Viewer & Runtime Verification

Opened `pb644b45f7d` directly in real Chromium against `http://192.168.100.92:8123/neonplan3d` ([production_viewer_validation.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/production_viewer_validation.json)):
- **Version Sync:** `backendVersion: "4.0.4"`, `frontendVersion: "4.0.4"`, `versionGap: null`.
- **Scene Graph Verified:** `landmark-site-root` (`10` child groups/meshes), `5/5` `arch-envelope-*` facade envelopes rendered (`floor_level_01_clinic`..`floor_level_05_rooftop`), `12/12` PBR textures HTTP `200`, `unresolvedSigAssets: []`.
- **Save/Reopen Survival:** Full page reload (`page.reload`) reopened `pb644b45f7d` cleanly at `revision: 81` (`hasSite: true`, `envCount: 5`).
- **Logs & Network:** `0` JS page errors, `0` failed `neonplan3d` requests, `0` `neonplan3d` entries in HA `/api/error_log` (`5` pre-existing HA host 404s strictly limited to `/static/images/domolux.png`, `/static/images/domolux_dark.png`, and `/static/icons/favicon.ico`).

### Live Production Captures (`artifacts/domolux_headquarters/phase6/production_captures/`)
1. [01_prod_hero_landmark.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/01_prod_hero_landmark.png) — Complete 5-floor landmark, stepped podium, East channel, parking, cypresses & shade trees (`v4.0.4`)
2. [02_prod_entrance_canopy_totem.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/02_prod_entrance_canopy_totem.png) — Skylight entrance canopy with V-struts, West reflecting pool + stepping pads, `DOMOLUX` monolith totem
3. [03_prod_parking_ev_landscape.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/03_prod_parking_ev_landscape.png) — East Guest/EV bays with 4 EV pedestals, accessible bay, crosswalks, `pushLoft` cars, green islands
4. [04_prod_craft_exoskeleton_facades.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/04_prod_craft_exoskeleton_facades.png) — Close-up of L2 cedar louvers, L3 bronze/obsidian exoskeleton + cyan hairline LED + `DOMOLUX` plaque, L4 limestone colonnade
5. [05_prod_level1_clinic.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/05_prod_level1_clinic.png) — Level 1 Medical Clinic (`clinic_travertine`)
6. [06_prod_level2_positive_agency.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/06_prod_level2_positive_agency.png) — Level 2 Positive Agency (`studio_timber_steel`, slatted ceiling ribs & angled louvers)
7. [07_prod_level3_domolux_hq.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/07_prod_level3_domolux_hq.png) — Level 3 DOMOLUX (`domolux_monolith`, Calacatta/walnut executive suites & boardroom)
8. [08_prod_level4_law_firm.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/08_prod_level4_law_firm.png) — Level 4 Law Firm (`law_colonnade`, fluted limestone pilasters & library)
9. [09_prod_rooftop_resort.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/09_prod_rooftop_resort.png) — Level 5 Terrace (`rooftop_sky_resort`, screened HVAC chillers `roof_ac_1..4`, dual cedar pergolas, sky pavilion)
10. [10_prod_evening_twilight.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/production_captures/10_prod_evening_twilight.png) — Twilight `"evening"` showcase (starry indigo sky, glowing L3 hairlines, bollards, EV strips, pools, canopy)

---

## 4. Protected Production Projects Check

Verified unchanged after final production write and reload:
- `main`: **`revision: 2647`**, SHA-256 `e4a0c668676f06d83aa9628e385a2c6ab1a203f326d57b07886cdd7787034ee5` (`unchanged: true`)
- `p26e3877b1c`: **`revision: 41`**, SHA-256 `0f0e65679932ada699c6ace896ae7d6086c7cc2ffa2755e5321b79d2125c796c` (`unchanged: true`)
- `locate_plan`: **`"p26e3877b1c"`** (`unchanged`)
- Total plans: **`23`** (no duplicates or unrelated plan mutations)
