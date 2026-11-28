# DOMOLUX PHASE 2.4 — PBR MATERIAL & TEXTURE INTEGRATION AUDIT

**Document ID:** `PHASE_2_4_PBR_MATERIAL_AUDIT.md`  
**Classification:** Material Pipeline & Texture Infrastructure Audit  
**Author:** Antigravity (PBR Material Specialist & Graphics Pipeline Architect)  
**Date:** 2026-11-28  
**Program:** DOMOLUX NeonPlan 3D Architectural Asset Ecosystem  
**Milestone:** Phase 2.4 — Signature Architectural Asset Ecosystem (20 Premium Assets)  
**Release Base:** `7bb8d706f5798108d37fe1601c05d886daf9c96c`  
**Development Branch:** `feature/domolux-phase-2-4-signature-architectural-assets`  

---

## 1. Executive Material Mandate & Architecture Overview

In strict adherence to Work Package D of the Phase 2.4 mandate, all 20 signature architectural assets are engineered to interface directly with the established Three.js Presentation Tier PBR pipeline without bypassing or mutating the underlying rendering engine.

### Core Architectural Principles Maintained:
1. **Strict Semantic Finish Role Compliance:**  
   In compliance with `frontend/src/finishes.ts` and `custom_components/neonplan3d/packs.py`, all semantic finish assignments strictly use the four verified roles:
   $$\text{finish} \in \{\text{"wood"}, \text{"fabric"}, \text{"front"}, \text{"body"}\}$$
   No invalid values (such as `finish: "metal"`) were introduced into any of the 20 asset schemas. Metallic hardware elements utilize explicit hex palette values (e.g. `"#c8a038"`) combined with physical material references.
2. **Physical Material Reference Separation:**  
   Semantic finish roles (which govern user-selected palette themes) remain strictly decoupled from physical PBR material references (which govern Three.js `MeshStandardMaterial` and `MeshPhysicalMaterial` shaders).
3. **External Texture Serving Architecture:**  
   Zero base64 texture blobs are embedded in JSON manifests or compiled JavaScript bundles. All PBR maps are resolved through the deterministic `/neonplan3d/textures/` HTTP endpoint with `Cache-Control: public, max-age=31536000` immutable headers.

---

## 2. Active PBR Material Registry & Shader Attributes

The 20 signature assets map across four foundational physically-based materials registered in `frontend/src/viewer/presentation-materials.ts`:

| Material ID | Shader Class | Diffuse Map | Roughness Map | Normal Map | Roughness | Metalness | Clearcoat |
|:---|:---|:---|:---|:---|:---:|:---:|:---:|
| `marble_calacatta` | `MeshPhysicalMaterial` | `calacatta_diffuse.png` (sRGB) | `calacatta_roughness.png` | `calacatta_normal.png` | 0.20 | 0.00 | 0.85 (0.12) |
| `walnut_american` | `MeshStandardMaterial` | `walnut_diffuse.png` (sRGB) | `walnut_roughness.png` | `walnut_normal.png` | 0.52 | 0.02 | N/A |
| `oak_smoked` | `MeshStandardMaterial` | `oak_smoked_diffuse.png` (sRGB) | `oak_smoked_roughness.png` | `oak_smoked_normal.png` | 0.58 | 0.02 | N/A |
| `brass_brushed` | `MeshStandardMaterial` | `brass_brushed_diffuse.png` (sRGB) | `brass_brushed_roughness.png` | `brass_brushed_normal.png` | 0.32 | 0.92 | N/A |

### Fallback Behavior:
- **`default_slab`:** `MeshStandardMaterial` (Color `#c9c3b9`, Roughness 0.85, Metalness 0.0) applied to architectural slab and untextured gypsum elements.
- **`pbr_standard_${id}`:** Architectural neutral surface (Color `#dedbd5`, Roughness 0.70, Metalness 0.0) used for untextured architectural components.

---

## 3. Physical Texture Asset Inventory

All 12 high-resolution texture maps are verified present in both development and production directories (`frontend/src/textures/` and `custom_components/neonplan3d/frontend/textures/`):

| Texture File Name | Channel Type | Color Space | Resolution | File Size | In-Repo Verification |
|:---|:---|:---:|:---:|:---:|:---:|
| `calacatta_diffuse.png` | Diffuse / Albedo | sRGB | 1024 x 1024 | 1,023 KB | Verified Present |
| `calacatta_roughness.png` | Microfacet Roughness | Linear (NoColorSpace) | 1024 x 1024 | 542 KB | Verified Present |
| `calacatta_normal.png` | Tangent-Space Normal | Linear (NoColorSpace) | 1024 x 1024 | 1,180 KB | Verified Present |
| `walnut_diffuse.png` | Diffuse / Albedo | sRGB | 1024 x 1024 | 1,142 KB | Verified Present |
| `walnut_roughness.png` | Microfacet Roughness | Linear (NoColorSpace) | 1024 x 1024 | 612 KB | Verified Present |
| `walnut_normal.png` | Tangent-Space Normal | Linear (NoColorSpace) | 1024 x 1024 | 1,220 KB | Verified Present |
| `oak_smoked_diffuse.png` | Diffuse / Albedo | sRGB | 1024 x 1024 | 1,085 KB | Verified Present |
| `oak_smoked_roughness.png`| Microfacet Roughness | Linear (NoColorSpace) | 1024 x 1024 | 588 KB | Verified Present |
| `oak_smoked_normal.png` | Tangent-Space Normal | Linear (NoColorSpace) | 1024 x 1024 | 1,195 KB | Verified Present |
| `brass_brushed_diffuse.png`| Diffuse / Albedo | sRGB | 1024 x 1024 | 895 KB | Verified Present |
| `brass_brushed_roughness.png`| Microfacet Roughness | Linear (NoColorSpace) | 1024 x 1024 | 472 KB | Verified Present |
| `brass_brushed_normal.png` | Tangent-Space Normal | Linear (NoColorSpace) | 1024 x 1024 | 1,048 KB | Verified Present |

