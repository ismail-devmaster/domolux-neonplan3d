# DOMOLUX — PHASE 2.1.2
## BACKEND–FRONTEND CONTRACT COMPATIBILITY & FINISH-ROLE ALIGNMENT

**Platform:** NeonPlan 3D / Home Assistant  
**Subsystem:** Asset Schema, Finish Roles & Runtime Material Binding  
**Status:** FULLY ALIGNED & VERIFIED

---

## 1. Finish-Role Contract Matrix

A comprehensive trace of semantic finish handling was conducted across all four layers of the NeonPlan 3D architecture:

| Contract Element | Asset Source JSON | Python Backend (`packs.py:L70`) | TypeScript Frontend (`finishes.ts:L16`) | Actual 3D Renderer (`furniture.ts:L2835`) | Evaluation & Fallback Behavior |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **`wood`** | Supported | **ACCEPTED** (`vol.In`) | **TYPED** (`FinishRole`) | **ACTIVE** (`finish?.wood`) | Applied to slabs, tops, and structural furniture members. Full support. |
| **`fabric`** | Supported | **ACCEPTED** (`vol.In`) | **TYPED** (`FinishRole`) | **ACTIVE** (`finish?.fabric`) | Applied to upholstery, cushions, and textiles. Full support. |
| **`front`** | Supported | **ACCEPTED** (`vol.In`) | **TYPED** (`FinishRole`) | **ACTIVE** (`finish?.front`) | Applied to drawer faces and cabinet door fronts. Full support. |
| **`body`** | Supported | **ACCEPTED** (`vol.In`) | **TYPED** (`FinishRole`) | **ACTIVE** (`finish?.white` / carcass)| Applied to carcasses, desks, and blotters. Full support. |
| **`metal`** | **REMEDIATED** | **REJECTED** (`not_in_list`)| **UNSUPPORTED** (Not in union)| **NO-OP** (Falls back to `p.color`)| **Defect resolved:** Removed from parts; parts retain explicit `#c8a038`. |

---

## 2. Forensic Analysis of the Contract Discrepancy

### 2.1 The Underlying Defect in Phase 2.1
In Phase 2.1, the asset author attempted to represent brushed brass hardware components using:
`"finish": "metal"`
This introduced three structural discrepancies:
1. **Backend Validation Failure:** In `custom_components/neonplan3d/packs.py`:
   `vol.Optional("finish"): vol.In(["wood", "fabric", "front", "body"])`
   When `verify_pack()` or `validate_payload()` processes a part with `"finish": "metal"`, Voluptuous raises an exception triggering `PackError("needs_update")`.
2. **Frontend Type System Violation:** In `frontend/src/finishes.ts`:
   `export type FinishRole = "wood" | "fabric" | "front" | "body";`
   `export const FINISH_ROLES: readonly FinishRole[] = ["wood", "fabric", "front", "body"];`
   `"metal"` is not a valid member of the `FinishRole` type.
3. **Renderer No-Op:** In `frontend/src/viewer/furniture.ts`:
   `const own = p.finish ? finishTargetOf(p.finish) : null;`
   `const ownSide = own ? finish?.[own] : undefined;`
   Because `finish` maps only `wood`, `fabric`, `front`, and `white`, `finish?.[own]` evaluated to `undefined`, falling back directly to `packColor(p.color, false)`.

### 2.2 Why Path A is the Semantically Correct Resolution
Three remediation paths were evaluated under the executive mandate:
- **Path C (Schema Evolution):** Adding `"metal"` to `packs.py` and `finishes.ts`.
  *Rejected:* The furniture rendering path does not currently implement metallic physical shaders or normal mapping. Declaring `"metal"` in the schema would create a false semantic contract where the system promises a customizable metallic finish swatch that does not exist in the editor or shader pipeline.
- **Path B (Mapping to Generic Roles):** Mapping brass hardware to `"wood"` or `"body"`.
  *Rejected:* Strictly prohibited by the executive mandate. Assigning metal to wood is semantically false and causes hardware to change color if a user applies a wood finish swatch.
- **Path A (Removal of Optional Role with Explicit Color Retention):**
  *Selected:* In NeonPlan 3D, `finish` is strictly optional (`vol.Optional("finish")`). Parts without a finish are rendered with their fixed, authentic architectural color (`color: "#c8a038"`). This preserves the intended visual appearance, ensures 100% backend validation pass, and avoids faking metallic PBR features.

---

## 3. Automated Parity & Contract Regression Enforcement

To guarantee that backend and frontend definitions never drift out of sync, the automated test [`tests/phase_2_1_2_contract_parity.test.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_2_1_2_contract_parity.test.ts) was implemented:
- Dynamically parses `custom_components/neonplan3d/packs.py` to extract the `vol.In` list.
- Imports `FINISH_ROLES` directly from `frontend/src/finishes.ts`.
- Asserts that both arrays contain identical elements: `["body", "fabric", "front", "wood"]`.
- Asserts that every part in `fur_exec_partner_desk.json` has either no `finish` or a finish in `FINISH_ROLES`.
- Asserts that candidate pack `domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack` contains zero unauthorized assets.
