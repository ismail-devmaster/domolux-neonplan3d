# DOMOLUX PHASE 2.4 — AUTHORITATIVE EXISTING ASSET INVENTORY & GAP ANALYSIS

**Document ID:** `PHASE_2_4_EXISTING_ASSET_INVENTORY.md`  
**Classification:** Architectural Asset Ecosystem Discovery & Baseline Audit  
**Author:** Antigravity (Principal Architectural Asset Engineer & System Auditor)  
**Date:** 2026-11-28  
**Program:** DOMOLUX NeonPlan 3D Architectural Asset Ecosystem  
**Milestone:** Phase 2.4 — Signature Architectural Asset Ecosystem (20 Premium Assets)  
**Baseline Commit:** `1d81a33b785a641af3b4e24b3af792a2018d5d43`  
**Development Branch:** `feature/domolux-phase-2-4-signature-architectural-assets`  

---

## 1. Executive Summary & Inventory Scope

In accordance with Work Package A of the Phase 2.4 mandate, a comprehensive, forensic repository audit of the entire existing NeonPlan 3D and DOMOLUX asset ecosystem was conducted before defining or engineering any new assets.

The audit analyzed:
1. Built-in native core catalog assets (`frontend/src/model.ts`, `frontend/src/packages.ts`).
2. Installed and registered runtime packages (`domolux/dist/`, `custom_components/neonplan3d/packs.py`).
3. Source definition trees (`domolux/source/villa_200/`, `domolux/source/pilot/`, `domolux/source/phase_2_2/`).
4. Canonical catalog registries (`.claude/neonplan3d_full_asset_inventory/corrected_all_assets.json`).

### 1.1 High-Level Inventory Breakdown

| Repository Category | Total Discovered Assets | Operational Status |
|:---|:---:|:---:|
| **Native Core Catalog Items** | **92** | Registered Active |
| **Domolux Villa 200 Collection** | **200** | Compiled `.fp3dpack` in `domolux/dist/` |
| **Domolux Foundation & Pilot Packages** | **35** | Packaged & Signed |
| **Domolux Extension Source Modules** | **237** | Available in `domolux/source/` |
| **Total Unique Discovered IDs** | **564** | Fully Cataloged |

The exhaustive inventory dataset is preserved in machine-readable format at [asset_inventory.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_4/asset_inventory.json).

---

## 2. Category Distribution & Functional Typologies

The 564 cataloged assets span 10 primary functional typologies across residential and commercial domains:

| Functional Typology | Asset Count | Description & Dominant Components |
|:---|:---:|:---|
| **Furniture (General & Living)** | 148 | Sofas, armchairs, dining tables, sideboards, desks, beds. |
| **Architectural Elements & Openings** | 82 | Windows, doors, portals, staircases, ceiling rafts, cladding. |
| **Smart Home & Electrical Equipment** | 76 | Home Assistant entities, sensors, consoles, server racks, UPS. |
| **Bathroom, Spa & Wellness** | 64 | Vanities, tubs, sauna cabins, hammam equipment, bidets. |
| **Kitchen & Household Appliances** | 58 | Built-in ovens, refrigeration, dishwashers, coffee stations. |
| **Lighting Systems (Native & Custom)** | 42 | Pendants, downlights, ceiling fixtures, bollards, LED strips. |
| **Outdoor, Garden & Estate** | 38 | Pergolas, gates, outdoor kitchens, fire pits, sun loungers. |
| **Electronics & Entertainment** | 24 | AV equipment, hi-fi speakers, cinema screens, gaming pods. |
| **Decorations & Lifestyle Objects** | 20 | Mirrors, acoustic diffusers, wall art, sculptures. |
| **Specialist & Utility Assets** | 12 | Workshop storage, tool chests, pet care stations. |

---

## 3. Semantic Duplicate Analysis & Conflict Screening

To ensure the 20 proposed Phase 2.4 assets represent genuinely new architectural capabilities rather than redundant variations, multi-dimensional semantic duplicate screening was performed:

### 3.1 Screening Results & Replaced Candidates

