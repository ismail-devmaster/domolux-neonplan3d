# DOMOLUX PHASE 2.2 — STAGE ZERO: ARCHITECTURE DISCOVERY REPORT
## Forensic Analysis of NeonPlan 3D Architectural Openings, Wall Cutout Pipelines, and Asset Reference Subsystems

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Execution Environment:** Antigravity AI Engine  
**Classification:** Core Architectural Discovery & Read-Only Forensic Audit  
**Date:** 2026-11-27  
**Git Baseline Commit:** `ca9eb1e0f3f1cc03e4902badcf34536a9d13d831`  
**Development Branch:** `feature/domolux-phase-2-2-pack-aware-openings`  

---

## 1. Executive Summary & Root Cause Analysis

During DOMOLUX Phase 2.1, two procedural luxury architectural doors were engineered:
1. `door_flush_concealed` (1.00 m width × 0.15 m depth × 2.40 m height, 17 procedural parts, 5 mm perimeter shadow reveal, smoked oak leaf, 3D concealed hinges).
2. `door_grand_pivot` (1.40 m width × 0.25 m depth × 2.80 m height, 29 procedural parts, fluted oak cladding, monumental vertical pull bars, floor pivot mechanism).

While the procedural component geometries were mathematically sound, the independent Phase 2.1.1 forensic audit uncovered a critical structural limitation:
**The doors were registered and placed as generic furniture items via `floor.furniture: Furniture[]`, instead of integrating into NeonPlan 3D's native architectural openings pipeline (`floor.openings: Opening[]`).**

Consequently:
- In the 3D viewer, the door models were rendered in front of or inside solid partition walls.
- The wall behind the door remained completely intact; no real architectural wall opening or void was created.
- The system treated an architectural building element (a door assembly) as if it were a detached piece of interior furniture (like a chair or a desk).

The objective of DOMOLUX Phase 2.2 is to resolve this root cause permanently by engineering a native, generic, pack-aware architectural opening integration that separates the **Architectural Opening** (the wall void) from the **Packaged Assembly** (the reusable door model).

---

## 2. Forensic Tracing of the Existing Openings Pipeline

The existing openings lifecycle in NeonPlan 3D traces through five authoritative layers:

```
[Project Data Model]
  floor.openings: Opening[] (frontend/src/model.ts)
  Validated via OPENING_SCHEMA (custom_components/neonplan3d/schema.py)
         │
         ▼
[Spatial Resolution & Placement]
  openingHost(o, floor.rooms, floor.walls) (frontend/src/viewer/build.ts)
  locateOpening(walls, o, host) -> computes wall hit & position `s` along wall axis
         │
         ▼
[Wall Void Segmentation & Geometry Construction]
  spans.get(wall).push({ s0, s1: s0 + width, sill, top, info }) (build.ts)
  Wall solids generator splits wall at stops: [-Infinity, s0, s1, Infinity]
  Within [s0, s1], wall is cut between y = sill and y = top (true physical void)
         │
         ▼
[Openings Geometry Assembly]
  FloorView.geo.openings: OpeningInfo[] (frontend/src/viewer/build.ts)
  buildOpeningParts(fv.geo.openings, fv.openings, cut) (frontend/src/viewer/openings.ts)
  Generates frames, glass, and blinds geometry buffers
         │
         ▼
[Viewer3D Scene Integration]
  fv.framesMesh, fv.glassMesh, fv.blindsMesh (frontend/src/viewer/viewer3d.ts)
  Merged into 3 GPU draw calls per floor
```

### 2.1 Authoritative File & Function Map

