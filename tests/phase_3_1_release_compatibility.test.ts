import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { compareVersions } from "../frontend/src/building-controller.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";

const ROOT = process.cwd();

test("Phase 3.1 Release: manifest.json bumped cleanly to >= 4.0.3 and > 4.0.2.2b1", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "custom_components/neonplan3d/manifest.json"), "utf8")
  );
  assert.ok(compareVersions(manifest.version, "4.0.3") >= 0, "manifest version must be >= 4.0.3");
  assert.ok(compareVersions(manifest.version, "4.0.2.2b1") > 0, "version must sort strictly newer than 4.0.2.2b1");
  assert.ok(compareVersions(manifest.version, "4.0.2") > 0, "version must sort strictly newer than 4.0.2");

  const mainBundle = fs.readFileSync(path.join(ROOT, "custom_components/neonplan3d/frontend/neonplan3d.js"), "utf8");
  assert.ok(
    mainBundle.includes(JSON.stringify(manifest.version)),
    `Built neonplan3d.js bundle must embed __FP3D_VERSION__ ${manifest.version}`
  );
});

test("Phase 3.1 Release: packs.py schema accepts category and material without weakening Ed25519 trust", () => {
  const packsPy = fs.readFileSync(path.join(ROOT, "custom_components/neonplan3d/packs.py"), "utf8");
  assert.ok(packsPy.includes('vol.Optional("material")'), "PART_SCHEMA must allow optional material");
  assert.ok(packsPy.includes('vol.Optional("category")'), "ITEM_SCHEMA must allow optional category");
  assert.ok(
    packsPy.includes('"d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8="'),
    "Trusted Domolux Studio public key must remain unaltered"
  );
});

test("Phase 3.1 Release: all 12 PBR PNG textures decode cleanly with 1024x1024 headers and parity", () => {
  const srcDir = path.join(ROOT, "frontend/src/textures");
  const builtDir = path.join(ROOT, "custom_components/neonplan3d/frontend/textures");
  const expectedFiles = [
    "brass_brushed_diffuse.png",
    "brass_brushed_normal.png",
    "brass_brushed_roughness.png",
    "calacatta_diffuse.png",
    "calacatta_normal.png",
    "calacatta_roughness.png",
    "oak_smoked_diffuse.png",
    "oak_smoked_normal.png",
    "oak_smoked_roughness.png",
    "walnut_diffuse.png",
    "walnut_normal.png",
    "walnut_roughness.png",
  ];

  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of expectedFiles) {
    const srcBuf = fs.readFileSync(path.join(srcDir, name));
    const builtBuf = fs.readFileSync(path.join(builtDir, name));
    assert.ok(builtBuf.subarray(0, 8).equals(PNG_SIG), `${name} must have valid PNG header`);
    const width = builtBuf.readUInt32BE(16);
    const height = builtBuf.readUInt32BE(20);
    assert.equal(width, 1024, `${name} width must be 1024`);
    assert.equal(height, 1024, `${name} height must be 1024`);
    const hSrc = crypto.createHash("sha256").update(srcBuf).digest("hex");
    const hBuilt = crypto.createHash("sha256").update(builtBuf).digest("hex");
    assert.equal(hBuilt, hSrc, `${name} built copy must match source SHA-256`);
  }

  const registry = new PresentationMaterialRegistry();
  for (const id of ["marble_calacatta", "walnut_american", "oak_smoked", "brass_brushed"]) {
    const mat = registry.getMaterial(id) as any;
    assert.ok(mat.map && mat.normalMap && mat.roughnessMap, `${id} must bind diffuse, normal, and roughness maps`);
  }
  registry.dispose();
});
