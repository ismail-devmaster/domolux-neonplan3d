# DOMOLUX PHASE 7 — NEONPLAN 3D v4.0.5 RELEASE ENGINEERING & QUALIFICATION REPORT

- **Date:** December 3, 2026
- **Release Version:** **`4.0.5`** (supersedes `4.0.4`)
- **Release Branch:** `feature/domolux-phase-7-level3-interior`
- **Base Implementation Commit:** `b7a68a55` (descends from Phase 6 release `e5e250f4` / `5c62f018`, merge-base `e5e250f4`)
- **HACS Release Archive:** [neonplan3d.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d.zip) (identical copy at [neonplan3d-4.0.5.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.5.zip))
- **File Manifest:** [release_manifest_4.0.5.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/release_manifest_4.0.5.json)

---

## 1. Stage-by-Stage Delivery Status Matrix

| Stage | Status | Details |
|---|---|---|
| **Source Implementation (Phase 6 + Phase 7)** | **COMPLETE** | Retains 100% of Phase 6 landmark/archetype features (`4.0.4`) and includes all `14` Phase 7 procedural furniture variants, solid metallic `stairs_u` balustrades, and automatic `"cozy"` landmark default (`resolvePanelTheme`). |
| **Release Build (`v4.0.5`)** | **COMPLETE** | Bumped `manifest.json`, `CHANGELOG.md`, `tools/domolux_guard.py`; rebuilt all `12` bundles; packed clean `96`-file HACS `neonplan3d.zip` (`9,687,682` B, SHA-256 `78bf01549c6d4689df60054b8d384d7dbb75b2b29e4db494f9a91d5ba6b881bb`). |
| **Staging Qualification (`127.0.0.1:8125`)** | **COMPLETE** | Deployed `v4.0.5` to `domolux-ha-test`; verified `p519ad6c344` (`rev 3`, `162` L3 items) with `backendVersion: "4.0.5"`, `frontendVersion: "4.0.5"`, `versionGap: null`, `"effectiveLook": "cozy"`, `12` PBR textures HTTP `200`, `0` console/page/HTTP/HA-log errors across `7` qualification screenshots. |
| **GitHub Release Publication** | **PENDING (Manual Publish Required)** | No GitHub push credentials / SSH keys are configured in this environment (`git push --dry-run` prompts interactively for username). No GitHub Release `v4.0.5` exists yet. |
| **Real Production Deployment (`192.168.100.92:8123`)** | **NOT YET PERFORMED** | Production remains strictly untouched (`pb644b45f7d` rev `81`, `v4.0.4`; `main` rev `2647`; `p26e3877b1c` rev `41`; `23` plans). Ready for promotion after `v4.0.5` release install via HACS. |

---

## 2. Phase 6 Retention & Phase 7 Feature Completeness

### 2.1 Retained Phase 6 Implementation
Verified both in source trees (`frontend/src/viewer/`, `custom_components/neonplan3d/schema.py`) and inside the compiled archived `frontend/neonplan3d-3d.js`:
- `landmark_site`, `buildLandmarkSiteGroup`, `buildFloorFacadeEnvelope`, `sun_arc`, `PCFSoftShadowMap`, `presKeyLight`, `DOMOLUX` monolith & lighting, twilight synchronization, GPU resource disposal
- All `5` floor archetypes (`clinic_travertine`, `studio_timber_steel`, `domolux_monolith`, `law_colonnade`, `rooftop_sky_resort`), reflecting pools, EV/executive parking & `pushLoft` vehicles, trees/cypresses, and rooftop pergolas/chillers.

### 2.2 Included Phase 7 Enhancements & Fixes
- **All `14` Procedural Variants ([frontend/src/viewer/furniture.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/furniture.ts)):**
  - `desk`: `dev_dual`, `ceo_command`, `reception`
  - `table`: `boardroom`, `service_cart`, `iot_bench`
  - `tall_cabinet`: `server_rack`, `smart_locker`
  - `kitchen`: `espresso`
  - `tv_wall`: `whiteboard`, `pegboard`, `art`, `mirror` (with `screenRectUnmirrored` suppressing OLED TV screen glow emission whenever `f.variant` is set, preventing fallback to glowing black TVs)
  - `bed`: `daybed`
- **Solid Brushed-Metal `stairs_u` Balustrades ([frontend/src/viewer/furniture.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/furniture.ts)):** Replaced wireframe handrail segments with solid `C.metal` stanchions & rail bars rising above flight elevation.
- **Automatic Natural `"cozy"` Default ([frontend/src/looks.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/looks.ts), [frontend/src/panel.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/panel.ts)):** Extracted `resolvePanelTheme(hasThemePref, savedTheme, settings)` so buildings with `presentation_tier && landmark_site` automatically open in `"cozy"` (`natural: true`) until a user explicitly saves another preference.

---

## 3. Release Artifact Integrity & Bundle Hashes (`4.0.5`)

