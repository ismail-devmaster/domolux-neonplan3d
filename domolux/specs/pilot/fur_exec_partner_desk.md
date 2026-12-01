# DOMOLUX Specification: Executive Partner Desk

**Asset ID:** `fur_exec_partner_desk`  
**Pack ID:** `domolux.fur_exec_partner_desk` / `domolux.foundation_pilot`  
**Domain:** Domain 03 — Premium Architectural Furniture (FUR)  
**Category:** Executive & Legal Office  
**Publisher:** Domolux Studio (`d08c59237e4f`)  
**Format:** Native NeonPlan 3D Furniture Pack (`fp3dpack`)

---

## 1. Architectural & Spatial Concept

The Domolux Executive Partner Desk is an imposing 2.00-meter architectural desk engineered for senior executive suites, legal counsel offices, and presidential commercial headquarters.

### Key Architectural Characteristics
- **Bespoke Proportions:** 2.00 m width $\times$ 0.90 m depth $\times$ 0.76 m height.
- **Dual-Sided Functionality (Partner Configuration):** The executive side features high-capacity storage pedestals with three tiers of soft-close drawers and integrated filing drawers; the visitor side features two flush credenza door compartments for confidential archives.
- **Top Slab Construction:** Smoked European oak top slab with an underside chamfer bevel creating a floating visual reveal.
- **Material Storytelling:** Inlaid charcoal aniline leather desk blotter bordered by an ultra-thin 2mm brushed brass shadow reveal, matching the recessed plinth base and drawer pulls.
- **Integrated Wire Management:** Precision flush-mounted brushed brass grommet plate with integrated nylon brush slot for cable pass-through.

---

## 2. Dimensional & Mesh Budget Compliance

| Metric | Budget | Measured | Compliance |
|---|---|---|---|
| **Width ($W$)** | 2.00 m | 2.00 m | Exact |
| **Depth ($D$)** | 0.90 m | 0.90 m | Exact |
| **Height ($H$)** | 0.76 m | 0.76 m | Exact |
| **Part Count** | $\le 35$ parts | **28 parts** | **PASS** (-20% margin) |
| **Estimated Triangles** | $\le 1,000$ tris | **336 tris** | **PASS** (Superb performance) |
| **Draw Calls Added** | 0 (Batched in floor `wallBuf`) | **0 draw calls** | **PASS** |
| **2D CAD Vector Elements**| $\le 10$ elements | 4 elements | **PASS** |

---

## 3. Geometric Components Breakdown (28 Parts)

