# DOMOLUX Phase 2.1.2 — Foundation Pack Compatibility Remediation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve the `"finish": "metal"` schema compatibility defect identified in Phase 2.1.1, align the backend/frontend finish contract truthfully, and produce a verified, correctly signed, backend-compatible Desk-Only Foundation Release Candidate (`domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`).

**Architecture:** Use Path A (semantic cleanup of optional finish fields) on `fur_exec_partner_desk.json` so hardware parts rely on explicit hex color `#c8a038` without invalid `"finish": "metal"`. Assemble a desk-only `.fp3dpack` excluding unintegrated door prototypes, sign canonically with Ed25519 publisher key `d08c59237e4f`, and verify via automated backend schema validation, headed Chrome runtime rendering, and regression suites.

**Tech Stack:** Node.js 22 (node:test, node:crypto), TypeScript, Python 3 (ast, packs.py schema), Puppeteer / Google Chrome 149, Three.js.

**Spec:** Phase 2.1.2 User Directive / Phase 2.1.1 Audit Findings (`FINDING-2.1.1-01` to `FINDING-2.1.1-04`).

## Global Constraints
- Protected projects `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly immutable; zero Home Assistant MCP writes.
- Core engine files (`viewer3d.ts`, `build.ts`, `texture-loader.ts`, `model.ts`, `schema.py`) remain frozen.
- The original Phase 2.1 package `domolux/dist/domolux_foundation_pilot.fp3dpack` remains byte-for-byte preserved.
- The only authorized asset in this candidate is `fur_exec_partner_desk` (Desk-only release candidate).
- Door prototypes remain outside this candidate as historical evidence.
- No false semantic mapping (never map brass to wood, fabric, front, or body).
- All Phase 2.1.2 deliverables written to `docs/audits/phase_2_1_2/`.

---

### Task 1: Reconstruct Backend/Frontend Contract & Reproduce Defect
- [ ] Inspect `custom_components/neonplan3d/packs.py` (L70) and `frontend/src/finishes.ts` (L16-17).
- [ ] Build contract comparison matrix across source, backend, frontend, and renderer.
- [ ] Reproduce validation failure against original `domolux/source/pilot/fur_exec_partner_desk.json`.

### Task 2: Write TDD Regression Tests (RED Phase)
- [ ] Create `tests/phase_2_1_2_contract_parity.test.ts`.
- [ ] Add test rejecting `"finish": "metal"` on asset parts.
- [ ] Add test asserting backend/frontend finish-role enum parity (`wood`, `fabric`, `front`, `body`).
- [ ] Add test asserting desk-only candidate package format and single-item constraint.
- [ ] Run tests and verify they fail (RED phase).

### Task 3: Remediate Executive Desk Source Definition (GREEN Phase)
- [ ] Update `domolux/source/pilot/fur_exec_partner_desk.json`:
  - Retain all 28 parts, dimensions (2.0×0.9×0.76m), chamfers, and lofts.
  - Remove `"finish": "metal"` from the 13 brass hardware/plinth parts (retaining `color: "#c8a038"`).
  - Retain `"finish": "wood"` on desk slabs and pedestals.
  - Retain `"finish": "front"` on drawer faces.
  - Retain `"finish": "body"` on inlaid leather blotter.
- [ ] Run regression tests to verify they pass (GREEN phase).

### Task 4: Generate Desk-Only Release Candidate Package
- [ ] Author `tools/assemble_desk_candidate_pack.mjs`:
  - Target: `domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`.
  - Filter: Exactly 1 item (`fur_exec_partner_desk`).
  - Canonical JCS serialization (RFC 8785).
- [ ] Run packaging script and confirm package creation.
- [ ] Verify original package `domolux/dist/domolux_foundation_pilot.fp3dpack` is untouched.

### Task 5: Backend & Real Viewer Acceptance Verification
- [ ] Author backend validator test simulating `verify_pack()` checks on the candidate.
- [ ] Author `tools/verify_desk_candidate_viewer.mjs` launching headed Chrome on `DISPLAY=:0`.
- [ ] Capture authentic screenshot of the candidate desk rendering in NeonPlan 3D.
- [ ] Save screenshot to `artifacts/phase-2.1.2/candidate_desk_viewer_acceptance.png`.

### Task 6: Official Digital Signing via Ed25519 Key & Security Audit
- [ ] Load official Domolux private key from `/home/ismabeast/.neonplan3d/keys/domolux-signing-key.pem`.
- [ ] Sign canonical payload with key ID `d08c59237e4f`.
- [ ] Verify signature mathematically against registered public key `DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`.
- [ ] Verify tamper resistance (mutating 1 byte invalidates signature).
- [ ] Run `python3 tools/domolux_guard.py` to confirm zero private key leakage.

### Task 7: Build Budget, Regression & Safety Verification
- [ ] Run full test suite (`cd frontend && npm test`).
- [ ] Verify bundle sizes (`neonplan3d-3d.js` and `neonplan3d.js`).
- [ ] Check git status confirming zero modifications to frozen engine files.

### Task 8: Complete Phase 2.1.2 Documentation Suite
- [ ] Author Deliverable C: `docs/audits/phase_2_1_2/PHASE_2_1_2_IMPLEMENTATION_REPORT.md`
- [ ] Author Deliverable D: `docs/audits/phase_2_1_2/PHASE_2_1_2_CONTRACT_COMPATIBILITY.md`
- [ ] Author Deliverable E: `docs/audits/phase_2_1_2/PHASE_2_1_2_BACKEND_ACCEPTANCE.md`
- [ ] Author Deliverable F: `docs/audits/phase_2_1_2/PHASE_2_1_2_RUNTIME_ACCEPTANCE.md`
- [ ] Author Deliverable G: `docs/audits/phase_2_1_2/PHASE_2_1_2_PACK_SECURITY.md`
- [ ] Author Deliverable H: `docs/audits/phase_2_1_2/PHASE_2_1_2_PERFORMANCE_AND_BUILD.md`
- [ ] Author Deliverable I: `docs/audits/phase_2_1_2/PHASE_2_1_2_REPRODUCIBILITY.md`
- [ ] Author Deliverable J: `docs/audits/phase_2_1_2/phase_2_1_2_results.json`
- [ ] Author Deliverable K: `docs/audits/phase_2_1_2/PHASE_2_1_2_EVIDENCE_INDEX.md`
- [ ] Deliver final Arabic response with commit hash, file links, and `<!-- GOAL_COMPLETE -->`.
