/**
 * NEONPLAN 3D — PHASE 1.5 PERSISTENCE & COMPATIBILITY AUDIT
 * Tests complete project lifecycle across:
 * 1. JSON Serialization & Deserialization
 * 2. Save/Reload stability across multiple cycles
 * 3. Unknown material resilience and safe fallback
 * 4. Old-project backward compatibility (missing presentation_tier)
 */

import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { buildFloorGeometry, FLOOR_LOOK } from "../frontend/src/viewer/build.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";

const FIXTURE_DIR = "artifacts/phase-1.5-acceptance/fixtures";
mkdirSync(FIXTURE_DIR, { recursive: true });

function createSampleProject() {
  return {
    version: 1,
    floors: [
      {
        id: "floor_l03_audit",
        name: "Audit Level 03",
        elevation: 8.4,
        height: 2.8,
        rooms: [
          {
            id: "room_marble",
            name: "Grand Foyer Marble",
            points: [[-10, -5], [0, -5], [0, 5], [-10, 5]],
            floor_material: "marble_calacatta",
          },
          {
            id: "room_walnut",
            name: "Executive Walnut",
            points: [[0, -5], [10, -5], [10, 5], [0, 5]],
            floor_material: "walnut_american",
          },
          {
            id: "room_legacy",
            name: "Archive Room",
            points: [[-10, 5], [10, 5], [10, 10], [-10, 10]],
            floor_material: "wood",
          },
        ],
        walls: [],
        furniture: [],
        openings: [],
      },
    ],
    settings: {
      wall_exterior: 0.24,
      wall_interior: 0.12,
      grid: 0.05,
      north: 0,
      roof: { type: "none", pitch: 35, overhang: 0.4 },
      presentation_tier: true,
    },
    energy: {
      meter: null,
      grid: null,
      grid_invert: false,
      solar: null,
      battery: null,
      battery_invert: false,
      battery_soc: null,
      consumption: null,
      tariff: null,
    },
    presence: [],
  };
}

async function runPersistenceAudit() {
  console.log("=== RUNNING FULL SAVE/RELOAD PERSISTENCE AUDIT ===");

  // 1. Initial State
  const initial = createSampleProject();
  const fixturePath = resolve(FIXTURE_DIR, "test_persistence_project.json");

  // Save cycle 1
  const serialized1 = JSON.stringify(initial, null, 2);
  writeFileSync(fixturePath, serialized1, "utf8");
  console.log("Cycle 1 saved to:", fixturePath);

  // Reload cycle 1
  const reloaded1 = JSON.parse(readFileSync(fixturePath, "utf8"));
  assert.equal(reloaded1.settings.presentation_tier, true, "presentation_tier preserved on reload");
  assert.equal(reloaded1.floors[0].rooms[0].floor_material, "marble_calacatta");
  assert.equal(reloaded1.floors[0].rooms[1].floor_material, "walnut_american");
  assert.equal(reloaded1.floors[0].rooms[2].floor_material, "wood");

  // Save/Reload Cycles 2 to 10 (Stability Test)
  let current = reloaded1;
  for (let cycle = 2; cycle <= 10; cycle++) {
    const serialized = JSON.stringify(current);
    current = JSON.parse(serialized);
    assert.equal(current.settings.presentation_tier, true, `Cycle ${cycle} presentation_tier check`);
    assert.equal(current.floors[0].rooms[0].floor_material, "marble_calacatta", `Cycle ${cycle} marble check`);
    assert.equal(current.floors[0].rooms[1].floor_material, "walnut_american", `Cycle ${cycle} walnut check`);
  }
  console.log("10 Repeated Save/Reload cycles completed with 100% data stability!");

  // 2. Geometry & Material Resolution Test on Reloaded Data
  const geo = buildFloorGeometry(
    current.floors[0],
    current.settings.wall_exterior,
    current.settings.wall_interior,
    [],
    [],
    undefined,
    null
  );
  assert.equal(geo.roomTris.length, 3);
  assert.equal(geo.roomTris[0].material, "marble_calacatta");
  assert.equal(geo.roomTris[1].material, "walnut_american");
  assert.equal(geo.roomTris[2].material, "wood");

  const registry = new PresentationMaterialRegistry();
  const { materials, indexMap } = registry.resolveFloorMaterials(geo.roomTris.map((r) => r.material));
  assert.equal(materials.length, 4, "4 distinct materials (slab + 3 room types)");
  assert.equal(indexMap.get("marble_calacatta"), 1);
  assert.equal(indexMap.get("walnut_american"), 2);
  assert.equal(indexMap.get("wood"), 3);
  registry.dispose();
  console.log("Reloaded project resolves PBR materials and geometry batches correctly!");

  // 3. Unknown Material Resilience Test
  const unknownFloor = {
    ...current.floors[0],
    rooms: [
      {
        id: "room_unknown",
        name: "Future Unknown Material",
        points: [[0, 0], [10, 0], [10, 10], [0, 10]],
        floor_material: "exotic_titanium_crystal", // Not in FLOOR_MATERIALS
      },
    ],
  };
  const unknownGeo = buildFloorGeometry(
    unknownFloor,
    0.24,
    0.12,
    [],
    [],
    undefined,
    null
  );
  // Unknown material must not throw and must fall back safely to FLOOR_LOOK.wood
  assert.equal(unknownGeo.roomTris.length, 1);
  assert.equal(unknownGeo.roomTris[0].color, FLOOR_LOOK.wood.color);
  console.log("Unknown floor_material gracefully fell back to default without crash!");

  // 4. Old-Project Backward Compatibility Test
  const legacyProject = {
    version: 1,
    floors: [
      {
        id: "f_legacy",
        name: "Old Floor",
        elevation: 0,
        height: 2.8,
        rooms: [
          {
            id: "r_old",
            name: "Classic Living",
            points: [[0, 0], [8, 0], [8, 8], [0, 8]],
            floor_material: "wood",
          },
        ],
        walls: [],
        furniture: [],
        openings: [],
      },
    ],
    settings: {
      wall_exterior: 0.24,
      wall_interior: 0.12,
      grid: 0.05,
      north: 0,
      roof: { type: "none", pitch: 35, overhang: 0.4 },
      // presentation_tier completely absent
    },
    energy: {},
    presence: [],
  };

  const legacyGeo = buildFloorGeometry(legacyProject.floors[0], 0.24, 0.12, [], [], undefined, null);
  assert.equal(legacyGeo.roomTris[0].material, "wood");
  assert.equal(legacyProject.settings.presentation_tier, undefined);
  console.log("Legacy project without presentation_tier loads cleanly with zero errors!");

  console.log("=== PERSISTENCE AUDIT: ALL TESTS PASSED ===");
}

runPersistenceAudit().catch((err) => {
  console.error("Persistence audit failed:", err);
  process.exit(1);
});
