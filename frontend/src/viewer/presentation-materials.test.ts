import assert from "node:assert/strict";
import { test } from "node:test";
import { MeshStandardMaterial } from "three";
import { PresentationMaterialRegistry } from "./presentation-materials.ts";

test("presentation material registry resolves oak_smoked and brass_brushed", () => {
  const registry = new PresentationMaterialRegistry();

  const oak = registry.getMaterial("oak_smoked") as MeshStandardMaterial;
  assert.ok(oak, "oak_smoked material must exist");
  assert.equal(oak.name, "pbr_smoked_oak");
  assert.ok(oak.roughness >= 0.5 && oak.roughness <= 0.7);

  const brass = registry.getMaterial("brass_brushed") as MeshStandardMaterial;
  assert.ok(brass, "brass_brushed material must exist");
  assert.equal(brass.name, "pbr_brushed_brass");
  assert.ok(brass.metalness >= 0.85);

  const resolved = registry.resolveFloorMaterials(["oak_smoked", "brass_brushed"]);
  assert.equal(resolved.materials.length, 3); // default_slab + 2
  assert.ok(resolved.indexMap.has("oak_smoked"));
  assert.ok(resolved.indexMap.has("brass_brushed"));

  registry.dispose();
});