| Subsystem | Authoritative File | Core Types / Functions | Exact Responsibility |
| :--- | :--- | :--- | :--- |
| **Data Contract (Frontend)** | `frontend/src/model.ts` | `interface Opening` (L90-174) | Canonical data structure for wall openings. Declares `id`, `room_id`, `edge`, `offset`, `wall`, `width`, `height`, `sill`, `type`, `hinge`, `leaves`, `swing`, `style`. |
| **Data Contract (Backend)** | `custom_components/neonplan3d/schema.py` | `OPENING_SCHEMA` (L135-180) | Voluptuous schema validating opening JSON dictionaries during Home Assistant persistence and API calls. |
| **Wall Geometry & Void Builder** | `frontend/src/viewer/build.ts` | `buildFloor()`, `openingHost()`, `locateOpening()` (L392-540) | Locates opening on wall axis, computes interval $[s_0, s_1]$, segments wall axis at opening edges, suppresses wall geometry between $[sill, top]$, generating the physical void. |
| **Opening Assembly Builder** | `frontend/src/viewer/openings.ts` | `buildOpeningParts()`, `splitBox()`, `panel()` (L244-360) | Generates standard procedural frames (Zarge) and leaves for doors/windows, splitting boxes at cut height for floor-plan views. |
| **Scene & Draw-Call Manager** | `frontend/src/viewer/viewer3d.ts` | `buildOpenings()` (L4971-4986) | Assigns merged geometries to `framesMesh`, `glassMesh`, and `blindsMesh`. Rebuilds only on state changes. |
| **Pack Catalog & Parsing** | `frontend/src/packs.ts` | `packItem()`, `setPacks()`, `PackItem`, `PackPart` | In-memory catalog of external `.fp3dpack` items. Resolves types of form `pack:<pack_id>:<item_id>`. |
| **Pack Scaling Engine** | `frontend/src/pack-scale.ts` | `fitParts(item, w, d, h)` | Scales procedural parts while respecting `fix` tags (`wd`, `hd`, `wdh`) to preserve frame thicknesses and hardware proportions. |

---

## 3. Existing Opening Behavior & Geometric Mechanics

1. **Host Wall Attachment & Projection:**
   An opening attaches either to a room edge (`room_id` + `edge`) or a free-standing wall (`wall: wall_id`). The function `locateOpening()` projects the opening's centre offset along the wall axis to obtain longitudinal coordinate $s$.
2. **True Wall Void Generation:**
   The wall builder in `build.ts` collects opening spans $[s_0, s_1]$ where $s_0 = s - \frac{W}{2}$ and $s_1 = s + \frac{W}{2}$.
   The wall solid generator calculates axis breakpoints `stops = [-Infinity, ...spans, Infinity]`.
   For the interval $[s_0, s_1]$, wall solid slices are generated **only** below $y = sill$ (for doors, $sill = 0$, so only below floor slab level $-0.02$ m) and above $y = top$ (up to wall ceiling height $reach$).
   **Between $y = 0$ and $y = top$, the wall mesh is 100% empty.** There are zero triangles crossing the void.
3. **Local Coordinate Convention:**
   In `frontend/src/viewer/openings.ts`:
   - `tf(x, n, y)` transforms local coordinates to world coordinates:
     - $x \in [0, W]$: distance along the wall axis from opening start to opening end.
     - $n$: distance along wall normal (`toRoom`). $n = 0$ is the wall centerline. Room face is $n = \text{faceRoom}$; outside face is $n = -\text{faceOut}$.
     - $y \in [0, H]$: vertical elevation above floor level.
4. **Existing Opening Types:**
   Currently `OPENING_SCHEMA` supports `type`: `["door", "window", "garage"]`.
   Standard doors generate a generic rectangular casing/architrave (Zarge) using `splitBox(frames, tf, ...)` and a standard single/double leaf.

---

## 4. Current Blockers Preventing Pack-Aware Openings

1. **No Pack Reference in Opening Schema:**
   Neither `frontend/src/model.ts` (`Opening`) nor `custom_components/neonplan3d/schema.py` (`OPENING_SCHEMA`) contains an attribute referencing an external pack asset.
2. **Missing Asset Catalog Association in Openings Pipeline:**
   `buildOpeningParts` in `frontend/src/viewer/openings.ts` only generates hardcoded procedural geometries for built-in styles (`interior`, `front`, `sliding`, etc.). It has no awareness of `packItem(type)` from `frontend/src/packs.ts`.
