import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";
import { FINISH_ROLES } from "../frontend/src/finishes.ts";

const ROOT = process.cwd();
const PACK_PATH = join(ROOT, "domolux", "dist", "domolux_architectural_doors_2_2.fp3dpack");
const TRUSTED_KEYS: Record<string, string> = {
  "d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8="
};

function canonical(obj: unknown): string {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical((obj as Record<string, unknown>)[k])).join(",") + "}";
}

test("Phase 2.2: Architectural doors pack integrity and Ed25519 signature", () => {
  assert.ok(existsSync(PACK_PATH), "Pack file must exist at " + PACK_PATH);
  const rawText = readFileSync(PACK_PATH, "utf8");
  assert.ok(rawText.length < 1_000_000, "Pack must be under 1MB");

  const data = JSON.parse(rawText);
  assert.equal(data.payload.format, "fp3dpack");
  assert.equal(data.payload.version, 1);
  assert.equal(data.payload.id, "domolux.architectural_doors");
  assert.equal(data.signature.key, "d08c59237e4f");

  // Verify Ed25519 cryptographic signature
  const pubB64 = TRUSTED_KEYS[data.signature.key];
  assert.ok(pubB64, "Key ID must be registered");

  const pubKeyDer = Buffer.concat([
    Buffer.from("302a300506032b6570032100", "hex"),
    Buffer.from(pubB64, "base64"),
  ]);
  const pubKey = crypto.createPublicKey({ key: pubKeyDer, format: "der", type: "spki" });

  const canonBytes = Buffer.from(canonical(data.payload), "utf8");
  const sigBytes = Buffer.from(data.signature.sig, "base64");
  const isValid = crypto.verify(null, canonBytes, pubKey, sigBytes);
  assert.ok(isValid, "Ed25519 signature verification must PASS");

  // Verify items
  assert.equal(data.payload.items.length, 2, "Must contain exactly 2 door items");
  const items = data.payload.items;
  const concealed = items.find((it: any) => it.id === "door_flush_concealed");
  const pivot = items.find((it: any) => it.id === "door_grand_pivot");

  assert.ok(concealed, "door_flush_concealed must exist");
  assert.ok(pivot, "door_grand_pivot must exist");

  assert.equal(concealed.parts.length, 17, "Concealed door must retain 17 parts");
  assert.equal(pivot.parts.length, 29, "Grand pivot door must retain 29 parts");

  // Contract verification: Zero "metal" finish roles
  const validRoles = new Set(FINISH_ROLES);
  for (const it of [concealed, pivot]) {
    for (const p of it.parts) {
      if (p.finish !== undefined) {
        assert.ok(validRoles.has(p.finish), `Invalid finish role "${p.finish}" in ${it.id}`);
      }
    }
  }
});
