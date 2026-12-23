# PHASE 6/7/8 CONSOLIDATED RELEASE — EVIDENCE INDEX (v4.0.6)

Date: 2026-12-23
Release: NeonPlan 3D **4.0.6** / tag `v4.0.6`
Branch: `feature/domolux-phase-6-7-8-consolidated-release` (HEAD `30672e1a`)

All paths are relative to the repository root unless stated. SHA-256 values were computed on
2026-12-23 from the committed working tree. This index contains **no secrets, keys, or tokens**.

---

## 1. Deliverable documents (7)

Under `docs/domolux_headquarters/`:

| # | Document | Purpose |
|---|---|---|
| 1 | `CONSOLIDATED_PHASE_6_7_8_RELEASE_REPORT.md` | Master release report: scope, gates, publication steps (§9), final classification (§10) |
| 2 | `PHASE_6_7_8_FEATURE_INVENTORY.md` | Every feature shipped across Phase 6 + 7 + 8 (+ committed Phase 9) |
| 3 | `PHASE_6_7_8_PRODUCTION_COMPATIBILITY.md` | Compatibility of the release with production DOMOLUX |
| 4 | `PHASE_6_7_8_SOURCE_TO_TARGET_MANIFEST.md` | Source (staging) → target (production) changeset manifest |
| 5 | `PHASE_6_7_8_MIGRATION_AND_ROLLBACK.md` | Deterministic migration package usage + rollback procedure |
| 6 | `PHASE_6_7_8_STAGING_ACCEPTANCE.md` | Staging qualification results, 13 asserted captures, perf/error data |
| 7 | `PHASE_6_7_8_EVIDENCE_INDEX.md` | This file |

SHA-256 of documents 1–5 (as written before this index):

| Document | sha256 |
|---|---|
| `CONSOLIDATED_PHASE_6_7_8_RELEASE_REPORT.md` | `b1b6af158796f940cc191309a4ac87581b22190588986a1093f0b7203cf72d04` |
| `PHASE_6_7_8_FEATURE_INVENTORY.md` | `6dad2e288d8dfb3935bd4b70317faa93f26ef5c09e8db2a4daa875e0cfdc72d5` |
| `PHASE_6_7_8_PRODUCTION_COMPATIBILITY.md` | `5b4bf78a46c61cdcc30caec68810269bc2eb135831f287a56533aea6d8e0bc78` |
| `PHASE_6_7_8_SOURCE_TO_TARGET_MANIFEST.md` | `d47746de8f878eeb907e6a8aef866e49e686f8c025e1e9062928b6510c42e509` |
| `PHASE_6_7_8_MIGRATION_AND_ROLLBACK.md` | `80ba2e47cbd377e5b9303219a0356ea6c2d864c118e0322757205062102f8e8c` |

(Hashes for documents 6 and 7 are self-referential and therefore omitted; compute them with
`sha256sum docs/domolux_headquarters/PHASE_6_7_8_STAGING_ACCEPTANCE.md docs/domolux_headquarters/PHASE_6_7_8_EVIDENCE_INDEX.md`
after checkout.)

---

## 2. Release artifacts

Under `artifacts/domolux_headquarters/release/`:

| Artifact | Size | sha256 |
|---|---|---|
| `neonplan3d-4.0.6.zip` (integration zip to attach to the GitHub release) | 9,708,433 B (96 files) | `18016f77d2ae95eaad6463c9e85cbb37a860cc57a433002e42c7bc0deb8324d9` |
| `neonplan3d.zip` (byte-identical working-tree copy) | 9,708,433 B | `18016f77d2ae95eaad6463c9e85cbb37a860cc57a433002e42c7bc0deb8324d9` |
| `release_manifest_4.0.6.json` | 14,687 B | `88ec433f6391493580fd9f30534d4923dc6a7899834fe23ff62b15dab57a92f5` |
| `staging_4_0_6_qualification.json` (final PASS run, 2026-12-23T16:10:34Z) | 5,175 B | `01bcf74cd066efa4d96267aad54e31f97adea54410d6b3c4881e8bc0d519c61c` |
| `v4_0_6_staging_captures/` (13 PNGs) | see §4 | see §4 |

Prior-release artifacts intentionally retained (required by existing tests — do not delete):
`neonplan3d-4.0.3/4.0.4/4.0.5.zip`, `release_manifest_4.0.3/4.0.4/4.0.5.json`,
`staging_4_0_3/4_0_5_qualification.json`.

---

## 3. Migration package (deterministic)

Under `artifacts/domolux_headquarters/migration/`:

