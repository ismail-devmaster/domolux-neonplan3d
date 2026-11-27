import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ASSET_PATH = join(process.cwd(), "domolux", "source", "pilot", "door_flush_concealed.json");

test("Asset 03: door_flush_concealed schema and architectural constraints", () => {
  assert.ok(existsSync(ASSET_PATH), "Asset source JSON must exist at " + ASSET_PATH);
  const data = JSON.parse(readFileSync(ASSET_PATH, "utf8"));

  assert.equal(data.format, "fp3dpack");
  assert.equal(data.version, 1);
  assert.ok(data.items && data.items.length === 1);

  const item = data.items[0];
  assert.equal(item.id, "door_flush_concealed");
  assert.deepEqual(item.size, [1.0, 0.15, 2.4]);
  assert.equal(item.mount, "floor");
  assert.equal(item.group, "door");
  assert.ok(item.room.includes("office") || item.room.includes("hall"));

  // Check multilingual names
  assert.ok(item.name.en && item.name.de && item.name.ar);

  // Check parts count (spec: <= 25 parts)
  assert.ok(item.parts.length >= 10 && item.parts.length <= 25, `Part count ${item.parts.length} must be in [10..25]`);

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

  // Verify flush coplanar leaf, shadow gap, and concealed magnetic latch pull
  const hasFlushLeaf = item.parts.some(p => p.h >= 0.95 && (p.finish === "wood" || p.color.includes("#")));
  assert.ok(hasFlushLeaf, "Must include flush full-height door leaf");

  const hasShadowGap = item.parts.some(p => (p.color === "#111114" || p.color === "dark") && p.w >= 0.95);
  assert.ok(hasShadowGap, "Must include recessed perimeter shadow gap frame");

  const hasConcealedLatch = item.parts.some(p => (p.color === "#c8a038" || p.finish === "metal") && p.fix === "wdh");
  assert.ok(hasConcealedLatch, "Must include brushed brass concealed edge latch or handle");
});
