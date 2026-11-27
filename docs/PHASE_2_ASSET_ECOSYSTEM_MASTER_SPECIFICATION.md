# NEONPLAN 3D — PHASE 2.0 ASSET ECOSYSTEM MASTER SPECIFICATION
## Master Architecture, Engineering Specification & Reusable Foundation for DOMOLUX

**Document ID:** `NP3D-DOC-2.0-MASTER-SPEC`  
**Phase:** Phase 2.0 — Asset Ecosystem Architecture & Engineering Specification  
**Platform:** Home Assistant / NeonPlan 3D / Domolux Studio  
**Product Code Status:** READ-ONLY (Strict zero modifications)  
**Execution Authority:** Autonomous Architectural & Technical Design  
**Authorized Publisher:** Domolux Studio (`d08c59237e4f`)  

---

## 1. Strategic Objective

The overarching mission of Phase 2.0 is to design a **reusable, professional architectural asset ecosystem** that scales NeonPlan 3D from a residential floor planner into an enterprise-grade 3D architectural visualization platform.

Building on the verified foundation of the integrated Performance Tier, the optional Presentation Tier, and physical GPU qualification (Intel HD Graphics 520, 58.5 FPS at 1080p), the ecosystem must support diverse architectural typologies:
* Luxury residential estates and penthouses.
* High-end commercial corporate headquarters.
* Medical and dental clinical facilities.
* Multidisciplinary design and architecture studios.
* Executive law firms and judicial chambers.
* Advanced smart-home demonstration showrooms.
* Technical infrastructure and server facilities.

**The Golden Rule:** Design the ecosystem before manufacturing its assets. Every asset must have an authentic architectural purpose, a measurable performance budget, and a standardized packaging path.

---

## 2. Existing Platform Architecture

### 2.1 The Procedural CSG Runtime Engine
NeonPlan 3D’s rendering engine (`frontend/src/viewer/`) does not load individual polygon mesh files (`.glb` / `.gltf`) for runtime scene objects. Instead, it utilizes a **procedural Constructive Solid Geometry (CSG) batching architecture**:
* Every piece of furniture—whether native or from an installed `.fp3dpack`—is broken down into basic geometric primitives (`box`, `cyl`, `loft`).
* When a floor is built (`build.ts`), all furniture solids are transformed into local coordinates and merged directly into the floor's single `GeoBuffer wallBuf`.
* Outlines are merged into `LineBuffer lines`, and contact shadows are merged into `GeoBuffer shadow`.
* **Zero Draw-Call Overhead:** Standard furniture objects do **NOT** add separate draw calls to the WebGL pipeline. An entire floor containing 50 furniture pieces renders in the exact same single solid draw call as an empty floor.

### 2.2 Material Handling & Tier Separation
* **Performance Tier:** Meshes use vertex colors derived from semantic palette roles (`wood`, `metal`, `front`, `body`, `fabric`, etc.) with light shading adjustments.
* **Presentation Tier:** Floor surfaces use `PresentationMaterialRegistry` (`presentation-materials.ts`) with multi-material groups, PBR shaders (`MeshPhysicalMaterial` / `MeshStandardMaterial`), ACESFilmic tone mapping, and 1024x1024 normal/roughness/diffuse maps.

---

## 3. Asset-Library Forensic Audit Summary

A forensic audit of all existing platform repositories and packages discovered:
* **Total Discovered Asset Definitions:** **329** unique canonical items.
* **Native / Default Built-in Items:** **92** items (28.0%).
* **Domolux Studio Bespoke Items:** **232** items (70.5%).
* **Third-Party / Demo Items:** **5** items (1.5%).
* **Active Runtime Catalog (`REGISTERED_ACTIVE`):** **196** items (59.6%).
* **Installed on Disk but Unregistered (`INSTALLED_UNREGISTERED`):** **128** items (38.9%).
* **Corrupted or Broken Assets:** **0** items (0.0%).
* **Cryptographic Signatures:** 232 / 232 Domolux packages verified mathematically valid (`VALID_ED25519`) under the authorized key `d08c59237e4f`.

