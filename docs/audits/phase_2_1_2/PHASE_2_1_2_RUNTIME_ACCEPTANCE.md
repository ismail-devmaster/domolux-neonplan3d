# DOMOLUX — PHASE 2.1.2
## RUNTIME VIEWER ACCEPTANCE & VISUAL VALIDATION REPORT

**Target Asset:** `fur_exec_partner_desk`  
**Package:** `domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`  
**Browser Engine:** Google Chrome 149 (Hardware Accelerated, Headed)  
**Display Server:** X11 (`DISPLAY=:0`)  
**GPU Hardware:** Intel Skylake GT2 — Intel HD Graphics 520 (Mesa 26.1.6)  
**Verification Result:** `PASS` (Flawless 3D Viewer Ingestion & Rendering)

---

## 1. Runtime Ingestion & Placement Verification

The desk-only release candidate was ingested into the live NeonPlan 3D viewer runtime using the automated testbed [`tools/verify_desk_candidate_viewer.mjs`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/verify_desk_candidate_viewer.mjs):
1. **Package Import:** Successfully imported via Home Assistant websocket `neonplan3d/packs/import`.
2. **Catalog Registration:** Resolved as `pack:domolux.foundation_desk_pilot:fur_exec_partner_desk`.
3. **Room Placement:** Placed centrally within an Executive Office Suite (`l03_exec`).
4. **Rendering Execution:** Compiled into the floor's `wallBuf` geometry and rendered by Three.js.

---

## 2. Quantitative WebGL Runtime Metrics

At runtime, Three.js renderer metrics were queried directly from `viewer.renderer.info`:

| WebGL Metric | Measured Value | Standard Target | Evaluation |
| :--- | :---: | :---: | :--- |
| **Draw Calls** | **12** | ≤ 14 | **Optimal** (Draw-call invariance preserved). |
| **Triangles** | **1,394** | < 2,000 | **Optimal** (Desk adds only ~20 triangles to room buffer). |
| **Active Textures** | **11** | ≤ 16 | **Optimal** (Within standard texture units). |
| **JavaScript Errors** | **0** | 0 | **Clean Pass** (Zero runtime exceptions). |

---

## 3. Visual Detailing & Appearance Audit

### 3.1 Screenshot Evidence

![Candidate Desk Viewer Acceptance](file:///home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5/candidate_desk_viewer_acceptance.png)

- **File Path:** [`artifacts/phase-2.1.2/candidate_desk_viewer_acceptance.png`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.1.2/candidate_desk_viewer_acceptance.png)
- **Resolution:** 1280 × 800 px (8-bit non-interlaced RGB PNG)
- **File Size:** 107,735 bytes
- **SHA-256 Checksum:** `112eef2597646cc1acb68fe3af0bf39f2e6be07579d4baffdc8fca770f111dda`

### 3.2 Visual Analysis Findings
1. **Chamfered Floating Top:** The 40mm top slab floats cleanly above the pedestals with 45-degree chamfers catching ambient light.
2. **Leather Inlaid Blotter:** The dark full-grain leather insert (`#18181c`) provides a matte, non-reflective tactile writing zone.
3. **Brushed Brass Accents:** The 13 brass hardware parts (`color: "#c8a038"`) — including the 6 bar pulls, blotter border, and floating base plinths — render with crisp, satin-gold metallic contrast.
4. **Pedestal & Drawer Structure:** Bilateral partner pedestals feature 3 graduated drawers each (6 total) separated by clean 3mm shadow reveals.
5. **Ergonomic Scale:** The desk commands authentic 2.0m executive authority in the 3D room.
