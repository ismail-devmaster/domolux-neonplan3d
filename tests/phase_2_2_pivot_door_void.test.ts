import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { setPacks } from "../frontend/src/packs.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloorGeometry } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";

test("Phase 2.2 Slice B: Grand pivot door renders into opening void with hardware and zero wall collision", () => {
  const packRaw = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packRaw]);

  // Construct a floor with an 8m wall and a grand pivot door at offset 4.0m (width 1.4m, height 2.8m)
  const floor: Floor = {
    id: "f1",
    name: "Ground Floor",
    elevation: 0,
    height: 3.2,
    cut_height: 1.5,
    rooms: [
      {
        id: "r1",
        name: "Grand Entrance Foyer",
        points: [[0, 0], [8, 0], [8, 6], [0, 6]],
        floor_material: "stone",
        color: null,
      } as any
    ],
    openings: [
      {
        id: "d_grand_pivot",
        room_id: "r1",
        edge: 0,
        offset: 4.0,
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

  const geo = buildFloorGeometry(floor, 0.36, 0.25);

  // 1. Verify OpeningInfo registration
  assert.equal(geo.openings.length, 1, "Must have exactly 1 opening");
  const info = geo.openings[0];
  assert.equal(info.width, 1.4);
  assert.equal(info.sill, 0.0);
  assert.equal(info.top, 2.8);
  assert.equal(info.opening.pack, "pack:domolux.architectural_doors:door_grand_pivot");

  // 2. Verify wall mesh void: opening span is [3.3, 4.7]
  const wallPositions = geo.walls.getAttribute("position");
  assert.ok(wallPositions && wallPositions.count > 0, "Wall mesh must exist");

  let trianglesInsideVoid = 0;
  for (let i = 0; i < wallPositions.count; i += 3) {
    const x0 = wallPositions.getX(i), y0 = wallPositions.getY(i), z0 = wallPositions.getZ(i);
    const x1 = wallPositions.getX(i + 1), y1 = wallPositions.getY(i + 1), z1 = wallPositions.getZ(i + 1);
    const x2 = wallPositions.getX(i + 2), y2 = wallPositions.getY(i + 2), z2 = wallPositions.getZ(i + 2);

    const midX = (x0 + x1 + x2) / 3;
    const midY = (y0 + y1 + y2) / 3;
    const midZ = (z0 + z1 + z2) / 3;

    // Void is x in [3.35, 4.65], y in [0.05, 2.75], z near 0
    if (midX > 3.35 && midX < 4.65 && midY > 0.05 && midY < 2.75 && Math.abs(midZ) < 0.3) {
      trianglesInsideVoid++;
    }
  }
  assert.equal(trianglesInsideVoid, 0, "Wall mesh must NOT contain triangles inside opening void");

  // 3. Verify door assembly geometry generation
  const parts = buildOpeningParts(geo.openings, new Map([["d_grand_pivot", CLOSED]]), 99);
  const framePos = parts.frames.getAttribute("position");
  assert.ok(framePos && framePos.count > 0, "Frames buffer must contain pivot door geometry");

  // 29 parts generate rich geometry (> 300 vertices)
  assert.ok(framePos.count >= 300, `Expected rich pivot door geometry, got vertex count ${framePos.count}`);

  // Check bounds
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < framePos.count; i++) {
    const x = framePos.getX(i);
    const y = framePos.getY(i);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  // Opening span along x is [3.3, 4.7]
  assert.ok(minX >= 3.25 && maxX <= 4.75, `Geometry X bounds [${minX}, ${maxX}] must align with opening [3.3, 4.7]`);
  assert.ok(minY >= -0.05 && maxY <= 2.85, `Geometry Y bounds [${minY}, ${maxY}] must align with opening height [0.0, 2.8]`);
});
