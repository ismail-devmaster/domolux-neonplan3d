# DOMOLUX Phase 6 + 7 + 8 (+ 9) Migration & Rollback Plan — NeonPlan 3D v4.0.6

Promotes the cumulative staging project into the production HQ plan `pb644b45f7d`.
**Nothing in this document was executed during release preparation** — production was and remains
read-only. This is the runbook for the operator.

Prerequisites, in order:
1. `v4.0.6` published on GitHub (see release report §9).
2. v4.0.6 installed in production and HA restarted; verify `backendVersion`/`frontendVersion`
   = `4.0.6`, `versionGap: null`.
3. Production plan revision still **81** (re-read before saving; see §3).

---

## 1. What the migration changes

- **One** plan, `pb644b45f7d`, saved in place (`base_revision = 81`), no new plan, no retirement.
- **1,281** diff nodes in **two** areas only:
  - `/floors[2]` (Level 3 "DOMOLUX"): furniture 86 → 162, 8 rooms re-specified — Phase 7 content.
  - `/floors[0]/name`: `'Medical Clinic'` → `'Dental Clinic'` — Phase 8 rename.
- Everything else — Levels 1/2/4/5 geometry, site & landscape, `settings`, `energy`, `presence`,
  `card_templates`, `version` — is provably byte-identical (`only_two_areas_change: true`).
- **Protected and untouched:** `main`, `p26e3877b1c`, `locate_plan = p26e3877b1c`, all other
  20 plans, all packs, all integrations, HA DB.

Expected post-state (verify all five):

| Check | Expected |
|---|---|
| Plan revision | 82 (81 + 1 save) |
| Canonical building sha256 | `6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2` |
| `floors[0].name` | `Dental Clinic` |
| Level 3 furniture count | 162 |
| Signature placements | 117 (`pack:domolux.signature_assets_phase_2_4:*`) |

## 2. Pre-migration snapshot (already captured — re-capture if time has passed)

| Artifact | Purpose |
|---|---|
| `migration/production_pb644b45f7d_rev81_readonly_baseline.json` | exact pre-state, sha256 `86f48c6b…1801` |
| `/tmp/opencode/exports/prod_main.json`, `prod_p26e3877b1c.json` (or re-export) | proof the protected plans were at rev 2647 / 41 |

If more than a few days pass, re-export the target with the same official mechanism and
regenerate `source_to_target_diff_nodes.json` — the comparison is deterministic (same command,
same `diff_sha256` `b9e1c071…d4cc` expected if nothing changed).

## 3. Migration procedure

```bash
# 1. Confirm the target has not moved
#    read pb644b45f7d.revision  → must be 81. If not: STOP, re-baseline, regenerate the diff.

# 2. Save in place (single write)
#    neonplan3d/building/save
#      plan_id      = "pb644b45f7d"
#      base_revision = 81                 # optimistic concurrency: fails loudly if stale
#      building     = contents of staging_p4f02888302_rev25_full_export.json → "building"
#    → response revision = 82

# 3. Verify (read-only)
#    canonical sha256 of the saved building == 6a561f74…e8a2
#    floors[0].name == "Dental Clinic"; floors[2].furniture.length == 162
#    main.revision == 2647 (unchanged) ; p26e3877b1c.revision == 41 (unchanged)
```

Acceptance criteria are the same assertions the staging qualification makes — see
`PHASE_6_7_8_STAGING_ACCEPTANCE.md` §2; re-run them pointed at production read-only after the save.

## 4. Rollback

**Trigger:** saved building fails verification, renders incorrectly, or an operator decision
reverts the promotion.

**Method A — restore the captured baseline (preferred, deterministic):**

```bash
#    neonplan3d/building/save
#      plan_id       = "pb644b45f7d"
#      base_revision = 82                  # whatever it is now
#      building      = "building" from production_pb644b45f7d_rev81_readonly_baseline.json
#    → canonical sha256 must return to 0fc7a242774cb7f321e4b6ea8a9762b0316bc299123e420e9e8390420578c273
```

The baseline file is a full official export, so this restores byte-for-byte — not a best-effort
reconstruction. Revision history is preserved (the save creates rev 83; earlier revisions remain).

**Method B — code rollback only:** if only the v4.0.6 *code* is at fault (data is fine), reinstall
the v4.0.5 release zip from `artifacts/domolux_headquarters/release/neonplan3d-4.0.5.zip`
(kept in the repository and required by tests) and restart HA. No data change needed.

**Not needed:** pack rollback (none added), signing rollback (none added), schema rollback
(no new fields), DB rollback (nothing outside the plan was written).

## 5. Failure modes

| Failure | Detection | Response |
|---|---|---|
| `base_revision` mismatch (409/stale) | save rejected | Re-read revision; if production moved, re-export, regenerate diff, re-verify `only_two_areas_change`, then retry |
| Wrong plan id | response plan ≠ `pb644b45f7d` | Abort; check script config; nothing was written to the intended plan |
| sha256 after save ≠ `6a561f74…e8a2` | verification step | Method A rollback immediately, then investigate export integrity |
| Protected plan revision changed | verification step | **Stop.** Investigate before any further write — this would mean an out-of-band change |
| Bundles still 4.0.5 after install | `frontendVersion` ≠ `4.0.6` | Do not promote data; finish the code install first |

## 6. Explicitly out of scope / not performed

- No production write of any kind during release preparation (read-only baseline only).
- No installation of v4.0.6 on production.
- No changes to `main`, `p26e3877b1c`, packs, integrations, or HA configuration.
- No GitHub push, tag, or release (credentials unavailable — see release report §9).
