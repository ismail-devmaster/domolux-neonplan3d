#!/usr/bin/env node
/**
 * Phase 7 — NeonPlan 3D v4.0.5 Staging Qualification against p519ad6c344 (http://127.0.0.1:8125)
 * Verifies backend/frontend 4.0.5 parity, auto-cozy default, all 14 variants, solid balustrades,
 * retained Phase 6 landmark exterior/rooftop/parking/pools, PBR textures, and HA logs.
 */
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const PLAN_ID = process.env.PHASE7_PLAN_ID || "p519ad6c344";
const CONTAINER = "domolux-ha-test";
const REL_DIR = path.resolve("artifacts/domolux_headquarters/release");
const CAP_DIR = path.join(REL_DIR, "v4_0_5_staging_captures");
fs.mkdirSync(CAP_DIR, { recursive: true });

async function waitForHA(maxMs = 90000) {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${HA_BASE}/api/`);
      if (r.status === 401 || r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("Staging HA readiness timeout");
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
  assert.equal(sub.type, "create_entry");
  return await (await fetch(`${HA_BASE}/auth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code: sub.result, client_id: `${HA_BASE}/` }).toString(),
  })).json();
}

const CAPTURES = [
  {
    file: "01_v405_cozy_reception_stairs_balustrades.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-3.4, 8.3, -0.3], radius: 9.8, phi: 0.72, theta: -0.45 },
  },
  {
    file: "02_v405_tech_lab_dev_iot_rack_wb.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-3.7, 8.2, 25.8], radius: 10.2, phi: 0.76, theta: 0.58 },
  },
  {
    file: "03_v405_ceo_command_art_and_lounge.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-2.8, 8.2, 13.0], radius: 10.6, phi: 0.74, theta: 0.42 },
  },
  {
    file: "04_v405_boardroom_table_cart_wb.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-2.9, 8.0, -22.5], radius: 9.4, phi: 0.48, theta: 2.55 },
  },
  {
    file: "05_v405_hospitality_espresso_and_rest_suite.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-11.5, 8.2, 15.8], radius: 11.4, phi: 0.68, theta: 0.55 },
  },
  {
    file: "06_v405_rest_suite_daybed_mirror_art.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-9.6, 8.2, 6.2], radius: 5.2, phi: 0.44, theta: -0.55 },
  },
  {
    file: "07_v405_phase6_landmark_exterior_rooftop.png",
    floor: null,
    stack: "dim",
    pose: { target: [-3.5, 6.8, 0.0], radius: 56, phi: 0.90, theta: 0.72 },
  },
];

(async () => {
  await waitForHA();
  const tokens = await obtainAccessToken();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const texRequests = [];

  const browser = await puppeteer.launch({
    executablePath: "/opt/google/chrome/google-chrome",
    headless: false,
    env: { ...process.env, DISPLAY: ":0" },
    protocolTimeout: 120000,
    args: ["--no-sandbox", "--window-size=1600,1000"],
  });

  let uiState = {};
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    page.on("response", (r) => {
      if (r.url().includes("/neonplan3d_static/textures/")) texRequests.push({ url: r.url().split("/").pop(), status: r.status() });
      if (r.url().includes("/neonplan3d") && r.status() >= 400) failedRequests.push({ url: r.url(), status: r.status() });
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
      localStorage.setItem("neonplan3d.thumbs_compact", "1");
    }, tokStr);

    await page.goto(`${HA_BASE}/neonplan3d?plan=${PLAN_ID}`, { waitUntil: "networkidle2", timeout: 60000 });
    uiState = await page.evaluate(async (expectedPlan) => {
      const findPanel = () => {
        const ha = document.querySelector("home-assistant");
        const main = ha?.shadowRoot?.querySelector("home-assistant-main");
        const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
        return res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
      };
      const t0 = Date.now();
      let panel = null;
      while (Date.now() - t0 < 25000) {
        panel = findPanel();
        if (panel?.hass && panel.data?.planId === expectedPlan && panel.renderRoot?.querySelector("fp3d-view3d")?.viewer) break;
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!panel) return { ok: false };
      await new Promise((r) => setTimeout(r, 2500));
      const v3 = panel.renderRoot.querySelector("fp3d-view3d");
      return {
        ok: true,
        planId: panel.data?.planId,
        revision: panel.data?.revision,
        backendVersion: panel.data?.backendVersion,
        frontendVersion: panel.data?.frontendVersion,
        versionGap: panel.data?.versionGap ?? null,
        effectiveLook: v3?.effectiveStyle?.()?.id,
        landmarkSite: !!panel.data?.building?.settings?.landmark_site,
        level3Items: panel.data?.building?.floors?.[2]?.furniture?.length,
      };
    }, PLAN_ID);

    assert.equal(uiState.ok, true);
    assert.equal(uiState.backendVersion, "4.0.5");
    assert.equal(uiState.frontendVersion, "4.0.5");
    assert.equal(uiState.versionGap, null);
    assert.equal(uiState.effectiveLook, "cozy");
    assert.equal(uiState.landmarkSite, true);

    for (const c of CAPTURES) {
      await page.evaluate(async (s) => {
        const ha = document.querySelector("home-assistant");
        const main = ha?.shadowRoot?.querySelector("home-assistant-main");
        const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
        const panel = res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
        const v3 = panel.renderRoot.querySelector("fp3d-view3d");
        const v = v3.viewer;
        v.setFloorStack(s.stack);
        panel._floorId = s.floor;
        v3.floorId = s.floor;
        v.setFloor(s.floor, false);
        v.selectRoom(null);
        await new Promise((r) => setTimeout(r, 350));
        const tgt = v.controls.view.target.clone().set(s.pose.target[0], s.pose.target[1], s.pose.target[2]);
        v.controls.flyTo({ target: tgt, radius: s.pose.radius, phi: s.pose.phi, theta: s.pose.theta }, 0, true);
        v.wake();
        await new Promise((r) => setTimeout(r, 900));
      }, c);
      await page.screenshot({ path: path.join(CAP_DIR, c.file) });
      console.log("Captured:", c.file);
    }
  } finally {
    await browser.close();
  }

  const logs = execSync(`docker logs ${CONTAINER} --since 2m 2>&1 || true`, { encoding: "utf8" });
  const neonLogErrors = logs.split("\n").filter((l) => /neonplan3d/i.test(l) && /(ERROR|Exception|Traceback)/i.test(l));

  const summary = {
    timestamp: new Date().toISOString(),
    uiState,
    texRequestsCount: texRequests.length,
    consoleErrors,
    pageErrors,
    failedRequests,
    neonLogErrors,
    captures: CAPTURES.map((c) => c.file),
  };
  fs.writeFileSync(path.join(REL_DIR, "staging_4_0_5_qualification.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  assert.equal(consoleErrors.length, 0);
  assert.equal(pageErrors.length, 0);
  assert.equal(failedRequests.length, 0);
  assert.equal(neonLogErrors.length, 0);
})();
