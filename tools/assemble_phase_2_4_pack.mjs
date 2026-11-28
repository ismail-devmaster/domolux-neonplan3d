#!/usr/bin/env node
/**
 * Assembles and packages the 20 DOMOLUX Phase 2.4 Signature Architectural Assets
 * into a portable .fp3dpack bundle.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "domolux", "source", "phase_2_4");
const DIST_DIR = path.join(ROOT, "domolux", "dist");
const OUT_PACK = path.join(DIST_DIR, "domolux_signature_assets_phase_2_4.fp3dpack");

if (!fs.existsSync(DIST_DIR)) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
}

function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
}

// 1. Load all 20 asset JSON files
const assetFiles = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith(".json")).sort();
console.log(`Discovered ${assetFiles.length} source asset files in ${SRC_DIR}`);

const items = [];
for (const file of assetFiles) {
  const filePath = path.join(SRC_DIR, file);
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const item = raw.items ? raw.items[0] : raw;
  items.push(item);
  console.log(`Loaded item: ${item.id} (${item.parts.length} parts, ${item.size.join("x")}m)`);
}

if (items.length !== 20) {
  console.error(`Error: Expected exactly 20 items, got ${items.length}`);
  process.exit(1);
}

// 2. Assemble canonical package payload
const payload = {
  format: "fp3dpack",
  version: 1,
  id: "domolux.signature_assets_phase_2_4",
  name: "Domolux Signature Architectural Asset Ecosystem (Phase 2.4)",
  publisher: "Domolux Studio",
  licensee: null,
  instance: null,
  description: "20 premium procedural architectural assets: signature architectural systems, built-in luxury cabinetry, architectural lighting, and biophilic installations.",
  release: 1,
  features: ["openings", "furniture", "lighting", "biophilic"],
  items
};

// 3. Assemble package structure (portable format)
const fullPack = {
  payload,
  signature: {
    key: "d08c59237e4f",
    status: "BLOCKED_PENDING_EXTERNAL_AUTHORITY",
    note: "Offline private key protection enforced; zero keys stored in repo."
  },
  pack: payload
};

const packJson = JSON.stringify(fullPack, null, 2);
fs.writeFileSync(OUT_PACK, packJson, "utf8");

const hash = crypto.createHash("sha256").update(fs.readFileSync(OUT_PACK)).digest("hex");
const stats = fs.statSync(OUT_PACK);

console.log("\n=======================================================");
console.log(`Successfully assembled package: ${OUT_PACK}`);
console.log(`Package Size: ${stats.size} bytes (${(stats.size / 1024).toFixed(2)} KB)`);
console.log(`Asset Count: ${items.length}`);
console.log(`Total Parts: ${items.reduce((acc, it) => acc + it.parts.length, 0)}`);
console.log(`SHA-256: ${hash}`);
console.log("=======================================================\n");

// Also export metadata for reports
const meta = {
  path: OUT_PACK,
  sizeBytes: stats.size,
  sha256: hash,
  itemCount: items.length,
  items: items.map((it) => ({
    id: it.id,
    name: it.name.en,
    parts: it.parts.length,
    size: it.size
  }))
};
fs.writeFileSync(path.join(ROOT, "artifacts", "phase-2.4", "pack_meta.json"), JSON.stringify(meta, null, 2), "utf8");
