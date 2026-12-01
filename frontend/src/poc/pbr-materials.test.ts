import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createCalacattaMarbleMaterial,
  createAmericanWalnutMaterial,
  createArchitecturalGlassMaterial,
  createBrushedBrassMaterial,
  createLimePlasterMaterial,
} from "./pbr-materials.ts";
import { buildArchitecturalEntrance } from "./architectural-entrance.ts";
import { MeshPhysicalMaterial, MeshStandardMaterial, Group } from "three";

describe("DOMOLUX PBR Material Laboratory", () => {
  it("Calacatta Italian marble has low roughness and high clearcoat specular", () => {
    const mat = createCalacattaMarbleMaterial();
    assert.ok(mat instanceof MeshPhysicalMaterial);
    assert.ok(mat.roughness >= 0.08 && mat.roughness <= 0.18, `roughness ${mat.roughness} out of bounds`);
    assert.ok(mat.clearcoat >= 0.85, `clearcoat ${mat.clearcoat} too low`);
    assert.ok(mat.clearcoatRoughness <= 0.15, `clearcoatRoughness ${mat.clearcoatRoughness} too high`);
    assert.equal(mat.metalness, 0.0);
  });

  it("American dark walnut material has open-grain roughness and zero metalness", () => {
    const mat = createAmericanWalnutMaterial();
    assert.ok(mat instanceof MeshStandardMaterial);
    assert.ok(mat.roughness >= 0.45 && mat.roughness <= 0.65, `roughness ${mat.roughness} out of bounds`);
    assert.equal(mat.metalness, 0.0);
  });

  it("Architectural glass material uses physical transmission and IOR 1.52", () => {
    const mat = createArchitecturalGlassMaterial();
    assert.ok(mat instanceof MeshPhysicalMaterial);
    assert.ok(mat.transmission >= 0.9, `transmission ${mat.transmission} too low`);
    assert.equal(mat.ior, 1.52);
    assert.ok(mat.transparent);
    assert.ok(mat.roughness <= 0.08);
  });

  it("Brushed brass architectural metal has high metalness and tuned roughness", () => {
    const mat = createBrushedBrassMaterial();
    assert.ok(mat instanceof MeshStandardMaterial);
    assert.ok(mat.metalness >= 0.9, `metalness ${mat.metalness} too low`);
    assert.ok(mat.roughness >= 0.20 && mat.roughness <= 0.35, `roughness ${mat.roughness} out of bounds`);
  });

  it("Fine architectural plaster wall material has matte roughness", () => {
    const mat = createLimePlasterMaterial();
    assert.ok(mat instanceof MeshStandardMaterial);
    assert.ok(mat.roughness >= 0.85 && mat.roughness <= 0.95);
    assert.equal(mat.metalness, 0.0);
  });
});

describe("Architectural Entrance Geometry (Capability A)", () => {
  it("builds a luxury double-door entrance with reveal casing, pull handles, and threshold", () => {
    const entrance = buildArchitecturalEntrance({
      width: 2.2,
      height: 2.7,
      jambDepth: 0.25,
      casingWidth: 0.09,
      casingReveal: 0.015,
      leaves: 2,
      leafThickness: 0.055,
      pullHandleHeight: 1.2,
    });

    assert.ok(entrance instanceof Group);
    assert.ok(entrance.children.length >= 5, "Entrance should contain casing, leaves, hardware, and threshold");
    
    // Check for pull handles
    const pullHandles = entrance.getObjectByName("pull_handles");
    assert.ok(pullHandles, "Entrance must contain architectural pull handles");

    // Check for flush threshold
    const threshold = entrance.getObjectByName("threshold");
    assert.ok(threshold, "Entrance must contain flush architectural threshold");

    // Check for beveled casing
    const casing = entrance.getObjectByName("casing");
    assert.ok(casing, "Entrance must contain articulated casing");
  });
});
