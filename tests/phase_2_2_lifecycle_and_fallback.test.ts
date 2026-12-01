import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { setPacks } from "../frontend/src/packs.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloorGeometry } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";

test("Phase 2.2 Task 5: Unresolved asset fallback preserves wall void without crashing", () => {
  setPacks([]); // No packs installed

  const floor: Floor = {
    id: "f1",
    name: "Ground Floor",
    elevation: 0,
    height: 2.8,
    cut_height: 1.5,
    rooms: [
      {
        id: "r1",
        name: "Room",
        points: [[0, 0], [6, 0], [6, 4], [0, 4]],
        floor_material: "wood",
        color: null,
      } as any
    ],
    openings: [
      {
        id: "d_unresolved",
        room_id: "r1",
        edge: 0,
        offset: 3.0,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:missing_pack:missing_door",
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

  const geo = buildFloorGeometry(floor, 0.36, 0.15);
  assert.equal(geo.openings.length, 1);

  // Must not throw and must generate standard fallback geometry
  assert.doesNotThrow(() => {
    const parts = buildOpeningParts(geo.openings, new Map([["d_unresolved", CLOSED]]), 99);
    assert.ok(parts.frames.getAttribute("position").count > 0, "Fallback frames must render");
  });
});

test("Phase 2.2 Task 5: Project round-trip persistence preserves pack opening references", () => {
  const packRaw = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packRaw]);

  const originalFloor: Floor = {
    id: "f_persist",
    name: "Luxury Suite",
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms: [
      {
        id: "r_suite",
        name: "Suite",
        points: [[0, 0], [10, 0], [10, 8], [0, 8]],
        floor_material: "wood",
        color: null,
      } as any
    ],
    openings: [
      {
        id: "door1",
        room_id: "r_suite",
        edge: 0,
        offset: 3.0,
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
      },
      {
        id: "door2",
        room_id: "r_suite",
        edge: 0,
        offset: 7.0,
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

  // 1. Serialize to JSON string
  const jsonStr = JSON.stringify(originalFloor);

  // 2. Deserialize from JSON string
  const reloadedFloor: Floor = JSON.parse(jsonStr);

  assert.equal(reloadedFloor.openings.length, 2);
  assert.equal(reloadedFloor.openings[0].pack, "pack:domolux.architectural_doors:door_flush_concealed");
  assert.equal(reloadedFloor.openings[1].pack, "pack:domolux.architectural_doors:door_grand_pivot");

  // 3. Reconstruct geometry from reloaded floor
  const geo = buildFloorGeometry(reloadedFloor, 0.36, 0.15);
  assert.equal(geo.openings.length, 2);

  const parts = buildOpeningParts(geo.openings, new Map(), 99);
  assert.ok(parts.frames.getAttribute("position").count > 500, "Both doors render rich geometry");
});

test("Phase 2.2 Task 5: Multiple adjacent openings retain intact intervening wall geometry", () => {
  const packRaw = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packRaw]);

  // Wall length 10m: Door at 2.5m (w=1.0m -> [2.0, 3.0]), Window at 7.0m (w=1.2m -> [6.4, 7.6])
  // Intervening wall between 3.0m and 6.4m must remain solid
  const floor: Floor = {
    id: "f_multi",
    name: "Multi-Opening Floor",
    elevation: 0,
    height: 2.8,
    cut_height: 1.5,
    rooms: [
      {
        id: "r1",
        name: "Hall",
        points: [[0, 0], [10, 0], [10, 5], [0, 5]],
        floor_material: "wood",
        color: null,
      } as any
    ],
    openings: [
      {
        id: "door_flush",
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
      },
      {
        id: "win_std",
        room_id: "r1",
        edge: 0,
        offset: 7.0,
        width: 1.2,
        height: 1.4,
        sill: 0.9,
        type: "window",
        hinge: "left",
        leaves: 1,
        swing: "in",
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

  const geo = buildFloorGeometry(floor, 0.36, 0.15);
  assert.equal(geo.openings.length, 2);

  // Check intervening wall solid at x in [4.0, 5.0]
  const wallPositions = geo.walls.getAttribute("position");
  let interveningWallTriangles = 0;
  for (let i = 0; i < wallPositions.count; i += 3) {
    const x0 = wallPositions.getX(i), y0 = wallPositions.getY(i);
    const x1 = wallPositions.getX(i + 1), y1 = wallPositions.getY(i + 1);
    const x2 = wallPositions.getX(i + 2), y2 = wallPositions.getY(i + 2);
    const midX = (x0 + x1 + x2) / 3;
    const midY = (y0 + y1 + y2) / 3;

    if (midX > 4.0 && midX < 5.0 && midY > 0.5 && midY < 2.0) {
      interveningWallTriangles++;
    }
  }
  assert.ok(interveningWallTriangles > 0, "Intervening wall between openings must remain solid");
});
