import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { compareVersions } from "../frontend/src/building-controller.ts";

/**
 * Consolidated DOMOLUX release qualification for NeonPlan 3D v4.0.6 — the single release that carries
 * Phase 6 (landmark site), Phase 7 (Level 3 interior) and Phase 8 (exterior metamorphosis) — plus the
 * Phase 9 archviz commits that sit on top of them — into production.
 */
const ROOT = process.cwd();
const RELEASE_DIR = path.join(ROOT, "artifacts/domolux_headquarters/release");
const VERSION = "4.0.6";
const PREV_VERSION = "4.0.5";
const ZIP = path.join(RELEASE_DIR, `neonplan3d-${VERSION}.zip`);
const ZIP_PREV = path.join(RELEASE_DIR, `neonplan3d-${PREV_VERSION}.zip`);
const ZIP_HACS = path.join(RELEASE_DIR, "neonplan3d.zip");
const MANIFEST = path.join(RELEASE_DIR, `release_manifest_${VERSION}.json`);
const MANIFEST_PREV = path.join(RELEASE_DIR, `release_manifest_${PREV_VERSION}.json`);
const DISK_MANIFEST = path.join(ROOT, "custom_components/neonplan3d/manifest.json");
const GUARD = path.join(ROOT, "tools/domolux_guard.py");

function readZipEntry(zipPath: string, entryName: string): Buffer {
  return execFileSync("unzip", ["-p", zipPath, entryName], { maxBuffer: 30 * 1024 * 1024 });
}

test(`Consolidated Release ${VERSION}: archive, HACS zip and manifest match disk 1:1 without secrets`, () => {
  assert.ok(fs.existsSync(ZIP), `Release archive neonplan3d-${VERSION}.zip must exist`);
  assert.ok(fs.existsSync(ZIP_HACS), "HACS release artifact neonplan3d.zip must exist");
  assert.ok(fs.existsSync(MANIFEST), `release_manifest_${VERSION}.json must exist`);

  const zipBytes = fs.readFileSync(ZIP);
  const hacsBytes = fs.readFileSync(ZIP_HACS);
  assert.ok(zipBytes.equals(hacsBytes), `HACS neonplan3d.zip must be byte-identical to neonplan3d-${VERSION}.zip`);

  const zipSha = crypto.createHash("sha256").update(zipBytes).digest("hex");
  const relManifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  assert.equal(relManifest.release_version, VERSION);
  assert.equal(relManifest.archive_size_bytes, zipBytes.length);
  assert.equal(relManifest.archive_sha256, zipSha);
  assert.equal(relManifest.file_count, 96);

  const listing = execFileSync("unzip", ["-Z1", ZIP], { encoding: "utf8" }).trim().split("\n");
  assert.equal(listing.length, 96, "Release archive must contain exactly the 96 integration files");
  for (const f of listing) {
    assert.ok(!/(\.pem|\.key|\.env|deploy\.local|__pycache__|\.pyc)$/i.test(f), `Disallowed archive file: ${f}`);
  }

  // Every file recorded in the release manifest must match the archive byte for byte.
  for (const [name, rec] of Object.entries<{ size_bytes: number; sha256: string }>(relManifest.files)) {
    const buf = readZipEntry(ZIP, name);
    assert.equal(buf.length, rec.size_bytes, `Size mismatch for ${name}`);
    assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), rec.sha256, `SHA-256 mismatch for ${name}`);
  }
});

test(`Consolidated Release ${VERSION}: backend, guardrail, manifest and bundles all declare the same version`, () => {
  const disk = JSON.parse(fs.readFileSync(DISK_MANIFEST, "utf8"));
  assert.equal(disk.version, VERSION, "manifest.json must declare the release version");
  assert.ok(compareVersions(disk.version, PREV_VERSION) > 0, `${VERSION} must sort strictly newer than ${PREV_VERSION}`);

  const guard = fs.readFileSync(GUARD, "utf8");
  assert.ok(guard.includes(`EXPECTED_RELEASE_VERSION = "${VERSION}"`), "domolux_guard.py must expect the release version");

  const zipManifest = JSON.parse(readZipEntry(ZIP, "manifest.json").toString("utf8"));
  assert.equal(zipManifest.version, VERSION, "Archived manifest.json must declare the release version");
  assert.equal(zipManifest.domain, disk.domain);

  const mainText = readZipEntry(ZIP, "frontend/neonplan3d.js").toString("utf8");
  const editorText = readZipEntry(ZIP, "frontend/neonplan3d-editor.js").toString("utf8");
  assert.ok(mainText.includes(`"${VERSION}"`), `Compiled neonplan3d.js must embed __FP3D_VERSION__ ${VERSION}`);
  assert.ok(editorText.includes(`"${VERSION}"`), `Compiled neonplan3d-editor.js must embed __FP3D_VERSION__ ${VERSION}`);

  // Bundle hashes must have moved on from the Phase 7 release.
  const prev = JSON.parse(fs.readFileSync(MANIFEST_PREV, "utf8"));
  for (const f of ["frontend/neonplan3d.js", "frontend/neonplan3d-3d.js", "frontend/neonplan3d-editor.js"]) {
    const now = crypto.createHash("sha256").update(readZipEntry(ZIP, f)).digest("hex");
    assert.notEqual(now, prev.files[f].sha256, `${f} must differ from the ${PREV_VERSION} build`);
  }
  assert.ok(fs.existsSync(ZIP_PREV), `${PREV_VERSION} archive must stay available for regression comparison`);
});

