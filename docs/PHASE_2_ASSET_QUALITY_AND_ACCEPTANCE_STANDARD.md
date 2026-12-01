# NEONPLAN 3D — PHASE 2.0 ASSET QUALITY & ACCEPTANCE STANDARD
## 10-Stage Authoring Pipeline, Modeling Standards, Quality Levels & Automated Verification Gates

**Document ID:** `NP3D-DOC-2.0-QA-STANDARD`  
**Phase:** Phase 2.0 — Asset Ecosystem Architecture & Engineering Specification  
**Authority:** Architectural Quality Assurance & Pipeline Engineering  
**Scope:** All Future DOMOLUX and NeonPlan 3D Assets  

---

## 1. Executive Summary

To ensure that every future asset integrated into the DOMOLUX ecosystem exhibits authentic architectural craftsmanship without compromising the performance of NeonPlan 3D, this standard defines the mandatory **10-Stage Asset Pipeline**, **Modeling Principles**, and **Technical Acceptance Gates**.

Quality in NeonPlan 3D is defined as:
**Authentic architectural proportions, credible construction detailing, clean topology, and consistent material response under real-time rendering constraints.**

---

## 2. The 10-Stage Asset Authoring Pipeline

Every future asset must progress through ten documented stages:

```mermaid
flowchart LR
    S1["1. Concept"] --> S2["2. Architectural Reference"]
    S2 --> S3["3. CSG Modeling"]
    S3 --> S4["4. Fixed-Zone Scaling"]
    S4 --> S5["5. Material Finish Mapping"]
    S5 --> S6["6. Topology & Budget Check"]
    S6 --> S7["7. JSON Manifest Assembly"]
    S7 --> S8["8. Cryptographic Packaging"]
    S8 --> S9["9. Automated Acceptance Tests"]
    S9 --> S10["10. Visual QA & Approval"]
```

1. **Stage 01 — Architectural Concept:** Define the asset's functional purpose, target domain, and tenant environment.
2. **Stage 02 — Reference Research:** Establish real-world dimensional standards (e.g. DIN 68877 for chairs, DIN 4554 for office desks).
3. **Stage 03 — CSG Primitives Modeling:** Construct the object using the maximum permitted CSG parts (`box`, `cyl`, `loft`).
4. **Stage 04 — Fixed-Zone Scaling Configuration (`fix`):** Assign `"w"`, `"d"`, `"h"`, or `"wdh"` to legs, trims, handles, and borders so the item scales seamlessly.
5. **Stage 05 — Material Finish Mapping:** Assign semantic palette roles (`wood`, `metal`, `front`, `fabric`, `dark`) and finish overrides (`finish: "wood"`, `finish: "front"`).
6. **Stage 06 — Geometry Optimization & Budget Check:** Verify total triangle count against the Asset-Level Performance Budget.
7. **Stage 07 — JSON Manifest Authoring:** Construct the canonical item JSON with multilingual names (`en`, `de`, `ar`), dimensions, mounting rules, and library tags.
8. **Stage 08 — Cryptographic Signing (`.fp3dpack`):** Sign the payload using `tools/fp3dpack.py` with the authorized Domolux Studio key (`d08c59237e4f`).
9. **Stage 09 — Automated Gate Validation:** Run automated schema validation, signature verification, and headless rendering checks.
10. **Stage 10 — Visual QA & Acceptance:** Final inspection under active camera movement in both Performance and Presentation tiers.

---

## 3. Mandatory Modeling & Coordinate Standards

### 3.1 Coordinate Conventions & Origin
* **Coordinate System:** Right-handed Cartesian coordinates (`+x` is right, `+y` is up, `+z` is forward/front).
* **Local Origin / Pivot:**
  - `floor` items: Center of bounding box horizontally ($x=0, z=0$), bottom resting exactly on the floor plane ($y=0$).
  - `wall` items: Back face resting against the wall surface ($z=-d/2$), bottom at `wall_y` elevation.
  - `ceiling` items: Top face touching the ceiling plane ($y=h$).
  - `surface` items: Bottom resting on the host furniture top ($y=0$).

