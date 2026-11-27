# DOMOLUX — PHASE 2.1: FOUNDATION PILOT PACK
## TECHNICAL IMPLEMENTATION SPECIFICATION & ASSET ARCHITECTURE

**Platform:** NeonPlan 3D / Home Assistant  
**Ecosystem:** DOMOLUX Architectural Asset Ecosystem  
**Phase:** 2.1 — Foundation Pilot Pack  
**Status:** IMPLEMENTED, SIGNED & VERIFIED  
**Package Artifact:** `domolux/dist/domolux_foundation_pilot.fp3dpack`  
**Publisher ID:** `domolux` (Key ID: `d08c59237e4f`)

---

## 1. Executive Summary

Phase 2.1 marks the transition of the DOMOLUX 3D ecosystem from theoretical architecture and rendering qualification to production asset engineering. We have engineered, validated, cryptographically signed, and benchmarked the first official DOMOLUX asset expansion pack: **DOMOLUX Foundation Pilot Pack** (`domolux.foundation_pilot`).

This release introduces three masterfully crafted architectural assets and two production-grade PBR architectural materials. Every asset was authored strictly within NeonPlan 3D's procedural CSG geometry schema, ensuring zero-overhead batching into existing room geometries, zero additional draw calls, and full dual-tier support (Performance Tier and Presentation Tier).

---

## 2. Shared PBR Material Systems

Two fundamental architectural materials have been introduced to form the backbone of the DOMOLUX material palette:

### 2.1 `oak_smoked` (Smoked Architectural Oak)
- **Visual Character:** Deep charcoal-tinted European oak with linear open-grain pore structure and low-sheen satin luster.
- **Texture Maps:**
  - `oak_smoked_diffuse.png` (1024x1024, RGB): `#221C18` baseline with subtle warm-undertone vascular wood grain variations.
  - `oak_smoked_roughness.png` (1024x1024, Grayscale): Value range 0.40–0.72 reflecting natural cellular pore variance.
  - `oak_smoked_normal.png` (1024x1024, Tangent-space Normal): Normal perturbations along vertical grain lines.
- **Shader Pipeline:**
  - Performance Tier: Fast fallback using diffuse color `#2A221E` with standard Phong specular.
  - Presentation Tier: MeshPhysicalMaterial with roughness map, normal map, clearcoat (0.1), and anisotropic reflections.

### 2.2 `brass_brushed` (Architectural Brushed Brass)
- **Visual Character:** Warm champagne/satin brass with directional micro-abrasion brushing.
- **Texture Maps:**
  - `brass_brushed_diffuse.png` (1024x1024, RGB): `#D4AF37` / `#C5A059` metallic albedo.
  - `brass_brushed_roughness.png` (1024x1024, Grayscale): Value range 0.25–0.45 reflecting satin directional sheen.
  - `brass_brushed_normal.png` (1024x1024, Tangent-space Normal): Horizontal brushed striations creating authentic anisotropic highlights.
- **Shader Pipeline:**
  - Performance Tier: Solid metallic `#C5A059` with high specular reflectivity.
  - Presentation Tier: MeshPhysicalMaterial (`metalness: 0.95`, `roughness: 0.32`, normal map enabled).

Both materials are registered in `frontend/src/viewer/presentation-materials.ts` via `PresentationMaterialRegistry`.

---

## 3. Asset Engineering Specifications

### 3.1 Asset 01: Executive Partner Desk (`fur_exec_partner_desk`)
- **Category:** Furniture (`furniture` / `premium_office`)
- **Dimensions:** Width 2.00m × Depth 0.90m × Height 0.76m
- **Procedural Part Count:** 28 CSG components
- **Geometry Composition:**
  - **Main Top Slab:** 2.00m × 0.90m × 0.04m smoked oak with chamfered profile bevels.
  - **Inlaid Writing Blotter:** 1.10m × 0.55m × 0.003m recessed black full-grain leather insert (`leather_black`).
  - **Dual Pedestals:** 0.45m × 0.82m × 0.68m smoked oak pedestals positioned bilaterally.
  - **Drawer Stacks:** 3 graduated drawers per pedestal (6 total) with authentic 3mm shadow reveal recesses.
  - **Hardware:** 6 custom minimalist brushed brass bar pulls (`brass_brushed`, 160mm length).
  - **Base Plinths:** Recessed brushed brass floating plinth frame (0.04m height, 15mm setback).
  - **Modesty Panel:** Recessed smoked oak central partition (0.90m × 0.45m × 0.02m).
- **Collision & Namespace Audit:**
  - Fully namespaced identifier: `fur_exec_partner_desk`.
  - Zero collision with stock `desk_executive` (stock is 1.6m × 0.8m × 0.75m, 12 parts, untextured laminate).

### 3.2 Asset 02: Grand Monumental Pivot Door (`door_grand_pivot`)
- **Category:** Architectural Openings / Building Systems (`openings` / `doors`)
- **Dimensions:** Width 1.40m × Frame Depth 0.25m × Height 2.80m
- **Procedural Part Count:** 29 CSG components
- **Geometry Composition:**
  - **Pivot Door Leaf:** 1.28m × 0.075m × 2.74m monumental smoked oak slab.
  - **Acoustic Fluting:** 12 micro-fluted vertical architectural battens on outer and inner faces.
  - **Off-Center Pivot Mechanism:** 150mm offset from frame edge; heavy-duty circular floor pivot bearing plate and concealed ceiling pivot spindle.
  - **Full-Height Vertical Pull Bar:** 2.40m continuous brushed brass cylindrical architectural pull handle with standoffs.
  - **Concealed Perimeter Frame:** 60mm × 250mm smoked oak jamb with integrated acoustic neoprene gasket rebate.
- **Collision & Namespace Audit:**
  - Fully namespaced identifier: `door_grand_pivot`.
  - Zero collision with stock `door_wood` or `door_glass`.

### 3.3 Asset 03: Flush Concealed Interior Door (`door_flush_concealed`)
- **Category:** Architectural Openings / Building Systems (`openings` / `doors`)
- **Dimensions:** Width 1.00m × Frame Depth 0.15m × Height 2.40m
- **Procedural Part Count:** 17 CSG components
- **Geometry Composition:**
  - **Coplanar Door Leaf:** 0.90m × 0.05m × 2.36m smoked oak leaf engineered to sit exactly coplanar with the finished wall face.
  - **Perimeter Shadow Reveal:** Continuous 5mm × 5mm negative reveal gap separating door leaf from surrounding drywall/plaster.
  - **Concealed 3D Adjustable Hinges:** 3 recessed multi-axis concealed hinge plates hidden within the rebate.
  - **Integrated Magnetic Flush Latch:** Minimalist recessed flush pull plate (`brass_brushed`) with magnetic latch bolt.
- **Collision & Namespace Audit:**
  - Fully namespaced identifier: `door_flush_concealed`.

---

## 4. Zero Draw-Call Architecture

A cornerstone requirement of the DOMOLUX asset pipeline is strict performance invariance. NeonPlan 3D employs a geometry batching system:
1. In `frontend/src/viewer/build.ts`, all furniture and opening parts are compiled through Constructive Solid Geometry (CSG) primitives.
2. The resulting polygonal faces are transformed into global coordinate space and pushed directly into the floor's batched buffer geometries (`wallBuf`, `floorBuf`).
3. Consequently, instantiating 1, 3, or 20 DOMOLUX pilot assets introduces **zero additional Three.js draw calls**. All assets share the unified floor draw calls.

This theoretical expectation was empirically verified during the Intel HD 520 hardware qualification (see Deliverable E).
