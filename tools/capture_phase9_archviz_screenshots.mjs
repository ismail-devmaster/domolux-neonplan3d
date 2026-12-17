#!/usr/bin/env node
/**
 * Phase 9 Pure Three.js ArchViz — Live Staging Setup, Plan Verification & 12-View Capture Harness.
 * Operates strictly on http://127.0.0.1:8125 (container domolux-ha-test).
 * Production http://192.168.100.92:8123 remains 100% untouched.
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
const SOURCE_PLAN_ID = "p519ad6c344";
const PHASE9_PLAN_NAME = "DOMOLUX PHASE 9 — PURE THREEJS ARCHVIZ";
const CONTAINER = "domolux-ha-test";

const OUT_DIR = path.resolve("artifacts/domolux_headquarters/phase9");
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

const GOLDEN_SUN = { elevation: 18.5, azimuth: 128 };
const TWILIGHT_SUN = { elevation: -4.2, azimuth: 252 };

const CAPTURES = [
  {
    file: "01_golden_hour_three_quarter_hero.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-3.5, 8.2, 0.0], radius: 52.0, phi: 1.08, theta: 1.05 },
  },
  {
    file: "02_full_front_elevation_closed.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-1.5, 8.8, 1.5], radius: 66.0, phi: 1.32, theta: 1.5708 },
  },
  {
    file: "03_level3_domolux_cantilever_hero.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [1.5, 9.5, -0.5], radius: 19.5, phi: 1.24, theta: 1.24 },
  },
  {
    file: "04_level1_dental_clinic_close.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-0.8, 2.2, 0.2], radius: 16.0, phi: 1.32, theta: 1.38 },
  },
  {
    file: "05_level2_positive_agency_close.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [0.5, 5.7, 3.2], radius: 17.5, phi: 1.28, theta: 1.32 },
  },
  {
    file: "06_level4_law_firm_and_rooftop_crown.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-2.0, 14.5, -1.5], radius: 26.0, phi: 1.12, theta: 1.24 },
  },
  {
    file: "07_plaza_eye_level_totem_and_arrival.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-13.8, 3.2, -3.5], radius: 22.0, phi: 1.33, theta: -1.16 },
  },
  {
    file: "08_rear_and_side_three_quarter_360.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-4.0, 8.6, -1.0], radius: 48.0, phi: 1.08, theta: -2.35 },
  },
  {
    file: "09_twilight_illumination.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: TWILIGHT_SUN,
    pose: { target: [-3.2, 8.2, 0.0], radius: 50.0, phi: 1.08, theta: 1.05 },
  },
  {
    file: "10_manual_toggle_exterior_shell_off.png",
    floor: null,
    shell: false,
    explode: true,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [-3.2, 10.5, 0.0], radius: 52.0, phi: 1.05, theta: 1.08 },
  },
  {
    file: "11_auto_hide_isolated_level3_domolux.png",
    floor: "floor_level_03_domolux",
    shell: true, // Note: floor selected auto-hides shell even with shell preference ON!
    explode: false,
    stack: "none",
    sun: GOLDEN_SUN,
    pose: { target: [-3.2, 8.2, 2.0], radius: 34.0, phi: 0.62, theta: 0.85 },
  },
  {
    file: "12_macro_glazing_pbr_reflection_craft.png",
    floor: null,
    shell: true,
    explode: false,
    stack: "dim",
    sun: GOLDEN_SUN,
    pose: { target: [2.2, 9.6, -0.5], radius: 11.2, phi: 1.24, theta: 1.36 },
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
  const modeAudit = {};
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

    await page.goto(`${HA_BASE}/neonplan3d?plan=${SOURCE_PLAN_ID}`, { waitUntil: "networkidle2", timeout: 60000 });
    setupReport = await page.evaluate(async (sourceId, targetName) => {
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
        if (panel?.hass && panel.data?.planId === sourceId) break;
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!panel) throw new Error("Panel failed to initialize on baseline plan");
      const hass = panel.hass;
      const baseRes = await hass.callWS({ type: "neonplan3d/building/get", plan: sourceId });
      const plansRes = await hass.callWS({ type: "neonplan3d/plans/list" });
      let target = (plansRes.plans || []).find((p) => p.name === targetName);
      if (!target) {
        const created = await hass.callWS({
          type: "neonplan3d/plans/create",
          name: targetName,
          copy_of: sourceId,
        });
        target = { id: created.plan, name: targetName };
      }
      const p9Res = await hass.callWS({ type: "neonplan3d/building/get", plan: target.id });
      const b = structuredClone(p9Res.building);
      if (b.floors?.[0]?.name !== "Dental Clinic") {
        b.floors[0].name = "Dental Clinic";
        await hass.callWS({
          type: "neonplan3d/building/save",
          plan: target.id,
          building: b,
          base_revision: p9Res.revision,
        });
      }
      const finalRes = await hass.callWS({ type: "neonplan3d/building/get", plan: target.id });
      return {
        baselineId: sourceId,
        baselineRevision: baseRes.revision,
        baselineBuilding: baseRes.building,
        phase9PlanId: target.id,
        phase9Revision: finalRes.revision,
        phase9Building: finalRes.building,
      };
    }, SOURCE_PLAN_ID, PHASE9_PLAN_NAME);

    const baseB = setupReport.baselineBuilding;
    const p9B = setupReport.phase9Building;
    assert.equal(p9B.floors[0].name, "Dental Clinic");
    assert.deepEqual(p9B.settings, baseB.settings);
    assert.deepEqual(p9B.floors.slice(1), baseB.floors.slice(1));
    assert.equal(p9B.floors[2].furniture.length, 162);

    fs.writeFileSync(path.join(OUT_DIR, "baseline_p519ad6c344_export.json"), JSON.stringify(baseB, null, 2));
    fs.writeFileSync(path.join(OUT_DIR, "phase9_staging_plan.json"), JSON.stringify(p9B, null, 2));

    await page.goto(`${HA_BASE}/neonplan3d?plan=${setupReport.phase9PlanId}`, { waitUntil: "networkidle2", timeout: 60000 });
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
      const shellObj = v.scene.getObjectByName("domolux-exterior-shell");
      const namedParts = [];
      shellObj?.traverse((o) => { if (o.name) namedParts.push(o.name); });
      return {
        ok: true,
        planId: panel.data?.planId,
        revision: panel.data?.revision,
        backendVersion: panel.data?.backendVersion,
        frontendVersion: panel.data?.frontendVersion,
        floor0Name: panel.data?.building?.floors?.[0]?.name,
        hasShellGroup: !!shellObj,
        initialShellActive: v.isExteriorShellActive(),
        hasEnvMap: !!v.scene.environment,
        toneMapping: v.renderer.toneMapping,
        toneMappingExposure: v.renderer.toneMappingExposure,
        shellPartCount: namedParts.length,
        hasToggleButton: !!Array.from(panel.renderRoot.querySelectorAll("button")).find((b) => /Exterior Shell/i.test(b.textContent || "")),
      };
    }, setupReport.phase9PlanId);

    assert.equal(viewerMetrics.ok, true);
    assert.equal(viewerMetrics.hasShellGroup, true);
    assert.equal(viewerMetrics.initialShellActive, true);
    assert.equal(viewerMetrics.hasEnvMap, true);
    assert.equal(viewerMetrics.hasToggleButton, true);

    for (const c of CAPTURES) {
      const stateAfter = await page.evaluate(async (s) => {
        const ha = document.querySelector("home-assistant");
        const main = ha?.shadowRoot?.querySelector("home-assistant-main");
        const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
        const panel = res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
        const v3 = panel.renderRoot.querySelector("fp3d-view3d");
        const v = v3.viewer;
        panel._exteriorShell = s.shell;
        panel._explode = s.explode;
        panel._hasExplodePref = true;
        panel._floorId = s.floor;
        v3.exteriorShell = s.shell;
        v3.explode = s.explode;
        v3.floorId = s.floor;
        v.setExteriorShell(s.shell);
        v.setExplode(s.explode);
        v.setFloorStack(s.stack);
        v.setFloor(s.floor, false);
        v.setSun(s.sun);
        v.selectRoom(null);
        await new Promise((r) => setTimeout(r, 350));
        const tgt = v.controls.view.target.clone().set(s.pose.target[0], s.pose.target[1], s.pose.target[2]);
        v.controls.flyTo({ target: tgt, radius: s.pose.radius, phi: s.pose.phi, theta: s.pose.theta }, 0, true);
        v.wake();
        await new Promise((r) => setTimeout(r, 900));
        return { shellVisible: v.isExteriorShellActive() };
      }, c);
      modeAudit[c.file] = stateAfter.shellVisible;
      await page.screenshot({ path: path.join(SHOT_DIR, c.file) });
      console.log("Captured:", c.file, "shellVisible=", stateAfter.shellVisible);
    }

    assert.equal(modeAudit["01_golden_hour_three_quarter_hero.png"], true);
    assert.equal(modeAudit["10_manual_toggle_exterior_shell_off.png"], false);
    assert.equal(modeAudit["11_auto_hide_isolated_level3_domolux.png"], false);
  } finally {
    await browser.close();
  }

  const logs = execSync(`docker logs ${CONTAINER} --since 3m 2>&1 || true`, { encoding: "utf8" });
  const neonLogErrors = logs.split("\n").filter((l) => /neonplan3d/i.test(l) && /(ERROR|Exception|Traceback)/i.test(l));

  const summary = {
    timestamp: new Date().toISOString(),
    baselinePlanId: SOURCE_PLAN_ID,
    baselineRevision: setupReport.baselineRevision,
    baselineSha256: sha256(setupReport.baselineBuilding),
    phase9PlanId: setupReport.phase9PlanId,
    phase9Revision: setupReport.phase9Revision,
    phase9Sha256: sha256(setupReport.phase9Building),
    viewerMetrics,
    modeAudit,
    consoleErrors,
    pageErrors,
    failedRequests,
    neonLogErrors,
    captures: CAPTURES.map((c) => c.file),
  };
  fs.writeFileSync(path.join(OUT_DIR, "phase9_staging_summary.json"), JSON.stringify(summary, null, 2));
  console.log("Summary:", JSON.stringify({ ...summary, neonLogErrorsCount: neonLogErrors.length }, null, 2));
  assert.equal(consoleErrors.length, 0);
  assert.equal(pageErrors.length, 0);
  assert.equal(failedRequests.length, 0);
  assert.equal(neonLogErrors.length, 0);
})();