test(`Consolidated Release ${VERSION}: Phase 6 landmark architecture is fully preserved`, () => {
  const viewer = readZipEntry(ZIP, "frontend/neonplan3d-3d.js").toString("utf8");
  const main = readZipEntry(ZIP, "frontend/neonplan3d.js").toString("utf8");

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
    "PCFSoftShadowMap",
  ]) {
    assert.ok(viewer.includes(marker), `Viewer bundle is missing Phase 6 marker: ${marker}`);
  }
  assert.ok(main.includes("landmark_site"), "Panel bundle must keep the landmark site presentation logic");
});

test(`Consolidated Release ${VERSION}: all 14 Phase 7 variants and the auto-cozy default are preserved`, () => {
  const viewer = readZipEntry(ZIP, "frontend/neonplan3d-3d.js").toString("utf8");
  const main = readZipEntry(ZIP, "frontend/neonplan3d.js").toString("utf8");

  for (const v of [
    "dev_dual", "ceo_command", "reception", "boardroom", "service_cart", "iot_bench",
    "server_rack", "smart_locker", "espresso", "whiteboard", "pegboard", "art", "mirror", "daybed",
  ]) {
    assert.ok(viewer.includes(`==="${v}"`), `Viewer bundle is missing compiled Phase 7 variant: ${v}`);
  }
  assert.ok(viewer.includes("stairs_u"), "Viewer bundle must keep the solid stairs_u balustrade build");
  assert.ok(main.includes("landmark_site") && main.includes("cozy"), "Panel bundle must keep the auto-cozy landmark default");
  assert.ok(main.includes("presentation_tier"), "Panel bundle must keep the presentation_tier heuristic");
});

test(`Consolidated Release ${VERSION}: Phase 8 exterior metamorphosis is present alongside Phases 6 and 7`, () => {
  const viewer = readZipEntry(ZIP, "frontend/neonplan3d-3d.js").toString("utf8");
  const main = readZipEntry(ZIP, "frontend/neonplan3d.js").toString("utf8");

  // Phase 8 3D extruded tenant signage + directory totem (signage3d.ts, landmark-site.ts).
  for (const marker of ["DENTAL CLINIC", "POSITIVE AGENCY", "LAW FIRM", "totem", "champagne"]) {
    assert.ok(viewer.includes(marker), `Viewer bundle is missing Phase 8 signage marker: ${marker}`);
  }
  // Phase 8 stacked landmark default (panel.ts effectiveExplode) and the manual Exterior Shell toggle.
  assert.ok(main.includes("effectiveExplode"), "Panel bundle must keep the Phase 8 stacked landmark default");
  assert.ok(main.includes("exterior_shell"), "Panel bundle must keep the Phase 8 exterior shell toggle");
  // Phase 9 shell + procedural PBR materials ride in the same consolidated release.
  assert.ok(viewer.includes("domolux-exterior-shell"), "Viewer bundle must keep the dual-mode exterior shell");
  assert.ok(viewer.includes("domolux_l1_limestone"), "Viewer bundle must keep the procedural PBR material set");
});

test(`Consolidated Release ${VERSION}: trusted pack keys and Phase 2.4 signature verification stay intact`, () => {
  const packs = readZipEntry(ZIP, "packs.py").toString("utf8");
  assert.ok(packs.includes("d08c59237e4f"), "Domolux trusted key id must stay registered");
  for (const keyId of ["62863e45df5a", "867371cc70e6", "bdac241ae58b"]) {
    assert.ok(packs.includes(keyId), `Official publisher key ${keyId} must stay registered`);
  }
  const guardOut = execFileSync("python3", [path.join(ROOT, "tools/domolux_guard.py")], { encoding: "utf8" });
  assert.ok(guardOut.includes("All Domolux Guardrail Checks Passed"), "Domolux guardrail must pass");
});
