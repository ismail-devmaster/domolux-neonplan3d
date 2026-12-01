# DOMOLUX PRODUCTION SIGNING & DEPLOYMENT HANDOFF

- **Status:** `BLOCKED_PENDING_EXTERNAL_AUTHORITY` (G05) + `INTEGRATION_COMPATIBILITY_UPDATE_REQUIRED` (G04)
- **Signing Key ID:** `d08c59237e4f` (`DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`)

---

## 1. External Signing Handoff Package (G05)

The exact canonical payload ready for offline Ed25519 signing by the authorized custodian of key `d08c59237e4f` has been extracted and verified:

- **Canonical Payload File:** [domolux_signature_assets_phase_2_4.canonical.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json)
- **Canonical Payload Size:** `51,525` bytes
- **Canonical Payload SHA-256:** `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`
- **Source Package Archive:** [domolux_signature_assets_phase_2_4.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack) (`228,192` bytes, SHA-256 `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7`)

### Expected Signed Artifact Contract

The custodian signs the `51,525`-byte canonical payload using Ed25519 key `d08c59237e4f` (matching [EXTERNAL_SIGNING_HANDOFF.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_4_2/EXTERNAL_SIGNING_HANDOFF.md)) and produces a signed `.fp3dpack` JSON with:
- `"payload"`: exact `51,525`-byte canonical payload (`instance: null` or bound to `df9ff66fd5111370`, `licensee: null` or licensee string)
- `"signature"`: `{"key": "d08c59237e4f", "sig": "<base64_64_byte_ed25519_sig>"}`

Once returned, verify cryptographically before touching production:
```bash
node tools/verify_production_promotion_package.mjs --signed-pack <path_to_signed.fp3dpack>
```

---

## 2. Required Production Integration Compatibility Step (G04 — Release `4.0.3` Ready)

Production (`01M86J0QAPN9D1BVJ9N16EF1XV`) currently runs `v4.0.2.2b1` (`2781d5d0`), which was verified via HTTP `404` on `/neonplan3d_static/textures/calacatta_diffuse.png` to lack `neonplan3d/packs/subscribe`, `SETTINGS_SCHEMA.presentation_tier`, `PresentationMaterialRegistry`, and the 12 PBR PNGs. Additionally, `packs.py` required optional `category` and `material` fields so the Phase 2.4 pack passes `validate_payload()` after signing.

Release **`4.0.3`** is built and staging-qualified:
- **Release Archive:** [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`96` files, `9,680,228` bytes, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`)
- **Pre-deployment Steps (once signed `.fp3dpack` is verified):**
  1. Take a fresh full production backup via `ha_manage_backup(scope="snapshot", action="create")`.
  2. Extract/deploy `neonplan3d-4.0.3.zip` to DOMOLUX's `custom_components/neonplan3d/` via the supported deployment target and restart Home Assistant Core (`ha_restart`).
  3. Confirm `neonplan3d/building/get` reports `"version": "4.0.3"`, `neonplan3d/packs/subscribe` is registered, and `/neonplan3d_static/textures/calacatta_diffuse.png` returns HTTP `200`.

---

## 3. Post-Unblock Production Promotion Sequence

1. Import the verified signed pack via `neonplan3d/packs/import` and confirm `neonplan3d/packs/list` returns `domolux.signature_assets_phase_2_4` (`20` items).
2. Create the new independent plan via `neonplan3d/plans/create` with:
   - `name`: `"DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS"`
   - `icon`: `"🏢"`
   - `building`: exact contents of [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json)
3. Read back via `neonplan3d/building/get`, verify revision & `5/37/66/260/11/20/117` counts, reopen `http://192.168.100.92:8123/neonplan3d` in Chromium, verify all 20 signature assets render without placeholders and all 12 PBR textures return `200`, capture production screenshots, and verify `main` (`rev 2647`) and `p26e3877b1c` (`rev 41`) remain unchanged.