---

## 4. Existing Asset Coverage & Imbalance

While the existing catalog provides 329 assets, analysis reveals a severe functional imbalance:
* **Residential Furniture & Decor:** Accounts for **82.4%** of existing assets (luxury bathtubs, saunas, fireplaces, pianos, beds, dining sets).
* **Commercial & Office Equipment:** Accounts for only **11.2%** (a small number of generic desks and meeting tables).
* **Specialized Clinical & Studio Equipment:** Accounts for **< 2.0%** (almost completely absent).
* **Architectural Systems (Doors, Trims, Partitions):** Only **4.4%** (basic single/double doors).

---

## 5. Identified Critical Gaps

The Phase 2.0 audit identifies five critical capability gaps:
1. **Commercial Architectural Entrances:** No revolving doors, turnstiles, or monumental pivot doors.
2. **Specialized Tenant Machinery:** Zero dental chairs, 3D printers, large plotters, or automation test racks.
3. **PBR Material Diversity:** Only two PBR materials exist (`marble_calacatta`, `walnut_american`), limited strictly to floor slabs.
4. **Human Scale Context:** No standardized scale-proxy figures to communicate architectural volume and occupancy.
5. **Architectural Joinery Details:** Absence of recessed baseboards, linear ceiling baffles, and fluted acoustic wall panels.

---

## 6. The 8-Domain Asset Taxonomy

The new DOMOLUX Architectural Asset Ecosystem is organized into **eight mutually exclusive, standardized domains**:

```mermaid
flowchart TD
    Ecosystem["DOMOLUX Asset Ecosystem (Taxonomy 2.0)"]
    Ecosystem --> D1["Domain 01: Architectural Materials (MAT)"]
    Ecosystem --> D2["Domain 02: Building Systems & Joinery (ARC)"]
    Ecosystem --> D3["Domain 03: Premium Furniture (FUR)"]
    Ecosystem --> D4["Domain 04: Architectural Lighting (LGT)"]
    Ecosystem --> D5["Domain 05: Smart Home & Technical (TEC)"]
    Ecosystem --> D6["Domain 06: Professional Commercial (COM)"]
    Ecosystem --> D7["Domain 07: Environmental & Greenery (ENV)"]
    Ecosystem --> D8["Domain 08: Human & Scale Proxies (HUM)"]
```

1. **Domain 01 (MAT) — Architectural Materials:** PBR and procedural finishes (Natural Stone, Engineered Stone, Wood/Timber, Architectural Metals, Glass, Plasters, Textiles).
2. **Domain 02 (ARC) — Architectural Building Systems:** Doors, windows, curtain walls, trims, reveals, ceilings, and louvers.
3. **Domain 03 (FUR) — Premium Architectural Furniture:** Executive office, lounge, meeting, residential luxury, and studio furniture.
4. **Domain 04 (LGT) — Architectural Lighting:** Downlights, linear magnetic track systems, cove profiles, and sculptural chandeliers.
5. **Domain 05 (TEC) — Smart Home & Technical Infrastructure:** Touchscreens, keypads, mmWave radar sensors, 42U server racks, and Wi-Fi APs.
6. **Domain 06 (COM) — Professional Commercial Equipment:** Specialized equipment for Dental Clinics, Design Studios, Law Offices, and Smart Home Showrooms.
7. **Domain 07 (ENV) — Environmental & Decorative Storytelling:** Biophilic greenery, indoor trees, fine art canvases, sculptures, and desktop storytelling props.
8. **Domain 08 (HUM) — Human & Scale Proxy Assets:** Monochrome architectural silhouette figures providing spatial scale and proportion.

---

## 7. Domain Classification & Cross-Project Mapping

Assets are strictly classified by their scope of reuse:
* **Universal Architectural Assets:** Reusable across 100% of projects (e.g. materials, doors, downlights, executive desks, plants).
* **Typology-Specific Assets:** Bound to specific building programs (e.g. dental chairs to medical facilities, 42U racks to enterprise server rooms).
The complete mapping is encoded in the machine-readable taxonomy `docs/specs/domolux-asset-taxonomy.json`.

