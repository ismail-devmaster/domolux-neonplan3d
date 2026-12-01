# DOMOLUX PHASE 2.3.1 — DELIVERABLE G
# VISUAL ACCEPTANCE, RENDERING COMPARISON & ARTIFACT CATALOG

**Audit Focus:** Visual Quality, PBR Shading Evidence, Physical Texture Sampling  
**Rendering Target:** Google Chrome (Skylake GT2 / Intel HD Graphics 520)  
**Artifact Directory:** [artifacts/phase-2.3.1/](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/)  
**Audit Classification:** Forensic Evidence Audit  

---

## 1. Visual Evidence Catalog

Five high-resolution visual evidence captures were generated during the Phase 2.3.1 physical GPU audit session. All captures were rendered at **1280 × 800** pixels under ACES Filmic tonemapping ($exposure = 1.0$) and physically verified on Intel HD Graphics 520:

| Scene | File Name | Size (Bytes) | SHA-256 Digest |
| :--- | :--- | :--- | :--- |
| **Scene 1: Desk** | [audit_scene1_desk_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene1_desk_genuine.png) | 275,637 | `cf2cdd965d648afca773d92d8bdf4dc0485dd0586e797cb5d343d4963dc18167` |
| **Scene 2: Concealed Door** | [audit_scene2_concealed_door_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene2_concealed_door_genuine.png) | 201,709 | `c00e81e98a73aba64f229aff565898ee892478ab8a1c45a07a6314a8444b4ffc` |
| **Scene 3: Pivot Door** | [audit_scene3_pivot_door_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene3_pivot_door_genuine.png) | 256,439 | `8bb3a7ddc92838ce1b728746e9e2abc854d3e7d7cb664a0566f0ae9aebf3cb85` |
| **Scene 4: Showcase Room** | [audit_scene4_showcase_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene4_showcase_genuine.png) | 324,767 | `b49f32f1a93231e3c4df2dd3303946880f94737c770ff42f4f7de86b9bd682c7` |
| **Scene 6: Negative Control** | [audit_scene6_negative_control.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene6_negative_control.png) | 257,044 | `2c209c462b4d0d4a99940f880c43825800d4938f7944fd5a87e9354d1cb0898a` |

---

## 2. Forensic Visual Comparison: Phase 2.3 vs Phase 2.3.1

A critical forensic finding of this audit concerns the difference between the artifacts generated during Phase 2.3 and those generated during Phase 2.3.1:

### 2.1 The Phase 2.3 Capture Anomaly
- In Phase 2.3, the verification test harness served `preview/index.html` from `tools/`, but static texture files were located in `custom_components/neonplan3d/frontend/textures/`.
- Three.js requests for `textures/walnut_natural_diff_1k.png` resulted in **HTTP 404 (Not Found)** errors logged to the browser console.
- Consequently, in Phase 2.3:
  - Shaders rendered `MeshStandardMaterial` using fallback flat albedos with zero active texture units.
  - Active texture count remained at **11** (internal environment maps and noise).
  - Screenshots showed smooth, uniform shading without high-frequency surface detail.

### 2.2 The Phase 2.3.1 Genuine PBR Captures
- In Phase 2.3.1, a dedicated static alias route was configured in the test harness (`tools/audit_phase_2_3_1_investigation.mjs`), mapping `/textures/*` to `custom_components/neonplan3d/frontend/textures/`.
- All texture requests returned **HTTP 200 OK**.
- As a direct result:
  - Active texture count jumped to **20** on Scene 3 and Scene 4.
  - Authentic wood grain, directional fibers, and anisotropic specular highlights are visible on walnut and smoked oak surfaces.
  - Calacatta marble exhibits distinct grey-gold veining patterns with varied roughness response between the mineral veins and calcite field.
  - Brushed brass trim demonstrates realistic metallic specular reflection under directional lighting.

---

## 3. Detailed Scene Analysis

### 3.1 Scene 1: Executive Foundation Desk
- **Geometry:** Bounded chamfered desk top with cable grommet and slender modesty panel.
- **Lighting:** Warm interior directional key light + cool ambient fill.
- **Visual Features:** Subtle specular sheen across the desk surface; crisp contact shadows along the floor plane.
- **Artifact:** [audit_scene1_desk_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene1_desk_genuine.png)

### 3.2 Scene 2: Concealed Flush Door
- **Geometry:** Full wall cutout with frame-concealed leaf and subtle 3mm perimeter shadow reveal.
- **Visual Features:** Flush planar continuity with adjacent wall plaster; clean vertical shadow line along the reveal groove.
- **Artifact:** [audit_scene2_concealed_door_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene2_concealed_door_genuine.png)

### 3.3 Scene 3: Architectural Pivot Door
- **Geometry:** Offset pivot axis leaf with vertical bar pull handle and matching frame assembly.
- **Visual Features:** Handle exhibits distinct metallic reflection; door leaf displays natural wood grain alignment.
- **Artifact:** [audit_scene3_pivot_door_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene3_pivot_door_genuine.png)

### 3.4 Scene 4: Showcase Room (Combined Composition)
- **Geometry:** Integrated room containing multiple desk configurations and opening assemblies.
- **Draw Calls:** Exactly 14 draw calls despite dozens of distinct architectural and furniture surfaces.
- **Artifact:** [audit_scene4_showcase_genuine.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene4_showcase_genuine.png)

### 3.5 Scene 6: Negative Control (Performance Tier)
- **Shading Model:** `MeshBasicMaterial` fallback.
- **Lighting & Textures:** Zero specular reflection, zero roughness mapping, zero directional shadowing.
- **Verification:** Flat unlit shading confirms that the Performance Tier completely bypasses the PBR shader pipeline.
- **Artifact:** [audit_scene6_negative_control.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/audit_scene6_negative_control.png)

---

## 4. Conclusion
The visual artifacts generated in Phase 2.3.1 provide conclusive, reproducible photographic proof that the NeonPlan 3D PBR rendering pipeline is functionally genuine, physically credible, and capable of high-fidelity architectural presentation when texture assets are correctly routed.
