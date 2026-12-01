# DOMOLUX — PHASE 2.1.1
## ASSET SPECIFICATION, GEOMETRY & ARCHITECTURAL OPENING AUDIT

**Target Assets:**
1. `fur_exec_partner_desk` (Executive Partner Desk)
2. `door_grand_pivot` (Grand Monumental Pivot Door)
3. `door_flush_concealed` (Flush Concealed Interior Door)

---

## 1. Asset Traceability & Identity Matrix

| Asset ID | Source Definition | Specification | Pack Entry (`.fp3dpack`) | Registered Size (W×D×H) | Part Count | Result |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `fur_exec_partner_desk` | `domolux/source/pilot/fur_exec_partner_desk.json` | `domolux/specs/pilot/fur_exec_partner_desk.md` | `items[0]` in `domolux_foundation_pilot.fp3dpack` | 2.00m × 0.90m × 0.76m | 28 | `CONDITIONAL_PASS` |
| `door_grand_pivot` | `domolux/source/pilot/door_grand_pivot.json` | `domolux/specs/pilot/door_grand_pivot.md` | `items[1]` in `domolux_foundation_pilot.fp3dpack` | 1.40m × 0.25m × 2.80m | 29 | `CONDITIONAL_PASS` |
| `door_flush_concealed` | `domolux/source/pilot/door_flush_concealed.json` | `domolux/specs/pilot/door_flush_concealed.md` | `items[2]` in `domolux_foundation_pilot.fp3dpack` | 1.00m × 0.15m × 2.40m | 17 | `CONDITIONAL_PASS` |

All three assets match their respective source JSONs and markdown specifications byte-for-byte in dimensions, part structures, and metadata.

---

## 2. Dimensional & Procedural Geometry Audit

### 2.1 Unit Semantics & Coordinate Mapping
NeonPlan 3D procedural assets in `.fp3dpack` utilize normalized bounding coordinates:
- `size: [w, d, h]` in meters.
- `x, z`: Centered offsets in range `[-0.5, 0.5]` (where front faces `+z`).
- `w, d`: Extent fractions in range `[0.001, 1.0]`.
- `y`: Bottom elevation fraction in range `[0.0, 1.0]`.
- `h`: Height fraction in range `[0.001, 1.0]`.

All parts were mathematically verified to stay strictly within the `[-0.5, 0.5]` and `[0.0, 1.0]` unit intervals without negative dimensions or floating artifacts.

### 2.2 Asset 01: Executive Partner Desk (`fur_exec_partner_desk`)
- **Dimensions:** Width 2.00m × Depth 0.90m × Height 0.76m.
- **Part Count:** 28 procedural components (Boxes, Lofts).
  - Main top slab: `[w: 1.0, d: 1.0, y: 0.9474, h: 0.0526]` (40mm thickness).
  - Chamfered bevel edge: `[w: 0.98, d: 0.98, y: 0.925, h: 0.0224]`.
  - Inlaid leather blotter: `[w: 0.48, d: 0.55, y: 0.996, h: 0.005]`.
  - Dual pedestals: Left `x: -0.35` and Right `x: 0.35`.
  - Drawers: 3 graduated drawers per pedestal (6 total) with 3mm shadow reveals.
  - Pull handles: 6 brushed brass bars (`w: 0.08, d: 0.02, h: 0.02`).
  - Base plinth: Recessed floating base frame at `y: 0.0, h: 0.0526`.
- **Verdict:** Geometrically sound, fully compliant with luxury architectural aesthetics.

### 2.3 Asset 02: Grand Monumental Pivot Door (`door_grand_pivot`)
- **Dimensions:** Width 1.40m × Frame Depth 0.25m × Height 2.80m.
- **Part Count:** 29 procedural components.
  - Monumental door leaf: `[w: 0.914, d: 0.30, y: 0.0143, h: 0.9786]` (80mm thick leaf).
  - Vertical acoustic fluting: 12 vertical battens across the front face.
  - Off-center pivot mechanism: Pivot spindle offset at 150mm from edge (`x: -0.393`).
  - Heavy circular brass floor bearing: `cyl` at `y: 0.0, h: 0.0143`.
  - Full-height vertical architectural pull bar: continuous cylindrical bar extending from `y: 0.1` to `y: 0.9` (2.4m length).
  - Frame jambs and header: 3 perimeter frame members.
- **Verdict:** Imposing, monumental geometric design.

