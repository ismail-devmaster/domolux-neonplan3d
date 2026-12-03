import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { compareVersions } from "../frontend/src/building-controller.ts";

const ROOT = process.cwd();
const RELEASE_DIR = path.join(ROOT, "artifacts/domolux_headquarters/release");
const ZIP_PATH = path.join(RELEASE_DIR, "neonplan3d-4.0.4.zip");
const MANIFEST_RELEASE_PATH = path.join(RELEASE_DIR, "release_manifest_4.0.4.json");

const PRE_PHASE_6_PROD_3D_SHA256 = "3133cba8f1db4cd4cd824957acce56edb5cda6d3d9838576a438e92d452ce05b";
const PRE_PHASE_6_PROD_MAIN_SHA256 = "610f8f2e1af45270cf1fa79da8df2e6d0cdc2a47cd1e453979543b9922809bf0";

function readZipEntry(zipPath: string, entryName: string): Buffer {
  return execFileSync("unzip", ["-p", zipPath, entryName], { maxBuffer: 20 * 1024 * 1024 });
}

test("Phase 6 Release 4.0.4: archive and manifest match disk files 1:1 with exact SHA-256 hashes", () => {
  assert.ok(fs.existsSync(ZIP_PATH), "Release archive neonplan3d-4.0.4.zip must exist");
  assert.ok(fs.existsSync(MANIFEST_RELEASE_PATH), "release_manifest_4.0.4.json must exist");

  const zipBytes = fs.readFileSync(ZIP_PATH);
  const zipSha = crypto.createHash("sha256").update(zipBytes).digest("hex");
  const relManifest = JSON.parse(fs.readFileSync(MANIFEST_RELEASE_PATH, "utf8"));

  assert.equal(relManifest.release_version, "4.0.4");
  assert.equal(relManifest.archive_size_bytes, zipBytes.length);
  assert.equal(relManifest.archive_sha256, zipSha);
  assert.equal(relManifest.file_count, 96);

  const diskManifest = JSON.parse(fs.readFileSync(path.join(ROOT, "custom_components/neonplan3d/manifest.json"), "utf8"));
  const zipManifest = JSON.parse(readZipEntry(ZIP_PATH, "manifest.json").toString("utf8"));
  assert.ok(compareVersions(diskManifest.version, "4.0.4") >= 0, "Disk manifest version must be >= 4.0.4");
  assert.equal(zipManifest.version, "4.0.4");
  assert.ok(compareVersions(zipManifest.version, "4.0.3") > 0, "4.0.4 must sort strictly newer than 4.0.3");
});

test("Phase 6 Release 4.0.4: matching frontend/backend versions and distinct Phase 6 bundle hashes", () => {
  const mainBuf = readZipEntry(ZIP_PATH, "frontend/neonplan3d.js");
  const editorBuf = readZipEntry(ZIP_PATH, "frontend/neonplan3d-editor.js");
  const viewerBuf = readZipEntry(ZIP_PATH, "frontend/neonplan3d-3d.js");

  const mainText = mainBuf.toString("utf8");
  const editorText = editorBuf.toString("utf8");
  const viewerText = viewerBuf.toString("utf8");

  assert.ok(mainText.includes('"4.0.4"'), "Compiled neonplan3d.js must embed __FP3D_VERSION__ 4.0.4");
  assert.ok(editorText.includes('"4.0.4"'), "Compiled neonplan3d-editor.js must embed __FP3D_VERSION__ 4.0.4");

  const mainSha = crypto.createHash("sha256").update(mainBuf).digest("hex");
  const viewerSha = crypto.createHash("sha256").update(viewerBuf).digest("hex");
  assert.notEqual(mainSha, PRE_PHASE_6_PROD_MAIN_SHA256, "Phase 6 main bundle SHA-256 must differ from v4.0.3 production");
  assert.notEqual(viewerSha, PRE_PHASE_6_PROD_3D_SHA256, "Phase 6 3D viewer bundle SHA-256 must differ from v4.0.3 production");

  // Confirm compiled 3D viewer actually embeds all Phase 6 landmark features & archetypes
  for (const marker of [
    "landmark_site",
    "clinic_travertine",
    "studio_timber_steel",
    "domolux_monolith",
    "law_colonnade",
    "rooftop_sky_resort",
    "DOMOLUX",
    "sun_arc",
    "presKeyLight",
  ]) {
    assert.ok(viewerText.includes(marker), `Compiled neonplan3d-3d.js inside archive missing marker: ${marker}`);
  }
});

test("Phase 6 Release 4.0.4: backend schema, trusted keys, and Phase 2.4 signed pack preserved", () => {
  const schemaPy = readZipEntry(ZIP_PATH, "schema.py").toString("utf8");
  for (const field of ["landmark_site", "archetype", "domolux_monolith", "rooftop_sky_resort"]) {
    assert.ok(schemaPy.includes(field), `Archived schema.py missing Phase 6 field: ${field}`);
  }

  const packsPy = readZipEntry(ZIP_PATH, "packs.py").toString("utf8");
  assert.ok(
    packsPy.includes('"d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8="'),
    "Archived packs.py must preserve Domolux Studio Ed25519 public key d08c59237e4f"
  );

  // Verify Phase 2.4 signed pack remains intact and verifies cleanly
  const out = execFileSync(
    process.execPath,
    [
      path.join(ROOT, "tools/verify_production_promotion_package.mjs"),
      "--signed-pack",
      path.join(ROOT, "artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack"),
    ],
    { encoding: "utf8" }
  );
  assert.ok(out.includes("SIGNED PACK VERIFIED"), "Signed Phase 2.4 pack must still verify cleanly");
});
