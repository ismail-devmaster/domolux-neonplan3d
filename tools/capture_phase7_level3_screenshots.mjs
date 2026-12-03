#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const PLAN_ID = process.env.PHASE7_PLAN_ID || "p519ad6c344";
const OUT_DIR = path.resolve("artifacts/domolux_headquarters/phase7/captures");
fs.mkdirSync(OUT_DIR, { recursive: true });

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

const SHOTS = [
  {
    file: "01_l3_topdown_all_8_rooms.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-6.5, 7.6, 1.5], radius: 64, phi: 0.14, theta: 1.57 },
  },
  {
    file: "02_room1_boardroom_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-2.9, 8.0, -22.5], radius: 9.4, phi: 0.48, theta: 2.55 },
  },
  {
    file: "03_room2_ceo_office_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-2.8, 8.2, 13.0], radius: 10.6, phi: 0.74, theta: 0.42 },
  },
  {
    file: "04_room3_dev_startup_lab_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-3.7, 8.2, 25.8], radius: 10.2, phi: 0.76, theta: 0.58 },
  },
  {
    file: "05_room4_showroom_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-2.6, 8.2, -14.2], radius: 10.2, phi: 0.78, theta: 0.58 },
  },
  {
    file: "06_room5_kitchen_tasting_bar_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-11.5, 8.2, 15.8], radius: 11.4, phi: 0.68, theta: 0.55 },
  },
  {
    file: "07_room6_reception_atrium_spine_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-3.4, 8.3, -0.3], radius: 10.0, phi: 0.72, theta: -0.45 },
  },
  {
    file: "08_room7_rest_recharge_suite_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-9.6, 8.2, 6.2], radius: 5.2, phi: 0.44, theta: -0.55 },
  },
  {
    file: "09_room8_washroom_server_utility_closeup.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    pose: { target: [-9.6, 8.0, 3.1], radius: 5.9, phi: 0.24, theta: 3.05 },
  },
  {
    file: "10_l3_overview_34_daylight_default.png",
    floor: "floor_level_03_domolux",
    stack: "dim",
    pose: { target: [-5.2, 8.0, 1.5], radius: 38, phi: 0.72, theta: 0.62 },
  },
  {
    file: "11_l3_walk_mode_eye_level.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    walkRoom: "room_r6p4p7wk",
    walkPose: { x: -1.1, z: 27.6, yaw: -2.28, pitch: -0.10 },
  },
  {
    file: "12_full_building_cutaway_l3_jewel.png",
    floor: null,
    stack: "dim",
    pose: { target: [-3.5, 6.8, 0.0], radius: 52, phi: 0.92, theta: 0.75 },
  },
];

(async () => {
  const tokens = await obtainAccessToken();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const browser = await puppeteer.launch({
    executablePath: "/opt/google/chrome/google-chrome",
    headless: false,
    env: { ...process.env, DISPLAY: ":0" },
    protocolTimeout: 120000,
    args: ["--no-sandbox", "--window-size=1600,1000"],
  });

  let telemetry = {};
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    page.on("response", (r) => {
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

    telemetry = await page.evaluate(async (expectedPlan) => {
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
      if (!panel) return { ok: false, reason: "panel_not_found" };
      if (panel.data?.planId !== expectedPlan && panel.data?.switchPlan) await panel.data.switchPlan(expectedPlan);
      await new Promise((r) => setTimeout(r, 2500));
      const v3 = panel.renderRoot.querySelector("fp3d-view3d");
      const v = v3?.viewer;
      const b = panel.data?.building;
      return {
        ok: true,
        planId: panel.data?.planId,
        revision: panel.data?.revision,
        backendVersion: panel.data?.backendVersion,
        frontendVersion: panel.data?.frontendVersion,
        effectiveLook: v3?.effectiveStyle?.()?.id,
        themeInPanel: panel.theme,
        level3Items: b?.floors?.[2]?.furniture?.length,
        hasViewer: !!v,
        siteRootChildren: v?.siteRoot?.children?.length ?? null,
        archEnvelopes: v?.archEnvelopes?.children?.length ?? null,
      };
    }, PLAN_ID);

    assert.equal(telemetry.ok, true, "Panel initialization failed");
    assert.equal(telemetry.planId, PLAN_ID);
    assert.equal(telemetry.effectiveLook, "cozy", `Expected default look 'cozy' on landmark building, got ${telemetry.effectiveLook}`);

    for (const shot of SHOTS) {
      await page.evaluate(async (s) => {
        const ha = document.querySelector("home-assistant");
        const main = ha?.shadowRoot?.querySelector("home-assistant-main");
        const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
        const panel = res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
        const v3 = panel.renderRoot.querySelector("fp3d-view3d");
        const v = v3.viewer;
        if (v3._walk) v3.stopWalk();
        v3.setAttribute("clean", "");
        panel._solo = false;
        panel.requestUpdate();
        v.setFloorStack(s.stack || "none");
        panel._floorId = s.floor;
        v3.floorId = s.floor;
        v.setFloor(s.floor, false);
        v.selectRoom(null);
        await new Promise((r) => setTimeout(r, 400));

        if (s.walkRoom) {
          v3.roomId = s.walkRoom;
          await v3.startWalk();
          await new Promise((r) => setTimeout(r, 400));
          if (s.walkPose && v3.walker?.state) {
            Object.assign(v3.walker.state, s.walkPose);
            v.invalidate();
          }
          if (v3._walk) v3._walk = { ...v3._walk, hint: false };
          await new Promise((r) => setTimeout(r, 900));
        } else if (s.pose) {
          const tgt = v.controls.view.target.clone().set(s.pose.target[0], s.pose.target[1], s.pose.target[2]);
          v.controls.flyTo({ target: tgt, radius: s.pose.radius, phi: s.pose.phi, theta: s.pose.theta }, 0, true);
          v.wake();
          await new Promise((r) => setTimeout(r, 900));
        }
      }, shot);

      await page.screenshot({ path: path.join(OUT_DIR, shot.file) });
      console.log("Captured:", shot.file);
    }
  } finally {
    await browser.close();
  }

  const out = {
    timestamp: new Date().toISOString(),
    telemetry,
    consoleErrors,
    pageErrors,
    failedRequests,
    shotsCaptured: SHOTS.length,
  };
  fs.writeFileSync(path.join(OUT_DIR, "..", "phase7_capture_telemetry.json"), JSON.stringify(out, null, 2));
  console.log("CAPTURE TELEMETRY:", JSON.stringify(out, null, 2));
  assert.equal(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(" | ")}`);
  assert.equal(pageErrors.length, 0, `Page errors detected: ${pageErrors.join(" | ")}`);
  assert.equal(failedRequests.length, 0, `Failed HTTP requests detected: ${JSON.stringify(failedRequests)}`);
})();
