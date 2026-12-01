#!/usr/bin/env node
/**
 * Verifies the DOMOLUX Headquarters pre-promotion migration package,
 * canonical signing payload, master building/backup parity, 12 PBR textures,
 * and (optionally via --signed-pack <file>) an externally signed .fp3dpack.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUB_KEY_ID = "d08c59237e4f";
const PUB_KEY_B64 = "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=";
const EXPECTED_CANON_SHA256 = "23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2";
const EXPECTED_CANON_BYTES = 51525;
const EXPECTED_PACK_SHA256 = "bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7";
const EXPECTED_PACK_BYTES = 228192;

function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return { size: buf.length, sha256: crypto.createHash("sha256").update(buf).digest("hex"), buf };
}

// 1. Verify frozen unsigned pack & canonical payload
const packPath = path.join(ROOT, "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack");
const packFile = sha256File(packPath);
assert.equal(packFile.size, EXPECTED_PACK_BYTES, "Archive byte size mismatch");
assert.equal(packFile.sha256, EXPECTED_PACK_SHA256, "Archive SHA-256 mismatch");

const packJson = JSON.parse(packFile.buf.toString("utf8"));
const canonPath = path.join(ROOT, "artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json");
const canonFile = sha256File(canonPath);
const computedCanon = Buffer.from(canonical(packJson.payload), "utf8");
assert.equal(canonFile.size, EXPECTED_CANON_BYTES, "Canonical payload byte size mismatch");
assert.equal(canonFile.sha256, EXPECTED_CANON_SHA256, "Canonical payload SHA-256 mismatch");
assert.ok(canonFile.buf.equals(computedCanon), "Canonical file differs from canonical(pack.payload)");

// 2. Verify 20 unique items & finish/material contracts
assert.equal(packJson.payload.items.length, 20, "Expected 20 unique items in pack");
const catalogIds = new Set(packJson.payload.items.map((it) => it.id));
assert.equal(catalogIds.size, 20, "Item IDs in pack must be unique");

const ALLOWED_FINISHES = new Set(["wood", "fabric", "front", "body"]);
const ALLOWED_MATERIALS = new Set(["oak_smoked", "walnut_american", "marble_calacatta", "brass_brushed"]);
for (const item of packJson.payload.items) {
  for (const part of item.parts) {
    if (part.finish !== undefined) assert.ok(ALLOWED_FINISHES.has(part.finish), `Invalid finish ${part.finish}`);
    if (part.material !== undefined) assert.ok(ALLOWED_MATERIALS.has(part.material), `Invalid material ${part.material}`);
  }
}

// 3. Verify master building & backup parity
const bldPath = path.join(ROOT, "artifacts/domolux_headquarters/domolux_hq_master_building.json");
const bakPath = path.join(ROOT, "artifacts/domolux_headquarters/domolux_hq_master_backup.json");
const bld = JSON.parse(fs.readFileSync(bldPath, "utf8"));
const bak = JSON.parse(fs.readFileSync(bakPath, "utf8"));
assert.equal(bak.format, "neonplan3d-backup");
assert.equal(bak.version, 2);
assert.equal(bak.plans.length, 1);
assert.deepEqual(bld, bak.plans[0].building, "Master building must match backup plan building");

const floors = bld.floors;
assert.equal(floors.length, 5);
const totalRooms = floors.reduce((s, f) => s + f.rooms.length, 0);
const totalOpenings = floors.reduce((s, f) => s + f.openings.length, 0);
const totalFurn = floors.reduce((s, f) => s + f.furniture.length, 0);
const totalOut = floors.reduce((s, f) => s + (f.outdoor || []).length, 0);
assert.equal(totalRooms, 37);
assert.equal(totalOpenings, 66);
assert.equal(totalFurn, 260);
assert.equal(totalOut, 11);

let sigPlacements = 0;
const usedSigIds = new Set();
for (const fl of floors) {
  for (const fu of fl.furniture) {
    if (fu.type?.startsWith("pack:domolux.signature_assets_phase_2_4:")) {
      const aid = fu.type.split(":").pop();
      assert.ok(catalogIds.has(aid), `Unresolved signature asset ID: ${aid}`);
      usedSigIds.add(aid);
      sigPlacements++;
    }
  }
}
assert.equal(usedSigIds.size, 20);
assert.equal(sigPlacements, 117);

// 4. Verify 12 PBR texture parity between src and built frontend
const srcTexDir = path.join(ROOT, "frontend/src/textures");
const bldTexDir = path.join(ROOT, "custom_components/neonplan3d/frontend/textures");
const texFiles = fs.readdirSync(srcTexDir).filter((f) => f.endsWith(".png")).sort();
assert.equal(texFiles.length, 12, "Expected 12 PBR PNG textures");
for (const f of texFiles) {
  const s = sha256File(path.join(srcTexDir, f));
  const b = sha256File(path.join(bldTexDir, f));
  assert.equal(s.sha256, b.sha256, `Texture hash mismatch for ${f}`);
}

// 5. Optional signed pack verification (--signed-pack <path>)
const idx = process.argv.indexOf("--signed-pack");
if (idx !== -1 && process.argv[idx + 1]) {
  const signedPath = path.resolve(process.argv[idx + 1]);
  const signed = JSON.parse(fs.readFileSync(signedPath, "utf8"));
  assert.equal(signed.signature?.key, PUB_KEY_ID, "Unexpected signing key ID");
  const signedCanon = Buffer.from(canonical(signed.payload), "utf8");
  const canonHash = crypto.createHash("sha256").update(signedCanon).digest("hex");
  assert.equal(canonHash, EXPECTED_CANON_SHA256, "Signed payload digest does not match frozen canonical payload");
  const pubKey = crypto.createPublicKey({
    key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(PUB_KEY_B64, "base64")]),
    format: "der",
    type: "spki",
  });
  const ok = crypto.verify(null, signedCanon, pubKey, Buffer.from(signed.signature.sig, "base64"));
  assert.ok(ok, "Ed25519 signature verification failed on --signed-pack");
  console.log(`SIGNED PACK VERIFIED: ${signedPath} (key=${PUB_KEY_ID}, payload_sha256=${canonHash})`);
} else {
  console.log("PRE-PROMOTION PACKAGE VERIFIED (unsigned source gate still BLOCKED_PENDING_EXTERNAL_AUTHORITY)");
}
