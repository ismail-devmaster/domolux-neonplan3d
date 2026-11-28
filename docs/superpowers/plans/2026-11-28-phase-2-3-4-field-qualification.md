# Phase 2.3.4 — Field Hardware, Long-Run Performance & Production Deployment Qualification Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Execute Phase 2.3.4 independent engineering qualification: 30-minute sustained Tier 5 graphics benchmark on physical Intel HD 520 GPU, draw-call batching analysis and O(1) correction, physical tablet gate verification, texture memory audit, deployment chunk reconciliation, extended WebSocket stress testing, and forensic audit of all previous claims.

**Architecture:** Independent verification harness using Puppeteer/CDP over X11 (`DISPLAY=:0`) against real NeonPlan 3D Viewer runtime, headless & headed profiling, Three.js telemetry extraction, Node.js regression testing, and cryptographic verification.

**Tech Stack:** TypeScript, Three.js, WebGL 2.0, Node.js test runner, Mesa DRI Intel HD Graphics 520, Chrome DevTools Protocol, Home Assistant custom components.

**Spec:** Phase 2.3.4 Engineering Mandate (`USER_REQUEST`)

## Global Constraints

- Protected projects immutable: `main / Revision 2620` and `p26e3877b1c / Revision 6` (0 mutations, 0 writes).
- Home Assistant access: Strictly READ-ONLY (0 writes, 0 service restarts, 0 package imports).
- Physical tablet gate: Must be classified strictly as `NOT_VERIFIABLE` if `adb devices -l` has 0 connected devices (no fabricated hardware certification).
- Hardware acceleration: Benchmarks must run on physical Mesa Intel HD 520 GPU via `DISPLAY=:0`, rejecting headless SwiftShader fallback.
- Test suites: Complete 770-test suite (750 frontend + 20 root) must pass 100%.

## Review Focus

1. Draw-call complexity mischaracterization (empirical $O(N)$ vs previously claimed $O(1)$).
2. Frame time vs FPS arithmetic discrepancy (mean frame time 17.31 ms vs 16.6 ms P50).
3. 30-minute continuous sustained benchmark vs previous 8-second (500 frame) test.
4. Texture memory categories (source-channel math vs browser decoded RGBA vs estimated WebGL VRAM).
5. Deployment chunk inventory reconciliation (11 JS chunks totaling 3.37 MiB vs previous single-bundle limit).

---

### Task 1: Independent Baseline Audit & Hardware Discovery
- [ ] Inspect hardware identity via Linux sysfs, PCI, and WebGL unmasked renderer string.
- [ ] Inspect git tree, branch status, and commit ancestry (`f566d88b` -> `8cebdc60`).
- [ ] Check ADB status for physical tablet availability.
- [ ] Build Baseline Audit Matrix comparing Phase 2.3.3 claims vs actual reality.

### Task 2: Draw-Call Scalability & Batching Architecture Audit
- [ ] Trace `furnMesh`, `framesMesh`, `addGroup`, `BufferGeometry` in `build.ts`, `openings.ts`, `furniture.ts`.
- [ ] Measure exact group counts and draw calls across Tiers 0 to 5.
- [ ] Document linear $O(N)$ scaling mechanism and refute $O(1)$ claim.
- [ ] Determine if optimization is required or if current performance meets desktop budget.

### Task 3: 30-Minute Sustained Graphics Benchmark (Work Package B)
- [ ] Implement 30-minute continuous orbital benchmark in `tools/qualify_phase_2_3_4_long_run.mjs`.
- [ ] Verify headed Chrome on `DISPLAY=:0` engages physical Mesa Intel HD 520 GPU.
- [ ] Execute uninterrupted 30-minute Tier 5 session (approx. 100,000 frames) with 5-second sampling windows.
- [ ] Collect true sampled frame-time statistics: Average FPS, Mean, P50, P90, P95, P99, Max, StdDev.
- [ ] Analyze thermal and time-dependent degradation (first 5 min vs final 5 min).

### Task 4: Physical Tablet Gate & Low-Memory Profiling (Work Package C)
- [ ] Verify ADB devices output (`adb devices -l`).
- [ ] Formally classify physical tablet gate as `NOT_VERIFIABLE`.
- [ ] Analyze performance tier vs presentation tier on low-power devices.

### Task 5: Texture, Memory & Deployment Payload Audit (Work Packages E & F)
- [ ] Reconcile 12 texture maps: disk bytes, decoded CPU bytes, estimated GPU VRAM (base vs mipmapped).
- [ ] Test HTTP endpoints for textures (`/neonplan3d/textures/`).
- [ ] Reconcile 11 JavaScript chunks in `custom_components/neonplan3d/frontend/` (3.37 MiB) and site import (134 KB).
- [ ] Clarify distinction with historical 938 KB `neonplan3d-3d.js` monolithic bundle.

### Task 6: Extended WebSocket & Regression Test Suite (Work Packages G & H)
- [ ] Test sequential, duplicate, out-of-order, and invalid signature WebSocket package updates.
- [ ] Run full regression suite: `frontend/npm test` (750 tests) + `node --test tests/*.test.ts` (20 tests).
- [ ] Run TypeScript typecheck: `npx tsc --noEmit` (0 errors).

### Task 7: Author Phase 2.3.4 Engineering Deliverables & Commit
- [ ] Write Deliverables A through K + L in `docs/audits/phase_2_3_4/`.
- [ ] Archive visual evidence and results in `artifacts/phase-2.3.4/`.
- [ ] Commit deliverables to `feature/domolux-phase-2-3-4-field-qualification`.
- [ ] Generate final execution report adhering to specification.
