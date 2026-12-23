# DOMOLUX Phase 6 + 7 + 8 (+ 9) Feature Inventory — NeonPlan 3D v4.0.6

Complete file-level inventory of what each phase contributes to the consolidated `4.0.6` build.
Sources: `git show --stat` on each phase commit, `git diff` against the Phase 5 baseline, and
`tests/` / `frontend/src/` tree inspection. Nothing listed here was dropped from the release.

---

## 1. Backend (Python) impact by phase

| Phase | `.py` files touched | Detail |
|---|---|---|
| Phase 6 (`bb59684a`) | **1** | `custom_components/neonplan3d/schema.py` (+15): adds optional `landmark_site` (settings) and per-floor `archetype`; `tests/test_domolux_release_compat.py` (+26) guards the fields |
| Phase 7 (`b7a68a55`) | **0** | frontend + staging project data only |
| Phase 8 (`bcf86b25`) | **0** | frontend + staging project data only |
| Phase 9 (`30672e1a`) | **0** | frontend only |
| Release engineering (`e70a7d07`, this cycle) | **2** | `manifest.json` version → `4.0.6`; `tools/domolux_guard.py` `EXPECTED_RELEASE_VERSION` → `4.0.6` |

Consequence: **no new backend schema field is introduced by Phases 7/8/9**, and the only Phase 6
fields (`archetype`, `landmark_site`) already ship in the production `4.0.5` build. The migration
therefore needs no schema upgrade step.

## 2. Phase 6 — Iconic landmark & five-world architecture

Commit `bb59684a` · release `e5e250f4` (v4.0.4) · data promoted in `5c62f018`

**New source files**
- `frontend/src/viewer/landmark-site.ts` (658 lines) — podium plinths, reflecting pools, entrance
  canopy, `DOMOLUX` monolith totem, parking courts, vehicles, trees, benches, bollards
  (`landmark_site`, `buildLandmarkSiteGroup`)
- `frontend/src/viewer/facade-envelopes.ts` (619 lines) — per-floor `archetype` envelopes
  (`resolveFloorArchetype`, `buildFloorFacadeEnvelope`), opening-clear spans, rooftop resort
- `frontend/src/viewer/landmark-architecture.test.ts` (92 lines)

**Modified**
- `frontend/src/model.ts` (+11: `landmark_site` / `archetype` types)
- `frontend/src/viewer/presentation-materials.ts`, `sun-arc.ts`, `viewerpresentation`-adjacent
  `viewer3d.ts` (+114: `PCFSoftShadowMap`, twilight sync, GPU disposal)
- `custom_components/neonplan3d/schema.py` (+15)
- `site/import/neonplan-import.js`, all 8 shipped bundles rebuilt

**Evidence**: `PHASE_6_*` docs (7 files), `artifacts/domolux_headquarters/phase6/` (13 captures,
baseline export, staging plan), `tests/phase_6_release_qualification.test.ts`.

## 3. Phase 7 — Level 3 DOMOLUX flagship interior

Commit `b7a68a55` · release `e70a7d07` (v4.0.5)

**Modified source**
- `frontend/src/viewer/furniture.ts` (+228) — **14 procedural variants**: `desk`
  (`dev_dual`, `ceo_command`, `reception`), `table` (`boardroom`, `iot_bench`, `service_cart`),
  `tall_cabinet` (`server_rack`, `smart_locker`), `kitchen` (`espresso`), `tv_wall`
  (`whiteboard`, `pegboard`, `art`, `mirror`), `bed` (`daybed`); solid `stairs_u` balustrades
- `frontend/src/looks.ts` (+9) + `frontend/src/panel.ts` (+7) — `resolvePanelTheme`, automatic
  `cozy` default for `presentation_tier` + `landmark_site` buildings
- `frontend/src/viewer/viewer3d.ts`, all bundles rebuilt

**New tooling/tests**
- `tools/apply_phase7_level3_staging.mjs` (1000 lines), `tools/capture_phase7_level3_screenshots.mjs`
- `tools/qualify_release_4_0_5_staging.mjs`, `tests/phase_7_release_qualification.test.ts` (205)
- `tests/phase_7_level3_transformation.test.ts` (137)

**Data**: Level 3 rebuilt 86 → **162 furniture items** (84 modified / 78 added / 2 retired),
8 rooms modified; committed as `artifacts/domolux_headquarters/phase7/`.

