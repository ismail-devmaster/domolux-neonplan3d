# DOMOLUX Phase 6 + 7 + 8 (+ 9) Production Compatibility — NeonPlan 3D v4.0.6

**Production:** `http://192.168.100.92:8123` (location "Domolux", Home Assistant `2026.12.0`,
time zone Africa/Algiers) — accessed **read-only** throughout release preparation.
Readback captured at `2026-12-23T15:27:17Z`; raw record:
`artifacts/domolux_headquarters/migration/production_pb644b45f7d_rev81_readonly_baseline.json`
(475,673 bytes, sha256 `86f48c6b…1801`).

---

## 1. Production baseline (as found, untouched)

| Object | Revision | Integration version | Canonical building sha256 |
|---|---|---|---|
| HQ plan `pb644b45f7d` (**promotion target**) | **81** | 4.0.5 | `0fc7a242774cb7f321e4b6ea8a9762b0316bc299123e420e9e8390420578c273` |
| `main` (protected, must not change) | 2647 | 4.0.5 | `83252d7069b9a51e9e4946f9eb86dfd9216c0cdc45f61af2ef8090e316df7f29` |
| `p26e3877b1c` = `locate_plan` (protected) | 41 | 4.0.5 | `2ab832825f7f7fa6e536900f0d0622fc5148b98eae3f70ccc09947ea5673124c` |

- **23 plans** total; HQ plan = 5 floors, 37 rooms.
- Served bundles are **v4.0.5**: `neonplan3d.js` `f9d43727…d0a7` (799,729 B),
  `neonplan3d-3d.js` `0abcce77…2d02` (974,162 B), `neonplan3d-editor.js` `4e42896a…90ff` (1,182,410 B).
- **105 packs** imported, including `domolux.signature_assets_phase_2_4` (20 items).

**Key finding:** the production HQ building (`0fc7a242…`) is **byte-identical** to the staging
Phase 6 plan `pd5670f5a05` rev 11. Phases 7/8/9 project data were never promoted — production is
exactly one full promotion behind the cumulative staging project.

## 2. Compatibility matrix

| Dimension | Finding | Verdict |
|---|---|---|
| Backend schema | Phase 6 added only `landmark_site` + floor `archetype` (`schema.py`), already present in production 4.0.5. Phases 7/8/9 added **zero** `.py` files; `new_in_4_0_6: []` | ✅ compatible |
| Data fields used by promoted project | `variant`, `finish`, `wall_colors`, `floor_material`, `archetype`, `landmark_site`, `presentation_tier`, `sun_arc` — all supported by production 4.0.5 backend | ✅ compatible |
| Packs / signature assets | Source references only `pack:domolux.signature_assets_phase_2_4:*` (117 placements, identical in source & target); already imported in production. `new_pack_dependencies: []`, `new_signed_assets: []`, `signing_required: false`, trusted keys unchanged | ✅ no action |
| Frontend features needed for correct display | Phase 6 `landmark-site.ts` / `facade-envelopes.ts` / `sun-arc.ts`; Phase 7 `furniture.ts` (14 variants, `stairs_u`) + `looks.ts`/`panel.ts` (`cozy`); Phase 8 `signage3d.ts` + envelope rework + `effectiveExplode`; Phase 9 `presentation/*` shell | ⚠️ **requires v4.0.6 bundles** |
| Version skew if data promoted before code | Data itself loads on 4.0.5 (no unknown fields), but signage, sealed envelopes, stacked default, cozy auto-default and the exterior shell would not render → misleading acceptance state | ⚠️ **install code first** |
| Version skew if code installed before data | v4.0.6 renders production's Phase-6-only building correctly (Phase 6 content is a subset); `versionGap` stays `null` because manifest/bundle versions match | ✅ safe intermediate state |
| HACS / zip install | `hacs.json` has `zip_release: true`, `filename: neonplan3d.zip`; CI attaches the zip on release publish | ✅ standard path |
| Tag ↔ manifest guard | `release.yml` fails the workflow if tag ≠ manifest version; `4.0.6` = `4.0.6` | ✅ passes |
| Protected objects | `main`, `p26e3877b1c`, `locate_plan = p26e3877b1c` excluded from the promotion; `unrelated_plans_touched: []` | ✅ by design |
| Rollback safety | Full read-only baseline of rev 81 captured; single-writer in-place save; see rollback plan | ✅ recoverable |

## 3. Recommended promotion order (do not reorder)

1. **Publish** `v4.0.6` on GitHub (CI attaches `neonplan3d.zip`).
2. **Install the code** in production via HACS or the release zip → restart HA → verify
   `frontendVersion`/`backendVersion` = `4.0.6`, `versionGap: null`. Production data is untouched
   by this step and still renders correctly (Phase 6 subset).
3. **Promote the data** with the single in-place save documented in
   `PHASE_6_7_8_MIGRATION_AND_ROLLBACK.md` (`base_revision = 81`, target `pb644b45f7d`).
4. **Verify** against `PHASE_6_7_8_STAGING_ACCEPTANCE.md` criteria (sha256 of the saved building
   must equal `6a561f74…e8a2`, Level 3 = 162 items, floor 0 = "Dental Clinic").

Reversing steps 2 and 3 is *tolerable* but produces a transient Phase-6-only visual state;
never promote data to a pre-4.0.6 code base if you want the acceptance captures to be meaningful.

## 4. What was explicitly NOT done to production

- No plan save/create/delete, no revision bump on any plan (all three revisions above are the
  values observed at readback).
- No pack import, no integration config write, no HA DB write, no helper/entity creation.
- No release installed, no bundle replaced, no `main`/`p26e3877b1c` read-modify-write.
- WebSocket access used the existing read-only client in `tools/domolux_bridge/src/ha-client.js`;
  no credentials or keys are present in any delivered document or artifact.

## 5. Residual risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Production changes between baseline capture and promotion (rev 81 → newer) | Low (single operator) | Re-read `revision` before saving; if ≠ 81, re-export and regenerate the diff (deterministic recompute documented in the manifest) |
| v4.0.6 bundles installed but data not yet promoted for a long period | Cosmetic only | Promotion is a single scripted save |
| GitHub credentials unavailable → release never published | **Currently true** | Exact publication steps in the release report §9; nothing is blocked in the artifacts themselves |
