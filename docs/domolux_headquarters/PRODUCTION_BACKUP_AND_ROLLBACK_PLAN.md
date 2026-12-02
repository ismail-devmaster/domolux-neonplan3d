# DOMOLUX PRODUCTION BACKUP & ROLLBACK EVIDENCE

---

## 1. Verified Pre-Promotion Production Backups

### 1.1 Fresh Pre-Promotion Full Snapshot (`Stage 5` — Created Immediately Before First Write)
Created via Home Assistant native `backup/generate` immediately prior to production pack import and project creation:

- **Backup ID:** `aaee7690`
- **Backup Name:** `Domolux HQ Pre-Promotion 2026-12-02`
- **Created Timestamp:** `2026-12-02T08:57:59.151984+01:00`
- **Home Assistant Version:** `2026.8.3`
- **Archive Size:** `1,107,363,840` bytes (`hassio.local`)
- **Contents:**
  - `homeassistant_included: true`
  - `database_included: true`
  - `folders`: `["media", "ssl", "addons/local", "share"]`
  - `failed_addons: []`, `failed_agent_ids: []`, `failed_folders: []`
- **Completion Verified:** Backup manager returned to `state: "idle"` (`14` total snapshots on host) before any write was sent to `neonplan3d`.

### 1.2 Earlier Verified Baseline Snapshot
- **Backup ID:** `c781ca91` (`Full Backup 2026-12-01 10:22:28`, `2,663,014,400` bytes, `homeassistant_included: true`, `database_included: true`)
- **Pre-Promotion `neonplan3d/backup/export` SHA-256:** `b51697e49d46a12356e442e0b9c4bfa918c3374bd85a0209b947f43995234f7c` (`22` active plans, `104` installed packs)
- **Protected Plan Checksums Verified Pre- and Post-Write on `4.0.3`:**
  - `main`: Revision `2647` (`1` floor, `8` rooms, `15` openings, `160` furniture), canonical SHA-256 `92f7887e111f7f650afb9400461c05a042331390dea3249921240549a48a319a`
  - `p26e3877b1c` (`DOMOLUX — SIGNATURE COMMERCIAL HEADQUARTERS`): Revision `41` (`5` floors, `35` rooms, `34` openings, `291` furniture), canonical SHA-256 `4613847e721ce7f506fb50c919da2a951cfd096dac547ae21b73f34fa896d5fd`

---

## 2. Targeted Rollback Procedures (Post-Deployment)

1. **Rollback of newly created headquarters plan only (`pb644b45f7d`):**
   - Call `neonplan3d/plans/delete` with `{"plan": "pb644b45f7d"}` to isolate/move the new project without affecting `main` (`rev 2647`), `p26e3877b1c` (`rev 41`), or `locate_plan`.
2. **Rollback of Phase 2.4 signature asset pack only (`domolux.signature_assets_phase_2_4`):**
   - Call `neonplan3d/packs/remove` with `{"pack_id": "domolux.signature_assets_phase_2_4"}`, preserving all `104` original packs.
3. **Full HAOS System Recovery (last resort):**
   - Restore snapshot `aaee7690` (`Domolux HQ Pre-Promotion 2026-12-02`) from Home Assistant Backups to revert to the exact pre-promotion production state.
