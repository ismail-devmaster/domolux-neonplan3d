import test from "node:test";
import assert from "node:assert/strict";
import type { Floor, Furniture } from "../frontend/src/model.ts";
import { buildFloorGeometry } from "../frontend/src/viewer/build.ts";
import { setPacks, type PackItem } from "../frontend/src/packs.ts";
import { buildOpeningParts } from "../frontend/src/viewer/openings.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";
import { readFileSync } from "node:fs";

test("Phase 2.3 RED Phase: Furniture and Pack Assemblies produce Batched PBR Geometry with UVs and Normals", () => {
  // Load pilot desk pack item
  const deskJson = JSON.parse(readFileSync("domolux/source/pilot/fur_exec_partner_desk.json", "utf8"));
  const deskItem: PackItem = deskJson.items[0];

  // Assign physical materials to components: wood parts to oak_smoked, brass parts to brass_brushed
  for (const part of deskItem.parts) {
    if (part.color === "#c8a038" || part.top === "#c8a038") {
      part.material = "brass_brushed";
    } else if (part.finish === "wood" || part.color?.startsWith("#28") || part.color?.startsWith("#20") || part.color?.startsWith("#23")) {
      part.material = "oak_smoked";
    }
  }

  // Register in packs
  setPacks([{
    format: "fp3dpack",
    version: 1,
    id: "domolux.fur_exec_partner_desk",
    name: "Executive Desk",
    publisher: "Domolux",
    release: 1,
    items: [deskItem],
  }]);

  const floor: Floor = {
    id: "floor_test",
    name: "Test Office",
    elevation: 0,
    height: 3.0,
    cut_height: 3.0,
    rooms: [
      {
        id: "room_office",
        name: "Executive Office",
        points: [[0, 0], [6, 0], [6, 6], [0, 6]],
        floor_material: "walnut_american",
      },
    ],
    furniture: [
      {
        id: "desk_1",
        type: "pack:domolux.fur_exec_partner_desk:fur_exec_partner_desk",
        x: 3.0,
        z: 3.0,
        rotation: 0,
        w: 2.0,
        d: 0.9,
        h: 0.76,
      },
    ],
    openings: [],
  };

  const geo = buildFloorGeometry(floor, 0.36, 0.15);
  assert.ok(geo, "Geometry built successfully");

  // In Presentation Tier, furniture geometry must have valid UVs and Normals, and Material Groups
  assert.ok(geo.furniture, "geo.furniture must exist for furniture batching");
  assert.ok(geo.furniture.hasAttribute("uv"), "geo.furniture must have UV coordinates");
  assert.ok(geo.furniture.hasAttribute("normal"), "geo.furniture must have Normal vectors");
  assert.ok(geo.furniture.groups.length >= 2, "geo.furniture must have multiple material groups");
  assert.ok(geo.furnitureMaterials?.includes("oak_smoked"), "oak_smoked must be in furniture materials");
  assert.ok(geo.furnitureMaterials?.includes("brass_brushed"), "brass_brushed must be in furniture materials");
});
