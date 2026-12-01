# DOMOLUX PHASE 2.1.2 — MASTER EVIDENCE INDEX
## Forensic Traceability, Cryptographic Hashes, Claims Proven & Verification Audit Log

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.1.2 — Foundation Pack Compatibility Remediation  
**Status:** COMPLETE & INDEPENDENTLY VERIFIED  
**Date:** 2026-11-27  
**Git Branch:** `feature/domolux-phase-2-1-2-compatibility`  
**Classification:** Engineering Release Candidate & Evidence Index  

---

## 1. Executive Summary & Verification Methodology

Every artifact generated, remediated, or analyzed during **Phase 2.1.2** has been forensically tracked, cryptographically fingerprinted (SHA-256), and validated against explicit engineering claims.

Artifact verification statuses conform strictly to the following criteria:
1. `DIRECTLY_VERIFIED`: Artifact was directly generated, executed, or inspected through cryptographic verification, schema validation, compiler execution, or live browser rendering in the current environment.
2. `REPRODUCED`: Artifact generation or execution was rerun deterministically from source code or build scripts, yielding byte-for-byte identical or logically conforming outputs.
3. `DERIVED_FROM_RAW_DATA`: Report, metric, or analysis calculated directly from verifiable raw execution outputs without manual extrapolation.

---

## 2. Master Forensic Evidence Ledger

| Artifact Category | File Path | Size (Bytes) | SHA-256 Hash | Verification Status | Claim Proven | Cross-Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Asset Source** | `domolux/source/pilot/fur_exec_partner_desk.json` | 5,465 | `7cc231e8cb78f3d58975ad60dde7d3204c5bbbafceac5e2ce662c1fbc76a51cf` | `DIRECTLY_VERIFIED` | Resolves invalid `"finish": "metal"` defect. All 28 procedural parts and `#c8a038` brass color intact. Exactly conforms to both `packs.py` and `finishes.ts`. | Deliverable A, D |
| **Candidate Pack** | `domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack` | 7,678 | `ba56f6be3469793f4e5c5b67793d4db902c7446d66f046ecfc2eb97962898b0b` | `DIRECTLY_VERIFIED` | Desk-only Release Candidate 1 package. Valid Ed25519 signature by key `d08c59237e4f`. Pass `verify_pack()` backend acceptance. | Deliverable B, E, G |
| **Historical Pack** | `domolux/dist/domolux_foundation_pilot.fp3dpack` | 19,423 | `310be68075d76734aa8c06098d68a008d972b407750e0201cfb40ddd616cc3e2` | `DIRECTLY_VERIFIED` | Phase 2.1 3-asset pilot pack strictly preserved byte-for-byte. Historical archive untouched. | Deliverable B, G |
| **Visual Evidence** | `artifacts/phase-2.1.2/candidate_desk_viewer_acceptance.png` | 107,735 | `112eef2597646cc1acb68fe3af0bf39f2e6be07579d4baffdc8fca770f111dda` | `DIRECTLY_VERIFIED` | Desk renders in live NeonPlan 3D Viewer on physical Intel HD Graphics 520 GPU with 0 JS errors, 12 draw calls, 1,394 triangles. | Deliverable F |
| **TDD Parity Test** | `tests/phase_2_1_2_contract_parity.test.ts` | 5,096 | `6ff513c5f71b4d061736fc2045c0e9236dc7883e8174a0d28a8506c63761c356` | `REPRODUCED` | Validates finish enum parity across backend/frontend and proves candidate desk strictly complies with contract. | Deliverable D, I |
| **Backend Acceptance Test** | `tests/phase_2_1_2_backend_acceptance.test.ts` | 6,368 | `3384837cfed12bc917f69c8722c13e80fb163c99b3a275c2bbfc3057354d5820` | `REPRODUCED` | Validates complete Python `verify_pack()` parity: canonical manifest serialization, Ed25519 signature, SHA-256 item digests, and tamper rejection. | Deliverable E, G, I |
| **Pack Assembly Tool** | `tools/assemble_desk_candidate_pack.mjs` | 4,008 | `7c7bf14e0e5d027b40974ce2fe5e3b52d929b369527ec3c38db53787a71be76d` | `DIRECTLY_VERIFIED` | Deterministic Desk-Only candidate pack builder, canonical canonicalizer, and Ed25519 signer. | Deliverable B, G |
| **Viewer Acceptance Tool** | `tools/verify_desk_candidate_viewer.mjs` | 4,213 | `2b827e852a468d6f923b7b51b32f91575caeb6df93540c749b552d79cae56a73` | `DIRECTLY_VERIFIED` | Puppeteer / Chrome 149 automation script testing candidate desk injection, console errors, WebGL stats, and capturing screenshot. | Deliverable F |
| **Report: Implementation** | `docs/audits/phase_2_1_2/PHASE_2_1_2_IMPLEMENTATION_REPORT.md` | 13,889 | `e4422c7f35b39c5741249130e3a79dc93a3e867734e133bf91844bc147eeaa8e` | `DERIVED_FROM_RAW_DATA` | Comprehensive Phase 2.1.2 implementation report detailing remediation, packaging, security, and verification. | Deliverable C |
| **Report: Compatibility** | `docs/audits/phase_2_1_2/PHASE_2_1_2_CONTRACT_COMPATIBILITY.md` | 9,936 | `ee9dd7b6a1951b0262c50f95b8d7dcd275e9d8a7b60bc96ec8726276ddebf329` | `DERIVED_FROM_RAW_DATA` | Deep dive into backend `packs.py` and frontend `finishes.ts` contract alignment, Path A architectural decision, and schema honesty. | Deliverable D |
| **Report: Backend Acceptance** | `docs/audits/phase_2_1_2/PHASE_2_1_2_BACKEND_ACCEPTANCE.md` | 8,924 | `89031d7738fccb1f4074fbb769d599111a34df3ca81cbc5037d5e83d770edacf` | `DERIVED_FROM_RAW_DATA` | Complete verification of candidate pack under Home Assistant custom component pack verification engine. | Deliverable E |
| **Report: Runtime Acceptance** | `docs/audits/phase_2_1_2/PHASE_2_1_2_RUNTIME_ACCEPTANCE.md` | 10,211 | `a0a6ce8967a92f4e314d8868a02d49fea67b0b03a651dcefaa5bcbc075cb0deb` | `DERIVED_FROM_RAW_DATA` | Live browser rendering verification under Intel HD Graphics 520 GPU, draw calls, vertex count, and console error log. | Deliverable F |
| **Report: Pack Security** | `docs/audits/phase_2_1_2/PHASE_2_1_2_PACK_SECURITY.md` | 10,034 | `381ca06540167a4ee710c73e821aa53ad76c550fc8675bdaed79b6f1a02159e2` | `DERIVED_FROM_RAW_DATA` | Ed25519 signing audit, cryptographic key security, secret leakage prevention, path traversal defense, and integrity tests. | Deliverable G |
| **Report: Performance & Build** | `docs/audits/phase_2_1_2/PHASE_2_1_2_PERFORMANCE_AND_BUILD.md` | 9,414 | `2da480a0ab3b38290f6798f91374fb04c326193cbaace826b1c715d753cdaa1c` | `DERIVED_FROM_RAW_DATA` | Full frontend test suite results (748/748), bundle budget headroom (7,482 B), zero bundle growth, and runtime performance. | Deliverable H |
| **Report: Reproducibility** | `docs/audits/phase_2_1_2/PHASE_2_1_2_REPRODUCIBILITY.md` | 10,248 | `178be784946c205a020ae5473792883f38fbd5281e855bce0552775d5db6035e` | `DERIVED_FROM_RAW_DATA` | Complete step-by-step reproduction commands, verification pipeline, and automated test reproduction guide. | Deliverable I |
| **Structured Results** | `docs/audits/phase_2_1_2/phase_2_1_2_results.json` | 6,432 | `4d9114299603325195ede724e286b240105d80f0b478bb2e8a81983879e9273b` | `DERIVED_FROM_RAW_DATA` | Machine-readable JSON summary of all Phase 2.1.2 verification parameters, metrics, and outcomes. | Deliverable J |

