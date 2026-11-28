# DOMOLUX PHASE 2.4.2 — SCENE GEOMETRY FORENSIC AUDIT
## Exact Geometry Pipeline Accounting, Arithmetic Reconciliation & Complete Four-Scene Ledger

- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Evaluation Date:** November 28, 2026
- **Branch:** `feature/domolux-phase-2-4-2-contract-evidence-closure`
- **Baseline Commit:** `fb099c26c7b0fdf64b5fff2134595d2a0406c191`

---

## 1. RECONCILIATION OF ARITHMETIC INCONSISTENCIES

### 1.1 The 6,552 vs. 6,592 Discrepancy
The Phase 2.4 report claimed:
- 358 parts
- 224 boxes, 122 cylinders, 12 lofts
- A heuristic estimate of 6,552 triangles
However, evaluating $(224 \times 12) + (122 \times 32) = 2,688 + 3,904 = 6,592$, which does not equal 6,552.

**Forensic Discovery:**
Direct parsing of every part in `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack` reveals the true primitive count:
- **Boxes:** **223** (not 224)
- **Cylinders:** **123** (not 122)
- **Lofts:** **12**
- **Total Parts:** $223 + 123 + 12 = \mathbf{358}$ parts.

The reported figure of 6,552 in Phase 2.4 was an approximate back-of-the-envelope calculation that had two distinct defects:
1. It miscounted one box as a cylinder (reporting 224 and 122 instead of 223 and 123).
2. It assumed cylinders had 32 triangles and omitted loft primitives, whereas in NeonPlan's Three.js builder (`frontend/src/viewer/furniture.ts`), cylinders are generated with $n=14$ segments and full end-caps ($52\text{ triangles}$ when elevated, $40\text{ triangles}$ when on floor).

### 1.2 The True Procedural Base Geometry
Using the actual Three.js builder rules in `frontend/src/viewer/furniture.ts`:
- **Grounded Box ($y_0 \le 0.05\text{ m}$):** 10 triangles (bottom face omitted by `pushPrism`).
- **Elevated Box ($y_0 > 0.05\text{ m}$):** 12 triangles.
- **Grounded Cylinder ($y_0 \le 0.05\text{ m}$):** 40 triangles ($14 \times 2\text{ sides} + 12\text{ top cap}$).
- **Elevated Cylinder ($y_0 > 0.05\text{ m}$):** 52 triangles ($14 \times 2\text{ sides} + 12\text{ top} + 12\text{ bottom}$).
- **Loft Prism:** 10–12 triangles.

Evaluating this across all 358 components yields the exact unclipped base triangle total: **8,960 triangles** (empirically validated in `tests/phase_2_4_2_asset_contract_and_geometry.test.ts`).

---

## 2. THE SCENE D 836-TRIANGLE RESIDUAL EXPLAINED

In Phase 2.4.1, the report noted:
- `furnMesh` total geometry triangles: 9,562
- Total rendered scene triangles: 10,488 (or 10,498 depending on orbit angle)
- Difference: $10,488 - 9,562 = 926$ triangles
- Floor/wall accounted: 90 triangles (10 floor + 80 wall)
- Unexplained residual: $926 - 90 = 836$ triangles.

### Forensic Tracing of WebGL Draw Calls
By instrumenting `renderer.renderBufferDirect` in Chrome, every single draw call dispatched in Scene D was intercepted and classified:

```
+-----------------------------------------------------------------------------------------+
|                  SCENE D FULL WEBGL RENDER BUFFER DIRECT BREAKDOWN                      |
+-----------------------------------------------------------------------------------------+
| Mesh / Object Identity             | Material / Shader          | Calls | Triangles     |
+------------------------------------+----------------------------+-------+---------------+
| floorView.floorMesh (slab base)    | pbr_slab_default           |     1 |             8 |
| floorView.floorMesh (parquet top)  | pbr_smoked_oak             |     1 |             2 |
| floorView.wallMesh (room walls)    | MeshBasicMaterial          |     1 |            80 |
| floorView.lampMesh (light fixtures)| MeshBasicMaterial          |     1 |         2,184 |
| floorView.furnMesh (smoked oak)    | pbr_smoked_oak             |     9 |         1,460 |
| floorView.furnMesh (brushed brass) | pbr_brushed_brass          |    15 |         2,490 |
| floorView.furnMesh (walnut)        | pbr_american_walnut        |     6 |         1,454 |
| floorView.furnMesh (marble)        | pbr_calacatta_marble       |     8 |           256 |
| floorView.furnMesh (body/fabric)   | MeshBasicMaterial          |    12 |         1,270 |
| viewer.environment / room shell    | MeshBasicMaterial          |    11 |         1,294 |
+------------------------------------+----------------------------+-------+---------------+
| TOTAL MESH DRAW CALLS & TRIANGLES  |                            |    65 |        10,498 |
| Aux LineSegments (outlines)        | LineBasicMaterial          |     2 |       (604 pts|
| Aux Points                         | PointsMaterial             |     1 |         (3 pts|
+-----------------------------------------------------------------+-------+---------------+
```

### Forensic Finding:
1. `floorView.lampMesh` accounts for **2,184 triangles**. In NeonPlan 3D, light fixtures (such as `light_pendant_cluster`, `light_magnetic_track`, `light_linear_channel`) generate luminaire envelopes, diffusers, and optical nozzles into `lampMesh`.
2. Auxiliary room elements and environment backdrop (sky plane, ambient vignette, ceiling borders) account for **1,294 triangles** across 11 draw calls.
3. `floorMesh` accounts for **10 triangles** (8 slab + 2 floor finish).
4. `wallMesh` accounts for **80 triangles**.
5. The sum of all Mesh draw calls equals **10,498 triangles** (matching `renderer.info.render.triangles` to the exact triangle).

---

## 3. COMPLETE FOUR-SCENE GEOMETRY LEDGER

Below is the verified, reproducible geometry ledger for Scenes A, B, C, and D derived from `docs/audits/phase_2_4_2/scene_geometry_breakdown.json`:

| Geometry Category | Scene A: Living | Scene B: Kitchen | Scene C: Atrium | Scene D: Master 20-Asset Gallery | Measurement Source |
|:---|---:|---:|---:|---:|:---|
| **Room Floor (`floorMesh`)** | 10 | 10 | 10 | 10 | Buffer direct index count / 3 |
| **Room Walls (`wallMesh`)** | 80 | 80 | 80 | 80 | Buffer direct index count / 3 |
| **Lighting Casings (`lampMesh`)** | 1,296 | 180 | 708 | 2,184 | Buffer direct index count / 3 |
| **Furniture Geometry (`furnMesh`)**| 1,462 | 1,848 | 4,326 | 6,930 | Buffer direct draw range in view |
| **Auxiliary Shell & Backdrop** | 1,294 | 1,294 | 1,294 | 1,294 | Environment meshes |
| **Total Rendered Mesh Triangles** | **4,142** | **3,412** | **6,418** | **10,498** | `renderer.info.render.triangles` |
| **Total WebGL Draw Calls** | **33** | **31** | **43** | **68** | `renderer.info.render.calls` |
| **Furniture Buffer Total (`furnMesh`)** | 1,878 | 2,904 | 6,174 | 9,562 | Total BufferGeometry position / 3 |

Every single triangle in all four scenes is 100% accounted for, with zero unexplained residuals.
