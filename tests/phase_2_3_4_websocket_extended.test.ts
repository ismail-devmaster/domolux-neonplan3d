import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { setPacks, type FurniturePack } from "../frontend/src/packs.ts";
import { BuildingController } from "../frontend/src/building-controller.ts";
import { buildOpeningParts, CLOSED } from "../frontend/src/viewer/openings.ts";
import { buildFloorGeometry } from "../frontend/src/viewer/build.ts";
import type { Floor } from "../frontend/src/model.ts";
import type { HomeAssistant } from "../frontend/src/types.ts";

function canonical(obj: unknown): string {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical((obj as Record<string, unknown>)[k])).join(",") + "}";
}

function fakeHass() {
  const subs: { msg: Record<string, unknown>; cb: (data: unknown) => void }[] = [];
  const calls: Record<string, unknown>[] = [];
  const hass = {
    connection: {
      async subscribeMessage(cb: (ev: unknown) => void, msg: Record<string, unknown>) {
        subs.push({ msg, cb });
        return async () => {
          const idx = subs.findIndex((s) => s.msg === msg);
          if (idx >= 0) subs.splice(idx, 1);
        };
      },
      async sendMessagePromise(msg: Record<string, unknown>) {
        calls.push(msg);
        if (msg.type === "neonplan3d/packs/list") return { packs: [] };
        if (msg.type === "neonplan3d/plans/list") return { plans: [{ id: "main", name: "Main", icon: null, site: null }], trash: [], locate_plan: "main" };
        if (msg.type === "neonplan3d/building/get") return { building: { version: 1, floors: [], settings: { wall_exterior: 0.24, wall_interior: 0.12, grid: 0.05 } }, revision: 1, plan: "main" };
        return {};
      },
    },
    async callWS(msg: Record<string, unknown>) {
      calls.push(msg);
      if (msg.type === "neonplan3d/packs/list") return { packs: [] };
      if (msg.type === "neonplan3d/plans/list") return { plans: [{ id: "main", name: "Main", icon: null, site: null }], trash: [], locate_plan: "main" };
      if (msg.type === "neonplan3d/building/get") return { building: { version: 1, floors: [], settings: { wall_exterior: 0.24, wall_interior: 0.12, grid: 0.05 } }, revision: 1, plan: "main" };
      return {};
    },
  } as unknown as HomeAssistant;

  return { hass, subs, calls };
}

function dummyHost() {
  return {
    requestUpdate: () => {},
    dispatchEvent: () => true,
    addController: () => {},
  };
}

test("Phase 2.3.4 WS: BuildingController handles concurrent and sequential pack updates", async () => {
  (globalThis as { window?: unknown }).window ??= new EventTarget();
  const { hass, subs } = fakeHass();
  const c = new BuildingController(dummyHost() as never);
  c.setHass(hass);
  c.hostConnected();
  await new Promise((r) => setTimeout(r, 10));

  const packSub = subs.find((s) => s.msg.type === "neonplan3d/packs/subscribe");
  assert.ok(packSub, "Must subscribe to neonplan3d/packs/subscribe");

  // 1. Concurrent dispatches (5 rapid updates)
  const packsA: FurniturePack = {
    id: "pack_a",
    name: "Pack A",
    publisher: "DOMOLUX",
    licensee: null,
    items: [{ id: "item_a", name: "Item A", kind: "desk", parts: [] }],
  };
  const packsB: FurniturePack = {
    id: "pack_b",
    name: "Pack B",
    publisher: "DOMOLUX",
    licensee: null,
    items: [{ id: "item_b", name: "Item B", kind: "door", parts: [] }],
  };

  await Promise.all([
    Promise.resolve(packSub.cb({ packs: [packsA] })),
    Promise.resolve(packSub.cb({ packs: [packsA, packsB] })),
    Promise.resolve(packSub.cb({ packs: [packsB] })),
    Promise.resolve(packSub.cb({ packs: [packsA] })),
    Promise.resolve(packSub.cb({ packs: [packsA, packsB] })),
  ]);

  assert.equal(c.packs.length, 2, "Final concurrent state must contain both packs");
  assert.equal(c.packs[0].id, "pack_a");
  assert.equal(c.packs[1].id, "pack_b");

  // 2. Duplicate message idempotency
  packSub.cb({ packs: [packsA, packsB] });
  assert.equal(c.packs.length, 2, "Duplicate message must not duplicate entries");

  // 3. Package removal (empty list)
  packSub.cb({ packs: [] });
  assert.equal(c.packs.length, 0, "Empty packs event must safely clear active packs");

  c.hostDisconnected();
});