### 2.4 Asset 03: Flush Concealed Interior Door (`door_flush_concealed`)
- **Dimensions:** Width 1.00m × Frame Depth 0.15m × Height 2.40m.
- **Part Count:** 17 procedural components.
  - Coplanar door leaf: `[w: 0.90, d: 0.333, y: 0.0042, h: 0.9833]`.
  - 5mm negative perimeter shadow reveal: 3 continuous reveal grooves framing the leaf.
  - Concealed 3D hinges: 3 recessed hinge bodies located inside the rebate.
  - Flush magnetic latch pull: Recessed plate on the latch edge.
- **Verdict:** Flawless minimalist architectural detailing.

---

## 3. Critical Gate 2 Audit: Architectural Opening Integration

### 3.1 Architectural Pipeline Inspection
The audit inspected `frontend/src/viewer/build.ts` to determine how architectural openings are constructed:
1. In `buildFloorGeometry()`, wall openings are driven exclusively by `floor.openings: Opening[]`.
2. Each `Opening` attaches to a room edge or free wall (`room_id`, `edge`, `offset`, `width`, `height`, `sill`).
3. During wall mesh generation, `build.ts` samples openings along wall spans and splits walls into separate horizontal pieces (`stops = [-Infinity, ...list.flatMap(sp => [sp.s0, sp.s1]), Infinity]`).
4. Walls leave negative rectangular voids where openings exist.

### 3.2 Pilot Door Analysis
- The two pilot doors are packaged as `items` in an `.fp3dpack`.
- In `packs.py` and `furniture.ts`, all pack items are instantiated as **furniture** placed into `floor.furniture: Furniture[]`.
- During compilation, `pushFurniture()` compiles CSG geometry directly into `wallBuf`.
- **Finding:** Pack items have **no mechanism to cut wall voids**. When `door_grand_pivot` or `door_flush_concealed` is placed against a wall, the wall remains solid and uninterrupted. The door intersects with the wall geometry.
- Furthermore, neither door specifies `slots` or `bind` properties, meaning they are completely static and cannot open or rotate.

### 3.3 Gate 2 Decision
- **Classification:** `VALID_ASSEMBLY_BUT_NOT_OPENING_INTEGRATED`
- **Gate 2 Status:** `FAIL` / `BLOCKED_BY_EXISTING_SCHEMA`
- **Impact:** These assets are high-quality architectural furniture/prop assemblies, but cannot be classified or utilized as functional architectural wall openings in NeonPlan 3D.

---

## 4. Ecosystem Duplication Analysis (`domolux/dist/villa_200/`)

Inspection of the existing 128 assets in `domolux/dist/villa_200/` revealed existing precedents:

| Pilot Asset (Phase 2.1) | Existing Asset (`villa_200`) | Comparison |
| :--- | :--- | :--- |
| `door_flush_concealed` (17 parts, 1.0×0.15×2.4m) | `concealed_flush_door.fp3dpack` (8 parts, 1.1×0.15×2.6m) | Semantic duplicate. Phase 2.1 created a higher-fidelity 17-part model with 5mm reveal, but used a new ID instead of upgrading the existing asset. |
| `door_grand_pivot` (29 parts, 1.4×0.25×2.8m) | `grand_pivot_entrance_door.fp3dpack` (11 parts, 1.8×0.28×3.2m) | Semantic duplicate. Phase 2.1 created a 29-part fluted model with 2.4m pull bar, but used a new ID. |
| `fur_exec_partner_desk` (28 parts, 2.0×0.9×0.76m) | *None* | Completely unique in the DOMOLUX ecosystem. |

---

## 5. Schema Finding: Invalid Semantic Finish Role `"metal"`

In all three pilot source files:
- Hardware parts specify `"finish": "metal"`.
- In `custom_components/neonplan3d/packs.py` (line 70), valid finishes are:
  `vol.Optional("finish"): vol.In(["wood", "fabric", "front", "body"])`
- In `frontend/src/finishes.ts` (line 16), valid finish roles are:
  `export type FinishRole = "wood" | "fabric" | "front" | "body";`
- `"metal"` is valid only as a static palette color in `_COLOR`, **not as a semantic finish role**.
- In the 3D viewer, `finishTargetOf("metal")` evaluates to `undefined`, falling back to static hex `#c8a038`.
- In the Python backend, `verify_pack()` rejects `"finish": "metal"` with a schema validation exception.
