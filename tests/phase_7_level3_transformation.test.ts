import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { FURNITURE_SIZE, type Furniture } from "../frontend/src/model.ts";
import { pushFurniture, screenRect } from "../frontend/src/viewer/furniture.ts";
import { GeoBuffer, LineBuffer } from "../frontend/src/viewer/geo.ts";

const ROOT = process.cwd();
const P6_EXPORT = path.join(ROOT, "artifacts/domolux_headquarters/phase6/staging_pd5670f5a05_full_export.json");
const P7_EXPORT = path.join(ROOT, "artifacts/domolux_headquarters/phase7/staging_p519ad6c344_full_export.json");

function sha256(obj: unknown): string {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

function fakeFurn(type: Furniture["type"], variant: string | null = null): Furniture {
  const sz = FURNITURE_SIZE[type] ?? [1.0, 0.6, 0.8];
  return {
    id: `t_${type}_${variant ?? "base"}`,
    type,
    x: 0,
    z: 0,
    w: sz[0],
    d: sz[1],
    h: sz[2],
    rotation: 0,
    variant,
    finish: { wood: "#6D442B", fabric: "#9E4F32", front: "#EFEAE0", body: "#2B323D" },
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

test("Phase 7 variants build rich geometry cleanly without TV screen glow leakage", () => {
  const variants: Array<[Furniture["type"], string]> = [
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
    ["tv_wall", "whiteboard"],
    ["tv_wall", "pegboard"],
    ["tv_wall", "art"],
    ["tv_wall", "mirror"],
  ];

  for (const [type, variant] of variants) {
    const f = fakeFurn(type, variant);
    const baseBuf = new GeoBuffer();
    const baseLines = new LineBuffer();
    const baseShadow = new GeoBuffer();
    pushFurniture(baseBuf, baseLines, baseShadow, fakeFurn(type, null), 0, true);

    const varBuf = new GeoBuffer();
    const varLines = new LineBuffer();
    const varShadow = new GeoBuffer();
    pushFurniture(varBuf, varLines, varShadow, f, 0, true);

    assert.ok(varBuf.p.length > 0, `Expected non-empty geometry for ${type}:${variant}`);
    assert.ok(
      varBuf.p.length !== baseBuf.p.length || varBuf.p.some((v, i) => Math.abs(v - baseBuf.p[i]) > 1e-4) || varBuf.c.some((v, i) => Math.abs(v - baseBuf.c[i]) > 1e-4),
      `Expected ${type}:${variant} to produce distinct geometry or colors from default`
    );
    if (type === "tv_wall") {
      assert.equal(screenRect(f), null, `tv_wall:${variant} must not leak glowing TV screenRect`);
    }
  }

  // Verify default tv_wall keeps its TV screenRect
  assert.notEqual(screenRect(fakeFurn("tv_wall", null)), null, "Plain tv_wall must preserve TV screenRect");
});

test("Phase 7 Level 3 staging plan leaves Floors 1,2,4,5 and settings untouched and transforms all 8 L3 rooms", () => {
  assert.ok(fs.existsSync(P6_EXPORT), "Phase 6 staging export missing");
  assert.ok(fs.existsSync(P7_EXPORT), "Phase 7 staging export missing");

  const p6 = JSON.parse(fs.readFileSync(P6_EXPORT, "utf8")).building;
  const p7 = JSON.parse(fs.readFileSync(P7_EXPORT, "utf8")).building;

  for (const idx of [0, 1, 3, 4]) {
    assert.equal(sha256(p7.floors[idx]), sha256(p6.floors[idx]), `Floor index ${idx} must remain untouched in Phase 7`);
  }
  assert.equal(sha256(p7.settings), sha256(p6.settings), "building.settings must remain untouched in Phase 7");
  assert.equal(sha256(p7.energy), sha256(p6.energy), "building.energy must remain untouched in Phase 7");
  assert.equal(sha256(p7.presence), sha256(p6.presence), "building.presence must remain untouched in Phase 7");

  const f3 = p7.floors[2];
  assert.equal(f3.id, "floor_level_03_domolux");
  assert.equal(f3.rooms.length, 8);

  const primaryColors = f3.rooms.map((r: { wall_color: string }) => r.wall_color);
  assert.equal(new Set(primaryColors).size, 8, "All 8 Level 3 rooms must have distinct primary wall_color");

  const restSuite = f3.rooms.find((r: { id: string }) => r.id === "room_8xyhdtqp");
  assert.equal(restSuite.name, "Private Rest & Recharge Suite");
  assert.equal(restSuite.floor_material, "oak");

  // Every Level 3 item has explicit natural finish (no monochrome blue fallback)
  for (const item of f3.furniture) {
    assert.ok(item.finish && Object.keys(item.finish).length > 0, `Level 3 item ${item.id} must declare finish`);
  }

  // Phase 2.4 signature integrity across all 5 floors
  let sigCount = 0;
  const sigTypes = new Set<string>();
  for (const fl of p7.floors) {
    for (const it of fl.furniture) {
      if (typeof it.type === "string" && it.type.startsWith("pack:domolux.signature_assets_phase_2_4:")) {
        sigCount++;
        sigTypes.add(it.type);
      }
    }
  }
  assert.ok(sigCount >= 117, `Expected >= 117 Phase 2.4 signature placements, got ${sigCount}`);
  assert.equal(sigTypes.size, 20, "All 20 unique Phase 2.4 signature assets must remain present");
});
