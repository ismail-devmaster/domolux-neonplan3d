import test from "node:test";
import assert from "node:assert/strict";
import { FINISH_ROLES } from "../frontend/src/finishes.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";
import type { PackPart } from "../frontend/src/packs.ts";
import { MeshStandardMaterial, MeshPhysicalMaterial, SRGBColorSpace, NoColorSpace } from "three";

test("Phase 2.3: Semantic Finish Roles maintain strict validation", () => {
  assert.deepEqual(
    [...FINISH_ROLES],
    ["wood", "fabric", "front", "body"],
    "Finish roles must strictly remain wood, fabric, front, body; 'metal' must not be added"
  );
  assert.ok(!FINISH_ROLES.includes("metal" as any), "'metal' is not a valid semantic finish role");
});

test("Phase 2.3: PackPart supports optional physical material reference", () => {
  const part: PackPart = {
    shape: "box",
    x: 0,
    z: 0,
    w: 1,
    d: 1,
    y: 0,
    h: 1,
    color: "#28201a",
    finish: "wood",
    material: "oak_smoked",
  };
  assert.equal(part.finish, "wood", "Semantic role preserved");
  assert.equal(part.material, "oak_smoked", "Physical material reference supported");
});

test("Phase 2.3: PresentationMaterialRegistry resolves shared PBR oak_smoked and brass_brushed", () => {
  const registry = new PresentationMaterialRegistry();

  const oak = registry.getMaterial("oak_smoked") as MeshStandardMaterial;
  assert.ok(oak, "oak_smoked material must resolve");
  assert.equal(oak.name, "pbr_smoked_oak");
  assert.equal(oak.roughness, 0.58);
  assert.equal(oak.metalness, 0.02);
  assert.ok(oak.map, "oak_smoked must have diffuse map");
  assert.equal(oak.map.colorSpace, SRGBColorSpace, "Diffuse map must be sRGB");
  assert.ok(oak.roughnessMap, "oak_smoked must have roughness map");
  assert.equal(oak.roughnessMap.colorSpace, NoColorSpace, "Roughness map must be linear");
  assert.ok(oak.normalMap, "oak_smoked must have normal map");
  assert.equal(oak.normalMap.colorSpace, NoColorSpace, "Normal map must be linear");

  const brass = registry.getMaterial("brass_brushed") as MeshStandardMaterial;
  assert.ok(brass, "brass_brushed material must resolve");
  assert.equal(brass.name, "pbr_brushed_brass");
  assert.equal(brass.roughness, 0.32);
  assert.equal(brass.metalness, 0.92, "Brushed brass must have physically authentic metallic response (>= 0.9)");
  assert.ok(brass.map, "brass_brushed must have diffuse map");
  assert.equal(brass.map.colorSpace, SRGBColorSpace);
  assert.ok(brass.roughnessMap, "brass_brushed must have roughness map");
  assert.equal(brass.roughnessMap.colorSpace, NoColorSpace);
  assert.ok(brass.normalMap, "brass_brushed must have normal map");
  assert.equal(brass.normalMap.colorSpace, NoColorSpace);

  // Identity reuse check
  const oak2 = registry.getMaterial("oak_smoked");
  assert.strictEqual(oak, oak2, "Repeated material requests must return identical shared instance");

  registry.dispose();
});
