# DOMOLUX — FINAL RELEASE ENGINEERING REPORT
## NeonPlan 3D `v4.0.3` Compatibility Remediation, Authorized Signing, Production Deployment & Acceptance

- **Date:** December 2, 2026
- **Release Branch:** `feature/domolux-phase-3-1-production-release`
- **Production Integration:** ConfigEntry `01M86J0QAPN9D1BVJ9N16EF1XV` at `http://192.168.100.92:8123` (`Domolux`), now running **`v4.0.3`**
- **Release Archive:** [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`9,680,228` bytes, `96` files, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`)
- **Signed Phase 2.4 Asset Pack:** [domolux_signature_assets_phase_2_4.signed.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack) (`SHA-256: f6f50d9ae3b3c5711b40c74d446a47a59be5edba42d4a2b240d9b35f78f82b45`, key `d08c59237e4f`)
- **Live Promoted Production Project:** `pb644b45f7d` (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, `revision: 1`)

---

## 1. Compatibility & Schema Engineering (`v4.0.3`)

1. **`packs.py` Compatibility Fix:** Added `vol.Optional("material"): _ID` in `PART_SCHEMA` and `vol.Optional("category"): _TEXT` in `ITEM_SCHEMA` while keeping `PACK_PUBLIC_KEYS`, `STUDIO_KEYS`, `canonical()`, and `verify_pack()` strict Ed25519 validation unchanged.
2. **Release Assets & Runtime Parity:** Embedded `__FP3D_VERSION__ = "4.0.3"`, `neonplan3d/packs/subscribe`, `SETTINGS_SCHEMA.presentation_tier`, `PresentationMaterialRegistry`, and `12/12` `1024x1024` PBR PNG texture maps under `custom_components/neonplan3d/frontend/textures/`.
3. **Production Deployment Confirmed:** HACS `ismail-devmaster/domolux-neonplan3d` updated production (`01M86J0QAPN9D1BVJ9N16EF1XV`) to `v4.0.3`; live `neonplan3d/building/get` confirmed `"version": "4.0.3"`, JS bundles match local SHA-256 `1:1`, and all `12/12` PBR texture endpoints return HTTP `200`.

---

## 2. Stage 5 Blocker Resolution & Production Promotion

1. **Authorized Ed25519 Signing (`d08c59237e4f`):** Executed `tools/fp3dpack.py sign` against the canonical `51,525`-byte payload (`23efd3d7...`) and verified dual cryptographic validation (`tools/verify_production_promotion_package.mjs --signed-pack` and Python `packs.verify_pack()`).
2. **Staging Dry-Run Import:** Imported the signed `.fp3dpack` cleanly into `domolux-ha-test` (`http://127.0.0.1:8125`) via `neonplan3d/packs/import` (`20` items, live `packs/subscribe` event).
3. **Fresh Production Full Backup (`aaee7690`):** Created `Domolux HQ Pre-Promotion 2026-12-02` (`1,107,363,840` bytes, `0` failures) immediately before production writes.
4. **Live Pack Import & Project Creation:**
   - Imported `domolux.signature_assets_phase_2_4` (`20` items) into production (`104 -> 105` packs).
   - Created independent plan `pb644b45f7d` (`"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`, `5` floors, `37` rooms, `66` openings, `260` furniture, `11` outdoor structures, `117` signature placements, `presentation_tier: true`).
5. **Real Production Viewer Inspection & Protection Verification:**
   - Verified `pb644b45f7d` rendering across all 5 levels and whole-building view in `http://192.168.100.92:8123/neonplan3d` (`versionGap: null`, `unresolvedSigAssets: []`, `12/12` PBR textures HTTP `200`, `0` HA Core `neonplan3d` log errors), with 6 captures saved in `artifacts/domolux_headquarters/production_captures/`.
   - Verified protected plans `main` (`rev 2647`) and `p26e3877b1c` (`rev 41`) untouched before and after promotion.