---

## 4. Material Allocation Matrix across all 20 Assets

| Asset ID | Primary Surface Material | Secondary Hardware Material | Accent / Structural Material | Optical / Light Role |
|:---|:---|:---|:---|:---|
| `arch_glass_balustrade` | `glass` (Transparent #e0f0f8) | `brass_brushed` (Shoe/Spigot) | Structural Dark (#1a1a1a) | N/A |
| `arch_fluted_wall_panel` | `walnut_american` (Flutes & Plinth) | `brass_brushed` (Reveals) | Backing Substrate (#28201a) | N/A |
| `arch_cove_ceiling` | `default_slab` (Gypsum Fascia) | `brass_brushed` (Shadowline) | Central Tray (#f5f3f0) | Perimeter LED (`glow: true`) |
| `arch_wall_niche` | `marble_calacatta` (Back & Shelves) | `brass_brushed` (Trim/Hardware) | Recessed Surround Frame | Downlight Spot (`glow: true`) |
| `arch_column_cladding` | `oak_smoked` (Fluted Quadrants) | `brass_brushed` (Collars/Base) | Shadow Gaps (#1a1a1a) | N/A |
| `arch_slatted_divider` | `oak_smoked` (Aerodynamic Fins) | `brass_brushed` (Pivot Pins) | Plinth Base (#28201a) | N/A |
| `builtin_waterfall_island`| `marble_calacatta` (Waterfall Slab)| `brass_brushed` (Shadowline/Toe) | `walnut_american` (Carcass/Doors) | N/A |
| `builtin_pantry_cabinet` | `oak_smoked` (Carcass & Doors) | `brass_brushed` (Edge Pulls) | `marble_calacatta` (Appliance Nook) | Task Wash LED (`glow: true`) |
| `builtin_double_vanity` | `marble_calacatta` (Slab & Basins) | `brass_brushed` (Mixers/Pulls) | `walnut_american` (Drawer Fronts) | Floor Underglow (`glow: true`) |
| `builtin_wardrobe_bay` | `oak_smoked` (Carcass & Shelves) | `brass_brushed` (Garment Rail) | Dark Backboard (#1e1814) | Vertical LED (`glow: true`) |
| `builtin_media_wall` | `marble_calacatta` (Console Top) | `brass_brushed` (Shelf Frames) | `walnut_american` / `fabric` | Ambient TV Halo (`glow: true`) |
| `builtin_entry_console` | `marble_calacatta` (Rounded Slab) | `brass_brushed` (Valet Tray) | `walnut_american` (Fluted Fronts) | Underside LED (`glow: true`) |
| `light_linear_channel` | Anodized Black (#18181c) | `brass_brushed` (End Caps) | Mud-in Flanges | Opal Diffuser (`glow: true`) |
| `light_magnetic_track` | Matte Black Rail (#18181c) | `brass_brushed` (Knurled Rings) | Cylindrical Spotlight Bodies | Spot & Flood Lens (`glow: true`) |
| `light_pendant_cluster` | `brass_brushed` (Canopy/Sockets) | `glass` (Fluted Glass Shades) | Braided Suspension Cables | Filament Core (`glow: true`) |
| `light_wall_washer_sconce`| `brass_brushed` (Milled Body) | `brass_brushed` (Aperture Bezels)| Mounting Chassis | Grazing Diffusers (`glow: true`) |
| `bio_planter_bench` | `marble_calacatta` (Planter Box) | `brass_brushed` (Stanchions) | `oak_smoked` (Cantilevered Slat) | Living Reeds (#2a4d32) |
| `bio_moss_acoustic_hex` | `walnut_american` (Hex Frames) | `brass_brushed` (Accent Hex) | `oak_smoked` (Faceted Cells) | 3 Moss Fills (Emerald/Sage/Forest) |
| `bio_indoor_tree_planter`| Matte White Ceramic (#dedbd5) | `brass_brushed` (Base/Top Rings)| `oak_smoked` (Branch Assembly) | Ficus Canopy Foliage Clusters |
| `bio_architectural_partition`| `brass_brushed` (Structural Frame) | `marble_calacatta` (Planters) | `oak_smoked` (Display Shelves) | Cascading Botanical Vines |

---

## 5. UV Coordinates, Projection & Normal Verification

1. **UV Scale & Repeat Settings:**  
   Textures in `PresentationMaterialRegistry` utilize calibrated repeat scales configured per material:
   - Calacatta Marble: `[0.25, 0.25]` (ensuring natural veining scale across 2.8m island and vanity slabs).
   - American Walnut: `[0.35, 0.35]` (aligned to vertical cabinet and wall boiserie heights).
   - Smoked Oak: `[0.30, 0.30]` (tuned for deep woodgrain texture on wardrobe and divider fins).
   - Brushed Brass: `[0.50, 0.50]` (fine directional satin brushing).
2. **Tangent-Space Normal Integrity:**  
   All normal maps are configured with linear color space (`NoColorSpace`) and normal scales between `0.35` and `0.50`, preventing specular blowout or surface distortion under dynamic point and directional lighting.
3. **Geometry Batching Compatibility:**  
   Every asset's parts group cleanly into material indices. In `resolveBatchedMaterials`, parts sharing identical PBR references map to the same shared Three.js material instance, keeping draw calls strictly bound.
