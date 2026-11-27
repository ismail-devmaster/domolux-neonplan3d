import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { FINISH_ROLES } from "../frontend/src/finishes.ts";

const ROOT = process.cwd();
const PACKS_PY = join(ROOT, "custom_components", "neonplan3d", "packs.py");
const DESK_SOURCE = join(ROOT, "domolux", "source", "pilot", "fur_exec_partner_desk.json");
const CANDIDATE_PACK = join(ROOT, "domolux", "dist", "domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack");

test("Phase 2.1.2: Backend and Frontend Finish-Role Contract Parity", () => {
  assert.ok(existsSync(PACKS_PY), "packs.py must exist at " + PACKS_PY);
  const packsPyText = readFileSync(PACKS_PY, "utf8");

  // Extract vol.Optional("finish"): vol.In([...]) from packs.py
  const match = packsPyText.match(/vol\.Optional\("finish"\):\s*vol\.In\(\[([^\]]+)\]\)/);
  assert.ok(match, "Must find finish role schema in packs.py");

  const pythonRoles = match[1]
    .split(",")
    .map((s) => s.trim().replace(/['"]/g, ""))
    .filter(Boolean);

  const tsRoles = [...FINISH_ROLES];

  // Assert exact parity between Python backend and TypeScript frontend
  assert.deepEqual(
    pythonRoles.sort(),
    tsRoles.sort(),
    `Contract mismatch: Python roles (${pythonRoles}) != TS roles (${tsRoles})`
  );
  assert.deepEqual(pythonRoles.sort(), ["body", "fabric", "front", "wood"]);
});

test("Phase 2.1.2: Asset Source Schema Compliance (No Unsupported 'metal' Finish)", () => {
  assert.ok(existsSync(DESK_SOURCE), "Desk source JSON must exist");
  const data = JSON.parse(readFileSync(DESK_SOURCE, "utf8"));
  assert.equal(data.items.length, 1);
  const desk = data.items[0];

  assert.equal(desk.id, "fur_exec_partner_desk");
  assert.deepEqual(desk.size, [2.0, 0.9, 0.76]);
  assert.equal(desk.parts.length, 28, "Desk must retain exactly 28 procedural parts");

  const validRoles = new Set(FINISH_ROLES);

  for (let i = 0; i < desk.parts.length; i++) {
    const p = desk.parts[i];
    if (p.finish !== undefined) {
      assert.ok(
        validRoles.has(p.finish),
        `Part ${i} has invalid finish role "${p.finish}". Valid roles are: ${[...validRoles].join(", ")}`
      );
    }
  }
});

test("Phase 2.1.2: Desk-Only Candidate Package Structure & Isolation", () => {
  if (!existsSync(CANDIDATE_PACK)) {
    // Before generation, this test checks existence
    assert.fail("Candidate pack not yet generated at " + CANDIDATE_PACK);
  }

  const raw = readFileSync(CANDIDATE_PACK, "utf8");
  assert.ok(raw.length < 1_000_000, "Pack must be under 1MB limit");
  const pack = JSON.parse(raw);

  assert.equal(pack.payload.format, "fp3dpack");
  assert.equal(pack.payload.version, 1);
  assert.equal(pack.payload.id, "domolux.foundation_desk_pilot");
  assert.equal(pack.payload.items.length, 1, "Candidate must contain ONLY 1 authorized asset");

  const item = pack.payload.items[0];
  assert.equal(item.id, "fur_exec_partner_desk");
  assert.deepEqual(item.size, [2.0, 0.9, 0.76]);
  assert.equal(item.parts.length, 28);

  // Assert NO door assets are present
  const itemIds = pack.payload.items.map((it: { id: string }) => it.id);
  assert.ok(!itemIds.includes("door_grand_pivot"), "Door prototypes must NOT be in desk-only RC");
  assert.ok(!itemIds.includes("door_flush_concealed"), "Door prototypes must NOT be in desk-only RC");
});
