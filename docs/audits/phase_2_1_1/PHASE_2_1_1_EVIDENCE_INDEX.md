# DOMOLUX — PHASE 2.1.1
## COMPREHENSIVE EVIDENCE INDEX & VERIFICATION REGISTER

**Platform:** NeonPlan 3D  
**Audit Target:** Phase 2.1 Foundation Pilot Pack  
**Verification Date:** 2026-11-27

---

## 1. Evidence Verification Status Taxonomy

Every claim and artifact in this audit is classified under one of the following evidence standards:
- **`DIRECTLY_VERIFIED`:** Verified by direct inspection of source code, binary headers, or files on disk.
- **`REPRODUCED`:** Verified by fresh, independent re-execution of test suites, build tools, or benchmark scripts.
- **`DERIVED_FROM_RAW_DATA`:** Calculated independently from original raw measurement arrays.
- **`REPORTED_BUT_NOT_VERIFIED`:** Stated in documentation but lacking primary measurement traces.
- **`INFERRED`:** Deduced logically from architecture constraints.
- **`NOT_VERIFIABLE`:** Inaccessible due to security boundaries or missing instrumentation.

---

## 2. Master Evidence Index

| ID | Evidence Artifact Path | SHA-256 Checksum | Target Claim / Finding | Verification Status |
| :---: | :--- | :--- | :--- | :---: |
| **EV-01** | `domolux/dist/domolux_foundation_pilot.fp3dpack` | `310be68075d76734aa8c06098d68a008d972b407750e0201cfb40ddd616cc3e2` | Package size (19,423 B) and Ed25519 signature validity. | `DIRECTLY_VERIFIED` |
| **EV-02** | `docs/data/pilot_pack_benchmark_results.json` | `e1366752a4c9af8a65bb9f54d4e5950c67ebcc0f05327d1744bee7861d3ee9d3` | 14 Draw Calls constant, 60 FPS performance matrix on Intel GPU. | `DERIVED_FROM_RAW_DATA` |
| **EV-03** | `domolux/source/pilot/fur_exec_partner_desk.json` | `41c716e5d55f368897790fbe01c19a8aebac90714da914b955bec78efe5e51d1` | Desk 28 parts, dimensions 2.0×0.9×0.76m, invalid finish role `"metal"`. | `DIRECTLY_VERIFIED` |
| **EV-04** | `domolux/source/pilot/door_grand_pivot.json` | `5ffe7f6d54caf37e763e95c4c68c78686b3e45fd3205b65e438cd83f78dbc15e` | Pivot door 29 parts, dimensions 1.4×0.25×2.8m, lack of opening binding. | `DIRECTLY_VERIFIED` |
| **EV-05** | `domolux/source/pilot/door_flush_concealed.json` | `5bc13678a7f6de7a171bb8730464c8d9985af2cfbaf4361a5fe48eabc812fe1f` | Flush door 17 parts, dimensions 1.0×0.15×2.4m, lack of opening binding. | `DIRECTLY_VERIFIED` |
| **EV-06** | `custom_components/neonplan3d/packs.py` (L70) | `4859a859c23ea3cfbc1e06fa70f209ee88688ca05a10842db13c326e06b9b3e1` | Schema limitation: `vol.In(["wood", "fabric", "front", "body"])`. | `DIRECTLY_VERIFIED` |
| **EV-07** | `frontend/src/viewer/viewer3d.ts` (L3298) | `f14be869fd71b7ae4d8a3bd3627babbc58dc2d42cea1a40c531d72fc31025df9` | Material disconnect: `presRegistry` applies exclusively to `geo.floor`. | `DIRECTLY_VERIFIED` |
| **EV-08** | `frontend/src/viewer/build.ts` (L393–470) | `cd7875532f2d57da9ae725fbde33f28faa1c5aa5950e9700125bde50bd80ae25` | Wall opening voids generated only via `OpeningInfo` on `floor.openings`. | `DIRECTLY_VERIFIED` |
| **EV-09** | `custom_components/neonplan3d/frontend/neonplan3d-3d.js` | *Size: 980,678 bytes* | Bundle budget headroom is 7,482 bytes (0.76%). | `DIRECTLY_VERIFIED` |
| **EV-10** | `frontend/src/textures/oak_smoked_diffuse.png` | `fe5ceb3979eaec327f123d4bb1b1c602c3bb92c81e353841a13e2f5b80a65662` | Smoked oak diffuse texture (1024×1024 sRGB). | `DIRECTLY_VERIFIED` |
| **EV-11** | `frontend/src/textures/brass_brushed_diffuse.png`| `54b50596323b723f03b8786f4be388e04bce65da01fa625292a0e28f1e6ba681` | Brushed brass diffuse texture (1024×1024 sRGB). | `DIRECTLY_VERIFIED` |
| **EV-12** | `artifacts/phase-2.1-pilot/gate1/gate1_desk_performance_tier.png` | `bf165fa9e3bf5fe75f4c2c985e936fd86bc0923fd0cc629d01c62bf2113562ec` | Headed Chrome render (1280×800) of Desk in Performance Tier. | `DIRECTLY_VERIFIED` |
| **EV-13** | `artifacts/phase-2.1-pilot/gate1/gate1_desk_presentation_tier.png`| `eb4064b8319522cab8ec371da6cbb56336337b435fec943fc1f7f092c56a9aa7` | Headed Chrome render (1280×800) of Desk in Presentation Tier. | `DIRECTLY_VERIFIED` |
| **EV-14** | `artifacts/phase-2.1-pilot/gate2/gate2_pivot_door_performance_tier.png` | `7ddd01b55603ac608e0c4fb53a1a7c7222b9b67374707457044310e878494195` | Headed Chrome render (1280×800) of Pivot Door in Performance Tier. | `DIRECTLY_VERIFIED` |
| **EV-15** | `artifacts/phase-2.1-pilot/gate2/gate2_pivot_door_presentation_tier.png`| `7d0cb776edde3eadc236421b5e469c264bb67b04cd266b4d339e9a8ed90fa932` | Headed Chrome render (1280×800) of Pivot Door in Presentation Tier. | `DIRECTLY_VERIFIED` |
| **EV-16** | `artifacts/phase-2.1-pilot/gate3/gate3_flush_door_performance_tier.png` | `0157d0c03dd83839bd4fd3559d33c1e14e57e8c5191af1f6edbc241fb39a876f` | Headed Chrome render (1280×800) of Flush Door in Performance Tier. | `DIRECTLY_VERIFIED` |
| **EV-17** | `artifacts/phase-2.1-pilot/gate3/gate3_flush_door_presentation_tier.png`| `e6832d62137ec0b8c73f03d1b6ef4850a35100fe8d4553fc0c4bfdea0991e7c3` | Headed Chrome render (1280×800) of Flush Door in Presentation Tier. | `DIRECTLY_VERIFIED` |
| **EV-18** | `tests/pilot_pack_integrity.test.ts` | `cf69ff2fe89ba8dfb2fc377755353592c30ba2338d38865f3f27f093a19b889b` | Verified Ed25519 signature check and tamper rejection (Pass 1/1). | `REPRODUCED` |
| **EV-19** | `frontend/npm test` | *748 tests* | Full regression test suite passing 100% with zero regressions. | `REPRODUCED` |
