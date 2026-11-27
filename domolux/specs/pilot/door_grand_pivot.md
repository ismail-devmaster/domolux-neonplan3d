# DOMOLUX Specification: Grand Monumental Pivot Entrance Door

**Asset ID:** `door_grand_pivot`  
**Pack ID:** `domolux.door_grand_pivot` / `domolux.foundation_pilot`  
**Domain:** Domain 02 — Architectural Building Systems (ARC)  
**Family:** `arc_doors` (Door Systems / Pivot Doors)  
**Publisher:** Domolux Studio (`d08c59237e4f`)  
**Format:** Native NeonPlan 3D Furniture Pack (`fp3dpack`)

---

## 1. Architectural & Spatial Concept

The Domolux Grand Monumental Pivot Entrance Door is a 2.80-meter high statement architectural door designed for landmark commercial headquarters, prestigious lobbies, and luxury penthouses.

### Key Architectural Characteristics
- **Bespoke Monumental Proportions:** 1.40 m width $\times$ 0.25 m depth $\times$ 2.80 m clear height.
- **Off-Center Pivot Engineering:** Engineered with an asymmetrical vertical rotation axis located 25 cm from the left jamb, creating a breathtaking, effortless rotational arc.
- **Vertical Fluted Timber Cladding:** The door slab is clad in smoked European oak with 6 distinct three-dimensional fluted reveals on both front and rear facades.
- **Brushed Architectural Brass Pull Bars:** Full-height vertical cylindrical pull handles (2.13 m length) anchored via three heavy-duty stanchions on both sides.
- **Floor & Ceiling Hardware Integration:** Heavy-duty brushed brass floor pivot bearing plate and concealed overhead pivot socket.
- **Thermal-Break Perimeter Frame:** Dark bronze perimeter frame profiles with an integrated brushed brass threshold.

---

## 2. Dimensional & Mesh Budget Compliance

| Metric | Budget | Measured | Compliance |
|---|---|---|---|
| **Width ($W$)** | 1.40 m | 1.40 m | Exact |
| **Depth ($D$)** | 0.25 m | 0.25 m | Exact |
| **Height ($H$)** | 2.80 m | 2.80 m | Exact |
| **Part Count** | $\le 45$ parts | **29 parts** | **PASS** (-35% margin) |
| **Estimated Triangles** | $\le 1,400$ tris | **388 tris** | **PASS** (Zero overhead) |
| **Draw Calls Added** | 0 (Batched in floor `wallBuf`) | **0 draw calls** | **PASS** |
| **2D CAD Vector Elements**| $\le 10$ elements | 3 elements | **PASS** |

---

## 3. Geometric Components Breakdown (29 Parts)

| # | Part Type | $x$ | $z$ | $w$ | $d$ | $y$ | $h$ | Finish / Role | Edge Glow | Fix | Functional Element |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `box` | -0.47 | 0.00 | 0.06 | 0.92 | 0.00 | 1.00 | `#231d18` | `faint` | `wd` | Left Frame Jamb |
| 2 | `box` | 0.47 | 0.00 | 0.06 | 0.92 | 0.00 | 1.00 | `#231d18` | `faint` | `wd` | Right Frame Jamb |
| 3 | `box` | 0.00 | 0.00 | 1.00 | 0.92 | 0.97 | 0.04 | `#231d18` | `faint` | `hd` | Header Transom Frame |
| 4 | `box` | 0.00 | 0.00 | 0.98 | 0.96 | 0.00 | 0.02 | `metal` (`#c8a038`) | `glow` | `hd` | Brushed Brass Threshold Sill |
| 5 | `box` | 0.03 | 0.00 | 0.89 | 0.37 | 0.02 | 0.94 | `metal` (`#c8a038`) | `glow` | `none` | Brass Leaf Perimeter Shadow Band |
| 6 | `box` | 0.03 | 0.00 | 0.88 | 0.36 | 0.02 | 0.94 | `wood` (`#28201a`) | `true` | `none` | Smoked Oak Door Leaf Core |
| 7-12 | `box` | -0.32..0.28 | 0.10 | 0.08 | 0.02 | 0.03 | 0.92 | `wood` (`#221a15`) | `faint` | `none` | 6x Front Vertical Fluted Slats |
| 13-18 | `box` | -0.32..0.28 | -0.10 | 0.08 | 0.02 | 0.03 | 0.92 | `wood` (`#221a15`) | `faint` | `none` | 6x Rear Vertical Fluted Slats |
| 19 | `box` | -0.25 | 0.00 | 0.12 | 0.38 | 0.02 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Bottom Floor Pivot Plate |
| 20 | `cyl` | -0.25 | 0.00 | 0.05 | 0.05 | 0.01 | 0.03 | `metal` (`#c8a038`) | `none` | `wdh` | Bottom Pivot Pin Axis |
| 21 | `box` | -0.25 | 0.00 | 0.12 | 0.38 | 0.95 | 0.02 | `metal` (`#c8a038`) | `glow` | `wdh` | Top Ceiling Pivot Socket Plate |
| 22 | `box` | 0.38 | 0.14 | 0.04 | 0.04 | 0.12 | 0.76 | `metal` (`#c8a038`) | `glow` | `wdh` | Front Full-Height Pull Bar |
| 23-25 | `box` | 0.38 | 0.11 | 0.03 | 0.05 | 0.18..0.82 | 0.03 | `metal` (`#c8a038`) | `none` | `wdh` | 3x Front Handle Stanchions |
| 26 | `box` | 0.38 | -0.14 | 0.04 | 0.04 | 0.12 | 0.76 | `metal` (`#c8a038`) | `glow` | `wdh` | Rear Full-Height Pull Bar |
| 27-29 | `box` | 0.38 | -0.11 | 0.03 | 0.05 | 0.18..0.82 | 0.03 | `metal` (`#c8a038`) | `none` | `wdh` | 3x Rear Handle Stanchions |

---

## 4. Dual-Tier Rendering Validation

1. **Performance Tier:**
   - Palette roles (`wood`, `metal`, `dark`) map directly to theme colors.
   - Clean silhouette with crisp edge glow on brass hardware.
2. **Presentation Tier:**
   - Automatically maps `finish: "wood"` to `pbr_smoked_oak` with tactile grain and natural micro-pore normal reliefs.
   - Automatically maps `finish: "metal"` to `pbr_brushed_brass` with 0.92 metalness and horizontal anisotropic brush grooves.
