import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { Opening } from "../frontend/src/model.ts";

const ROOT = process.cwd();
const SCHEMA_PY = join(ROOT, "custom_components", "neonplan3d", "schema.py");
const MODEL_TS = join(ROOT, "frontend", "src", "model.ts");

test("Phase 2.2: Python OPENING_SCHEMA defines pack and pack_asset optional fields", () => {
  assert.ok(existsSync(SCHEMA_PY), "schema.py must exist at " + SCHEMA_PY);
  const text = readFileSync(SCHEMA_PY, "utf8");

  // Extract OPENING_SCHEMA block
  const openingSchemaMatch = text.match(/OPENING_SCHEMA\s*=\s*vol\.Schema\(\s*\{([\s\S]*?)\}\s*,\s*extra=vol\.ALLOW_EXTRA/);
  assert.ok(openingSchemaMatch, "Must find OPENING_SCHEMA in schema.py");
  const block = openingSchemaMatch[1];

  // Verify vol.Optional("pack") and vol.Optional("pack_asset") are defined
  const hasPack = /vol\.Optional\("pack",\s*default=None\):\s*vol\.Any\(None,\s*vol\.All\(str,\s*vol\.Length\(max=96\)\)\)/.test(block);
  assert.ok(hasPack, "OPENING_SCHEMA must define vol.Optional('pack', default=None)");

  const hasPackAsset = /vol\.Optional\("pack_asset",\s*default=None\):\s*vol\.Any\(None,\s*vol\.All\(str,\s*vol\.Length\(max=96\)\)\)/.test(block);
  assert.ok(hasPackAsset, "OPENING_SCHEMA must define vol.Optional('pack_asset', default=None)");
});

test("Phase 2.2: TypeScript Opening interface defines pack and pack_asset properties", () => {
  assert.ok(existsSync(MODEL_TS), "model.ts must exist at " + MODEL_TS);
  const text = readFileSync(MODEL_TS, "utf8");

  const openingMatch = text.match(/export interface Opening \{([\s\S]*?)\n\}/);
  assert.ok(openingMatch, "Must find interface Opening in model.ts");
  const block = openingMatch[1];

  const hasPack = /pack\?:\s*string\s*\|\s*null;/.test(block);
  assert.ok(hasPack, "interface Opening must declare pack?: string | null;");

  const hasPackAsset = /pack_asset\?:\s*string\s*\|\s*null;/.test(block);
  assert.ok(hasPackAsset, "interface Opening must declare pack_asset?: string | null;");

  // Verify object type instantiation
  const op: Opening = {
    id: "op_test_type",
    room_id: "r1",
    edge: 0,
    offset: 1.5,
    width: 1.0,
    height: 2.4,
    sill: 0.0,
    type: "door",
    hinge: "left",
    leaves: 1,
    swing: "in",
    pack: "pack:domolux.architectural_doors:door_flush_concealed",
    pack_asset: "pack:domolux.architectural_doors:door_flush_concealed",
    contact2: null,
    cover: null,
    contact: null,
    tilt: null,
  };
  assert.equal(op.pack, "pack:domolux.architectural_doors:door_flush_concealed");
  assert.equal(op.pack_asset, "pack:domolux.architectural_doors:door_flush_concealed");
});
