# DOMOLUX Phase 2.2 Implementation Plan: Pack-Aware Architectural Openings System

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable external `.fp3dpack` architectural door assets to natively participate in NeonPlan 3D's opening system, creating genuine wall voids and rendering packaged door assemblies inside wall openings rather than as furniture.

**Architecture:** Extend `Opening` and `OPENING_SCHEMA` with an optional `pack` reference. The wall generation pipeline (`build.ts`) segments the host wall and leaves an empty physical void between $[sill, top]$. The openings geometry pipeline (`openings.ts`) resolves the referenced `PackItem`, scales parts via `fitParts()`, and transforms each part into local wall-opening coordinates via $tf(x, n, y)$ using `splitBox()`, batching them directly into `framesMesh` for zero additional draw calls.

**Tech Stack:** TypeScript, Three.js, Python (Voluptuous), Node.js test runner (`node:test`), Puppeteer/Chrome 149, Ed25519 cryptography.

**Spec:** [PHASE_2_2_ARCHITECTURAL_DESIGN.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_2/PHASE_2_2_ARCHITECTURAL_DESIGN.md)

---

## Global Constraints

- **Desk Milestone Preservation:** The Phase 2.1.2 desk release candidate (`domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`, SHA-256 `ba56f6be...`) and historical pilot pack (`domolux_foundation_pilot.fp3dpack`, SHA-256 `310be680...`) must remain 100% byte-for-byte untouched.
- **Protected Baseline Immutability:** `main / Revision 2620` and `p26e3877b1c / Revision 6` are strictly immutable; zero production Home Assistant MCP writes.
- **Strictly Bounded Modification Surface:** Modifications to engine files are permitted ONLY in `custom_components/neonplan3d/schema.py`, `frontend/src/model.ts`, and `frontend/src/viewer/openings.ts`.
- **Contract Parity & Semantic Honesty:** No `"finish": "metal"`; brass parts use `color: "#c8a038"` directly. No faking PBR shaders in procedural code.
- **Bundle Budget Ceiling:** `neonplan3d-3d.js` must remain strictly under `988,160 bytes`.
- **Zero Draw-Call Delta:** All door assemblies must be batched into `fv.framesMesh` preserving the 3-draw-calls-per-floor architectural limit.

---

## Review Focus

1. **Host Wall Cutout Integrity:** Ensure wall solids generator in `build.ts` segments wall axis at $[s_0, s_1]$ and leaves 0 triangles within the opening volume.
2. **Door Assembly Placement Accuracy:** Ensure $tf(x, n, y)$ correctly positions jambs and leaves coplanar with the wall without wall mesh intersection.
3. **Unresolved Asset Resilience:** Ensure a project referencing an uninstalled or invalid pack does not crash the viewer and preserves the wall void.
4. **Cut-Plane Folding Compatibility:** Ensure door assembly boxes split at the floor cut height via `splitBox()` so they fold away cleanly when the floor is cut.
5. **Legacy Opening Invariance:** Ensure existing standard doors and windows without `pack` continue to render identical standard geometry.

---

### Task 1: Schema & Contract Parity (Backend & Frontend)

**Files:**
- Modify: `custom_components/neonplan3d/schema.py:135-185`
- Modify: `frontend/src/model.ts:90-175`
- Test: `tests/phase_2_2_contract_parity.test.ts`

**Interfaces:**
- Consumes: Voluptuous `OPENING_SCHEMA`, TypeScript `interface Opening`.
- Produces: Optional `pack` and `pack_asset` fields validated in Python and typed in TypeScript.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/phase_2_2_contract_parity.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import type { Opening } from "../frontend/src/model.ts";

test("Phase 2.2: Python OPENING_SCHEMA accepts pack reference", () => {
  const pyCode = `
import json, sys
from custom_components.neonplan3d.schema import OPENING_SCHEMA
valid_data = {
    "id": "op1",
    "room_id": "r1",
    "edge": 0,
    "offset": 1.5,
    "width": 1.0,
    "height": 2.4,
    "sill": 0.0,
    "type": "door",
    "pack": "pack:domolux.doors:door_flush_concealed",
    "contact2": None,
    "cover": None,
    "contact": None,
    "tilt": None,
}
res = OPENING_SCHEMA(valid_data)
assert res["pack"] == "pack:domolux.doors:door_flush_concealed"
print("OK")
`;
  const out = execSync(`python3 -c '${pyCode}'`, { encoding: "utf8" }).trim();
  assert.equal(out, "OK");
});