| Proposed Candidate | Category | Screened Against Existing Assets | Finding | Action Taken |
|:---|:---:|:---|:---|:---:|
| `Signature Glass Balustrade System` | Architectural | Searched: `balustrade`, `railing`, `glass_rail` | 0 existing balustrades | **APPROVED (`arch_glass_balustrade`)** |
| `Sculpted Fluted Wall Panel Assembly` | Architectural | Screened against `fluted_timber_feature_wall` (19 basic wood boxes) | Distinct boiserie system with plinth, reveals, brass accents & PBR | **APPROVED (`arch_fluted_wall_panel`)** |
| `Concealed Architectural Cove Ceiling` | Architectural | Screened against `coffered_ceiling_system`, `luminous_stretch_ceiling` | 0 cove ceilings with indirect perimeter LED channel | **APPROVED (`arch_cove_ceiling`)** |
| `Monolithic Architectural Wall Niche` | Architectural | Screened against `architectural_display_niches` | Distinct Calacatta marble monolithic niche with brass trim | **APPROVED (`arch_wall_niche`)** |
| `Sculptural Column Cladding` | Architectural | Screened against `sculptural_interior_column` (solid monolithic shaft) | Distinct modular 4-quadrant fluted column cladding system | **APPROVED (`arch_column_cladding`)** |
| `Premium Slatted Spatial Divider` | Architectural | Screened against `sculptural_room_divider` (brass wireframe) | Distinct aerodynamic timber slat partition with pivot pins | **APPROVED (`arch_slatted_divider`)** |
| `Waterfall Stone Kitchen Island` | Built-In | Screened against `island` (basic wood block), `swim_up_bar_island` | 0 residential luxury waterfall stone islands | **APPROVED (`builtin_waterfall_island`)** |
| `Full-Height Pantry Cabinet` | Built-In | Screened against `butlers_pantry_wall` (wide storage wall) | Distinct tall bespoke pantry tower with pocket doors | **APPROVED (`builtin_pantry_cabinet`)** |
| `Floating Luxury Double Vanity` | Built-In | Screened against `washbasin`, `dressing_vanity` | 0 double vanities anywhere in repository | **APPROVED (`builtin_double_vanity`)** |
| `Walk-In Wardrobe Bay` | Built-In | Screened against `closet_island`, `motorized_closet_rail` | 0 modular open wardrobe structural bays | **APPROVED (`builtin_wardrobe_bay`)** |
| `Signature Media Wall Cabinetry` | Built-In | Screened against `av_equipment_cabinet` (low credenza) | Distinct full-height slatted acoustic media wall suite | **APPROVED (`builtin_media_wall`)** |
| `Sculptural Floating Entry Console` | Built-In | Screened against console tables | 0 floating wall-hung sculpted entry consoles | **APPROVED (`builtin_entry_console`)** |
| `Recessed Linear Light Channel` | Lighting | Screened against `led_strip`, `lamp_ceiling` | 0 recessed architectural trimless aluminum channels | **APPROVED (`light_linear_channel`)** |
| `Magnetic Track Lighting Assembly` | Lighting | Screened against `lamp_spot` | 0 magnetic track rails with articulated spotlight pods | **APPROVED (`light_magnetic_track`)** |
| `Sculptural Luxury Pendant Cluster` | Lighting | Screened against `lamp_pendant` (single globe) | Distinct multi-tier 5-pendant cluster in brass and glass | **APPROVED (`light_pendant_cluster`)** |
| `Architectural Wall Washer Sconce` | Lighting | Screened against `lamp_wall` | Distinct vertical milled brass grazing optic sconce | **APPROVED (`light_wall_washer_sconce`)** |
| `Integrated Planter Bench Assembly` | Biophilic | Screened against `bench`, `planter` | 0 architectural seating benches with integrated planters | **APPROVED (`bio_planter_bench`)** |
| **`Modular Living Green Wall`** | **Biophilic** | **Exact semantic overlap with `domolux.living_green_wall` (`villa_200`)** | **REPLACED TO PREVENT DUPLICATE** | **SUBSTITUTED: `bio_moss_acoustic_hex`** |
| `Sculptural Indoor Tree Planter` | Biophilic | Screened against `sculptural_indoor_planter` (empty trough) | Distinct architectural planter with procedural branching tree | **APPROVED (`bio_indoor_tree_planter`)** |
| `Biophilic Architectural Partition` | Biophilic | Screened against spatial dividers | Distinct brass & oak room divider with staggered foliage | **APPROVED (`bio_architectural_partition`)** |

