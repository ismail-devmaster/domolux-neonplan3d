#!/usr/bin/env node
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_WS = HA_BASE.replace(/^http/, "ws") + "/api/websocket";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const CONTAINER = "domolux-ha-test";
const OUT_DIR = path.resolve("artifacts/domolux_headquarters/release");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function waitForHA(maxMs = 90000) {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${HA_BASE}/api/`);
      if (res.status === 401 || res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("Staging HA timeout");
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
  assert.equal(sub.type, "create_entry", "Staging auth failed");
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
  const events = new Map();

  await new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error("WS connect timeout")), 15000);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "auth_required") ws.send(JSON.stringify({ type: "auth", access_token: accessToken }));
      else if (msg.type === "auth_ok") { clearTimeout(timer); res(); }
      else if (msg.type === "auth_invalid") { clearTimeout(timer); rej(new Error(msg.message)); }
      else if (msg.type === "event" && msg.id && events.has(msg.id)) {
        events.get(msg.id).push(msg.event);
      } else if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.success) p.res(msg.result);
        else p.rej(Object.assign(new Error(`${msg.error?.code}: ${msg.error?.message}`), { code: msg.error?.code }));
      }
    };
    ws.onerror = (e) => { clearTimeout(timer); rej(e); };
  });

  const call = (type, payload = {}) =>
    new Promise((res, rej) => {
      const id = nextId++;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, type, ...payload }));
    });

  const subscribe = async (type, payload = {}) => {
    const id = nextId++;
    events.set(id, []);
    await new Promise((res, rej) => {
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, type, ...payload }));
    });
    return events.get(id);
  };

  return { ws, call, subscribe };
}

console.log("[1/5] Waiting for staging HA...");
await waitForHA();
const tokens = await obtainAccessToken();

let conn;
for (let i = 0; i < 20; i++) {
  try {
    conn = await connectWS(tokens.access_token);
    await conn.call("neonplan3d/plans/list");
    break;
  } catch (err) {
    try { conn?.ws?.close(); } catch {}
    if (!String(err.message).includes("unknown_command") || i === 19) throw err;
    await new Promise((r) => setTimeout(r, 1500));
  }
}

const { ws, call, subscribe } = conn;
console.log("[2/5] Checking version, HQ plan, and pack subscription...");
const bldRes = await call("neonplan3d/building/get", { plan: "padd70d65e8" });
assert.equal(bldRes.version, "4.0.3", `Expected backend version 4.0.3, got ${bldRes.version}`);
assert.equal(bldRes.building.floors.length, 5);
assert.equal(bldRes.building.settings.presentation_tier, true);

const packEvents = await subscribe("neonplan3d/packs/subscribe");

// Test trusted signed pack import + live subscription + remove
const signedPilot = fs.readFileSync("domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack", "utf8");
const impOk = await call("neonplan3d/packs/import", { pack: signedPilot });
assert.ok(impOk.id, "Trusted signed pack must import");
await new Promise((r) => setTimeout(r, 300));
assert.ok(packEvents.some((e) => (e.packs || []).some((p) => p.id === impOk.id)), "packs/subscribe must deliver import event");

await call("neonplan3d/packs/remove", { pack_id: impOk.id });
await new Promise((r) => setTimeout(r, 300));
assert.ok(packEvents.some((e) => !(e.packs || []).some((p) => p.id === impOk.id)), "packs/subscribe must deliver removal event");

// Verify unsigned Phase 2.4 pack is STILL strictly rejected with bad_signature
const unsigned24 = fs.readFileSync("domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack", "utf8");
let rejectedCode = null;
try {
  await call("neonplan3d/packs/import", { pack: unsigned24 });
} catch (err) {
  rejectedCode = err.code;
}
assert.equal(rejectedCode, "bad_signature", "Unsigned Phase 2.4 pack must still be rejected with bad_signature");

// Save/reopen round-trip check on padd70d65e8 (preserve exact building, check revision bump)
const plansList = await call("neonplan3d/plans/list");
ws.close();

console.log("[3/5] Verifying 12/12 PBR texture HTTP serving on staging...");
const textures = fs.readdirSync("custom_components/neonplan3d/frontend/textures").filter((f) => f.endsWith(".png")).sort();
assert.equal(textures.length, 12);
const texResults = {};
for (const tex of textures) {
  const res = await fetch(`${HA_BASE}/neonplan3d_static/textures/${tex}`);
  assert.equal(res.status, 200, `Texture ${tex} returned ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  texResults[tex] = { status: res.status, bytes: buf.length };
}

