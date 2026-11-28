# DOMOLUX PHASE 2.3.1 — UV PROJECTION & NORMALS GEOMETRY AUDIT
## Algorithmic Classification, Topological Analysis & Surface Integrity Inspection

**Audit Milestone:** Phase 2.3.1  
**Focus Areas:**
1. Procedural UV projection algorithm in `GeoBuffer.tri()` (`frontend/src/viewer/geo.ts`)
2. Normal calculation on unindexed geometry via `computeVertexNormals()`
3. Topological edge continuity on chamfers, drawer faces, and cylinders

---

### 1. UV Generation Algorithm Classification

#### 1.1 Source Code Inspection
In `frontend/src/viewer/geo.ts` (lines 46–60):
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

#### 1.2 Mathematical Formulation
For triangle vertices $A, B, C$, the face normal vector is computed:
$$\vec{N} = (B - A) \times (C - A) = \langle n_x, n_y, n_z \rangle$$

The projection plane is selected strictly by:
$$\text{Plane} = \begin{cases} 
(X, Z) & \text{if } |n_y| \ge |n_x| \text{ and } |n_y| \ge |n_z| \\
(Z, Y) & \text{if } |n_x| \ge |n_z| \\
(X, Y) & \text{otherwise}
\end{cases}$$

#### 1.3 Formal Classification
**Classification: `DOMINANT_AXIS_PLANAR_PROJECTION` (Box Projection)**  
**Is it True Tri-Planar Blend? NO.**

In true tri-planar blending:
- The fragment shader samples 3 orthogonal texture coordinates ($XY, YZ, ZX$).
- Samples are blended using normal weights: $W_i = |N_i|^p / \sum |N_k|^p$.
- Transitions between perpendicular planes are smooth and blended.

In `GeoBuffer.tri()`:
- A single projection plane is chosen per triangle at the vertex level.
- There is zero blending across plane transitions.
- Calling this algorithm "Tri-Planar UVs" in the Phase 2.3 report is a **terminological overstatement**. It is properly designated as **Dominant-Axis Planar Projection** or **Procedural Box Projection**.

#### 1.4 Visual Distortion & Metric Scale Assessment
- **Scale Accuracy:** Projections use $(x, z)$, $(z, y)$, or $(x, y)$ directly in physical world coordinates. Since 1 unit = 1 meter, textures tile at 1:1 metric scale across all faces.
- **Planar Faces:** Flawless texture mapping on top, front, and side faces of the executive desk and door leaves.
- **Chamfers & Bevels:** For 45-degree chamfers where $|n_y| \approx |n_x|$, slight variations in vertex ordering can cause adjacent chamfer triangles to select different projection planes ($XZ$ vs $ZY$), leading to grain orientation discontinuity along the 45-degree bevel.

---

### 2. Vertex Normal Integrity Audit

#### 2.1 Topology of Procedural Geometry
`GeoBuffer` generates **unindexed geometry**:
- Vertices are pushed sequentially (3 vertices per triangle, 9 floats for position, 9 floats for color).
- No index buffer (`setIndex`) is used.
- Coincident vertices shared between adjacent faces are **not shared** in the buffer.

#### 2.2 Behavior of `computeVertexNormals()`
When `BufferGeometry.computeVertexNormals()` executes on an unindexed buffer:
- For every triangle, Three.js computes $\vec{N}_{face} = \frac{(B - A) \times (C - A)}{|(B - A) \times (C - A)|}$.
- The exact face normal is written to all 3 vertices of that triangle.
- Because vertices are independent, no vertex normal averaging occurs across adjacent triangles.

#### 2.3 Shading Consequences
| Surface Type | Normal Behavior | Visual Result | Acceptance Status |
| :--- | :--- | :--- | :--- |
| **Box Faces (Desk top/sides)** | Perpendicular face normal | Crisp flat surface shading, no edge rounding | **PASS** |
| **Chamfers & Reveals** | Independent 45° face normal | Hard, sharp bevel definition without smoothing bleed | **PASS** |
| **Door Leaf & Reveal Trim** | Sub-millimeter planar offsets | Crisp visual boundary, zero light leaking | **PASS** |
| **Cylinders (Pulls/Hardware)** | Flat facet normals per triangle | Faceted appearance rather than smooth curved highlight | **ACCEPTABLE (Low Poly)** |

Normals survive geometry batching and merging without degradation because unindexed buffers retain independent normals per vertex.
