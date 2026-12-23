# Python CI Repair Report — follow-up to PR #4 (v4.0.6)

Date: 2026-12-23
Branch: `fix/python-ci-compat` (parent `bc177013` = current `origin/main`)
Scope: narrow CI repair — no feature, phase, asset, key, or contract changes.

---

## 1. Original CI failures

| Job | Failure |
|---|---|
| `python` (3.13) | 3 mypy errors: `locate/service.py:340` unary `-` on `str \| Any`; `diagnostics_report.py:141` `int(dict\|Any\|int)`; `diagnostics_report.py:143` `dict * int`. The job died at the mypy step — **its pytest step had never actually run in CI**. |
| `python-current-ha` (3.14) | `pytest -q` → **171 collection errors**, every test: `AttributeError: <module 'habluetooth.util'> does not have the attribute 'recover_adapter'`. Job was `continue-on-error: true` (warn-only). |
| `frontend`, `hassfest`, `hacs`, `Domolux Guard` | Not implicated by the reported failures. |

## 2. Root causes

### A. Mypy — real type unsoundness, not noise

- **RSSI sort key**: `watch_nearby()` sorted with `-r["rssi"]`, but `self.nearby` rows are untyped
  dicts persisted/replayed across code paths. The actual contract (locate/scanners.py `Reading`) is a
  finite `int` RSSI (None and ≤ −127 readings are dropped at the source), so strings are **not** valid
  input and must be rejected, not parsed.
- **FPS aggregation**: `merge_client()` ran `int(match.get("fps_n"))` and `match.get("fps") * n`
  on records loaded from the diagnostics Store. `clean_client()` validates what comes in from the
  frontend, but **stored records from older versions bypass that validation**, so a legacy `fps` of
  `{"value": 30}` would raise `TypeError` (dict×int / int(dict)) at runtime — the mypy errors were
  pointing at a genuine crash path.

### B. python-current-ha — environment drift from Home Assistant's own pins

- Plain `pip install -r requirements_test.txt` resolves `habluetooth **10.0.1**` (pulled by
  `home-assistant-bluetooth 2.0.0`, which asks for `habluetooth>=4.0` with no upper bound).
- **Home Assistant 2026.10.4 actually ships `habluetooth==7.1.2`** — pinned in the
  `package_constraints.txt` shipped inside the package (plus `bluetooth-auto-recovery==1.6.4`).
- phacc 0.13.375's **session-scoped autouse** fixture `mock_bluetooth_adapters`
  (`plugins.py:2040`) does `patch("habluetooth.util.recover_adapter")`. That symbol exists through
  habluetooth 7.x; 10.x renamed it to `async_reset_adapter`. Hence every test errored at fixture
  setup.
- Verdict: the job was testing a dependency set **no user of Home Assistant 2026.10.4 can have**.
  The fix aligns the install with Home Assistant's official constraints — a *tightening*, not a
  weakening, of the dependency set.

## 3. Implementation fixes

### `custom_components/neonplan3d/locate/service.py`
- New `nearby_signal_rank(rssi) -> float`: returns the negated RSSI (so stronger sorts first) or
  `+inf` for anything that is not a usable signal — `bool`, `str` (numeric or not), `None`, `dict`,
  `list`, NaN, ±inf. Never returns NaN → the sort key stays totally ordered → invalid records can
  never crash the sort; they come last, in heard order (stable sort).
- Sort key now `rows.sort(key=lambda r: (r.get("ibeacon") is None, nearby_signal_rank(r.get("rssi"))))`
  — `.get()` so a missing key cannot raise.
- **No `cast()`, no `type: ignore`, no rule disabling, no unsafe conversion.**

### `custom_components/neonplan3d/diagnostics_report.py`
- New `frame_rate(value) -> float | None`: finite number in (0, 1000], rounded to 0.1; rejects bool
  (an `int` subclass), str, dict, list, None, NaN, ±inf — **reject, never coerce**.
