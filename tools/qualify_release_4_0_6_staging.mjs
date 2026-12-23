#!/usr/bin/env node
/**
 * NeonPlan 3D v4.0.6 — Consolidated DOMOLUX Phase 6 + Phase 7 + Phase 8 (+ Phase 9) Staging Qualification.
 * Runs strictly against the isolated staging instance http://127.0.0.1:8125 (container domolux-ha-test)
 * on the latest cumulative project p4f02888302. Production http://192.168.100.92:8123 is never touched.
 */
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const HA_BASE = process.env.HA_STAGING_URL || "http://127.0.0.1:8125";
const HA_USER = process.env.HA_STAGING_USER || "staging_admin";
const HA_PASS = process.env.HA_STAGING_PASS || "DomoluxStaging2026!";
const PLAN_ID = process.env.PLAN_ID || "p4f02888302";
const CONTAINER = "domolux-ha-test";
const REL_DIR = path.resolve("artifacts/domolux_headquarters/release");
const CAP_DIR = path.join(REL_DIR, "v4_0_6_staging_captures");
fs.mkdirSync(CAP_DIR, { recursive: true });

const GOLDEN_SUN = { elevation: 18.5, azimuth: 128 };
const TWILIGHT_SUN = { elevation: -4.2, azimuth: 252 };
const DAY_SUN = { elevation: 52, azimuth: 210 };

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

/** name, floor, shell, explode, stack, sun, camera pose */
const CAPTURES = [
  { file: "01_full_landmark_site_hero.png", floor: null, shell: true, explode: false, stack: "dim", sun: GOLDEN_SUN,
    pose: { target: [-3.5, 8.2, 0.0], radius: 52.0, phi: 1.08, theta: 1.05 } },
  { file: "02_ground_parking_and_landscape.png", floor: null, shell: false, explode: false, stack: "dim", sun: DAY_SUN,
    pose: { target: [-4.0, 1.2, 6.0], radius: 44.0, phi: 1.30, theta: -0.55 } },
  { file: "03_entrance_plaza_and_reflecting_pools.png", floor: "floor_level_01_clinic", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-14.5, 2.0, -3.0], radius: 26.0, phi: 1.31, theta: -1.15 } },
  { file: "04_all_five_floors_stacked_elevation.png", floor: null, shell: false, explode: false, stack: "dim", sun: DAY_SUN,
    pose: { target: [-1.5, 8.8, 1.5], radius: 62.0, phi: 1.30, theta: 1.5708 } },
  { file: "05_floors_apart_five_worlds.png", floor: null, shell: false, explode: true, stack: "dim", sun: DAY_SUN,
    pose: { target: [-3.2, 11.5, 0.0], radius: 62.0, phi: 1.05, theta: 1.08 } },
  { file: "06_level3_domolux_phase7_interior.png", floor: "floor_level_03_domolux", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-3.4, 8.3, -0.3], radius: 9.8, phi: 0.72, theta: -0.45 } },
  { file: "07_level3_tech_lab_variants.png", floor: "floor_level_03_domolux", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-3.7, 8.2, 25.8], radius: 10.2, phi: 0.76, theta: 0.58 } },
  { file: "08_level3_ceo_executive_office.png", floor: "floor_level_03_domolux", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-2.8, 8.2, 13.0], radius: 10.6, phi: 0.74, theta: 0.42 } },
  { file: "09_level3_flagship_boardroom.png", floor: "floor_level_03_domolux", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-3.5, 8.2, -22.9], radius: 11.0, phi: 0.74, theta: -0.35 } },
  { file: "10_rooftop_terrace_and_crown.png", floor: "floor_level_05_rooftop", shell: false, explode: false, stack: "none", sun: DAY_SUN,
    pose: { target: [-4.0, 16.5, -1.0], radius: 34.0, phi: 1.06, theta: 1.24 } },
  { file: "11_facade_and_signage_macro.png", floor: null, shell: true, explode: false, stack: "dim", sun: GOLDEN_SUN,
    pose: { target: [1.5, 9.5, -0.5], radius: 15.0, phi: 1.24, theta: 1.24 } },
  { file: "12_twilight_illumination.png", floor: null, shell: true, explode: false, stack: "dim", sun: TWILIGHT_SUN,
    pose: { target: [-3.2, 8.2, 0.0], radius: 50.0, phi: 1.08, theta: 1.05 } },
  { file: "13_plaza_eye_level_totem_and_vestibule.png", floor: null, shell: true, explode: false, stack: "dim", sun: GOLDEN_SUN,
    pose: { target: [-13.8, 3.2, -3.5], radius: 22.0, phi: 1.33, theta: -1.16 } },
];

