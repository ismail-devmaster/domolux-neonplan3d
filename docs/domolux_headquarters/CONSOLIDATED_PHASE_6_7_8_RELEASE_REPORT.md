# DOMOLUX Consolidated Phase 6 + 7 + 8 (+ 9) Release Report — NeonPlan 3D v4.0.6

**Status:** READY FOR PRODUCTION PROMOTION (promotion itself intentionally not executed)
**Release version:** `4.0.6` · **Tag to publish:** `v4.0.6` (does not exist yet, locally or on any remote)
**Release branch:** `feature/domolux-phase-6-7-8-consolidated-release` (HEAD `30672e1a`)
**Report date:** 2026-12-23

---

## 1. What this release is

One consolidated, production-ready integration build that ships all four completed DOMOLUX
architectural phases together, plus a complete deterministic project-data migration package:

| Phase | Content | In this build? |
|---|---|---|
| Phase 6 | Iconic landmark site, five-world facade envelopes, archetypes, shadows, sun arc | Yes (commit `bb59684a`) |
| Phase 7 | Level 3 DOMOLUX flagship interior, 14 furniture variants, `cozy` default | Yes (commit `b7a68a55`, release `e70a7d07` = v4.0.5) |
| Phase 8 | Contemporary exterior metamorphosis, 3D extruded signage, sealed curtain wall | Yes (commit `bcf86b25`) |
| Phase 9 | Pure Three.js ArchViz shell, PBR textures, PMREM IBL, dual-mode exterior shell | Yes (commit `30672e1a`) |

Phase 8 and Phase 9 project data are **byte-identical**; Phase 9 is code-only on top of Phase 8.
Nothing from any earlier phase was discarded, reset, or rebuilt — the release branch was cut from
`30672e1a`, so Phases 6 → 9 are all ancestors of the release HEAD
(`git merge-base --is-ancestor` verified for `bcf86b25` and `30672e1a`).

## 2. Version identity (all consistent at 4.0.6)

| Location | Value |
|---|---|
| `custom_components/neonplan3d/manifest.json` | `4.0.6` |
| `tools/domolux_guard.py` `EXPECTED_RELEASE_VERSION` | `4.0.6` |
| `CHANGELOG.md` top section | `## 4.0.6` |
| `tests/phase_8_release_qualification.test.ts` (new) | pins `4.0.6` |
| Bundles embed (`neonplan3d.js`, `neonplan3d-editor.js`, `neonplan3d-3d.js`) | `4.0.6` |
| Staging backend/frontend reported | `4.0.6` / `4.0.6`, `versionGap: null` |

Newer than the latest published release on `ismail-devmaster/domolux-neonplan3d` (**v4.0.5**).
No tag or release named `v4.0.6` exists locally or on any remote (`git tag --list` stops at `v4.0.5`).
The unrelated upstream `Mastershort/neonplan3d` (v4.3.1) is a different repository and irrelevant.

## 3. Release artifacts

| Artifact | Detail |
|---|---|
| `artifacts/domolux_headquarters/release/neonplan3d-4.0.6.zip` | 9,709,778 bytes, **96 files**, sha256 `7120790465a9893877d3e69b80f69ae41f4049ff9cb0f950e0051727d883bd38` |
| `artifacts/domolux_headquarters/release/neonplan3d.zip` (HACS) | byte-identical, same sha256 |
| `artifacts/domolux_headquarters/release/release_manifest_4.0.6.json` | per-file sha256 for all 96 entries (sha256 `9423050fefa6d3373ccf1caba43dbbe3f0e067ad435ed41b3614c9015fde37a4`) |
| `artifacts/domolux_headquarters/release/staging_4_0_6_qualification.json` | staging acceptance record |
| `artifacts/domolux_headquarters/release/v4_0_6_staging_captures/` | 13 acceptance screenshots |

Zip verified byte-identical to a fresh `npm run build` output (spot-checked
`frontend/neonplan3d.js`, `neonplan3d-editor.js`, `neonplan3d-3d.js`, `manifest.json`).
Older zips/manifests (4.0.3 / 4.0.4 / 4.0.5) remain in place — required by existing tests.

> **Rebuild note (2026-12-23, follow-up CI repair):** `v4.0.6` had not been tagged or published when the
> Python CI repair (`fix/python-ci-compat`) changed two files inside the archive
> (`diagnostics_report.py`, `locate/service.py`), so both zips were rebuilt with the release workflow's
> exact packing procedure — twice, byte-identical — and `release_manifest_4.0.6.json` was regenerated
> from the new archive (only those two entries differ from the previous build; all 96 entry names and
> every Phase 6–9 asset unchanged).

## 4. Test evidence (all executed for this report, 2026-12-23)

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| Frontend unit tests | `npm test` (frontend) | **PASS 754 / 754** |
| Bundle budgets | `npm run build` | **PASS — all 12 budgets**, no unexpected bundle diff |
| Phase release tests | `node --test tests/phase_*.test.ts` | **PASS 54 / 54** (incl. new 4.0.6 test) |
| Python tests | `pytest -q` (Python 3.13 venv) | **PASS 168 / 168** |
| Byte-compile | `python -m py_compile custom_components/neonplan3d/*.py` | **PASS** |
| Lint | `ruff check custom_components tests` + `ruff format --check` | **PASS** (40 files formatted) |
| Type analysis | `mypy custom_components` | 3 errors in 2 files — **pre-existing**, verified byte-identical at `e70a7d07` (not a regression) |
| Guardrails | `python tools/domolux_guard.py` | **PASS** (public keys, manifest 4.0.6, secret scan clean) |

