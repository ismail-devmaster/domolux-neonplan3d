# DOMOLUX PRODUCTION SIGNING & DEPLOYMENT EXECUTION RECORD

- **Status:** **`COMPLETED & VERIFIED IN PRODUCTION`**
- **Signing Key ID:** `d08c59237e4f` (`DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`)
- **Production Integration Entry:** `01M86J0QAPN9D1BVJ9N16EF1XV` (`neonplan3d` `v4.0.3`)
- **Deployed Production Plan ID:** `pb644b45f7d` (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, `revision: 1`)

---

## 1. Authorized Ed25519 Pack Signing & Cryptographic Verification

Signed the frozen `51,525`-byte canonical payload (`SHA-256: 23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`) using the repository's configured Ed25519 key interface (`tools/fp3dpack.py sign`) without ever reading, printing, or exposing key bytes:

- **Canonical Payload:** [domolux_signature_assets_phase_2_4.canonical.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json)
- **Signed Archive Artifact:** [domolux_signature_assets_phase_2_4.signed.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack) (`SHA-256`: `f6f50d9ae3b3c5711b40c74d446a47a59be5edba42d4a2b240d9b35f78f82b45`)
- **Dual Cryptographic Verification:**
  - Node Ed25519 verifier: `node tools/verify_production_promotion_package.mjs --signed-pack artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack` -> **VERIFIED** (`key=d08c59237e4f`).
  - Python production trust verifier (`packs.verify_pack`): **VERIFIED** (`domolux.signature_assets_phase_2_4`, `items=20`, `sig_key=d08c59237e4f`).
- **Staging Dry Run:** Imported cleanly into `domolux-ha-test` (`http://127.0.0.1:8125`) via `neonplan3d/packs/import`, verified `20` items in `packs/list` and live `packs/subscribe` event delivery.

---

## 2. Production `4.0.3` Runtime Verification (`192.168.100.92:8123`)

- HACS custom integration `ismail-devmaster/domolux-neonplan3d` is installed at `v4.0.3` (`update.neonplan_3d_update_2`: `installed: "v4.0.3"`, HA Core booted `2026-12-01 17:39:35`).
- Live `neonplan3d/building/get` confirmed backend `"version": "4.0.3"`.
- Live HTTP checks confirmed `neonplan3d.js`, `neonplan3d-3d.js`, and `neonplan3d-editor.js` match local `4.0.3` SHA-256 checksums `1:1`, and all `12/12` PBR texture maps under `/neonplan3d_static/textures/*.png` serve HTTP `200` byte-for-byte identical to the repository.

---

## 3. Executed Production Promotion Sequence

1. **Fresh Production Full Backup (`aaee7690`):** Created `Domolux HQ Pre-Promotion 2026-12-02` (`1,107,363,840` bytes, `0` failed addons/folders/agents) and confirmed `state: "idle"` before any write.
2. **Signed Pack Import:** Imported `domolux.signature_assets_phase_2_4` (`20` items) via `neonplan3d/packs/import`; live `neonplan3d/packs/list` confirmed `104 -> 105` total packs.
3. **Independent Plan Creation:** Created `"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"` (`pb644b45f7d`, `revision: 1`) from `domolux_hq_master_building.json` via `neonplan3d/plans/create` (`22 -> 23` active plans out of `50`), and confirmed readback counts (`5/37/66/260/11`, `117` signature placements, `presentation_tier: true`).
4. **Live Production Viewer Validation:** Opened `pb644b45f7d` in `http://192.168.100.92:8123/neonplan3d` via Chromium (`versionGap: null`, `phase24PackItems: 20`, `unresolvedSigAssets: []`, `12/12` PBR HTTP `200`), captured `6` verification screenshots under `artifacts/domolux_headquarters/production_captures/`, and confirmed protected plans `main` (`rev 2647`) and `p26e3877b1c` (`rev 41`) untouched.