test("Phase 2.2: TypeScript Opening interface accepts pack reference", () => {
  const op: Opening = {
    id: "op1",
    room_id: "r1",
    edge: 0,
    offset: 1.5,
    width: 1.0,
    height: 2.4,
    sill: 0.0,
    type: "door",
    hinge: "left",
    leaves: 1,
    swing: "in",
    pack: "pack:domolux.doors:door_flush_concealed",
    contact2: null,
    cover: null,
    contact: null,
    tilt: null,
  };
  assert.equal(op.pack, "pack:domolux.doors:door_flush_concealed");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase_2_2_contract_parity.test.ts`
Expected: FAIL with `voluptuous.error.ExtraInvalid: extra keys not allowed @ data['pack']`.

- [ ] **Step 3: Implement minimal code in schema.py and model.ts**

In `custom_components/neonplan3d/schema.py`:
Add:
```python
vol.Optional("pack", default=None): vol.Any(None, vol.All(str, vol.Length(max=96))),
vol.Optional("pack_asset", default=None): vol.Any(None, vol.All(str, vol.Length(max=96))),
```
In `frontend/src/model.ts`:
Add:
```typescript
pack?: string | null;
pack_asset?: string | null;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/phase_2_2_contract_parity.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add custom_components/neonplan3d/schema.py frontend/src/model.ts tests/phase_2_2_contract_parity.test.ts
git commit -m "feat(openings): add pack reference to Opening schema and contract"
```

---

### Task 2: Door Asset Remediation & Phase 2.2 Pack Assembly

**Files:**
- Create: `domolux/source/phase_2_2/door_flush_concealed.json`
- Create: `domolux/source/phase_2_2/door_grand_pivot.json`
- Create: `tools/assemble_phase_2_2_doors_pack.mjs`
- Create: `domolux/dist/domolux_architectural_doors_2_2.fp3dpack`
- Test: `tests/phase_2_2_pack_integrity.test.ts`

**Interfaces:**
- Consumes: Source door definitions with `"finish": "metal"` removed; Ed25519 signing key.
- Produces: Signed, verified `domolux_architectural_doors_2_2.fp3dpack`.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/phase_2_2_pack_integrity.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execSync } from "node:child_process";

test("Phase 2.2: Architectural doors pack exists and is valid", () => {
  const packPath = "domolux/dist/domolux_architectural_doors_2_2.fp3dpack";
  assert.ok(fs.existsSync(packPath), "Pack file must exist");
  const pyCode = `
import json
from custom_components.neonplan3d.packs import verify_pack
with open("${packPath}", "rb") as f:
    data = json.load(f)
pack, manifest = verify_pack(data)
assert pack["id"] == "domolux.architectural_doors"
assert len(pack["items"]) == 2
ids = {it["id"] for it in pack["items"]}
assert "door_flush_concealed" in ids
assert "door_grand_pivot" in ids
print("VALID")
`;
  const out = execSync(`python3 -c '${pyCode}'`, { encoding: "utf8" }).trim();
  assert.equal(out, "VALID");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase_2_2_pack_integrity.test.ts`
Expected: FAIL with `AssertionError: Pack file must exist`.

- [ ] **Step 3: Remediate door JSONs and assemble signed pack**

Create `tools/assemble_phase_2_2_doors_pack.mjs`:
- Load `door_flush_concealed.json` and `door_grand_pivot.json`.
- Strip invalid `"finish": "metal"` tags (preserving `#c8a038` color, all 17 parts for concealed door, all 29 parts for pivot door).
- Package into `id: "domolux.architectural_doors"`, name: "Domolux Architectural Doors Collection".
- Canonically serialize and sign with Ed25519 publisher key `d08c59237e4f`.
- Output `domolux/dist/domolux_architectural_doors_2_2.fp3dpack`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tools/assemble_phase_2_2_doors_pack.mjs && node --test tests/phase_2_2_pack_integrity.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add domolux/source/phase_2_2/ tools/assemble_phase_2_2_doors_pack.mjs domolux/dist/domolux_architectural_doors_2_2.fp3dpack tests/phase_2_2_pack_integrity.test.ts
git commit -m "feat(domolux): assemble and sign Phase 2.2 architectural doors pack"
```

---

### Task 3: Vertical Slice A — Flush Concealed Door Integration & Wall Void Verification

**Files:**
- Modify: `frontend/src/viewer/openings.ts:240-360`
- Test: `tests/phase_2_2_flush_door_void.test.ts`

**Interfaces:**
- Consumes: `OpeningInfo`, `OpeningState`, `packItem()`, `fitParts()`, `splitBox()`.
- Produces: 17 parts rendered in `frames` buffer inside the genuine wall void.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/phase_2_2_flush_door_void.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { setPacks } from "../frontend/src/packs.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloor, type OpeningInfo } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";
import fs from "node:fs";

test("Phase 2.2 Slice A: Flush concealed door renders into opening without wall occlusion", () => {
  const packData = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packData]);

  const floor: Floor = {
    id: "f1",
    name: "EG",
    elevation: 0,
    height: 2.8,
    cut_height: 1.5,
    rooms: [
      { id: "r1", name: "Room", points: [[0, 0], [5, 0], [5, 5], [0, 5]], floor: "wood", ceiling: "white", color: null, wall: null }
    ],
    openings: [
      {
        id: "d1",
        room_id: "r1",
        edge: 0,
        offset: 2.5,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
        contact2: null,
        cover: null,
        contact: null,
        tilt: null,
      }
    ],
    furniture: [],
    placements: [],
    background: null,
    outdoor: [],
    ha_floor: null,
  };

  const geo = buildFloor(floor, { elevation: 0, height: 2.8, rooms: floor.rooms, openings: floor.openings, furniture: [], placements: [], background: null, outdoor: [], ha_floor: null });
  assert.equal(geo.openings.length, 1);
  const info = geo.openings[0];
  assert.equal(info.width, 1.0);

  const parts = buildOpeningParts(geo.openings, new Map([["d1", CLOSED]]), 99);
  const pos = parts.frames.getAttribute("position");
  assert.ok(pos.count > 0, "Frames buffer must contain door geometry");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase_2_2_flush_door_void.test.ts`
Expected: Fails or generates generic frame rather than pack assembly.

- [ ] **Step 3: Implement `buildPackDoorAssembly` in `frontend/src/viewer/openings.ts`**

In `frontend/src/viewer/openings.ts`:
- Import `packItem` from `../packs.ts` and `fitParts` from `../pack-scale.ts`.
- When `info.opening.pack ?? info.opening.pack_asset` is present, look up `packItem(packRef)`.
- If item found:
  - Calculate rough opening dimensions $W = info.width$, $H = info.top - info.sill$.
  - Calculate depth $D = item.size[1]$.
  - Call `fitParts(item, W, D, H)`.
  - For each part `p`:
    - Compute $(x_0, x_1, n_0, n_1, y_0, y_1)$ as defined in design spec.
    - Resolve part color (hex `#rrggbb` or palette role).
    - Call `splitBox(frames, tf, x0, x1, n0, n1, y0, y1, sideColor, topColor, cut, bucket)`.
  - Skip generic Zarge and generic leaf generation.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/phase_2_2_flush_door_void.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/viewer/openings.ts tests/phase_2_2_flush_door_void.test.ts
git commit -m "feat(openings): integrate pack-aware flush concealed door into opening voids"
```

---

### Task 4: Vertical Slice B — Grand Pivot Door Integration

**Files:**
- Modify: `frontend/src/viewer/openings.ts`
- Test: `tests/phase_2_2_pivot_door_void.test.ts`

**Interfaces:**
- Consumes: `door_grand_pivot` pack item (29 parts including `cyl` pivot hardware).
- Produces: Correctly positioned monumental pivot door in opening void.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/phase_2_2_pivot_door_void.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { setPacks } from "../frontend/src/packs.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloor } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";
import fs from "node:fs";

test("Phase 2.2 Slice B: Grand pivot door renders into opening void with pivot hardware", () => {
  const packData = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packData]);

  const floor: Floor = {
    id: "f1",
    name: "EG",
    elevation: 0,
    height: 3.2,
    cut_height: 1.5,
    rooms: [
      { id: "r1", name: "Grand Lobby", points: [[0, 0], [6, 0], [6, 6], [0, 6]], floor: "stone", ceiling: "white", color: null, wall: null }
    ],
    openings: [
      {
        id: "d_pivot",
        room_id: "r1",
        edge: 0,
        offset: 3.0,
        width: 1.4,
        height: 2.8,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "out",
        pack: "pack:domolux.architectural_doors:door_grand_pivot",
        contact2: null,
        cover: null,
        contact: null,
        tilt: null,
      }
    ],
    furniture: [],
    placements: [],
    background: null,
    outdoor: [],
    ha_floor: null,
  };

  const geo = buildFloor(floor, { elevation: 0, height: 3.2, rooms: floor.rooms, openings: floor.openings, furniture: [], placements: [], background: null, outdoor: [], ha_floor: null });
  assert.equal(geo.openings.length, 1);
  const info = geo.openings[0];
  assert.equal(info.width, 1.4);

  const parts = buildOpeningParts(geo.openings, new Map([["d_pivot", CLOSED]]), 99);
  const pos = parts.frames.getAttribute("position");
  // 29 parts generate a rich triangle count
  assert.ok(pos.count >= 200, `Expected rich geometry, got count ${pos.count}`);
});
```

- [ ] **Step 2: Run test to verify it fails or needs cylinder support**

Run: `node --test tests/phase_2_2_pivot_door_void.test.ts`
Expected: FAIL if cylinder shape or rotational hardware is unhandled.

- [ ] **Step 3: Ensure cylinder and rotational hardware are rendered cleanly**

In `openings.ts`:
Support `p.shape === "cyl"` in `buildPackDoorAssembly` (rendering polygonal cylinder approximation into `frames` via `tf`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/phase_2_2_pivot_door_void.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/viewer/openings.ts tests/phase_2_2_pivot_door_void.test.ts
git commit -m "feat(openings): integrate pack-aware grand pivot door with hardware support"
```

---

### Task 5: Fallback & Project Persistence Lifecycle

**Files:**
- Test: `tests/phase_2_2_lifecycle_and_fallback.test.ts`

**Interfaces:**
- Consumes: Project JSON serialization with pack-aware openings.
- Produces: Verified round-trip persistence and graceful degraded fallback.

- [ ] **Step 1: Write test for missing pack fallback and persistence round-trip**
- [ ] **Step 2: Run test and ensure it passes**
- [ ] **Step 3: Commit**

---

### Task 6: Live Viewer GPU Verification

**Files:**
- Create: `tools/verify_phase_2_2_viewer.mjs`
- Output: `artifacts/phase-2.2/candidate_concealed_door_viewer.png`
- Output: `artifacts/phase-2.2/candidate_pivot_door_viewer.png`

**Interfaces:**
- Consumes: Headed Chrome 149, Intel HD Graphics 520 GPU (`DISPLAY=:0`).
- Produces: Authentic viewer screenshots, draw call counts, 0 JS errors.

- [ ] **Step 1: Write and execute viewer acceptance script**
- [ ] **Step 2: Verify 0 console errors, 12 draw calls, clean void cutouts**
- [ ] **Step 3: Commit**

---

### Task 7: Build Budget, Guardrail CI & Regression Audit

- [ ] **Step 1: Run complete frontend unit tests (`npm test`) -> 748/748 PASS**
- [ ] **Step 2: Run all Phase 2.2 tests -> 100% PASS**
- [ ] **Step 3: Run `python3 tools/domolux_guard.py` -> 0 secret leaks, public keys intact**
- [ ] **Step 4: Check bundle size: `neonplan3d-3d.js` under 988,160 bytes**

---

### Task 8: Comprehensive Documentation Deliverables (A through K) and Handover

- [ ] **Step 1: Author Deliverables C through K in `docs/audits/phase_2_2/`**
- [ ] **Step 2: Verify git status on `feature/domolux-phase-2-2-pack-aware-openings`**
- [ ] **Step 3: Produce local commit and final Arabic acceptance report**
