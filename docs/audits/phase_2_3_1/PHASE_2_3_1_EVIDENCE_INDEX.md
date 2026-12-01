# DOMOLUX PHASE 2.3.1 — DELIVERABLE M
# FORENSIC EVIDENCE INDEX & AUDIT ARTIFACT DIRECTORY

**Audit Reference:** Phase 2.3.1 Independent Forensic Audit  
**Audit Target:** Phase 2.3 (`8cd9570a054e6f4a832fa40a353612100b2b6fe8`)  
**Audit Directory:** [docs/audits/phase_2_3_1/](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/)  
**Visual Artifacts:** [artifacts/phase-2.3.1/](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.1/)  

---

## 1. Documentation Deliverables Index

| Deliverable | Document File | Scope & Subject Matter |
| :--- | :--- | :--- |
| **Deliverable A** | [PHASE_2_3_1_INDEPENDENT_AUDIT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_INDEPENDENT_AUDIT.md) | Master Audit Report, Gate Summary & Acceptance Verdict |
| **Deliverable B** | [PHASE_2_3_1_PBR_MATERIAL_SAMPLING.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_PBR_MATERIAL_SAMPLING.md) | PBR Pipeline & Texture Serving Disconnect Forensic Investigation |
| **Deliverable C** | [PHASE_2_3_1_UV_NORMALS_AUDIT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_UV_NORMALS_AUDIT.md) | UV Box Projection Algorithm & Faceted Normal Evaluation |
| **Deliverable D** | [PHASE_2_3_1_GEOMETRY_BATCHING.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_GEOMETRY_BATCHING.md) | Multi-Material Buffer Grouping & Draw Call Scaling Audit |
| **Deliverable E** | [PHASE_2_3_1_GPU_PERFORMANCE.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_GPU_PERFORMANCE.md) | 1,500-Frame Physical GPU Benchmark on Intel HD 520 |
| **Deliverable F** | [PHASE_2_3_1_BUNDLE_DEPLOYMENT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_BUNDLE_DEPLOYMENT.md) | Bundle Byte Accounting, 2,470 B Headroom & HACS Deployment |
| **Deliverable G** | [PHASE_2_3_1_VISUAL_ACCEPTANCE.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_VISUAL_ACCEPTANCE.md) | Visual Proof, 404 Fallback vs Genuine PBR Artifact Comparison |
| **Deliverable H** | [PHASE_2_3_1_RESOURCE_LIFECYCLE.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_RESOURCE_LIFECYCLE.md) | VRAM Allocation Accounting (64 MB Textures) & Tier Transition Stability |
| **Deliverable I** | [PHASE_2_3_1_PACK_SECURITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_PACK_SECURITY.md) | Ed25519 Package Signature Verification & Secret Protection |
| **Deliverable J** | [PHASE_2_3_1_REGRESSION_INTEGRITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_REGRESSION_INTEGRITY.md) | 768 Test Verifications & Protected Baseline Freeze Confirmation |
| **Deliverable K** | [PHASE_2_3_1_REPRODUCIBILITY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_REPRODUCIBILITY.md) | Complete Reproduction Protocol, Commands, and Driver Setup |
| **Deliverable L** | [phase_2_3_1_results.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/phase_2_3_1_results.json) | Comprehensive Machine-Readable Audit Matrix & Metrics |
| **Deliverable M** | [PHASE_2_3_1_EVIDENCE_INDEX.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_3_1/PHASE_2_3_1_EVIDENCE_INDEX.md) | This Document — Master Index of all Evidence & Deliverables |

---

## 2. Visual & Benchmark Evidence Artifacts

Located in `artifacts/phase-2.3.1/` (and mirrored in brain directory):

| Evidence Filename | Dimensions | File Size | SHA-256 Digest |
| :--- | :--- | :--- | :--- |
| `audit_scene1_desk_genuine.png` | $1280 \times 800$ | 275,637 B | `cf2cdd965d648afca773d92d8bdf4dc0485dd0586e797cb5d343d4963dc18167` |
| `audit_scene2_concealed_door_genuine.png` | $1280 \times 800$ | 201,709 B | `c00e81e98a73aba64f229aff565898ee892478ab8a1c45a07a6314a8444b4ffc` |
| `audit_scene3_pivot_door_genuine.png` | $1280 \times 800$ | 256,439 B | `8bb3a7ddc92838ce1b728746e9e2abc854d3e7d7cb664a0566f0ae9aebf3cb85` |
| `audit_scene4_showcase_genuine.png` | $1280 \times 800$ | 324,767 B | `b49f32f1a93231e3c4df2dd3303946880f94737c770ff42f4f7de86b9bd682c7` |
| `audit_scene6_negative_control.png` | $1280 \times 800$ | 257,044 B | `2c209c462b4d0d4a99940f880c43825800d4938f7944fd5a87e9354d1cb0898a` |
| `audit_investigation_results.json` | JSON Data | 4,666 B | `33690fd511cd9d224a6d435dd28a2206ae716aada26e263ed693866885d729b7` |

---

## 3. Investigatory Tools & Code References

- **Harness Script:** [tools/audit_phase_2_3_1_investigation.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/audit_phase_2_3_1_investigation.mjs)
- **Phase 2.3 Verification Script:** [tools/verify_phase_2_3_viewer.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/verify_phase_2_3_viewer.mjs)
- **Signature Verification Tool:** [tools/verify_pack_signatures.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/verify_pack_signatures.mjs)
- **Material Registry:** [frontend/src/materials.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/materials.ts)
- **Texture Loader:** [frontend/src/texture-loader.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/texture-loader.ts)
- **3D Viewer Core:** [frontend/src/viewer3d.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer3d.ts)
- **Procedural Doors:** [frontend/src/procedural-doors.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/procedural-doors.ts)
- **Building Plan Manager:** [frontend/src/building.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/building.ts)
- **Distribution Bundle:** [custom_components/neonplan3d/frontend/neonplan3d-3d.js](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/custom_components/neonplan3d/frontend/neonplan3d-3d.js)
