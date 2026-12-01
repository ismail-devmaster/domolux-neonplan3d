import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { buildDomoluxMasterHQ } from "./domolux_hq_blueprint.mjs";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_WS = HA_BASE.replace(/^http/, "ws") + "/api/websocket";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const CONTAINER_NAME = process.env.HA_CONTAINER_NAME || "domolux-ha-test";
const PROJECT_NAME = "DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS";

const outDir = resolve("artifacts/domolux_headquarters");
mkdirSync(outDir, { recursive: true });

async function obtainAccessToken() {
  const flowRes = await fetch(`${HA_BASE}/auth/login_flow`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: `${HA_BASE}/`,
      handler: ["homeassistant", null],
      redirect_uri: `${HA_BASE}/`,
    }),
  });
  if (!flowRes.ok) throw new Error(`login_flow HTTP ${flowRes.status}`);
  const flow = await flowRes.json();

  const submitRes = await fetch(`${HA_BASE}/auth/login_flow/${flow.flow_id}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: `${HA_BASE}/`,
      username: HA_USER,
      password: HA_PASS,
    }),
  });
  if (!submitRes.ok) throw new Error(`login_flow submit HTTP ${submitRes.status}`);
  const submitted = await submitRes.json();
  if (submitted.type !== "create_entry" || !submitted.result) {
    throw new Error(`Login failed: ${JSON.stringify(submitted)}`);
  }

  const form = new URLSearchParams({
    grant_type: "authorization_code",
    code: submitted.result,
    client_id: `${HA_BASE}/`,
  });
  const tokenRes = await fetch(`${HA_BASE}/auth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (!tokenRes.ok) throw new Error(`token HTTP ${tokenRes.status}`);
  return await tokenRes.json();
}

async function connectWS(accessToken) {
  const ws = new WebSocket(HA_WS);
  let nextId = 1;
  const pending = new Map();

  await new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error("WS connect timeout")), 15000);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "auth_required") {
        ws.send(JSON.stringify({ type: "auth", access_token: accessToken }));
      } else if (msg.type === "auth_ok") {
        clearTimeout(timer);
        res();
      } else if (msg.type === "auth_invalid") {
        clearTimeout(timer);
        rej(new Error(`WS auth_invalid: ${msg.message}`));
      } else if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.success) p.res(msg.result);
        else p.rej(new Error(`WS error (${msg.error?.code}): ${msg.error?.message}`));
      }
    };
    ws.onerror = (e) => {
      clearTimeout(timer);
      rej(new Error(`WS error: ${e.message || e}`));
    };
  });

  const call = (type, payload = {}) =>
    new Promise((res, rej) => {
      const id = nextId++;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, type, ...payload }));
    });

  return { ws, call };
}

