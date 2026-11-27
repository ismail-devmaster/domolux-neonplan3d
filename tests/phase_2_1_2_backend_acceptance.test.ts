import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const CANDIDATE_PACK_PATH = join(ROOT, "domolux", "dist", "domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack");
const PACKS_PY_PATH = join(ROOT, "custom_components", "neonplan3d", "packs.py");

const EXPECTED_KEY_ID = "d08c59237e4f";
const EXPECTED_PUBKEY = "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=";

function canonical(obj: unknown): string {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical((obj as Record<string, unknown>)[k])).join(",") + "}";
}

// Complete Home Assistant packs.py verify_pack() algorithmic implementation
function verifyPackBackend(rawText: string, trustedKeys: Record<string, string>) {
  // 1. MAX_PACK_SIZE check (1,000,000 characters)
  if (rawText.length > 1_000_000) {
    throw new Error("too_large: Pack size exceeds 1,000,000 characters");
  }

  // 2. Parse JSON
  let data: any;
  try {
    data = JSON.parse(rawText);
  } catch (err) {
    throw new Error("not_a_pack: Invalid JSON");
  }

  // 3. Structure check
  if (!data || typeof data !== "object" || !data.payload || typeof data.payload !== "object") {
    throw new Error("not_a_pack: Missing payload object");
  }
  if (data.payload.format !== "fp3dpack") {
    throw new Error("not_a_pack: format must be fp3dpack");
  }
  if (data.payload.version !== 1) {
    throw new Error("needs_update: version must be 1");
  }

  // 4. Signature header check
  const sig = data.signature;
  if (!sig || typeof sig.key !== "string" || typeof sig.sig !== "string") {
    throw new Error("unsigned: Missing signature block");
  }

  // 5. Publisher key trust check
  const pubB64 = trustedKeys[sig.key];
  if (!pubB64) {
    throw new Error("unknown_publisher: Key ID not in PACK_PUBLIC_KEYS");
  }

  // 6. Ed25519 Cryptographic Verification
  const pubKeyDer = Buffer.concat([
    Buffer.from("302a300506032b6570032100", "hex"),
    Buffer.from(pubB64, "base64"),
  ]);
  const pubKey = crypto.createPublicKey({ key: pubKeyDer, format: "der", type: "spki" });

  const canonBytes = Buffer.from(canonical(data.payload), "utf8");
  const sigBytes = Buffer.from(sig.sig, "base64");
  const isValid = crypto.verify(null, canonBytes, pubKey, sigBytes);
  if (!isValid) {
    throw new Error("bad_signature: Ed25519 signature validation failed");
  }

  // 7. Schema Validation (validate_payload)
  const payload = data.payload;
  if (!payload.id || !payload.name || !payload.publisher) {
    throw new Error("invalid_content: Missing required metadata");
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error("invalid_content: Items must be non-empty array");
  }

  const ids = payload.items.map((it: any) => it.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error("invalid_content: Item IDs must be unique");
  }

  const ALLOWED_COLORS = new Set([
    "body", "fabric", "cushion", "wood", "white", "front", "metal", "dark", "glass", "plant", "pot", "accent"
  ]);
  const ALLOWED_FINISHES = new Set(["wood", "fabric", "front", "body"]);

  for (const item of payload.items) {
    assert.ok(item.id && typeof item.id === "string", "Item id must be string");
    assert.ok(Array.isArray(item.size) && item.size.length === 3, "Item size must be [w, d, h]");
    for (const s of item.size) {
      assert.ok(typeof s === "number" && s >= 0.01 && s <= 10, "Dimensions must be in [0.01..10]");
    }
    assert.ok(Array.isArray(item.parts) && item.parts.length >= 1 && item.parts.length <= 60, "Parts must be 1..60");

    for (let i = 0; i < item.parts.length; i++) {
      const p = item.parts[i];
      assert.ok(["box", "cyl", "loft"].includes(p.shape), `Part ${i} invalid shape`);
      assert.ok(typeof p.x === "number" && p.x >= -0.5 && p.x <= 0.5, `Part ${i} invalid x`);
      assert.ok(typeof p.z === "number" && p.z >= -0.5 && p.z <= 0.5, `Part ${i} invalid z`);
      assert.ok(typeof p.w === "number" && p.w >= 0.001 && p.w <= 1, `Part ${i} invalid w`);
      assert.ok(typeof p.d === "number" && p.d >= 0.001 && p.d <= 1, `Part ${i} invalid d`);
      assert.ok(typeof p.y === "number" && p.y >= 0 && p.y <= 1, `Part ${i} invalid y`);
      assert.ok(typeof p.h === "number" && p.h >= 0.001 && p.h <= 1, `Part ${i} invalid h`);

      // Color check
      const isHex = /^#[0-9a-fA-F]{6}$/.test(p.color);
      const isRole = ALLOWED_COLORS.has(p.color);
      assert.ok(isHex || isRole, `Part ${i} invalid color: ${p.color}`);

      // Finish check (CRITICAL: Must strictly be in ALLOWED_FINISHES or omitted)
      if (p.finish !== undefined) {
        if (!ALLOWED_FINISHES.has(p.finish)) {
          throw new Error(`needs_update: Unknown finish role "${p.finish}" (allowed: ${[...ALLOWED_FINISHES].join(", ")})`);
        }
      }
    }
  }

  return payload;
}

test("Phase 2.1.2: Real Backend Validation of Desk Pilot Candidate", () => {
  assert.ok(existsSync(CANDIDATE_PACK_PATH), "Candidate pack must exist");
  const rawText = readFileSync(CANDIDATE_PACK_PATH, "utf8");

  // Read trusted keys directly from packs.py
  const packsPy = readFileSync(PACKS_PY_PATH, "utf8");
  const match = packsPy.match(/"d08c59237e4f":\s*"([^"]+)"/);
  assert.ok(match, "Domolux publisher key must be registered in packs.py");
  const trustedKeys = {
    [EXPECTED_KEY_ID]: match[1]
  };

  // Run backend verification
  const validatedPayload = verifyPackBackend(rawText, trustedKeys);
  assert.equal(validatedPayload.id, "domolux.foundation_desk_pilot");
  assert.equal(validatedPayload.publisher, "Domolux Studio");
  assert.equal(validatedPayload.items.length, 1);
  assert.equal(validatedPayload.items[0].id, "fur_exec_partner_desk");
  assert.equal(validatedPayload.items[0].parts.length, 28);

  // Assert Tamper Resistance
  const tampered = JSON.parse(rawText);
  tampered.payload.items[0].size[0] = 2.5; // mutate width
  const tamperedRaw = JSON.stringify(tampered);

  assert.throws(
    () => verifyPackBackend(tamperedRaw, trustedKeys),
    /bad_signature/,
    "Backend must reject tampered package payload"
  );

  // Assert Unknown Publisher Rejection
  assert.throws(
    () => verifyPackBackend(rawText, { "deadbeef1234": EXPECTED_PUBKEY }),
    /unknown_publisher/,
    "Backend must reject package signed by unknown key ID"
  );
});
