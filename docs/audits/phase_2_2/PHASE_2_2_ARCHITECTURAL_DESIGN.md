# DOMOLUX PHASE 2.2 — ARCHITECTURAL DESIGN SPECIFICATION
## Pack-Aware Architectural Openings System: Domain Model, Data Contracts, Geometric Lifecycle & Acceptance Matrix

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Document ID:** `PHASE_2_2_ARCHITECTURAL_DESIGN`  
**Classification:** Authoritative Technical Design & Architecture Specification  
**Status:** APPROVED FOR IMPLEMENTATION  
**Date:** 2026-11-27  

---

## 1. Domain Model & Architectural Separation of Concerns

The core architectural principle of Phase 2.2 is the fundamental decoupling of the **Architectural Opening** from the **Packaged Door Assembly**.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ARCHITECTURAL PROJECT                           │
│                                                                        │
│   ┌─────────────────────┐                 ┌────────────────────────┐   │
│   │  Architectural Wall │                 │  Architectural Opening │   │
│   │  (FreeWall / Room)  │◄─(Host Wall)────│  (Instance in Floor)   │   │
│   └──────────┬──────────┘                 └───────────┬────────────┘   │
└──────────────┼────────────────────────────────────────┼────────────────┘
               │                                        │ (References)
               ▼ (Segments around void)                 ▼