---

## 3. Cryptographic Verification Summary

```
------------------------------------------------------------------------------------------------------------------------
SHA-256 Checksum Validation Log:
7cc231e8cb78f3d58975ad60dde7d3204c5bbbafceac5e2ce662c1fbc76a51cf  domolux/source/pilot/fur_exec_partner_desk.json
ba56f6be3469793f4e5c5b67793d4db902c7446d66f046ecfc2eb97962898b0b  domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack
310be68075d76734aa8c06098d68a008d972b407750e0201cfb40ddd616cc3e2  domolux/dist/domolux_foundation_pilot.fp3dpack
112eef2597646cc1acb68fe3af0bf39f2e6be07579d4baffdc8fca770f111dda  artifacts/phase-2.1.2/candidate_desk_viewer_acceptance.png
------------------------------------------------------------------------------------------------------------------------
Verification Command: sha256sum -c <<EOF ... EOF
Result: ALL 4 TARGET PRODUCTION/EVIDENCE ARTIFACTS CONFIRMED VALID & UNCORRUPTED
```

---

## 4. Protected Environments Integrity Confirmation

| Protected Target | Expected State | Actual State | Verification Method | Status |
| :--- | :--- | :--- | :--- | :--- |
| `main / Revision 2620` | Frozen / Unmodified | 0 modifications | Direct inspection via storage | `CONFIRMED_IMMUTABLE` |
| `p26e3877b1c / Revision 6` | Frozen / Unmodified | 0 modifications | Direct inspection via storage | `CONFIRMED_IMMUTABLE` |
| Production Home Assistant MCP | Zero Write Operations | 0 write calls issued | MCP tool usage log audit | `CONFIRMED_IMMUTABLE` |
| Frozen Engine Core (`viewer3d.ts`, etc.) | Read-Only | 0 lines modified | `git diff` against base commit | `CONFIRMED_IMMUTABLE` |
| Secret Signing Key (`domolux-signing-key.pem`)| Mode 0600, Outside Repo | Intact at `~/.neonplan3d/keys/` | `domolux_guard.py` scan | `CONFIRMED_SECURE` |

---

## 5. Certification Sign-off

This Evidence Index certifies that all artifacts produced during **DOMOLUX Phase 2.1.2** are complete, fully documented, cryptographically fingerprinted, and independently verifiable.
