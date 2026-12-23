#!/usr/bin/env node
/**
 * Phase 8 Staging Setup, Plan Export & 14-View Visual Verification Harness.
 * Operates strictly on http://127.0.0.1:8125 (staging container domolux-ha-test).
 * Never touches real production http://192.168.100.92:8123.
 */
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const BASELINE_PLAN_ID = "p519ad6c344";
const PHASE8_PLAN_NAME = "DOMOLUX PHASE 8 — CONTEMPORARY METAMORPHOSIS";
const CONTAINER = "domolux-ha-test";

const OUT_DIR = path.resolve("artifacts/domolux_headquarters/phase8");
const SHOT_DIR = path.join(OUT_DIR, "screenshots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

function sha256(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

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

const DAY_SUN = { elevation: 32, azimuth: 215 };
const TWILIGHT_SUN = { elevation: -3.8, azimuth: 252 };

const CAPTURES = [
  {
    file: "01_full_front_elevation.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-1.0, 9.0, 0.0], radius: 52.0, phi: 1.33, theta: 1.5708 },
  },
  {
    file: "02_three_quarter_hero_daylight.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-2.8, 8.2, 0.5], radius: 48.0, phi: 1.06, theta: 1.06 },
  },
  {
    file: "03_plaza_eye_level_canopy_totem_vestibule.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-14.2, 2.5, -2.5], radius: 18.5, phi: 1.34, theta: -1.16 },
  },
  {
    file: "04_level1_dental_clinic_close.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-0.2, 2.1, -0.5], radius: 15.5, phi: 1.32, theta: 1.46 },
  },
  {
    file: "05_level2_positive_agency_close.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-0.8, 5.7, 3.0], radius: 16.5, phi: 1.28, theta: 1.34 },
  },
  {
    file: "06_level3_domolux_flagship_close.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-0.8, 9.3, 0.5], radius: 17.0, phi: 1.24, theta: 1.28 },
  },
  {
    file: "07_level4_law_firm_zero_pillars.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-0.8, 13.0, -0.5], radius: 17.5, phi: 1.24, theta: 1.38 },
  },
  {
    file: "08_atrium_spine_vertical_continuity.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [0.4, 8.8, -0.5], radius: 22.0, phi: 1.28, theta: 1.5708 },
  },
  {
    file: "09_macro_curtainwall_and_3d_signage.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [1.0, 10.7, -0.5], radius: 8.6, phi: 1.26, theta: 1.5 },
  },
  {
    file: "10_rooftop_terrace_balustrades_and_crown.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-2.8, 15.6, 0.0], radius: 26.0, phi: 0.94, theta: 1.18 },
  },
  {
    file: "11_rear_and_side_360_elevation.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-3.5, 8.4, -1.0], radius: 44.0, phi: 1.08, theta: -2.35 },
  },
  {
    file: "12_twilight_illumination.png",
    floor: null,
    stack: "dim",
    sun: TWILIGHT_SUN,
    pose: { target: [-2.5, 8.2, 0.0], radius: 46.0, phi: 1.08, theta: 1.06 },
  },
  {
    file: "13_level3_interior_preservation_cutaway.png",
    floor: "floor_level_03_domolux",
    stack: "none",
    sun: DAY_SUN,
    pose: { target: [-3.2, 8.2, 2.0], radius: 34.0, phi: 0.62, theta: 0.85 },
  },
  {
    file: "14_high_aerial_site_preservation.png",
    floor: null,
    stack: "dim",
    sun: DAY_SUN,
    pose: { target: [-2.0, 6.0, 0.0], radius: 82.0, phi: 0.64, theta: 0.92 },
  },
];

(async () => {
  await waitForHA();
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

  let setupReport;
  let viewerMetrics;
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

    // Step A: Load baseline plan just to get panel.hass WS connection and prepare/export Phase 8 staging plan
    await page.goto(`${HA_BASE}/neonplan3d?plan=${BASELINE_PLAN_ID}`, { waitUntil: "networkidle2", timeout: 60000 });
    setupReport = await page.evaluate(async (baselineId, targetName) => {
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
        if (panel?.hass && panel.data?.planId === baselineId) break;
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!panel) throw new Error("Panel failed to initialize on baseline plan");
      const hass = panel.hass;
      const baseRes = await hass.callWS({ type: "neonplan3d/building/get", plan: baselineId });
      const plansRes = await hass.callWS({ type: "neonplan3d/plans/list" });
      let target = (plansRes.plans || []).find((p) => p.name === targetName);
      if (!target) {
        const created = await hass.callWS({
          type: "neonplan3d/plans/create",
          name: targetName,
          copy_of: baselineId,
        });
        target = { id: created.plan, name: targetName };
      }
      const p8Res = await hass.callWS({ type: "neonplan3d/building/get", plan: target.id });
      const b = structuredClone(p8Res.building);
      if (b.floors?.[0]?.name !== "Dental Clinic") {
        b.floors[0].name = "Dental Clinic";
        await hass.callWS({
          type: "neonplan3d/building/save",
          plan: target.id,
          building: b,
          base_revision: p8Res.revision,
        });
      }
      const finalRes = await hass.callWS({ type: "neonplan3d/building/get", plan: target.id });
      return {
        baselineId,
        baselineRevision: baseRes.revision,
        baselineBuilding: baseRes.building,
        phase8PlanId: target.id,
        phase8Revision: finalRes.revision,
        phase8Version: finalRes.version,
        phase8Building: finalRes.building,
      };
    }, BASELINE_PLAN_ID, PHASE8_PLAN_NAME);

    // Byte-for-byte preservation assertions between baseline p519ad6c344 and Phase 8 staging plan
    const baseB = setupReport.baselineBuilding;
    const p8B = setupReport.phase8Building;
    assert.equal(p8B.floors[0].id, baseB.floors[0].id);
    assert.equal(p8B.floors[0].name, "Dental Clinic");
    assert.deepEqual(p8B.settings, baseB.settings, "Building settings must stay 100% preserved");
    assert.deepEqual(p8B.floors.slice(1), baseB.floors.slice(1), "Floors 2..5 must stay byte-for-byte identical");
    assert.equal(p8B.floors[2].furniture.length, 162, "Phase 7 Level 3 162 items must stay preserved");
    const baseRooms = baseB.floors.reduce((s, f) => s + (f.rooms?.length || 0), 0);
    const p8Rooms = p8B.floors.reduce((s, f) => s + (f.rooms?.length || 0), 0);
    assert.equal(p8Rooms, baseRooms, "Total room count must match 100%");
    const baseOpenings = baseB.floors.reduce((s, f) => s + (f.openings?.length || 0), 0);
    const p8Openings = p8B.floors.reduce((s, f) => s + (f.openings?.length || 0), 0);
    assert.equal(p8Openings, baseOpenings, "Total opening count must match 100%");

    fs.writeFileSync(path.join(OUT_DIR, "baseline_p519ad6c344_export.json"), JSON.stringify(baseB, null, 2));
    fs.writeFileSync(path.join(OUT_DIR, "phase8_staging_plan.json"), JSON.stringify(p8B, null, 2));
    console.log(
      `Phase 8 plan ready: ${setupReport.phase8PlanId} (rev ${setupReport.phase8Revision}), rooms=${p8Rooms}, openings=${p8Openings}, L3=${p8B.floors[2].furniture.length}`,
    );

    // Step B: Navigate to Phase 8 staging plan and capture all 14 views
    await page.goto(`${HA_BASE}/neonplan3d?plan=${setupReport.phase8PlanId}`, { waitUntil: "networkidle2", timeout: 60000 });
    viewerMetrics = await page.evaluate(async (expectedPlan) => {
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
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!panel) return { ok: false };
      await new Promise((r) => setTimeout(r, 2500));
      const v3 = panel.renderRoot.querySelector("fp3d-view3d");
      const v = v3.viewer;
      const envelopeNames = [];
      let totalTris = 0;
      v.scene.traverse((obj) => {
        if (obj.isMesh && obj.geometry?.index) totalTris += Math.floor(obj.geometry.index.count / 3);
        if (obj.name?.startsWith("arch-envelope-") || obj.name?.startsWith("site-")) envelopeNames.push(obj.name);
      });
      return {
        ok: true,
        planId: panel.data?.planId,
        revision: panel.data?.revision,
        backendVersion: panel.data?.backendVersion,
        frontendVersion: panel.data?.frontendVersion,
        floor0Name: panel.data?.building?.floors?.[0]?.name,
        defaultExplode: v3.explode,
        envelopeCount: envelopeNames.filter((n) => n.startsWith("arch-envelope-")).length,
        siteMeshCount: envelopeNames.filter((n) => n.startsWith("site-")).length,
        totalTris,
      };
    }, setupReport.phase8PlanId);

    assert.equal(viewerMetrics.ok, true);
    assert.equal(viewerMetrics.floor0Name, "Dental Clinic");
    assert.equal(viewerMetrics.envelopeCount, 5);

    for (const c of CAPTURES) {
      await page.evaluate(async (s) => {
        const ha = document.querySelector("home-assistant");
        const main = ha?.shadowRoot?.querySelector("home-assistant-main");
        const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
        const panel = res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
        const v3 = panel.renderRoot.querySelector("fp3d-view3d");
        const v = v3.viewer;
        v.setExplode(false);
        v.setSun(s.sun);
        v.setFloorStack(s.stack);
        panel._floorId = s.floor;
        v3.floorId = s.floor;
        v.setFloor(s.floor, false);
        v.selectRoom(null);
        await new Promise((r) => setTimeout(r, 320));
        const tgt = v.controls.view.target.clone().set(s.pose.target[0], s.pose.target[1], s.pose.target[2]);
        v.controls.flyTo({ target: tgt, radius: s.pose.radius, phi: s.pose.phi, theta: s.pose.theta }, 0, true);
        v.wake();
        await new Promise((r) => setTimeout(r, 850));
      }, c);
      await page.screenshot({ path: path.join(SHOT_DIR, c.file) });
      console.log("Captured:", c.file);
    }
  } finally {
    await browser.close();
  }

  const logs = execSync(`docker logs ${CONTAINER} --since 3m 2>&1 || true`, { encoding: "utf8" });
  const neonLogErrors = logs.split("\n").filter((l) => /neonplan3d/i.test(l) && /(ERROR|Exception|Traceback)/i.test(l));

  const summary = {
    timestamp: new Date().toISOString(),
    baselinePlanId: BASELINE_PLAN_ID,
    baselineRevision: setupReport.baselineRevision,
    baselineSha256: sha256(setupReport.baselineBuilding),
    phase8PlanId: setupReport.phase8PlanId,
    phase8Revision: setupReport.phase8Revision,
    phase8Sha256: sha256(setupReport.phase8Building),
    viewerMetrics,
    consoleErrors,
    pageErrors,
    failedRequests,
    neonLogErrors,
    captures: CAPTURES.map((c) => c.file),
  };
  fs.writeFileSync(path.join(OUT_DIR, "phase8_staging_summary.json"), JSON.stringify(summary, null, 2));
  console.log("Summary:", JSON.stringify({ ...summary, neonLogErrorsCount: neonLogErrors.length }, null, 2));
  assert.equal(consoleErrors.length, 0, "Expected zero console errors");
  assert.equal(pageErrors.length, 0, "Expected zero page errors");
  assert.equal(failedRequests.length, 0, "Expected zero failed HTTP requests");
  assert.equal(neonLogErrors.length, 0, "Expected zero NeonPlan HA log errors");
})();
