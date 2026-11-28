import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.3.1");
mkdirSync(outputDir, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
};

// 1. Static file server with explicit texture routing
const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Check texture route
  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const texPath = join(root, "custom_components/neonplan3d/frontend/textures", texName);
    if (existsSync(texPath)) {
      res.writeHead(200, { "content-type": "image/png" });
      res.end(readFileSync(texPath));
      return;
    }
  }

  const p = normalize(pathname).replace(/^([/\\])+/, "");
  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html?nopro`;

console.log(`[Phase 2.3.1 Audit] Server listening on ${url}`);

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

const auditReport = {
  auditPhase: "2.3.1",
  timestamp: new Date().toISOString(),
  environment: {
    cpu: "Intel Core i3-6100U CPU @ 2.30GHz",
    gpu: "Intel HD Graphics 520 (Skylake GT2)",
    mesa: "26.1.6-1",
    chrome: "149.0.7827.200",
    display: ":0",
  },
  scenes: {},
  scaling: {},
  extendedBenchmark: {},
  lifecycle: {},
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  const networkErrors = [];
  page.on("requestfailed", (req) => {
    networkErrors.push({ url: req.url(), errorText: req.failure()?.errorText });
  });

  const consoleLogs = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warn") {
      consoleLogs.push({ type: msg.type(), text: msg.text() });
    }
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Import Desk Pack & Reload Packs properly
  const deskPackRaw = readFileSync(join(root, "domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack"), "utf8");
  const doorsPackRaw = readFileSync(join(root, "domolux/dist/domolux_architectural_doors_2_2.fp3dpack"), "utf8");

  console.log("[Phase 2.3.1 Audit] Importing packs and triggering controller pack reload...");
  await page.evaluate(async (deskRaw, doorsRaw) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    await hass.callWS({ type: "neonplan3d/packs/import", pack: deskRaw });
    await hass.callWS({ type: "neonplan3d/packs/import", pack: doorsRaw });

    // Explicitly invoke building controller reloadPacks to populate library in-memory
    if (panel.building?.reloadPacks) {
      await panel.building.reloadPacks();
    }
  }, deskPackRaw, doorsPackRaw);

  await new Promise((r) => setTimeout(r, 1500));

  // Verify pack availability
  const packStatus = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const bc = panel.building;
    return {
      packsLoaded: bc?.packsLoaded,
      packCount: bc?.packs?.length ?? 0,
      packIds: bc?.packs?.map((p) => p.id) ?? [],
    };
  });
  console.log("[Phase 2.3.1 Audit] In-Memory Pack Status:", packStatus);
  auditReport.packStatus = packStatus;

  // --------------------------------------------------------------------------
  // SCENE 1: Executive Desk in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 1: Executive Desk...");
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

  // Set camera for desk closeup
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

  const screenshotDesk = join(outputDir, "audit_scene1_desk_genuine.png");
  await page.screenshot({ path: screenshotDesk });
  console.log(`[Phase 2.3.1 Audit] Screenshot 1 saved: ${screenshotDesk}`);

  const deskAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    const furn = fv.furnMesh;
    const geo = furn?.geometry;
    const mat = furn?.material;

    const materialsArray = Array.isArray(mat) ? mat : [mat];
    const matDetails = materialsArray.map((m) => ({
      name: m?.name,
      type: m?.type,
      hasMap: !!m?.map,
      mapName: m?.map?.name,
      mapLoaded: !!(m?.map?.image && m?.map?.image?.width > 0),
      mapWidth: m?.map?.image?.width,
      mapHeight: m?.map?.image?.height,
      hasRoughnessMap: !!m?.roughnessMap,
      hasNormalMap: !!m?.normalMap,
      roughness: m?.roughness,
      metalness: m?.metalness,
    }));

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      furnMeshExists: !!furn,
      furnMeshVisible: furn?.visible,
      geometryVertexCount: geo?.getAttribute("position")?.count,
      hasUvAttribute: geo?.hasAttribute("uv"),
      hasNormalAttribute: geo?.hasAttribute("normal"),
      groups: geo?.groups?.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })) ?? [],
      materials: matDetails,
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 1 Detailed Inspection (Desk):", JSON.stringify(deskAudit, null, 2));
  auditReport.scenes.desk = deskAudit;

  // --------------------------------------------------------------------------
  // SCENE 2: Concealed Door in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 2: Flush Concealed Door...");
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

  const screenshotConcealed = join(outputDir, "audit_scene2_concealed_door_genuine.png");
  await page.screenshot({ path: screenshotConcealed });
  console.log(`[Phase 2.3.1 Audit] Screenshot 2 saved: ${screenshotConcealed}`);

  const concealedAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    const frames = fv.framesMesh;
    const geo = frames?.geometry;
    const mat = frames?.material;

    const materialsArray = Array.isArray(mat) ? mat : [mat];
    const matDetails = materialsArray.map((m) => ({
      name: m?.name,
      type: m?.type,
      hasMap: !!m?.map,
      mapName: m?.map?.name,
      mapLoaded: !!(m?.map?.image && m?.map?.image?.width > 0),
    }));

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      framesMeshExists: !!frames,
      geometryVertexCount: geo?.getAttribute("position")?.count,
      hasUvAttribute: geo?.hasAttribute("uv"),
      hasNormalAttribute: geo?.hasAttribute("normal"),
      groups: geo?.groups?.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })) ?? [],
      materials: matDetails,
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 2 Inspection (Concealed Door):", JSON.stringify(concealedAudit, null, 2));
  auditReport.scenes.concealedDoor = concealedAudit;

  // --------------------------------------------------------------------------
  // SCENE 3: Grand Pivot Door in Presentation Tier
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 3: Grand Pivot Door...");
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

  const screenshotPivot = join(outputDir, "audit_scene3_pivot_door_genuine.png");
  await page.screenshot({ path: screenshotPivot });
  console.log(`[Phase 2.3.1 Audit] Screenshot 3 saved: ${screenshotPivot}`);

  const pivotAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    const frames = fv.framesMesh;
    const geo = frames?.geometry;
    const mat = frames?.material;

    const materialsArray = Array.isArray(mat) ? mat : [mat];
    const matDetails = materialsArray.map((m) => ({
      name: m?.name,
      type: m?.type,
      hasMap: !!m?.map,
      mapName: m?.map?.name,
      mapLoaded: !!(m?.map?.image && m?.map?.image?.width > 0),
    }));

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      framesMeshExists: !!frames,
      geometryVertexCount: geo?.getAttribute("position")?.count,
      hasUvAttribute: geo?.hasAttribute("uv"),
      hasNormalAttribute: geo?.hasAttribute("normal"),
      groups: geo?.groups?.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })) ?? [],
      materials: matDetails,
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 3 Inspection (Pivot Door):", JSON.stringify(pivotAudit, null, 2));
  auditReport.scenes.pivotDoor = pivotAudit;

  // --------------------------------------------------------------------------
  // SCENE 4: Combined Showcase (Desk + Concealed Door + Pivot Door)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 4: Combined Showcase...");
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

  const screenshotShowcase = join(outputDir, "audit_scene4_showcase_genuine.png");
  await page.screenshot({ path: screenshotShowcase });
  console.log(`[Phase 2.3.1 Audit] Screenshot 4 saved: ${screenshotShowcase}`);

  const showcaseAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      furnMeshGroups: fv.furnMesh?.geometry?.groups?.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })) ?? [],
      framesMeshGroups: fv.framesMesh?.geometry?.groups?.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })) ?? [],
      furnMeshMaterials: Array.isArray(fv.furnMesh?.material) ? fv.furnMesh.material.map((m) => m?.name) : [fv.furnMesh?.material?.name],
      framesMeshMaterials: Array.isArray(fv.framesMesh?.material) ? fv.framesMesh.material.map((m) => m?.name) : [fv.framesMesh?.material?.name],
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 4 Combined Showcase Inspection:", JSON.stringify(showcaseAudit, null, 2));
  auditReport.scenes.showcase = showcaseAudit;

  // --------------------------------------------------------------------------
  // EXTENDED BENCHMARK: 3 Runs of 500 Frames (1,500 frames total)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Running Extended GPU Benchmark (3 runs x 500 frames)...");
  const runs = [];

  for (let runIdx = 1; runIdx <= 3; runIdx++) {
    console.log(`[Phase 2.3.1 Audit] Executing benchmark run ${runIdx}/3...`);
    // 2-second warm-up
    await page.evaluate(async () => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => requestAnimationFrame(() => {
          viewer.controls.view.theta += 0.005;
          viewer.controls.events.change();
          viewer.invalidate();
          r();
        }));
      }
    });

    const runResult = await page.evaluate(async () => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

      const frameTimes = [];
      let lastTime = performance.now();

      for (let i = 0; i < 500; i++) {
        await new Promise((resolveFrame) => {
          requestAnimationFrame(() => {
            const now = performance.now();
            frameTimes.push(now - lastTime);
            lastTime = now;
            viewer.controls.view.theta += 0.003;
            viewer.controls.events.change();
            viewer.invalidate();
            resolveFrame();
          });
        });
      }

      const sorted = [...frameTimes].sort((a, b) => a - b);
      const sum = frameTimes.reduce((a, b) => a + b, 0);
      const mean = sum / frameTimes.length;
      const median = sorted[Math.floor(sorted.length * 0.5)];
      const p90 = sorted[Math.floor(sorted.length * 0.9)];
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const p99 = sorted[Math.floor(sorted.length * 0.99)];
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      const variance = frameTimes.reduce((acc, t) => acc + (t - mean) ** 2, 0) / frameTimes.length;
      const stdDev = Math.sqrt(variance);

      return {
        sampleCount: frameTimes.length,
        meanMs: Number(mean.toFixed(2)),
        medianMs: Number(median.toFixed(2)),
        p90Ms: Number(p90.toFixed(2)),
        p95Ms: Number(p95.toFixed(2)),
        p99Ms: Number(p99.toFixed(2)),
        minMs: Number(min.toFixed(2)),
        maxMs: Number(max.toFixed(2)),
        stdDevMs: Number(stdDev.toFixed(2)),
        fps: Number((1000 / mean).toFixed(1)),
        framesOver16_67: frameTimes.filter((t) => t > 16.67).length,
        framesOver20: frameTimes.filter((t) => t > 20.0).length,
        framesOver25: frameTimes.filter((t) => t > 25.0).length,
        framesOver33_33: frameTimes.filter((t) => t > 33.33).length,
        framesOver50: frameTimes.filter((t) => t > 50.0).length,
      };
    });

    console.log(`[Phase 2.3.1 Audit] Run ${runIdx} Results:`, runResult);
    runs.push(runResult);
  }

  auditReport.extendedBenchmark = {
    runs,
    overallMeanFps: Number((runs.reduce((a, r) => a + r.fps, 0) / runs.length).toFixed(1)),
    overallMeanMs: Number((runs.reduce((a, r) => a + r.meanMs, 0) / runs.length).toFixed(2)),
    overallP95Ms: Number((runs.reduce((a, r) => a + r.p95Ms, 0) / runs.length).toFixed(2)),
  };

  // --------------------------------------------------------------------------
  // SCENE 5: Multi-Instance Scaling Test (5 Desks + 4 Doors)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 5: Multi-Instance Scaling Test...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const desks = [];
    for (let i = 0; i < 5; i++) {
      desks.push({
        id: `desk_multi_${i}`,
        type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
        x: 2.5 + (i % 3) * 3.0,
        z: 2.5 + Math.floor(i / 3) * 3.0,
        w: 2.2,
        d: 1.1,
        h: 0.76,
        rotation: 0,
      });
    }

    const floor = {
      id: "fl_scaling",
      name: "Level 01 — Corporate Showroom",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "corporate_hall",
          name: "Grand Showroom",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [16, 0], [16, 12], [0, 12]],
        },
      ],
      openings: [
        {
          id: "door_scale_1",
          room_id: "corporate_hall",
          edge: 0,
          offset: 3.0,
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
          id: "door_scale_2",
          room_id: "corporate_hall",
          edge: 0,
          offset: 6.0,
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
        {
          id: "door_scale_3",
          room_id: "corporate_hall",
          edge: 0,
          offset: 9.0,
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
          id: "door_scale_4",
          room_id: "corporate_hall",
          edge: 0,
          offset: 12.0,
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
      furniture: desks,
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

  const scalingAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    return {
      desksCount: 5,
      doorsCount: 4,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      furnMeshGroups: fv.furnMesh?.geometry?.groups?.length ?? 0,
      framesMeshGroups: fv.framesMesh?.geometry?.groups?.length ?? 0,
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 5 Multi-Instance Scaling Audit:", scalingAudit);
  auditReport.scaling = scalingAudit;

  // --------------------------------------------------------------------------
  // SCENE 6: Negative Control (Performance Tier)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Setting up Scene 6: Negative Control (Performance Tier)...");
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
        presentation_tier: false,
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

  const screenshotPerf = join(outputDir, "audit_scene6_negative_control.png");
  await page.screenshot({ path: screenshotPerf });
  console.log(`[Phase 2.3.1 Audit] Screenshot 6 saved: ${screenshotPerf}`);

  const perfAudit = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const fv = viewer.floors[0];

    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
      furnMeshMaterialType: fv.furnMesh?.material?.type,
      isBasicMaterial: fv.furnMesh?.material?.type === "MeshBasicMaterial",
    };
  });
  console.log("[Phase 2.3.1 Audit] Scene 6 Negative Control Audit:", perfAudit);
  auditReport.scenes.negativeControl = perfAudit;

  // --------------------------------------------------------------------------
  // LIFECYCLE & STABILITY: 20 Performance <-> Presentation transitions
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.1 Audit] Running 20 Performance <-> Presentation tier transitions...");
  const transitionResults = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;

    const initialTextures = renderer.info.memory.textures;
    const initialGeometries = renderer.info.memory.geometries;

    for (let i = 0; i < 20; i++) {
      viewer.setPresentationTier(i % 2 === 0);
      viewer.rebuild();
      await new Promise((r) => setTimeout(r, 50));
    }

    return {
      initialTextures,
      initialGeometries,
      finalTextures: renderer.info.memory.textures,
      finalGeometries: renderer.info.memory.geometries,
      stable: Math.abs(renderer.info.memory.geometries - initialGeometries) <= 5,
    };
  });
  console.log("[Phase 2.3.1 Audit] Lifecycle Transition Results:", transitionResults);
  auditReport.lifecycle = transitionResults;

  auditReport.networkErrors = networkErrors;
  auditReport.consoleLogs = consoleLogs;

  const resultsPath = join(outputDir, "audit_investigation_results.json");
  writeFileSync(resultsPath, JSON.stringify(auditReport, null, 2), "utf8");
  console.log(`[Phase 2.3.1 Audit] Audit report saved to ${resultsPath}`);

} finally {
  await browser.close();
  server.close();
}
