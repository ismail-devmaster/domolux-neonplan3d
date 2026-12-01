# DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
## Production Promotion Report

- **Date:** December 1, 2026
- **Final Classification:** **BLOCKED** *(all safe pre-promotion verification, production protection, compatibility auditing, migration packaging, and signing handoff completed; production writes withheld per mandatory fail-closed release policy)*
- **Source Branch / Commit:** `feature/domolux-phase-3-0-headquarters-construction` (`82d3fd3a10463cd3cd08d0b64ddd25eea9f9d47f`)
- **Production Endpoint:** `http://192.168.100.92:8123` (`Domolux`, Home Assistant Core `2026.8.3`, HA OS `18.4`, Supervisor `2026.11.0`)
- **Production NeonPlan 3D ConfigEntry:** `01M86J0QAPN9D1BVJ9N16EF1XV` (state `loaded`, reported version `4.0.2.2b1`, instance fingerprint `df9ff66fd5111370`)

---

## 1. Executive Summary

An end-to-end pre-promotion engineering audit and package preparation was executed against the live **DOMOLUX** production Home Assistant instance (read-only via `home-assistant` MCP) and the Phase 3.0 staging artifacts.

Two verified external/compatibility gates prevent completing production deployment in this session without violating mandatory security and visual-fidelity requirements:

1. **BLOCKER-SIGNING-01 (Mandatory Security Gate G05 — `BLOCKED_PENDING_EXTERNAL_AUTHORITY`):**
   - The 20-asset package [domolux_signature_assets_phase_2_4.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack) (`228,192` bytes, SHA-256 `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7`) remains an unsigned local development build (`"sig": "UNSIGNED_LOCAL_DEVELOPMENT_BUILD"`).
   - Live query `neonplan3d/packs/list` on DOMOLUX production confirms `104` installed packs (all cryptographically verified `104/104` under key `d08c59237e4f`), and confirms `domolux.signature_assets_phase_2_4` is **not** installed.
   - Live query `neonplan3d/license/get` on DOMOLUX production confirms `active: false` (no shop key or automated signing route is configured).
   - Per Section 7.1, 7.2, 15, and 17 of the mandate, private keys were not searched or read, Ed25519 validation was not weakened or bypassed, the unsigned package was not imported into production, and no headquarters project with placeholder geometry was created in production.

2. **BLOCKER-COMPAT-02 (Integration Build Compatibility Gap — Gate G04):**
   - Although DOMOLUX production reports `version: "4.0.2.2b1"`, live inspection of `ha_get_integration(..., include_ws_commands=True)` and existing plan `p26e3877b1c` settings proved that production is running the earlier tagged release `v4.0.2.2b1` (`2781d5d0`), **not** the Phase 2.2/2.3/2.4 `custom_components/neonplan3d/` build present on `feature/domolux-phase-3-0-headquarters-construction` (`82d3fd3a`).
   - Specifically, production's `2781d5d0` deployment lacks:
     - `neonplan3d/packs/subscribe` WebSocket command (`const.py`, `storage.py`, `websocket.py`).
     - `SETTINGS_SCHEMA.presentation_tier` and `OPENING_SCHEMA.pack` / `pack_asset` (`schema.py`).
     - `PresentationMaterialRegistry`, batched PBR geometry/material resolution (`neonplan3d-3d.js`), and the 12 PBR PNG textures under `custom_components/neonplan3d/frontend/textures/`.
   - While `2781d5d0`'s `SETTINGS_SCHEMA` has `extra=vol.ALLOW_EXTRA` (so `presentation_tier: true` would not be rejected at save time), the `2781d5d0` frontend cannot load the 12 PBR textures or render Presentation Tier PBR materials (`pbr_calacatta_marble`, `pbr_american_walnut`, `pbr_smoked_oak`, `pbr_brushed_brass`). Therefore, a clean, versioned integration update of `custom_components/neonplan3d` will be required alongside the signed `.fp3dpack` at promotion time.

---

## 2. Acceptance Gates Status Matrix (G01–G18)

