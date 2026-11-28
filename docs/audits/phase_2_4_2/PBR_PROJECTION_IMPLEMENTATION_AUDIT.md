# DOMOLUX PHASE 2.4.2 — PBR PROJECTION IMPLEMENTATION AUDIT
## Source-Level Audit of UV Generation, Dominant-Axis Planar Box Projection & Terminology Correction

- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Evaluation Date:** November 28, 2026
- **Branch:** `feature/domolux-phase-2-4-2-contract-evidence-closure`
- **Baseline Commit:** `fb099c26c7b0fdf64b5fff2134595d2a0406c191`

---

## 1. THE TRIPLANAR CLAIM & SOURCE INSPECTION

In Phase 2.4 and Phase 2.4.1 documentation, it was stated:
> *"Triplanar box projections and cylindrical unwrap verified."*

An independent code audit was executed across all shader, material, and geometry generators in the NeonPlan 3D codebase to verify whether the engine implements genuine triplanar blending or a different projection technique.

### 1.1 Source-Level Implementation in `frontend/src/viewer/geo.ts`
The UV coordinate synthesis for procedural Three.js buffers is located in `frontend/src/viewer/geo.ts` (lines 46–60):

```typescript
// Tri-planar automatic projection from 3D vertex coordinates
const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
const nx = aby * acz - abz * acy;
const ny = abz * acx - abx * acz;
const nz = abx * acy - aby * acx;
const anx = Math.abs(nx), any = Math.abs(ny), anz = Math.abs(nz);
if (any >= anx && any >= anz) {
  this.uv.push(a[0], a[2], b[0], b[2], c[0], c[2]);
} else if (anx >= anz) {
  this.uv.push(a[2], a[1], b[2], b[1], c[2], c[1]);
} else {
  this.uv.push(a[0], a[1], b[0], b[1], c[0], c[1]);
}
```

---

## 2. STRICT TECHNICAL CLASSIFICATION

In graphics engineering:

### 2.1 True Triplanar Mapping (Blended Triplanar)
- Operates in the **fragment shader**.
- Samples the texture **three times** per fragment (along the X, Y, and Z projection planes).
- Calculates blending weights based on the surface normal:
  $$w_x = \frac{|n_x|^p}{\sum |n_i|^p}, \quad w_y = \frac{|n_y|^p}{\sum |n_i|^p}, \quad w_z = \frac{|n_z|^p}{\sum |n_i|^p}$$
- Blends the three samples together to eliminate texture stretching along non-orthogonal or curved geometries.

### 2.2 Dominant-Axis Planar Projection (Major-Axis Box Projection)
- Operates at **vertex / geometry construction time**.
- Evaluates the normal of the polygon and selects **one single orthogonal projection plane**:
  - Horizontal surfaces ($|n_y| \ge |n_x|$ and $|n_y| \ge |n_z|$) $\rightarrow$ projected onto the **XZ plane**: `(x, z)`.
  - Side vertical surfaces ($|n_x| \ge |n_z|$) $\rightarrow$ projected onto the **ZY plane**: `(z, y)`.
  - Front vertical surfaces $\rightarrow$ projected onto the **XY plane**: `(x, y)`.
- Dispatches only **one texture sample** per fragment via standard 2D UV attributes.
- **There is zero blending between projection axes.**

### 2.3 Cylindrical UV Mapping
- In `frontend/src/viewer/furniture.ts` (lines 2839–2842), cylindrical primitives (`cyl`) synthesize radial coordinates $(\theta, y)$ unwrapped along the circumference.

---

## 3. AUDIT VERDICT & TERMINOLOGY CORRECTION

1. **Definitive Classification:** The NeonPlan 3D procedural engine implements **Dominant-Axis Planar Box Projection**, NOT true triplanar mapping.
2. **Correction of Terminology:** All claims in DOMOLUX documentation referring to "triplanar mapping" are technically inaccurate and are formally corrected to **Dominant-Axis Planar Projection**.
3. **Engineering Assessment:** For architectural millwork, cabinetry, wall paneling, and masonry (which predominantly feature axis-aligned orthogonal surfaces), dominant-axis planar projection is computationally optimal: it delivers sharp, undistorted 1:1 metric texture scaling without the 3x texture-fillrate penalty of fragment-level triplanar blending.
4. **Empirical Photographic Evidence:** Real Viewer capture archived in [artifacts/phase-2.4.2/dominant_axis_projection_closeup.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.4.2/dominant_axis_projection_closeup.png), confirming sharp, unblended orthogonal UV mapping on walnut and smoked oak casework.
