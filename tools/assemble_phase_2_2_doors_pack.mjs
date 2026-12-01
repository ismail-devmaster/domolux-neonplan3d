#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "domolux", "source", "pilot");
const OUT_SRC_DIR = path.join(ROOT, "domolux", "source", "phase_2_2");
const DIST_DIR = path.join(ROOT, "domolux", "dist");
const OUT_PACK = path.join(DIST_DIR, "domolux_architectural_doors_2_2.fp3dpack");
const KEY_PATH = path.join(process.env.HOME || "", ".neonplan3d", "keys", "domolux-signing-key.pem");
const PUBLISHER_KEY_ID = "d08c59237e4f";

if (!fs.existsSync(OUT_SRC_DIR)) {
  fs.mkdirSync(OUT_SRC_DIR, { recursive: true });
}
if (!fs.existsSync(DIST_DIR)) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
}

function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
}

function remediateItem(item) {
  const parts = item.parts.map((p) => {
    const clean = { ...p };
    if (clean.finish === "metal") {
      delete clean.finish; // Path A: preserve explicit color "#c8a038" without unsupported role
    }
    return clean;
  });
  return { ...item, parts };
}

// 1. Load and remediate flush concealed door
const concealedRaw = JSON.parse(fs.readFileSync(path.join(SRC_DIR, "door_flush_concealed.json"), "utf8"));
const concealedItem = remediateItem(concealedRaw.items[0]);
console.log(`Concealed door: ${concealedItem.parts.length} parts, size [${concealedItem.size.join(", ")}]`);

// 2. Load and remediate grand pivot door
const pivotRaw = JSON.parse(fs.readFileSync(path.join(SRC_DIR, "door_grand_pivot.json"), "utf8"));
const pivotItem = remediateItem(pivotRaw.items[0]);
console.log(`Grand pivot door: ${pivotItem.parts.length} parts, size [${pivotItem.size.join(", ")}]`);

// Write remediated source files for Phase 2.2
fs.writeFileSync(path.join(OUT_SRC_DIR, "door_flush_concealed.json"), JSON.stringify(concealedItem, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_SRC_DIR, "door_grand_pivot.json"), JSON.stringify(pivotItem, null, 2), "utf8");

// 3. Assemble pack payload
const payload = {
  format: "fp3dpack",
  version: 1,
  id: "domolux.architectural_doors",
  name: "Domolux Architectural Doors Collection",
  publisher: "Domolux Studio",
  licensee: null,
  instance: null,
  description: "High-fidelity architectural door assemblies for native wall openings: minimalist flush concealed door and monumental grand pivot entrance door.",
  release: 1,
  features: ["openings", "doors"],
  items: [concealedItem, pivotItem]
};

// 4. Sign payload
if (!fs.existsSync(KEY_PATH)) {
  console.error("Signing key not found at:", KEY_PATH);
  process.exit(1);
}
const privateKeyPem = fs.readFileSync(KEY_PATH, "utf8");
const canonPayload = canonical(payload);
const canonBuffer = Buffer.from(canonPayload, "utf8");

const signatureBuffer = crypto.sign(null, canonBuffer, privateKeyPem);
const signatureB64 = signatureBuffer.toString("base64");

const fullPack = {
  payload,
  signature: {
    key: PUBLISHER_KEY_ID,
    sig: signatureB64,
  },
  pack: payload // for direct client usage
};

const packJson = JSON.stringify(fullPack, null, 2);
fs.writeFileSync(OUT_PACK, packJson, "utf8");
console.log(`Successfully assembled & signed pack: ${OUT_PACK} (${packJson.length} bytes)`);

// Output SHA-256
const hash = crypto.createHash("sha256").update(fs.readFileSync(OUT_PACK)).digest("hex");
console.log(`Pack SHA-256: ${hash}`);