## 4. Phase 8 — Contemporary exterior metamorphosis & 3D signage

Commit `bcf86b25`

**Modified source**
- `frontend/src/viewer/facade-envelopes.ts` (734 lines changed) — spandrel glass, shadow-gap
  flashings, curtain-wall mullions/transoms, glazed atrium spine, rainscreens, bronze micro-fins,
  Juliet balustrades, frit privacy glass, per-tenant envelopes
- `frontend/src/viewer/signage3d.ts` (+252, new module) — `pushExtrudedTenantSign`,
  `signReadAxis`: channel letters for `DENTAL CLINIC`, `POSITIVE AGENCY`, `DOMOLUX`, `LAW FIRM`,
  directory totem, tension-rod canopy, glazed vestibule
- `frontend/src/viewer/landmark-site.ts` (+173), `viewer3d.ts` (+11),
  `frontend/src/panel.ts` (+14: `effectiveExplode` stacked-landmark default)
- **No `.py` files.**

**New tooling/tests**
- `tools/capture_phase8_exterior_screenshots.mjs` (371), `tests/phase_8_exterior_metamorphosis.test.ts` (180)
- 14 screenshots + baseline/staging exports under `artifacts/domolux_headquarters/phase8/`
- 4 Phase 8 docs under `docs/domolux_headquarters/`

## 5. Phase 9 — Pure Three.js ArchViz shell (already committed before this cycle)

Commit `30672e1a`

**New source**
- `frontend/src/presentation/domoluxExteriorShell.ts` (989) — `domolux-exterior-shell`, dual-mode
- `frontend/src/presentation/domoluxProceduralMaterials.ts` (532) — deterministic procedural PBR
- `frontend/src/presentation/domoluxSignageBuilder.ts` (426) — beveled lightbox signage
- `frontend/src/presentation/domoluxEnvironment.ts` (85) — golden-hour PMREM IBL

**Modified**: `viewer3d.ts` (+110), `landmark-site.ts` (+110), `panel.ts` (+13), `view3d.ts`,
`editor.ts`, `i18n.ts`, `build.mjs`; `tests/phase_9_pure_threejs_archviz.test.ts` (146);
`tools/capture_phase9_archviz_screenshots.mjs` (383); 3 Phase 9 docs; 12 screenshots.
**No `.py` files.**

Phase 8 and Phase 9 staging project data are byte-identical (both
`6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2`) — Phase 9 added no data.

## 6. This cycle (release engineering, uncommitted at report time → committed on the release branch)

| File | Change |
|---|---|
| `custom_components/neonplan3d/manifest.json` | `4.0.5` → `4.0.6` |
| `tools/domolux_guard.py` | `EXPECTED_RELEASE_VERSION = "4.0.6"` |
| `tests/phase_7_release_qualification.test.ts` | version floor `>= 4.0.5`; HACS zip compared by disk version |
| `tests/phase_8_release_qualification.test.ts` | **new** — pins 4.0.6, zip/manifest/guard/changelog consistency (6 tests) |
| `tools/qualify_release_4_0_6_staging.mjs` | **new** — staging acceptance + 13 asserted captures |
| `CHANGELOG.md` | new `## 4.0.6` section |
| bundles ×3 | rebuilt with embedded `4.0.6` |
| `artifacts/domolux_headquarters/release/*` | 4.0.6 zip + manifest + qualification + captures |
| `artifacts/domolux_headquarters/migration/*` | 7-file migration package |

## 7. Dependency/pack inventory

- **New packs / signed assets required by this release: none.**
- Source project references only `pack:domolux.signature_assets_phase_2_4:*` — **117 placements,
  identical in source and target**; that pack is already imported in production (105 packs total,
  signature pack present, 20 items).
- Backend fields needed by the promoted data (`variant`, `finish`, `wall_colors`, `floor_material`,
  `archetype`, `landmark_site`, `presentation_tier`, `sun_arc`) are all supported by the production
  `4.0.5` backend; `new_in_4_0_6: []`.
- `assets_requiring_separate_signing: []`, `signing_required: false`, trusted keys unchanged.

Full machine-readable record: `artifacts/domolux_headquarters/migration/phase8_dependency_inventory.json`.
