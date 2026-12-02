# DOMOLUX PHASE 6 — PRODUCTION RELEASE ENGINEERING REPORT (`v4.0.4`)

- **Date:** December 2, 2026
- **Final Release Version:** **`4.0.4`** *(tag `v4.0.4`)*
- **Source Branch / Commit Resumed From:** `feature/domolux-phase-6-iconic-landmark` (`39af3c96`)
- **Isolated Release Branch:** `feature/domolux-phase-6-production-release`
- **Production Target Protected (Unmodified):** `http://192.168.100.92:8123` (`pb644b45f7d` rev `80`, `main` rev `2647`, `p26e3877b1c` rev `41`, `locate_plan: "p26e3877b1c"`)
- **Staging Reference Protected (Unmodified):** `pd5670f5a05` (`http://127.0.0.1:8125`, rev `11`)

---

## 1. Release Artifacts & Checksums

- **Release Archive:** [neonplan3d-4.0.4.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.4.zip)
  - **File Count:** `96` files (`__pycache__` excluded, matching `.github/workflows/release.yml`)
  - **Size:** `9,685,912` bytes
  - **SHA-256:** `3c94e8ba2b9bdba4b536c95a045c147f58b35844857732a854ac1f7e4770e4b3`
- **Release Manifest:** [release_manifest_4.0.4.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/release_manifest_4.0.4.json)
- **Trusted Signed Asset Pack (Unaltered):** [domolux_signature_assets_phase_2_4.signed.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack) (`key=d08c59237e4f`, payload SHA-256 `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`)

### Version & Bundle Hash Comparison vs Pre-Phase-6 Production (`v4.0.3`)

| Component | Live Production `v4.0.3` SHA-256 / Value | Release `v4.0.4` SHA-256 / Value | Status |
|---|---|---|---|
| `manifest.json` | `"4.0.3"` | **`"4.0.4"`** (`f686c2c6...`) | **Strictly > `4.0.3`** |
| `frontend/neonplan3d.js` | `610f8f2e1af45270cf1fa79da8df2e6d0cdc2a47cd1e453979543b9922809bf0` | **`d33b57ea4de40e50a14283e173f3d15739abc35568e0538a9db5c27c1a7bbab9`** (`799,499` B / `780.8 KB`, budget `870 KB`) | **Changed + embeds `"4.0.4"`** |
| `frontend/neonplan3d-3d.js` | `3133cba8f1db4cd4cd824957acce56edb5cda6d3d9838576a438e92d452ce05b` | **`84ebc5651e8eb78406a3de03b85e7458faf8344b602ad302c7a6783dbc233bd1`** (`968,370` B / `945.7 KB`, budget `965 KB`) | **Changed + Phase 6 active** |
| `frontend/neonplan3d-editor.js` | — | **`ff4116a02f311c7d7ad3b4fdb57ed58468c5f17bd1df5413df7153ebdc658638`** (`1,182,410` B / `1154.7 KB`, budget `1160 KB`) | **Within budget + embeds `"4.0.4"`** |
| `schema.py` | Pre-Phase-6 | **`d7ad323e874071f0dab79351ba931b6c2ead8568731225030e590f8571e5c55d`** (`70,205` B) | **`landmark_site` & `archetype`** |

---

## 2. Phase 6 Implementation Included & Verified

- [landmark-site.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/landmark-site.ts): stepped basalt/limestone podium, dual reflecting pools, V-strut cantilevered entrance skylight canopy, `DOMOLUX` monolith totem, East Guest/EV + West Executive drop-off parking, `8` `pushLoft` vehicles, `24` shade trees & cypresses, benches, bollards.
- [facade-envelopes.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/facade-envelopes.ts): opening-clear `extractExteriorSpans` + `buildFloorFacadeEnvelope` for all `5` archetypes (`clinic_travertine`, `studio_timber_steel`, `domolux_monolith`, `law_colonnade`, `rooftop_sky_resort`), cantilevered L3 exoskeleton, acoustic HVAC chiller louver bay (`roof_ac_1..4`), and upgraded pergolas.
- [presentation-materials.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/presentation-materials.ts), [sun-arc.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/sun-arc.ts), [viewer3d.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/viewer3d.ts): differentiated `oak`, `tiles`, `stone`, `concrete` PBR fallbacks, expanded `sunArcFrame`, `PCFSoftShadowMap` shadows, twilight sky/lighting sync, and GPU geometry/texture/material disposal.
- [schema.py](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/custom_components/neonplan3d/schema.py) & [model.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/model.ts): optional `landmark_site`, `sun_arc`, and `archetype` fields.

