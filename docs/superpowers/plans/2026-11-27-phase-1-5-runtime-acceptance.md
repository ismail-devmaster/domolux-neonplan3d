# Phase 1.5 Real-World Runtime Acceptance & Visual Validation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this audit plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Independently verify that the Architectural Presentation Tier is genuinely operational in the real NeonPlan 3D application, survives data persistence, renders authentic PBR materials in a real browser, preserves Performance Tier, and operates within verified resource limits.

**Architecture:** Independent forensic audit examining source code, compiled bundles, texture files, data serialization, real browser WebGL runtime execution, and automated test suites without modifying product functionality.

**Tech Stack:** Three.js v0.186, TypeScript, Node.js 22, esbuild, Firefox ESR 140 / Chromium, WebGL 2.0 / WebGL 1.0, Voluptuous (Python).

**Spec:** User Directive: `NEONPLAN 3D — PHASE 1.5: REAL-WORLD RUNTIME ACCEPTANCE & VISUAL VALIDATION`

## Global Constraints
- **Product Immutability:** Strictly read-only with respect to product features; do not modify product renderer, schemas, or materials.
- **Baseline Protection:** `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly immutable; zero live MCP writes.
- **Evidence Integrity:** No synthetic Cairo/Python/SVG mockups as application screenshots; real browser captures only.
- **Metric Honesty:** Separate CPU scene prep from browser frame pacing; do not extrapolate theoretical FPS from CPU times.
- **Tablet Qualification:** If physical ARM hardware is unavailable, explicitly state `TABLET QUALIFICATION: NOT VERIFIED — PHYSICAL HARDWARE UNAVAILABLE`.

---

## Tasks

### Task 1: Forensic Repository & Build Audit
- [ ] Inspect Git root, HEAD commit, branch, working tree status, Node.js, and Three.js versions.
- [ ] Inspect production bundle `custom_components/neonplan3d/frontend/neonplan3d-3d.js` (timestamp, entry point, size, presentation code).
- [ ] Recheck build budget enforcement in `frontend/build.mjs`.

### Task 2: PBR Texture Asset & Material Authenticity Audit
- [ ] Inspect all 6 texture maps in `frontend/src/textures/` and `custom_components/neonplan3d/frontend/textures/`.
- [ ] Measure dimensions, color channels, file size, color space configuration (`SRGBColorSpace` vs linear).
- [ ] Determine texture provenance (procedural generation vs scanned photography) and evaluate architectural realism.

### Task 3: Tier Configuration & Source-of-Truth Analysis
- [ ] Analyze relationship and precedence between `ViewerOptions.presentationTier` and `BuildingSettings.presentation_tier`.
- [ ] Evaluate portability across devices (desktop vs wall tablet) and project data vs runtime preference separation.
- [ ] Construct the effective-setting precedence matrix.

### Task 4: Save/Reload Persistence & Backward Compatibility Audit
- [ ] Audit Python schema validation (`schema.py`) and TypeScript model (`model.ts`).
- [ ] Test save/reload lifecycle with `marble_calacatta` and `walnut_american` on an isolated test fixture.
- [ ] Test old-project compatibility (missing `presentation_tier`, legacy finishes).

### Task 5: Real Browser Runtime Visual Verification
- [ ] Configure headless browser environment capable of executing WebGL and loading the real integration bundle.
- [ ] Display representative architectural scene in Performance Tier and capture raw browser screenshot.
- [ ] Switch to Presentation Tier, verify PBR material activation, and capture raw browser screenshot.
- [ ] Capture macro close-ups of Calacatta marble and American dark walnut in the real browser.
- [ ] Record SHA-256 checksums and provenance metadata for all screenshots.

### Task 6: Real Browser Performance & Batching Audit
- [ ] Benchmark representative architectural scene at 1320x785 and 1920x1080 in both tiers.
- [ ] Measure frame intervals via browser instrumentation (median, 95th %, 99th %, average FPS, 1% low).
- [ ] Verify WebGL draw calls, geometry grouping (`BufferGeometry.addGroup`), and texture memory.

### Task 7: Automated Regression Suite & Safety Verification
- [ ] Run complete 747-test suite (`cd frontend && npm test`) and record full output and exit code.
- [ ] Run TypeScript typecheck (`npm run typecheck`) and bundle build (`npm run build`).
- [ ] Verify protected projects remain 100% untouched.

### Task 8: Acceptance Deliverables & Evidence Manifest
- [ ] Generate Deliverable A: `docs/PHASE_1_5_INDEPENDENT_RUNTIME_ACCEPTANCE.md`.
- [ ] Generate Deliverable B: `docs/PHASE_1_5_REAL_VIEWER_VISUAL_EVIDENCE.md`.
- [ ] Generate Deliverable C: `docs/PHASE_1_5_BROWSER_PERFORMANCE_AUDIT.md`.
- [ ] Generate Deliverable D: `docs/PHASE_1_5_DATA_PERSISTENCE_AUDIT.md`.
- [ ] Generate Deliverable E: `docs/PHASE_1_5_TEST_AND_SAFETY_AUDIT.md`.
- [ ] Generate Deliverable F: `artifacts/phase-1.5-acceptance/evidence-manifest.json`.
- [ ] Formulate final acceptance decision and comprehensive Arabic response with English identifiers.