### 3.2 Real-World Proportions & Architectural Dimensions
Assets must adhere to realistic architectural measurements:
* Standard desk height: $0.74\text{ m} \pm 0.02\text{ m}$.
* Standard dining table height: $0.75\text{ m} \pm 0.02\text{ m}$.
* Standard chair seat height: $0.45\text{ m} \pm 0.02\text{ m}$.
* Standard door height: $2.10\text{ m}$ (standard) to $2.80\text{ m}$ (monumental pivot).
* Minimum feature thickness: Never model components thinner than $0.005\text{ m}$ ($5\text{ mm}$), as smaller elements cause z-fighting and disappear in rasterization.

### 3.3 Construction Details vs. Surface Detail
* **Silhouette Details:** Chamfers, leg tapers, armrest lofts, and edge profiles must be represented with geometry (`loft` and `cyl`).
* **Micro-Variation:** Surface scratches, pores, and marble veins must be represented with materials/shaders, **never with micro-polygons**.

---

## 4. Asset Quality Levels

| Quality Level | Target Classification | Max Parts | Max Triangles | Target Placement | Architectural Role |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **`STANDARD`** | High-volume reusable assets | 25 | 450 | Secondary rooms, high-density zones | Chairs, storage cabinets, waste bins, sockets, light fixtures. |
| **`PREMIUM`** | Prominent interior furniture | 45 | 900 | Main offices, meeting rooms, lounges | Executive desks, conference tables, modular sofas, credenzas. |
| **`HERO`** | Signature focal architectural anchors | 60 | 1,800 | Lobbies, boardroom, entrance facades | Grand pivot doors, revolving doors, dental treatment chairs, 19" test racks. |

---

## 5. Technical Acceptance Gates

Before any asset can be committed to the library, it must pass all 10 automated acceptance gates:

| Gate # | Gate Name | Validation Tool / Method | Acceptance Criteria |
| :---: | :--- | :--- | :--- |
| **G1** | **Schema Compliance** | `custom_components/neonplan3d/packs.py` | 100% pass against `PAYLOAD_SCHEMA`, `ITEM_SCHEMA`, `PART_SCHEMA`. |
| **G2** | **Unique Identifier** | Automated ID Registry Check | ID strictly matches `^[a-z0-9][a-z0-9_.-]{0,39}$` and is globally unique. |
| **G3** | **Geometry Budget** | CSG Part Calculator | Part count $\le 60$; total triangles $\le$ Asset-Class Budget. |
| **G4** | **Fixed-Zone Scaling** | `fitParts()` scaling test | Resizing width/depth by $\pm 50\%$ preserves leg/frame proportions without distortion. |
| **G5** | **Cryptographic Signature** | `tools/fp3dpack.py verify` | Ed25519 signature verified valid against `PACK_PUBLIC_KEYS["d08c59237e4f"]`. |
| **G6** | **Performance Tier Fallback** | Three.js headless render test | Renders cleanly in Performance Tier with zero missing textures or WebGL warnings. |
| **G7** | **Presentation Tier PBR** | Three.js headless render test | Correctly applies PBR shaders and tone mapping when enabled. |
| **G8** | **Zero Memory Leak** | 10-cycle mount/unmount stress test | Zero unbounded geometry accumulation; WebGL context remains valid (`isContextLost === false`). |
| **G9** | **2D Floorplan Symbol** | 2D Plan Canvas check | Clear, readable 2D representation using `rect`, `circle`, and `line`. |
| **G10** | **Provenance & License** | Legal metadata check | Verified source, author, and license recorded in manifest. Zero unlicensed assets. |

---

## 6. Visual Inspection Protocol

Visual inspection must be conducted under 4 standardized camera perspectives:
1. **Axonometric Overview:** Confirm correct spatial relationship to room boundaries.
2. **Eye-Level Perspective (1.65m elevation):** Verify architectural silhouette and visual weight.
3. **Close-Up Orbit (1.0m radius):** Inspect junction lines, bevel lofts, and edge highlights.
4. **Lighting Angle Variation:** Rotate scene directional light $360^\circ$ to verify shadow stability and absence of inverted normal artifacts.
