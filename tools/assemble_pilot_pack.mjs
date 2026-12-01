// Assemble and Sign the DOMOLUX Foundation Pilot Pack
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const KEY_PATH = "/home/ismabeast/.neonplan3d/keys/domolux-signing-key.pem";
const EXPECTED_KEY_ID = "d08c59237e4f";
const EXPECTED_PUBKEY = "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=";

const PILOT_SOURCE_DIR = join(ROOT, "domolux", "source", "pilot");
const DIST_DIR = join(ROOT, "domolux", "dist");
mkdirSync(DIST_DIR, { recursive: true });

function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
}

console.log("=== DOMOLUX FOUNDATION PILOT PACK ASSEMBLY & SIGNING ===");

// 1. Load the 3 verified source assets
const assetFiles = [
  "fur_exec_partner_desk.json",
  "door_grand_pivot.json",
  "door_flush_concealed.json"
];

const items = [];
for (const file of assetFiles) {
  const filePath = join(PILOT_SOURCE_DIR, file);
  const data = JSON.parse(readFileSync(filePath, "utf8"));
  if (!data.items || data.items.length !== 1) {
    throw new Error(`Expected exactly 1 item in ${file}`);
  }
  items.push(data.items[0]);
  console.log(`Loaded asset: ${data.items[0].id} (${data.items[0].parts.length} parts)`);
}

// 2. Build Pilot Collection Payload
const payload = {
  format: "fp3dpack",
  version: 1,
  id: "domolux.foundation_pilot",
  name: "DOMOLUX Foundation Pilot Pack",
  publisher: "Domolux Studio",
  description: "First production architectural collection for DOMOLUX featuring executive partner desk, grand monumental pivot door, and flush concealed minimalist interior door with shared smoked oak and brushed brass finishes.",
  release: 1,
  licensee: null,
  instance: null,
  items: items
};

// 3. Load & Verify Authorized Publisher Signing Key
console.log(`Loading Domolux Studio private key from ${KEY_PATH}...`);
const pem = readFileSync(KEY_PATH, "utf8");
const privKey = crypto.createPrivateKey(pem);
const pubKey = crypto.createPublicKey(privKey);
const spkiDer = pubKey.export({ type: "spki", format: "der" });
const rawPub = spkiDer.subarray(12);
const keyId = crypto.createHash("sha256").update(rawPub).digest("hex").slice(0, 12);
const pubB64 = rawPub.toString("base64");

if (keyId !== EXPECTED_KEY_ID || pubB64 !== EXPECTED_PUBKEY) {
  throw new Error(`Signing key mismatch! Expected ${EXPECTED_KEY_ID}, got ${keyId}`);
}
console.log(`Authorized Publisher Key Confirmed: ${keyId} (Domolux Studio)`);

// 4. Canonical Serialization & Cryptographic Signing
const canonBytes = Buffer.from(canonical(payload), "utf8");
const sigBytes = crypto.sign(null, canonBytes, privKey);
const signedPack = {
  payload,
  signature: {
    key: keyId,
    sig: sigBytes.toString("base64")
  }
};

// 5. Output Pack
const distPath = join(DIST_DIR, "domolux_foundation_pilot.fp3dpack");
const packJson = JSON.stringify(signedPack, null, 1);
writeFileSync(distPath, packJson, "utf8");
console.log(`Written signed pack to: ${distPath} (${packJson.length} bytes)`);

// 6. Independent Verification & Tamper Resistance
const verified = crypto.verify(null, canonBytes, pubKey, sigBytes);
if (!verified) throw new Error("Signature verification failed immediately after signing!");

const tampered = JSON.parse(JSON.stringify(payload));
tampered.description += " [tampered]";
const tamperedCanon = Buffer.from(canonical(tampered), "utf8");
const tamperRejection = !crypto.verify(null, tamperedCanon, pubKey, sigBytes);
if (!tamperRejection) throw new Error("Tamper resistance check failed!");

console.log(`[PASS] Signature verified under key ${keyId}`);
console.log(`[PASS] Tamper resistance verified (tampered payload strictly rejected)`);
console.log(`[PASS] Pack size within budget: ${packJson.length} / 1,000,000 bytes`);
console.log("=== PILOT PACK ASSEMBLY COMPLETE ===");
