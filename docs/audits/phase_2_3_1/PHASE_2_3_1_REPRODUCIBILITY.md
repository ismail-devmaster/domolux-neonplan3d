# DOMOLUX PHASE 2.3.1 — DELIVERABLE K
# REPRODUCIBILITY GUIDE & AUDIT REPLICATION PROTOCOL

**Protocol Classification:** Forensic Engineering Reproduction Guide  
**Hardware Reference:** Intel Skylake-U GT2 (Intel HD Graphics 520)  
**Execution Environment:** Linux / Node.js 20+ / Chrome 149+  

---

## 1. Overview

This protocol enables any independent engineer or release manager to reproduce 100% of the findings, benchmarks, visual captures, and test results documented in the Phase 2.3.1 Independent Audit.

---

## 2. Environment Prerequisites

### 2.1 Hardware Requirements
- **Target GPU:** Intel Skylake-U GT2 (Intel HD Graphics 520, PCI ID `8086:1916`) or equivalent OpenGL 4.5 / WebGL 2.0 compatible integrated GPU.
- **CPU:** Dual-core x86_64 CPU (e.g. Intel Core i3-6100U @ 2.30GHz).
- **RAM:** Minimum 8 GB system RAM (shared memory architecture).

### 2.2 Software & Drivers
- **Operating System:** Linux (Ubuntu 22.04 / 24.04 or Debian-based).
- **Graphics Stack:** Mesa 26.1.6-1 or Mesa 24.0+ with `iris` / `crocus` driver.
- **Display Server:** X11 or Xwayland with active display export: `export DISPLAY=:0`.
- **Runtime:** Node.js v20.x or v22.x, npm v10.x.
- **Browser:** Google Chrome v131+ or Chromium v130+ with hardware acceleration enabled.

---

## 3. Step-by-Step Reproduction Commands

### 3.1 Step 1: Verify Git Commit & Status
Ensure the working tree is located on the Phase 2.3 implementation commit:
```bash
git rev-parse HEAD
# Expected output: 8cd9570a054e6f4a832fa40a353612100b2b6fe8

git status --porcelain
# Expected: Clean (no uncommitted product code modifications)
```

### 3.2 Step 2: Execute Test Suites
Run both unit and integration test suites:
```bash
# Run 748 frontend tests
(cd frontend && npm test -- --run)

# Run 20 root/backend tests
node --test tests/*.test.ts
```
**Expected Result:** 748 passed in frontend, 20 passed in root. Total: 768 passing tests, 0 failures.

### 3.3 Step 3: Verify Bundle Size & Headroom
Inspect the compiled production chunk:
```bash
stat -c "%s bytes" custom_components/neonplan3d/frontend/neonplan3d-3d.js
# Expected output: 985690 bytes

python3 -c "
size = 985690
ceiling = 988160
headroom = ceiling - size
print(f'Size: {size} B | Ceiling: {ceiling} B | Headroom: {headroom} B ({headroom/ceiling*100:.2f}%)')
"
# Expected output: Size: 985690 B | Ceiling: 988160 B | Headroom: 2470 B (0.25%)
```

### 3.4 Step 4: Run Forensic Investigation & GPU Benchmark
Execute the automated headless Chrome GPU investigation harness:
```bash
export DISPLAY=:0
node tools/audit_phase_2_3_1_investigation.mjs
```

This harness will:
1. Launch Google Chrome connected to the physical GPU.
2. Spin up an internal HTTP server with proper static texture routing (`/textures/*` $\rightarrow$ `custom_components/neonplan3d/frontend/textures/`).
3. Load the 3D viewer across Scene 1 (Desk), Scene 2 (Concealed Door), Scene 3 (Pivot Door), Scene 4 (Showcase Room), and Scene 6 (Negative Control).
4. Capture high-resolution PNG screenshots into `artifacts/phase-2.3.1/`.
5. Execute an extended 1,500-frame benchmark (3 runs $\times$ 500 frames) and compute Mean, Median, P95, P99, and frame-budget distributions.
6. Run 20 tier transitions to verify zero memory leaks.
7. Save machine-readable results to `artifacts/phase-2.3.1/audit_investigation_results.json`.

---

## 4. Verification of Output Artifacts

Verify generated visual artifacts and their SHA-256 digests:
```bash
sha256sum artifacts/phase-2.3.1/*.png
```
Expected digests:
- `audit_scene1_desk_genuine.png`: `cf2cdd965d648afca773d92d8bdf4dc0485dd0586e797cb5d343d4963dc18167`
- `audit_scene2_concealed_door_genuine.png`: `c00e81e98a73aba64f229aff565898ee892478ab8a1c45a07a6314a8444b4ffc`
- `audit_scene3_pivot_door_genuine.png`: `8bb3a7ddc92838ce1b728746e9e2abc854d3e7d7cb664a0566f0ae9aebf3cb85`
- `audit_scene4_showcase_genuine.png`: `b49f32f1a93231e3c4df2dd3303946880f94737c770ff42f4f7de86b9bd682c7`
- `audit_scene6_negative_control.png`: `2c209c462b4d0d4a99940f880c43825800d4938f7944fd5a87e9354d1cb0898a`