- New `sample_count(value) -> int`: positive finite count, else 0 (0 = "average is meaningless, start
  a new one" — this also makes division by zero impossible: `total = n_old + fps_n ≥ 1`).
- `clean_client()` uses both helpers (same behavior for all previously valid inputs; bools are now
  rejected as they were never valid FPS/counters).
- `merge_client()` reworked:
  - stored records normalized on the way through: only usable `fps`/`fps_n` enter the weighting;
  - stored `fps`/`fps_n` are written back sanitized even when the incoming report brings no FPS;
  - non-mapping `views` → treated as no views (no crash in the copy); non-record entries dropped
    (documented in the docstring);
  - key lookup uses `.get()`; weighted average math preserved exactly
    (`(old_fps·n_old + new_fps·n_new) / (n_old + n_new)`).
- `build_payload()` applies the same policy at the report boundary: the server only ever receives a
  usable frame rate or `null`, never a dict, and never a non-record.

### `.github/workflows/ci.yml`
- `python-current-ha`: added a **"Re-resolve with Home Assistant's own dependency constraints"** step
  (`pip install -r requirements_test.txt -c <homeassistant>/package_constraints.txt`), plus a
  `habluetooth.__version__` print for future debugging.
- **Removed `continue-on-error: true`** — the job now gates CI; no failure can be hidden.
- Comment rewritten to document the root cause. The `python` (3.13) job needed no change: a fresh
  plain-pip resolution there lands `habluetooth 6.1.0` / `home-assistant-bluetooth 1.13.1`, which the
  fixture supports (verified, see §5).

## 4. Regression tests added (168 → 171)

`tests/test_locate.py` — `test_nearby_sorting_survives_unusable_signal_values`:
13 devices covering valid int RSSI, valid float RSSI (−55.5), **numeric string (rejected — not in the
contract)**, missing key, `None`, `True`, dict, free text, NaN, ±inf. Asserts exact order: iBeacon
devices first (a −50 beacon beats a −40 phone), strongest first within each group, every unusable
signal last in heard order, all 13 rows kept, names/ibeacon data preserved.

`tests/test_diagnostics_report.py`:
- `test_frame_rate_history_is_averaged_and_never_crashes` — normal aggregation; weighted averages
  `(20·2+30·2)/4=25`, `(25·4+45·4)/8=35`, `(30·4+50·2)/6=36.7`; **14 malformed stored-history
  shapes** (dict/list/string/bool/None/NaN/inf in `fps`; dict/bool/None/negative/string/inf/missing in
  `fps_n`) each merged with a fresh report → `(50.0, 2)`, no exception; valid history preserved when
  the new report has no FPS; malformed history normalized to `(None, 0)`; non-mapping `views` handled;
  non-record entry dropped; `fps=True`/`fps_n=True` rejected at entry.
- `test_report_payload_only_carries_usable_frame_rates` — `build_payload` sends `59.9` (rounded),
  `None` for a dict FPS and for a record with no FPS, drops a non-record string.

## 5. Python version matrix tested (actual runs)

| Environment | Equivalence | Result |
|---|---|---|
| Python 3.13.18, fresh venv via the **exact CI install command** (`pip install -r requirements_test.txt ruff mypy`; resolves HA 2026.2.3, phacc 0.13.316, habluetooth 6.1.0, **mypy 2.5.0**, **ruff 0.17.8**) | `python` job | `ruff check` PASS · `ruff format --check` PASS (40 files) · `mypy` **0 errors** · `pytest -q` **171/171 PASS** |
| Python 3.14.7, HA **2026.10.4**, phacc 0.13.375, **habluetooth 7.1.2** (HA's own constraints applied) | `python-current-ha` job | `pytest -q` **171/171 PASS** (was 171 errors) |
| Node 24 toolchain | `frontend` job | `npm run typecheck` PASS · `npm test` **754/754** · `npm run build` **12/12 budgets** · committed bundles unchanged (`git diff --exit-code` clean) |
| Node | phase suites | `node --test tests/phase_*.test.ts` **54/54 PASS** (incl. rebuilt-zip/manifest qualification) |
| — | guardrails | `python tools/domolux_guard.py` PASS (4 keys intact, manifest 4.0.6, secret scan clean) · `py_compile` PASS · `git diff --check` clean |

No test was skipped, deleted, xfailed, or weakened; no threshold changed.

## 6. Home Assistant compatibility findings

- No integration bug: the production code paths were fine against HA 2026.10.4 — the failure was
  purely the test harness's bluetooth fixture vs. an out-of-constraint habluetooth.
- phacc's fixture expects the API HA itself pins (`habluetooth.util.recover_adapter`, present in
  7.1.2). The constraints step makes the job track whatever Home Assistant actually ships, so it
  stays correct if phacc later patches the 10.x API as well.
- `bluetooth_auto_recovery.recover_adapter` (the fixture's second patch) still exists in 1.7.2/1.6.4 —
  not an issue.
- Python 3.14 itself: no issues — all 171 tests pass on 3.14.7.

## 7. Release archive status (v4.0.6)

- **`v4.0.6` is not tagged on the remote** (`git ls-remote --tags` ends at `v4.0.5`) and no release
  exists → version **4.0.6 preserved**, artifacts regenerated in place (nothing overwritten).
- The archive contains Python sources, so both zips were rebuilt with the release workflow's exact
  packing procedure — **built twice, byte-identical** (reproducibility proven):
  - `neonplan3d-4.0.6.zip` = `neonplan3d.zip`, **9,709,778 bytes, 96 entries**,
    sha256 `7120790465a9893877d3e69b80f69ae41f4049ff9cb0f950e0051727d883bd38`
  - All 96 entry names identical to the previous build; **only `diagnostics_report.py` and
    `locate/service.py` differ** (verified by hashing every entry of both archives).
- `release_manifest_4.0.6.json` regenerated from the new archive (per-file sha256 for all 96
  entries), sha256 `9423050fefa6d3373ccf1caba43dbbe3f0e067ad435ed41b3614c9015fde37a4`.
- Validated by `tests/phase_8_release_qualification.test.ts` (zip ↔ manifest ↔ disk 1:1) within the
  54/54 phase run.
- Hash-recording docs updated: `CONSOLIDATED_PHASE_6_7_8_RELEASE_REPORT.md`,
  `PHASE_6_7_8_STAGING_ACCEPTANCE.md`, `PHASE_6_7_8_EVIDENCE_INDEX.md` (each carries a rebuild note).
- Frontend bundles untouched → bundle budgets and Phase 6–9 markers unaffected.

## 8. Git

- Branch: `fix/python-ci-compat`, commit **`0761d71b`** on top of `bc177013` (= `origin/main`),
  plus a follow-up docs commit carrying this report.
- Repair commit: 11 files — 2 integration sources, 2 test files, 1 workflow, 3 release artifacts, 3 docs.
- `git diff --check` clean; no secrets/private keys/tokens in the diff (guard secret scan PASS).

## 9. Follow-up PR — manual publication (no GitHub credentials in this environment)

`git push` fails here with `could not read Username for 'https://github.com'`, and no `gh` CLI/token
exists, so **nothing was pushed and no PR was opened**. To publish:

```bash
cd ~/Desktop/ponglearn/neonplan3d
git push -u origin fix/python-ci-compat
# then either:
gh pr create --base main --head fix/python-ci-compat \
  --title "fix(ci): repair Python CI — mypy typing, current-HA dependency set, regenerated 4.0.6 artifacts" \
  --body "See docs/domolux_headquarters/PYTHON_CI_REPAIR_REPORT.md"
# or open: https://github.com/ismail-devmaster/domolux-neonplan3d/compare/main...fix/python-ci-compat
```

Do **not** merge automatically — review and authorize the merge yourself. After merge, confirm the
`python`, `python-current-ha` (now gating), `frontend`, `hassfest`, `hacs` and Domolux Guard runs are
green on GitHub.

## 10. Genuinely unresolved / not verified here

1. **Remote CI has not run** — all results above are local equivalents executed with the workflow's
   exact commands and versions; the real GitHub run must confirm them after the push.
2. **`hassfest` and `hacs` jobs were not executed locally** (GitHub-hosted actions). Their inputs
   (`manifest.json`, `hacs.json`, integration layout) are unchanged by this repair.
3. Upstream `pytest-homeassistant-custom-component` still patches the pre-10.x habluetooth API; the
   constraints step keeps us correct either way, but a future phacc release may change its fixture —
   the `habluetooth` version print added to the workflow will make that visible immediately.
