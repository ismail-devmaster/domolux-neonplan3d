import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PACK_PATH = join(ROOT, "domolux", "dist", "domolux_foundation_pilot.fp3dpack");
const EXPECTED_KEY_ID = "d08c59237e4f";
const EXPECTED_PUBKEY = "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=";

function canonical(obj: unknown): string {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical((obj as Record<string, unknown>)[k])).join(",") + "}";
}

test("Pilot Pack Integrity & Cryptographic Security", () => {
  assert.ok(existsSync(PACK_PATH), "Pilot pack must exist at " + PACK_PATH);
  const rawText = readFileSync(PACK_PATH, "utf8");
  assert.ok(rawText.length < 1_000_000, `Pack size ${rawText.length} exceeds 1MB limit`);

  const pack = JSON.parse(rawText);
  assert.equal(pack.payload.format, "fp3dpack");
  assert.equal(pack.payload.version, 1);
  assert.equal(pack.payload.id, "domolux.foundation_pilot");
  assert.equal(pack.payload.publisher, "Domolux Studio");
  assert.equal(pack.payload.items.length, 3);

  const itemIds = pack.payload.items.map((it: { id: string }) => it.id);
  assert.deepEqual(itemIds, ["fur_exec_partner_desk", "door_grand_pivot", "door_flush_concealed"]);

  // Verify Signature Header
  assert.equal(pack.signature.key, EXPECTED_KEY_ID);
  assert.ok(pack.signature.sig, "Signature must be present");

  // Verify Ed25519 Cryptographic Authenticity
  const pubKeyDer = Buffer.concat([
    Buffer.from("302a300506032b6570032100", "hex"),
    Buffer.from(EXPECTED_PUBKEY, "base64"),
  ]);
  const pubKey = crypto.createPublicKey({ key: pubKeyDer, format: "der", type: "spki" });

  const canonBytes = Buffer.from(canonical(pack.payload), "utf8");
  const sigBytes = Buffer.from(pack.signature.sig, "base64");
  const valid = crypto.verify(null, canonBytes, pubKey, sigBytes);
  assert.equal(valid, true, "Ed25519 digital signature must be mathematically valid");

  // Verify Tamper Rejection
  const tampered = JSON.parse(JSON.stringify(pack.payload));
  tampered.description += " [tampered]";
  const tamperedCanon = Buffer.from(canonical(tampered), "utf8");
  const tamperPasses = crypto.verify(null, tamperedCanon, pubKey, sigBytes);
  assert.equal(tamperPasses, false, "Tampered payload must be rejected by Ed25519 signature");
});