---

## 8. Reuse & De-Duplication Strategy

To prevent asset catalog bloat:
1. **Geometric Parametric Resizing:** Never create separate assets for different lengths of the same table or cabinet (e.g. `table_120`, `table_160`, `table_200`). Use the `family` metadata with `variant` chips and `fix: "wdh"` scaling.
2. **Finish Role Decoupling:** Never create duplicated models for different finishes (e.g. `desk_walnut`, `desk_oak`, `desk_black`). Define one geometry model with `finish: "wood"` and `finish: "front"` slots, allowing the user to select the finish dynamically.
3. **Singleton Texture Caching:** Shared materials (such as Calacatta marble or American walnut) are loaded once into GPU VRAM and referenced across dozens of assets.

---

## 9. Asset Metadata Engineering Contract

Every asset must strictly conform to the following metadata structure:

```json
{
  "id": "asset_unique_identifier",
  "name": {
    "en": "English Display Name",
    "de": "German Display Name",
    "ar": "Arabic Display Name"
  },
  "size": [1.80, 0.85, 0.75],
  "mount": "floor",
  "surface": true,
  "group": "office",
  "room": ["office", "living"],
  "tags": ["desk", "executive", "walnut", "domolux"],
  "family": "domolux_executive_desk_series",
  "variant": { "en": "1.80m Executive", "de": "1.80m Chefbüro", "ar": "1.80م تنفيذي" },
  "electric": false,
  "parts": [ ... ],
  "symbol": [ ... ]
}
```

---

## 10. Geometry Standards

1. **CSG Primitives Only:** All solid geometry must be composed of `box`, `cyl`, and `loft`.
2. **Fixed-Zone Scaling (`fix`):** Structural borders, legs, handles, and trim must specify `fix: "wdh"` so they do not distort when the user scales the object in the editor.
3. **Budget Compliance:**
   * Micro-props: $\le 10$ parts, $\le 180$ triangles.
   * Standard furniture: $\le 20$ parts, $\le 500$ triangles.
   * Major furniture: $\le 35$ parts, $\le 1,000$ triangles.
   * Hero anchors & commercial machinery: $\le 60$ parts, $\le 1,800$ triangles.
4. **Bevel Simulation:** Edge highlights must use `edges: true` (soft blue), `"glow"` (cyan), or `"faint"`.

---

## 11. Material Standards

1. **Semantic Role Mapping:** Parts must assign semantic roles (`wood`, `metal`, `front`, `body`, `fabric`, `dark`, `glass`, `plant`, `pot`, `accent`) so they automatically adapt to the user's active theme (`neon`, `day`, `synth`, `warm`).
2. **Finish Target Overrides:** Movable furniture parts must assign `finish: "wood"`, `finish: "front"`, or `finish: "fabric"` to enable custom wood species or lacquer colors selected in the editor.

---

## 12. Texture Standards

1. **Resolution Classes:**
   * Primary Architectural Surfaces: **1024 × 1024** (5.33 MB VRAM with mipchain).
   * Secondary Accents: **512 × 512** (1.33 MB VRAM with mipchain).
   * Utility / Masks: **256 × 256** (341 KB VRAM with mipchain).
   * **2048 × 2048 textures are strictly prohibited.**
2. **Color Spaces:**
   * Diffuse / Albedo: `sRGB` color space.
   * Roughness, Normal, Metalness, Ambient Occlusion: `Linear` color space.
3. **Format:** Lossless PNG with full mipchain generation.

---

## 13. Placement Behavior & Mounting Conventions

Every asset must specify its attachment mechanics via `mount`:
* `floor`: Centers on floor ($y=0$); casts soft contact shadow.
* `surface`: Snaps on top of host furniture surface (e.g. coffee maker on kitchen island); casts no floor shadow.
* `wall`: Snaps to wall plane at `wall_y` meters elevation.
* `ceiling`: Snaps to ceiling plane ($y=h$); used for chandeliers, downlights, and linear baffles.

