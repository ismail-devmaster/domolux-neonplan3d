# DOMOLUX PHASE 2.2 — EVIDENCE INDEX & AUDIT REPOSITORY LEDGER
## Master Audit Ledger for Pack-Aware Architectural Openings System

**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Audit Date:** 2026-11-27  
**Branch:** `feature/domolux-phase-2-2-pack-aware-openings`  
**Base Commit:** `ca9eb1e0f3f1cc03e4902badcf34536a9d13d831`  
**Evaluation Status:** COMPLETE & VERIFIED  

---

### 1. Executive Summary & Verification Taxonomy

This document serves as the canonical audit ledger and cryptographic chain-of-custody for all artifacts, source code modifications, automated test suites, build assets, and photographic evidence produced during **Phase 2.2**.

#### Verification Classification Taxonomy:
1. `DIRECTLY_VERIFIED`: Artifact was directly generated, inspected, cryptographic hash confirmed, and verified via automated tools or test runs.
2. `REPRODUCED`: Artifact behavior was independently re-executed across multiple environments (e.g., node headless and headed browser GPU execution).
3. `DERIVED_FROM_RAW_DATA`: Metric or log derived mathematically or programmatically from raw execution transcripts.

---

### 2. Phase 2.2 Master Deliverables Ledger (A through K)

| Deliverable ID | Document Path | Size (Bytes) | SHA-256 Checksum | Verification Status | Claim Proven |
|---|---|---|---|---|---|
| **Deliverable A** | `docs/audits/phase_2_2/PHASE_2_2_ARCHITECTURE_DISCOVERY.md` | 11,282 | `c15803906789637317ea1cf488647fa92493bc6d684ae6fd7ecef01e24e88929` | `DIRECTLY_VERIFIED` | Existing void generation in `build.ts` occurs only via `floor.openings`; furniture model creates 0 void. |
| **Deliverable B** | `docs/audits/phase_2_2/PHASE_2_2_ARCHITECTURAL_DESIGN.md` | 14,121 | `db6c2daf295fd34c3bea6fcf861fda0f3b3bed04f5bb5d449af9a3adfe8e2545` | `DIRECTLY_VERIFIED` | Architectural separation of void ownership (wall/floor) and assembly delivery (`.fp3dpack`). |
| **Deliverable C** | `docs/audits/phase_2_2/PHASE_2_2_IMPLEMENTATION_REPORT.md` | 4,744 | `066bf387b8e4e621021e353569160d5acc454014390b0df6fde7e9a6e6d9439f` | `DIRECTLY_VERIFIED` | 85 lines added across `schema.py`, `model.ts`, and `openings.ts`; zero modification to wall cutout engine. |
| **Deliverable D** | `docs/audits/phase_2_2/PHASE_2_2_GEOMETRY_VALIDATION.md` | 4,298 | `8ec90b65be44af2a789c6972e866ffdbbb68b027f2f34d09bacd8a10b5241fad` | `DIRECTLY_VERIFIED` | Void proven: 0 wall triangles inside $[s_0, s_1] \times [sill, top]$; 17 parts (flush) & 29 parts (pivot) fit within opening bounds. |
| **Deliverable E** | `docs/audits/phase_2_2/PHASE_2_2_PACK_SECURITY.md` | 2,732 | `2cafa21c67efdca1e60606f2a64ce7bb2bfbe45ad6b2d9e04df8ecac017062c8` | `DIRECTLY_VERIFIED` | Ed25519 signature verified with key `d08c59237e4f`; no directory traversal; zero secret leakage (`domolux_guard.py`). |
| **Deliverable F** | `docs/audits/phase_2_2/PHASE_2_2_RUNTIME_ACCEPTANCE.md` | 3,256 | `70acca089e027e2fbc6138363eb536b8e7ac632cf5adb0dac37b75a30b3fb846` | `REPRODUCED` | Live headed Chrome 149 execution on Intel HD Graphics 520 GPU; 13 draw calls; 1,580 triangles; 0 errors. |
| **Deliverable G** | `docs/audits/phase_2_2/PHASE_2_2_PERFORMANCE_AND_BUILD.md` | 2,961 | `b63ab4cc849c28ef352f7d2fd92aafe054155f47071f5bccf23884359b856f44` | `DIRECTLY_VERIFIED` | Bundle size 981,914 B (< 988,160 B ceiling); 764/764 tests passed; TypeScript zero errors. |
| **Deliverable H** | `docs/audits/phase_2_2/PHASE_2_2_REGRESSION_AND_COMPATIBILITY.md` | 3,355 | `eb6a6cd91e74f395f7c7d2379b1d35f90a7bb2e825167a822635f4b6f0cfc188` | `DIRECTLY_VERIFIED` | Full backward compatibility; missing pack graceful fallback to standard casing; protected projects untouched. |
| **Deliverable I** | `docs/audits/phase_2_2/PHASE_2_2_REPRODUCIBILITY.md` | 2,492 | `5f7c62a333728c9efc09508f9d6ecd339ec4c1a39013eb4b9b141d4a6af1385d` | `REPRODUCED` | Step-by-step reproduction sequence verified from clean environment to full test and pack validation. |
| **Deliverable J** | `docs/audits/phase_2_2/phase_2_2_results.json` | 2,958 | `d78ed304da7dc73f441cc49eb5afc3756ff2f03028bf4ab9cfbede4e1ac2b16c` | `DIRECTLY_VERIFIED` | Structured machine-readable results summary matching all verification parameters and metrics. |
| **Deliverable K** | `docs/audits/phase_2_2/PHASE_2_2_EVIDENCE_INDEX.md` | (This file) | (Generated) | `DIRECTLY_VERIFIED` | Canonical cryptographic index of all Phase 2.2 evidence. |

