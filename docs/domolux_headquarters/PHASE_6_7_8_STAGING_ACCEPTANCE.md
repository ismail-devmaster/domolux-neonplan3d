# PHASE 6/7/8 CONSOLIDATED RELEASE — STAGING ACCEPTANCE (v4.0.6)

Date: 2026-12-23
Release: NeonPlan 3D **4.0.6** / tag `v4.0.6`
Branch: `feature/domolux-phase-6-7-8-consolidated-release` (HEAD `30672e1a`)
Environment under test: **staging** `http://127.0.0.1:8125` (container `domolux-ha-test`)
Plan under test: **`p4f02888302` rev 25**, sha256 `6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2`
Verdict: **STAGING QUALIFICATION v4.0.6: PASS**

> Production (`http://192.168.100.92:8123`, plan `pb644b45f7d`) was **not written to** during this
> acceptance run. All acceptance activity was read-only against production and read/write against
> staging only.

---

## 1. Acceptance script

- Script: `tools/qualify_release_4_0_6_staging.mjs` (17,559 bytes, sha256 recorded in the
  evidence index).
- Result JSON: `artifacts/domolux_headquarters/release/staging_4_0_6_qualification.json`
  (sha256 `01bcf74cd066efa4d96267aad54e31f97adea54410d6b3c4881e8bc0d519c61c`,
  written 2026-12-23T16:10:34.187Z = the final run).
- The script does not merely record state — it **asserts** per capture, in-process:
  - `appliedFloorId === expected floor` (viewer-applied floor, not just UI panel selection),
  - `panelFloorId === expected floor` (the floor panel selection matches),
  - `appliedExplode === expected explode state`,
  - `appliedSunElevation === expected sun elevation`,
  - `shellActive` matches the capture's expected shell mode,
  - `|cameraRadius − expected radius| < 1.5` (camera actually reaches the intended pose).
  Any mismatch throws and fails the run with a non-zero exit code.
- Any console error, page error, failed network request, or `neonLog` error fails the run.
- Version guard: backend and frontend versions must both read `4.0.6` and `versionGap` must be
  `null`; the loaded building sha must equal the migration-source sha.

---

## 2. Environment / build assertions (from the final run)

| Check | Expected | Observed | Result |
|---|---|---|---|
| Backend version | 4.0.6 | 4.0.6 | PASS |
| Frontend version | 4.0.6 | 4.0.6 | PASS |
| versionGap | null | null | PASS |
| Loaded plan id | p4f02888302 | p4f02888302 | PASS |
| Loaded revision | 25 | 25 | PASS |
| Loaded building sha256 | `6a561f74…e8a2` | `6a561f74…e8a2` | PASS |
| Effective look default | cozy | cozy | PASS |
| landmarkSite default | true | true | PASS |
| presentationTier default | true | true | PASS |
| stackedByDefault | true | true | PASS |
| Floor names | 5 floors (Dental Clinic, Positive Agency, DOMOLUX, Law Firm, Terrace) | identical | PASS |
| Floor archetypes | clinic_travertine, studio_timber_steel, domolux_monolith, law_colonnade, rooftop_sky_resort | identical | PASS |
| Level 3 (DOMOLUX) item count | 162 | 162 | PASS |
| exteriorShellAvailable / Active | true / true | true / true | PASS |
| Env map present | true | true | PASS |
| toneMapping | 4 (ACESFilmic) | 4 | PASS |
| shadowType | 2 (PCFSoft) | 2 | PASS |
| Named site + shell objects | 17 (site-* + domolux-exterior-shell) | 17 | PASS |
| Per-floor arch envelopes | 5 (arch-envelope-floor_level_01…05) | 5 | PASS |

---

## 3. Per-capture acceptance (13 captures)

Each row is an in-script assertion set; `shell/floor/sun` shown are the **viewer-applied** values
read back from the live viewer state after the pose was applied.

| # | Capture | Shell | Applied floor | Sun elev. | Explode | Camera radius | Result |
|---|---|---|---|---|---|---|---|
| 01 | `01_full_landmark_site_hero.png` | on | — (all) | 18.5 | off | asserted | PASS |
| 02 | `02_ground_parking_and_landscape.png` | off | — (all) | 52 | off | asserted | PASS |
| 03 | `03_entrance_plaza_and_reflecting_pools.png` | off | `floor_level_01_clinic` | 52 | off | asserted | PASS |
| 04 | `04_all_five_floors_stacked_elevation.png` | off | — (stacked) | 52 | off | asserted | PASS |
| 05 | `05_floors_apart_five_worlds.png` | off | — (exploded) | 52 | **on** | asserted | PASS |
| 06 | `06_level3_domolux_phase7_interior.png` | off | `floor_level_03_domolux` | 52 | off | asserted | PASS |
| 07 | `07_level3_tech_lab_variants.png` | off | `floor_level_03_domolux` | 52 | off | asserted | PASS |
| 08 | `08_level3_ceo_executive_office.png` | off | `floor_level_03_domolux` | 52 | off | asserted | PASS |
| 09 | `09_level3_flagship_boardroom.png` | off | `floor_level_03_domolux` | 52 | off | asserted | PASS |
| 10 | `10_rooftop_terrace_and_crown.png` | off | `floor_level_05_rooftop` | 52 | off | asserted | PASS |
| 11 | `11_facade_and_signage_macro.png` | on | — (all) | 18.5 | off | asserted | PASS |
| 12 | `12_twilight_illumination.png` | on | — (all) | **−4.2** | off | asserted | PASS |
| 13 | `13_plaza_eye_level_totem_and_vestibule.png` | on | — (all) | 18.5 | off | asserted | PASS |

