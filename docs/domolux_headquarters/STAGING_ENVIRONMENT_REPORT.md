# DOMOLUX Phase 3.0 — Staging Environment Report

## 1. Purpose & Production Isolation Boundary

This report documents the isolated staging environment provisioned for **DOMOLUX Phase 3.0 — Master Architectural Construction**. All development, integration testing, and persistence verification were strictly separated from the live production Home Assistant instance.

| Attribute | Production Environment (Untouched) | Isolated Staging Environment (`domolux-ha-test`) |
| --- | --- | --- |
| Endpoint | `http://192.168.100.92:8123` | `http://127.0.0.1:8125` |
| Runtime | Remote Home Assistant host | Docker `ghcr.io/home-assistant/home-assistant:2026.8.3` |
| Container / Host Data | Production storage | Local bind `/home/ismabeast/domolux-ha-test` |
| NeonPlan 3D Version | Production deployment | `4.0.2.2b1` (`96` files via `scripts/deploy.mjs`) |
| Protected Plans | `main` (Revision `2647`), `p26e3877b1c` (Revision `41`) | Separate `.storage`: `main` (Revision `0`, empty), new HQ project `padd70d65e8` |
| Write Policy | Strictly read-only inspection only (`0` mutations) | Authorized staging development target |

---

## 2. Provisioning & Deployment Steps Executed

1. **Docker Staging Container Creation:**
   - Provisioned isolated container `domolux-ha-test` mapped exclusively to loopback `127.0.0.1:8125`.
   - Mounted `/home/ismabeast/domolux-ha-test` as `/config`.
2. **Integration Deployment:**
   - Executed official repository deployment script:
     ```bash
     NEONPLAN_DEPLOY_TARGET=/home/ismabeast/domolux-ha-test/custom_components/neonplan3d node scripts/deploy.mjs
     ```
   - Verified `96` component and frontend assets deployed cleanly (`custom_components/neonplan3d`, integration version `4.0.2.2b1`).
3. **Onboarding & ConfigEntry Registration:**
   - Created isolated staging administrator `staging_admin` (local container credentials only).
   - Registered `NeonPlan 3D` integration ConfigEntry `01M8RG87945MZAQ145Z7CPD2HZ` via Home Assistant's config flow API (`/api/config/config_entries/flow`).
   - Verified isolated plan index via `neonplan3d/plans/list` (`main` empty at Revision `0`).

---

## 3. Project Lifecycle & Restart Persistence Verification

Using [deploy_and_persist_hq_staging.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/deploy_and_persist_hq_staging.mjs):

1. Created and persisted the independent architectural project (`DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS`, ID `padd70d65e8`, icon `🏢`) via `neonplan3d/plans/create` and `neonplan3d/building/save` without disturbing `main` (`revision: 0`, `0` floors, `0` rooms).
2. Exported a full WebSocket backup (`neonplan3d/backup/export`) to [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json) and building state to [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json).
3. Executed `docker restart domolux-ha-test` and waited for Home Assistant WebSocket availability.
4. Verified identical building structure, revision parity (`saved_revision == post_restart_revision`), 5 floors, 37 rooms, 66 openings, 262 furniture items, 11 outdoor areas, and 20 placed signature asset IDs post-restart.
5. Reopened `http://127.0.0.1:8125/neonplan3d` in real Chromium with `staging_admin` authentication, switched to plan `padd70d65e8`, and captured [ha_staging_project_reopened.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/ha_staging_project_reopened.png).

---

## 4. Production Non-Interference & Honest Signing Status Note

- Production `192.168.100.92:8123` (`main` Revision `2647`, `p26e3877b1c` Revision `41`) was never modified at any point.
- Inside Home Assistant Core (`domolux-ha-test`), `custom_components/neonplan3d/packs.py` enforces Ed25519 signature verification unconditionally; unsigned `pack:domolux.signature_assets_phase_2_4:*` references are stored intact in the building JSON schema while rendering in Home Assistant Core as schematic placeholders until externally signed. Full PBR visual qualification of the exact persisted JSON with the 20 unsigned assets loaded is executed through the repository's supported developer preview (`preview/index.html`).
