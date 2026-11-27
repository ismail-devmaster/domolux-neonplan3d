# DOMOLUX PHASE 2.3 — REPRODUCIBILITY & VERIFICATION PROCEDURE

**Platform:** NeonPlan 3D — DOMOLUX Architectural Asset Ecosystem  
**Target Phase:** 2.3 — Batched PBR Material Rendering System  
**Harness Requirement:** Linux x86_64, Node.js $\ge 20$, Google Chrome $\ge 130$, X11 / Wayland with hardware acceleration  
**Status:** REPRODUCIBLE IN 4 COMMANDS

---

### 1. Step-by-Step Reproduction Instructions

#### Step 1: Check Out Development Branch
```bash
git checkout feature/domolux-phase-2-3-batched-pbr-rendering
```

#### Step 2: Run Full Regression & Contract Test Suites
```bash
(cd frontend && npx tsc --noEmit && npm test)
node --test tests/*.test.ts
```
*Expected Result:* 748/748 frontend tests pass, 20/20 root tests pass, 0 TypeScript errors.

#### Step 3: Compile Distribution Frontend Bundle & Check Budget
```bash
(cd frontend && node build.mjs)
stat -c "%s bytes" custom_components/neonplan3d/frontend/neonplan3d-3d.js
```
*Expected Result:* File size is **985,690 bytes**, strictly below the 988,160 byte budget ceiling.

#### Step 4: Run Hardware-Accelerated Viewer Acceptance on Real GPU
```bash
node tools/verify_phase_2_3_viewer.mjs
```
*Expected Result:* Google Chrome launches on `DISPLAY=:0`, renders all 5 qualification scenes, measures ~59.4 FPS across 100 frames with 14 draw calls, generates 5 high-resolution PNGs in `artifacts/phase-2.3/`, and logs 0 JavaScript errors.