Notes:

- Capture 08 (original `08_level3_ceo_executive_office`) was **split** during acceptance into
  `08_level3_ceo_executive_office.png` + new `09_level3_flagship_boardroom.png`, with the
  remainder renumbered through `13_plaza_eye_level_totem_and_vestibule.png`. The qualification
  script and result JSON were regenerated accordingly; there are exactly **13** captures.
- "—" means the capture intentionally shows all floors (shell/site view), so no single floor is
  applied; the assertion still checks `appliedFloorId` equals the expected `null`/all-floors state.
- All 13 PNGs were additionally verified **pairwise distinct** (pixel-diff matrix; closest pair
  0.42 mean abs diff — no duplicated frames), and cyan UI-highlight probes confirmed the
  floor-tab / shell-pill on-screen state matches the recorded state for each capture.
- The image-preview tool served stale cached frames for some interior files (showing the
  rendered facade). Files on disk were independently verified via pixel sampling, ASCII
  rendering, and the UI-highlight probes; the on-disk PNGs are correct.

---

## 4. Error / request hygiene

| Signal | Count | Result |
|---|---|---|
| Console errors | 0 | PASS |
| Page (uncaught) errors | 0 | PASS |
| Failed network requests | 0 | PASS |
| `neonLog` errors | 0 | PASS |
| Texture requests | 12 / 12 HTTP 200, 0 failed | PASS |

Textures exercised (all 200): `calacatta_{diffuse,roughness,normal}.png`,
`oak_smoked_{diffuse,roughness,normal}.png`, `brass_brushed_{diffuse,roughness,normal}.png`,
`walnut_{diffuse,roughness,normal}.png`.

---

## 5. Performance (120-frame sample, final run)

| Metric | Value |
|---|---|
| Median frame | **16.7 ms** (≈60 fps) |
| p95 frame | 18.2 ms |
| Max frame | 19.1 ms |
| Draw calls | 244 |
| Triangles | 31,146 |
| Geometries | 320 |
| Textures | 71 |
| Programs | 83 |

No threshold regression versus the v4.0.5 baseline; frame budget holds at 60 fps.

---

## 6. Automated test gates (all re-run for this release, all PASS)

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS (0 errors) |
| Unit/integration | `npm test` | **754 / 754 PASS** |
| Bundle budgets | `npm run build` | all **12 / 12 budgets PASS** |
| Phase release tests | `node --test tests/phase_*.test.ts` | **54 / 54 PASS** (incl. new `phase_8_release_qualification.test.ts` for 4.0.6) |
| Python tests | `pytest -q` | **168 / 168 PASS** |
| Lint (Python) | `ruff check .` | PASS |
| Format (Python) | `ruff format --check .` | PASS |
| Types (Python) | `mypy` | 3 **pre-existing** errors only (present on the pre-change baseline; not a 4.0.6 regression) |
| Syntax (Python) | `python -m py_compile …` | PASS |
| Release guard | `python tools/domolux_guard.py` | PASS — manifest 4.0.6, keys intact, secret scan clean |

No test, assertion, or threshold was weakened or suppressed to achieve these results.

---

## 7. Artifact consistency

- `artifacts/domolux_headquarters/release/neonplan3d-4.0.6.zip` and `neonplan3d.zip` are
  **byte-identical** to a fresh build of the tree: 9,709,778 bytes, 96 files,
  sha256 `7120790465a9893877d3e69b80f69ae41f4049ff9cb0f950e0051727d883bd38`.
  (Rebuilt on 2026-12-23 after the follow-up Python CI repair changed two archive entries —
  `diagnostics_report.py` and `locate/service.py`; `v4.0.6` was still unpublished, and only those
  two of the 96 entries differ. Built twice, byte-identical.)
- Bundles and `manifest.json` inside the zip match the working tree exactly.
- `release_manifest_4_0.6.json` (sha256 `9423050fefa6d3373ccf1caba43dbbe3f0e067ad435ed41b3614c9015fde37a4`)
  declares version 4.0.6 and matches `custom_components/neonplan3d/manifest.json` and
  `tools/domolux_guard.py` (`EXPECTED_RELEASE_VERSION = "4.0.6"`).

---

## 8. Acceptance verdict

**STAGING ACCEPTANCE v4.0.6: PASS** — the consolidated Phase 6 + 7 + 8 (+ committed Phase 9)
release qualifies against the cumulative staging project `p4f02888302` rev 25 with zero errors,
asserted per-capture viewer state, 60 fps performance, and full test-gate coverage.

See also:
- `PHASE_6_7_8_EVIDENCE_INDEX.md` (hashes for every artifact)
- `CONSOLIDATED_PHASE_6_7_8_RELEASE_REPORT.md` (publication steps + final classification)
