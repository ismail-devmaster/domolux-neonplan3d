import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ASSET_PATH = join(process.cwd(), "domolux", "source", "pilot", "door_grand_pivot.json");

test("Asset 02: door_grand_pivot schema and architectural constraints", () => {
  assert.ok(existsSync(ASSET_PATH), "Asset source JSON must exist at " + ASSET_PATH);
  const data = JSON.parse(readFileSync(ASSET_PATH, "utf8"));

  assert.equal(data.format, "fp3dpack");
  assert.equal(data.version, 1);
  assert.ok(data.items && data.items.length === 1);

  const item = data.items[0];
  assert.equal(item.id, "door_grand_pivot");
  assert.deepEqual(item.size, [1.4, 0.25, 2.8]);
  assert.equal(item.mount, "floor");
  assert.equal(item.group, "door");
  assert.ok(item.room.includes("hall") || item.room.includes("office"));

  // Check multilingual names
  assert.ok(item.name.en && item.name.de && item.name.ar);

  // Check parts count (spec: <= 45 parts)
  assert.ok(item.parts.length >= 15 && item.parts.length <= 45, `Part count ${item.parts.length} must be in [15..45]`);

  // Verify part coordinates
  for (let i = 0; i < item.parts.length; i++) {
    const p = item.parts[i];
    assert.ok(["box", "cyl", "loft"].includes(p.shape), `Part ${i} invalid shape`);
    assert.ok(p.x >= -0.5001 && p.x <= 0.5001, `Part ${i} x out of bounds`);
    assert.ok(p.z >= -0.5001 && p.z <= 0.5001, `Part ${i} z out of bounds`);
    assert.ok(p.w > 0 && p.w <= 1.0001, `Part ${i} w out of bounds`);
    assert.ok(p.d > 0 && p.d <= 1.0001, `Part ${i} d out of bounds`);
    assert.ok(p.y >= -0.0001 && p.y <= 1.0001, `Part ${i} y out of bounds`);
    assert.ok(p.h > 0 && p.h <= 1.0001, `Part ${i} h out of bounds`);
  }

  // Verify monumental leaf, pivot hardware, and brass pull bar
  const hasDoorLeaf = item.parts.some(p => p.h >= 0.90 && (p.finish === "wood" || p.color.includes("#")));
  assert.ok(hasDoorLeaf, "Must include tall monumental door leaf");

  const hasBrassPull = item.parts.some(p => p.h >= 0.60 && (p.color === "#c8a038" || p.finish === "metal"));
  assert.ok(hasBrassPull, "Must include full-height architectural pull handle");

  const hasPivotHardware = item.parts.some(p => (p.shape === "cyl" || p.shape === "box") && p.y <= 0.05 && (p.color === "#c8a038" || p.finish === "metal"));
  assert.ok(hasPivotHardware, "Must include bottom pivot floor hinge plate");
});