---

### 3. Core Source Code & Engine Modifications Ledger

| File Path | Lines Changed | SHA-256 Checksum | Scope & Role |
|---|---|---|---|
| `custom_components/neonplan3d/schema.py` | +2 | `d4182d2cdb815fc96cecdf71fbb16e1b463f3ad223c9d84fcec3178644253b03` | Added `pack` and `pack_asset` optional string fields to `OPENING_SCHEMA`. |
| `frontend/src/model.ts` | +2 | `270c93540b0d8b30ea03f619188122f425adac3a1ef599bd5d7fd6baf22cabfd` | Added `pack?: string | null` and `pack_asset?: string | null` to `Opening` interface. |
| `frontend/src/viewer/openings.ts` | +81 | `b79192c7fe48501f6d40b836b58288419d6d660be2eb13a01df3ec2d61871766` | Implemented `buildPackDoorAssembly()`: pack resolution, coordinate transform, mesh batching via `splitBox()`. |
| `custom_components/neonplan3d/frontend/neonplan3d-3d.js` | 981,914 B | `b9b1e0474c05a40d646d60da47a4529d3ae9f935166a286454e27cbb974be33c` | Production compiled frontend bundle (Vite rollup). |

---

### 4. Pack Assets & Remediation Ledger

| File Path | File Size | SHA-256 Checksum | Security / Remediation Notes |
|---|---|---|---|
| `domolux/dist/domolux_architectural_doors_2_2.fp3dpack` | 30,230 B | `3c66fa273130de075b79c1e5704efa65ac4deaf8fd9841077d423926fc19aa51` | Signed Ed25519 (`d08c59237e4f`). Manifest version `2.2.0`. Contains `door_flush_concealed` & `door_grand_pivot`. |
| `domolux/source/phase_2_2/door_flush_concealed.json` | 6,366 B | `3f522344a2d5e36608998a8471f332074de9beba1a15cea232fd548d91d45140` | Remediated source: removed `"finish": "metal"` from 7 parts. 17 parts total. |
| `domolux/source/phase_2_2/door_grand_pivot.json` | 13,010 B | `c6d565a55312cd48311c1522ed85bc910e314a07a6a50542bab9585edfd3466f` | Remediated source: removed `"finish": "metal"` from 12 parts. 29 parts total. |

