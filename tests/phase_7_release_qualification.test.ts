import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { compareVersions } from "../frontend/src/building-controller.ts";
import { resolvePanelTheme } from "../frontend/src/looks.ts";
import { FURNITURE_SIZE, type Furniture } from "../frontend/src/model.ts";
import { pushFurniture, screenRect } from "../frontend/src/viewer/furniture.ts";
import { GeoBuffer, LineBuffer } from "../frontend/src/viewer/geo.ts";

const ROOT = process.cwd();
const RELEASE_DIR = path.join(ROOT, "artifacts/domolux_headquarters/release");
const ZIP_405 = path.join(RELEASE_DIR, "neonplan3d-4.0.5.zip");
const ZIP_HACS = path.join(RELEASE_DIR, "neonplan3d.zip");
const MANIFEST_405 = path.join(RELEASE_DIR, "release_manifest_4.0.5.json");
const MANIFEST_404 = path.join(RELEASE_DIR, "release_manifest_4.0.4.json");

function readZipEntry(zipPath: string, entryName: string): Buffer {
  return execFileSync("unzip", ["-p", zipPath, entryName], { maxBuffer: 20 * 1024 * 1024 });
}

function makeTestFurniture(type: Furniture["type"], variant: string | null = null, w?: number, d?: number, h?: number): Furniture {
  const sz = FURNITURE_SIZE[type] ?? [1.0, 0.6, 0.8];
  return {
    id: `test_${type}_${variant ?? "plain"}`,
    type,
    x: 0,
    z: 0,
    w: w ?? sz[0],
    d: d ?? sz[1],
    h: h ?? sz[2],
    rotation: 0,
    variant,
    finish: { wood: "#6D442B", fabric: "#9E4F32", front: "#F8FAFC", body: "#2B323D" },
    name: null,
    show_name: false,
    entity: null,
    secondary: null,
    control: null,
    light: null,
    lights: null,
    tilt_entity: null,
    lock: null,
    camera: null,
    screen: null,
    media: null,
    fan: null,
    cover_mode: null,
    mirror: false,
    y: null,
  } as unknown as Furniture;
}

test("Phase 7 Release 4.0.5: archive, HACS zip, and manifest match disk 1:1 without secrets", () => {
  assert.ok(fs.existsSync(ZIP_405), "Release archive neonplan3d-4.0.5.zip must exist");
  assert.ok(fs.existsSync(ZIP_HACS), "HACS release artifact neonplan3d.zip must exist");
  assert.ok(fs.existsSync(MANIFEST_405), "release_manifest_4.0.5.json must exist");

  const zipBytes = fs.readFileSync(ZIP_405);

  const zipSha = crypto.createHash("sha256").update(zipBytes).digest("hex");
  const relManifest = JSON.parse(fs.readFileSync(MANIFEST_405, "utf8"));
  assert.equal(relManifest.release_version, "4.0.5");
  assert.equal(relManifest.archive_size_bytes, zipBytes.length);
  assert.equal(relManifest.archive_sha256, zipSha);
  assert.equal(relManifest.file_count, 96);

  const diskManifest = JSON.parse(fs.readFileSync(path.join(ROOT, "custom_components/neonplan3d/manifest.json"), "utf8"));
  // The HACS mirror always tracks the newest prepared release archive.
  const currentZip = path.join(RELEASE_DIR, `neonplan3d-${diskManifest.version}.zip`);
  assert.ok(fs.existsSync(currentZip), `Current release archive neonplan3d-${diskManifest.version}.zip must exist`);
  assert.ok(
    fs.readFileSync(currentZip).equals(fs.readFileSync(ZIP_HACS)),
    "HACS neonplan3d.zip must be byte-identical to the current release archive",
  );

  const zipManifest = JSON.parse(readZipEntry(ZIP_405, "manifest.json").toString("utf8"));
  assert.equal(zipManifest.version, "4.0.5");
  // The disk manifest keeps moving forward with each release; 4.0.5 is the Phase 7 baseline this test qualifies.
  assert.ok(compareVersions(diskManifest.version, "4.0.5") >= 0, "Disk manifest version must be >= 4.0.5");
  assert.ok(compareVersions(zipManifest.version, "4.0.4") > 0, "4.0.5 must sort strictly newer than 4.0.4");

  const listing = execFileSync("unzip", ["-Z1", ZIP_405], { encoding: "utf8" }).trim().split("\n");
  assert.equal(listing.length, 96);
  for (const f of listing) {
    assert.ok(!/(\.pem|\.key|\.env|deploy\.local|__pycache__|\.pyc)$/i.test(f), `Disallowed archive file: ${f}`);
  }
});

