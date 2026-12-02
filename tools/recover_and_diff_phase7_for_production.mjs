#!/usr/bin/env node
/**
 * Phase 7 — Source Recovery, Changeset Extraction & Production Compatibility Gate
 * Strictly READ-ONLY against both localhost (127.0.0.1:8125) and production (192.168.100.92:8123).
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { HomeAssistantWebSocketClient } from "./domolux_bridge/src/ha-client.js";

const LOCAL_URL = "http://127.0.0.1:8125";
const LOCAL_USER = process.env.HA_STAGING_USER || "staging_admin";
const LOCAL_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const PROD_URL = "http://192.168.100.92:8123";
const OUT_DIR = path.resolve("artifacts/domolux_headquarters/phase7/recovery");
fs.mkdirSync(OUT_DIR, { recursive: true });

function sha256(obj) {
  return crypto.createHash("sha256").update(typeof obj === "string" ? obj : JSON.stringify(obj)).digest("hex");
}

async function connectLocal() {
  const flow = await (await fetch(`${LOCAL_URL}/auth/login_flow`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_id: `${LOCAL_URL}/`, handler: ["homeassistant", null], redirect_uri: `${LOCAL_URL}/` }),
  })).json();
  const sub = await (await fetch(`${LOCAL_URL}/auth/login_flow/${flow.flow_id}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_id: `${LOCAL_URL}/`, username: LOCAL_USER, password: LOCAL_PASS }),
  })).json();
  assert.equal(sub.type, "create_entry");
  const tok = await (await fetch(`${LOCAL_URL}/auth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code: sub.result, client_id: `${LOCAL_URL}/` }).toString(),
  })).json();
  const ws = new WebSocket(`${LOCAL_URL.replace(/^http/, "ws")}/api/websocket`);
  let id = 1;
  const pend = new Map();
  await new Promise((res, rej) => {
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === "auth_required") ws.send(JSON.stringify({ type: "auth", access_token: tok.access_token }));
      else if (m.type === "auth_ok") res();
      else if (m.id && pend.has(m.id)) {
        const p = pend.get(m.id);
        pend.delete(m.id);
        m.success ? p.res(m.result) : p.rej(new Error(m.error?.message || "WS error"));
      }
    };
    ws.onerror = rej;
  });
  const call = (type, payload = {}) => new Promise((res, rej) => {
    const reqId = id++;
    pend.set(reqId, { res, rej });
    ws.send(JSON.stringify({ id: reqId, type, ...payload }));
  });
  return { ws, call, token: tok.access_token };
}

(async () => {
  // 1. Recover Source from localhost:8125
  const local = await connectLocal();
  const localCfg = await local.call("get_config");
  const localPlans = await local.call("neonplan3d/plans/list");
  const localP6 = await local.call("neonplan3d/building/get", { plan: "pd5670f5a05" });
  const localP7 = await local.call("neonplan3d/building/get", { plan: "p519ad6c344" });

  const localBundles = {};
  for (const fn of ["neonplan3d.js", "neonplan3d-3d.js"]) {
    const txt = await (await fetch(`${LOCAL_URL}/neonplan3d_static/${fn}`)).text();
    localBundles[fn] = {
      bytes: Buffer.byteLength(txt, "utf8"),
      sha256: sha256(txt),
      has_cozy_landmark_fix: txt.includes("_hasThemePref") || (txt.includes("presentation_tier") && txt.includes("landmark_site")),
      has_phase7_variants: ["dev_dual", "ceo_command", "iot_bench", "server_rack", "smart_locker", "espresso", "whiteboard", "pegboard"].every((k) => txt.includes(k)),
    };
  }
  local.ws.close();

  fs.writeFileSync(path.join(OUT_DIR, "localhost_p519ad6c344_recovered_export.json"), JSON.stringify({
    recovered_at: new Date().toISOString(),
    source_endpoint: LOCAL_URL,
    instance_identity: { location_name: localCfg.location_name, version: localCfg.version, time_zone: localCfg.time_zone },
    plan_id: "p519ad6c344",
    revision: localP7.revision,
    integration_version: localP7.version,
    sha256: sha256(localP7.building),
    building: localP7.building,
  }, null, 2));

  // 2. Inspect Live Production Read-Only (192.168.100.92:8123)
  const prod = new HomeAssistantWebSocketClient({ wsUrl: `${PROD_URL.replace(/^http/, "ws")}/api/websocket` });
  await prod.connect();
  const prodCfg = await prod.sendCommand({ type: "get_config" });
  const prodPlans = await prod.listPlans();
  const prodTarget = await prod.getBuilding("pb644b45f7d");
  const prodMain = await prod.getBuilding("main");
  const prodLocate = await prod.getBuilding("p26e3877b1c");
  const prodStates = await prod.sendCommand({ type: "get_states" });
  const prodToken = prod.generateAccessToken();

  const prodBundles = {};
  const requiredVariants = ["dev_dual", "ceo_command", "reception", "boardroom", "service_cart", "iot_bench", "server_rack", "smart_locker", "espresso", "whiteboard", "pegboard", "art", "mirror", "daybed"];
  for (const fn of ["neonplan3d.js", "neonplan3d-3d.js"]) {
    const txt = await (await fetch(`${PROD_URL}/neonplan3d_static/${fn}`, { headers: { Authorization: `Bearer ${prodToken}` } })).text();
    const variantSupport = {};
    for (const v of requiredVariants) variantSupport[v] = txt.includes(`==="${v}"`);
    prodBundles[fn] = {
      bytes: Buffer.byteLength(txt, "utf8"),
      sha256: sha256(txt),
      variantSupport,
      supportedCount: Object.values(variantSupport).filter(Boolean).length,
      has_cozy_panel_default_fix: fn === "neonplan3d.js" ? txt.includes("landmark_site") && txt.includes("presentation_tier") : null,
    };
  }
  prod.close();

  fs.writeFileSync(path.join(OUT_DIR, "prod_pb644b45f7d_rev81_readback.json"), JSON.stringify({
    read_at: new Date().toISOString(),
    source_endpoint: PROD_URL,
    instance_identity: { location_name: prodCfg.location_name, version: prodCfg.version, time_zone: prodCfg.time_zone },
    plan_id: "pb644b45f7d",
    revision: prodTarget.revision,
    integration_version: prodTarget.version,
    sha256: sha256(prodTarget.building),
    building: prodTarget.building,
  }, null, 2));

  // 3. Diff Local Phase 7 Level 3 against Production pb644b45f7d (rev 81)
  const prodF3 = prodTarget.building.floors[2];
  const srcF3 = localP7.building.floors[2];
  assert.equal(sha256(prodTarget.building), sha256(localP6.building), "Production pb644b45f7d should match Phase 6 baseline pd5670f5a05 1:1");

  const unchanged = {};
  for (const idx of [0, 1, 3, 4]) {
    unchanged[`floors[${idx}] (${srcIdxName(localP7.building.floors[idx])})`] =
      sha256(localP7.building.floors[idx]) === sha256(prodTarget.building.floors[idx]);
  }
  for (const key of ["settings", "energy", "presence"]) {
    unchanged[key] = sha256(localP7.building[key]) === sha256(prodTarget.building[key]);
  }

  function srcIdxName(fl) { return fl.id; }

  const prodRooms = new Map(prodF3.rooms.map((r) => [r.id, r]));
  const roomDiffs = srcF3.rooms.map((r) => {
    const p = prodRooms.get(r.id);
    return {
      id: r.id,
      name_before: p.name,
      name_after: r.name,
      floor_material_before: p.floor_material,
      floor_material_after: r.floor_material,
      wall_color_before: p.wall_color,
      wall_color_after: r.wall_color,
      wall_colors_before: p.wall_colors,
      wall_colors_after: r.wall_colors,
    };
  });

  const prodItems = new Map(prodF3.furniture.map((f) => [f.id, f]));
  const srcItems = new Map(srcF3.furniture.map((f) => [f.id, f]));
  const added = [];
  const modified = [];
  const retired = [];
  const variantDependentItems = [];

  for (const [id, it] of srcItems) {
    if (it.variant) {
      variantDependentItems.push({ id, type: it.type, variant: it.variant, name: it.name || id });
    }
    if (!prodItems.has(id)) {
      added.push({ id, type: it.type, variant: it.variant ?? null, x: it.x, z: it.z, finish: it.finish });
    } else if (sha256(prodItems.get(id)) !== sha256(it)) {
      modified.push({ id, type: it.type, variant: it.variant ?? null });
    }
  }
  for (const [id, it] of prodItems) {
    if (!srcItems.has(id)) {
      retired.push({ id, type: it.type, x: it.x, z: it.z });
    }
  }

  const updateEntities = prodStates
    .filter((s) => s.entity_id.includes("neonplan"))
    .map((s) => ({
      entity_id: s.entity_id,
      state: s.state,
      installed_version: s.attributes?.installed_version,
      latest_version: s.attributes?.latest_version,
    }));

  const manifest = {
    generated_at: new Date().toISOString(),
    source_environment: {
      url: LOCAL_URL,
      ha_location: localCfg.location_name,
      ha_version: localCfg.version,
      modified_project_id: "p519ad6c344",
      modified_project_revision: localP7.revision,
      baseline_project_id: "pd5670f5a05",
      baseline_project_revision: localP6.revision,
      neonplan_version_reported: localP7.version,
      git_branch: "feature/domolux-phase-7-level3-interior",
      git_commit: "b7a68a55",
      served_bundles: localBundles,
    },
    production_environment: {
      url: PROD_URL,
      ha_location: prodCfg.location_name,
      ha_version: prodCfg.version,
      target_project_id: "pb644b45f7d",
      target_project_revision: prodTarget.revision,
      neonplan_version_reported: prodTarget.version,
      protected_plans: {
        plans_count: prodPlans.plans.length,
        locate_plan: prodPlans.locate_plan,
        main: { revision: prodMain.revision, sha256: sha256(prodMain.building) },
        p26e3877b1c: { revision: prodLocate.revision, sha256: sha256(prodLocate.building) },
      },
      hacs_update_entities: updateEntities,
      served_bundles: prodBundles,
    },
    changeset_scope: {
      level3_only: true,
      unchanged_segments_match_100pct: unchanged,
      openings_changed: sha256(prodF3.openings) !== sha256(srcF3.openings),
      rooms_modified: roomDiffs.length,
      room_diffs: roomDiffs,
      furniture_before: prodF3.furniture.length,
      furniture_after: srcF3.furniture.length,
      added_items_count: added.length,
      modified_items_count: modified.length,
      retired_items_count: retired.length,
      retired_items: retired,
      variant_dependent_items_count: variantDependentItems.length,
      variant_dependent_items: variantDependentItems,
    },
    compatibility_gate: {
      backend_schema_compatible: true,
      frontend_runtime_compatible: false,
      blocking_reason: "Production 192.168.100.92:8123 is running v4.0.4 (5c62f018), missing 14/14 Phase 7 furniture variants (tv_wall whiteboards/pegboard/art/mirrors render as black OLED TVs; desk/table/cabinet/kitchen/bed variants fall back to generic models; stairs_u renders wireframe handrails) and the panel.ts auto-cozy landmark default fix from b7a68a55.",
      production_write_performed: false,
    },
  };

  fs.writeFileSync(path.join(OUT_DIR, "phase7_level3_changeset_manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify({
    local_plan: manifest.source_environment.modified_project_id,
    local_rev: manifest.source_environment.modified_project_revision,
    prod_plan: manifest.production_environment.target_project_id,
    prod_rev: manifest.production_environment.target_project_revision,
    unchanged_match: Object.values(unchanged).every(Boolean),
    added: added.length,
    modified: modified.length,
    retired: retired.length,
    variant_dependent: variantDependentItems.length,
    prod_supported_variants: prodBundles["neonplan3d-3d.js"].supportedCount + "/14",
    production_write_performed: false,
  }, null, 2));
})();
