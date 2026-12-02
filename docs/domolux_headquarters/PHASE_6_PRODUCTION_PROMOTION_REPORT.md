# DOMOLUX PHASE 6 — PRODUCTION PROMOTION REPORT

- **Date:** December 2, 2026
- **Outcome:** **`BLOCKED AT PRECONDITIONS 1–3 (ZERO PRODUCTION WRITES PERFORMED)`**
- **Source Branch / Commit:** `feature/domolux-phase-6-iconic-landmark` (`bb59684a`)
- **Staging Source Project (`http://127.0.0.1:8125`):** `pd5670f5a05` (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — PHASE 6"`, live saved **`revision: 11`**, canonical SHA-256 `256a1fd3f5a6fccc162b32fd881b360a5e680874c94ad44ff95ad1f5df418176`)
- **Target Production Endpoint:** `http://192.168.100.92:8123` (`Domolux`, ConfigEntry `01M86J0QAPN9D1BVJ9N16EF1XV`, HACS `ismail-devmaster/domolux-neonplan3d`)
- **Target Project (Read-Only Preserved):** `pb644b45f7d` (`"FINAL DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, `revision: 80`, canonical SHA-256 `82a04ed175ba19cfe6d0f673f020b467a05b4597fa2736c6962910af3ce2e5ee`)

---

## 1. Precondition Gate Results

| # | Precondition | Status | Verified Live Evidence |
|---:|---|---|---|
| **1** | Phase 6 production integration release installed and active | **FAIL (BLOCKED)** | Production HACS (`update.neonplan_3d_update_2`, `ismail-devmaster/domolux-neonplan3d`) is running pre-Phase-6 **`v4.0.3`** (`available_version: "v4.0.3"`, `installed_version: "v4.0.3"`, `pending_upgrade: false`). GitHub `/repos/ismail-devmaster/domolux-neonplan3d/releases/latest` is still `v4.0.3` (`2026-12-01T16:37:24Z`). Local Phase 6 `manifest.json` has not yet been bumped, tagged, or published as a release. |
| **2** | Matching backend / frontend versions | **FAIL (VERSION COLLISION)** | Both production and local Phase 6 report `"version": "4.0.3"`, hiding a binary mismatch: live production `neonplan3d-3d.js` is `938,052` bytes (SHA-256 `3133cba8f1db4cd4cd824957acce56edb5cda6d3d9838576a438e92d452ce05b`) vs local Phase 6 `968,370` bytes (SHA-256 `84ebc5651e8eb78406a3de03b85e7458faf8344b602ad302c7a6783dbc233bd1`). Live production `neonplan3d.js` (`610f8f2e...`) also differs from local Phase 6 (`70cb5b5e...`). |
| **3** | Live runtime support for `landmark_site`, `archetype`, `sun_arc`, facade envelopes, shadows | **FAIL (BLOCKED)** | Inspected live production `/neonplan3d_static/neonplan3d-3d.js`: `landmark_site` missing (`false`), `buildLandmarkSiteGroup` / `clinic_travertine` missing (`false`), `buildFloorFacadeEnvelope` / `domolux_monolith` missing (`false`). Writing Phase 6 JSON onto pre-Phase-6 `v4.0.3` would fail live viewer validation completely (all 3D landmark, podium, parking, reflecting pool, canopy, and 5-world facade visuals would not render). |
| **4** | Verify source staging project and final saved revision | **PASS (WITH REVISION NOTE)** | `staging_phase6_plan.json` captured an initial summary (`revision: 1`), while live staging `pd5670f5a05` is saved at **`revision: 11`** (`2` restore snapshots), canonical SHA-256 `256a1fd3f5a6...`, preserving `5` floors, `37` rooms, `66` openings, `286` furniture placements, `11` rooftop outdoor zones, `117` signature placements, `landmark_site: true`, `sun_arc: "plot"`, updated `start_view`, and all `5` floor archetypes. |
| **5** | Re-read live production target and export current state | **PASS** | Read-only export saved to [pb644b45f7d_prepromotion_readback.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/phase6/pb644b45f7d_prepromotion_readback.json): `pb644b45f7d` remains `revision: 80`, SHA-256 `82a04ed175ba19cfe6d0f673f020b467a05b4597fa2736c6962910af3ce2e5ee` (`100%` identical to baseline export). `main` (`rev 2647`), `p26e3877b1c` (`rev 41`), and `locate_plan` (`"p26e3877b1c"`) verified unchanged. |
| **6** | Create and verify fresh full HA backup before any write | **NOT RUN (STOPPED BEFORE WRITE)** | Promotion halted cleanly before any production mutation (`0` writes to production, `0` new projects or revisions created). |

---

## 2. Official API & Schema Readiness Note (Once Integration Is Deployed)

Inspection of [websocket.py](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/custom_components/neonplan3d/websocket.py) (`ws_save_building`, `ws_history_snapshot`, `ws_plans_update`) confirms the supported application API **can** safely update existing project `pb644b45f7d` in place without creating duplicates:
- `neonplan3d/history/snapshot` (`{"plan": "pb644b45f7d"}`) records a rollback restore point before updating.
- `neonplan3d/building/save` (`{"plan": "pb644b45f7d", "building": <staging_pd5670f5a05.building>, "base_revision": 80}`) atomically validates `BUILDING_SCHEMA`, preserves project identity `pb644b45f7d`, and bumps `revision: 80 -> 81` (`stale_plan` guard enforced).
- Protected projects `main`, `p26e3877b1c`, and `locate_plan` are untouched by `ws_save_building`.

---

## 3. Exact Blocker & Required Steps to Unblock

This environment cannot publish or push the Phase 6 integration release to GitHub `ismail-devmaster/domolux-neonplan3d` (`gh` CLI is not installed and `git ls-remote origin` fails with `/etc/ssh/ssh_config.d/20-systemd-ssh-proxy.conf` / missing SSH auth).

To complete Phase 6 production promotion safely:
1. **Bump version & build Phase 6 integration release** from `feature/domolux-phase-6-iconic-landmark` (e.g., bump `manifest.json` from `4.0.3` -> `4.0.4`, rebuild frontend bundles + `neonplan3d.zip` cleanly so `version` uniquely distinguishes Phase 6 from Phase 3.1 `4.0.3`).
2. **Publish `v4.0.4` release on `ismail-devmaster/domolux-neonplan3d`** (triggers `.github/workflows/release.yml` or attaches `neonplan3d.zip`).
3. **Install the update on production Home Assistant (`192.168.100.92:8123`) via HACS (`update.neonplan_3d_update_2`) and restart HA Core** so both backend `BUILDING_SCHEMA` and `/neonplan3d_static/neonplan3d-3d.js` run Phase 6 cleanly. *(Do **not** install `update.neonplan_3d_update` from `Mastershort/neonplan3d`, which is upstream without Domolux Phase 6 features.)*
4. **Re-run promotion** once Preconditions 1–3 pass: create a fresh HA full backup, snapshot `pb644b45f7d`, call `neonplan3d/building/save` on `pb644b45f7d` (`base_revision: 80`) with live `pd5670f5a05` (`rev 11`), verify readback & `main`/`p26e3877b1c` untouched, and capture live production screenshots.
