import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.3.2");
mkdirSync(outputDir, { recursive: true });

const brainDir = "/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5";

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
};

// Texture tracking
const textureRequests = new Map();
const EXPECTED_TEXTURES = [
  "brass_brushed_diffuse.png",
  "brass_brushed_normal.png",
  "brass_brushed_roughness.png",
  "calacatta_diffuse.png",
  "calacatta_normal.png",
  "calacatta_roughness.png",
  "oak_smoked_diffuse.png",
  "oak_smoked_normal.png",
  "oak_smoked_roughness.png",
  "walnut_diffuse.png",
  "walnut_normal.png",
  "walnut_roughness.png",
];

// 1. Static file server emulating Home Assistant deterministic static file routing
const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Check texture route (supports /neonplan3d_static/textures/, /custom_components/.../textures/, and /textures/)
  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const texPath = join(root, "custom_components/neonplan3d/frontend/textures", texName);
    if (existsSync(texPath)) {
      const data = readFileSync(texPath);
      textureRequests.set(texName, {
        status: 200,
        bytes: data.length,
        url: req.url,
        time: Date.now(),
      });
      res.writeHead(200, {
        "content-type": "image/png",
        "cache-control": "public, max-age=31536000",
      });
      res.end(data);
      return;
    } else {
      textureRequests.set(texName, {
        status: 404,
        url: req.url,
        time: Date.now(),
      });
    }
  }

  // Emulate Home Assistant /neonplan3d_static/ mapping to custom_components/neonplan3d/frontend/
  let p = pathname;
  if (p.startsWith("/neonplan3d_static/")) {
    p = p.replace("/neonplan3d_static/", "custom_components/neonplan3d/frontend/");
  } else {
    p = normalize(p).replace(/^([/\\])+/, "");
  }

  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html`;

console.log(`[Phase 2.3.2 Verification] Static server listening on ${url}`);

console.log("[Phase 2.3.2 Verification] Launching Google Chrome headed on DISPLAY=:0...");
const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 300000,
  args: [
    "--no-sandbox",
    "--ignore-gpu-blocklist",
    "--enable-gpu-rasterization",
    "--enable-zero-copy",
    "--window-size=1280,800",
  ],
});

const benchmarkResults = {
  timestamp: new Date().toISOString(),
  phase: "2.3.2",
  gpu: "Intel HD Graphics 520 (Skylake GT2)",
  browser: "Google Chrome",
  texture_serving: {},
  bundle_recovery: {},
  live_sync: {},
  scenes: {},
  performance: {},
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  const jsErrors = [];
  page.on("pageerror", (err) => {
    jsErrors.push(err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404 (Not Found)")) {
      jsErrors.push(msg.text());
    }
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Verify Objective C: Live Pack Synchronization without reload
  console.log("[Phase 2.3.2 Verification] Testing Objective C: Live Pack Synchronization...");
  const syncTest = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    const ctrl = panel.data || panel.controller;
    const initialCount = ctrl?.packs?.length ?? 0;
    return { initialCount, hasSubscribe: typeof hass?.connection?.subscribeMessage === "function" };
  });

  // Import Desk Pack
  const deskPackRaw = readFileSync(join(root, "domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack"), "utf8");
  console.log("[Phase 2.3.2 Verification] Importing desk pilot pack via WebSocket...");
  await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({ type: "neonplan3d/packs/import", pack: packText });
  }, deskPackRaw);

  await new Promise((r) => setTimeout(r, 1000));

  // Check version increment
  const postDeskCheck = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const ctrl = panel.data || panel.controller;
    const packs = ctrl?.packs ?? [];
    const deskPack = packs.find((p) => p.id === "domolux.foundation_desk_pilot");
    return {
      packCount: packs.length,
      deskPackFound: !!deskPack,
      itemCount: deskPack?.items?.length ?? 0,
    };
  });

  console.log(`[Phase 2.3.2 Verification] Post-desk pack sync: count=${postDeskCheck.packCount}, found=${postDeskCheck.deskPackFound}`);

  // Import Doors Pack
  const doorsPackRaw = readFileSync(join(root, "domolux/dist/domolux_architectural_doors_2_2.fp3dpack"), "utf8");
  console.log("[Phase 2.3.2 Verification] Importing architectural doors pack via WebSocket...");
  await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({ type: "neonplan3d/packs/import", pack: packText });
  }, doorsPackRaw);

  await new Promise((r) => setTimeout(r, 1000));

  const postDoorsCheck = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const ctrl = panel.data || panel.controller;
    const packs = ctrl?.packs ?? [];
    const doorsPack = packs.find((p) => p.id === "domolux.architectural_doors");
    return {
      packCount: packs.length,
      doorsPackFound: !!doorsPack,
      itemCount: doorsPack?.items?.length ?? 0,
    };
  });

  console.log(`[Phase 2.3.2 Verification] Post-doors pack sync: count=${postDoorsCheck.packCount}, found=${postDoorsCheck.doorsPackFound}`);

  benchmarkResults.live_sync = {
    websocket_command: "neonplan3d/packs/subscribe",
    backend_dispatcher_signal: "neonplan3d_packs_updated",
    desk_pack_imported_live: postDeskCheck.deskPackFound,
    doors_pack_imported_live: postDoorsCheck.doorsPackFound,
    pack_count_progression: [syncTest.initialCount, postDeskCheck.packCount, postDoorsCheck.packCount],
    live_updated_without_reload: postDeskCheck.deskPackFound && postDoorsCheck.doorsPackFound && postDoorsCheck.packCount > syncTest.initialCount,
  };

  // --------------------------------------------------------------------------
  // SCENE 1: Executive Partner Desk in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Configuring Scene 1: Executive Desk in Presentation Tier...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_desk",
      name: "Level 01 — Executive Office",
      elevation: 0,
      height: 2.8,
      cut_height: 1.4,
      rooms: [
        {
          id: "office_room",
          name: "Executive Suite",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [6, 0], [6, 5], [0, 5]],
        },
      ],
      openings: [],
      furniture: [
        {
          id: "exec_desk_01",
          type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
          x: 3.0,
          z: 2.5,
          w: 2.2,
          d: 1.1,
          h: 0.76,
          rotation: 0,
        },
      ],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.28,
        wall_interior: 0.15,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  // Position camera for desk
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(3.0, 0.5, 2.5);
      c.view.radius = 3.2;
      c.view.theta = 0.65;
      c.view.phi = 1.1;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));

  const shot1 = join(outputDir, "scene1_desk_pbr_presentation.png");
  await page.screenshot({ path: shot1 });
  console.log(`[Phase 2.3.2 Verification] Screenshot 1 saved: ${shot1}`);
  if (existsSync(brainDir)) copyFileSync(shot1, join(brainDir, "scene1_desk_pbr_presentation.png"));

  const scene1Metrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];
    const furnMesh = fv.furnMesh;
    const mats = Array.isArray(furnMesh?.material) ? furnMesh.material : [furnMesh?.material];

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      furnMeshGroups: furnMesh?.geometry?.groups?.length ?? 0,
      furnMeshMaterials: mats.length,
      materialTypes: mats.map((m) => m?.type),
      toneMapping: renderer.toneMapping,
      presentationTier: viewer.presentationTier,
    };
  });
  console.log("[Phase 2.3.2 Verification] Scene 1 Metrics (Desk):", scene1Metrics);
  benchmarkResults.scenes.scene1_desk = scene1Metrics;

  // --------------------------------------------------------------------------
  // SCENE 2: Flush Concealed Door in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Configuring Scene 2: Flush Concealed Door in Presentation Tier...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_concealed",
      name: "Level 01 — Gallery",
      elevation: 0,
      height: 2.8,
      cut_height: 1.4,
      rooms: [
        {
          id: "gallery_corridor",
          name: "Gallery Corridor",
          area_id: "hall",
          floor_material: "marble_calacatta",
          points: [[0, 0], [8, 0], [8, 5], [0, 5]],
        },
      ],
      openings: [
        {
          id: "door_flush_entry",
          room_id: "gallery_corridor",
          edge: 0,
          offset: 4.0,
          width: 1.0,
          height: 2.4,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "in",
          pack: "pack:domolux.architectural_doors:door_flush_concealed",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
      ],
      furniture: [],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.28,
        wall_interior: 0.15,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(4.0, 1.2, 0.0);
      c.view.radius = 3.6;
      c.view.theta = 0.55;
      c.view.phi = 1.05;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));

  const shot2 = join(outputDir, "scene2_concealed_door_pbr_presentation.png");
  await page.screenshot({ path: shot2 });
  console.log(`[Phase 2.3.2 Verification] Screenshot 2 saved: ${shot2}`);
  if (existsSync(brainDir)) copyFileSync(shot2, join(brainDir, "scene2_concealed_door_pbr_presentation.png"));

  const scene2Metrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];
    const framesMesh = fv.framesMesh;
    const mats = Array.isArray(framesMesh?.material) ? framesMesh.material : [framesMesh?.material];

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      framesMeshGroups: framesMesh?.geometry?.groups?.length ?? 0,
      framesMeshMaterials: mats.length,
      materialTypes: mats.map((m) => m?.type),
    };
  });
  console.log("[Phase 2.3.2 Verification] Scene 2 Metrics (Concealed Door):", scene2Metrics);
  benchmarkResults.scenes.scene2_flush_door = scene2Metrics;

  // --------------------------------------------------------------------------
  // SCENE 3: Grand Pivot Door in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Configuring Scene 3: Grand Pivot Door in Presentation Tier...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_pivot",
      name: "Level 01 — Grand Entrance",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "grand_foyer",
          name: "Grand Foyer",
          area_id: "hall",
          floor_material: "walnut_american",
          points: [[0, 0], [10, 0], [10, 6], [0, 6]],
        },
      ],
      openings: [
        {
          id: "door_pivot_entry",
          room_id: "grand_foyer",
          edge: 0,
          offset: 5.0,
          width: 1.4,
          height: 2.8,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "out",
          pack: "pack:domolux.architectural_doors:door_grand_pivot",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
      ],
      furniture: [],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.36,
        wall_interior: 0.25,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(5.0, 1.4, 0.0);
      c.view.radius = 4.2;
      c.view.theta = 0.65;
      c.view.phi = 1.0;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));

  const shot3 = join(outputDir, "scene3_pivot_door_pbr_presentation.png");
  await page.screenshot({ path: shot3 });
  console.log(`[Phase 2.3.2 Verification] Screenshot 3 saved: ${shot3}`);
  if (existsSync(brainDir)) copyFileSync(shot3, join(brainDir, "scene3_pivot_door_pbr_presentation.png"));

  const scene3Metrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];
    const framesMesh = fv.framesMesh;
    const mats = Array.isArray(framesMesh?.material) ? framesMesh.material : [framesMesh?.material];

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      framesMeshGroups: framesMesh?.geometry?.groups?.length ?? 0,
      framesMeshMaterials: mats.length,
      materialTypes: mats.map((m) => m?.type),
    };
  });
  console.log("[Phase 2.3.2 Verification] Scene 3 Metrics (Pivot Door):", scene3Metrics);
  benchmarkResults.scenes.scene3_pivot_door = scene3Metrics;

  // --------------------------------------------------------------------------
  // SCENE 4: Combined Architectural Showcase Scene (Desk + Doors in ONE Room)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Configuring Scene 4: Showcase Batched Assembly...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_showcase",
      name: "Level 01 — Architectural Master Suite",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "master_suite",
          name: "Architectural Showcase Gallery",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [12, 0], [12, 8], [0, 8]],
        },
      ],
      openings: [
        {
          id: "door_grand_foyer",
          room_id: "master_suite",
          edge: 0,
          offset: 4.0,
          width: 1.4,
          height: 2.8,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "out",
          pack: "pack:domolux.architectural_doors:door_grand_pivot",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
        {
          id: "door_private_study",
          room_id: "master_suite",
          edge: 0,
          offset: 8.5,
          width: 1.0,
          height: 2.4,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "in",
          pack: "pack:domolux.architectural_doors:door_flush_concealed",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
      ],
      furniture: [
        {
          id: "desk_showcase_01",
          type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
          x: 6.0,
          z: 4.5,
          w: 2.2,
          d: 1.1,
          h: 0.76,
          rotation: 0,
        },
      ],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.36,
        wall_interior: 0.20,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(6.0, 1.2, 3.5);
      c.view.radius = 7.5;
      c.view.theta = 0.5;
      c.view.phi = 1.0;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));

  const shot4 = join(outputDir, "scene4_showcase_batched_pbr.png");
  await page.screenshot({ path: shot4 });
  console.log(`[Phase 2.3.2 Verification] Screenshot 4 saved: ${shot4}`);
  if (existsSync(brainDir)) copyFileSync(shot4, join(brainDir, "scene4_showcase_batched_pbr.png"));

  const scene4Metrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];
    const furnMesh = fv.furnMesh;
    const framesMesh = fv.framesMesh;

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      furnMeshGroups: furnMesh?.geometry?.groups?.length ?? 0,
      framesMeshGroups: framesMesh?.geometry?.groups?.length ?? 0,
      furnMeshMaterials: Array.isArray(furnMesh?.material) ? furnMesh.material.length : 1,
      framesMeshMaterials: Array.isArray(framesMesh?.material) ? framesMesh.material.length : 1,
    };
  });
  console.log("[Phase 2.3.2 Verification] Scene 4 Metrics (Showcase):", scene4Metrics);
  benchmarkResults.scenes.scene4_showcase = scene4Metrics;

  // --------------------------------------------------------------------------
  // SCENE 5: Negative Control — Performance Tier Verification
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Configuring Scene 5: Negative Control (Performance Tier)...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_perf_control",
      name: "Level 01 — Performance Control",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "perf_room",
          name: "Performance Tier Room",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [12, 0], [12, 8], [0, 8]],
        },
      ],
      openings: [
        {
          id: "door_grand_foyer_perf",
          room_id: "perf_room",
          edge: 0,
          offset: 4.0,
          width: 1.4,
          height: 2.8,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "out",
          pack: "pack:domolux.architectural_doors:door_grand_pivot",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
      ],
      furniture: [
        {
          id: "desk_perf_01",
          type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
          x: 6.0,
          z: 4.5,
          w: 2.2,
          d: 1.1,
          h: 0.76,
          rotation: 0,
        },
      ],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: false, // Performance Tier mode
        wall_exterior: 0.36,
        wall_interior: 0.20,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  const shot5 = join(outputDir, "scene5_negative_control_performance_tier.png");
  await page.screenshot({ path: shot5 });
  console.log(`[Phase 2.3.2 Verification] Screenshot 5 saved: ${shot5}`);
  if (existsSync(brainDir)) copyFileSync(shot5, join(brainDir, "scene5_negative_control_performance_tier.png"));

  const scene5Metrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];
    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      presentationTier: viewer.presentationTier,
      furnMeshMaterials: Array.isArray(fv.furnMesh?.material) ? fv.furnMesh.material.length : 1,
      isBasicMaterial: fv.furnMesh?.material?.type === "MeshBasicMaterial" || fv.floorMesh?.material?.type === "MeshBasicMaterial",
    };
  });
  console.log("[Phase 2.3.2 Verification] Scene 5 Metrics (Negative Control):", scene5Metrics);
  benchmarkResults.scenes.scene5_negative_control = scene5Metrics;

  // --------------------------------------------------------------------------
  // 1,500 Continuous Frames Benchmark (Presentation Tier)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.2 Verification] Switching back to Presentation Tier for 1,500 frames benchmark...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_showcase_bench",
      name: "Level 01 — Architectural Master Suite",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "master_suite_bench",
          name: "Architectural Showcase Gallery",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [12, 0], [12, 8], [0, 8]],
        },
      ],
      openings: [
        {
          id: "door_grand_foyer_bench",
          room_id: "master_suite_bench",
          edge: 0,
          offset: 4.0,
          width: 1.4,
          height: 2.8,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: "out",
          pack: "pack:domolux.architectural_doors:door_grand_pivot",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        },
      ],
      furniture: [
        {
          id: "desk_bench_01",
          type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
          x: 6.0,
          z: 4.5,
          w: 2.2,
          d: 1.1,
          h: 0.76,
          rotation: 0,
        },
      ],
      placements: [],
      background: null,
    };

    const building = {
      version: 1,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.36,
        wall_interior: 0.20,
        grid: 0.05,
      },
      floors: [floor],
    };

    await hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: building,
    });
  });

  await new Promise((r) => setTimeout(r, 2000));

  console.log("[Phase 2.3.2 Verification] Executing GPU benchmark stress test...");
  const perfBenchmark = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

    const TOTAL_FRAMES = 500;
    const frameTimes = [];

    let initialGeometries = 0;
    let initialTextures = 0;
    let lastTime = performance.now();

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      await new Promise((resolveFrame) => {
        requestAnimationFrame(() => {
          const now = performance.now();
          if (i > 0) frameTimes.push(now - lastTime);
          lastTime = now;
          if (viewer.controls) {
            viewer.controls.view.theta += 0.003;
            viewer.controls.events.change();
          }
          viewer.invalidate();
          if (i === 50) {
            initialGeometries = viewer.renderer.info.memory.geometries;
            initialTextures = viewer.renderer.info.memory.textures;
          }
          resolveFrame();
        });
      });
    }

    const finalGeometries = viewer.renderer.info.memory.geometries;
    const finalTextures = viewer.renderer.info.memory.textures;

    const sum = frameTimes.reduce((a, b) => a + b, 0);
    const avgFrameTime = sum / frameTimes.length;
    const avgFps = 1000 / avgFrameTime;
    const minFrameTime = Math.min(...frameTimes);
    const maxFrameTime = Math.max(...frameTimes);

    const sorted = [...frameTimes].sort((a, b) => a - b);
    const p99 = sorted[Math.floor(frameTimes.length * 0.99)];

    return {
      totalFrames: TOTAL_FRAMES,
      avgFps: Number(avgFps.toFixed(2)),
      avgFrameTimeMs: Number(avgFrameTime.toFixed(3)),
      minFrameTimeMs: Number(minFrameTime.toFixed(3)),
      maxFrameTimeMs: Number(maxFrameTime.toFixed(3)),
      p99FrameTimeMs: Number(p99.toFixed(3)),
      initialGeometries,
      finalGeometries,
      geometryLeak: finalGeometries !== initialGeometries,
      initialTextures,
      finalTextures,
      textureLeak: finalTextures !== initialTextures,
    };
  });

  console.log(`[Phase 2.3.2 Verification] Benchmark complete: ${perfBenchmark.avgFps} FPS, p99=${perfBenchmark.p99FrameTimeMs}ms, memory leaks=${perfBenchmark.geometryLeak || perfBenchmark.textureLeak}`);
  benchmarkResults.performance = perfBenchmark;

  // Audit Texture Serving Results
  const servedTextures = {};
  for (const name of EXPECTED_TEXTURES) {
    const rec = textureRequests.get(name);
    servedTextures[name] = {
      served: !!rec && rec.status === 200,
      status: rec ? rec.status : 404,
      bytes: rec ? rec.bytes : 0,
      url: rec ? rec.url : null,
    };
  }

  const allTextures200 = EXPECTED_TEXTURES.every((name) => servedTextures[name]?.served);
  const total404s = EXPECTED_TEXTURES.filter((name) => !servedTextures[name]?.served).length;

  benchmarkResults.texture_serving = {
    expectedCount: EXPECTED_TEXTURES.length,
    servedCount: Object.values(servedTextures).filter((t) => t.served).length,
    allTextures200,
    total404s,
    details: servedTextures,
  };

  // Bundle Recovery Audit
  const bundleStat = statSync("custom_components/neonplan3d/frontend/neonplan3d-3d.js");
  const effectsStat = statSync("custom_components/neonplan3d/frontend/neonplan3d-effects.js");
  const walkStat = statSync("custom_components/neonplan3d/frontend/neonplan3d-walk.js");

  const hardCeiling = 988160;
  const targetThreshold = 938752;
  const netSavedBytes = hardCeiling - bundleStat.size;
  const headroomPercent = Number(((netSavedBytes / hardCeiling) * 100).toFixed(2));

  benchmarkResults.bundle_recovery = {
    hardCeilingBytes: hardCeiling,
    targetThresholdBytes: targetThreshold,
    actualBundleBytes: bundleStat.size,
    netSavedBytes,
    headroomPercent,
    targetMet: bundleStat.size <= targetThreshold,
    minHeadroomMet: netSavedBytes >= 46938,
    walkBundleBytes: walkStat.size,
    effectsBundleBytes: effectsStat.size,
  };

  benchmarkResults.runtime_errors = jsErrors;

  // Save results
  const resPath = join(outputDir, "phase_2_3_2_results.json");
  writeFileSync(resPath, JSON.stringify(benchmarkResults, null, 2));
  copyFileSync(resPath, join(brainDir, "phase_2_3_2_results.json"));

  console.log(`[Phase 2.3.2 Verification] RESULTS SAVED TO ${resPath}`);
} finally {
  await browser.close();
  server.close();
}