| Gate | Description | Status | Verified Evidence |
|---|---|---|---|
| **G01** | Source project identified and verified | **PASS** | `padd70d65e8` rev `5`, commit `82d3fd3a`, `domolux_hq_master_building.json` == `domolux_hq_master_backup.json` (`5` floors, `37` rooms, `66` openings, `260` furniture, `11` outdoor, `20` unique signature assets, `117` placements) |
| **G02** | Production identity independently confirmed | **PASS** | `ha_get_overview` (`location_name: "Domolux"`, `2026.8.3`) + `ha_get_system_health` (`192.168.100.92/24`, `Home Assistant OS 18.4`) + `01M86J0QAPN9D1BVJ9N16EF1XV` |
| **G03** | Verified production backup available | **PASS** | Snapshot `c781ca91` (`Full Backup 2026-12-01 10:22:28`, `2.66 GB`, `database_included: true`, 0 failures) + read-only `neonplan3d/backup/export` (SHA-256 `b51697e49d46a12356e442e0b9c4bfa918c3374bd85a0209b947f43995234f7c`) |
| **G04** | Integration and schema compatibility established | **BLOCKED (Delta Documented)** | Production `4.0.2.2b1` matches `2781d5d0` (missing `packs/subscribe`, `presentation_tier`, and `frontend/textures/`); requires verified integration update from Phase 3.0 release |
| **G05** | Signature package cryptographically trusted | **BLOCKED** | `domolux_signature_assets_phase_2_4.fp3dpack` fails Ed25519 verification (`UNSIGNED_LOCAL_DEVELOPMENT_BUILD`); key `d08c59237e4f` private authority offline/external |
| **G06** | All 20 unique signature assets accepted | **BLOCKED** | Pending G05; `validate_payload` passes all 20 items (`358` parts), `0` collisions with `104` existing production packs |
| **G07** | Material and texture dependencies resolve | **PARTIAL** | All `12/12` PNGs verified identical between `frontend/src/textures/` and `custom_components/neonplan3d/frontend/textures/`; blocked in live prod until G04 update |
| **G08** | New independent production project created | **WITHHELD** | Intentionally withheld per Section 7.2 & 15 (do not publish project with unresolved signature assets) |
| **G09** | All 5 levels and architectural data preserved | **WITHHELD (Verified in Package)** | Verified in `migration_manifest.json` and `domolux_hq_master_building.json`; awaiting G05/G04 |
| **G10** | All 260 furniture/lighting placements preserved | **WITHHELD (Verified in Package)** | `260/260` verified in source package; awaiting G05/G04 |
| **G11** | All 117 signature-asset placements resolve | **WITHHELD (Verified in Package)** | `117/117` placements resolve to `20/20` catalog IDs; awaiting G05 |
| **G12** | Rooftop and 11 zones preserved | **WITHHELD (Verified in Package)** | `floor_level_05_rooftop` (`2` rooms, `4` openings, `30` furniture, `11` outdoor structures) verified in package; awaiting G05/G04 |
| **G13** | Production project saved and reopened | **WITHHELD** | Pending G08 |
| **G14** | Actual production viewer passes visual inspection | **WITHHELD** | Pending G04, G05, G08, G13 |
| **G15** | No placeholder assets remain | **BLOCKED** | Pending G05 |
| **G16** | No critical migration-related runtime errors | **N/A (No Writes Performed)** | Production unaltered |
| **G17** | Protected production projects remain unchanged | **PASS** | `main` (`rev 2647`, `160` furn) and `p26e3877b1c` (`rev 41`, `291` furn) verified untouched (`0` writes) |
| **G18** | Evidence and final engineering report completed | **PASS** | All deliverables generated under `docs/domolux_headquarters/` and `artifacts/domolux_headquarters/promotion_package/` |

---

## 3. Verification & Automated Test Results Executed in This Session

All checks below were executed after final artifact creation:

| Check / Suite | Command | Result |
|---|---|---|
| Frontend unit & system tests | `cd frontend && npm test` | **750 / 750 PASS** (`0` fail, `0` skipped) |
| TypeScript typecheck | `cd frontend && npm run typecheck` (`tsc --noEmit`) | **PASS** (`0` errors) |
| Phase integration tests | `node --test tests/phase_*.test.ts` | **28 / 28 PASS** (`0` fail, `0` skipped) |
| Ed25519 verification of prod packs | Node `crypto.verify` on `neonplan3d/packs/list` (`104` packs) | **104 / 104 PASS** (`d08c59237e4f`) |
| Ed25519 verification of Phase 2.4 pack | Node `crypto.verify` on `domolux_signature_assets_phase_2_4.fp3dpack` | **`false` (Rejected as expected: `UNSIGNED_LOCAL_DEVELOPMENT_BUILD`)** |
| Pre-promotion package verifier | `node tools/verify_production_promotion_package.mjs` | **PASS** (canonical payload `51,525` B, `12/12` textures, `37` rooms, `66` openings, `260` furn, `117` sig placements) |