3. **Missing Pack Assembly Construction Logic:**
   While `frontend/src/viewer/furniture.ts` contains `packModel` to render pack parts for furniture, there is no corresponding assembly function inside `openings.ts` to transform and render `PackPart[]` within the local wall-opening coordinate frame `tf(x, n, y)` and split them cleanly at the cut plane.
4. **Finish Contract Parity in Existing Pilot Door JSONs:**
   The historical pilot door definitions `domolux/source/pilot/door_flush_concealed.json` and `door_grand_pivot.json` contain invalid `"finish": "metal"` tags (7 occurrences in concealed door, 12 occurrences in pivot door), which violate both backend and frontend schemas.

---

## 5. Architectural Dependency Graph

```mermaid
flowchart TD
    subgraph Data Layer
        A1["Opening Schema (schema.py)"] --> A3["Project Serialization (JSON)"]
        A2["Opening Interface (model.ts)"] --> A3
        P1["Pack Manifest (.fp3dpack)"] --> P2["Pack Catalog (packs.ts)"]
    end

    subgraph Geometry & Resolution Layer
        A3 --> B1["locateOpening() (build.ts)"]
        B1 --> B2["spans.push (Wall Cutout)"]
        B2 --> B3["Wall Solids Buffer (Void Created)"]
        B1 --> C1["OpeningInfo (geo.openings)"]
        P2 --> C2["packItem(packRef) Resolution"]
        C1 --> D1["buildOpeningParts() (openings.ts)"]
        C2 --> D1
    end

    subgraph Assembly & Rendering Layer
        D1 --> E1["buildPackDoorAssembly()"]
        E1 --> E2["fitParts() (pack-scale.ts)"]
        E2 --> E3["splitBox() Local Frame Placement"]
        E3 --> F1["fv.framesMesh (GPU Batching)"]
        B3 --> F2["fv.wallsMesh (GPU Batching)"]
    end
```

---

## 6. Minimal Required Modification Surface

To maintain maximum safety and prevent architectural drift, the required modification surface is strictly bounded:

1. **`custom_components/neonplan3d/schema.py`:**
   Add optional pack reference fields to `OPENING_SCHEMA`:
   - `vol.Optional("pack", default=None): vol.Any(None, vol.All(str, vol.Length(max=96)))`
   - `vol.Optional("pack_asset", default=None): vol.Any(None, vol.All(str, vol.Length(max=96)))`
2. **`frontend/src/model.ts`:**
   Add optional `pack?: string | null;` and `pack_asset?: string | null;` to `interface Opening`.
3. **`frontend/src/viewer/openings.ts`:**
   In `buildOpeningParts()`:
   Check if `info.opening.pack ?? info.opening.pack_asset` is present.
   If present, resolve `packItem(packId)` and render the packaged door assembly into `frames` using the local `tf` frame, bypassing the generic Zarge and generic leaf.
   If the asset is uninstalled or unresolved, gracefully fallback to a standard opening without crashing and without closing the wall void.
4. **Door Asset Sources (`domolux/source/pilot/`):**
   Remediate `"finish": "metal"` by removing the invalid tag while preserving exact `#c8a038` color, geometry, and dimensions.
5. **Pack Generation & Signing Tool:**
   Package and sign the Phase 2.2 architectural openings pack (`domolux_architectural_doors_2_2.fp3dpack`).

---

## 7. Backward Compatibility & Safety Audit

- **Legacy Projects:** Openings without `pack` evaluate `info.opening.pack ?? info.opening.pack_asset` to `undefined` and execute the 100% unchanged standard opening geometry path.
- **Unresolved Asset Tolerance:** If a project opening references a pack that is not installed, the wall void is still cut correctly, and the opening renders a clean passage/standard frame without crashing or throwing errors.
- **Zero Draw-Call Delta:** All pack door assembly components are rendered into the existing `frames` and `glass` buffers, preserving the strict 3-draw-calls-per-floor architectural budget.
- **Protected Baseline Integrity:** Zero modifications will touch `main / 2620` or `p26e3877b1c / 6`.

Stage Zero Discovery is complete and verified. Proceeding directly to Architectural Design (Deliverable B).
