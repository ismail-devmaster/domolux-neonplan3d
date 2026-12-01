# DOMOLUX PRODUCTION BACKUP & ROLLBACK EVIDENCE

---

## 1. Verified Pre-Promotion Production Backups

### 1.1 Home Assistant Full Snapshot Backup
Queried via `home-assistant` MCP (`ha_manage_backup(scope="snapshot", action="list")`):

- **Backup ID:** `c781ca91`
- **Backup Name:** `Full Backup 2026-12-01 10:22:28`
- **Created Timestamp:** `2026-12-01T09:22:28.830005+00:00` (`10:22:28+01:00`)
- **Home Assistant Version:** `2026.8.3`
- **Archive Size:** `2,663,014,400` bytes (`hassio.local`)
- **Contents:**
  - `homeassistant_included: true`
  - `database_included: true`
  - `folders`: `["share", "addons/local", "ssl", "media"]`
  - `addons`: `14` installed apps (Zigbee2MQTT, Mosquitto, Tailscale, Cloudflared, Samba, SSH, Whisper, Piper, etc.)
- **Health Check:** `failed_addons: []`, `failed_agent_ids: []`, `failed_folders: []`, backup manager `state: idle` (re-verified at `15:58 UTC+1` via `ha_manage_backup`).
- **Restore-Readiness Scope:** Metadata, file size (`2,663,014,400` bytes), database inclusion (`true`), and zero agent/app/folder errors were verified via Supervisor API. **An actual full HAOS restore rehearsal was NOT executed** (no disposable HAOS VM was available, and restoring over live production is prohibited); per operational policy, create a fresh full snapshot immediately before the first production write once G05 is unblocked.
- **Previous Automatic Backup Also Present:** `a8f48def` (`2026-11-30T05:29:02+01:00`, `2,489,794,560` bytes).

### 1.2 Pre-Promotion NeonPlan 3D State Export
Queried read-only via `ha_set_integration(entry_id="01M86J0QAPN9D1BVJ9N16EF1XV", ws_command="neonplan3d/backup/export")`:

- **Format:** `neonplan3d-backup` v2
- **Canonical Export SHA-256:** `b51697e49d46a12356e442e0b9c4bfa918c3374bd85a0209b947f43995234f7c`
- **Active Plans:** `22` (`main` + `21` additional plans)
- **Installed Packs:** `104` (all signed with key `d08c59237e4f`, `104/104` verified)
- **Protected Baselines:**
  - `main`: Revision `2647`, `1` floor, `8` rooms, `15` openings, `160` furniture, canonical SHA-256 `c392b753db217f2ca31272c86ec68599f71685a29b46f4105ee806bb70044716`
  - `p26e3877b1c` (`DOMOLUX — SIGNATURE COMMERCIAL HEADQUARTERS`): Revision `41`, `5` floors, `35` rooms, `34` openings, `291` furniture, canonical SHA-256 `0b4101c1d6acdf264ede1770ec4e822b39c6e7def99af8275e694e901fbebe5a`

---

## 2. Rollback Procedure (For Post-Unblock Promotion Execution)

Because zero writes were performed in this session, no rollback is currently needed. When the promotion is executed after resolving Gate G05 and Gate G04:

1. **If only the newly created headquarters plan (`<new_plan_id>`) is invalid:**
   - Remove only the new plan via `neonplan3d/plans/delete` (`{"plan": "<new_plan_id>"}`), which moves it to the bin without touching `main`, `p26e3877b1c`, or any other existing plan.
   - Re-verify `neonplan3d/plans/list` and `neonplan3d/building/get` for `main` and `p26e3877b1c` match their recorded SHA-256 checksums.
2. **If the `domolux.signature_assets_phase_2_4` pack caused an issue (and is not used by other plans):**
   - Remove only that pack via `neonplan3d/packs/remove` (`{"pack_id": "domolux.signature_assets_phase_2_4"}`), leaving all `104` pre-existing Domolux packs untouched.
3. **If the `custom_components/neonplan3d` integration update caused regressions:**
   - Re-deploy the prior `v4.0.2.2b1` (`2781d5d0`) `custom_components/neonplan3d/` files and restart Home Assistant Core via the supported service, or as a last-resort full recovery (only with explicit user confirmation), restore snapshot `c781ca91`.