const PANEL_FN = `(() => {
  const ha = document.querySelector("home-assistant");
  const main = ha?.shadowRoot?.querySelector("home-assistant-main");
  const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
  return res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
})()`;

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
    protocolTimeout: 180000,
    args: ["--no-sandbox", "--window-size=1600,1000"],
  });

  let uiState = {};
  let perf = {};
  const shellAudit = {};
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
      while (Date.now() - t0 < 30000) {
        panel = findPanel();
        if (panel?.hass && panel.data?.planId === expectedPlan && panel.renderRoot?.querySelector("fp3d-view3d")?.viewer) break;
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!panel) return { ok: false };
      await new Promise((r) => setTimeout(r, 3000));
      const v3 = panel.renderRoot.querySelector("fp3d-view3d");
      const v = v3.viewer;
      const b = panel.data?.building;
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(b)));
      const buildingSha256 = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, "0")).join("");
      const named = [];
      v.scene.traverse((o) => { if (/^(site-|domolux-)/.test(o.name || "")) named.push(o.name); });
      const envelopes = [];
      v.scene.traverse((o) => { if (/envelope/i.test(o.name || "")) envelopes.push(o.name); });
      return {
        ok: true,
        planId: panel.data?.planId,
        revision: panel.data?.revision,
        buildingSha256,
        backendVersion: panel.data?.backendVersion,
        frontendVersion: panel.data?.frontendVersion,
        versionGap: panel.data?.versionGap ?? null,
        effectiveLook: v3.effectiveStyle?.()?.id,
        landmarkSite: !!b?.settings?.landmark_site,
        presentationTier: !!b?.settings?.presentation_tier,
        floor0Name: b?.floors?.[0]?.name,
        floorNames: (b?.floors || []).map((f) => f.name),
        floorArchetypes: (b?.floors || []).map((f) => f.archetype ?? null),
        level3Items: b?.floors?.[2]?.furniture?.length,
        stackedByDefault: v3.explode === false && panel._hasExplodePref === false,
        exteriorShellAvailable: typeof v.setExteriorShell === "function",
        exteriorShellActive: v.isExteriorShellActive?.() ?? null,
        hasEnvMap: !!v.scene.environment,
        toneMapping: v.renderer.toneMapping,
        shadowType: v.renderer.shadowMap.type,
        namedSiteAndShellObjects: [...new Set(named)],
        envelopeObjects: envelopes,
      };
    }, PLAN_ID);

    assert.equal(uiState.ok, true, "Panel must initialize on the cumulative staging plan");
    assert.equal(uiState.backendVersion, "4.0.6");
    assert.equal(uiState.frontendVersion, "4.0.6");
    assert.equal(uiState.versionGap, null);
    assert.equal(uiState.effectiveLook, "cozy", "Auto-cozy landmark default must still apply");
    assert.equal(uiState.landmarkSite, true);
    assert.equal(uiState.presentationTier, true);
    assert.equal(uiState.floor0Name, "Dental Clinic", "Phase 8 tenant rename must be present");
    assert.equal(uiState.level3Items, 162, "Phase 7 Level 3 must carry all 162 items");
    assert.equal(
      uiState.buildingSha256,
      "6a561f74f730ebd36fe8f5df08ccc5983cd47ce9d8bd58fd9fe6e0b796e9e8a2",
      "Loaded building must be byte-identical to the exported migration source",
    );
    assert.deepEqual(
      uiState.floorArchetypes,
      ["clinic_travertine", "studio_timber_steel", "domolux_monolith", "law_colonnade", "rooftop_sky_resort"],
      "All five Phase 6 floor archetypes must survive",
    );
    assert.equal(uiState.shadowType, 2, "PCFSoftShadowMap (=2) must stay enabled");
    assert.equal(uiState.stackedByDefault, true, "Phase 8 stacked landmark default must apply with no saved preference");
    assert.ok(uiState.namedSiteAndShellObjects.length > 0, "Phase 6 site groups and Phase 9 shell must exist in the scene");

    for (const c of CAPTURES) {
      const state = await page.evaluate(async (s) => {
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
        await new Promise((r) => setTimeout(r, 400));
        const tgt = v.controls.view.target.clone().set(s.pose.target[0], s.pose.target[1], s.pose.target[2]);
        v.controls.flyTo({ target: tgt, radius: s.pose.radius, phi: s.pose.phi, theta: s.pose.theta }, 0, true);
        v.wake();
        await new Promise((r) => setTimeout(r, 1000));
        return {
          shellActive: v.isExteriorShellActive?.() ?? null,
          look: v3.effectiveStyle?.()?.id,
          appliedFloorId: v.floorId ?? null,
          appliedExplode: v.explode ?? null,
          appliedSunElevation: v.sun?.elevation ?? null,
          panelFloorId: panel._floorId ?? null,
          cameraRadius: Math.round((v.controls.view?.radius ?? 0) * 10) / 10,
          drawCalls: v.renderer.info.render.calls,
          triangles: v.renderer.info.render.triangles,
          geometries: v.renderer.info.memory.geometries,
          textures: v.renderer.info.memory.textures,
          programs: v.renderer.info.programs?.length ?? null,
        };
      }, c);
      assert.equal(state.appliedFloorId, c.floor, `${c.file}: viewer floor must be ${c.floor}`);
      assert.equal(state.panelFloorId, c.floor, `${c.file}: panel floor must be ${c.floor}`);
      assert.equal(state.appliedExplode, c.explode, `${c.file}: explode state must apply`);
      assert.equal(state.appliedSunElevation, c.sun.elevation, `${c.file}: sun elevation must apply`);
      assert.equal(state.shellActive, c.shell, `${c.file}: exterior shell state must apply`);
      assert.ok(
        Math.abs(state.cameraRadius - c.pose.radius) < 1.5,
        `${c.file}: camera radius must reach ${c.pose.radius} (got ${state.cameraRadius})`,
      );
      shellAudit[c.file] = { shellActive: state.shellActive, look: state.look, floor: state.appliedFloorId, sun: state.appliedSunElevation };
      await page.screenshot({ path: path.join(CAP_DIR, c.file) });
      console.log("Captured:", c.file, JSON.stringify(state));
    }

    // Frame-time distribution over 120 frames in the hero pose (shell on).
    perf = await page.evaluate(async () => {
      const ha = document.querySelector("home-assistant");
      const main = ha?.shadowRoot?.querySelector("home-assistant-main");
      const res = main?.shadowRoot?.querySelector("partial-panel-resolver");
      const panel = res?.querySelector("ha-panel-custom")?.querySelector("neonplan3d-panel");
      const v = panel.renderRoot.querySelector("fp3d-view3d").viewer;
      const frames = [];
      await new Promise((resolve) => {
        let last = performance.now();
        let n = 0;
        const step = () => {
          const now = performance.now();
          frames.push(now - last);
          last = now;
          if (++n < 120) requestAnimationFrame(step); else resolve();
        };
        requestAnimationFrame(step);
      });
      frames.sort((a, b) => a - b);
      const q = (p) => Math.round(frames[Math.min(frames.length - 1, Math.floor(frames.length * p))] * 100) / 100;
      return {
        sampleCount: frames.length,
        medianFrameMs: q(0.5),
        p95FrameMs: q(0.95),
        maxFrameMs: q(0.999),
        approxFpsFromMedian: Math.round(1000 / q(0.5)),
        drawCalls: v.renderer.info.render.calls,
        triangles: v.renderer.info.render.triangles,
        geometries: v.renderer.info.memory.geometries,
        textures: v.renderer.info.memory.textures,
        programs: v.renderer.info.programs?.length ?? null,
      };
    });
  } finally {
    await browser.close();
  }

  const logs = execSync(`docker logs ${CONTAINER} --since 4m 2>&1 || true`, { encoding: "utf8" });
  const neonLogErrors = logs.split("\n").filter((l) => /neonplan3d/i.test(l) && /(ERROR|Exception|Traceback)/i.test(l));
  const badTextures = texRequests.filter((t) => t.status >= 400);

  const summary = {
    timestamp: new Date().toISOString(),
    release_version: "4.0.6",
    environment: HA_BASE,
    plan: { id: PLAN_ID, revision: uiState.revision, sha256: uiState.buildingSha256 },
    uiState,
    shellAudit,
    performance: perf,
    textureRequests: { count: texRequests.length, failed: badTextures.length, unique: [...new Set(texRequests.map((t) => t.url))] },
    consoleErrors,
    pageErrors,
    failedRequests,
    neonLogErrors,
    captures: CAPTURES.map((c) => c.file),
  };
  fs.writeFileSync(path.join(REL_DIR, "staging_4_0_6_qualification.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify({ ...summary, consoleErrors, pageErrors, failedRequests, neonLogErrors }, null, 2));

  assert.equal(badTextures.length, 0, "No PBR texture may fail to load");
  assert.equal(consoleErrors.length, 0);
  assert.equal(pageErrors.length, 0);
  assert.equal(failedRequests.length, 0);
  assert.equal(neonLogErrors.length, 0);
  assert.equal(shellAudit["01_full_landmark_site_hero.png"].shellActive, true, "Exterior shell must be on for the hero view");
  assert.equal(shellAudit["06_level3_domolux_phase7_interior.png"].shellActive, false, "Shell must step aside for the Level 3 interior");
  assert.equal(shellAudit["06_level3_domolux_phase7_interior.png"].look, "cozy", "Level 3 interior must present in cozy");
  assert.ok(summary.textureRequests.count > 0, "PBR textures must actually be requested");
  assert.ok(perf.p95FrameMs > 0 && perf.p95FrameMs < 250, `p95 frame time must stay sane (got ${perf.p95FrameMs} ms)`);
  console.log("STAGING QUALIFICATION v4.0.6: PASS");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