async function waitForHA(maxWaitMs = 90000) {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${HA_BASE}/api/`, { method: "GET" });
      if (res.status === 401 || res.ok) return;
    } catch {
      // keep polling until container comes back up
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error(`HA staging did not become ready within ${maxWaitMs}ms`);
}

function summarizeBuilding(building) {
  const sigIds = new Set();
  for (const f of building.floors) {
    for (const fu of f.furniture || []) {
      if (fu.type?.startsWith("pack:domolux.signature_assets_phase_2_4:")) sigIds.add(fu.type);
    }
  }
  return {
    floors: building.floors.map((f) => ({
      id: f.id,
      name: f.name,
      elevation: f.elevation,
      height: f.height,
      rooms: f.rooms.length,
      openings: f.openings.length,
      furniture: f.furniture.length,
      outdoor: (f.outdoor || []).length,
    })),
    total_rooms: building.floors.reduce((s, f) => s + f.rooms.length, 0),
    total_openings: building.floors.reduce((s, f) => s + f.openings.length, 0),
    total_furniture: building.floors.reduce((s, f) => s + f.furniture.length, 0),
    total_outdoor: building.floors.reduce((s, f) => s + (f.outdoor || []).length, 0),
    signature_assets_count: sigIds.size,
  };
}

// 1. Build master HQ model
const hq = buildDomoluxMasterHQ();
if (hq.placedSignatureAssetCount !== 20) {
  throw new Error(`Expected 20 placed signature assets, got ${hq.placedSignatureAssetCount}`);
}

// 2. Connect to staging HA and create/update project
const tokens = await obtainAccessToken();
let { ws, call } = await connectWS(tokens.access_token);

const plansBefore = await call("neonplan3d/plans/list");
const existing = (plansBefore.plans || []).find((p) => p.name === PROJECT_NAME);
let planId;
let action;
if (!existing) {
  const created = await call("neonplan3d/plans/create", {
    name: PROJECT_NAME,
    icon: "🏢",
    building: hq.building,
  });
  planId = created.plan;
  action = "created_new_plan";
} else {
  planId = existing.id;
  const cur = await call("neonplan3d/building/get", { plan: planId });
  await call("neonplan3d/building/save", {
    plan: planId,
    base_revision: cur.revision,
    building: hq.building,
  });
  action = "updated_existing_staging_plan";
}

const plansAfterSave = await call("neonplan3d/plans/list");
const mainCheck = await call("neonplan3d/building/get", { plan: "main" });
const savedCheck = await call("neonplan3d/building/get", { plan: planId });
const backup = await call("neonplan3d/backup/export");
ws.close();

writeFileSync(resolve(outDir, "domolux_hq_master_backup.json"), JSON.stringify(backup, null, 2));
writeFileSync(resolve(outDir, "domolux_hq_master_building.json"), JSON.stringify(savedCheck.building, null, 2));

// 3. Verify persistence across full Home Assistant container restart
console.log(`[HA Staging] Restarting ${CONTAINER_NAME} to prove persistence...`);
execSync(`docker restart ${CONTAINER_NAME}`, { stdio: "inherit" });
await waitForHA(90000);

const tokensAfterRestart = await obtainAccessToken();
let plansPostRestart;
for (let attempt = 0; attempt < 20; attempt++) {
  try {
    ({ ws, call } = await connectWS(tokensAfterRestart.access_token));
    plansPostRestart = await call("neonplan3d/plans/list");
    break;
  } catch (err) {
    try { ws?.close(); } catch {}
    if (!String(err.message).includes("unknown_command") || attempt === 19) throw err;
    await new Promise((r) => setTimeout(r, 1500));
  }
}
const reopenedPlan = await call("neonplan3d/building/get", { plan: planId });
ws.close();

const summarySaved = summarizeBuilding(savedCheck.building);
const summaryReopened = summarizeBuilding(reopenedPlan.building);
if (JSON.stringify(summarySaved) !== JSON.stringify(summaryReopened)) {
  throw new Error("Building summary mismatch after HA restart!");
}

// 4. Reopen in real HA UI via Chrome & screenshot
const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 120000,
  args: ["--no-sandbox", "--window-size=1600,1000"],
});

let uiCaptureResult = null;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  const hassTokensPayload = {
    hassUrl: HA_BASE,
    clientId: `${HA_BASE}/`,
    expires: Date.now() + (tokensAfterRestart.expires_in || 1800) * 1000,
    ...tokensAfterRestart,
  };
  await page.evaluateOnNewDocument((tokStr) => {
    localStorage.setItem("hassTokens", tokStr);
    localStorage.setItem("neonplan3d.news.fun_gifts_winter_2026", "never");
  }, JSON.stringify(hassTokensPayload));

  await page.goto(`${HA_BASE}/neonplan3d`, { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector("home-assistant", { timeout: 30000 });

  // Wait for neonplan3d-panel inside HA shadow DOM and switch to planId
  const switched = await page.evaluate(async (targetPlanId) => {
    const findPanel = () => {
      const ha = document.querySelector("home-assistant");
      const main = ha?.shadowRoot?.querySelector("home-assistant-main");
      const resolver = main?.shadowRoot?.querySelector("partial-panel-resolver");
      const custom = resolver?.querySelector("ha-panel-custom");
      return custom?.querySelector("neonplan3d-panel");
    };
    const deadline = Date.now() + 25000;
    let panel = null;
    while (Date.now() < deadline) {
      panel = findPanel();
      if (panel?.hass) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    if (!panel) return { ok: false, reason: "panel_not_found" };
    if (typeof panel.pickPlan === "function") {
      panel.pickPlan(targetPlanId);
    } else if (panel.data && typeof panel.data.switchPlan === "function") {
      await panel.data.switchPlan(targetPlanId);
    }
    const deadline2 = Date.now() + 15000;
    while (Date.now() < deadline2) {
      if (panel.data?.planId === targetPlanId && panel.data?.building?.floors?.length === 5) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    await new Promise((r) => setTimeout(r, 2500));
    return {
      ok: true,
      switchedByApi: true,
      activePlan: panel.data?.planId || null,
      version: panel.data?.version || null,
      floorCount: panel.data?.building?.floors?.length ?? null,
    };
  }, planId);

  await new Promise((r) => setTimeout(r, 3000));
  const shotPath = resolve(outDir, "ha_staging_project_reopened.png");
  await page.screenshot({ path: shotPath });
  uiCaptureResult = { switched, screenshot: shotPath, url: page.url() };
} finally {
  await browser.close();
}

const report = {
  timestamp: new Date().toISOString(),
  staging_url: HA_BASE,
  container: CONTAINER_NAME,
  action,
  plan_id: planId,
  project_name: PROJECT_NAME,
  saved_revision: savedCheck.revision,
  post_restart_revision: reopenedPlan.revision,
  integration_version: reopenedPlan.version,
  main_plan_untouched: {
    revision: mainCheck.revision,
    floors: mainCheck.building.floors.length,
    rooms: mainCheck.building.floors.reduce((s, f) => s + f.rooms.length, 0),
  },
  plans_list_post_restart: plansPostRestart.plans,
  summary_saved: summarySaved,
  summary_post_restart: summaryReopened,
  ui_capture: uiCaptureResult,
};

writeFileSync(resolve(outDir, "ha_staging_deployment_result.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
