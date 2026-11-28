# DOMOLUX Phase 2.3.4.3 Implementation Plan — Final Release Authorization, Executive Waiver & Remaining Deployment Gate Closure

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Execute DOMOLUX Phase 2.3.4.3 to finalize the release authorization package, author the executive performance waiver dossier for the 111.7 ms warm-up frame, establish clear deployment restrictions for unverified gates (Staging VM, HACS, Physical Tablets), create the final release manifest, and present the final decision to the project authority.

**Architecture:** Evidence-based release engineering operating on an isolated development branch (`feature/domolux-phase-2-3-4-3-final-release-authorization`). Enforces stopping rules to avoid open-ended cycles; strictly preserves immutable production projects and read-only Home Assistant constraints; compiles definitive Markdown and JSON release artifacts.

**Tech Stack:** Three.js / WebGL 2.0, Home Assistant custom component architecture, TypeScript / Node.js v22, Linux x86_64, Git.

**Spec:** Phase 2.3.4.3 Executive Mandate (`USER_REQUEST`).

## Global Constraints

- Protected production projects `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly immutable: zero writes, zero mutations.
- Home Assistant production access is strictly READ-ONLY: zero service restarts, zero configuration changes, zero deployments.
- No self-approval of waivers: the executive waiver status remains `PENDING PROJECT AUTHORITY DECISION`.
- Original performance acceptance criteria (Average FPS ≥ 50, P95 ≤ 30.0 ms, Max ≤ 100.0 ms, StdDev ≤ 6.0 ms, Duration ≥ 1800s) remain immutable and visible in all documents.
- Physical tablet qualification gate remains strictly `NOT_VERIFIABLE` with zero connected ADB devices.
- Stopping rules strictly observed: no hypervisor reconfigurations, no benchmark repetitions, no Phase 2.3.4.4.

## Review Focus

- The executive waiver dossier clearly articulates the 11.7 ms deviation (1 frame out of 102,431) during Window 1 warm-up, steady-state compliance (≤ 87.5 ms), risk controls, and narrow scope.
- Defensible distinction between verified desktop hardware (Intel HD 520, Mesa, Linux x86_64, Chrome) and unverified wall tablets / staging VMs.
- Release manifest comprehensively documents commit SHAs, package signatures, test results (774/774 passed, 0 tsc errors), and deployment restrictions.

---

### Task 1: Bounded Infrastructure & Hardware Check
- Verify virtualization tools and ADB status in one quick check.
- Confirm stopping conditions (`HASS-02 = NOT_VERIFIABLE`, `HASS-03 = NOT_VERIFIABLE`, `HW-01 = NOT_VERIFIABLE`).

### Task 2: Executive Performance Waiver Dossier
- Author `docs/audits/phase_2_3_4_3/EXECUTIVE_PERFORMANCE_WAIVER_REQUEST.md`.
- Detail the exact deviation (100.0 ms allowed vs 111.7 ms observed on 1 frame, Window 1, second ~280).
- State steady-state population B passed (≤ 87.5 ms).
- Scope the waiver narrowly to the tested desktop configuration.
- Mark status as `PENDING PROJECT AUTHORITY DECISION`.

### Task 3: Staging and HACS Status Report
- Author `docs/audits/phase_2_3_4_3/FINAL_STAGING_AND_HACS_STATUS.md`.
- Document hypervisor unavailability, in-repo component validation (11 JS assets, 3,532,712 bytes, texture endpoint HTTP 200, 4/4 WS tests), and remote live HACS status.

### Task 4: Physical Tablet Deployment Restrictions
- Author `docs/audits/phase_2_3_4_3/PHYSICAL_TABLET_DEPLOYMENT_RESTRICTIONS.md`.
- Document 0 attached devices, retain `HW-01 = NOT_VERIFIABLE`, define operational restrictions (Performance Tier as conservative default, Presentation Tier uncertified on tablets).

### Task 5: Final Release Manifest
- Author `docs/audits/phase_2_3_4_3/DOMOLUX_FINAL_RELEASE_MANIFEST.md` and `docs/audits/phase_2_3_4_3/domolux_final_release_manifest.json`.
- Document complete commit identities, supported hardware scope, deployment scope, performance disposition, security, and release restrictions.

### Task 6: Final Git Integrity, Decision & Evidence Index
- Author `docs/audits/phase_2_3_4_3/FINAL_GIT_AND_RELEASE_INTEGRITY.md`.
- Author `docs/audits/phase_2_3_4_3/PHASE_2_3_4_3_FINAL_DECISION.md`.
- Author `docs/audits/phase_2_3_4_3/EVIDENCE_INDEX.md`.

### Task 7: Git Commit & Executive Handover
- Verify clean working tree and commit on branch `feature/domolux-phase-2-3-4-3-final-release-authorization`.
- Deliver concise executive handover in accordance with Section 15.
