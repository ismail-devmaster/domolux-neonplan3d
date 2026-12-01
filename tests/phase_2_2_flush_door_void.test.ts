import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { setPacks } from "../frontend/src/packs.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloorGeometry } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";

test("Phase 2.2 Slice A: Flush concealed door generates genuine wall void and assembly geometry", () => {
  const packRaw = JSON.parse(fs.readFileSync("domolux/dist/domolux_architectural_doors_2_2.fp3dpack", "utf8")).pack;
  setPacks([packRaw]);

  // Construct a floor with a 5m wall and an opening at offset 2.5m (width 1.0m, height 2.4m)
  const floor: Floor = {
    id: "f1",
    name: "Ground Floor",
    elevation: 0,
    height: 2.8,
    cut_height: 1.5,
    rooms: [
      {
        id: "r1",
        name: "Corridor",
        points: [[0, 0], [5, 0], [5, 4], [0, 4]],
        floor_material: "wood",
        color: null,
      } as any
    ],
    openings: [
      {
        id: "d_concealed",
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

  const geo = buildFloorGeometry(floor, 0.36, 0.15);

  // 1. Verify wall void creation: OpeningInfo is registered
  assert.equal(geo.openings.length, 1, "Must have exactly 1 opening");
  const info = geo.openings[0];
  assert.equal(info.width, 1.0);
  assert.equal(info.sill, 0.0);
  assert.equal(info.top, 2.4);
  assert.equal(info.opening.pack, "pack:domolux.architectural_doors:door_flush_concealed");

  // 2. Verify wall mesh geometry around void:
  // In the wall between x = 2.05 and x = 2.95 (inside the opening span [2.0, 3.0]),
  // there must be NO wall triangles between y = 0.05 and y = 2.35!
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

    // Void is x in [2.05, 2.95], y in [0.05, 2.35], z near wall (z near 0)
    if (midX > 2.05 && midX < 2.95 && midY > 0.05 && midY < 2.35 && Math.abs(midZ) < 0.25) {
      trianglesInsideVoid++;
    }
  }
  assert.equal(trianglesInsideVoid, 0, "Wall mesh must NOT contain triangles inside opening void (genuine void)");

  // 3. Verify door assembly geometry generation
  const parts = buildOpeningParts(geo.openings, new Map([["d_concealed", CLOSED]]), 99);
  const framePos = parts.frames.getAttribute("position");
  assert.ok(framePos && framePos.count > 0, "Frames buffer must contain door geometry");

  // 17 procedural boxes produce 17 * 12 = 204 triangles = 612 vertices
  assert.ok(framePos.count >= 200, `Expected rich door geometry, got vertex count ${framePos.count}`);

  // Check that geometry is placed within the opening bounding box
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < framePos.count; i++) {
    const x = framePos.getX(i);
    const y = framePos.getY(i);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  // Opening span along x is 2.0 to 3.0
  assert.ok(minX >= 1.95 && maxX <= 3.05, `Geometry X bounds [${minX}, ${maxX}] must align with opening [2.0, 3.0]`);
  assert.ok(minY >= -0.05 && maxY <= 2.45, `Geometry Y bounds [${minY}, ${maxY}] must align with opening height [0.0, 2.4]`);
});