┌─────────────────────────┐                 ┌────────────────────────┐
│    Wall Void Cutout     │                 │   Door Assembly Asset  │
│    (Empty Space)        │◄───(Occupies)───│  (External .fp3dpack)  │
└─────────────────────────┘                 └────────────────────────┘
```

### 1.1 Architectural Entities Definition

1. **Architectural Wall (`FreeWall` / `Room` edges):**
   The host physical structure. Owns thickness $T_{wall}$, height $H_{wall}$, endpoints, and material finishes. It knows nothing about specific door hardware or leaf styling.
2. **Architectural Opening (`Opening` instance in `Floor.openings`):**
   An opening instance describing an intentional void in the host wall. It owns:
   - Placement: host wall reference (`wall` or `room_id` + `edge`), center offset $s$.
   - Rough opening dimensions: width $W$, height $H$, sill elevation $sill$.
   - Spatial orientation: room direction (`toRoom` unit normal), swing intent (`swing: "in" | "out"`), hinge side (`hinge: "left" | "right"`).
   - Package asset reference: `pack?: string | null` (e.g. `"pack:domolux.doors:door_flush_concealed"`).
3. **Pack Asset (`PackItem` inside `FurniturePack`):**
   A reusable, signed architectural asset definition delivered via `.fp3dpack`. It owns:
   - Nominal assembly dimensions: `size: [W, D, H]`.
   - Procedural part geometry: `parts: PackPart[]` with parameterized relative bounding boxes, shapes (`box`, `cyl`, `loft`), colors, and constraints (`fix`).
   - Hardware elements: frame jambs, head, reveals, leaf cores, cladding, pull bars, hinges, magnetic strikes.
4. **Door Assembly (Rendered Geometry):**
   The concrete spatial instantiation of the pack asset inside the rough wall void. The assembly is scaled via `fitParts(item, W, D, H)` and positioned into the local wall-opening coordinate frame $tf(x, n, y)$ such that:
   - The frame spans the rough opening width and height.
   - The leaf occupies the inner clearance.
   - The entire assembly sits inside the wall void without colliding with or being occluded by solid wall geometry.

---

## 2. Data Contract & Schema Parity

### 2.1 Backend Schema Evolution (`custom_components/neonplan3d/schema.py`)

In `OPENING_SCHEMA`:
```python
OPENING_SCHEMA = vol.Schema(
    {
        vol.Required("id"): _ID,
        vol.Required("room_id"): _ID,
        vol.Required("edge"): vol.All(int, vol.Range(min=0, max=MAX_POINTS)),
        vol.Required("offset"): _LENGTH,
        vol.Optional("wall", default=None): vol.Any(None, _ID),
        vol.Required("width"): _LENGTH,
        vol.Required("type"): vol.In(["door", "window", "garage"]),
        vol.Required("sill"): _LENGTH,
        vol.Required("height"): _LENGTH,
        # Pack-aware architectural asset references (optional, backward compatible)
        vol.Optional("pack", default=None): vol.Any(None, vol.All(str, vol.Length(max=96))),
        vol.Optional("pack_asset", default=None): vol.Any(None, vol.All(str, vol.Length(max=96))),
        # ... existing optional fields preserved 100%
    },
    extra=vol.ALLOW_EXTRA,
)
```

### 2.2 Frontend TypeScript Contract (`frontend/src/model.ts`)

In `interface Opening`:
```typescript
export interface Opening {
  id: string;
  room_id: string;
  edge: number;
  offset: number;
  wall?: string | null;
  width: number;
  type: OpeningType;
  sill: number;
  height: number;
  hinge: "left" | "right";
  leaves: 1 | 2;
  swing: "in" | "out";
  /** External pack asset reference ("pack:<pack id>:<item id>"); null = built-in procedural door/window. */
  pack?: string | null;
  /** Alias for pack reference for semantic flexibility. */
  pack_asset?: string | null;
  // ... existing fields preserved 100%
}
```

### 2.3 Concrete Data Payload Examples

#### Example 1: Pack-Aware Flush Concealed Door Opening
```json
{
  "id": "op_entry_concealed",
  "room_id": "room_vestibule",
  "edge": 0,
  "offset": 2.50,
  "wall": null,
  "width": 1.00,
  "height": 2.40,
  "sill": 0.0,
  "type": "door",
  "hinge": "left",
  "leaves": 1,
  "swing": "in",
  "pack": "pack:domolux.doors:door_flush_concealed"
}
```

#### Example 2: Pack-Aware Grand Pivot Door Opening
```json
{
  "id": "op_grand_entrance",
  "room_id": "room_lobby",
  "edge": 1,
  "offset": 3.20,
  "wall": "wall_monumental_facade",
  "width": 1.40,
  "height": 2.80,
  "sill": 0.0,
  "type": "door",
  "hinge": "left",
  "leaves": 1,
  "swing": "out",
  "pack": "pack:domolux.doors:door_grand_pivot"
}
```

#### Example 3: Legacy Opening (Without Pack Reference)
```json
{
  "id": "op_legacy_bedroom_door",
  "room_id": "room_master_bed",
  "edge": 2,
  "offset": 1.20,
  "width": 0.90,
  "height": 2.05,
  "sill": 0.0,
  "type": "door",
  "hinge": "left",
  "leaves": 1,
  "swing": "in",
  "style": "interior"
}
```
*Evaluates `o.pack ?? o.pack_asset` as undefined; executes standard procedural casing and leaf path.*

#### Example 4: Unresolved Asset Reference (Safe Fallback)
```json
{
  "id": "op_missing_pack_door",
  "room_id": "room_office",
  "edge": 0,
  "offset": 1.50,
  "width": 1.00,
  "height": 2.40,
  "sill": 0.0,
  "type": "door",
  "pack": "pack:nonexistent_pack:unknown_door"
}
```
*Generates genuine wall void of 1.00 m × 2.40 m. Notice `packItem()` returns `undefined`; viewer renders clean standard passage opening without crashing or filling the wall void.*

---

## 3. Geometry Lifecycle & Execution Flow

```mermaid
sequenceDiagram
    autonumber
    participant Project as Floor / Project Data
    participant Build as Wall Builder (build.ts)
    participant WallMesh as Wall Mesh Buffer (wallBuf)
    participant Openings as Opening Builder (openings.ts)
    participant Catalog as Pack Catalog (packs.ts)
    participant FrameMesh as Frame Mesh Buffer (frames)
    participant Scene as Three.js Scene (Viewer3D)

    Project->>Build: floor.openings: Opening[]
    Build->>Build: locateOpening(walls, o, host) -> computes [s0, s1]
    Build->>WallMesh: Segment wall axis at s0, s1; suppress wall between [sill, top]
    Note over WallMesh: True physical wall void created!
    Build->>Openings: Pass FloorView.geo.openings: OpeningInfo[]
    Openings->>Catalog: packItem(info.opening.pack)
    alt Pack Item Found
        Catalog-->>Openings: PackItem definition
        Openings->>Openings: fitParts(item, W, D, H)
        Openings->>FrameMesh: splitBox(frames, tf, ...) for each part
    else Pack Item Not Installed / Missing
        Catalog-->>Openings: undefined
        Openings->>FrameMesh: Fallback to standard passage/frame
    end
    Scene->>WallMesh: Assign to fv.wallsMesh (1 draw call)
    Scene->>FrameMesh: Assign to fv.framesMesh (1 draw call)