| # | Part Type | $x$ | $z$ | $w$ | $d$ | $y$ | $h$ | Finish / Role | Edge Glow | Fix | Functional Element |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `box` | 0.00 | 0.00 | 1.00 | 1.00 | 0.95 | 0.05 | `wood` (`#28201a`) | `true` | `h` | Main Desktop Top Slab |
| 2 | `box` | 0.00 | 0.00 | 0.98 | 0.98 | 0.93 | 0.02 | `wood` (`#201a15`) | `faint` | `h` | Underside Chamfer Bevel |
| 3 | `box` | 0.00 | 0.08 | 0.48 | 0.55 | 1.00 | 0.01 | `body` (`#18181c`) | `faint` | `wdh` | Recessed Leather Desk Blotter |
| 4 | `box` | 0.00 | 0.08 | 0.50 | 0.57 | 1.00 | 0.00 | `metal` (`#c8a038`) | `glow` | `wdh` | Blotter Brass Perimeter Reveal |
| 5 | `box` | -0.38 | -0.36 | 0.07 | 0.05 | 1.00 | 0.01 | `metal` (`#c8a038`) | `glow` | `wdh` | Cable Grommet Brass Plate |
| 6 | `box` | -0.38 | -0.36 | 0.06 | 0.02 | 1.00 | 0.00 | `dark` (`#18181c`) | `none` | `wdh` | Cable Grommet Brush Aperture |
| 7 | `box` | 0.00 | 0.00 | 0.96 | 0.94 | 0.92 | 0.01 | `metal` (`#c8a038`) | `glow` | `h` | Recessed Modesty Brass Reveal |
| 8 | `box` | -0.36 | 0.00 | 0.23 | 0.88 | 0.07 | 0.85 | `wood` (`#28201a`) | `faint` | `wd` | Left Pedestal Carcass |
| 9 | `box` | -0.36 | 0.00 | 0.21 | 0.84 | 0.00 | 0.07 | `metal` (`#c8a038`) | `glow` | `wd` | Left Pedestal Brushed Brass Plinth |
| 10 | `box` | -0.36 | 0.45 | 0.21 | 0.02 | 0.68 | 0.22 | `front` (`#322822`) | `true` | `wd` | Left Front Drawer 1 |
| 11 | `box` | -0.36 | 0.46 | 0.09 | 0.01 | 0.77 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Left Front Drawer 1 Brass Pull |
| 12 | `box` | -0.36 | 0.45 | 0.21 | 0.02 | 0.41 | 0.25 | `front` (`#322822`) | `true` | `wd` | Left Front Drawer 2 |
| 13 | `box` | -0.36 | 0.46 | 0.09 | 0.01 | 0.52 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Left Front Drawer 2 Brass Pull |
| 14 | `box` | -0.36 | 0.45 | 0.21 | 0.02 | 0.08 | 0.31 | `front` (`#322822`) | `true` | `wd` | Left Front Filing Drawer 3 |
| 15 | `box` | -0.36 | 0.46 | 0.09 | 0.01 | 0.22 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Left Front Filing Drawer 3 Brass Pull |
| 16 | `box` | -0.36 | -0.45 | 0.21 | 0.02 | 0.08 | 0.82 | `front` (`#322822`) | `true` | `wd` | Left Rear Visitor Credenza Door |
| 17 | `box` | -0.36 | -0.46 | 0.02 | 0.01 | 0.50 | 0.09 | `metal` (`#c8a038`) | `glow` | `wdh` | Left Rear Visitor Door Pull |
| 18 | `box` | 0.36 | 0.00 | 0.23 | 0.88 | 0.07 | 0.85 | `wood` (`#28201a`) | `faint` | `wd` | Right Pedestal Carcass |
| 19 | `box` | 0.36 | 0.00 | 0.21 | 0.84 | 0.00 | 0.07 | `metal` (`#c8a038`) | `glow` | `wd` | Right Pedestal Brushed Brass Plinth |
| 20 | `box` | 0.36 | 0.45 | 0.21 | 0.02 | 0.68 | 0.22 | `front` (`#322822`) | `true` | `wd` | Right Front Drawer 1 |
| 21 | `box` | 0.36 | 0.46 | 0.09 | 0.01 | 0.77 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Right Front Drawer 1 Brass Pull |
| 22 | `box` | 0.36 | 0.45 | 0.21 | 0.02 | 0.41 | 0.25 | `front` (`#322822`) | `true` | `wd` | Right Front Drawer 2 |
| 23 | `box` | 0.36 | 0.46 | 0.09 | 0.01 | 0.52 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Right Front Drawer 2 Brass Pull |
| 24 | `box` | 0.36 | 0.45 | 0.21 | 0.02 | 0.08 | 0.31 | `front` (`#322822`) | `true` | `wd` | Right Front Filing Drawer 3 |
| 25 | `box` | 0.36 | 0.46 | 0.09 | 0.01 | 0.22 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Right Front Filing Drawer 3 Brass Pull |
| 26 | `box` | 0.36 | -0.45 | 0.21 | 0.02 | 0.08 | 0.82 | `front` (`#322822`) | `true` | `wd` | Right Rear Visitor Credenza Door |
| 27 | `box` | 0.36 | -0.46 | 0.02 | 0.01 | 0.50 | 0.09 | `metal` (`#c8a038`) | `glow` | `wdh` | Right Rear Visitor Door Pull |
| 28 | `box` | 0.00 | -0.12 | 0.48 | 0.03 | 0.20 | 0.72 | `wood` (`#28201a`) | `faint` | `h` | Central Recessed Modesty Panel |

---

## 4. Dual-Tier Rendering Validation

1. **Performance Tier:**
   - Palette roles (`wood`, `front`, `metal`, `body`) map directly to theme colors.
   - Zero textures, zero draw-call increase, vertex colors only.
2. **Presentation Tier:**
   - Automatically maps `finish: "wood"` to `pbr_smoked_oak` with 1024x1024 diffuse, roughness, and normal maps.
   - Automatically maps `finish: "metal"` to `pbr_brushed_brass` with 0.92 metalness and anisotropic brush normal map.
   - Aniline leather blotter renders with soft matte tactile roughness.
