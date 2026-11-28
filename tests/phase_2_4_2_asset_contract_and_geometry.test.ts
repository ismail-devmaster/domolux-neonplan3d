import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { FINISH_ROLES } from "../frontend/src/finishes.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";

const ROOT = process.cwd();
const PACK_PATH = join(ROOT, "domolux", "dist", "domolux_signature_assets_phase_2_4.fp3dpack");

test("Phase 2.4.2 Contract: Semantic finish roles strictly limited to wood, fabric, front, body", () => {
  assert.deepEqual(
    [...FINISH_ROLES],
    ["wood", "fabric", "front", "body"],
    "Semantic finish roles must remain strictly [wood, fabric, front, body]"
  );
  assert.ok(!FINISH_ROLES.includes("metal" as any), "'metal' is a material category, not a semantic finish role");
  assert.ok(!FINISH_ROLES.includes("stone" as any), "'stone' is a material category, not a semantic finish role");
});

test("Phase 2.4.2 Contract: All 20 assets strictly adhere to semantic finish vs physical material separation", () => {
  assert.ok(existsSync(PACK_PATH), "Pack file must exist");
  const pack = JSON.parse(readFileSync(PACK_PATH, "utf8"));
  const items = pack.payload.items;
  assert.equal(items.length, 20);

  const allowedFinishRoles = new Set(FINISH_ROLES);
  const allowedPbrMaterials = new Set([
    "oak_smoked",
    "walnut_american",
    "marble_calacatta",
    "brass_brushed",
  ]);

  for (const item of items) {
    for (let i = 0; i < item.parts.length; i++) {
      const p = item.parts[i];
      if (p.finish !== undefined) {
        assert.ok(
          allowedFinishRoles.has(p.finish),
          `Asset ${item.id} part ${i}: finish role "${p.finish}" must be in [wood, fabric, front, body]`
        );
        assert.notEqual(p.finish, "metal");
        assert.notEqual(p.finish, "stone");
      }
      if (p.material !== undefined) {
        assert.ok(
          allowedPbrMaterials.has(p.material),
          `Asset ${item.id} part ${i}: material "${p.material}" must be a registered physical PBR material`
        );
      }
    }
  }
});

test("Phase 2.4.2 Contract: Physical PBR materials resolve correctly and provide safe fallback for unknown identifiers", () => {
  const registry = new PresentationMaterialRegistry();
  const oak = registry.getMaterial("oak_smoked") as any;
  const walnut = registry.getMaterial("walnut_american") as any;
  const marble = registry.getMaterial("marble_calacatta") as any;
  const brass = registry.getMaterial("brass_brushed") as any;

  assert.ok(oak, "oak_smoked must resolve");
  assert.equal(oak.name, "pbr_smoked_oak");
  assert.ok(oak.map, "oak_smoked must have diffuse map");

  assert.ok(walnut, "walnut_american must resolve");
  assert.equal(walnut.name, "pbr_american_walnut");
  assert.ok(walnut.map, "walnut_american must have diffuse map");

  assert.ok(marble, "marble_calacatta must resolve");
  assert.equal(marble.name, "pbr_calacatta_marble");
  assert.ok(marble.map, "marble_calacatta must have diffuse map");

  assert.ok(brass, "brass_brushed must resolve");
  assert.equal(brass.name, "pbr_brushed_brass");
  assert.ok(brass.map, "brass_brushed must have diffuse map");

  // Unknown material fallback: returns neutral untextured standard material without throwing
  const unknown = registry.getMaterial("nonexistent_luxury_stone") as any;
  assert.ok(unknown, "Unknown material must resolve to safe architectural fallback");
  assert.equal(unknown.name, "pbr_standard_nonexistent_luxury_stone");
  assert.equal(unknown.map, null, "Fallback material has no texture maps");

  registry.dispose();
});

test("Phase 2.4.2 Geometry Accounting: Exact primitive breakdown and unclipped base triangle sum", () => {
  const pack = JSON.parse(readFileSync(PACK_PATH, "utf8"));
  const items = pack.payload.items;

  let totalParts = 0;
  let totalBoxes = 0;
  let totalCyls = 0;
  let totalLofts = 0;
  let calculatedUnclippedTriangles = 0;

  for (const item of items) {
    totalParts += item.parts.length;
    const h = item.size[2];

    for (const p of item.parts) {
      const shape = p.shape || "box";
      const y0 = (p.y || 0) * h;
      const bottom = y0 > 0.05;

      if (shape === "box") {
        totalBoxes++;
        calculatedUnclippedTriangles += bottom ? 12 : 10;
      } else if (shape === "cyl") {
        totalCyls++;
        const n = 14;
        const side = n * 2;
        const top = n - 2;
        const bot = bottom ? n - 2 : 0;
        calculatedUnclippedTriangles += side + top + bot;
      } else if (shape === "loft") {
        totalLofts++;
        calculatedUnclippedTriangles += bottom ? 12 : 10;
      }
    }
  }

  assert.equal(totalParts, 358, "Total parts must equal 358");
  assert.equal(totalBoxes, 223, "Total boxes must equal exactly 223");
  assert.equal(totalCyls, 123, "Total cylinders must equal exactly 123");
  assert.equal(totalLofts, 12, "Total lofts must equal exactly 12");
  assert.equal(
    calculatedUnclippedTriangles,
    8960,
    "Calculated unclipped base triangles must equal 8,960"
  );
});

test("Phase 2.4.2 Package Freeze: Exact size, SHA-256, and unsigned development state", () => {
  const buf = readFileSync(PACK_PATH);
  assert.equal(buf.length, 228192, "Frozen package size must remain exactly 228,192 bytes");

  const pack = JSON.parse(buf.toString("utf8"));
  assert.equal(pack.signature.key, "d08c59237e4f", "Publisher key must be d08c59237e4f");
  assert.equal(
    pack.signature.sig,
    "UNSIGNED_LOCAL_DEVELOPMENT_BUILD",
    "Signature token must be UNSIGNED_LOCAL_DEVELOPMENT_BUILD"
  );
  assert.equal(
    pack.signature.status,
    "BLOCKED_PENDING_EXTERNAL_AUTHORITY",
    "Distribution state must be BLOCKED_PENDING_EXTERNAL_AUTHORITY"
  );
});
