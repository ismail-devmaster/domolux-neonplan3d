# DOMOLUX — FINAL RELEASE ENGINEERING REPORT
## NeonPlan 3D `v4.0.3` Compatibility Remediation, License Audit, Release Packaging & Staging Qualification

- **Date:** December 1, 2026
- **Release Branch:** `feature/domolux-phase-3-1-production-release` (branched from `82d3fd3a10463cd3cd08d0b64ddd25eea9f9d47f`)
- **Production Baseline:** Tag `v4.0.2.2b1` (`2781d5d0`, deployed on `01M86J0QAPN9D1BVJ9N16EF1XV` at `192.168.100.92:8123`)
- **New Release Version:** `4.0.3` (`custom_components/neonplan3d/manifest.json`)
- **Release Archive:** [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`9,680,228` bytes, `96` files, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`)

---

## 1. Production Baseline & Compatibility Findings

1. **Live Production Probe (`192.168.100.92:8123`):**
   - `ha_get_overview` / `ha_get_integration` / `ha_set_integration` confirmed ConfigEntry `01M86J0QAPN9D1BVJ9N16EF1XV` (`Domolux`, HA Core `2026.8.3`, HA OS `18.4`, Supervisor `2026.11.0`) reports `version: "4.0.2.2b1"`, but lacks `neonplan3d/packs/subscribe` in `ws_commands` and lacks `presentation_tier` in `p26e3877b1c` settings.
   - Direct HTTP check on `http://192.168.100.92:8123/neonplan3d_static/neonplan3d.js` returned `200`, while `http://192.168.100.92:8123/neonplan3d_static/textures/calacatta_diffuse.png` returned **`404`**, proving production runs the earlier `2781d5d0` build without PBR textures or `PresentationMaterialRegistry`.
2. **Critical `packs.py` Schema Defect Discovered & Remediated:**
   - Executing `packs.validate_payload()` inside staging Python (`domolux-ha-test`) against `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack` revealed a latent production failure:
     `PackError: needs_update: extra keys not allowed @ data['items'][0]['category']`
   - Inspection showed `domolux_signature_assets_phase_2_4.fp3dpack` uses `category` on `ITEM_SCHEMA` and `material` on `PART_SCHEMA` (for `PresentationMaterialRegistry` identifiers `oak_smoked`, `walnut_american`, `marble_calacatta`, `brass_brushed`), whereas `packs.py` did not yet declare `vol.Optional("category")` or `vol.Optional("material")`.
   - **Fix applied in `custom_components/neonplan3d/packs.py`:**
     - `PART_SCHEMA`: added `vol.Optional("material"): _ID`
     - `ITEM_SCHEMA`: added `vol.Optional("category"): _TEXT`
     - Preserved `PACK_PUBLIC_KEYS` (`d08c59237e4f`, etc.), `STUDIO_KEYS`, `canonical()`, `verify_pack()`, and `needs_update` rejection for unknown fields 100% unchanged.
   - **Verified on real HA Python (`domolux-ha-test`):**
     - `4.0.3` `packs.validate_payload` **PASSED** on `104/104` existing production packs AND on `20/20` items in `domolux_signature_assets_phase_2_4.fp3dpack`.
     - `4.0.3` `packs.verify_pack` **STILL REJECTED** the unsigned `domolux_signature_assets_phase_2_4.fp3dpack` with `bad_signature`.

---

## 2. Runtime Changes Included in Release `4.0.3`

Relative to production tag `v4.0.2.2b1` (`2781d5d0`):
- `custom_components/neonplan3d/manifest.json`: bumped `"version"` from `"4.0.2.2b1"` to `"4.0.3"` (`compareVersions("4.0.3", "4.0.2.2b1") > 0`).
- `custom_components/neonplan3d/const.py`, `storage.py`, `websocket.py`: added `SIGNAL_PACKS_UPDATED` and `neonplan3d/packs/subscribe` live WebSocket event stream.
- `custom_components/neonplan3d/schema.py`: added `OPENING_SCHEMA` optional `pack`/`pack_asset` and `SETTINGS_SCHEMA` optional `presentation_tier`.
- `custom_components/neonplan3d/packs.py`: added optional `material` (`PART_SCHEMA`) and `category` (`ITEM_SCHEMA`).
- `custom_components/neonplan3d/frontend/`: rebuilt all JS bundles with `__FP3D_VERSION__ = "4.0.3"` (all 12 bundle size budgets passing), including `PresentationMaterialRegistry`, `texture-loader.ts`, and all 12 `1024x1024` PBR PNG texture maps under `frontend/textures/`.
- `CHANGELOG.md` and `tools/domolux_guard.py`: updated release notes and expected version `4.0.3`.

---

## 3. Master Release Blocker C — License & Feature Authorization Audit

Inspection of `custom_components/neonplan3d/license.py`, `websocket.py`, `packs.py`, `frontend/src/features.ts`, and `frontend/src/viewer/viewer3d.ts` proves that `neonplan3d/license/get` returning `active: false` (`instance: "df9ff66fd5111370"`) does **not** block any mandatory headquarters capability:
- `license.active` governs only shop catalog refresh (`neonplan3d/license/refresh`) and shop-bound downloads (`neonplan3d/packs/install`).
- `neonplan3d/packs/import` (`ws_packs_import`), `neonplan3d/packs/subscribe`, `neonplan3d/plans/create`, `neonplan3d/building/save`, and `domolux.signature_assets_phase_2_4` (`features: []`, `instance: null`) perform zero shop-license checks.
- `PresentationMaterialRegistry` and `building.settings.presentation_tier` in `viewer3d.ts:1052` are completely ungated (no license or Pro-feature gate).
- All `104` existing Domolux packs in production operate normally with `license.active: false`.

---

## 4. Master Release Blocker A — External Signing Investigation

- Inspected `docs/audits/phase_2_4_2/EXTERNAL_SIGNING_HANDOFF.md`, `docs/domolux_headquarters/PRODUCTION_SIGNING_AND_DEPLOYMENT_HANDOFF.md`, `tools/shop/ms-np-sign.php`, `/home/ismabeast/domolux-ha-test/neonplan_staging_packs/`, and live `neonplan3d/license/get`.
- No automated external signing service is configured, no shop key is active, and `/home/ismabeast/domolux-ha-test/neonplan_staging_packs/` holds only the unsigned `228,192`-byte `domolux_signature_assets_phase_2_4.fp3dpack` (`UNSIGNED_LOCAL_DEVELOPMENT_BUILD`).
- Private signing key material was never searched, read, or accessed. Ed25519 verification remains strictly enforced.

---

## 5. Verification & Staging Qualification Results

| Check | Target / Command | Outcome |
|---|---|---|
| Frontend build & budgets | `cd frontend && npm run build` | **PASS** (all 12 bundles within budget, `4.0.3` embedded) |
| TypeScript typecheck | `cd frontend && npm run typecheck` | **PASS** (`0` errors) |
| Frontend unit suite | `cd frontend && npm test` | **750 / 750 PASS** |
| Phase integration & compat suite | `node --test tests/phase_*.test.ts` | **31 / 31 PASS** (includes `phase_3_1_release_compatibility.test.ts`) |
| Python syntax check | `python3 -m py_compile custom_components/neonplan3d/*.py` | **PASS** (`0` errors) |
| Python compatibility test suite | `/tmp/neonplan_pytest/bin/pytest -v tests/test_domolux_release_compat.py` | **4 / 4 PASS** (`1.04s`) |
| Full Python HA test suite | `/tmp/neonplan_pytest/bin/pytest -q` | **167 / 167 PASS** (`20.52s`, fixed latent Phase 2.2 `pack`/`pack_asset` default in `tests/test_init.py`) |
| Release archive verification | `neonplan3d-4.0.3.zip` (`96` files, `0` excluded/secret files, 1:1 disk parity) | **PASS** |
| Live staging deploy & restart | `domolux-ha-test` (`http://127.0.0.1:8125`) | **PASS** (`version: "4.0.3"`, `0` HA `neonplan3d` errors) |
| Staging WS & pack subscription | `tools/qualify_release_4_0_3_staging.mjs` | **PASS** (`domolux.foundation_desk_pilot` signed import + 2 live `packs/subscribe` events + removal; unsigned Phase 2.4 rejected with `bad_signature`) |
| Staging 12/12 PBR textures | HTTP GET `/neonplan3d_static/textures/*.png` | **12 / 12 HTTP 200** |
| Staging Chromium UI reopen | `http://127.0.0.1:8125/neonplan3d` (`padd70d65e8`) | **PASS** (`versionGap: null`, `floors: 5`, `presentationTier: true`, `0` console/page errors, [staging_4_0_3_reopened.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/staging_4_0_3_reopened.png)) |
| 104 prod packs + Phase 2.4 schema | `packs.validate_payload` inside `domolux-ha-test` | **PASS** (`104/104` prod packs + `20/20` Phase 2.4 items) |

Note on `tools/domolux_guard.py`: `check_public_keys()` and `check_manifest()` (`4.0.3`) pass; `check_secrets()` continues to flag a pre-existing documentation literal in `docs/audits/phase_2_3_1/PHASE_2_3_1_PACK_SECURITY.md` (untouched historical audit file).

---

## 6. Remaining External Dependency

Only **Blocker A (Gate G05)** prevents live production deployment: obtaining the authorized Ed25519 signature for key `d08c59237e4f` over the `51,525`-byte canonical payload (`SHA-256`: `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`), followed by deploying `neonplan3d-4.0.3.zip` and running the post-unblock production import & viewer acceptance sequence.
