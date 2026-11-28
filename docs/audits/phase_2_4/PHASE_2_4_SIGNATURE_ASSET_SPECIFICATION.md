# DOMOLUX PHASE 2.4 — SIGNATURE ARCHITECTURAL ASSET SPECIFICATIONS

**Document ID:** `PHASE_2_4_SIGNATURE_ASSET_SPECIFICATION.md`  
**Classification:** Authoritative Technical Asset Specification  
**Author:** Antigravity (Principal Architectural Asset Engineer)  
**Date:** 2026-11-28  
**Program:** DOMOLUX NeonPlan 3D Architectural Asset Ecosystem  
**Milestone:** Phase 2.4 — Signature Architectural Asset Ecosystem (20 Premium Assets)  

---

## 1. Master Architectural Asset Summary Matrix

| No. | Asset ID | Official English Name | Category | Dimensions (W x D x H) | Mount | Parts | Triangles | PBR Materials |
|:---:|:---|:---|:---|:---:|:---:|:---:|:---:|:---|
| 01 | `arch_glass_balustrade` | **Domolux Signature Frameless Glass Balustrade System** | Architectural Systems | 2.40 x 0.12 x 1.05m | `floor` | 13 | 156 | brass_brushed |
| 02 | `arch_fluted_wall_panel` | **Domolux Sculpted Fluted Boiserie Wall Panel Assembly** | Architectural Systems | 2.40 x 0.08 x 2.70m | `wall` | 23 | 636 | brass_brushed, walnut_american |
| 03 | `arch_cove_ceiling` | **Domolux Concealed Architectural Cove Ceiling Assembly** | Architectural Systems | 3.00 x 3.00 x 0.25m | `ceiling` | 17 | 204 | brass_brushed |
| 04 | `arch_wall_niche` | **Domolux Monolithic Calacatta Marble Architectural Niche** | Architectural Systems | 1.20 x 0.28 x 2.10m | `wall` | 19 | 268 | brass_brushed, marble_calacatta |
| 05 | `arch_column_cladding` | **Domolux Sculptural Fluted Column Cladding Assembly** | Architectural Systems | 0.65 x 0.65 x 2.80m | `floor` | 19 | 468 | brass_brushed, oak_smoked |
| 06 | `arch_slatted_divider` | **Domolux Aerodynamic Timber Slat Spatial Divider** | Architectural Systems | 2.20 x 0.18 x 2.70m | `floor` | 34 | 808 | brass_brushed, oak_smoked |
| 07 | `builtin_waterfall_island` | **Domolux Waterfall Bookmatched Stone Kitchen Island** | Built-In Luxury Interior Systems | 2.80 x 1.10 x 0.92m | `floor` | 16 | 192 | brass_brushed, marble_calacatta, walnut_american |
| 08 | `builtin_pantry_cabinet` | **Domolux Full-Height Architectural Pantry Tower** | Built-In Luxury Interior Systems | 1.20 x 0.65 x 2.40m | `floor` | 14 | 208 | brass_brushed, marble_calacatta, oak_smoked |
| 09 | `builtin_double_vanity` | **Domolux Floating Luxury Dual-Basin Vanity System** | Built-In Luxury Interior Systems | 1.80 x 0.55 x 0.85m | `wall` | 22 | 344 | brass_brushed, marble_calacatta, walnut_american |
| 10 | `builtin_wardrobe_bay` | **Domolux Walk-In Wardrobe Architectural Storage Bay** | Built-In Luxury Interior Systems | 2.00 x 0.60 x 2.40m | `floor` | 25 | 320 | brass_brushed, oak_smoked |
| 11 | `builtin_media_wall` | **Domolux Signature Architectural Media Wall Suite** | Built-In Luxury Interior Systems | 3.20 x 0.45 x 2.40m | `floor` | 22 | 264 | brass_brushed, marble_calacatta, oak_smoked, walnut_american |
| 12 | `builtin_entry_console` | **Domolux Sculptural Radiused Floating Entry Console** | Built-In Luxury Interior Systems | 1.40 x 0.35 x 0.28m | `wall` | 11 | 172 | brass_brushed, marble_calacatta, walnut_american |
| 13 | `light_linear_channel` | **Domolux Recessed Trimless Architectural Linear Light** | Architectural Lighting Systems | 2.40 x 0.08 x 0.08m | `ceiling` | 7 | 84 | brass_brushed |
| 14 | `light_magnetic_track` | **Domolux Magnetic Track Lighting System with Pods** | Architectural Lighting Systems | 2.00 x 0.06 x 0.18m | `ceiling` | 19 | 468 | brass_brushed |
| 15 | `light_pendant_cluster` | **Domolux Sculptural Luxury Tiered Pendant Cluster** | Architectural Lighting Systems | 1.10 x 1.10 x 1.40m | `ceiling` | 21 | 672 | brass_brushed |
| 16 | `light_wall_washer_sconce` | **Domolux Architectural Dual-Grazing Wall Sconce** | Architectural Lighting Systems | 0.15 x 0.12 x 0.45m | `wall` | 8 | 96 | brass_brushed |
| 17 | `bio_planter_bench` | **Domolux Integrated Stone & Timber Planter Bench** | Signature Biophilic Architectural Elements | 2.20 x 0.70 x 0.95m | `floor` | 19 | 228 | brass_brushed, marble_calacatta, oak_smoked |
| 18 | `bio_moss_acoustic_hex` | **Domolux Preserved Moss Hexagonal Acoustic Relief** | Signature Biophilic Architectural Elements | 2.00 x 0.15 x 1.80m | `wall` | 18 | 536 | brass_brushed, oak_smoked, walnut_american |
| 19 | `bio_indoor_tree_planter` | **Domolux Sculptural Indoor Tree Architectural Planter** | Signature Biophilic Architectural Elements | 1.20 x 1.20 x 2.40m | `floor` | 13 | 416 | brass_brushed, oak_smoked |
| 20 | `bio_architectural_partition` | **Domolux Biophilic Tiered Planter Spatial Partition** | Signature Biophilic Architectural Elements | 2.40 x 0.40 x 2.40m | `floor` | 18 | 216 | brass_brushed, marble_calacatta, oak_smoked |

---

## 2. Detailed Technical Asset Specifications by Category

### Architectural Systems

#### 01. `arch_glass_balustrade` — Domolux Signature Frameless Glass Balustrade System
- **Multilingual Designations:**
  - **EN:** Domolux Signature Frameless Glass Balustrade System
  - **DE:** Domolux Rahmenloses Glasgeländersystem
  - **AR:** نظام درابزين زجاجي بدون إطار دومولوكس
- **Primary Architectural Role:** stairs / living, outdoor, hall
- **Physical Metric Dimensions:** Width: 2.40m, Depth: 0.12m, Height: 1.05m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 13 procedural components (156 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.0]`, size `[1.0, 0.7, 0.12]`, color `#c8a038`, mat: `brass_brushed`
  02. `box` at `[0, 0, 0.02]`, size `[0.98, 0.5, 0.1]`, color `#1a1a1a`
  03. `box` at `[-0.38, 0, 0.0]`, size `[0.08, 0.75, 0.14]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[-0.13, 0, 0.0]`, size `[0.08, 0.75, 0.14]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[0.13, 0, 0.0]`, size `[0.08, 0.75, 0.14]`, color `#c8a038`, mat: `brass_brushed`
  06. `box` at `[0.38, 0, 0.0]`, size `[0.08, 0.75, 0.14]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[-0.33, 0, 0.12]`, size `[0.315, 0.12, 0.84]`, color `#e0f0f8`
  08. `box` at `[0.0, 0, 0.12]`, size `[0.315, 0.12, 0.84]`, color `#e0f0f8`
  09. `box` at `[0.33, 0, 0.12]`, size `[0.315, 0.12, 0.84]`, color `#e0f0f8`
  10. `box` at `[0, 0, 0.96]`, size `[1.0, 0.35, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  11. `box` at `[0, 0, 0.94]`, size `[0.98, 0.2, 0.02]`, color `#1a1a1a`
  12. `box` at `[-0.495, 0, 0.0]`, size `[0.01, 0.4, 1.0]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[0.495, 0, 0.0]`, size `[0.01, 0.4, 1.0]`, color `#c8a038`, mat: `brass_brushed`