test("Phase 7 Release 4.0.5: preserves all Phase 6 landmark features and embeds all 14 Phase 7 variants", () => {
  const m404 = JSON.parse(fs.readFileSync(MANIFEST_404, "utf8"));
  const mainBuf = readZipEntry(ZIP_405, "frontend/neonplan3d.js");
  const editorBuf = readZipEntry(ZIP_405, "frontend/neonplan3d-editor.js");
  const viewerBuf = readZipEntry(ZIP_405, "frontend/neonplan3d-3d.js");

  const mainText = mainBuf.toString("utf8");
  const editorText = editorBuf.toString("utf8");
  const viewerText = viewerBuf.toString("utf8");

  assert.ok(mainText.includes('"4.0.5"'), "Compiled neonplan3d.js must embed __FP3D_VERSION__ 4.0.5");
  assert.ok(editorText.includes('"4.0.5"'), "Compiled neonplan3d-editor.js must embed __FP3D_VERSION__ 4.0.5");
  assert.ok(mainText.includes("landmark_site") && mainText.includes("cozy"), "Compiled neonplan3d.js must include auto-cozy landmark logic");

  assert.notEqual(crypto.createHash("sha256").update(mainBuf).digest("hex"), m404.files["frontend/neonplan3d.js"].sha256);
  assert.notEqual(crypto.createHash("sha256").update(viewerBuf).digest("hex"), m404.files["frontend/neonplan3d-3d.js"].sha256);

  // Full Phase 6 landmark + 5-archetype retention markers inside neonplan3d-3d.js
  for (const phase6Marker of [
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
    assert.ok(viewerText.includes(phase6Marker), `Archived 4.0.5 viewer missing Phase 6 marker: ${phase6Marker}`);
  }

  // All 14 Phase 7 procedural variant branches compiled inside neonplan3d-3d.js
  for (const v of [
    "dev_dual", "ceo_command", "reception", "boardroom", "service_cart", "iot_bench",
    "server_rack", "smart_locker", "espresso", "whiteboard", "pegboard", "art", "mirror", "daybed",
  ]) {
    assert.ok(viewerText.includes(`==="${v}"`), `Archived 4.0.5 viewer missing compiled Phase 7 variant: ${v}`);
  }
});

test("Phase 7 variants: tv_wall avoids OLED fallback and specialized objects + stairs_u build intended geometry", () => {
  // 1. tv_wall variants must neither emit OLED screen glow nor match OLED TV geometry
  const plainTv = makeTestFurniture("tv_wall", null, 1.4, 0.06, 0.9);
  const tvBuf = new GeoBuffer();
  pushFurniture(tvBuf, new LineBuffer(), new GeoBuffer(), plainTv, 0, true);
  assert.notEqual(screenRect(plainTv), null, "Plain tv_wall retains screen glow rect");

  for (const tvVar of ["whiteboard", "pegboard", "art", "mirror"]) {
    const f = makeTestFurniture("tv_wall", tvVar, 1.4, 0.06, 0.9);
    assert.equal(screenRect(f), null, `tv_wall:${tvVar} must not emit glowing TV screen`);
    const buf = new GeoBuffer();
    pushFurniture(buf, new LineBuffer(), new GeoBuffer(), f, 0, true);
    assert.ok(buf.p.length > 0, `tv_wall:${tvVar} must produce triangles`);
    const identical =
      buf.p.length === tvBuf.p.length &&
      buf.p.every((val, idx) => Math.abs(val - tvBuf.p[idx]) < 1e-4) &&
      buf.c.every((val, idx) => Math.abs(val - tvBuf.c[idx]) < 1e-4);
    assert.ok(!identical, `tv_wall:${tvVar} must not fall back to OLED TV geometry`);
  }

  // 2. Specialized desk / table / tall_cabinet / kitchen / bed variants diverge from plain defaults
  const specialistSpecs: Array<[Furniture["type"], string]> = [
    ["desk", "dev_dual"],
    ["desk", "ceo_command"],
    ["desk", "reception"],
    ["table", "boardroom"],
    ["table", "service_cart"],
    ["table", "iot_bench"],
    ["tall_cabinet", "server_rack"],
    ["tall_cabinet", "smart_locker"],
    ["kitchen", "espresso"],
    ["bed", "daybed"],
  ];
  for (const [type, variant] of specialistSpecs) {
    const defBuf = new GeoBuffer();
    pushFurniture(defBuf, new LineBuffer(), new GeoBuffer(), makeTestFurniture(type, null), 0, true);
    const specBuf = new GeoBuffer();
    pushFurniture(specBuf, new LineBuffer(), new GeoBuffer(), makeTestFurniture(type, variant), 0, true);
    assert.ok(specBuf.p.length > 0);
    const identical =
      specBuf.p.length === defBuf.p.length &&
      specBuf.p.every((val, idx) => Math.abs(val - defBuf.p[idx]) < 1e-4);
    assert.ok(!identical, `${type}:${variant} must build distinct specialized geometry`);
  }

  // 3. stairs_u solid metal balustrades emit 3D triangle boxes above step height instead of only wireframe lines
  const stair = makeTestFurniture("stairs_u", null, 2.4, 2.6, 3.6);
  const stairBuf = new GeoBuffer();
  const stairLines = new LineBuffer();
  pushFurniture(stairBuf, stairLines, new GeoBuffer(), stair, 0, true);
  // Check that solid balustrade vertices rise strictly above stair flight height (e.g. 3.80m > 3.60m), rather than steps stopping at <= 3.60m
  let maxSolidY = 0;
  for (let i = 1; i < stairBuf.p.length; i += 3) {
    if (stairBuf.p[i] > maxSolidY) maxSolidY = stairBuf.p[i];
  }
  assert.ok(maxSolidY > stair.h + 0.1, `Expected solid stairs_u balustrade above ${stair.h}m, got maxSolidY=${maxSolidY.toFixed(2)}m`);
});

test("Phase 7 default presentation fix: landmarks default to cozy unless overridden", () => {
  assert.equal(resolvePanelTheme(false, "neon", { presentation_tier: true, landmark_site: true }), "cozy");
  assert.equal(resolvePanelTheme(true, "evening", { presentation_tier: true, landmark_site: true }), "evening");
  assert.equal(resolvePanelTheme(true, "neon", { presentation_tier: true, landmark_site: true }), "neon");
  assert.equal(resolvePanelTheme(false, "neon", { presentation_tier: true, landmark_site: false }), "neon");
  assert.equal(resolvePanelTheme(false, "neon", null), "neon");
});

test("Phase 7 Release 4.0.5: preserves schema, trusted Domolux key d08c59237e4f, and signed Phase 2.4 pack", () => {
  const packsPy = readZipEntry(ZIP_405, "packs.py").toString("utf8");
  assert.ok(packsPy.includes('"d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8="'));
  const out = execFileSync(
    process.execPath,
    [
      path.join(ROOT, "tools/verify_production_promotion_package.mjs"),
      "--signed-pack",
      path.join(ROOT, "artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack"),
    ],
    { encoding: "utf8" },
  );
  assert.ok(out.includes("SIGNED PACK VERIFIED"));
});
