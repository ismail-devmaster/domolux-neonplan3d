# DOMOLUX PHASE 2.3 — MATERIAL CATALOG
## Physical Material Definitions, Texture Sets, Roughness & Shading Specifications

**Program:** DOMOLUX Architectural Asset Ecosystem  
**Phase:** 2.3 — Batched PBR Material Rendering System  
**Material Registry:** `PresentationMaterialRegistry` (`frontend/src/viewer/presentation-materials.ts`)  
**Status:** PRODUCTION APPROVED

---

### 1. Architectural Material System Overview

DOMOLUX Phase 2.3 standardizes physical PBR materials across procedural furniture, architectural doors, wall assemblies, and floor surfaces. Every material in the registry is loaded locally via `LocalTextureLoader` (`frontend/src/viewer/texture-loader.ts`) with mipmapping, linear filtering, and ACES Filmic Tone Mapping compliance.

---

### 2. Registered Material Specifications

| Material Identifier | Category | Base Color | Roughness | Metalness | Texture Maps | Shading Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `oak_smoked` | Architectural Hardwood | Warm Smoked Umber (`#3e322a`) | 0.65 | 0.00 | Albedo, Normal, Roughness (1024×1024) | Primary desk carcass, door leaf panels, architectural louvers |
| `brass_brushed` | Architectural Metal | Satin Champagne Brass (`#c8a86b`) | 0.35 | 0.85 | Procedural Micro-grain Normal | Hardware pulls, pivot hinge pins, concealed frame trim |
| `walnut_american` | Architectural Hardwood | Deep Crown Walnut (`#4a3728`) | 0.60 | 0.00 | Albedo, Normal, Roughness (1024×1024) | Premium furniture casing, executive wall paneling |
| `marble_calacatta` | Architectural Stone | Honed Warm White / Grey Vein | 0.25 | 0.00 | Albedo, Normal, Roughness (1024×1024) | Inlay desk top, thresholds, monumental floor slabs |

---

### 3. Semantic Finish Separation Contract

The DOMOLUX asset specification strictly forbids conflating **semantic finish roles** with **physical material instances**:
1. **Semantic Finish Roles** (`wood`, `fabric`, `front`, `body`):
   - Define the functional design intent of the part.
   - Support palette customization (e.g., natural walnut vs dark ebony).
   - Validated against schema; values like `metal` remain strictly prohibited.
2. **Physical Material References** (`material?: string`):
   - Explicitly bind a part to the PBR rendering registry (e.g., `"material": "oak_smoked"`).
   - If omitted, the part inherits the room or default basic material shader.

---

### 4. Tri-Planar Procedural Texture Mapping

For procedural geometry generated in real time, UV unwrapping is performed by `GeoBuffer` using dominant axis projection:
- **Horizontal Faces (Top/Bottom, $|N_y| \ge \max(|N_x|, |N_z|)$):** UV coordinates mapped to $(x, z)$.
- **Longitudinal Faces (Front/Back, $|N_x| \ge |N_z|$):** UV coordinates mapped to $(z, y)$.
- **Transverse Faces (Sides):** UV coordinates mapped to $(x, y)$.

UV coordinates are scaled directly in metric architectural units (1.0 UV = 1.0 meter), eliminating stretching, distortion, or scale mismatch between differently sized components.