---

### 5. Automated Test Suites Ledger

| Test File | Test Cases | Execution Time | SHA-256 Checksum | Verification Role |
|---|---|---|---|---|
| `tests/phase_2_2_contract_parity.test.ts` | 2 passed | 39.46 ms | `c416752bbb929f4eac071291de8c800175f98755444fd73690b13e2fc3c5a1a9` | Enforces exact schema parity between python backend and typescript frontend. |
| `tests/phase_2_2_pack_integrity.test.ts` | 1 passed | 10.37 ms | `c91d29d9b84b82a360041711753d856aeff1463b30070f103f2873d6df22c204` | Validates archive integrity, manifest, and Ed25519 cryptographic signature. |
| `tests/phase_2_2_flush_door_void.test.ts` | 1 passed | 258.97 ms | `f2824e050b9c4d931b55e73921fb178405eee73a8c656731c76221f86733d668` | Proves 0 wall triangles inside flush concealed void, 17 assembly parts generated. |
| `tests/phase_2_2_pivot_door_void.test.ts` | 1 passed | 239.56 ms | `032837d31b17ff436c00cc348d13bf0ab27294148691638548e240e1738a032d` | Proves 0 wall triangles inside grand pivot void, 29 assembly parts generated. |
| `tests/phase_2_2_lifecycle_and_fallback.test.ts` | 3 passed | 260.67 ms | `e7f4598bfdf559fdb5159a100eced41488874bbc98dc73976a78c2de34b68ba4` | Validates missing pack fallback, JSON persistence roundtrip, and multi-opening wall integrity. |

---

### 6. Photographic Evidence & Visual Verification Ledger

| Artifact Filename | Dimensions | File Size | SHA-256 Checksum | Visual Content Proven |
|---|---|---|---|---|
| `artifacts/phase-2.2/candidate_concealed_door_viewer.png` | 1280x720 | 113,607 B | `dd53ff07fe66d848b57316b08efff15437c66aa8d84324d5b784aab83e85ef2e` | Flush concealed door installed in wall opening. Wall void cuts through cleanly; flush door panel with 5mm reveal lines visible; 13 draw calls. |
| `artifacts/phase-2.2/candidate_pivot_door_viewer.png` | 1280x720 | 115,824 B | `1f5971a2bc87947eb1b6662e8be374a3134e4dde3fb2299ce72468f4eb9694a1` | Grand pivot door installed in 1.4m x 2.8m wall opening. Vertical fluting, architectural pull handle, pivot hardware cleanly positioned in void; 13 draw calls. |

---

### 7. Historical & Baseline Immutable Preservations Ledger

| Entity / Project | Revision / Hash | Status | Verification Check |
|---|---|---|---|
| `main` Workspace Revision | `Revision 2620` | `IMMUTABLE / FROZEN` | Untouched. All Phase 2.2 work performed in isolated branch. |
| Protected Project `p26e3877b1c` | `Revision 6` | `IMMUTABLE / FROZEN` | Untouched. Zero writes to HA production entities or projects. |
| `domolux_foundation_pilot.fp3dpack` | `310be680f4886ea559a44458f3f80c657a7018c6ea309bc02be5b6fa1fe34346` | `IMMUTABLE` | Phase 2.1 legacy foundation pilot pack preserved verbatim. |
| `domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack` | `ba56f6beeae63be4a008c234a94672958ce7fa26a31c5dc73aa3593b16ce845b` | `IMMUTABLE` | Phase 2.1.2 desk pilot pack preserved verbatim. |

---

### 8. Audit Conclusion

All 11 formal deliverables (A through K), source modifications, compiled bundles, cryptographic keys, test suites, and photographic evidence have been compiled, verified, and indexed with zero discrepancies. Phase 2.2 meets all architectural, structural, and performance criteria.
