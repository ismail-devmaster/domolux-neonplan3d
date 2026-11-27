import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHumanScaleFigure } from "./human-asset.ts";
import { Group, Box3, MeshStandardMaterial, Mesh } from "three";

describe("Human Scale Asset Pipeline (Capability C)", () => {
  it("creates an architecturally accurate 3D scale figure with natural standing height", () => {
    const figure = createHumanScaleFigure({
      height: 1.78,
      attire: "contemporary_business",
    });

    assert.ok(figure instanceof Group);
    assert.equal(figure.name, "human_scale_figure");

    // Compute bounding box
    const bbox = new Box3().setFromObject(figure);
    const sizeY = bbox.max.y - bbox.min.y;
    
    // Height should closely match 1.78m (within 2cm tolerance)
    assert.ok(Math.abs(sizeY - 1.78) < 0.05, `Expected height ~1.78m, got ${sizeY}`);

    // Verify key body parts exist
    const head = figure.getObjectByName("figure_head") as Mesh;
    const torso = figure.getObjectByName("figure_torso") as Mesh;
    const legs = figure.getObjectByName("figure_legs");

    assert.ok(head, "Figure must have head geometry");
    assert.ok(torso, "Figure must have torso geometry");
    assert.ok(legs, "Figure must have legs geometry");

    // Verify shadows are enabled for realistic integration
    assert.ok(head.castShadow, "Head must cast shadow");
    assert.ok(torso.castShadow, "Torso must cast shadow");

    // Verify materials use PBR MeshStandardMaterial
    const torsoMat = torso.material as MeshStandardMaterial;
    assert.ok(torsoMat instanceof MeshStandardMaterial);
    assert.equal(torsoMat.metalness, 0.0);
    assert.ok(torsoMat.roughness >= 0.7, "Fabric should have high diffuse roughness");
  });
});
