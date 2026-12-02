# DOMOLUX Phase 7 — Staging Verification & Quantitative Audit Report

## 1. Staging Deployment & Plan Isolation State

| Metric / Field | Verified Value |
|---|---|
| Git Branch | `feature/domolux-phase-7-level3-interior` (branched from `5c62f018`) |
| Integration Version | `4.0.4` (backend & frontend exact parity) |
| Staging Target URL | `http://127.0.0.1:8125` (`domolux-ha-test`) |
| Deployed Files (`scripts/deploy.mjs`) | `96` files to `/home/ismabeast/domolux-ha-test/custom_components/neonplan3d` |
| Phase 6 Staging Baseline Preserved | `pd5670f5a05` (`revision: 11`, untouched) |
| Phase 7 Working Staging Plan | `p519ad6c344` (`"DOMOLUX PHASE 7 — LEVEL 3 FLAGSHIP"`, `revision: 3`) |
| Canonical Phase 7 Building SHA-256 | `471e0f2fb75f274a628665c1f3fa2464be12dde2c216bdf3a3ab96777af106e1` |
| Unchanged Baseline Segments Verified (`SHA-256` 1:1) | `floors[0]`, `floors[1]`, `floors[3]`, `floors[4]`, `settings`, `energy`, `presence` |
| Production Environment Policy | Strictly untouched / read-only (`http://192.168.100.92:8123`, `pb644b45f7d` rev `81`) |

---

## 2. Quantitative Safety, Geometry & Asset Integrity Audit

| Verification Check | Observed Result |
|---|---|
| Total Level 3 Rooms | `8 / 8` transformed |
| Unique Primary `wall_color` Count | `8 / 8` (`#ECE6DC`, `#ECE5D9`, `#DDE5EC`, `#D9E2DA`, `#F2E8DC`, `#EFE9DF`, `#E8DED5`, `#EEF1F2`) |
| Distinct Functional Types per Room | Min `9`, Max `21` (requirement `>= 5` per room) |
| Level 3 Furniture / Equipment Count | `162` items (all `162` carry non-null semantic `finish`) |
| Room Bounds & Polygon Containment | `0` extrusions across walls/windows |
| Solid Floor Footprint Collisions | `0` overlaps (`> 0.06 m` threshold) |
| Door Swing Clearances | `0` obstructed door arcs across all `8` rooms |
| Phase 2.4 Signature Placements (Whole HQ) | `117 / 117` intact (`20 / 20` unique signature assets present; retired `l3_b2_vanity` cleanly replaced by `l3_rest_headpanel`) |
| Domolux CI Guardrails (`tools/domolux_guard.py`) | PASS (`4` public keys, Domolux key `d08c59237e4f` intact, manifest `4.0.4`, zero private keys) |

---

## 3. Automated Test & Build Verification Runs

| Suite / Command | Scope | Result |
|---|---|---|
| `cd frontend && npm run typecheck` | Strict TypeScript check | PASS (`0` errors) |
| `cd frontend && npm run build` | Production bundle compilation & size budgets | PASS (`12 / 12` bundles within budget) |
| `cd frontend && npm test` | Full frontend unit suite | PASS (`754 / 754`, `fail: 0`) |
| `node --test tests/phase_*.test.ts` | Phase 2.1.2 through Phase 7 contract, geometry & qualification tests | PASS (`36 / 36`, `fail: 0`) |
| `/tmp/neonplan_pytest/bin/pytest -q` | Full Python integration & schema test suite | PASS (`168 / 168`) |
| `python3 -m py_compile custom_components/neonplan3d/*.py` | Python bytecode compilation | PASS (`0` errors) |
| `python3 tools/domolux_guard.py` | Key registry, version & secret guardrails | PASS |

---

## 4. Visual Staging Browser Telemetry (`tools/capture_phase7_level3_screenshots.mjs`)

- **Browser:** Headless Chromium (`/opt/google/chrome/google-chrome`, `1600×1000` viewport) against `http://127.0.0.1:8125/neonplan3d?plan=p519ad6c344`
- **Default Theme Telemetry:** `"effectiveLook": "cozy"` verified without forced override
- **Console Errors:** `0`
- **Page Errors:** `0`
- **Failed HTTP Requests:** `0`
- **Captures Verified Visually (`artifacts/domolux_headquarters/phase7/captures/`):**
  1. `01_l3_topdown_all_8_rooms.png`
  2. `02_room1_boardroom_closeup.png`
  3. `03_room2_ceo_office_closeup.png`
  4. `04_room3_dev_startup_lab_closeup.png`
  5. `05_room4_showroom_closeup.png`
  6. `06_room5_kitchen_tasting_bar_closeup.png`
  7. `07_room6_reception_atrium_spine_closeup.png`
  8. `08_room7_rest_recharge_suite_closeup.png`
  9. `09_room8_washroom_server_utility_closeup.png`
  10. `10_l3_overview_34_daylight_default.png`
  11. `11_l3_walk_mode_eye_level.png`
  12. `12_full_building_cutaway_l3_jewel.png`