```

---

## 4. Coordinate Transformations & Dimensional Rules

### 4.1 Coordinate Conventions

The local spatial transformation function `tf(x, n, y)` in `frontend/src/viewer/openings.ts` is defined as:
$$\vec{P}_{world}(x, n, y) = \vec{S}_{start} + \vec{A}_{axis} \cdot x + \vec{N}_{room} \cdot n + [0, y, 0]^T$$

Where:
- $\vec{S}_{start} = [start_x, start_z]$: World position of the opening start along the wall axis.
- $\vec{A}_{axis} = [\cos\theta, \sin\theta]$: Unit direction along the wall axis.
- $\vec{N}_{room} = [toRoom_x, toRoom_z]$: Unit normal pointing towards the room face.
- $x \in [0, W]$: Longitudinal distance across the rough opening width. Center is at $x = W/2$.
- $n$: Transverse distance along the wall normal. $n = 0$ is the wall center line.
  - $\text{mid} = \frac{faceRoom - faceOut}{2}$ (for symmetrical walls, $\text{mid} = 0$).
  - Room face is at $n = faceRoom$.
  - Exterior face is at $n = -faceOut$.
- $y \in [sill, top]$: Vertical elevation above floor level. For doors, $sill = 0$, so $y \in [0, H]$.

### 4.2 Mapping `PackPart` to Local Opening Space

In any `PackItem`, parts are parameterized in relative fractions:
- $p.x \in [-0.5, 0.5]$ (0 = center across width).
- $p.z \in [-0.5, 0.5]$ (0 = center across depth).
- $p.y \in [0.0, 1.0]$ (0 = bottom, 1 = top).
- $p.w, p.d, p.h \in (0, 1]$ (fractional extents).

The mapping from `PackPart` fractions to local coordinates $(x_0, x_1, n_0, n_1, y_0, y_1)$ is:
$$x_0 = \left(p.x - \frac{p.w}{2} + 0.5\right) \cdot W$$
$$x_1 = \left(p.x + \frac{p.w}{2} + 0.5\right) \cdot W$$
$$n_0 = \text{mid} + \left(p.z - \frac{p.d}{2}\right) \cdot D$$
$$n_1 = \text{mid} + \left(p.z + \frac{p.d}{2}\right) \cdot D$$
$$y_0 = sill + p.y \cdot H$$
$$y_1 = sill + (p.y + p.h) \cdot H$$

Where:
- $W = \text{info.width}$ (rough opening width).
- $H = \text{info.top} - \text{info.sill}$ (rough opening height).
- $D = \text{item.size}[1]$ (nominal pack depth).

---

## 5. Security & Trusted Reference Architecture

1. **Pack Trust & Digital Signature:**
   Only `.fp3dpack` packages signed with registered Ed25519 publisher keys (specifically `d08c59237e4f` for Domolux Studio) are loaded into the catalog.
2. **Deterministic Identifier Parsing:**
   Pack references follow strictly `pack:<pack_id>:<item_id>`. Filesystem paths, relative traversing strings (`../`), or URL schemes are strictly prohibited.
3. **Graceful Degraded Rendering:**
   If a project file references an uninstalled pack, the system logs a clean warning, leaves the rough wall opening intact, and renders a fallback frame. Under no circumstances will missing pack data trigger an unhandled runtime exception or crash the viewer.

---

## 6. Performance & Geometry Budget Strategy

- **Zero Additional Draw Calls:**
   All door components (frames, jambs, leaves, hardware) are accumulated directly into `fv.framesMesh` via `splitBox()`. The scene maintains the strict architectural 3-draw-call limit (`frames`, `glass`, `blinds`).
- **Folding Plane Compatibility:**
   Because all assembly boxes are passed through `splitBox(frames, tf, ..., cut, info.bucket)`, procedural doors fold away seamlessly when the floor cut plane is active.
- **Strict Bundle Budget:**
   The modifications to `openings.ts`, `model.ts`, and `schema.py` require under 60 lines of code, well within the verified 7,482-byte headroom.

---

## 7. Comprehensive Acceptance Test Matrix

| ID | Test Category | Scenario | Expected Outcome | Gate |
| :--- | :--- | :--- | :--- | :--- |
| **T1** | Schema Contract | `OPENING_SCHEMA` with valid `pack` string | PASS validation; output retains `pack`. | G2 |
| **T2** | Schema Contract | `OPENING_SCHEMA` without `pack` (legacy opening) | PASS validation; `pack` defaults to `None`. | G2, G11 |
| **T3** | Schema Contract | `OPENING_SCHEMA` with invalid/oversized `pack` (>96 chars) | REJECT with voluptuous ValidationError. | G2 |
| **T4** | Contract Parity | TypeScript `Opening` interface parity with Python schema | 100% field & type agreement. | G6 |
| **T5** | Wall Void Geometry | Wall with concealed door opening (1.0m × 2.4m) | Wall mesh contains 0 triangles inside void; wall is cut cleanly. | G3, G4 |
| **T6** | Assembly Placement | Concealed door parts rendered into `frames` buffer | 17 parts rendered; 0 JS errors; bounds within opening. | G4 |
| **T7** | Assembly Placement | Grand pivot door parts rendered into `frames` buffer | 29 parts rendered; 0 JS errors; bounds within opening. | G8 |
| **T8** | Unresolved Asset | Opening with non-existent `pack:foo:bar` | Does NOT crash; wall void preserved; renders fallback. | G4, G8 |
| **T9** | Persistence Cycle | Project with pack door serialized & reloaded | Opening retains `pack` reference; re-renders identically. | G5 |
| **T10** | Live GPU Visual | Real Viewer rendering of concealed door on physical GPU | Screenshot captured; 0 JS errors; verified on screen. | G9 |
| **T11** | Live GPU Visual | Real Viewer rendering of grand pivot door on physical GPU | Screenshot captured; 0 JS errors; verified on screen. | G9 |
| **T12** | Full Suite Regression | Run complete frontend test suite (`npm test`) | 748/748 PASS; zero regressions. | G11 |

Architectural design approved. Proceeding to implementation planning and TDD execution.