| File | Size | sha256 |
|---|---|---|
| `source_to_target_manifest.json` | 2,950 B | `335d4b8303be8700901a4b27900f44b55df8f091bb841fff5dabb6866072fd25` |
| `source_to_target_diff_nodes.json` (1,281 nodes) | 133,544 B | `36069f2d7c7b6aca55984f8f6df4f0ff949f02a2e2f16b9ef8bf39fa6a2479cc` |
| `staging_p4f02888302_rev25_full_export.json` (authoritative source export) | 601,605 B | `1f2fcd958d84f6970284434da2ec19d9d271a7c5e7fd9976322a2d9427d4a8f0` |
| `production_pb644b45f7d_rev81_readonly_baseline.json` (read-only target baseline) | 475,673 B | `86f48c6baa2ce9cc271fb6fc254adf13f3258f3c276e385cb904bfa077641801` |
| `entity_inventory.json` | 9,850 B | `136d9f0d40117cda02b852d74d2d925c1631ddba228adce39dd06337aaf530c0` |
| `phase8_dependency_inventory.json` | 2,332 B | `0cacd8e9e088a1d835d92f61607257a6903f0b9d8a0b459d3b6781de286e0433` |
| `artifact_sha256_report.json` | 1,012 B | `6b96833b8449264c1603e8c7543c8308e72dfdfe83bf44d17fc387a83ee45404` |

Key migration facts (details in `PHASE_6_7_8_MIGRATION_AND_ROLLBACK.md`):

- Source: staging plan `p4f02888302` rev **25**, building sha
  `6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2` (Phase 8/9 data
  byte-identical to the accepted state).
- Target baseline: production plan `pb644b45f7d` rev **81**, building sha
  `0fc7a242774cb7f321e4b6ea8a9762b0316bc299123e420e9e8390420578c273` (== staging Phase 6 plan
  `pd5670f5a05`).
- Diff: **1,281 nodes**, confined to `/floors[2]` (1,280) + `/floors[0]/name` (1); diff sha256
  `b9e1c071646cc9dcdce6dd2d1abe9a0d38d4c62e6fe0937d4567064957dad4cc`.
- Promotion = in-place save with `base_revision=81` (optimistic concurrency; no blind overwrite).

---

## 4. Staging captures (13)

Under `artifacts/domolux_headquarters/release/v4_0_6_staging_captures/`:

| # | File | sha256 |
|---|---|---|
| 01 | `01_full_landmark_site_hero.png` | `00d9a9be0e34f73c2ecbdc46dc6bb75ae86387273ab4543669d2827a7a601bf2` |
| 02 | `02_ground_parking_and_landscape.png` | `c09b0f0f9d64c803eee93f57b356aa1c3bc6f996738c5cfe3eaf967ce646e8dd` |
| 03 | `03_entrance_plaza_and_reflecting_pools.png` | `08e090fef2638df3682cbde8826941932d5084145facd9c145c54432333cefa5` |
| 04 | `04_all_five_floors_stacked_elevation.png` | `251fa51d313f21ac6d395d614c2700832006755e59036e1fff4fd73747054ee5` |
| 05 | `05_floors_apart_five_worlds.png` | `18a337b56fb79da4e97ae724fdd2359a3106cd70ba54542e7d45ebc8244d21d9` |
| 06 | `06_level3_domolux_phase7_interior.png` | `096fd02daa135a1dffb2a1ce23fbff271fd12de73c31caf9172c70635fd356b2` |
| 07 | `07_level3_tech_lab_variants.png` | `03f530dc805b2b064819fbb06e76f1249c8b996a9af1e8d404dca7e7a2c4daa2` |
| 08 | `08_level3_ceo_executive_office.png` | `dea73ddd4f0f27ccf33f4376d29408aaf8d316aa8add510013aa88dff9296c92` |
| 09 | `09_level3_flagship_boardroom.png` (new, split from old 08) | `ba04a563b58b9b7161736f995e979d2ae345222ad91b8426275951cc37ca9299` |
| 10 | `10_rooftop_terrace_and_crown.png` | `231bd88b595374ccf2fdaff14c465bf24860e9d6d566a18a17c8f15de17b1cd4` |
| 11 | `11_facade_and_signage_macro.png` | `628b4545aad0f0393e6deb102f6f9f55b368855a196508f54fa041241f2e547f` |
| 12 | `12_twilight_illumination.png` | `3a6ac447069aaa72f5e9d4b3e6781fbefcd5579df8d6dcbde46c24dc0885bb53` |
| 13 | `13_plaza_eye_level_totem_and_vestibule.png` | `cbda4c399debd34e70ed2883446d6d6b130c2f097f8cb9abdcfe28f7e649a6df` |

