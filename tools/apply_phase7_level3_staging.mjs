#!/usr/bin/env node
/**
 * Phase 7 — Level 3 ("DOMOLUX") Flagship Interior Transformation
 *
 * Strictly modifies ONLY floors[2] ("floor_level_03_domolux") on the isolated
 * staging Phase 7 plan (default: p519ad6c344 at http://127.0.0.1:8125).
 * Floors 0, 1, 3, 4, building.settings, energy, presence, and pd5670f5a05
 * remain 100% untouched. Production Home Assistant is never contacted.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_WS = HA_BASE.replace(/^http/, "ws") + "/api/websocket";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const TARGET_PLAN = process.env.PHASE7_PLAN_ID || "p519ad6c344";
const BASELINE_PATH = path.resolve("artifacts/domolux_headquarters/phase6/staging_pd5670f5a05_full_export.json");
const OUT_DIR = path.resolve("artifacts/domolux_headquarters/phase7");
fs.mkdirSync(OUT_DIR, { recursive: true });

if (HA_BASE.includes("192.168.100.92")) {
  throw new Error("ABORT: Phase 7 staging script must NEVER target production 192.168.100.92");
}

function sha256(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

async function obtainAccessToken() {
  const flow = await (await fetch(`${HA_BASE}/auth/login_flow`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_id: `${HA_BASE}/`, handler: ["homeassistant", null], redirect_uri: `${HA_BASE}/` }),
  })).json();
  const sub = await (await fetch(`${HA_BASE}/auth/login_flow/${flow.flow_id}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_id: `${HA_BASE}/`, username: HA_USER, password: HA_PASS }),
  })).json();
  assert.equal(sub.type, "create_entry", "Staging HA authentication failed");
  return await (await fetch(`${HA_BASE}/auth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code: sub.result, client_id: `${HA_BASE}/` }).toString(),
  })).json();
}

async function connectWS(accessToken) {
  const ws = new WebSocket(HA_WS);
  let nextId = 1;
  const pending = new Map();
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error("WS connect timeout")), 15000);
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === "auth_required") ws.send(JSON.stringify({ type: "auth", access_token: accessToken }));
      else if (m.type === "auth_ok") { clearTimeout(t); res(); }
      else if (m.type === "auth_invalid") { clearTimeout(t); rej(new Error(m.message)); }
      else if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        if (m.success) p.res(m.result);
        else p.rej(new Error(`${m.error?.code}: ${m.error?.message}`));
      }
    };
    ws.onerror = (e) => { clearTimeout(t); rej(e); };
  });
  const call = (type, payload = {}) => new Promise((res, rej) => {
    const id = nextId++;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, type, ...payload }));
  });
  return { ws, call };
}

function makeItem(template, overrides) {
  return {
    ...structuredClone(template),
    ...overrides,
  };
}

function aabbOf(it) {
  const rad = ((it.rotation || 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(rad));
  const s = Math.abs(Math.sin(rad));
  const hw = (it.w * c + it.d * s) / 2;
  const hd = (it.w * s + it.d * c) / 2;
  return {
    x0: it.x - hw,
    x1: it.x + hw,
    z0: it.z - hd,
    z1: it.z + hd,
  };
}

function pointInPoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i];
    const [xj, zj] = pts[j];
    const intersect = (zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function polyBounds(pts) {
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

function openingWorldPose(room, op) {
  const pts = room.points;
  const a = pts[op.edge];
  const b = pts[(op.edge + 1) % pts.length];
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const ux = dx / len;
  const uz = dz / len;
  // Polygon winding check for inward normal: Level 3 rectangles are clockwise in (X, Z)
  const cx = a[0] + ux * op.offset;
  const cz = a[1] + uz * op.offset;
  // Test left vs right normal with small step inside polygon
  const n1 = [-uz, ux];
  const n2 = [uz, -ux];
  const in1 = pointInPoly(cx + n1[0] * 0.25, cz + n1[1] * 0.25, pts);
  const [nx, nz] = in1 ? n1 : n2;
  return { cx, cz, ux, uz, nx, nz };
}

function buildPhase7Level3(baseFloor, schemaSample) {
  const byId = new Map(baseFloor.furniture.map((f) => [f.id, f]));
  const get = (id) => {
    const it = byId.get(id);
    if (!it) throw new Error(`Missing baseline item: ${id}`);
    return it;
  };
  const blank = {
    ...structuredClone(schemaSample),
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
    variant: null,
    finish: null,
    y: null,
  };

  // 1. Update Room Palettes & Functions (all 8 rooms distinct, no adjacent repeats)
  const roomUpdates = {
    room_xtqh68ky: {
      name: "DOMOLUX Flagship Boardroom",
      floor_material: "marble_calacatta",
      wall_color: "#ECE6DC", // Warm Alabaster Cream
      wall_colors: ["#ECE6DC", "#ECE6DC", "#2B323D", "#2B323D"], // South/West Graphite Feature Walls
    },
    room_l8eb4249: {
      name: "Smart-Home Experience Showroom",
      floor_material: "oak_smoked",
      wall_color: "#D9E2DA", // Crisp Botanical Mist Sage
      wall_colors: ["#C6D4C8", "#D9E2DA", "#394D43", "#C6D4C8"], // Deep Moss-Pine South Accent
    },
    room_x1imhc3n: {
      name: "Executive Reception & Gallery Spine",
      floor_material: "marble_calacatta",
      wall_color: "#EFE9DF", // Gallery Limestone Cream
      wall_colors: ["#EFE9DF", "#E5DFD3", "#383F4B", "#EFE9DF", "#383F4B", "#D8CFC0", "#E5DFD3", "#383F4B"],
    },
    room_x302p2u4: {
      name: "Executive Office & Client Lounge",
      floor_material: "walnut_american",
      wall_color: "#ECE5D9", // Warm Oatmeal Linen
      wall_colors: ["#284B52", "#ECE5D9", "#D7CEC0", "#ECE5D9"], // Forest-Teal Executive Feature Wall (North)
    },
    room_r6p4p7wk: {
      name: "Smart-Home Tech & Automation Lab",
      floor_material: "stone",
      wall_color: "#DDE5EC", // Cool Studio Blueprint Ice-Mist
      wall_colors: ["#4D6B82", "#DDE5EC", "#DDE5EC", "#374454"], // Aegean Slate North + Charcoal West Bench Wall
    },
    room_04jkxwkl: {
      name: "DOMOLUX Hospitality & Tasting Bar",
      floor_material: "marble_calacatta",
      wall_color: "#F2E8DC", // Warm Creamy Plaster
      wall_colors: ["#C6835D", "#F2E8DC", "#F2E8DC", "#3D554B"], // Terracotta North + Botanical Sage Backwall West
    },
    room_8xyhdtqp: {
      name: "Private Rest & Recharge Suite",
      floor_material: "oak", // Warm Nordic Oak (replaces duplicate bath marble!)
      wall_color: "#E8DED5", // Warm Blush Clay
      wall_colors: ["#5B7566", "#E8DED5", "#E8DED5", "#43594D"], // Botanical Eucalyptus North/West
    },
    room_g85ebnty: {
      name: "Executive Washroom & Server Utility",
      floor_material: "tiles", // Matte Architectural Tile
      wall_color: "#EEF1F2", // Crisp Spa Mist Grey
      wall_colors: ["#55747B", "#EEF1F2", "#DCE2E4", "#323A44"], // Spa Teal North + Obsidian Server Alcove West
    },
  };

  const rooms = baseFloor.rooms.map((r) => ({
    ...structuredClone(r),
    ...(roomUpdates[r.id] || {}),
  }));

  // 2. Compose Full High-Density Curated Furniture & Equipment for all 8 Rooms
  const furniture = [
    // ======================== ROOM 1: BOARDROOM (room_xtqh68ky) ========================
    makeItem(blank, {
      id: "l3_brd_rug",
      type: "rug",
      x: -2.75, z: -22.8, w: 5.4, d: 3.2, h: 0.02, rotation: 0,
      finish: { fabric: "#8A7968", body: "#6F5F4F" },
    }),
    makeItem(get("l3_brd_media"), {
      x: -7.42, z: -22.8, rotation: 270,
      finish: { wood: "#5C3A24", front: "#2A303B", body: "#2B323D" },
    }),
    makeItem(get("l3_brd_moss"), {
      x: -1.05, z: -26.28, w: 1.65, rotation: 0,
      finish: { body: "#365842", wood: "#6D492F" },
    }),
    makeItem(get("l3_brd_col_ne"), {
      x: 0.25, z: -26.02, rotation: 0,
      finish: { wood: "#6D492F", body: "#444B57" },
    }),
    makeItem(get("l3_brd_table"), {
      x: -2.75, z: -22.8, w: 4.3, d: 1.48, h: 0.76, rotation: 0,
      variant: "boardroom",
      finish: { wood: "#6D442B", body: "#252A32" },
    }),
    // 10 executive leather conference chairs (4 North facing South, 4 South facing North, 2 head/foot)
    makeItem(get("l3_brd_c1"), { x: -4.25, z: -21.72, rotation: 180, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c2"), { x: -3.25, z: -21.72, rotation: 180, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c3"), { x: -2.25, z: -21.72, rotation: 180, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c4"), { x: -1.25, z: -21.72, rotation: 180, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c5"), { x: -4.25, z: -23.88, rotation: 0, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c6"), { x: -3.25, z: -23.88, rotation: 0, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c7"), { x: -2.25, z: -23.88, rotation: 0, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c8"), { x: -1.25, z: -23.88, rotation: 0, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c4"), { id: "l3_brd_c9", x: -0.22, z: -22.8, rotation: 90, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(get("l3_brd_c1"), { id: "l3_brd_c10", x: -5.28, z: -22.8, rotation: 270, finish: { fabric: "#9E4F32", wood: "#3B281E", body: "#2C313A" } }),
    makeItem(blank, {
      id: "l3_brd_sideboard",
      type: "sideboard",
      x: -3.05, z: -19.65, w: 2.3, d: 0.50, h: 0.82, rotation: 180,
      finish: { wood: "#6D442B", front: "#D8CFC2", body: "#2A2F38" },
    }),
    makeItem(blank, {
      id: "l3_brd_cart",
      type: "table",
      x: -1.25, z: -19.68, w: 0.92, d: 0.48, h: 0.80, rotation: 180,
      variant: "service_cart",
      finish: { wood: "#7B4F30", body: "#C49A45" },
    }),
    makeItem(blank, {
      id: "l3_brd_wb",
      type: "tv_wall",
      x: 0.54, z: -22.8, w: 2.2, d: 0.06, h: 1.25, rotation: 90,
      variant: "whiteboard",
      finish: { wood: "#5C3A24", front: "#F4F5F7", body: "#303642" },
    }),
    makeItem(blank, {
      id: "l3_brd_lamp_fl",
      type: "lamp_floor",
      x: -6.95, z: -25.80, w: 0.44, d: 0.44, h: 1.78, rotation: 0,
      finish: { body: "#C49A45", fabric: "#EFE9DF" },
    }),
    makeItem(get("l3_brd_tree"), {
      x: -0.02, z: -20.02, w: 1.0, d: 1.0, h: 2.35,
      finish: { body: "#E0D9CE", wood: "#5A3B28" },
    }),
    makeItem(get("l3_brd_cove"), { x: -2.75, z: -22.8, w: 1.9, d: 0.95, h: 0.08, finish: { body: "#EFEBE4", front: "#D9D0C1", wood: "#6D442B" } }),
    makeItem(get("l3_brd_chan"), { x: -2.75, z: -22.8, finish: { body: "#C49A45", front: "#FFF3D8" } }),
    makeItem(get("lamp_l3_boardroom"), { x: -2.75, z: -22.8, finish: { body: "#D4CFC4" } }),

    // ======================== ROOM 4: SHOWROOM (room_l8eb4249) ========================
    makeItem(get("l3_sh_rug"), { x: -2.15, z: -15.4, w: 3.8, d: 3.2, finish: { fabric: "#C7BFB2", body: "#B2A999" } }),
    makeItem(get("l3_sh_media"), { x: -2.9, z: -18.92, finish: { wood: "#5C3A24", front: "#2A2F36", body: "#2D343E" } }),
    makeItem(get("l3_sh_sconce_1"), { x: -0.9, z: -19.12, finish: { body: "#B99345" } }),
    makeItem(get("l3_sh_sconce_2"), { x: -4.9, z: -19.12, finish: { body: "#B99345" } }),
    makeItem(get("l3_sh_sofa"), { x: -2.05, z: -14.4, finish: { fabric: "#E5DDD0", wood: "#5C3A24" } }),
    makeItem(get("l3_sh_ct"), { x: -2.25, z: -16.3, finish: { wood: "#5C3A24", body: "#D6CFC3" } }),
    makeItem(blank, {
      id: "l3_sh_pouf_1",
      type: "stool",
      x: -0.10, z: -16.45, w: 0.52, d: 0.52, h: 0.44, rotation: 0,
      finish: { fabric: "#A85536", wood: "#4A3122" },
    }),
    makeItem(blank, {
      id: "l3_sh_pouf_2",
      type: "stool",
      x: -0.15, z: -15.45, w: 0.52, d: 0.52, h: 0.44, rotation: 0,
      finish: { fabric: "#C48C3F", wood: "#4A3122" },
    }),
    makeItem(get("l3_sh_divider"), { x: -4.55, z: -13.8, rotation: 90, finish: { wood: "#6B472D", body: "#2F353D" } }),
    makeItem(get("l3_sh_biopart"), { x: -0.22, z: -11.2, rotation: 90, finish: { wood: "#6B472D", body: "#3A5B47" } }),
    makeItem(get("l3_sh_fluted_l"), { x: -2.9, z: -9.34, rotation: 180, finish: { wood: "#6B472D", body: "#394D43" } }),
    makeItem(get("l3_sh_ctrl_panel"), { x: -6.38, z: -15.05, rotation: 270, finish: { body: "#D6D0C5", front: "#2A2F36" } }),
    makeItem(get("l3_sh_smart_disp"), { x: -6.36, z: -12.3, rotation: 270, finish: { body: "#282D35" } }),
    makeItem(blank, {
      id: "l3_sh_kiosk_desk",
      type: "desk",
      x: -5.40, z: -10.35, w: 1.6, d: 0.78, h: 0.76, rotation: 270,
      variant: "dev_dual",
      finish: { wood: "#6D442B", body: "#2B3038" },
    }),
    makeItem(blank, {
      id: "l3_sh_kiosk_chair",
      type: "office_chair",
      x: -4.55, z: -10.35, w: 0.62, d: 0.62, h: 0.96, rotation: 90,
      finish: { fabric: "#556B5D", body: "#2B3038" },
    }),
    makeItem(blank, {
      id: "l3_sh_shelf_1",
      type: "shelf",
      x: -1.45, z: -9.62, w: 1.4, d: 0.42, h: 2.0, rotation: 180,
      finish: { wood: "#6D442B", body: "#2D323A" },
    }),
    makeItem(blank, {
      id: "l3_sh_shelf_2",
      type: "shelf",
      x: 0.25, z: -17.90, w: 1.4, d: 0.42, h: 2.0, rotation: 90,
      finish: { wood: "#6D442B", body: "#2D323A" },
    }),
    makeItem(blank, {
      id: "l3_sh_plant_1",
      type: "plant",
      x: -5.95, z: -18.55, w: 0.58, d: 0.58, h: 1.45, rotation: 0,
      finish: { body: "#B66A4A" },
    }),
    makeItem(blank, {
      id: "l3_sh_lamp_fl",
      type: "lamp_floor",
      x: -3.72, z: -13.95, w: 0.42, d: 0.42, h: 1.78, rotation: 0,
      finish: { body: "#C29B47", fabric: "#F2ECE2" },
    }),
    makeItem(get("l3_sh_track"), { finish: { body: "#2D343E" } }),
    makeItem(get("lamp_l3_showroom"), { finish: { body: "#E8E2D6" } }),

    // ======================== ROOM 6: RECEPTION & GALLERY SPINE (room_x1imhc3n) ========================
    makeItem(get("l3_stairs_core"), { x: -4.9, z: -2.2, rotation: 90, finish: { wood: "#6D442B", body: "#D8D2C8" } }),
    makeItem(get("l3_bal_e"), { x: -3.55, z: -2.2, rotation: 90, finish: { body: "#B8964C", front: "#D5DCE2" } }),
    makeItem(get("l3_bal_s"), { x: -4.9, z: -0.82, rotation: 0, finish: { body: "#B8964C", front: "#D5DCE2" } }),
    makeItem(get("l3_rec_desk"), {
      x: -2.05, z: 0.45, w: 2.45, d: 0.90, h: 1.06, rotation: 90,
      variant: "reception",
      finish: { wood: "#6D442B", front: "#EFEAE0", body: "#2D333D" },
    }),
    makeItem(get("l3_rec_chair"), { x: -1.10, z: 0.45, rotation: 90, finish: { fabric: "#3E4A59", body: "#262B33" } }),
    makeItem(get("l3_rec_tree"), { x: -0.10, z: -2.05, w: 1.0, d: 1.0, h: 2.35, finish: { body: "#DFD8CE", wood: "#5C3A24" } }),
    makeItem(get("l3_rec_bench"), { x: -2.25, z: 2.55, w: 2.0, d: 0.68, rotation: 162, finish: { wood: "#6D442B", body: "#D8D1C6" } }),
    makeItem(blank, {
      id: "l3_rec_wait_rug",
      type: "rug",
      x: -4.55, z: 1.75, w: 2.3, d: 1.8, h: 0.02, rotation: 0,
      finish: { fabric: "#C99A7E", body: "#A97B60" },
    }),
    makeItem(blank, {
      id: "l3_rec_wait_arm1",
      type: "armchair",
      x: -5.22, z: 1.25, w: 0.80, d: 0.80, h: 0.82, rotation: 315,
      finish: { fabric: "#4B665A", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_rec_wait_arm2",
      type: "armchair",
      x: -3.88, z: 1.25, w: 0.80, d: 0.80, h: 0.82, rotation: 45,
      finish: { fabric: "#A65E3E", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_rec_wait_ct",
      type: "coffee_table",
      x: -4.55, z: 2.15, w: 0.72, d: 0.72, h: 0.42, rotation: 0,
      finish: { wood: "#5C3A24", body: "#E6DFD3" },
    }),
    makeItem(blank, {
      id: "l3_rec_neon",
      type: "neon_sign",
      x: 0.54, z: -2.25, w: 1.25, d: 0.06, h: 0.40, rotation: 90,
      finish: { body: "#242933", fabric: "#E0A84B" },
    }),
    makeItem(blank, {
      id: "l3_rec_coat",
      type: "coat_rack",
      x: -5.85, z: -0.45, w: 0.52, d: 0.52, h: 1.78, rotation: 0,
      finish: { wood: "#5C3A24", body: "#2C313A" },
    }),
    makeItem(blank, {
      id: "l3_rec_vitrine",
      type: "sideboard",
      x: -7.62, z: -14.5, w: 1.6, d: 0.38, h: 0.88, rotation: 270,
      finish: { wood: "#5C3A24", front: "#465668", body: "#252A33" },
    }),
    makeItem(blank, {
      id: "l3_rec_art_1",
      type: "tv_wall",
      x: -7.81, z: -10.0, w: 1.3, d: 0.05, h: 0.95, rotation: 270,
      variant: "art",
      finish: { wood: "#6D442B", front: "#C8734A", body: "#E6DFD3" },
    }),
    makeItem(blank, {
      id: "l3_rec_art_2",
      type: "tv_wall",
      x: -7.81, z: -5.0, w: 1.3, d: 0.05, h: 0.95, rotation: 270,
      variant: "art",
      finish: { wood: "#6D442B", front: "#4C6E60", body: "#E6DFD3" },
    }),
    makeItem(blank, {
      id: "l3_rec_art_3",
      type: "tv_wall",
      x: -7.81, z: 10.0, w: 1.3, d: 0.05, h: 0.95, rotation: 270,
      variant: "art",
      finish: { wood: "#6D442B", front: "#B88844", body: "#E6DFD3" },
    }),
    makeItem(blank, {
      id: "l3_rec_plant_s",
      type: "plant",
      x: -7.05, z: 21.65, w: 0.54, d: 0.54, h: 1.50, rotation: 0,
      finish: { body: "#B0714F" },
    }),
    makeItem(get("l3_rec_console"), { x: -6.66, z: -7.2, finish: { wood: "#6D442B", body: "#C9B99F" } }),
    makeItem(get("l3_rec_col_n"), { x: -3.4, z: -3.90, finish: { wood: "#6D442B", body: "#454D5C" } }),
    makeItem(get("l3_rec_col_s"), { x: -5.92, z: 3.25, finish: { wood: "#6D442B", body: "#454D5C" } }),
    makeItem(get("l3_rec_niche"), { x: -6.58, z: 14.5, finish: { wood: "#6D442B", body: "#D8CFC0" } }),
    makeItem(get("l3_spine_lin_n"), { finish: { body: "#C49A45", front: "#FFF5DF" } }),
    makeItem(get("l3_spine_lin_s"), { finish: { body: "#C49A45", front: "#FFF5DF" } }),
    makeItem(get("l3_spine_sconce_1"), { x: -7.75, z: 5.2, finish: { body: "#B8964C" } }),
    makeItem(get("l3_spine_sconce_2"), { x: -7.75, z: 14.5, finish: { body: "#B8964C" } }),
    makeItem(get("l3_rec_pendant"), { finish: { body: "#C49A45", front: "#FFF5DF" } }),
    makeItem(get("lamp_l3_reception"), { finish: { body: "#E8E2D6" } }),

    // ======================== ROOM 2: EXECUTIVE OFFICE (room_x302p2u4) ========================
    makeItem(get("l3_ceo_fluted"), { x: -2.9, z: 8.42, finish: { wood: "#6D442B", body: "#284B52" } }),
    makeItem(get("l3_ceo_niche"), { x: -6.26, z: 10.55, finish: { wood: "#6D442B", body: "#C9B99F" } }),
    makeItem(get("l3_ceo_slat"), { x: -4.4, z: 13.8, rotation: 0, finish: { wood: "#6D442B", body: "#2F353D" } }),
    makeItem(get("l3_ceo_wardrobe"), { x: -5.15, z: 17.90, finish: { wood: "#5C3A24", front: "#465359", body: "#283038" } }),
    makeItem(get("l3_ceo_desk"), {
      x: -2.9, z: 10.65, w: 2.3, d: 0.95, h: 0.76, rotation: 0,
      variant: "ceo_command",
      finish: { wood: "#5C3A24", body: "#262B32" },
    }),
    makeItem(get("l3_ceo_chair"), { x: -2.9, z: 9.45, rotation: 0, finish: { fabric: "#8C5230", wood: "#3B281E", body: "#252A32" } }),
    makeItem(blank, {
      id: "l3_ceo_guest_1",
      type: "chair",
      x: -3.55, z: 11.78, w: 0.58, d: 0.58, h: 0.84, rotation: 180,
      finish: { fabric: "#5C7362", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_ceo_guest_2",
      type: "chair",
      x: -2.25, z: 11.78, w: 0.58, d: 0.58, h: 0.84, rotation: 180,
      finish: { fabric: "#5C7362", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_ceo_rug",
      type: "rug",
      x: -1.95, z: 15.70, w: 4.1, d: 3.3, h: 0.02, rotation: 0,
      finish: { fabric: "#D5CBC0", body: "#B5A99B" },
    }),
    makeItem(get("l3_ceo_sofa"), { x: -2.2, z: 17.0, finish: { fabric: "#EAE3D5", wood: "#5C3A24" } }),
    makeItem(get("l3_ceo_arm"), { x: -0.35, z: 15.3, finish: { fabric: "#9A5635", wood: "#5C3A24" } }),
    makeItem(get("l3_ceo_ct"), { x: -2.2, z: 15.4, finish: { wood: "#5C3A24", body: "#E6DFD3" } }),
    makeItem(blank, {
      id: "l3_ceo_bk_1",
      type: "bookcase",
      x: -5.25, z: 8.60, w: 1.4, d: 0.42, h: 2.15, rotation: 0,
      finish: { wood: "#6D442B", body: "#252A32" },
    }),
    makeItem(blank, {
      id: "l3_ceo_bk_2",
      type: "bookcase",
      x: -0.55, z: 8.60, w: 1.4, d: 0.42, h: 2.15, rotation: 0,
      finish: { wood: "#6D442B", body: "#252A32" },
    }),
    makeItem(blank, {
      id: "l3_ceo_sideboard",
      type: "sideboard",
      x: 0.32, z: 11.15, w: 1.8, d: 0.48, h: 0.84, rotation: 90,
      finish: { wood: "#5C3A24", front: "#3B4B4E", body: "#252A32" },
    }),
    makeItem(blank, {
      id: "l3_ceo_lamp_fl",
      type: "lamp_floor",
      x: -3.85, z: 16.95, w: 0.42, d: 0.42, h: 1.80, rotation: 0,
      finish: { body: "#C29B47", fabric: "#F2ECE2" },
    }),
    makeItem(blank, {
      id: "l3_ceo_art",
      type: "tv_wall",
      x: -2.20, z: 18.21, w: 1.5, d: 0.05, h: 0.95, rotation: 180,
      variant: "art",
      finish: { wood: "#5C3A24", front: "#9E4F32", body: "#EFE9DF" },
    }),
    makeItem(get("l3_ceo_tree"), { x: -0.05, z: 17.50, w: 1.0, d: 1.0, h: 2.35, finish: { body: "#DFD8CE", wood: "#5C3A24" } }),
    makeItem(get("l3_ceo_pendant"), { finish: { body: "#C49A45", front: "#FFF5DF" } }),
    makeItem(get("lamp_l3_exec"), { finish: { body: "#E8E2D6" } }),

    // ======================== ROOM 3: TECH & AUTOMATION LAB (room_r6p4p7wk) ========================
    makeItem(blank, {
      id: "l3_lab_rug",
      type: "rug",
      x: -3.35, z: 25.00, w: 4.5, d: 3.5, h: 0.02, rotation: 0,
      finish: { fabric: "#586575", body: "#44505E" },
    }),
    // 4 Dual-Monitor Engineering Pods (2x2 island facing away/back-to-back)
    makeItem(blank, {
      id: "l3_lab_dev1",
      type: "desk",
      x: -4.25, z: 24.48, w: 1.55, d: 0.78, h: 0.76, rotation: 180,
      variant: "dev_dual",
      finish: { wood: "#C89D6C", body: "#262B32" },
    }),
    makeItem(blank, {
      id: "l3_lab_dev2",
      type: "desk",
      x: -2.45, z: 24.48, w: 1.55, d: 0.78, h: 0.76, rotation: 180,
      variant: "dev_dual",
      finish: { wood: "#C89D6C", body: "#262B32" },
    }),
    makeItem(blank, {
      id: "l3_lab_dev3",
      type: "desk",
      x: -4.25, z: 25.32, w: 1.55, d: 0.78, h: 0.76, rotation: 0,
      variant: "dev_dual",
      finish: { wood: "#C89D6C", body: "#262B32" },
    }),
    makeItem(blank, {
      id: "l3_lab_dev4",
      type: "desk",
      x: -2.45, z: 25.32, w: 1.55, d: 0.78, h: 0.76, rotation: 0,
      variant: "dev_dual",
      finish: { wood: "#C89D6C", body: "#262B32" },
    }),
    makeItem(get("l3_lab_oc1"), { x: -4.25, z: 23.62, rotation: 0, finish: { fabric: "#3C4450", body: "#23272F" } }),
    makeItem(get("l3_lab_oc2"), { x: -2.45, z: 23.62, rotation: 0, finish: { fabric: "#B35938", body: "#23272F" } }),
    makeItem(get("l3_lab_oc1"), { id: "l3_lab_oc3", x: -4.25, z: 26.20, rotation: 180, finish: { fabric: "#4F725D", body: "#23272F" } }),
    makeItem(get("l3_lab_oc2"), { id: "l3_lab_oc4", x: -2.45, z: 26.20, rotation: 180, finish: { fabric: "#3C4450", body: "#23272F" } }),
    // IoT Hardware / Soldering Workbench + Pegboard along West Wall
    makeItem(get("l3_lab_bench"), {
      x: -7.28, z: 25.60, w: 2.5, d: 0.90, h: 0.86, rotation: 270,
      variant: "iot_bench",
      finish: { wood: "#6E4F35", body: "#252A33" },
    }),
    makeItem(blank, {
      id: "l3_lab_pegboard",
      type: "tv_wall",
      x: -7.81, z: 25.60, w: 2.0, d: 0.05, h: 1.05, rotation: 270,
      variant: "pegboard",
      finish: { wood: "#C48C3F", body: "#232830" },
    }),
    makeItem(blank, {
      id: "l3_lab_oc_bench",
      type: "office_chair",
      x: -6.36, z: 25.05, w: 0.62, d: 0.62, h: 0.96, rotation: 90,
      finish: { fabric: "#B35938", body: "#252A33" },
    }),
    makeItem(blank, {
      id: "l3_lab_stool_bench",
      type: "stool",
      x: -6.36, z: 26.20, w: 0.44, d: 0.44, h: 0.64, rotation: 90,
      finish: { fabric: "#4F725D", wood: "#38291E", body: "#252A33" },
    }),
    makeItem(get("l3_lab_pantry"), { x: -7.48, z: 28.25, rotation: 270, finish: { wood: "#4E3829", front: "#3A4451", body: "#232830" } }),
    makeItem(get("l3_lab_slat"), { x: -5.65, z: 24.85, rotation: 90, finish: { wood: "#6D442B", body: "#2F353D" } }),
    makeItem(get("l3_lab_moss"), { x: -4.40, z: 22.49, rotation: 0, finish: { body: "#365842", wood: "#6D492F" } }),
    makeItem(blank, {
      id: "l3_lab_wb",
      type: "tv_wall",
      x: -1.80, z: 22.43, w: 2.1, d: 0.05, h: 1.20, rotation: 0,
      variant: "whiteboard",
      finish: { front: "#F8FAFC", wood: "#4B665A", body: "#2D343E" },
    }),
    makeItem(blank, {
      id: "l3_lab_rack",
      type: "tall_cabinet",
      x: -0.02, z: 23.25, w: 0.85, d: 0.78, h: 2.15, rotation: 90,
      variant: "server_rack",
      finish: { body: "#1F242D", front: "#14181F" },
    }),
    makeItem(blank, {
      id: "l3_lab_lockers",
      type: "tall_cabinet",
      x: 0.12, z: 27.95, w: 1.40, d: 0.52, h: 2.05, rotation: 90,
      variant: "smart_locker",
      finish: { wood: "#6D442B", front: "#3E4D5C", body: "#252A33" },
    }),
    makeItem(blank, {
      id: "l3_lab_collab_tbl",
      type: "table_round",
      x: -1.65, z: 28.25, w: 1.05, d: 1.05, h: 0.75, rotation: 0,
      finish: { wood: "#C89D6C", body: "#262B32" },
    }),
    makeItem(blank, {
      id: "l3_lab_bin",
      type: "waste_bin",
      x: -5.95, z: 28.80, w: 0.48, d: 0.38, h: 0.78, rotation: 180,
      finish: { body: "#2E343D", front: "#5A7A62" },
    }),
    makeItem(blank, {
      id: "l3_lab_plant",
      type: "plant",
      x: -0.10, z: 29.00, w: 0.56, d: 0.56, h: 1.50, rotation: 0,
      finish: { body: "#C27D54" },
    }),
    makeItem(get("l3_lab_track_1"), { x: -3.35, z: 24.90, finish: { body: "#2D343E" } }),
    makeItem(get("l3_lab_sock"), { finish: { body: "#E6DFD3" } }),
    makeItem(get("l3_lab_ap"), { finish: { body: "#F0EDE6" } }),
    makeItem(get("lamp_l3_lab"), { x: -3.35, z: 25.00, finish: { body: "#E8E2D6" } }),

    // ======================== ROOM 5: HOSPITALITY & TASTING BAR (room_04jkxwkl) ========================
    makeItem(get("l3_kit_pantry_1"), { x: -14.64, z: 11.55, rotation: 270, finish: { wood: "#6B442A", front: "#E6DDD0", body: "#2C3138" } }),
    makeItem(get("l3_kit_pantry_2"), { x: -14.64, z: 12.85, rotation: 270, finish: { wood: "#6B442A", front: "#E6DDD0", body: "#2C3138" } }),
    makeItem(blank, {
      id: "l3_kit_fridge",
      type: "fridge_smart",
      x: -14.60, z: 14.05, w: 0.90, d: 0.72, h: 1.88, rotation: 270,
      finish: { body: "#424A54", front: "#2A3038" },
    }),
    makeItem(blank, {
      id: "l3_kit_espresso",
      type: "kitchen",
      x: -14.62, z: 15.45, w: 1.70, d: 0.68, h: 0.92, rotation: 270,
      variant: "espresso",
      finish: { wood: "#6B442A", front: "#3A5448", body: "#EAE4DA" },
    }),
    makeItem(blank, {
      id: "l3_kit_sink",
      type: "sink",
      x: -14.64, z: 16.85, w: 0.95, d: 0.64, h: 0.92, rotation: 270,
      finish: { wood: "#6B442A", front: "#3A5448", body: "#E6E0D6" },
    }),
    makeItem(blank, {
      id: "l3_kit_wallcab",
      type: "kitchen_wall",
      x: -14.80, z: 16.15, w: 2.20, d: 0.36, h: 0.72, rotation: 270,
      finish: { wood: "#6B442A", front: "#E6DDD0" },
    }),
    makeItem(blank, {
      id: "l3_kit_bin",
      type: "waste_bin",
      x: -14.68, z: 17.85, w: 0.45, d: 0.38, h: 0.78, rotation: 270,
      finish: { body: "#363C45", front: "#4E6E5D" },
    }),
    makeItem(get("l3_kit_island"), { x: -11.55, z: 14.65, finish: { wood: "#6B442A", front: "#E8E1D5", body: "#2B3038" } }),
    makeItem(get("l3_kit_bs1"), { x: -12.60, z: 13.70, rotation: 0, finish: { fabric: "#A65836", wood: "#4E3222", body: "#252A32" } }),
    makeItem(get("l3_kit_bs2"), { x: -11.90, z: 13.70, rotation: 0, finish: { fabric: "#A65836", wood: "#4E3222", body: "#252A32" } }),
    makeItem(get("l3_kit_bs3"), { x: -11.20, z: 13.70, rotation: 0, finish: { fabric: "#A65836", wood: "#4E3222", body: "#252A32" } }),
    makeItem(get("l3_kit_bs3"), { id: "l3_kit_bs4", x: -10.50, z: 13.70, rotation: 0, finish: { fabric: "#A65836", wood: "#4E3222", body: "#252A32" } }),
    makeItem(get("l3_kit_round"), { x: -9.55, z: 18.25, w: 1.25, d: 1.25, finish: { wood: "#5C3A24", body: "#262B32" } }),
    makeItem(get("l3_kit_c1"), { x: -10.50, z: 18.25, rotation: 270, finish: { fabric: "#557060", wood: "#5C3A24" } }),
    makeItem(get("l3_kit_c2"), { x: -8.60, z: 18.25, rotation: 90, finish: { fabric: "#557060", wood: "#5C3A24" } }),
    makeItem(get("l3_kit_c1"), { id: "l3_kit_c3", x: -9.55, z: 17.30, rotation: 0, finish: { fabric: "#557060", wood: "#5C3A24" } }),
    makeItem(get("l3_kit_c2"), { id: "l3_kit_c4", x: -9.55, z: 19.20, rotation: 180, finish: { fabric: "#557060", wood: "#5C3A24" } }),
    makeItem(blank, {
      id: "l3_kit_lounge_rug",
      type: "rug",
      x: -12.90, z: 18.85, w: 2.5, d: 2.1, h: 0.02, rotation: 0,
      finish: { fabric: "#D9C7B4", body: "#BFA790" },
    }),
    makeItem(blank, {
      id: "l3_kit_sofa",
      type: "sofa",
      x: -12.90, z: 19.90, w: 2.05, d: 0.88, h: 0.82, rotation: 180,
      finish: { fabric: "#B86542", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_kit_lounge_ct",
      type: "coffee_table",
      x: -12.90, z: 18.65, w: 0.95, d: 0.55, h: 0.40, rotation: 0,
      finish: { wood: "#5C3A24", body: "#EAE4DA" },
    }),
    makeItem(get("l3_kit_bench"), { x: -8.40, z: 15.40, w: 2.0, d: 0.68, rotation: 90, finish: { wood: "#6B442A", body: "#44634F" } }),
    makeItem(blank, {
      id: "l3_kit_plant",
      type: "plant",
      x: -8.45, z: 11.20, w: 0.56, d: 0.56, h: 1.45, rotation: 0,
      finish: { body: "#C27D54" },
    }),
    makeItem(get("l3_kit_pendant"), { x: -11.55, z: 14.65, finish: { body: "#C49A45", front: "#FFF5DF" } }),
    makeItem(get("lamp_l3_hospitality"), { finish: { body: "#E8E2D6" } }),

    // ======================== ROOM 7: PRIVATE REST & RECHARGE SUITE (room_8xyhdtqp) ========================
    makeItem(blank, {
      id: "l3_rest_rug",
      type: "rug",
      x: -9.85, z: 6.15, w: 1.95, d: 1.65, h: 0.02, rotation: 0,
      finish: { fabric: "#DFD4C8", body: "#C4B5A5" },
    }),
    makeItem(blank, {
      id: "l3_rest_bed",
      type: "bed",
      x: -10.15, z: 5.55, w: 2.00, d: 0.98, h: 0.68, rotation: 0,
      variant: "daybed",
      finish: { fabric: "#F2ECE3", wood: "#6D442B", body: "#C29370" },
    }),
    makeItem(get("l3_ceo_fluted"), {
      id: "l3_rest_headpanel",
      x: -10.15, z: 4.92, w: 1.95, d: 0.07, h: 2.10, rotation: 0,
      finish: { wood: "#6D442B", body: "#43594D" },
    }),
    makeItem(blank, {
      id: "l3_rest_nightstand",
      type: "nightstand",
      x: -8.72, z: 5.20, w: 0.48, d: 0.42, h: 0.52, rotation: 0,
      finish: { wood: "#6D442B", front: "#EAE3D8", body: "#303640" },
    }),
    makeItem(get("l3_b2_sconce"), { x: -8.72, z: 4.94, rotation: 0, finish: { body: "#C49A45" } }),
    makeItem(blank, {
      id: "l3_rest_lamp",
      type: "lamp_table",
      x: -8.72, z: 5.20, y: 0.52, w: 0.28, d: 0.28, h: 0.38, rotation: 0,
      finish: { body: "#C49A45", fabric: "#F5EFE6" },
    }),
    makeItem(blank, {
      id: "l3_rest_wardrobe",
      type: "tall_cabinet",
      x: -10.88, z: 6.92, w: 1.10, d: 0.52, h: 2.10, rotation: 270,
      finish: { wood: "#6D442B", front: "#DFE4DF", body: "#303640" },
    }),
    makeItem(blank, {
      id: "l3_rest_pouf",
      type: "stool",
      x: -9.45, z: 6.98, w: 0.52, d: 0.52, h: 0.44, rotation: 0,
      finish: { fabric: "#A65E3E", wood: "#5C3A24" },
    }),
    makeItem(blank, {
      id: "l3_rest_mirror",
      type: "tv_wall",
      x: -8.55, z: 7.58, w: 0.72, d: 0.04, h: 1.45, rotation: 180,
      variant: "mirror",
      finish: { wood: "#C49A45", body: "#C49A45" },
    }),
    makeItem(blank, {
      id: "l3_rest_art",
      type: "tv_wall",
      x: -9.85, z: 7.58, w: 0.95, d: 0.05, h: 0.72, rotation: 180,
      variant: "art",
      finish: { wood: "#6D442B", front: "#6C8A78", body: "#F0EAE0" },
    }),
    makeItem(blank, {
      id: "l3_rest_plant",
      type: "plant",
      x: -10.22, z: 7.22, w: 0.44, d: 0.44, h: 1.15, rotation: 0,
      finish: { body: "#B87856" },
    }),

    // ======================== ROOM 8: WASHROOM & SERVER UTILITY (room_g85ebnty) ========================
    makeItem(get("l3_b1_vanity"), {
      x: -9.80, z: 2.20, w: 1.65, d: 0.52, h: 0.85, rotation: 0,
      finish: { wood: "#5C3A24", front: "#F2EDE4", body: "#2B323A" },
    }),
    makeItem(blank, {
      id: "l3_b1_mirror",
      type: "tv_wall",
      x: -9.80, z: 1.90, w: 1.50, d: 0.04, h: 0.82, rotation: 0,
      variant: "mirror",
      finish: { body: "#B8964C", wood: "#C8A458" },
    }),
    makeItem(get("l3_b1_sconce"), { x: -8.72, z: 1.96, rotation: 0, finish: { body: "#B8964C" } }),
    makeItem(get("l3_b1_wc"), {
      x: -9.38, z: 3.92, w: 0.48, d: 0.68, h: 0.78, rotation: 180,
      finish: { body: "#F4F1EA" },
    }),
    makeItem(blank, {
      id: "l3_b1_linen_barrier",
      type: "tall_cabinet",
      x: -10.16, z: 3.96, w: 0.55, d: 0.48, h: 2.05, rotation: 180,
      finish: { wood: "#5C3A24", front: "#DDE2E5", body: "#2F3640" },
    }),
    makeItem(blank, {
      id: "l3_b1_server_rack",
      type: "tall_cabinet",
      x: -10.88, z: 3.84, w: 0.62, d: 0.68, h: 2.10, rotation: 180,
      variant: "server_rack",
      finish: { body: "#1D222B", front: "#14181F" },
    }),
    makeItem(blank, {
      id: "l3_b1_towel_rad",
      type: "radiator",
      x: -8.35, z: 4.28, w: 0.72, d: 0.08, h: 1.25, rotation: 180,
      finish: { body: "#C29B47", wood: "#303640" },
    }),
    makeItem(blank, {
      id: "l3_b1_bin",
      type: "waste_bin",
      x: -8.65, z: 2.20, w: 0.28, d: 0.28, h: 0.42, rotation: 0,
      finish: { body: "#C29B47", front: "#303640" },
    }),
    makeItem(blank, {
      id: "l3_b1_plant",
      type: "plant",
      x: -10.98, z: 2.20, w: 0.38, d: 0.38, h: 0.95, rotation: 0,
      finish: { body: "#D9D3C7" },
    }),
  ];

  return {
    ...structuredClone(baseFloor),
    rooms,
    furniture,
  };
}

function validateLevel3(floor, building) {
  const roomById = new Map(floor.rooms.map((r) => [r.id, r]));
  const roomBounds = new Map(floor.rooms.map((r) => [r.id, polyBounds(r.points)]));
  const itemsByRoom = new Map(floor.rooms.map((r) => [r.id, []]));

  // Assign every furniture piece to its enclosing room (for Reception Spine check pointInPoly)
  for (const it of floor.furniture) {
    let matched = null;
    for (const r of floor.rooms) {
      if (pointInPoly(it.x, it.z, r.points)) {
        matched = r;
        break;
      }
    }
    assert(matched, `Item ${it.id} (${it.type}) at (${it.x}, ${it.z}) is outside ALL Level 3 room polygons!`);
    itemsByRoom.get(matched.id).push(it);
    assert(it.finish && Object.keys(it.finish).length > 0, `Item ${it.id} has empty/null finish (prohibited by Phase 7)`);

    // Check containment for rectangular rooms
    if (matched.points.length === 4) {
      const b = roomBounds.get(matched.id);
      const box = aabbOf(it);
      assert(box.x0 >= b.x0 - 0.03 && box.x1 <= b.x1 + 0.03, `Item ${it.id} exceeds X bounds of ${matched.name}: [${box.x0.toFixed(2)}, ${box.x1.toFixed(2)}] vs [${b.x0}, ${b.x1}]`);
      assert(box.z0 >= b.z0 - 0.03 && box.z1 <= b.z1 + 0.03, `Item ${it.id} exceeds Z bounds of ${matched.name}: [${box.z0.toFixed(2)}, ${box.z1.toFixed(2)}] vs [${b.z0}, ${b.z1}]`);
    }
  }

  // Distinct wall colors & zero adjacent identical primary colors
  const primaryColors = floor.rooms.map((r) => r.wall_color);
  assert.equal(new Set(primaryColors).size, 8, `Expected 8 unique primary wall_color values, got: ${primaryColors.join(", ")}`);

  // Door swing clearance check
  for (const op of floor.openings) {
    if (op.type !== "door") continue;
    const rm = roomById.get(op.room_id);
    const { cx, cz, ux, uz, nx, nz } = openingWorldPose(rm, op);
    const r = op.width + 0.08;
    const corners = [
      [cx - ux * (r / 2), cz - uz * (r / 2)],
      [cx + ux * (r / 2), cz + uz * (r / 2)],
      [cx - ux * (r / 2) + nx * r, cz - uz * (r / 2) + nz * r],
      [cx + ux * (r / 2) + nx * r, cz + uz * (r / 2) + nz * r],
    ];
    const dBox = {
      x0: Math.min(...corners.map((c) => c[0])),
      x1: Math.max(...corners.map((c) => c[0])),
      z0: Math.min(...corners.map((c) => c[1])),
      z1: Math.max(...corners.map((c) => c[1])),
    };
    for (const it of itemsByRoom.get(rm.id)) {
      if (["rug", "lamp_ceiling", "wifi_ap"].includes(it.type) || it.type.includes("light_")) continue;
      const box = aabbOf(it);
      const ovX = Math.min(dBox.x1, box.x1) - Math.max(dBox.x0, box.x0);
      const ovZ = Math.min(dBox.z1, box.z1) - Math.max(dBox.z0, box.z0);
      assert(!(ovX > 0.04 && ovZ > 0.04), `Door ${op.id} swing in ${rm.name} blocked by ${it.id} (overlap ${ovX.toFixed(2)}x${ovZ.toFixed(2)}m)`);
    }
  }

  // Solid floor footprint collision check (exclude flat/ceiling/wall-mounted/tabletop layers)
  const nonFloorTypes = new Set([
    "rug", "lamp_ceiling", "wifi_ap", "wall_switch", "wall_socket",
    "tv_wall", "neon_sign", "kitchen_wall", "radiator", "lamp_table",
  ]);
  const isNonColliding = (it) =>
    nonFloorTypes.has(it.type) ||
    it.type.includes("light_linear") ||
    it.type.includes("light_magnetic") ||
    it.type.includes("light_pendant") ||
    it.type.includes("light_wall_washer") ||
    it.type.includes("arch_cove_ceiling") ||
    it.type.includes("arch_fluted_wall_panel") ||
    it.type.includes("arch_wall_niche");

  const collisions = [];
  for (const [rid, items] of itemsByRoom) {
    const solids = items.filter((it) => !isNonColliding(it));
    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        const a = aabbOf(solids[i]);
        const b = aabbOf(solids[j]);
        const ovX = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
        const ovZ = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
        if (ovX > 0.06 && ovZ > 0.06) {
          collisions.push(`${roomById.get(rid).name}: ${solids[i].id} overlaps ${solids[j].id} by ${ovX.toFixed(2)}x${ovZ.toFixed(2)}m`);
        }
      }
    }
  }
  assert.equal(collisions.length, 0, "Footprint collisions:\n  " + collisions.join("\n  "));

  // Per-room distinct type diversity audit & Phase 2.4 signature integrity
  const metrics = { rooms: [] };
  for (const r of floor.rooms) {
    const items = itemsByRoom.get(r.id);
    const kindKey = (it) => (it.variant ? `${it.type}:${it.variant}` : it.type);
    const distinctTypes = [...new Set(items.map(kindKey))];
    assert(distinctTypes.length >= 5, `Room ${r.name} has only ${distinctTypes.length} distinct types (min 5 required)`);
    metrics.rooms.push({
      id: r.id,
      name: r.name,
      wall_color: r.wall_color,
      wall_colors: r.wall_colors,
      floor_material: r.floor_material,
      item_count: items.length,
      distinct_types_count: distinctTypes.length,
      distinct_types: distinctTypes,
    });
  }

  let sigPlacements = 0;
  const sigUnique = new Set();
  for (const fl of building.floors) {
    for (const it of fl.furniture) {
      if (it.type.startsWith("pack:domolux.signature_assets_phase_2_4:")) {
        sigPlacements++;
        sigUnique.add(it.type);
      }
    }
  }
  assert(sigPlacements >= 117, `Expected >= 117 Phase 2.4 signature placements across HQ, got ${sigPlacements}`);
  assert.equal(sigUnique.size, 20, `Expected all 20 unique Phase 2.4 assets across HQ, got ${sigUnique.size}`);
  metrics.sig_placements = sigPlacements;
  metrics.sig_unique = sigUnique.size;
  metrics.level3_items = floor.furniture.length;
  return metrics;
}

(async () => {
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));
  const baseBuilding = baseline.building;
  const tok = await obtainAccessToken();
  const { ws, call } = await connectWS(tok.access_token);

  // Verify live Phase 6 staging baseline matches snapshot
  const liveP6 = await call("neonplan3d/building/get", { plan: "pd5670f5a05" });
  assert.equal(sha256(liveP6.building), sha256(baseBuilding), "pd5670f5a05 drifted from baseline export!");

  const liveP7 = await call("neonplan3d/building/get", { plan: TARGET_PLAN });
  const updated = structuredClone(baseBuilding);
  const schemaSample = baseBuilding.floors[2].furniture[0];
  updated.floors[2] = buildPhase7Level3(baseBuilding.floors[2], schemaSample);

  // Strict Level-3-only boundary check before saving
  for (const idx of [0, 1, 3, 4]) {
    assert.equal(sha256(updated.floors[idx]), sha256(baseBuilding.floors[idx]), `Floor[${idx}] mutated unexpectedly!`);
  }
  assert.equal(sha256(updated.settings), sha256(baseBuilding.settings), "building.settings mutated unexpectedly!");
  assert.equal(sha256(updated.energy), sha256(baseBuilding.energy), "building.energy mutated unexpectedly!");
  assert.equal(sha256(updated.presence), sha256(baseBuilding.presence), "building.presence mutated unexpectedly!");

  const metrics = validateLevel3(updated.floors[2], updated);
  console.log("PRE-SAVE VALIDATION PASSED:", JSON.stringify({
    level3_items: metrics.level3_items,
    sig_placements: metrics.sig_placements,
    sig_unique: metrics.sig_unique,
    rooms: metrics.rooms.map((r) => `${r.name}: ${r.item_count} items / ${r.distinct_types_count} distinct (${r.wall_color})`),
  }, null, 2));

  const saveRes = await call("neonplan3d/building/save", {
    plan: TARGET_PLAN,
    building: updated,
    base_revision: liveP7.revision,
  });
  const readback = await call("neonplan3d/building/get", { plan: TARGET_PLAN });
  assert.equal(readback.revision, saveRes.revision);
  assert.equal(sha256(readback.building), sha256(updated), "Saved readback SHA mismatch!");

  fs.writeFileSync(path.join(OUT_DIR, `staging_${TARGET_PLAN}_full_export.json`), JSON.stringify(readback, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, "phase7_audit_metrics.json"), JSON.stringify({
    plan_id: TARGET_PLAN,
    revision: readback.revision,
    version: readback.version,
    sha256: sha256(readback.building),
    unchanged_floors_verified: [0, 1, 3, 4],
    ...metrics,
  }, null, 2));

  console.log(`SAVED PHASE 7 STAGING PLAN ${TARGET_PLAN} @ revision ${readback.revision}`);
  ws.close();
})();
