import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { FINISH_ROLES } from "../frontend/src/finishes.ts";

const ROOT = process.cwd();
const PACK_PATH = join(ROOT, "domolux", "dist", "domolux_signature_assets_phase_2_4.fp3dpack");
const INVENTORY_PATH = join(ROOT, "docs", "audits", "phase_2_4", "asset_inventory.json");

const EXPECTED_20_IDS = [
  "arch_glass_balustrade",
  "arch_fluted_wall_panel",
  "arch_cove_ceiling",
  "arch_wall_niche",
  "arch_column_cladding",
  "arch_slatted_divider",
  "builtin_waterfall_island",
  "builtin_pantry_cabinet",
  "builtin_double_vanity",
  "builtin_wardrobe_bay",
  "builtin_media_wall",
  "builtin_entry_console",
  "light_linear_channel",
  "light_magnetic_track",
  "light_pendant_cluster",
  "light_wall_washer_sconce",
  "bio_planter_bench",
  "bio_moss_acoustic_hex",
  "bio_indoor_tree_planter",
  "bio_architectural_partition",
];

test("Phase 2.4: Signature Asset Pack integrity, schema, and bundle constraints", () => {
  assert.ok(existsSync(PACK_PATH), `Pack file must exist at ${PACK_PATH}`);
  const rawText = readFileSync(PACK_PATH, "utf8");
  assert.ok(rawText.length < 1_000_000, "Pack bundle must remain under 1MB budget (actual: " + rawText.length + " bytes)");

  const pack = JSON.parse(rawText);
  assert.equal(pack.payload.format, "fp3dpack");
  assert.equal(pack.payload.version, 1);
  assert.equal(pack.payload.id, "domolux.signature_assets_phase_2_4");
  assert.equal(pack.payload.items.length, 20, "Pack must contain exactly 20 items");
  assert.ok(pack.signature, "Pack must have a signature field");

  const items = pack.payload.items;
  const itemIds = items.map((i: any) => i.id).sort();
  const expectedSorted = [...EXPECTED_20_IDS].sort();
  assert.deepEqual(itemIds, expectedSorted, "All 20 approved asset IDs must be present");
});

test("Phase 2.4: Asset geometry, strict unit bounding, and finish role conformance", () => {
  const rawText = readFileSync(PACK_PATH, "utf8");
  const pack = JSON.parse(rawText);
  const items = pack.payload.items;

  const validRoles = new Set(FINISH_ROLES);
  const validMaterials = new Set([
    "marble_calacatta",
    "walnut_american",
    "oak_smoked",
    "brass_brushed",
    "default",
  ]);

  let totalParts = 0;

  for (const item of items) {
    assert.ok(item.name && item.name.en, `${item.id} must have English name`);
    assert.ok(item.name.de, `${item.id} must have German name`);
    assert.ok(Array.isArray(item.size) && item.size.length === 3, `${item.id} size must be [w, d, h]`);
    assert.ok(item.size.every((d: number) => d > 0), `${item.id} dimensions must be positive`);
    assert.ok(Array.isArray(item.parts) && item.parts.length > 0, `${item.id} must have parts`);

    totalParts += item.parts.length;

    for (let pIdx = 0; pIdx < item.parts.length; pIdx++) {
      const p = item.parts[pIdx];

      // Coordinate bounds in normalized unit box
      assert.ok(p.w > 0, `${item.id} part ${pIdx}: w must be > 0`);
      assert.ok(p.d > 0, `${item.id} part ${pIdx}: d must be > 0`);
      assert.ok(p.h > 0, `${item.id} part ${pIdx}: h must be > 0`);

      const xMin = p.x - p.w / 2;
      const xMax = p.x + p.w / 2;
      const zMin = p.z - p.d / 2;
      const zMax = p.z + p.d / 2;
      const yMin = p.y;
      const yMax = p.y + p.h;

      assert.ok(xMin >= -0.5001, `${item.id} part ${pIdx}: xMin ${xMin} < -0.5`);
      assert.ok(xMax <= 0.5001, `${item.id} part ${pIdx}: xMax ${xMax} > 0.5`);
      assert.ok(zMin >= -0.5001, `${item.id} part ${pIdx}: zMin ${zMin} < -0.5`);
      assert.ok(zMax <= 0.5001, `${item.id} part ${pIdx}: zMax ${zMax} > 0.5`);
      assert.ok(yMin >= -0.0001, `${item.id} part ${pIdx}: yMin ${yMin} < 0.0`);
      assert.ok(yMax <= 1.0001, `${item.id} part ${pIdx}: yMax ${yMax} > 1.0`);

      // Finish role conformance
      if (p.finish !== undefined) {
        assert.ok(
          validRoles.has(p.finish),
          `${item.id} part ${pIdx}: finish "${p.finish}" must be in FINISH_ROLES`
        );
        assert.notEqual(p.finish, "metal", `${item.id} part ${pIdx}: "metal" is forbidden in standard FINISH_ROLES`);
      }

      // Material conformance
      if (p.material !== undefined) {
        assert.ok(
          validMaterials.has(p.material),
          `${item.id} part ${pIdx}: material "${p.material}" is not in valid PBR materials`
        );
      }
    }
  }

  assert.ok(totalParts >= 300, `Total parts count (${totalParts}) should reflect premium architectural fidelity`);
});

test("Phase 2.4: Zero collisions with existing repository asset inventory", () => {
  assert.ok(existsSync(INVENTORY_PATH), `Inventory file must exist at ${INVENTORY_PATH}`);
  const inventory = JSON.parse(readFileSync(INVENTORY_PATH, "utf8"));
  const existingList = Array.isArray(inventory) ? inventory : inventory.assets ?? [];
  const existingIds = new Set(existingList.map((a: any) => a.id));

  for (const id of EXPECTED_20_IDS) {
    assert.ok(
      !existingIds.has(id),
      `Collision detected: Phase 2.4 ID "${id}" already exists in repository baseline inventory!`
    );
  }
});