All 13 verified pairwise distinct (pixel-diff matrix; closest pair mean abs diff 0.42) and
state-verified (floor tab / shell pill cyan-highlight probes match recorded state).

---

## 5. Code / configuration changes in this release

| Path | Change |
|---|---|
| `custom_components/neonplan3d/manifest.json` | version → `4.0.6` |
| `custom_components/neonplan3d/frontend/neonplan3d.js` | rebuilt bundle (4.0.6) |
| `custom_components/neonplan3d/frontend/neonplan3d-editor.js` | rebuilt bundle (4.0.6) |
| `tools/domolux_guard.py` | `EXPECTED_RELEASE_VERSION = "4.0.6"` |
| `CHANGELOG.md` | `## 4.0.6` section |
| `tests/phase_7_release_qualification.test.ts` | updated expectation to 4.0.6 |
| `tests/phase_8_release_qualification.test.ts` | **new** — 4.0.6 release qualification gate |
| `tools/qualify_release_4_0_6_staging.mjs` | **new** — staging acceptance script with per-capture assertions, 13 captures |
| `artifacts/domolux_headquarters/release/neonplan3d.zip` | rebuilt (4.0.6) |
| `artifacts/domolux_headquarters/release/neonplan3d-4.0.6.zip` | **new** |
| `artifacts/domolux_headquarters/release/release_manifest_4_0.6.json` | **new** |
| `artifacts/domolux_headquarters/release/staging_4_0_6_qualification.json` | **new** |
| `artifacts/domolux_headquarters/release/v4_0_6_staging_captures/` | **new** (13 PNGs) |
| `artifacts/domolux_headquarters/migration/` | **new** (7-file migration package) |
| `docs/domolux_headquarters/PHASE_6_7_8_*.md` + `CONSOLIDATED_*.md` | **new** (7 documents) |

Prior phases are fully preserved: Phase 8 `bcf86b25` and Phase 9 `30672e1a` are verified
ancestors of the release branch HEAD (`git merge-base --is-ancestor`), and no earlier phase
artifacts or tests were removed.

---

## 6. Test-gate evidence (re-run for this release)

| Gate | Command | Result |
|---|---|---|
| TypeScript typecheck | `npm run typecheck` | PASS (0 errors) |
| JS/TS test suite | `npm test` | 754 / 754 PASS |
| Bundle budgets | `npm run build` | 12 / 12 budgets PASS |
| Phase release tests | `node --test tests/phase_*.test.ts` | 54 / 54 PASS |
| Python tests | `pytest -q` (venv313) | 168 / 168 PASS |
| Python lint | `ruff check .` | PASS |
| Python format | `ruff format --check .` | PASS |
| Python types | `mypy` | 3 pre-existing errors only (verified pre-existing; not a regression) |
| Python syntax | `python -m py_compile …` | PASS |
| Release guard | `python tools/domolux_guard.py` | PASS (manifest 4.0.6, keys intact, secret scan clean) |
| Staging acceptance | `node tools/qualify_release_4_0_6_staging.mjs` | **STAGING QUALIFICATION v4.0.6: PASS** |

---

## 7. Environment evidence

- **Staging** (writable, used for acceptance): `http://127.0.0.1:8125`, container
  `domolux-ha-test`, user `staging_admin`.
- **Production** (read-only, never written during this task): `http://192.168.100.92:8123`,
  HA 2026.12.0, HQ plan `pb644b45f7d` rev 81, `main` rev 2647, `p26e3877b1c` rev 41,
  bundles v4.0.5, 105 packs. Baseline snapshot:
  `migration/production_pb644b45f7d_rev81_readonly_baseline.json`.
- **Remotes**: `origin` = `ismail-devmaster/domolux-neonplan3d` (no push credentials in this
  environment — `git push --dry-run` fails with `could not read Username`), `domolux` =
  `domolux/neonplan3d`. Latest published release on `origin`: **v4.0.5**; local and remote tags
  stop at `v4.0.5`, so **`v4.0.6` is unique and newer**. (Upstream `Mastershort/neonplan3d`
  v4.3.1 is a different repository and irrelevant to versioning here.)

---

## 8. Publication status

**No push, tag, or GitHub release was created** — GitHub credentials are not available in this
environment, and none were assumed. Branch, tag name, artifacts, manifests, and hashes are
prepared locally; exact publication commands are in
`CONSOLIDATED_PHASE_6_7_8_RELEASE_REPORT.md` §9.