- **Archive Files:** `artifacts/domolux_headquarters/release/neonplan3d-4.0.5.zip` & `artifacts/domolux_headquarters/release/neonplan3d.zip`
- **Archive Size:** `9,687,682` bytes (`96` files; `__pycache__`, `.pyc`, `.pem`, `.key`, `.env`, `deploy.local.json` excluded)
- **Archive SHA-256:** `78bf01549c6d4689df60054b8d384d7dbb75b2b29e4db494f9a91d5ba6b881bb`
- **Manifest Version Matches:** `custom_components/neonplan3d/manifest.json` `"4.0.5"` == archived `manifest.json` `"4.0.5"` == `tools/domolux_guard.py` `EXPECTED_RELEASE_VERSION = "4.0.5"`
- **Key Bundle Size & SHA-256 Comparison (`v4.0.4` → `v4.0.5`):**
  - `frontend/neonplan3d.js`: `799,729` B (`+230` B vs `v4.0.4`), SHA-256 `f9d4372732e5fb986e5553940e318e668fe2e3c31e5bfa6bc425db4f69f5d0a7` (embeds `"4.0.5"` & `resolvePanelTheme`)
  - `frontend/neonplan3d-3d.js`: `974,162` B (`+5,792` B vs `v4.0.4`), SHA-256 `0abcce77c21eb272fa015e597a4272eb8e519da36b3c74a890745bb964c92d02` (embeds all Phase 6 landmark features + all `14` Phase 7 variants & solid `stairs_u` balustrades)
  - `frontend/neonplan3d-editor.js`: `1,182,410` B, SHA-256 `4e42896ada24ac56d6b2d8d7cc771b1723324cde06f4caa1e70595b70a0f90ff` (embeds `"4.0.5"`)
- **Trusted Security State Preserved:** Domolux Ed25519 key `d08c59237e4f` intact alongside all `3` upstream keys (`4` total); Phase 2.4 signed pack verifies cleanly.

---

## 4. Verification & Staging Qualification Results

| Check / Suite | Result |
|---|---|
| `cd frontend && npm run typecheck` | **PASS** (`0` TS errors) |
| `cd frontend && npm run build` | **PASS** (`12 / 12` bundles within budget) |
| `cd frontend && npm test` | **PASS** (`754 / 754`, `fail: 0`) |
| `node --test tests/phase_*.test.ts` | **PASS** (`41 / 41`, including [phase_7_release_qualification.test.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_7_release_qualification.test.ts)) |
| `/tmp/neonplan_pytest/bin/pytest -q` | **PASS** (`168 / 168`) |
| `python3 -m py_compile custom_components/neonplan3d/*.py && python3 tools/domolux_guard.py` | **PASS** (`manifest 4.0.5`, `4` keys verified, secret scan clean) |
| `node tools/qualify_release_4_0_5_staging.mjs` (`http://127.0.0.1:8125`, `p519ad6c344` rev `3`) | **PASS** (`backendVersion: "4.0.5"`, `frontendVersion: "4.0.5"`, `versionGap: null`, `effectiveLook: "cozy"`, `landmarkSite: true`, `12` PBR textures HTTP `200`, `0` console/page/HTTP/HA-log errors) |

### Staging Qualification Captures (`artifacts/domolux_headquarters/release/v4_0_5_staging_captures/`)
1. [01_v405_cozy_reception_stairs_balustrades.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/01_v405_cozy_reception_stairs_balustrades.png) — Cozy default (`v4.0.5`), sculpted `reception` counter, solid metallic `stairs_u` balustrades
2. [02_v405_tech_lab_dev_iot_rack_wb.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/02_v405_tech_lab_dev_iot_rack_wb.png) — Tech Lab (`4× dev_dual`, `iot_bench`, `pegboard`, `whiteboard`, `server_rack`, `smart_locker`)
3. [03_v405_ceo_command_art_and_lounge.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/03_v405_ceo_command_art_and_lounge.png) — Executive Office (`ceo_command`, lounge, `art`)
4. [04_v405_boardroom_table_cart_wb.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/04_v405_boardroom_table_cart_wb.png) — Boardroom (`boardroom` table, `service_cart`, `whiteboard`)
5. [05_v405_hospitality_espresso_and_rest_suite.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/05_v405_hospitality_espresso_and_rest_suite.png) — Hospitality Bar (`espresso` station, smart fridge, tasting island, lounge)
6. [06_v405_rest_suite_daybed_mirror_art.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/06_v405_rest_suite_daybed_mirror_art.png) — Private Rest Suite (`daybed`, `mirror`, `art`, pouf, plant)
7. [07_v405_phase6_landmark_exterior_rooftop.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/v4_0_5_staging_captures/07_v405_phase6_landmark_exterior_rooftop.png) — Complete Phase 6 5-level landmark exterior, parking, pools, greenery, exoskeletons & rooftop

---

## 5. Manual GitHub Publication & Production Rollout Steps

Run from a machine with GitHub push rights to `ismail-devmaster/domolux-neonplan3d`:

```bash
git push -u origin feature/domolux-phase-7-level3-interior
gh pr create --repo ismail-devmaster/domolux-neonplan3d \
  --base main \
  --head feature/domolux-phase-7-level3-interior \
  --title "Release v4.0.5 — DOMOLUX Phase 7 Level 3 Studio Variants & Cozy Landmark Default" \
  --body "Adds 14 procedural interior variants, solid metallic stairs_u balustrades, automatic cozy default for landmark buildings, and full Phase 6 landmark preservation."
```

After merging to `main`:

```bash
git checkout main && git pull --ff-only origin main
git tag v4.0.5
git push origin v4.0.5
cp artifacts/domolux_headquarters/release/neonplan3d.zip /tmp/neonplan3d.zip
gh release create v4.0.5 /tmp/neonplan3d.zip \
  --repo ismail-devmaster/domolux-neonplan3d \
  --title "v4.0.5 — DOMOLUX Phase 7 Level 3 & Landmark Release" \
  --notes-file CHANGELOG.md
rm -f /tmp/neonplan3d.zip
```

Then on production Home Assistant (`http://192.168.100.92:8123`):
1. Update **`update.neonplan_3d_update_2`** via HACS to **`v4.0.5`** and restart HA Core (do not install `update.neonplan_3d_update`).
2. Once `backendVersion === "4.0.5"` and `frontendVersion === "4.0.5"` are verified live, create a fresh full HA backup + snapshot `pb644b45f7d`, promote `p519ad6c344` (`floors[2]` only) onto `pb644b45f7d` (`base_revision: 81`), and verify in production Chromium.