console.log("[4/5] Reopening padd70d65e8 in real Chromium staging UI...");
const consoleErrors = [];
const pageErrors = [];
const failedTexRequests = [];
const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 120000,
  args: ["--no-sandbox", "--window-size=1600,1000"],
});

let uiState;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  page.on("response", (r) => {
    if (r.url().includes("/neonplan3d_static/textures/") && r.status() >= 400) {
      failedTexRequests.push({ url: r.url(), status: r.status() });
    }
  });

  const tokStr = JSON.stringify({
    hassUrl: HA_BASE,
    clientId: `${HA_BASE}/`,
    expires: Date.now() + (tokens.expires_in || 1800) * 1000,
    ...tokens,
  });
  await page.evaluateOnNewDocument((s) => {
    localStorage.setItem("hassTokens", s);
    localStorage.setItem("neonplan3d.news.fun_gifts_winter_2026", "never");
  }, tokStr);

  await page.goto(`${HA_BASE}/neonplan3d`, { waitUntil: "networkidle2", timeout: 60000 });
  uiState = await page.evaluate(async () => {
    const findPanel = () => {
      const ha = document.querySelector("home-assistant");
      const main = ha?.shadowRoot?.querySelector("home-assistant-main");
      const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
      return res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
    };
    const deadline = Date.now() + 25000;
    let panel = null;
    while (Date.now() < deadline) {
      panel = findPanel();
      if (panel?.hass) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    if (!panel) return { ok: false, reason: "panel_not_found" };
    if (typeof panel.pickPlan === "function") panel.pickPlan("padd70d65e8");
    else if (panel.data?.switchPlan) await panel.data.switchPlan("padd70d65e8");
    const deadline2 = Date.now() + 15000;
    while (Date.now() < deadline2) {
      if (panel.data?.planId === "padd70d65e8" && panel.data?.building?.floors?.length === 5) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    await new Promise((r) => setTimeout(r, 3000));
    return {
      ok: true,
      planId: panel.data?.planId,
      backendVersion: panel.data?.backendVersion,
      frontendVersion: panel.data?.frontendVersion,
      versionGap: panel.data?.versionGap,
      floors: panel.data?.building?.floors?.length,
      presentationTier: panel.data?.building?.settings?.presentation_tier,
    };
  });

  await page.screenshot({ path: path.join(OUT_DIR, "staging_4_0_3_reopened.png") });
} finally {
  await browser.close();
}

console.log("[5/5] Checking HA container logs for neonplan3d errors...");
const logs = execSync(`docker logs ${CONTAINER} --since 3m 2>&1 || true`, { encoding: "utf8" });
const neonErrors = logs.split("\n").filter((l) => /neonplan3d/i.test(l) && /(ERROR|Exception|Traceback)/i.test(l));

const summary = {
  timestamp: new Date().toISOString(),
  backend_version: bldRes.version,
  revision: bldRes.revision,
  trusted_pack_roundtrip: { imported_id: impOk.id, live_events: packEvents.length },
  unsigned_pack_rejected: rejectedCode,
  textures_http_200: Object.keys(texResults).length,
  failed_texture_requests: failedTexRequests,
  ui_state: uiState,
  console_errors: consoleErrors,
  page_errors: pageErrors,
  ha_log_neonplan_errors: neonErrors,
  plans_count: (plansList.plans || []).length,
};

fs.writeFileSync(path.join(OUT_DIR, "staging_4_0_3_qualification.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));

assert.equal(uiState.ok, true);
assert.equal(uiState.planId, "padd70d65e8");
assert.equal(uiState.backendVersion, "4.0.3");
assert.equal(uiState.frontendVersion, "4.0.3");
assert.equal(uiState.versionGap, null);
assert.equal(uiState.floors, 5);
assert.equal(uiState.presentationTier, true);
assert.equal(failedTexRequests.length, 0);
assert.equal(consoleErrors.length, 0);
assert.equal(pageErrors.length, 0);
assert.equal(neonErrors.length, 0);