---

## 4. Environment Limitations Observed

- **Staging Container Isolation:** `docker ps -a` inside the execution sandbox returned `Cannot connect to the Docker daemon at unix:///var/run/docker.sock`, so live staging container `domolux-ha-test` (`http://127.0.0.1:8125`) was not queried directly from within the sandbox; staging state was verified from the committed Phase 3.0 exports ([domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json), [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json), and [ha_staging_deployment_result.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/ha_staging_deployment_result.json)).
- **Python Dependencies in System Python:** System `/usr/bin/python3` (`3.14.7`) lacks `voluptuous` and `cryptography`; pack schema and Ed25519 verification were executed via Node.js (`tests/phase_*.test.ts` and `tools/verify_production_promotion_package.mjs`).

---

## 5. Production Preservation Verification

Zero write operations were executed against DOMOLUX production (`0` WS mutations, `0` file deployments, `0` HA restarts):
- `main`: Revision `2647` (`1` floor, `8` rooms, `15` openings, `160` furniture), canonical building SHA-256 `c392b753db217f2ca31272c86ec68599f71685a29b46f4105ee806bb70044716`.
- `p26e3877b1c` (`DOMOLUX — SIGNATURE COMMERCIAL HEADQUARTERS`): Revision `41` (`5` floors, `35` rooms, `34` openings, `291` furniture), canonical building SHA-256 `0b4101c1d6acdf264ede1770ec4e822b39c6e7def99af8275e694e901fbebe5a`.

---

## 6. Phase 3.1 Execution Update (Release Engineering, License Audit & Staging Qualification)

Following the initial blocked audit above, a follow-up release-engineering and blocker-resolution pass was executed on isolated branch `feature/domolux-phase-3-1-production-release`:

1. **Blocker B Resolved (`4.0.3` Release Built & Staging-Qualified):**
   - Confirmed production `http://192.168.100.92:8123/neonplan3d_static/textures/calacatta_diffuse.png` returns HTTP `404` (confirming `2781d5d0` lacks PBR textures and `packs/subscribe`).
   - Discovered and fixed a latent `packs.py` schema defect: `domolux_signature_assets_phase_2_4.fp3dpack` items carry `category` and parts carry `material`, which previously failed `packs.validate_payload` with `PackError("needs_update", "extra keys not allowed @ data['items'][0]['category']")`. Added `vol.Optional("category"): _TEXT` and `vol.Optional("material"): _ID` in `packs.py` while keeping Ed25519 trust verification intact.
   - Bumped `manifest.json` to `4.0.3`, rebuilt frontend bundles (`npm run build`), built deterministic archive [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`96` files, `9,680,228` bytes, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`), and qualified the release live inside `domolux-ha-test` (`http://127.0.0.1:8125`) with `0` console/page/HA errors and `12/12` PBR texture HTTP `200`.
2. **Blocker C Resolved (License Proven Non-Blocking):**
   - Verified in `license.py`, `websocket.py`, `features.ts`, and `viewer3d.ts` that `license.active: false` (`df9ff66fd5111370`) does not gate `packs/import`, `packs/subscribe`, `plans/create`, `building/save`, or `presentation_tier`.
3. **Blocker A Remains Pending (`BLOCKED_PENDING_EXTERNAL_AUTHORITY`):**
   - Exhaustive search of `.github/workflows/`, `scripts/`, `tools/`, `tools/shop/`, `domolux/dist/`, and `/home/ismabeast/domolux-ha-test/neonplan_staging_packs/` confirmed no authorized signing service or signed `.fp3dpack` exists for key `d08c59237e4f`; `domolux-ha-test` (`4.0.3`) continues to reject the unsigned pack with `bad_signature`.
   - Executed the previously skipped Python test coverage in an isolated `requirements_test.txt` virtualenv: `pytest -v tests/test_domolux_release_compat.py` (`4/4 PASS`) and full `pytest -q` (`167/167 PASS` after fixing the stale `test_opening_fields_get_defaults` assertion in `tests/test_init.py`).
   - Production remains completely untouched (`main` rev `2647`, `p26e3877b1c` rev `41` verified with `0` production writes; note MCP transport `100.67.249.115:9584` refused connections at `16:21`/`16:35` while HA HTTP `192.168.100.92:8123/api/` remained up returning `401`). See [FINAL_RELEASE_ENGINEERING_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/FINAL_RELEASE_ENGINEERING_REPORT.md) and [PRODUCTION_ACCEPTANCE_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_ACCEPTANCE_REPORT.md).

