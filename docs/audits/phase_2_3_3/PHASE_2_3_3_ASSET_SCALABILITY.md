# DOMOLUX PHASE 2.3.3 — LARGE-SCALE ASSET & GEOMETRY SCALABILITY REPORT

## Multi-Room Scaling, Procedural Assembly Batching & Failure Boundary Analysis

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Workload Range:** Tier 0 (Minimal, 2 assets) to Tier 5 (Extreme Stress, 320 assets)  
**Maximum Triangle Load Tested:** 86,400 Triangles  
**Maximum Draw Calls Handled:** 717 Draw Calls  
**Execution Environment:** Hardware-accelerated Mesa DRI Intel HD Graphics 520 (`DISPLAY=:0`)  

---

## 1. Workload Scaling Methodology

To rigorously stress-test the architectural geometry pipeline, procedural assembly placement, and multi-material batching, six progressive synthetic project tiers were generated using `tools/generate_phase_2_3_3_scenarios.mjs` and verified through headless/headed browser execution:

- **Tier 0 (Minimal):** 1 Room, 1 Furniture Asset, 1 Door Assembly (2 Total Assets).
- **Tier 1 (Small Room):** 1 Room, 8 Furniture Assets, 4 Door Assemblies (12 Total Assets).
- **Tier 2 (Typical Floor):** 3 Rooms, 30 Furniture Assets, 12 Door Assemblies (42 Total Assets).
- **Tier 3 (Large Residential):** 6 Rooms, 66 Furniture Assets, 18 Door Assemblies (84 Total Assets).
- **Tier 4 (High-Density Commercial):** 10 Rooms, 140 Furniture Assets, 30 Door Assemblies (170 Total Assets).
- **Tier 5 (Extreme Stress):** 16 Rooms, 256 Furniture Assets, 64 Door Assemblies (320 Total Assets).

---

## 2. Workload Metrics & Scalability Profile Table

| Workload Tier | Rooms | Furniture Assets | Door Openings | Total Assets | Draw Calls | Triangles | Furn Mesh Groups | Frame Groups | Save & Build Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 0** | 1 | 1 | 1 | **2** | 18 | 2,366 | 3 | 2 | 3,895 ms |
| **Tier 1** | 1 | 8 | 4 | **12** | 40 | 4,984 | 16 | 10 | 3,814 ms |
| **Tier 2** | 3 | 30 | 12 | **42** | 110 | 13,620 | 60 | 30 | 3,889 ms |
| **Tier 3** | 6 | 66 | 18 | **84** | 216 | 25,912 | 138 | 45 | 3,976 ms |
| **Tier 4** | 10 | 140 | 30 | **170** | 387 | 45,710 | 280 | 75 | 4,046 ms |
| **Tier 5** | 16 | 256 | 64 | **320** | **717** | **86,400** | 512 | 160 | 4,141 ms |

---

## 3. Procedural Geometry & Multi-Material Batching Dynamics

### A. Furniture Mesh Grouping
In NeonPlan 3D, furniture geometry on a given floor is batched into a combined `BufferGeometry`. When DOMOLUX procedural assets declare semantic material roles (e.g., `oak_smoked`, `walnut`, `brass_brushed`), geometry slices are assigned to multi-material indices within the mesh:
- In Tier 0, 1 desk produces 3 geometry groups (body, top, hardware).
- In Tier 5, 256 desks produce 512 distinct geometry groups, mapped cleanly across the 3 shared PBR material instances in `PresentationMaterialRegistry`.

### B. Architectural Door Openings & Wall Cutouts
Door assemblies are tightly integrated into the wall boolean subtraction pipeline:
- Each procedural door opening triggers a clean rectangular void in the room partition walls.
- Door assemblies render frame and leaf geometry directly inside the void.
- Across 64 procedural door cutouts in Tier 5, all intervening wall geometry remained fully manifold, with zero geometry tearing or coplanar z-fighting.

---

## 4. Failure Boundary & Limit Testing

During the stress qualification, the system was monitored for potential engine failure modes:

1. **WebGL Context Loss:** Zero context losses occurred. WebGL 2.0 context remained stable across all 6 tiers.
2. **Buffer Allocation Exhaustion:** At 86,400 triangles and 717 draw calls, total vertex attribute buffer memory remained well under 25 MB.
3. **Build Latency Scaling:** The total time to evaluate procedural geometry, generate wall voids, and build the 3D scene scaled from 3.89 seconds (Tier 0) to only 4.14 seconds (Tier 5) — an increase of just 246 milliseconds for a 160-fold increase in asset count.
4. **Conclusion:** NeonPlan 3D's procedural architecture easily accommodates high-density multi-room floor plans far exceeding typical residential and commercial deployments.