No test was weakened, skipped, or suppressed to obtain these results. The only assertion change
this cycle was in `tests/phase_7_release_qualification.test.ts`: the disk-version floor was
relaxed from an exact pin to `>= 4.0.5` (mirroring the existing Phase 6 pattern) so the HACS
byte-identity check compares against `neonplan3d-${diskManifest.version}.zip` — this *strengthens*
forward-compatibility rather than masking a failure.

## 5. Staging acceptance (executed, PASSED)

`node tools/qualify_release_4_0_6_staging.mjs` → **`STAGING QUALIFICATION v4.0.6: PASS`**

- Backend `4.0.6`, frontend `4.0.6`, `versionGap: null`
- Loaded building sha256 = migration source sha256 `6a561f74…e8a2` (byte-identical)
- `effectiveLook: cozy`, `landmarkSite: true`, `presentationTier: true`, `stackedByDefault: true`
- `floor0Name: "Dental Clinic"` (Phase 8 rename present), Level 3 = **162 items** (Phase 7)
- All 5 floor archetypes present, 5 `arch-envelope-*` objects + site groups + `domolux-exterior-shell`
- `shadowType: 2` (PCFSoftShadowMap), `toneMapping: 4`
- 12 / 12 PBR textures HTTP 200; **0** console errors, page errors, failed requests, HA log errors
- Perf (120 frames): median **16.7 ms**, p95 **18.2 ms**, max **19.1 ms** (~60 fps),
  244 draw calls, 31,146 tris, 320 geometries, 71 textures, 83 programs
- 13 screenshots, each with **programmatically asserted** floor / explode / sun / shell / camera state

Full detail: `PHASE_6_7_8_STAGING_ACCEPTANCE.md`.

## 6. Migration package (deterministic, complete)

`artifacts/domolux_headquarters/migration/` — see `PHASE_6_7_8_SOURCE_TO_TARGET_MANIFEST.md`
and `PHASE_6_7_8_MIGRATION_AND_ROLLBACK.md`. Source = cumulative staging plan
`p4f02888302` rev 25 (official full export, 601,605 bytes, sha256 `1f2fcd95…a8f0`);
target = production `pb644b45f7d` rev 81 (read-only baseline). 1,281 diff nodes confined to
exactly two areas (`floors[2]` ×1280, `floors[0].name` ×1); diff sha256 `b9e1c071…d4cc`.

## 7. Production was NOT written to

Production (`http://192.168.100.92:8123`) was accessed **read-only** for baseline capture only:
`main` rev 2647, `p26e3877b1c` rev 41, `pb644b45f7d` rev 81, 23 plans, bundles still v4.0.5.
No save, no install, no pack import, no DB write, no tag push. The release was **not** installed
on production — that is an explicit post-publication operator step.

## 8. What remains before production sees this release

1. Push the branch and publish the GitHub release (credentials unavailable in this environment —
   exact steps in §9).
2. Install v4.0.6 in production (HACS / zip upload) — this changes code only.
3. Apply the data migration (single in-place save, `base_revision=81`) — see migration doc.

## 9. Exact GitHub publication steps (not executed here)

```bash
# from the repository root, branch feature/domolux-phase-6-7-8-consolidated-release
git push -u origin feature/domolux-phase-6-7-8-consolidated-release
git tag -a v4.0.6 -m "NeonPlan 3D v4.0.6 — DOMOLUX consolidated Phase 6+7+8+9 release"
git push origin v4.0.6
# then create the GitHub release for tag v4.0.6 (gh CLI or web UI):
gh release create v4.0.6 --title "v4.0.6 — DOMOLUX Consolidated Phase 6+7+8(+9)" \
  --notes-file CHANGELOG.md
```

`.github/workflows/release.yml` runs on release publish: it verifies the tag equals the manifest
version (`4.0.6` = `4.0.6` ✓), packs `neonplan3d.zip`, and attaches it (it will not overwrite an
already-attached asset). Credentials for `origin` were **not** available in this environment
(`git push --dry-run origin` → `could not read Username`), so **no push, tag, or release was
created**. Nothing in this report should be read as "the release is published".

## 10. Honest classification

**READY FOR PRODUCTION PROMOTION.**

Everything the release itself requires is complete and verified: code, version identity, tests,
build budgets, staging acceptance, screenshots, migration package, documentation, and a clean
working tree on the release branch. The three remaining actions (git push + release publish,
production code install, production data promotion) are deliberate operator steps outside this
task's scope — the task explicitly forbade writing to production and could not assume GitHub
credentials. Classification would drop to BLOCKED only if those credentials remain unavailable
indefinitely; it does not drop to PARTIALLY READY, because no deliverable in scope is missing.