### 3.2 Formal Substitution Justification for Candidate 18
The preliminary candidate `Modular Living Green Wall` was found to directly conflict with the existing `domolux.living_green_wall` asset (`villa_200/living_green_wall.json`, ID: `living_green_wall`, size `[2.2, 0.28, 2.8]`).  
To uphold the strict non-duplication rule, it is officially substituted with:
**`bio_moss_acoustic_hex` — Preserved Moss Hexagonal Acoustic Wall Array**
- **Dimensions:** $2.00\text{ m (W)} \times 0.15\text{ m (D)} \times 1.80\text{ m (H)}$, wall-mounted.
- **Architectural Distinction:** A high-end geometric wall art and acoustic relief system featuring interlocking hexagonal cells framed in American walnut and smoked oak, filled with three distinct natural moss varieties (reindeer, sheet, and cushion moss).

---

## 4. The 20 Approved Signature Asset IDs & Architecture

The 20 finalized, non-duplicative asset IDs for DOMOLUX Phase 2.4:

| Category | # | Asset ID | Official English Name | Mount | PBR Material Profile |
|:---|:---:|:---|:---|:---:|:---|
| **I. Architectural Systems** | 01 | `arch_glass_balustrade` | Signature Frameless Glass Balustrade System | Floor | Clear Tempered Glass & Brushed Brass |
| | 02 | `arch_fluted_wall_panel` | Sculpted Fluted Boiserie Wall Panel Assembly | Wall | American Walnut & Brushed Brass |
| | 03 | `arch_cove_ceiling` | Concealed Architectural Cove Ceiling Assembly | Ceiling | Architectural Gypsum & Indirect LED |
| | 04 | `arch_wall_niche` | Monolithic Calacatta Marble Architectural Niche | Wall | Calacatta Marble & Brushed Brass |
| | 05 | `arch_column_cladding` | Sculptural Fluted Column Cladding Assembly | Floor | Smoked Oak & Brushed Brass |
| | 06 | `arch_slatted_divider` | Premium Aerodynamic Slatted Spatial Divider | Floor | Smoked Oak & Brushed Brass Reveals |
| **II. Built-In Luxury Interiors** | 07 | `builtin_waterfall_island` | Waterfall Bookmatched Stone Kitchen Island | Floor | Calacatta Marble & American Walnut |
| | 08 | `builtin_pantry_cabinet` | Full-Height Architectural Pantry Tower | Floor | Smoked Oak & Brushed Brass |
| | 09 | `builtin_double_vanity` | Floating Luxury Dual-Basin Vanity System | Wall | Calacatta Marble, American Walnut |
| | 10 | `builtin_wardrobe_bay` | Walk-In Wardrobe Architectural Storage Bay | Floor | Smoked Oak & Brushed Brass |
| | 11 | `builtin_media_wall` | Signature Architectural Media Wall Suite | Floor | Calacatta Marble, Walnut, Fabric |
| | 12 | `builtin_entry_console` | Sculptural Radiused Floating Entry Console | Wall | Calacatta Marble & American Walnut |
| **III. Architectural Lighting** | 13 | `light_linear_channel` | Recessed Trimless Architectural Linear Light | Ceiling | Anodized Black Aluminum & Diffuser |
| | 14 | `light_magnetic_track` | Magnetic Track Lighting System with Pods | Ceiling | Matte Black Rail & Brushed Brass |
| | 15 | `light_pendant_cluster` | Sculptural Luxury Tiered Pendant Cluster | Ceiling | Hand-Blown Glass & Brushed Brass |
| | 16 | `light_wall_washer_sconce` | Architectural Dual-Grazing Wall Sconce | Wall | Milled Brushed Brass & Crystal Lens |
| **IV. Biophilic Architectural** | 17 | `bio_planter_bench` | Integrated Stone & Timber Planter Bench | Floor | Calacatta Marble, Smoked Oak, Foliage |
| | 18 | `bio_moss_acoustic_hex` | Preserved Moss Hexagonal Acoustic Relief | Wall | American Walnut, Smoked Oak, Moss |
| | 19 | `bio_indoor_tree_planter` | Sculptural Indoor Tree Architectural Planter | Floor | Matte White Fluted Ceramic & Foliage |
| | 20 | `bio_architectural_partition` | Biophilic Tiered Planter Spatial Partition | Floor | Brushed Brass, Smoked Oak & Plants |

---

## 5. Architectural Quality & Compliance Checklist

- [x] Baseline of 564 existing assets cataloged into `asset_inventory.json`.
- [x] Direct ID clashes checked: 0 clashes.
- [x] Semantic duplicate analysis executed: identified 1 overlap (`living_green_wall`), resolved via substitution (`bio_moss_acoustic_hex`).
- [x] All 20 assets assigned unique IDs, realistic metric dimensions, and valid category classifications.
- [x] Fully ready for technical specification and procedural geometry engineering.