#### 02. `arch_fluted_wall_panel` — Domolux Sculpted Fluted Boiserie Wall Panel Assembly
- **Multilingual Designations:**
  - **EN:** Domolux Sculpted Fluted Boiserie Wall Panel Assembly
  - **DE:** Domolux Kannelierte Wandpaneel-Baugruppe
  - **AR:** لوحة جدارية مخددة منحوتة دومولوكس
- **Primary Architectural Role:** wall / living, bedroom, office
- **Physical Metric Dimensions:** Width: 2.40m, Depth: 0.08m, Height: 2.70m
- **Mounting & Placement:** `wall` (Wall Offset Y: 0.0m)
- **Geometry Construction:** 23 procedural components (636 triangles).
- **PBR Material References:** brass_brushed, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.35, 0.0]`, size `[1.0, 0.3, 1.0]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  02. `box` at `[0, -0.15, 0.0]`, size `[1.0, 0.5, 0.05]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  03. `box` at `[0, -0.1, 0.05]`, size `[1.0, 0.45, 0.01]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[0, -0.15, 0.96]`, size `[1.0, 0.5, 0.04]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  05. `box` at `[0, -0.1, 0.95]`, size `[1.0, 0.45, 0.01]`, color `#c8a038`, mat: `brass_brushed`
  06. `cyl` at `[-0.4439, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  07. `cyl` at `[-0.3917, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  08. `cyl` at `[-0.3394, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  09. `cyl` at `[-0.2872, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  10. `cyl` at `[-0.235, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  11. `cyl` at `[-0.1828, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  12. `cyl` at `[-0.1306, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  13. `cyl` at `[-0.0783, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  14. `cyl` at `[-0.0261, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  15. `cyl` at `[0.0261, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  16. `cyl` at `[0.0783, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  17. `cyl` at `[0.1306, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  18. `cyl` at `[0.1828, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  19. `cyl` at `[0.235, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  20. `cyl` at `[0.2872, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  21. `cyl` at `[0.3394, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  22. `cyl` at `[0.3917, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  23. `cyl` at `[0.4439, 0.15, 0.06]`, size `[0.045, 0.4, 0.89]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`

#### 03. `arch_cove_ceiling` — Domolux Concealed Architectural Cove Ceiling Assembly
- **Multilingual Designations:**
  - **EN:** Domolux Concealed Architectural Cove Ceiling Assembly
  - **DE:** Domolux Abgehängte Voutendecke mit Indirektlicht
  - **AR:** سقف مستعار بإضاءة مخفية دومولوكس
- **Primary Architectural Role:** ceiling / living, dining, bedroom
- **Physical Metric Dimensions:** Width: 3.00m, Depth: 3.00m, Height: 0.25m
- **Mounting & Placement:** `ceiling`, Light Profile: `ceiling`
- **Geometry Construction:** 17 procedural components (204 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.42, 0.0]`, size `[1.0, 0.16, 0.8]`, color `#dedbd5`, finish: `body`
  02. `box` at `[0, 0.42, 0.0]`, size `[1.0, 0.16, 0.8]`, color `#dedbd5`, finish: `body`
  03. `box` at `[-0.42, 0, 0.0]`, size `[0.16, 0.68, 0.8]`, color `#dedbd5`, finish: `body`
  04. `box` at `[0.42, 0, 0.0]`, size `[0.16, 0.68, 0.8]`, color `#dedbd5`, finish: `body`
  05. `box` at `[0, -0.32, 0.5]`, size `[0.8, 0.08, 0.1]`, color `#dedbd5`, finish: `body`
  06. `box` at `[0, 0.32, 0.5]`, size `[0.8, 0.08, 0.1]`, color `#dedbd5`, finish: `body`
  07. `box` at `[-0.32, 0, 0.5]`, size `[0.08, 0.56, 0.1]`, color `#dedbd5`, finish: `body`
  08. `box` at `[0.32, 0, 0.5]`, size `[0.08, 0.56, 0.1]`, color `#dedbd5`, finish: `body`
  09. `box` at `[0, -0.32, 0.62]`, size `[0.78, 0.04, 0.06]`, color `#fff5e6`, glow: true
  10. `box` at `[0, 0.32, 0.62]`, size `[0.78, 0.04, 0.06]`, color `#fff5e6`, glow: true
  11. `box` at `[-0.32, 0, 0.62]`, size `[0.04, 0.54, 0.06]`, color `#fff5e6`, glow: true
  12. `box` at `[0.32, 0, 0.62]`, size `[0.04, 0.54, 0.06]`, color `#fff5e6`, glow: true
  13. `box` at `[0, 0, 0.85]`, size `[0.6, 0.6, 0.15]`, color `#f5f3f0`, finish: `body`
  14. `box` at `[0, -0.3, 0.83]`, size `[0.62, 0.02, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  15. `box` at `[0, 0.3, 0.83]`, size `[0.62, 0.02, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[-0.3, 0, 0.83]`, size `[0.02, 0.62, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  17. `box` at `[0.3, 0, 0.83]`, size `[0.02, 0.62, 0.04]`, color `#c8a038`, mat: `brass_brushed`

#### 04. `arch_wall_niche` — Domolux Monolithic Calacatta Marble Architectural Niche
- **Multilingual Designations:**
  - **EN:** Domolux Monolithic Calacatta Marble Architectural Niche
  - **DE:** Domolux Monolithische Calacatta-Marmornische
  - **AR:** تجويف جداري معماري من رخام كالاكاتا دومولوكس
- **Primary Architectural Role:** wall / bath, living, hall
- **Physical Metric Dimensions:** Width: 1.20m, Depth: 0.28m, Height: 2.10m
- **Mounting & Placement:** `wall` (Wall Offset Y: 0.15m)
- **Geometry Construction:** 19 procedural components (268 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.4, 0.0]`, size `[1.0, 0.2, 1.0]`, color `#ffffff`, mat: `marble_calacatta`
  02. `box` at `[-0.44, 0.1, 0.0]`, size `[0.12, 0.8, 1.0]`, color `#ffffff`, mat: `marble_calacatta`
  03. `box` at `[0.44, 0.1, 0.0]`, size `[0.12, 0.8, 1.0]`, color `#ffffff`, mat: `marble_calacatta`
  04. `box` at `[0, 0.1, 0.0]`, size `[1.0, 0.8, 0.08]`, color `#ffffff`, mat: `marble_calacatta`
  05. `box` at `[0, 0.1, 0.94]`, size `[1.0, 0.8, 0.06]`, color `#ffffff`, mat: `marble_calacatta`
  06. `box` at `[-0.37, 0.45, 0.08]`, size `[0.02, 0.1, 0.86]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[0.37, 0.45, 0.08]`, size `[0.02, 0.1, 0.86]`, color `#c8a038`, mat: `brass_brushed`
  08. `box` at `[0, 0.45, 0.08]`, size `[0.76, 0.1, 0.015]`, color `#c8a038`, mat: `brass_brushed`
  09. `box` at `[0, 0.45, 0.925]`, size `[0.76, 0.1, 0.015]`, color `#c8a038`, mat: `brass_brushed`
  10. `box` at `[0, 0.05, 0.38]`, size `[0.74, 0.7, 0.035]`, color `#ffffff`, mat: `marble_calacatta`
  11. `box` at `[0, 0.4, 0.38]`, size `[0.74, 0.04, 0.035]`, color `#c8a038`, mat: `brass_brushed`
  12. `box` at `[-0.36, 0.05, 0.36]`, size `[0.02, 0.7, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[0.36, 0.05, 0.36]`, size `[0.02, 0.7, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  14. `box` at `[0, 0.05, 0.68]`, size `[0.74, 0.7, 0.035]`, color `#ffffff`, mat: `marble_calacatta`
  15. `box` at `[0, 0.4, 0.68]`, size `[0.74, 0.04, 0.035]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[-0.36, 0.05, 0.66]`, size `[0.02, 0.7, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  17. `box` at `[0.36, 0.05, 0.66]`, size `[0.02, 0.7, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  18. `cyl` at `[0, 0.05, 0.92]`, size `[0.14, 0.14, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  19. `cyl` at `[0, 0.05, 0.915]`, size `[0.08, 0.08, 0.01]`, color `#fff2db`, glow: true

#### 05. `arch_column_cladding` — Domolux Sculptural Fluted Column Cladding Assembly
- **Multilingual Designations:**
  - **EN:** Domolux Sculptural Fluted Column Cladding Assembly
  - **DE:** Domolux Kannelierte Säulenverkleidung
  - **AR:** كسوة أعمدة مخددة منحوتة دومولوكس
- **Primary Architectural Role:** wall / living, hall, office
- **Physical Metric Dimensions:** Width: 0.65m, Depth: 0.65m, Height: 2.80m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 19 procedural components (468 triangles).
- **PBR Material References:** brass_brushed, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.0]`, size `[0.94, 0.94, 0.06]`, color `#c8a038`, mat: `brass_brushed`
  02. `box` at `[0, 0, 0.06]`, size `[0.9, 0.9, 0.02]`, color `#1a1a1a`
  03. `box` at `[0, 0, 0.08]`, size `[0.86, 0.86, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[0, 0, 0.12]`, size `[0.78, 0.78, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  05. `cyl` at `[-0.34, -0.34, 0.12]`, size `[0.2, 0.2, 0.78]`, color `#322822`, finish: `wood`, mat: `oak_smoked`
  06. `cyl` at `[-0.34, 0.34, 0.12]`, size `[0.2, 0.2, 0.78]`, color `#322822`, finish: `wood`, mat: `oak_smoked`
  07. `cyl` at `[0.34, -0.34, 0.12]`, size `[0.2, 0.2, 0.78]`, color `#322822`, finish: `wood`, mat: `oak_smoked`
  08. `cyl` at `[0.34, 0.34, 0.12]`, size `[0.2, 0.2, 0.78]`, color `#322822`, finish: `wood`, mat: `oak_smoked`
  09. `cyl` at `[-0.18, -0.38, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  10. `cyl` at `[-0.18, 0.38, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  11. `cyl` at `[0.18, -0.38, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  12. `cyl` at `[0.18, 0.38, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  13. `cyl` at `[-0.38, -0.18, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  14. `cyl` at `[0.38, -0.18, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  15. `cyl` at `[-0.38, 0.18, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  16. `cyl` at `[0.38, 0.18, 0.12]`, size `[0.08, 0.08, 0.78]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  17. `box` at `[0, 0, 0.9]`, size `[0.86, 0.86, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  18. `box` at `[0, 0, 0.94]`, size `[0.9, 0.9, 0.02]`, color `#1a1a1a`
  19. `box` at `[0, 0, 0.96]`, size `[0.94, 0.94, 0.04]`, color `#c8a038`, mat: `brass_brushed`

#### 06. `arch_slatted_divider` — Domolux Aerodynamic Timber Slat Spatial Divider
- **Multilingual Designations:**
  - **EN:** Domolux Aerodynamic Timber Slat Spatial Divider
  - **DE:** Domolux Aerodynamischer Holzlamellen-Raumteiler
  - **AR:** فاصل مساحي بشرائح خشبية انسيابية دومولوكس
- **Primary Architectural Role:** living / living, dining, office, hall
- **Physical Metric Dimensions:** Width: 2.20m, Depth: 0.18m, Height: 2.70m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 34 procedural components (808 triangles).
- **PBR Material References:** brass_brushed, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.0]`, size `[1.0, 0.9, 0.04]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  02. `box` at `[0, 0, 0.04]`, size `[0.98, 0.8, 0.015]`, color `#c8a038`, mat: `brass_brushed`
  03. `box` at `[0, 0, 0.96]`, size `[0.98, 0.8, 0.015]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[0, 0, 0.975]`, size `[1.0, 0.9, 0.025]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  05. `cyl` at `[-0.405, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  06. `cyl` at `[-0.405, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[-0.405, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  08. `cyl` at `[-0.315, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  09. `cyl` at `[-0.315, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  10. `box` at `[-0.315, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  11. `cyl` at `[-0.225, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  12. `cyl` at `[-0.225, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[-0.225, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  14. `cyl` at `[-0.135, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  15. `cyl` at `[-0.135, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[-0.135, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  17. `cyl` at `[-0.045, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  18. `cyl` at `[-0.045, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  19. `box` at `[-0.045, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  20. `cyl` at `[0.045, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  21. `cyl` at `[0.045, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  22. `box` at `[0.045, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  23. `cyl` at `[0.135, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  24. `cyl` at `[0.135, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  25. `box` at `[0.135, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  26. `cyl` at `[0.225, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  27. `cyl` at `[0.225, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  28. `box` at `[0.225, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  29. `cyl` at `[0.315, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  30. `cyl` at `[0.315, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  31. `box` at `[0.315, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  32. `cyl` at `[0.405, 0, 0.055]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  33. `cyl` at `[0.405, 0, 0.94]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  34. `box` at `[0.405, 0, 0.075]`, size `[0.045, 0.65, 0.865]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`

### Built-In Luxury Interior Systems

#### 07. `builtin_waterfall_island` — Domolux Waterfall Bookmatched Stone Kitchen Island
- **Multilingual Designations:**
  - **EN:** Domolux Waterfall Bookmatched Stone Kitchen Island
  - **DE:** Domolux Kücheninsel mit Wasserfall-Steinkante
  - **AR:** جزيرة مطبخ رخامية بحواف شلالية متصلة دومولوكس
- **Primary Architectural Role:** kitchen / kitchen, dining
- **Physical Metric Dimensions:** Width: 2.80m, Depth: 1.10m, Height: 0.92m
- **Mounting & Placement:** `floor`, Surface: True
- **Geometry Construction:** 16 procedural components (192 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.94]`, size `[1.0, 1.0, 0.06]`, color `#ffffff`, mat: `marble_calacatta`
  02. `box` at `[-0.475, 0, 0.0]`, size `[0.05, 1.0, 0.94]`, color `#ffffff`, mat: `marble_calacatta`
  03. `box` at `[0.475, 0, 0.0]`, size `[0.05, 1.0, 0.94]`, color `#ffffff`, mat: `marble_calacatta`
  04. `box` at `[0, -0.05, 0.92]`, size `[0.9, 0.85, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[0, -0.12, 0.08]`, size `[0.9, 0.68, 0.84]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  06. `box` at `[0, -0.1, 0.0]`, size `[0.88, 0.6, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[-0.3375, -0.47, 0.1]`, size `[0.21, 0.03, 0.8]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  08. `box` at `[-0.3375, -0.475, 0.87]`, size `[0.16, 0.015, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  09. `box` at `[-0.1125, -0.47, 0.1]`, size `[0.21, 0.03, 0.8]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  10. `box` at `[-0.1125, -0.475, 0.87]`, size `[0.16, 0.015, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  11. `box` at `[0.1125, -0.47, 0.1]`, size `[0.21, 0.03, 0.8]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  12. `box` at `[0.1125, -0.475, 0.87]`, size `[0.16, 0.015, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[0.3375, -0.47, 0.1]`, size `[0.21, 0.03, 0.8]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  14. `box` at `[0.3375, -0.475, 0.87]`, size `[0.16, 0.015, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  15. `box` at `[0, 0.28, 0.92]`, size `[0.9, 0.36, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[0, 0.1, 0.08]`, size `[0.88, 0.03, 0.84]`, color `#28201a`, finish: `wood`, mat: `walnut_american`

#### 08. `builtin_pantry_cabinet` — Domolux Full-Height Architectural Pantry Tower
- **Multilingual Designations:**
  - **EN:** Domolux Full-Height Architectural Pantry Tower
  - **DE:** Domolux Raumhoher Architektonischer Vorratsschrank
  - **AR:** خزانة مؤن معمارية بارتفاع كامل دومولوكس
- **Primary Architectural Role:** kitchen / kitchen, storage
- **Physical Metric Dimensions:** Width: 1.20m, Depth: 0.65m, Height: 2.40m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 14 procedural components (208 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.05]`, size `[1.0, 1.0, 0.95]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  02. `box` at `[0, -0.04, 0.0]`, size `[0.98, 0.9, 0.05]`, color `#c8a038`, mat: `brass_brushed`
  03. `box` at `[0, 0.47, 0.08]`, size `[0.96, 0.03, 0.14]`, color `#30261f`, finish: `front`, mat: `oak_smoked`
  04. `box` at `[0, 0.49, 0.18]`, size `[0.4, 0.02, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[0, 0.47, 0.24]`, size `[0.96, 0.03, 0.14]`, color `#30261f`, finish: `front`, mat: `oak_smoked`
  06. `box` at `[0, 0.49, 0.34]`, size `[0.4, 0.02, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[0, 0.05, 0.4]`, size `[0.94, 0.85, 0.03]`, color `#ffffff`, mat: `marble_calacatta`
  08. `box` at `[0, -0.4, 0.43]`, size `[0.94, 0.05, 0.22]`, color `#ffffff`, mat: `marble_calacatta`
  09. `box` at `[0, 0.05, 0.65]`, size `[0.94, 0.85, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  10. `box` at `[0, 0.0, 0.645]`, size `[0.9, 0.03, 0.015]`, color `#fff2db`, glow: true
  11. `box` at `[-0.245, 0.47, 0.68]`, size `[0.475, 0.03, 0.3]`, color `#30261f`, finish: `front`, mat: `oak_smoked`
  12. `cyl` at `[-0.035, 0.49, 0.69]`, size `[0.015, 0.015, 0.28]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[0.245, 0.47, 0.68]`, size `[0.475, 0.03, 0.3]`, color `#30261f`, finish: `front`, mat: `oak_smoked`
  14. `cyl` at `[0.035, 0.49, 0.69]`, size `[0.015, 0.015, 0.28]`, color `#c8a038`, mat: `brass_brushed`

#### 09. `builtin_double_vanity` — Domolux Floating Luxury Dual-Basin Vanity System
- **Multilingual Designations:**
  - **EN:** Domolux Floating Luxury Dual-Basin Vanity System
  - **DE:** Domolux Schwebender Doppel-Waschtisch
  - **AR:** وحدة حوض حمام مزدوج معلقة فاخرة دومولوكس
- **Primary Architectural Role:** bath / bath
- **Physical Metric Dimensions:** Width: 1.80m, Depth: 0.55m, Height: 0.85m
- **Mounting & Placement:** `wall` (Wall Offset Y: 0.4m), Surface: True
- **Geometry Construction:** 22 procedural components (344 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.04, 0.08]`, size `[0.96, 0.88, 0.54]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  02. `box` at `[0, 0, 0.62]`, size `[1.0, 1.0, 0.08]`, color `#ffffff`, mat: `marble_calacatta`
  03. `box` at `[0, -0.47, 0.62]`, size `[1.0, 0.06, 0.12]`, color `#ffffff`, mat: `marble_calacatta`
  04. `box` at `[-0.27, 0.02, 0.54]`, size `[0.28, 0.55, 0.08]`, color `#ffffff`, mat: `marble_calacatta`
  05. `box` at `[-0.27, 0.02, 0.55]`, size `[0.24, 0.48, 0.06]`, color `#1a1a1a`
  06. `cyl` at `[-0.27, -0.32, 0.7]`, size `[0.03, 0.03, 0.22]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[-0.27, -0.22, 0.9]`, size `[0.025, 0.2, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  08. `cyl` at `[-0.17, -0.32, 0.7]`, size `[0.04, 0.04, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  09. `box` at `[0.27, 0.02, 0.54]`, size `[0.28, 0.55, 0.08]`, color `#ffffff`, mat: `marble_calacatta`
  10. `box` at `[0.27, 0.02, 0.55]`, size `[0.24, 0.48, 0.06]`, color `#1a1a1a`
  11. `cyl` at `[0.27, -0.32, 0.7]`, size `[0.03, 0.03, 0.22]`, color `#c8a038`, mat: `brass_brushed`
  12. `box` at `[0.27, -0.22, 0.9]`, size `[0.025, 0.2, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  13. `cyl` at `[0.37, -0.32, 0.7]`, size `[0.04, 0.04, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  14. `box` at `[-0.245, 0.43, 0.1]`, size `[0.465, 0.04, 0.24]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  15. `box` at `[-0.245, 0.46, 0.3]`, size `[0.3, 0.02, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[0.245, 0.43, 0.1]`, size `[0.465, 0.04, 0.24]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  17. `box` at `[0.245, 0.46, 0.3]`, size `[0.3, 0.02, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  18. `box` at `[-0.245, 0.43, 0.36]`, size `[0.465, 0.04, 0.24]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  19. `box` at `[-0.245, 0.46, 0.56]`, size `[0.3, 0.02, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  20. `box` at `[0.245, 0.43, 0.36]`, size `[0.465, 0.04, 0.24]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  21. `box` at `[0.245, 0.46, 0.56]`, size `[0.3, 0.02, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  22. `box` at `[0, 0, 0.04]`, size `[0.9, 0.04, 0.02]`, color `#fff2db`, glow: true

#### 10. `builtin_wardrobe_bay` — Domolux Walk-In Wardrobe Architectural Storage Bay
- **Multilingual Designations:**
  - **EN:** Domolux Walk-In Wardrobe Architectural Storage Bay
  - **DE:** Domolux Begehbarer Kleiderschrank-Systemkorpus
  - **AR:** وحدة خزانة ملابس مفتوحة معمارية دومولوكس
- **Primary Architectural Role:** storage / bedroom, storage
- **Physical Metric Dimensions:** Width: 2.00m, Depth: 0.60m, Height: 2.40m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 25 procedural components (320 triangles).
- **PBR Material References:** brass_brushed, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[-0.485, 0, 0.0]`, size `[0.03, 1.0, 1.0]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  02. `box` at `[0.485, 0, 0.0]`, size `[0.03, 1.0, 1.0]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  03. `box` at `[0, 0, 0.05]`, size `[0.03, 0.96, 0.95]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  04. `box` at `[0, 0, 0.96]`, size `[1.0, 1.0, 0.04]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  05. `box` at `[0, 0, 0.0]`, size `[1.0, 1.0, 0.05]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  06. `box` at `[0, -0.47, 0.05]`, size `[0.97, 0.06, 0.91]`, color `#1e1814`
  07. `box` at `[-0.24, -0.05, 0.82]`, size `[0.46, 0.86, 0.03]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  08. `cyl` at `[-0.24, 0, 0.77]`, size `[0.03, 0.03, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  09. `box` at `[-0.24, -0.05, 0.12]`, size `[0.46, 0.86, 0.03]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  10. `box` at `[-0.24, -0.42, 0.81]`, size `[0.44, 0.02, 0.015]`, color `#fff2db`, glow: true
  11. `box` at `[0.24, -0.05, 0.82]`, size `[0.46, 0.86, 0.03]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  12. `box` at `[0.24, 0.37, 0.82]`, size `[0.46, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  13. `box` at `[0.24, -0.42, 0.81]`, size `[0.44, 0.02, 0.015]`, color `#fff2db`, glow: true
  14. `box` at `[0.24, -0.05, 0.62]`, size `[0.46, 0.86, 0.03]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  15. `box` at `[0.24, 0.37, 0.62]`, size `[0.46, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  16. `box` at `[0.24, -0.42, 0.61]`, size `[0.44, 0.02, 0.015]`, color `#fff2db`, glow: true
  17. `box` at `[0.24, -0.05, 0.42]`, size `[0.46, 0.86, 0.03]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  18. `box` at `[0.24, 0.37, 0.42]`, size `[0.46, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  19. `box` at `[0.24, -0.42, 0.41]`, size `[0.44, 0.02, 0.015]`, color `#fff2db`, glow: true
  20. `box` at `[0.24, 0.05, 0.08]`, size `[0.45, 0.85, 0.09]`, color `#3d2d22`, finish: `front`, mat: `oak_smoked`
  21. `box` at `[0.24, 0.48, 0.14]`, size `[0.25, 0.02, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  22. `box` at `[0.24, 0.05, 0.19]`, size `[0.45, 0.85, 0.09]`, color `#3d2d22`, finish: `front`, mat: `oak_smoked`
  23. `box` at `[0.24, 0.48, 0.25]`, size `[0.25, 0.02, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  24. `box` at `[0.24, 0.05, 0.3]`, size `[0.45, 0.85, 0.09]`, color `#3d2d22`, finish: `front`, mat: `oak_smoked`
  25. `box` at `[0.24, 0.48, 0.36]`, size `[0.25, 0.02, 0.02]`, color `#c8a038`, mat: `brass_brushed`

#### 11. `builtin_media_wall` — Domolux Signature Architectural Media Wall Suite
- **Multilingual Designations:**
  - **EN:** Domolux Signature Architectural Media Wall Suite
  - **DE:** Domolux Architektonische Medienwand-Baugruppe
  - **AR:** وحدة جدارية معمارية لشاشة العرض والوسائط دومولوكس
- **Primary Architectural Role:** living / living
- **Physical Metric Dimensions:** Width: 3.20m, Depth: 0.45m, Height: 2.40m
- **Mounting & Placement:** `floor`, Surface: True
- **Geometry Construction:** 22 procedural components (264 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, oak_smoked, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.4, 0.0]`, size `[1.0, 0.2, 1.0]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  02. `box` at `[0, 0.05, 0.0]`, size `[0.94, 0.7, 0.22]`, color `#ffffff`, mat: `marble_calacatta`
  03. `box` at `[0, 0.05, 0.04]`, size `[0.92, 0.66, 0.16]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  04. `box` at `[0, 0.02, 0.0]`, size `[0.9, 0.58, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[-0.29, 0.4, 0.05]`, size `[0.27, 0.03, 0.14]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  06. `box` at `[-0.29, 0.42, 0.16]`, size `[0.15, 0.015, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[0.0, 0.4, 0.05]`, size `[0.27, 0.03, 0.14]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  08. `box` at `[0.0, 0.42, 0.16]`, size `[0.15, 0.015, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  09. `box` at `[0.29, 0.4, 0.05]`, size `[0.27, 0.03, 0.14]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  10. `box` at `[0.29, 0.42, 0.16]`, size `[0.15, 0.015, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  11. `box` at `[-0.08, -0.28, 0.3]`, size `[0.56, 0.05, 0.58]`, color `#121214`
  12. `box` at `[-0.08, -0.3, 0.29]`, size `[0.58, 0.02, 0.6]`, color `#fff5e6`, glow: true
  13. `box` at `[0.34, -0.15, 0.38]`, size `[0.24, 0.4, 0.03]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  14. `box` at `[0.34, 0.05, 0.38]`, size `[0.24, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  15. `box` at `[0.34, -0.32, 0.37]`, size `[0.22, 0.02, 0.015]`, color `#fff2db`, glow: true
  16. `box` at `[0.34, -0.15, 0.58]`, size `[0.24, 0.4, 0.03]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  17. `box` at `[0.34, 0.05, 0.58]`, size `[0.24, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  18. `box` at `[0.34, -0.32, 0.57]`, size `[0.22, 0.02, 0.015]`, color `#fff2db`, glow: true
  19. `box` at `[0.34, -0.15, 0.78]`, size `[0.24, 0.4, 0.03]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  20. `box` at `[0.34, 0.05, 0.78]`, size `[0.24, 0.03, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  21. `box` at `[0.34, -0.32, 0.77]`, size `[0.22, 0.02, 0.015]`, color `#fff2db`, glow: true
  22. `box` at `[-0.08, -0.15, 0.24]`, size `[0.48, 0.2, 0.045]`, color `#222226`, finish: `fabric`

#### 12. `builtin_entry_console` — Domolux Sculptural Radiused Floating Entry Console
- **Multilingual Designations:**
  - **EN:** Domolux Sculptural Radiused Floating Entry Console
  - **DE:** Domolux Schwebende Eingangskonsole mit Rundkanten
  - **AR:** طاولة مدخل جدارية معلقة منحوتة دومولوكس
- **Primary Architectural Role:** hall / hall, living
- **Physical Metric Dimensions:** Width: 1.40m, Depth: 0.35m, Height: 0.28m
- **Mounting & Placement:** `wall` (Wall Offset Y: 0.85m), Surface: True
- **Geometry Construction:** 11 procedural components (172 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.88]`, size `[0.96, 0.94, 0.12]`, color `#ffffff`, mat: `marble_calacatta`
  02. `box` at `[0, -0.45, 0.1]`, size `[0.9, 0.1, 0.78]`, color `#1a1a1a`
  03. `box` at `[0, -0.05, 0.12]`, size `[0.92, 0.82, 0.76]`, color `#28201a`, finish: `wood`, mat: `walnut_american`
  04. `cyl` at `[-0.43, -0.05, 0.12]`, size `[0.1, 0.82, 0.76]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  05. `cyl` at `[0.43, -0.05, 0.12]`, size `[0.1, 0.82, 0.76]`, color `#3d2d22`, finish: `wood`, mat: `walnut_american`
  06. `box` at `[-0.22, 0.38, 0.16]`, size `[0.4, 0.04, 0.68]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  07. `box` at `[-0.22, 0.41, 0.72]`, size `[0.18, 0.02, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  08. `box` at `[0.22, 0.38, 0.16]`, size `[0.4, 0.04, 0.68]`, color `#3d2d22`, finish: `front`, mat: `walnut_american`
  09. `box` at `[0.22, 0.41, 0.72]`, size `[0.18, 0.02, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  10. `box` at `[0.25, 0.05, 0.96]`, size `[0.24, 0.45, 0.025]`, color `#c8a038`, mat: `brass_brushed`
  11. `box` at `[0, -0.05, 0.08]`, size `[0.86, 0.76, 0.03]`, color `#fff2db`, glow: true

### Architectural Lighting Systems

#### 13. `light_linear_channel` — Domolux Recessed Trimless Architectural Linear Light
- **Multilingual Designations:**
  - **EN:** Domolux Recessed Trimless Architectural Linear Light
  - **DE:** Domolux Randlose Architektonische Lichtlinie
  - **AR:** قناة إضاءة خطية معمارية غائرة بدون إطار دومولوكس
- **Primary Architectural Role:** lighting / living, hall, kitchen, office
- **Physical Metric Dimensions:** Width: 2.40m, Depth: 0.08m, Height: 0.08m
- **Mounting & Placement:** `ceiling`, Light Profile: `strip`
- **Geometry Construction:** 7 procedural components (84 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.1]`, size `[1.0, 0.9, 0.88]`, color `#18181c`, finish: `body`
  02. `box` at `[0, -0.45, 0.88]`, size `[1.0, 0.1, 0.1]`, color `#c8a038`, mat: `brass_brushed`
  03. `box` at `[0, 0.45, 0.88]`, size `[1.0, 0.1, 0.1]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[0, 0, 0.85]`, size `[0.98, 0.68, 0.14]`, color `#ffffff`, glow: true
  05. `box` at `[0, 0, 0.3]`, size `[0.95, 0.4, 0.3]`, color `#fff8eb`, glow: true
  06. `box` at `[-0.49, 0, 0.1]`, size `[0.01, 0.9, 0.88]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[0.49, 0, 0.1]`, size `[0.01, 0.9, 0.88]`, color `#c8a038`, mat: `brass_brushed`

#### 14. `light_magnetic_track` — Domolux Magnetic Track Lighting System with Pods
- **Multilingual Designations:**
  - **EN:** Domolux Magnetic Track Lighting System with Pods
  - **DE:** Domolux Magnetisches Stromschienen-Lichtsystem
  - **AR:** نظام إضاءة المسار المغناطيسي مع كشافات قابلة للتوجيه دومولوكس
- **Primary Architectural Role:** lighting / living, kitchen, gallery, office
- **Physical Metric Dimensions:** Width: 2.00m, Depth: 0.06m, Height: 0.18m
- **Mounting & Placement:** `ceiling`, Light Profile: `spot`
- **Geometry Construction:** 19 procedural components (468 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `box` at `[0, 0, 0.8]`, size `[1.0, 0.6, 0.2]`, color `#18181c`, finish: `body`
  02. `box` at `[0, 0, 0.7]`, size `[0.96, 0.35, 0.1]`, color `#0d0d0f`
  03. `box` at `[-0.3, 0, 0.65]`, size `[0.05, 0.4, 0.15]`, color `#18181c`
  04. `cyl` at `[-0.3, 0, 0.55]`, size `[0.02, 0.02, 0.1]`, color `#c8a038`, mat: `brass_brushed`
  05. `cyl` at `[-0.3, 0, 0.15]`, size `[0.05, 0.05, 0.4]`, color `#18181c`, finish: `body`
  06. `cyl` at `[-0.3, 0, 0.12]`, size `[0.052, 0.052, 0.06]`, color `#c8a038`, mat: `brass_brushed`
  07. `cyl` at `[-0.3, 0, 0.1]`, size `[0.04, 0.04, 0.02]`, color `#fff5e0`, glow: true
  08. `box` at `[0.0, 0, 0.65]`, size `[0.05, 0.4, 0.15]`, color `#18181c`
  09. `cyl` at `[0.0, 0, 0.55]`, size `[0.02, 0.02, 0.1]`, color `#c8a038`, mat: `brass_brushed`
  10. `cyl` at `[0.0, 0, 0.15]`, size `[0.05, 0.05, 0.4]`, color `#18181c`, finish: `body`
  11. `cyl` at `[0.0, 0, 0.12]`, size `[0.052, 0.052, 0.06]`, color `#c8a038`, mat: `brass_brushed`
  12. `cyl` at `[0.0, 0, 0.1]`, size `[0.04, 0.04, 0.02]`, color `#fff5e0`, glow: true
  13. `box` at `[0.3, 0, 0.65]`, size `[0.05, 0.4, 0.15]`, color `#18181c`
  14. `cyl` at `[0.3, 0, 0.55]`, size `[0.02, 0.02, 0.1]`, color `#c8a038`, mat: `brass_brushed`
  15. `cyl` at `[0.3, 0, 0.15]`, size `[0.05, 0.05, 0.4]`, color `#18181c`, finish: `body`
  16. `cyl` at `[0.3, 0, 0.12]`, size `[0.052, 0.052, 0.06]`, color `#c8a038`, mat: `brass_brushed`
  17. `cyl` at `[0.3, 0, 0.1]`, size `[0.04, 0.04, 0.02]`, color `#fff5e0`, glow: true
  18. `box` at `[0.15, 0, 0.65]`, size `[0.18, 0.35, 0.12]`, color `#18181c`
  19. `box` at `[0.15, 0, 0.6]`, size `[0.17, 0.3, 0.05]`, color `#ffffff`, glow: true

#### 15. `light_pendant_cluster` — Domolux Sculptural Luxury Tiered Pendant Cluster
- **Multilingual Designations:**
  - **EN:** Domolux Sculptural Luxury Tiered Pendant Cluster
  - **DE:** Domolux Mehrstufiges Luxus-Pendelleuchten-Cluster
  - **AR:** ثريا معلقة متدرجة فاخرة منحوتة دومولوكس
- **Primary Architectural Role:** lighting / dining, living, hall
- **Physical Metric Dimensions:** Width: 1.10m, Depth: 1.10m, Height: 1.40m
- **Mounting & Placement:** `ceiling`, Light Profile: `pendant`
- **Geometry Construction:** 21 procedural components (672 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `cyl` at `[0, 0, 0.97]`, size `[0.7, 0.7, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  02. `cyl` at `[0.0, 0.0, 0.42]`, size `[0.012, 0.012, 0.55]`, color `#1a1a1a`
  03. `cyl` at `[0.0, 0.0, 0.34]`, size `[0.08, 0.08, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  04. `cyl` at `[0.0, 0.0, 0.1]`, size `[0.28, 0.28, 0.24]`, color `#e0f0f8`
  05. `cyl` at `[0.0, 0.0, 0.13]`, size `[0.126, 0.126, 0.16]`, color `#fff4db`, glow: true
  06. `cyl` at `[-0.2, -0.16, 0.57]`, size `[0.012, 0.012, 0.4]`, color `#1a1a1a`
  07. `cyl` at `[-0.2, -0.16, 0.49]`, size `[0.08, 0.08, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  08. `cyl` at `[-0.2, -0.16, 0.25]`, size `[0.24, 0.24, 0.24]`, color `#e0f0f8`
  09. `cyl` at `[-0.2, -0.16, 0.28]`, size `[0.108, 0.108, 0.16]`, color `#fff4db`, glow: true
  10. `cyl` at `[0.2, -0.16, 0.7]`, size `[0.012, 0.012, 0.27]`, color `#1a1a1a`
  11. `cyl` at `[0.2, -0.16, 0.62]`, size `[0.08, 0.08, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  12. `cyl` at `[0.2, -0.16, 0.38]`, size `[0.22, 0.22, 0.24]`, color `#e0f0f8`
  13. `cyl` at `[0.2, -0.16, 0.41]`, size `[0.099, 0.099, 0.16]`, color `#fff4db`, glow: true
  14. `cyl` at `[-0.18, 0.18, 0.8]`, size `[0.012, 0.012, 0.17]`, color `#1a1a1a`
  15. `cyl` at `[-0.18, 0.18, 0.72]`, size `[0.08, 0.08, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  16. `cyl` at `[-0.18, 0.18, 0.48]`, size `[0.24, 0.24, 0.24]`, color `#e0f0f8`
  17. `cyl` at `[-0.18, 0.18, 0.51]`, size `[0.108, 0.108, 0.16]`, color `#fff4db`, glow: true
  18. `cyl` at `[0.18, 0.18, 0.64]`, size `[0.012, 0.012, 0.33]`, color `#1a1a1a`
  19. `cyl` at `[0.18, 0.18, 0.56]`, size `[0.08, 0.08, 0.08]`, color `#c8a038`, mat: `brass_brushed`
  20. `cyl` at `[0.18, 0.18, 0.32]`, size `[0.26, 0.26, 0.24]`, color `#e0f0f8`
  21. `cyl` at `[0.18, 0.18, 0.35]`, size `[0.117, 0.117, 0.16]`, color `#fff4db`, glow: true

#### 16. `light_wall_washer_sconce` — Domolux Architectural Dual-Grazing Wall Sconce
- **Multilingual Designations:**
  - **EN:** Domolux Architectural Dual-Grazing Wall Sconce
  - **DE:** Domolux Architektonische Wandleuchte mit Wandstreiflicht
  - **AR:** شمعدان حائطي معماري بتوجيه إضاءة مزدوج دومولوكس
- **Primary Architectural Role:** lighting / hall, living, bedroom
- **Physical Metric Dimensions:** Width: 0.15m, Depth: 0.12m, Height: 0.45m
- **Mounting & Placement:** `wall` (Wall Offset Y: 1.6m), Light Profile: `uplight`
- **Geometry Construction:** 8 procedural components (96 triangles).
- **PBR Material References:** brass_brushed
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.42, 0.2]`, size `[0.6, 0.16, 0.6]`, color `#1a1a1a`
  02. `box` at `[0, 0.0, 0.06]`, size `[0.85, 0.7, 0.88]`, color `#c8a038`, mat: `brass_brushed`
  03. `box` at `[0, 0.05, 0.94]`, size `[0.65, 0.5, 0.06]`, color `#ffffff`, glow: true
  04. `box` at `[0, 0.05, 0.92]`, size `[0.72, 0.55, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[0, 0.05, 0.0]`, size `[0.65, 0.5, 0.06]`, color `#ffffff`, glow: true
  06. `box` at `[0, 0.05, 0.06]`, size `[0.72, 0.55, 0.02]`, color `#c8a038`, mat: `brass_brushed`
  07. `box` at `[-0.43, 0.0, 0.12]`, size `[0.03, 0.4, 0.76]`, color `#1a1a1a`
  08. `box` at `[0.43, 0.0, 0.12]`, size `[0.03, 0.4, 0.76]`, color `#1a1a1a`

### Signature Biophilic Architectural Elements

#### 17. `bio_planter_bench` — Domolux Integrated Stone & Timber Planter Bench
- **Multilingual Designations:**
  - **EN:** Domolux Integrated Stone & Timber Planter Bench
  - **DE:** Domolux Architektonische Pflanzbank aus Stein und Holz
  - **AR:** مقعد جلوس معماري مدمج مع حوض نباتات من الرخام والخشب دومولوكس
- **Primary Architectural Role:** living / living, hall, outdoor
- **Physical Metric Dimensions:** Width: 2.20m, Depth: 0.70m, Height: 0.95m
- **Mounting & Placement:** `floor`, Surface: True
- **Geometry Construction:** 19 procedural components (228 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[-0.28, 0, 0.0]`, size `[0.44, 0.94, 0.46]`, color `#ffffff`, mat: `marble_calacatta`
  02. `box` at `[-0.28, 0, 0.4]`, size `[0.36, 0.82, 0.05]`, color `#1c1c18`
  03. `loft` at `[-0.4, -0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  04. `loft` at `[-0.4, 0.0, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  05. `loft` at `[-0.4, 0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  06. `loft` at `[-0.32, -0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  07. `loft` at `[-0.32, 0.0, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  08. `loft` at `[-0.32, 0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  09. `loft` at `[-0.24, -0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  10. `loft` at `[-0.24, 0.0, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  11. `loft` at `[-0.24, 0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  12. `loft` at `[-0.16, -0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  13. `loft` at `[-0.16, 0.0, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  14. `loft` at `[-0.16, 0.28, 0.45]`, size `[0.06, 0.06, 0.48]`, color `#2a4d32`, finish: `body`
  15. `box` at `[0.24, 0, 0.42]`, size `[0.52, 0.9, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  16. `box` at `[0.24, 0, 0.46]`, size `[0.52, 0.9, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  17. `box` at `[0.42, 0, 0.0]`, size `[0.06, 0.8, 0.42]`, color `#c8a038`, mat: `brass_brushed`
  18. `box` at `[0.04, 0, 0.0]`, size `[0.06, 0.8, 0.42]`, color `#c8a038`, mat: `brass_brushed`
  19. `box` at `[0.24, 0, 0.1]`, size `[0.46, 0.08, 0.04]`, color `#c8a038`, mat: `brass_brushed`

#### 18. `bio_moss_acoustic_hex` — Domolux Preserved Moss Hexagonal Acoustic Relief
- **Multilingual Designations:**
  - **EN:** Domolux Preserved Moss Hexagonal Acoustic Relief
  - **DE:** Domolux Sechseckiges Moos-Akustik-Wandrelief
  - **AR:** لوحة جدارية صوتية سداسية من الطحالب الطبيعية المحفوظة دومولوكس
- **Primary Architectural Role:** decor / living, office, hall
- **Physical Metric Dimensions:** Width: 2.00m, Depth: 0.15m, Height: 1.80m
- **Mounting & Placement:** `wall` (Wall Offset Y: 0.6m)
- **Geometry Construction:** 18 procedural components (536 triangles).
- **PBR Material References:** brass_brushed, oak_smoked, walnut_american
- **Procedural Parts Breakdown:**
  01. `box` at `[0, -0.38, 0.04]`, size `[0.96, 0.18, 0.92]`, color `#1a1a1a`
  02. `cyl` at `[-0.28, -0.15, 0.65]`, size `[0.24, 0.24, 0.22]`, color `#3d2d22`, mat: `walnut_american`
  03. `cyl` at `[-0.28, 0.05, 0.67]`, size `[0.2, 0.2, 0.18]`, color `#345e3d`, finish: `body`
  04. `cyl` at `[0.0, -0.15, 0.65]`, size `[0.24, 0.24, 0.22]`, color `#28201a`, mat: `oak_smoked`
  05. `cyl` at `[0.0, 0.05, 0.67]`, size `[0.2, 0.2, 0.18]`, color `#2a4d32`, finish: `body`
  06. `cyl` at `[0.28, -0.15, 0.65]`, size `[0.24, 0.24, 0.22]`, color `#c8a038`, mat: `brass_brushed`
  07. `cyl` at `[0.28, 0.05, 0.67]`, size `[0.2, 0.2, 0.18]`, color `#436e4b`, finish: `body`
  08. `cyl` at `[-0.14, -0.15, 0.4]`, size `[0.24, 0.24, 0.22]`, color `#c8a038`, mat: `brass_brushed`
  09. `cyl` at `[-0.14, 0.05, 0.42]`, size `[0.2, 0.2, 0.18]`, color `#2a4d32`, finish: `body`
  10. `cyl` at `[0.14, -0.15, 0.4]`, size `[0.24, 0.24, 0.22]`, color `#3d2d22`, mat: `walnut_american`
  11. `cyl` at `[0.14, 0.05, 0.42]`, size `[0.2, 0.2, 0.18]`, color `#345e3d`, finish: `body`
  12. `cyl` at `[-0.28, -0.15, 0.15]`, size `[0.24, 0.24, 0.22]`, color `#28201a`, mat: `oak_smoked`
  13. `cyl` at `[-0.28, 0.05, 0.17]`, size `[0.2, 0.2, 0.18]`, color `#436e4b`, finish: `body`
  14. `cyl` at `[0.0, -0.15, 0.15]`, size `[0.24, 0.24, 0.22]`, color `#c8a038`, mat: `brass_brushed`
  15. `cyl` at `[0.0, 0.05, 0.17]`, size `[0.2, 0.2, 0.18]`, color `#345e3d`, finish: `body`
  16. `cyl` at `[0.28, -0.15, 0.15]`, size `[0.24, 0.24, 0.22]`, color `#3d2d22`, mat: `walnut_american`
  17. `cyl` at `[0.28, 0.05, 0.17]`, size `[0.2, 0.2, 0.18]`, color `#2a4d32`, finish: `body`
  18. `box` at `[0, 0.12, 0.5]`, size `[0.9, 0.04, 0.02]`, color `#c8a038`, mat: `brass_brushed`

#### 19. `bio_indoor_tree_planter` — Domolux Sculptural Indoor Tree Architectural Planter
- **Multilingual Designations:**
  - **EN:** Domolux Sculptural Indoor Tree Architectural Planter
  - **DE:** Domolux Architektonischer Zimmerbaum im Kannelierten Pflanzkübel
  - **AR:** حوض شجرة داخلية معمارية منحوتة دومولوكس
- **Primary Architectural Role:** living / living, dining, hall, office
- **Physical Metric Dimensions:** Width: 1.20m, Depth: 1.20m, Height: 2.40m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 13 procedural components (416 triangles).
- **PBR Material References:** brass_brushed, oak_smoked
- **Procedural Parts Breakdown:**
  01. `cyl` at `[0, 0, 0.0]`, size `[0.7, 0.7, 0.35]`, color `#dedbd5`, finish: `body`
  02. `cyl` at `[0, 0, 0.0]`, size `[0.74, 0.74, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  03. `cyl` at `[0, 0, 0.33]`, size `[0.72, 0.72, 0.03]`, color `#c8a038`, mat: `brass_brushed`
  04. `cyl` at `[0, 0, 0.32]`, size `[0.66, 0.66, 0.02]`, color `#1c1815`
  05. `cyl` at `[0, 0, 0.34]`, size `[0.12, 0.12, 0.26]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  06. `cyl` at `[-0.1, -0.08, 0.58]`, size `[0.07, 0.07, 0.22]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  07. `cyl` at `[0.12, -0.06, 0.58]`, size `[0.07, 0.07, 0.24]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  08. `cyl` at `[0.02, 0.1, 0.6]`, size `[0.06, 0.06, 0.2]`, color `#30261f`, finish: `wood`, mat: `oak_smoked`
  09. `cyl` at `[0.0, 0.0, 0.82]`, size `[0.76, 0.76, 0.16]`, color `#2d5234`, finish: `body`
  10. `cyl` at `[-0.18, -0.14, 0.74]`, size `[0.52, 0.52, 0.18]`, color `#36613e`, finish: `body`
  11. `cyl` at `[0.18, -0.12, 0.76]`, size `[0.52, 0.52, 0.18]`, color `#284b2f`, finish: `body`
  12. `cyl` at `[0.04, 0.18, 0.72]`, size `[0.5, 0.5, 0.17]`, color `#36613e`, finish: `body`
  13. `cyl` at `[0.0, 0.0, 0.92]`, size `[0.46, 0.46, 0.08]`, color `#42754c`, finish: `body`

#### 20. `bio_architectural_partition` — Domolux Biophilic Tiered Planter Spatial Partition
- **Multilingual Designations:**
  - **EN:** Domolux Biophilic Tiered Planter Spatial Partition
  - **DE:** Domolux Biophiler Raumteiler mit Integrierten Pflanzkuben
  - **AR:** قاطع مساحي حيوي بطوابق أحواض نباتية مدمجة دومولوكس
- **Primary Architectural Role:** living / living, dining, office
- **Physical Metric Dimensions:** Width: 2.40m, Depth: 0.40m, Height: 2.40m
- **Mounting & Placement:** `floor`
- **Geometry Construction:** 18 procedural components (216 triangles).
- **PBR Material References:** brass_brushed, marble_calacatta, oak_smoked
- **Procedural Parts Breakdown:**
  01. `box` at `[-0.48, 0, 0.0]`, size `[0.04, 0.8, 1.0]`, color `#c8a038`, mat: `brass_brushed`
  02. `box` at `[0.48, 0, 0.0]`, size `[0.04, 0.8, 1.0]`, color `#c8a038`, mat: `brass_brushed`
  03. `box` at `[0, 0, 0.0]`, size `[0.04, 0.8, 0.98]`, color `#c8a038`, mat: `brass_brushed`
  04. `box` at `[0, 0, 0.0]`, size `[1.0, 0.9, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  05. `box` at `[0, 0, 0.96]`, size `[1.0, 0.9, 0.04]`, color `#c8a038`, mat: `brass_brushed`
  06. `box` at `[0, 0, 0.22]`, size `[0.96, 0.85, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  07. `box` at `[0, 0, 0.46]`, size `[0.96, 0.85, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  08. `box` at `[0, 0, 0.7]`, size `[0.96, 0.85, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  09. `box` at `[0, 0, 0.88]`, size `[0.96, 0.85, 0.035]`, color `#28201a`, finish: `wood`, mat: `oak_smoked`
  10. `box` at `[-0.25, 0, 0.255]`, size `[0.4, 0.7, 0.16]`, color `#ffffff`, mat: `marble_calacatta`
  11. `box` at `[-0.25, 0, 0.415]`, size `[0.36, 0.595, 0.08]`, color `#2d5234`, finish: `body`
  12. `box` at `[-0.25, 0.38, 0.215]`, size `[0.28, 0.05, 0.2]`, color `#3c6e45`, finish: `body`
  13. `box` at `[0.25, 0, 0.495]`, size `[0.4, 0.7, 0.16]`, color `#ffffff`, mat: `marble_calacatta`
  14. `box` at `[0.25, 0, 0.655]`, size `[0.36, 0.595, 0.08]`, color `#2d5234`, finish: `body`
  15. `box` at `[0.25, 0.38, 0.455]`, size `[0.28, 0.05, 0.2]`, color `#3c6e45`, finish: `body`
  16. `box` at `[-0.25, 0, 0.735]`, size `[0.4, 0.7, 0.14]`, color `#ffffff`, mat: `marble_calacatta`
  17. `box` at `[-0.25, 0, 0.875]`, size `[0.36, 0.595, 0.08]`, color `#2d5234`, finish: `body`
  18. `box` at `[-0.25, 0.38, 0.695]`, size `[0.28, 0.05, 0.18]`, color `#3c6e45`, finish: `body`
