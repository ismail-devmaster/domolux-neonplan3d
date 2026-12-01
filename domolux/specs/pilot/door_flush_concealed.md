# DOMOLUX Specification: Flush Concealed Minimalist Interior Door

**Asset ID:** `door_flush_concealed`  
**Pack ID:** `domolux.door_flush_concealed` / `domolux.foundation_pilot`  
**Domain:** Domain 02 — Architectural Building Systems (ARC)  
**Family:** `arc_doors` (Door Systems / Flush Concealed Doors)  
**Publisher:** Domolux Studio (`d08c59237e4f`)  
**Format:** Native NeonPlan 3D Furniture Pack (`fp3dpack`)

---

## 1. Architectural & Spatial Concept

The Domolux Flush Concealed Minimalist Interior Door is a refined 2.40-meter full-height architectural door designed to merge seamlessly into clean partition walls, creating continuous planar surfaces with zero visible frame architraves.

### Key Architectural Characteristics
- **Coplanar Wall Alignment:** Perfectly flush with 0.15 m interior drywall or masonry partition surfaces.
- **5mm Perimeter Shadow Gap Reveal:** A crisp 5 mm $\times$ 10 mm continuous negative shadow gap separates the door leaf from surrounding wall surfaces, framing the opening with architectural elegance.
- **Concealed 3D Adjustable Hinges:** Three concealed mortise hinges engineered into the left door edge, invisible when closed.
- **Magnetic Latch & Recessed Brass Edge Pulls:** Silent magnetic latching mechanism paired with flush-mounted rectangular brushed brass finger pulls.
- **Acoustic Drop Seal:** Integrated concealed drop seal recessed into the bottom of the leaf to ensure acoustic privacy when latched.

---

## 2. Dimensional & Mesh Budget Compliance

| Metric | Budget | Measured | Compliance |
|---|---|---|---|
| **Width ($W$)** | 1.00 m | 1.00 m | Exact |
| **Depth ($D$)** | 0.15 m | 0.15 m | Exact |
| **Height ($H$)** | 2.40 m | 2.40 m | Exact |
| **Part Count** | $\le 25$ parts | **17 parts** | **PASS** (-32% margin) |
| **Estimated Triangles** | $\le 600$ tris | **204 tris** | **PASS** (Zero overhead) |
| **Draw Calls Added** | 0 (Batched in floor `wallBuf`) | **0 draw calls** | **PASS** |
| **2D CAD Vector Elements**| $\le 10$ elements | 2 elements | **PASS** |

---

## 3. Geometric Components Breakdown (17 Parts)

| # | Part Type | $x$ | $z$ | $w$ | $d$ | $y$ | $h$ | Finish / Role | Edge Glow | Fix | Functional Element |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `box` | -0.49 | 0.00 | 0.03 | 0.96 | 0.00 | 1.00 | `#231d18` | `faint` | `wd` | Concealed Aluminum Sub-Frame Left |
| 2 | `box` | 0.49 | 0.00 | 0.03 | 0.96 | 0.00 | 1.00 | `#231d18` | `faint` | `wd` | Concealed Aluminum Sub-Frame Right |
| 3 | `box` | 0.00 | 0.00 | 1.00 | 0.96 | 0.99 | 0.02 | `#231d18` | `faint` | `hd` | Concealed Aluminum Head Frame |
| 4 | `box` | -0.47 | 0.00 | 0.02 | 0.98 | 0.01 | 0.99 | `#111114` | `none` | `wd` | Left Shadow Gap Channel |
| 5 | `box` | 0.47 | 0.00 | 0.02 | 0.98 | 0.01 | 0.99 | `#111114` | `none` | `wd` | Right Shadow Gap Channel |
| 6 | `box` | 0.00 | 0.00 | 0.96 | 0.98 | 0.98 | 0.01 | `#111114` | `none` | `hd` | Header Shadow Gap Channel |
| 7 | `box` | 0.00 | 0.00 | 0.93 | 0.39 | 0.01 | 0.97 | `metal` (`#c8a038`) | `glow` | `none` | Brass Leaf Perimeter Trim |
| 8 | `box` | 0.00 | 0.00 | 0.93 | 0.38 | 0.01 | 0.97 | `wood` (`#28201a`) | `true` | `none` | Smoked Oak Flush Door Leaf |
| 9-11 | `box` | -0.46 | 0.00 | 0.02 | 0.20 | 0.15..0.85 | 0.06 | `metal` (`#c8a038`) | `glow` | `wdh` | 3x 3D Concealed Hinge Mortises |
| 12-13 | `box` | 0.44 | 0.19 | 0.04 | 0.03 | 0.42 | 0.12 | `metal` / `dark` | `glow` | `wdh` | Front Recessed Brass Edge Pull |
| 14-15 | `box` | 0.44 | -0.19 | 0.04 | 0.03 | 0.42 | 0.12 | `metal` / `dark` | `glow` | `wdh` | Rear Recessed Brass Edge Pull |
| 16 | `box` | 0.46 | 0.00 | 0.01 | 0.18 | 0.44 | 0.08 | `metal` (`#c8a038`) | `none` | `wdh` | Magnetic Latch Strike Plate |
| 17 | `box` | 0.00 | 0.00 | 0.92 | 0.25 | 0.00 | 0.01 | `dark` (`#18181c`) | `none` | `hd` | Acoustic Bottom Drop Seal |

---

## 4. Dual-Tier Rendering Validation

1. **Performance Tier:**
   - Palette roles (`wood`, `metal`, `dark`) map directly to theme colors.
   - Distinctive 5mm shadow reveal provides clear architectural definition against white or dark walls.
2. **Presentation Tier:**
   - Automatically maps `finish: "wood"` to `pbr_smoked_oak` with tactile grain and natural micro-pore normal reliefs.
   - Automatically maps `finish: "metal"` to `pbr_brushed_brass` with 0.92 metalness and horizontal anisotropic brush grooves.
