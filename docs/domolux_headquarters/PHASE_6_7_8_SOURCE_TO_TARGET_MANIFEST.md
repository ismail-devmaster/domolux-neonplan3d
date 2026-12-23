# DOMOLUX Phase 6 + 7 + 8 (+ 9) Source-to-Target Manifest — NeonPlan 3D v4.0.6

Machine-readable source: `artifacts/domolux_headquarters/migration/source_to_target_manifest.json`
(2,950 bytes, sha256 `335d4b83…fd25`). This document explains every field; the JSON is authoritative.

---

## 1. Source (what is being promoted)

| Field | Value |
|---|---|
| Environment | isolated staging HA — `http://127.0.0.1:8125`, container `domolux-ha-test` |
| Plan | `p4f02888302` — "DOMOLUX PHASE 9 — PURE THREEJS ARCHVIZ" |
| Revision | **25** (latest cumulative) |
| Integration version at export | 4.0.5 (data is version-agnostic; code installs separately) |
| Canonical building sha256 | `6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2` |
| Export file | `staging_p4f02888302_rev25_full_export.json` — 601,605 bytes, sha256 `1f2fcd958d84f6970284434da2ec19d9d271a7c5e7fd9976322a2d9427d4a8f0` |
| Export mechanism | official full-plan export (not a summary, not partial, not hand-assembled) |

### Provenance chain (why this single file is "the cumulative project")

| Phase | Plan | Rev | sha256 | Relation |
|---|---|---|---|---|
| 6 | `pd5670f5a05` | 11 | `0fc7a242774cb7f321e4b6ea8a9762b0316bc299123e420e9e8390420578c273` | = current production HQ content |
| 7 | `p519ad6c344` | 3 | `471e0f2fb75f274a628665c1f3fa2464be12dde2c216bdf3a3ab96777af106e1` | Level 3 rebuild |
| 8 | `pbf8eee7e88` | 2 | `6a561f74…e8a2` | = Phase 9 content |
| 9 | `p4f02888302` | 25 | `6a561f74…e8a2` | **authoritative source**; `phase8_equals_phase9_content: true` |

Each phase plan was produced by applying that phase on top of the previous one in staging, so the
latest revision of `p4f02888302` contains Phases 6 → 9 in full.

## 2. Target (what it is compared against)

| Field | Value |
|---|---|
| Environment | production HA — `http://192.168.100.92:8123`, **read-only** |
| Plan | `pb644b45f7d` (name not exposed by the API) |
| Revision at baseline | **81** |
| Integration version | 4.0.5 |
| Canonical building sha256 | `0fc7a242774cb7f321e4b6ea8a9762b0316bc299123e420e9e8390420578c273` |
| Baseline file | `production_pb644b45f7d_rev81_readonly_baseline.json` — 475,673 bytes, sha256 `86f48c6baa2ce9cc271fb6fc254adf13f3258f3c276e385cb904bfa077641801` |
| Note | target is byte-identical to staging Phase 6 plan `pd5670f5a05` rev 11 → the promotion is exactly "Phase 6 → Phase 9 content" |

## 3. Promotion method

```
method:             in-place neonplan3d/building/save with base_revision=81
preserve_plan_id:   pb644b45f7d        (no new plan, no retirement)
creates_new_plan:   false
retires_plan:       false
unrelated_plans_touched: []
protected_untouched: main · p26e3877b1c · locate_plan = p26e3877b1c
prerequisite:       install integration release v4.0.6 first (production serves 4.0.5 bundles)
```

Optimistic concurrency: sending `base_revision = 81` makes the save fail loudly if production
moved since the baseline — the promotion cannot silently overwrite a newer revision.

## 4. Change summary (exactly what differs)

**1,281 diff nodes**, and only two areas of the building change:

| Area | Nodes | Meaning |
|---|---|---|
| `/floors[2]` — Level 3 "DOMOLUX" | **1,280** | Phase 7 interior: furniture 86 → 162, 8 rooms re-specified |
| `/floors[0]/name` | **1** | `'Medical Clinic'` → `'Dental Clinic'` (Phase 8 tenant rename) |
| `/floors[1]`, `/floors[3]`, `/floors[4]`, `settings`, `energy`, `presence`, `card_templates`, `version` | **0** | unchanged |

By operation: `set` 662 · `add` 384 · `type_change` 217 · `remove` 17 · `length_change` 1.
`only_two_areas_change: true` — Levels 1, 2, 4, 5 geometry, site, and every non-Level-3 field are
provably untouched, which is what makes the promotion low-risk.

### Entity-level inventory (`entity_inventory.json`, sha256 `136d9f0d…30c0`)

| Floor | Status | Detail |
|---|---|---|
| `floors[0]` Dental Clinic | modified | only `name`; 9 rooms / 16 openings / 53 furniture all **unchanged** |
| `floors[1]` Positive Agency | unchanged | 9 / 16 / 58 |
| `floors[2]` DOMOLUX | modified | rooms 8→8 (**8 modified**), openings 15→15 unchanged, furniture **86→162** (84 modified, 78 added, 2 retired) |
| `floors[3]` Law Firm | unchanged | 9 / 15 / 56 |
| `floors[4]` Terrace | unchanged | 2 / 4 / 33 + 11 outdoor |
| settings / energy / presence / card_templates / version | unchanged | — |
| Signature asset references | unchanged | **117 = 117** (`pack:domolux.signature_assets_phase_2_4:*`) |

## 5. Deterministic verification

The diff is reproducible, not hand-authored:

```
diff_sha256 = sha256(
  json.dumps(sorted(changes, key=path), sort_keys=True, separators=(',',':')).encode()
) = b9e1c071646cc9dcdce6dd2d1abe9a0d38d4c62e6fe0937d4567064957dad4cc
```

Re-running the comparison against the same two exports must yield the same 1,281 nodes and the
same `diff_sha256`. The individual node list lives in `source_to_target_diff_nodes.json`
(133,544 bytes, sha256 `36069f2d…79cc`).

## 6. Package contents (`artifacts/domolux_headquarters/migration/`)

| File | Bytes | sha256 |
|---|---|---|
| `staging_p4f02888302_rev25_full_export.json` | 601,605 | `1f2fcd958d84f6970284434da2ec19d9d271a7c5e7fd9976322a2d9427d4a8f0` |
| `production_pb644b45f7d_rev81_readonly_baseline.json` | 475,673 | `86f48c6baa2ce9cc271fb6fc254adf13f3258f3c276e385cb904bfa077641801` |
| `entity_inventory.json` | 9,850 | `136d9f0d40117cda02b852d74d2d925c1631ddba228adce39dd06337aaf530c0` |
| `phase8_dependency_inventory.json` | 2,332 | `0cacd8e9e088a1d835d92f61607257a6903f0b9d8a0b459d3b6781de286e0433` |
| `source_to_target_manifest.json` | 2,950 | `335d4b8303be8700901a4b27900f44b55df8f091bb841fff5dabb6866072fd25` |
| `source_to_target_diff_nodes.json` | 133,544 | `36069f2d7c7b6aca55984f8f6df4f0ff949f02a2e2f16b9ef8bf39fa6a2479cc` |
| `artifact_sha256_report.json` | — | index of all six, generated `2026-12-23T15:23:37.790Z` |

No secrets, keys, tokens, or credentials are stored in any of these files.
