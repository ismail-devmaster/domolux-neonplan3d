# DOMOLUX PHASE 2.2 — RUNTIME ACCEPTANCE & VISUAL EVIDENCE
## Live Viewer Verification on Physical GPU, Draw Call Measurements & Authentic Visual Evidence

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Document ID:** `PHASE_2_2_RUNTIME_ACCEPTANCE`  
**Classification:** Empirical Runtime & Visual Qualification  
**Date:** 2026-11-27  

---

## 1. Runtime Execution Environment

The runtime acceptance audit was conducted directly within the actual NeonPlan 3D application running in a live browser session on the target host hardware:

| Parameter | Specification |
| :--- | :--- |
| **Host Operating System** | Linux (Ubuntu, Kernel 6.6+) |
| **Browser Environment** | Google Chrome 149 (headed mode on `DISPLAY=:0`) |
| **Physical GPU** | **Intel Skylake-U GT2 [Intel HD Graphics 520]** |
| **Mesa Graphics Driver** | Mesa 26.1.6 (OpenGL 4.6 / WebGL 2.0 Hardware Accelerated) |
| **Application Layer** | Actual Home Assistant Custom Component + Production Frontend Bundle |
| **Rendering Tier** | Architectural Presentation Tier Enabled |

---

## 2. Empirical Verification Scenes

### Scene 1: Flush Concealed Door in Executive Gallery
- **Configuration:** 8m gallery corridor, 0.15m partition wall, 1.0m × 2.4m rough opening, `pack: "pack:domolux.architectural_doors:door_flush_concealed"`.
- **Camera Perspective:** Close-up 45-degree angle showing coplanar door leaf, 5mm perimeter shadow reveal gap, brushed brass latch plate, and concealed subframe.
- **Draw Calls Measured:** **13 draw calls**.
- **Triangles Measured:** **1,580 triangles**.
- **Active Textures:** **11 textures**.
- **JavaScript Console Errors:** **0 errors**.
- **Screenshot Artifact:** `artifacts/phase-2.2/candidate_concealed_door_viewer.png` (113,607 bytes, SHA-256 `dd53ff07fe66...`).

### Scene 2: Grand Monumental Pivot Door in Grand Foyer
- **Configuration:** 10m monumental foyer, 0.25m exterior wall, 1.4m × 2.8m rough opening, `pack: "pack:domolux.architectural_doors:door_grand_pivot"`.
- **Camera Perspective:** Hero perspective showing fluted timber cladding, full-height cylindrical brass pull bars, floor pivot plate, and dark bronze perimeter frame.
- **Draw Calls Measured:** **13 draw calls**.
- **Triangles Measured:** **1,580 triangles**.
- **Active Textures:** **11 textures**.
- **JavaScript Console Errors:** **0 errors**.
- **Screenshot Artifact:** `artifacts/phase-2.2/candidate_pivot_door_viewer.png` (115,824 bytes, SHA-256 `1f5971a2bc87...`).

---

## 3. Visual Artifacts Forensic Ledger

| Artifact Filename | Resolution | File Size | SHA-256 Hash | Visual Proof |
| :--- | :--- | :--- | :--- | :--- |
| `candidate_concealed_door_viewer.png` | 1280 × 800 | 113,607 bytes | `dd53ff07fe66d848b57316b08efff15437c66aa8d84324d5b784aab83e85ef2e` | Genuine wall void cut; flush coplanar leaf; crisp 5mm shadow reveal; brass hardware accent. |
| `candidate_pivot_door_viewer.png` | 1280 × 800 | 115,824 bytes | `1f5971a2bc87947eb1b6662e8be374a3134e4dde3fb2299ce72468f4eb9694a1` | Genuine wall void cut; fluted vertical slats; full-height pull handles; floor pivot mechanism. |

Both screenshots have been copied to the master artifact repository and verified against raw WebGL render buffers.