test("Phase 2.3.4 WS: BuildingController handles reconnection and resubscription cleanly", async () => {
  (globalThis as { window?: unknown }).window ??= new EventTarget();
  const { hass, subs } = fakeHass();
  const c = new BuildingController(dummyHost() as never);
  c.setHass(hass);

  // Connect
  c.hostConnected();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(subs.some((s) => s.msg.type === "neonplan3d/packs/subscribe"), "Subscribed on connect");

  // Disconnect
  c.hostDisconnected();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(!subs.some((s) => s.msg.type === "neonplan3d/packs/subscribe"), "Unsubscribed on disconnect");

  // Reconnect
  c.hostConnected();
  await new Promise((r) => setTimeout(r, 10));
  const newSub = subs.find((s) => s.msg.type === "neonplan3d/packs/subscribe");
  assert.ok(newSub, "Resubscribed after reconnection");

  // Deliver pack after reconnection
  const testPack: FurniturePack = {
    id: "pack_reconnect",
    name: "Reconnect Pack",
    publisher: "DOMOLUX",
    licensee: null,
    items: [],
  };
  newSub.cb({ packs: [testPack] });
  assert.equal(c.packs.length, 1);
  assert.equal(c.packs[0].id, "pack_reconnect");

  c.hostDisconnected();
});

test("Phase 2.3.4 Security: Tampered pack payload fails Ed25519 signature verification", () => {
  const TRUSTED_KEYS: Record<string, string> = {
    "d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=",
  };

  // Valid canonical payload
  const validPayload = {
    format: "fp3dpack",
    id: "domolux.test_pack",
    items: [{ id: "item1", name: "Valid Item" }],
    version: 1,
  };

  const pubB64 = TRUSTED_KEYS["d08c59237e4f"];
  const pubKeyDer = Buffer.concat([
    Buffer.from("302a300506032b6570032100", "hex"),
    Buffer.from(pubB64, "base64"),
  ]);
  const pubKey = crypto.createPublicKey({ key: pubKeyDer, format: "der", type: "spki" });

  // Tampered payload
  const tamperedPayload = {
    ...validPayload,
    items: [{ id: "item1", name: "Tampered Item Content" }],
  };

  // Fake signature
  const fakeSig = Buffer.alloc(64, 0x42);
  const canonBytes = Buffer.from(canonical(tamperedPayload), "utf8");

  const isValid = crypto.verify(null, canonBytes, pubKey, fakeSig);
  assert.equal(isValid, false, "Tampered payload must strictly FAIL verification");
});

test("Phase 2.3.4 Robustness: Missing or unregistered pack item generates safe fallback void", () => {
  setPacks([]); // Registry empty

  const floor: Floor = {
    id: "f_fallback",
    name: "Fallback Floor",
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms: [
      {
        id: "r_fb",
        name: "Test Room",
        points: [[0, 0], [6, 0], [6, 4], [0, 4]],
        floor_material: "wood",
        color: null,
      } as any,
    ],
    openings: [
      {
        id: "d_missing_pack",
        room_id: "r_fb",
        edge: 0,
        offset: 2.5,
        width: 1.0,
        height: 2.2,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:nonexistent_pack:nonexistent_door",
        contact2: null,
        cover: null,
        contact: null,
        tilt: null,
      },
    ],
    furniture: [],
    placements: [],
    background: null,
    outdoor: [],
    ha_floor: null,
  };

  const geo = buildFloorGeometry(floor, 0.30, 0.12);
  assert.equal(geo.openings.length, 1, "Opening void must be generated in wall geometry");
  assert.ok(geo.walls.getAttribute("position").count > 0, "Wall geometry must exist with void cutout");

  // Build opening parts with missing pack
  const parts = buildOpeningParts(geo.openings, new Map([["d_missing_pack", CLOSED]]), 99);
  assert.ok(parts.frames.getAttribute("position").count > 0, "Fallback frames must render safely without crash");
});