---

## 14. Pack Architecture (`.fp3dpack`)

* Packs must be packaged as standard `.fp3dpack` JSON documents containing `payload` and `signature`.
* Maximum payload size: 1,000,000 characters (~1 MB).
* Packs must be organized into logical collection packs (e.g. `domolux.executive`, `domolux.dental_clinic`, `domolux.design_studio`).

---

## 15. Versioning & Backward Compatibility

* Every pack defines an integer `release` (starting at 1).
* Importing a pack with the same `id` and a higher `release` automatically upgrades all instances in the project while preserving user-placed positions, orientations, and scales.
* Missing pack fallback: If a referenced pack is absent, the viewer safely renders a neutral proxy box, preventing scene corruption.

---

## 16. Cryptographic Signing & Integrity

* All DOMOLUX packs must be signed using Ed25519 cryptography with the authorized Domolux Studio private key corresponding to public key `d08c59237e4f` registered in `custom_components/neonplan3d/packs.py`.
* Signature verification is executed automatically on package import.

---

## 17. Asset-Authoring Workflow

Every future asset must strictly progress through the **10-Stage Pipeline**:
`Concept ➔ Reference Research ➔ CSG Modeling ➔ Fixed-Zone Scaling ➔ Material Finish Mapping ➔ Topology & Budget Check ➔ JSON Manifest Assembly ➔ Cryptographic Packaging ➔ Automated Acceptance Tests ➔ Visual QA & Approval`.

---

## 18. Quality Assurance & Acceptance Gates

Commitment of any asset to the library is gated by 10 automated checks (G1 through G10) detailed in [PHASE_2_ASSET_QUALITY_AND_ACCEPTANCE_STANDARD.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/PHASE_2_ASSET_QUALITY_AND_ACCEPTANCE_STANDARD.md):
* Schema validation, unique ID check, geometry budget check, scaling test, signature verification, Performance Tier fallback, Presentation Tier PBR, memory check, 2D symbol check, and provenance check.

---

## 19. Prioritization & Roadmap

* **Phase 2.1 — Pilot Collection (Priority 1):** Foundational architectural materials and core universal commercial furniture (Pivot Doors, Executive Desks, 19" Test Rack, Scale Proxy Figures, 6 PBR Materials).
* **Phase 2.2 — Commercial Tenant Packs (Priority 1 & 2):** Dental Clinic Systems Pack, Design Studio Pack, Law Office Pack.
* **Phase 2.3 — Environmental & Architectural Systems (Priority 2):** Biophilic Greenery, Acoustic Ceilings, Exterior Louvers.
* **Phase 2.4 — Engine Feature Enhancements (Priority 3):** Parametric baseboard extrusions, ceiling cove lighting pockets, and rigged character animation.

---

## 20. Implementation Dependencies & Next Steps

Before manufacturing Phase 2.1 assets, the following non-product dependencies are fully met:
1. Master Specification approved: `docs/PHASE_2_ASSET_ECOSYSTEM_MASTER_SPECIFICATION.md`.
2. Performance Budget locked: `docs/PHASE_2_ASSET_PERFORMANCE_BUDGET.md`.
3. Inventory & Gap Matrix complete: `docs/PHASE_2_EXISTING_ASSET_INVENTORY.md` & `docs/PHASE_2_ASSET_GAP_AND_PRIORITY_MATRIX.md`.
4. Pack Architecture locked: `docs/PHASE_2_ASSET_PACK_ARCHITECTURE.md`.
5. QA Standards defined: `docs/PHASE_2_ASSET_QUALITY_AND_ACCEPTANCE_STANDARD.md`.
6. Machine-Readable Taxonomy generated: `docs/specs/domolux-asset-taxonomy.json`.
7. Detailed Implementation Plan authored: `docs/superpowers/plans/2026-11-27-domolux-asset-ecosystem-phase-2.md`.
