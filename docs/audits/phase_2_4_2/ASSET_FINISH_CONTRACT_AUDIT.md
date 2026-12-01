# DOMOLUX PHASE 2.4.2 — ASSET FINISH & PBR MATERIAL CONTRACT AUDIT
## Authoritative Resolution of Semantic Finish Roles vs. Physical PBR Material Identifiers

- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Evaluation Date:** November 28, 2026
- **Branch:** `feature/domolux-phase-2-4-2-contract-evidence-closure`
- **Baseline Commit:** `fb099c26c7b0fdf64b5fff2134595d2a0406c191`

---

## 1. THE CONTRACT INCONSISTENCY & FORENSIC INVESTIGATION

In Phase 2.4.1 documentation, two conflicting descriptions appeared regarding surface finishes:
- **Description A:** `wood | fabric | front | body`
- **Description B:** `wood | metal | stone | fabric | body`

Additionally, physical PBR materials were referenced (`oak_smoked`, `walnut_american`, `marble_calacatta`, `brass_brushed`).

### 1.1 Source-Level Implementation Trace
An exhaustive audit of the Python backend schema, TypeScript data models, and Three.js viewer builders was executed:

1. **Python Validation Schema (`custom_components/neonplan3d/packs.py:70`):**
   ```python
   vol.Optional("finish"): vol.In(["wood", "fabric", "front", "body"]),
   ```
   The backend voluptuous schema strictly restricts `finish` to the four semantic roles: `wood`, `fabric`, `front`, and `body`. Attempting to load an asset with `finish: "metal"` or `finish: "stone"` raises `vol.Invalid` and rejects the pack.

2. **TypeScript Data Model (`frontend/src/finishes.ts:16-17`):**
   ```typescript
   export type FinishRole = "wood" | "fabric" | "front" | "body";
   export const FINISH_ROLES: readonly FinishRole[] = ["wood", "fabric", "front", "body"];
   ```
   In the frontend, `FINISH_ROLES` is strictly typed as a 4-tuple. Furthermore, `tests/phase_2_3_material_contract.test.ts` line 14 enforces:
   ```typescript
   assert.ok(!FINISH_ROLES.includes("metal" as any), "'metal' is not a valid semantic finish role");
   ```

3. **Physical Material Separation (`frontend/src/packs.ts:43-45`):**
   ```typescript
   export interface PackPart {
     ...
     finish?: "wood" | "fabric" | "front" | "body";
     /** Optional physical PBR material reference (e.g. "oak_smoked", "brass_brushed") for Presentation Tier. */
     material?: string;
     ...
   }
   ```
   The data flow separates the logical role from the physical material:
   - **`finish` (Semantic Role):** Indicates which user-selectable finish swatch in the 2D editor modifies this part (`wood` for timbers, `fabric` for cushions/acoustic elements, `front` for cabinet door faces, `body` for carcass structures).
   - **`material` (Physical PBR Identifier):** References an explicit, physically based material in `PresentationMaterialRegistry` (`oak_smoked`, `walnut_american`, `marble_calacatta`, `brass_brushed`).
   - **`color` (Fallback Palette Role or Hex):** Standard base color or hex value (`#rrggbb`) used when presentation PBR is disabled or unavailable.

### 1.2 Inspection of the Actual 20 Assets
Direct JSON inspection of all 358 parts in `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack` confirms:
- **`finishes_used`:** Exactly `{'front', 'wood', 'fabric', 'body'}`.
- **Zero parts** in the compiled pack specify `"metal"` or `"stone"` as a `finish`.
- **`materials_used`:** Exactly `{'walnut_american', 'oak_smoked', 'brass_brushed', 'marble_calacatta'}`.
- **Conclusion:** The pack itself was 100% compliant with the true contract. Description B was a documentation error that conflated material categories with semantic finish roles.

---

## 2. CANONICAL 20-ASSET CONTRACT MAPPING TABLE

