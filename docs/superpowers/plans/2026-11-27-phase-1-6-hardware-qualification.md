# NeonPlan 3D — Phase 1.6 Hardware-Accelerated Performance Qualification Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Independently establish whether a physical GPU is accessible, verify whether the browser uses it, benchmark hardware-accelerated rendering against strict performance criteria, reconcile texture memory, audit resource stability, and deliver the complete Phase 1.6 qualification suite.

**Product Code Status:** FROZEN — READ-ONLY. Zero product code modifications. Protected baselines `main / 2620` and `p26e3877b1c / 6` remain immutable.

---

### Task 1: Physical GPU Discovery & Operating Environment Inventory (Phase A)
- [ ] Inspect OS, kernel, CPU, RAM, display server, and GPU devices (`uname -a`, `lscpu`, `free -h`, `lspci -nnk`, `/dev/dri/*`).
- [ ] Probe GPU diagnostic utilities (`glxinfo -B`, `vulkaninfo --summary`, `nvidia-smi`, `clinfo`).
- [ ] Determine GPU class: Physical discrete (NVIDIA/AMD/Intel), Physical integrated (Intel HD/UHD/Iris, AMD Radeon Vega), or Virtual/Software (SwiftShader, LLVMpipe, Lavapipe).
- [ ] Evaluate Hardware Qualification Gate (Section 3.4): If physical GPU is unavailable, enforce gate (`BLOCKED — NO ACCESS TO PHYSICAL GPU`) and document exact hardware boundary.
- [ ] Save environment inventory to `artifacts/phase-1.6-hardware-qualification/environment/`.

### Task 2: Chrome Browser GPU Diagnostics & Backend Verification (Phase B)
- [ ] Launch Google Chrome with GPU acceleration enabled (probe with and without headless, check `--use-gl=angle`, `--enable-features=Vulkan`, `--ignore-gpu-blocklist`).
- [ ] Extract `chrome://gpu` diagnostics or DevTools GPU Feature Status (WebGL, WebGL2, Canvas, Rasterization, Compositing).
- [ ] Verify exact unmasked renderer and vendor strings (`WEBGL_debug_renderer_info`).
- [ ] Explicitly verify whether software rendering is active or rejected.
- [ ] Save diagnostic report to `artifacts/phase-1.6-hardware-qualification/environment/browser-gpu-diagnostics.txt`.

### Task 3: Actual Application Execution Path & Scene Geometry Audit (Phase C & D)
- [ ] Verify production bundle `neonplan3d-3d.js` (size, SHA-256 hash, build timestamp).
- [ ] Verify representative DOMOLUX architectural scene geometry (room counts, wall vertices, triangle counts, materials).
- [ ] Audit loaded textures in Performance Tier vs Presentation Tier. Identify every loaded asset and role.
- [ ] Test runtime tier switching (10 consecutive toggles between Performance Tier and Presentation Tier).

### Task 4: Hardware Benchmark Execution or Diagnostic Boundary Analysis (Phase E, F, G, H)
- [ ] Execute controlled frame-pacing measurements across viewports (`1320x785` and `1920x1080`).
- [ ] Measure `requestAnimationFrame` frame intervals (median, P95, P99, avg FPS, 1% low FPS, long frames).
- [ ] Query `EXT_disjoint_timer_query_webgl2` for GPU elapsed timing vs CPU main-thread execution time.
- [ ] Compare Performance Tier vs Presentation Tier vs original baseline.
- [ ] Save raw frame samples and benchmark tables to `artifacts/phase-1.6-hardware-qualification/benchmarks/`.

### Task 5: Geometry Batching & Texture Memory Reconciliation (Phase I & J)
- [ ] Audit draw calls, triangle counts, geometry buffers, and multi-material groups via `renderer.info`.
- [ ] Reconcile the 11 MB vs 24 MB texture memory discrepancy with rigorous mathematical breakdown (compressed PNG disk size vs decoded CPU RGBA vs GPU texture allocation with mipmaps).
- [ ] Document exact texture isolation in Performance Tier.

### Task 6: Resource Lifecycle & 10-Cycle Stability Audit (Phase K & L)
- [ ] Execute 10 consecutive project open / tier switch / project switch / close cycles.
- [ ] Track texture counts, geometry counts, memory allocations, and WebGL context health over all 10 cycles.
- [ ] Capture genuine application screenshots on the active rendering backend with SHA-256 hashes.
- [ ] Audit tablet qualification (`TABLET QUALIFICATION: NOT VERIFIED — PHYSICAL HARDWARE UNAVAILABLE`).

### Task 7: Full Test Suite, Product Code Freeze & Safety Audit (Phase N)
- [ ] Run `npm test` in `frontend/` (verify all 747 tests pass).
- [ ] Run `npm run typecheck` and `npm run build`.
- [ ] Verify Git working tree cleanliness and baseline immutability (`main / 2620` and `p26e3877b1c / 6`).

### Task 8: Deliverables Authoring & Master Qualification Matrix (Phase 17, 18, 19, 20)
- [ ] Author Deliverable A: `docs/PHASE_1_6_HARDWARE_QUALIFICATION.md`
- [ ] Author Deliverable B: `docs/PHASE_1_6_REAL_GPU_PERFORMANCE_BENCHMARK.md`
- [ ] Author Deliverable C: `docs/PHASE_1_6_GPU_MEMORY_AND_RESOURCE_AUDIT.md`
- [ ] Author Deliverable D: `docs/PHASE_1_6_HARDWARE_VISUAL_VERIFICATION.md`
- [ ] Author Deliverable E: `docs/PHASE_1_6_TEST_AND_SAFETY_AUDIT.md`
- [ ] Author Deliverable F: `artifacts/phase-1.6-hardware-qualification/evidence-manifest.json`
- [ ] Synthesize Final Qualification Matrix (28 items) and issue formal verdicts (A through F).
- [ ] Deliver structured final Arabic response with technical identifiers in English.
