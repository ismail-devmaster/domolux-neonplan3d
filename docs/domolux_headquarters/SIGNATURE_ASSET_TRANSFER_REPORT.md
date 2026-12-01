# DOMOLUX Phase 3.0 — Signature Asset Transfer & Validation Report

## 1. Frozen Phase 2.4.2 Package Identity & Integrity

The frozen 20-asset package produced by Phase 2.4.2 was inspected and verified prior to staging transfer with zero byte modifications:

| Field | Verified Value |
| --- | --- |
| Source Package Path | [domolux_signature_assets_phase_2_4.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack) |
| Staging Copy Path | `/home/ismabeast/domolux-ha-test/neonplan_staging_packs/domolux_signature_assets_phase_2_4.fp3dpack` |
| File Size | `228,192` bytes (`100%` byte-for-byte parity in staging copy) |
| File SHA-256 | `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7` |
| Canonical Payload Size / SHA-256 | `51,525` bytes / `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2` |
| Pack ID & Version | `domolux.signature_assets_phase_2_4` (`20` items) |
| Key Fingerprint | `d08c59237e4f` |
| Cryptographic Signature Field | `UNSIGNED_LOCAL_DEVELOPMENT_BUILD` |
| Distribution Gate Status | `BLOCKED_PENDING_EXTERNAL_AUTHORITY` |

---

## 2. Home Assistant Core Signature Gate Verification

Consistent with Phase 2.4.2 and Phase 3.0 security rules, **no signature check or key check was bypassed or modified** in `custom_components/neonplan3d/packs.py`.

1. Attempted live WS import (`neonplan3d/packs/import`) against isolated staging Home Assistant (`ws://127.0.0.1:8125/api/websocket`).
2. Staging Home Assistant Core rejected the unsigned payload as designed:
   ```json
   {"code": "bad_signature", "message": "bad_signature"}
   ```
3. Confirms production security invariant remains airtight until the external private-key custodian signs the frozen payload (`d08c59237e4f`).

---

## 3. Supported Unsigned Development Import & Live Viewer Validation

Using the repository's supported local development path ([preview/index.html](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/preview/index.html), lines `344-352`) paired with the exact built component assets in `custom_components/neonplan3d/frontend/`, automated script [validate_phase_3_0_assets.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/validate_phase_3_0_assets.mjs) validated every one of the 20 assets individually and together:

- **Import & Registration:** `20/20` assets imported and listed via `neonplan3d/packs/list` under pack `domolux.signature_assets_phase_2_4`.
- **Console Errors:** `0` JavaScript errors.
- **Texture Pipeline (`12/12` HTTP `200`):** All Calacatta marble, American walnut, smoked oak, and brushed brass diffuse/roughness/normal maps loaded cleanly.
- **Physical PBR Material Resolution:** `pbr_brushed_brass`, `pbr_smoked_oak`, `pbr_american_walnut`, and `pbr_calacatta_marble` resolved cleanly across the batched furniture mesh (`furnMesh`) and lamp mesh (`lampMesh`).
- **Geometry Check (20-Asset Gallery):** `furnMeshStoredTris = 6,930` (unclipped) and `9,562` (at `1.4 m` cut), `lampMeshStoredTris = 2,536` (`2,184` fixture triangles + `352` ceiling glow mesh triangles).
- **Visual Captures:** Saved `20` individual close-ups (`asset_01_*.png` through `asset_20_*.png`), `catalog_all_20_overview_unclipped.png`, `catalog_all_20_cut140.png`, `pbr_materials_and_lighting_closeup.png`, and machine-readable verification data [asset_validation_results.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/asset_validation/asset_validation_results.json).
