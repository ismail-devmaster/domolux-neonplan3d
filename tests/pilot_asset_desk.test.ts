import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ASSET_PATH = join(process.cwd(), "domolux", "source", "pilot", "fur_exec_partner_desk.json");

test("Asset 01: fur_exec_partner_desk schema and architectural constraints", () => {
  assert.ok(existsSync(ASSET_PATH), "Asset source JSON must exist at " + ASSET_PATH);
  const data = JSON.parse(readFileSync(ASSET_PATH, "utf8"));

  assert.equal(data.format, "fp3dpack");
  assert.equal(data.version, 1);
  assert.ok(data.items && data.items.length === 1);

  const item = data.items[0];
  assert.equal(item.id, "fur_exec_partner_desk");
  assert.deepEqual(item.size, [2.0, 0.9, 0.76]);
  assert.equal(item.mount, "floor");
  assert.equal(item.surface, true);
  assert.equal(item.group, "office");
  assert.ok(item.room.includes("office"));

  // Check multilingual names
  assert.ok(item.name.en && item.name.de && item.name.ar);

  // Check parts count (spec: <= 35 parts)
  assert.ok(item.parts.length >= 15 && item.parts.length <= 35, `Part count ${item.parts.length} must be in [15..35]`);

  // Verify part coordinates and properties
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

  // Verify presence of leather blotter and brass accents
  const hasLeatherBlotter = item.parts.some(p => p.y >= 0.95 && p.color === "#18181c");
  assert.ok(hasLeatherBlotter, "Must include recessed leather blotter");

  const hasBrassAccent = item.parts.some(p => p.color === "#c8a038" || p.color === "metal");
  assert.ok(hasBrassAccent, "Must include brushed brass reveals or hardware");
});