| # | Asset Identifier | Part Count | Finish Roles Present (`finish`) | Physical Materials Referenced (`material`) | Registry Resolution | Runtime Status |
|:---:|:---|:---:|:---|:---|:---|:---:|
| 1 | `arch_column_cladding` | 19 | `wood`, `body` | `oak_smoked`, `brass_brushed` | `pbr_smoked_oak`, `pbr_brushed_brass` | **VERIFIED** |
| 2 | `arch_cove_ceiling` | 17 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |
| 3 | `arch_fluted_wall_panel` | 23 | `wood`, `body` | `walnut_american`, `brass_brushed` | `pbr_american_walnut`, `pbr_brushed_brass` | **VERIFIED** |
| 4 | `arch_glass_balustrade` | 13 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |
| 5 | `arch_slatted_divider` | 34 | `wood`, `body` | `oak_smoked`, `brass_brushed` | `pbr_smoked_oak`, `pbr_brushed_brass` | **VERIFIED** |
| 6 | `arch_wall_niche` | 19 | `body` | `marble_calacatta`, `brass_brushed` | `pbr_calacatta_marble`, `pbr_brushed_brass` | **VERIFIED** |
| 7 | `bio_architectural_partition` | 18 | `wood`, `body` | `oak_smoked`, `marble_calacatta`, `brass_brushed` | `pbr_smoked_oak`, `pbr_calacatta_marble`, `pbr_brushed_brass` | **VERIFIED** |
| 8 | `bio_indoor_tree_planter` | 13 | `wood`, `body` | `oak_smoked`, `brass_brushed` | `pbr_smoked_oak`, `pbr_brushed_brass` | **VERIFIED** |
| 9 | `bio_moss_acoustic_hex` | 18 | `wood`, `body` | `walnut_american`, `brass_brushed` | `pbr_american_walnut`, `pbr_brushed_brass` | **VERIFIED** |
| 10 | `bio_planter_bench` | 19 | `wood`, `body` | `oak_smoked`, `marble_calacatta`, `brass_brushed` | `pbr_smoked_oak`, `pbr_calacatta_marble`, `pbr_brushed_brass` | **VERIFIED** |
| 11 | `builtin_double_vanity` | 22 | `front`, `body` | `marble_calacatta`, `walnut_american`, `brass_brushed` | `pbr_calacatta_marble`, `pbr_american_walnut`, `pbr_brushed_brass` | **VERIFIED** |
| 12 | `builtin_entry_console` | 11 | `front`, `body` | `marble_calacatta`, `walnut_american`, `brass_brushed` | `pbr_calacatta_marble`, `pbr_american_walnut`, `pbr_brushed_brass` | **VERIFIED** |
| 13 | `builtin_media_wall` | 22 | `wood`, `front`, `body`, `fabric` | `walnut_american`, `marble_calacatta`, `brass_brushed` | `pbr_american_walnut`, `pbr_calacatta_marble`, `pbr_brushed_brass` | **VERIFIED** |
| 14 | `builtin_pantry_cabinet` | 14 | `front`, `body` | `oak_smoked`, `marble_calacatta`, `brass_brushed` | `pbr_smoked_oak`, `pbr_calacatta_marble`, `pbr_brushed_brass` | **VERIFIED** |
| 15 | `builtin_wardrobe_bay` | 25 | `front`, `body` | `oak_smoked`, `brass_brushed` | `pbr_smoked_oak`, `pbr_brushed_brass` | **VERIFIED** |
| 16 | `builtin_waterfall_island` | 16 | `front`, `body` | `marble_calacatta`, `walnut_american`, `brass_brushed` | `pbr_calacatta_marble`, `pbr_american_walnut`, `pbr_brushed_brass` | **VERIFIED** |
| 17 | `light_linear_channel` | 7 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |
| 18 | `light_magnetic_track` | 19 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |
| 19 | `light_pendant_cluster` | 21 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |
| 20 | `light_wall_washer_sconce` | 8 | `body` | `brass_brushed` | `pbr_brushed_brass` | **VERIFIED** |

---

## 3. AUDIT CONCLUSION & ENFORCEMENT
1. **Authoritative Contract Established:** Semantic finish roles are strictly `wood`, `fabric`, `front`, `body`.
2. **Physical Materials Independent:** Physical PBR materials are independent string identifiers resolved by `PresentationMaterialRegistry`.
3. **Automated Enforcement:** Verified by targeted test suite `tests/phase_2_4_2_asset_contract_and_geometry.test.ts` (100% pass).
