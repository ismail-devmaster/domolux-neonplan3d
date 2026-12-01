import assert from "node:assert/strict";
import test from "node:test";
import {
  disposeTextureCache,
  getTextureBasePath,
  loadPbrTexture,
  setTextureBasePath,
} from "./texture-loader.ts";

test("texture loader: default base path resolution and normalization", () => {
  // Reset cache
  disposeTextureCache();

  // Test custom setTextureBasePath with and without trailing slash
  setTextureBasePath("/neonplan3d_static/textures");
  assert.equal(getTextureBasePath(), "/neonplan3d_static/textures/");

  setTextureBasePath("http://example.com/custom_textures/");
  assert.equal(getTextureBasePath(), "http://example.com/custom_textures/");

  // Load a texture in headless environment
  const tex = loadPbrTexture("walnut_diffuse.png", { sRGB: true, repeat: [0.5, 0.5] });
  assert.ok(tex);
  assert.equal(tex.name, "walnut_diffuse.png");
  assert.equal(tex.repeat.x, 0.5);
  assert.equal(tex.repeat.y, 0.5);

  // Cached instance check
  const tex2 = loadPbrTexture("walnut_diffuse.png", { sRGB: true, repeat: [0.5, 0.5] });
  assert.strictEqual(tex, tex2);

  // Clean up
  disposeTextureCache();
});