---

## 3. Verification Suite Summary

| Suite / Check | Outcome |
|---|---|
| `cd frontend && npm run typecheck` (`tsc --noEmit`) | **PASS (`0` errors)** |
| `cd frontend && npm test` | **PASS (`754 / 754`, `5` suites, `0` failed, `0` skipped)** |
| `cd frontend && npm run build` | **PASS (`12 / 12` bundles within budget, zero old-WebView hazards)** |
| `node --test tests/phase_*.test.ts` | **PASS (`34 / 34`, includes [phase_6_release_qualification.test.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_6_release_qualification.test.ts))** |
| `/tmp/neonplan_pytest/bin/pytest -q` | **PASS (`168 / 168` in `19.75s`)** |
| `python3 -m py_compile custom_components/neonplan3d/*.py` | **PASS (`0` errors)** |
| `python3 tools/domolux_guard.py` | **PASS (`4` keys, `d08c59237e4f` intact, manifest `4.0.4`, clean secret scan)** |
| `node tools/verify_production_promotion_package.mjs --signed-pack ...` | **PASS (`SIGNED PACK VERIFIED`)** |
| Extracted archive check (`node --check` on `11` `.js` bundles + `py_compile`) | **PASS (`SYNTAX_OK` on all `11` bundles & Python files)** |

---

## 4. GitHub PR & Release Publication Instructions (`ismail-devmaster/domolux-neonplan3d`)

Because authenticated GitHub push / `gh` CLI access is unavailable in this environment, execute from a machine with push rights to `git@github.com:ismail-devmaster/domolux-neonplan3d.git`:

1. **Push the release branch and open PR into `main`:**
   ```bash
   git push -u origin feature/domolux-phase-6-production-release
   gh pr create --repo ismail-devmaster/domolux-neonplan3d \
     --base main \
     --head feature/domolux-phase-6-production-release \
     --title "Release v4.0.4 — DOMOLUX Phase 6 Iconic Landmark & Five-World Architecture" \
     --body "Prepares NeonPlan 3D v4.0.4 with Phase 6 landmark_site, five-world facade envelopes, upgraded PBR materials, PCFSoftShadowMap lighting, twilight sky sync, and updated bundles."
   ```
2. **Merge the PR to `main` (ensure CI workflows `CI` and `Domolux Guard` pass).**
3. **Create GitHub Release `v4.0.4` on `main`:**
   ```bash
   git checkout main && git pull --ff-only origin main
   git tag v4.0.4
   git push origin v4.0.4
   cp artifacts/domolux_headquarters/release/neonplan3d-4.0.4.zip /tmp/neonplan3d.zip
   gh release create v4.0.4 /tmp/neonplan3d.zip \
     --repo ismail-devmaster/domolux-neonplan3d \
     --title "v4.0.4 — DOMOLUX Phase 6 Landmark Architecture" \
     --notes-file CHANGELOG.md
   rm -f /tmp/neonplan3d.zip
   ```
   *(Note: `.github/workflows/release.yml` validates tag `v4.0.4` matches `manifest.json` `"4.0.4"` and preserves `neonplan3d.zip` if already attached, or builds and uploads it automatically if omitted.)*
4. **Update Production Home Assistant (`http://192.168.100.92:8123`):**
   - Update **`update.neonplan_3d_update_2`** (`ismail-devmaster/domolux-neonplan3d` via HACS) to **`v4.0.4`** (do **not** install `update.neonplan_3d_update` from upstream `Mastershort/neonplan3d`), restart Home Assistant Core, confirm matching `4.0.4` frontend/backend version, and only then execute controlled promotion of `pd5670f5a05` -> `pb644b45f7d`.
