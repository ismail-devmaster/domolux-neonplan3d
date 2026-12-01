import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.4.1");
const indivDir = resolve("artifacts/phase-2.4.1/individual_assets");
mkdirSync(outputDir, { recursive: true });
mkdirSync(indivDir, { recursive: true });

const brainDir = "/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5";

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json",
  ".fp3dpack": "application/json",
};

// 1. Static file server with texture routing & timing instrumentation
const textureRequests = new Map();
const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const possiblePaths = [
      join(root, "custom_components/neonplan3d/frontend/textures", texName),
      join(root, "frontend/src/textures", texName),
    ];
    for (const texPath of possiblePaths) {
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
      }
    }
  }

  const p = normalize(pathname).replace(/^([/\\])+/, "");
  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end("Not found");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html?nopro`;

console.log(`[Phase 2.4.1 Forensic Qualification] Server listening on ${url}`);
console.log("[Phase 2.4.1 Forensic Qualification] Launching Google Chrome headed on DISPLAY=:0...");

const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 600000,
  args: [
    "--no-sandbox",
    "--ignore-gpu-blocklist",
    "--enable-gpu-rasterization",
    "--enable-zero-copy",
    "--window-size=1600,1000",
  ],
});

const forensicResults = {
  timestamp: new Date().toISOString(),
  targetHardware: "Intel Core i5-6200U @ 2.30GHz, Intel HD Graphics 520 (Skylake GT2)",
  browser: "Google Chrome",
  gpuTimingSupported: false,
  scenes: {},
  individualAssets: {},
  closeups: {},
  lifecycle: {},
  textureRequests: [],
  errors: [],
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(600000);
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });

  const jsErrors = [];
  page.on("pageerror", (err) => {
    jsErrors.push(err.message);
    console.error("[Browser Page Error]:", err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404 (Not Found)")) {
      jsErrors.push(msg.text());
      console.warn("[Browser Console Error]:", msg.text());
    }
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // 1. Verify GPU timer extension support in browser
  const gpuQuerySupport = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    return !!ext;
  });
  forensicResults.gpuTimingSupported = gpuQuerySupport;
  console.log(`[Phase 2.4.1 Forensic Qualification] EXT_disjoint_timer_query_webgl2 supported: ${gpuQuerySupport}`);

  // 2. Import Phase 2.4 Signature Asset Pack
  const packPath = join(root, "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack");
  const packRaw = readFileSync(packPath, "utf8");
  console.log(`[Phase 2.4.1 Forensic Qualification] Importing pack (${packRaw.length} bytes)...`);
  const importResult = await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    return await hass.callWS({ type: "neonplan3d/packs/import", pack: packText });
  }, packRaw);
  console.log("[Phase 2.4.1 Forensic Qualification] Import result:", importResult);

  await new Promise((r) => setTimeout(r, 1500));

  // Verify pack is resident in panel and preview
  const packRegistryState = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const packs = panel.data?.packs || [];
    return {
      packsCount: packs.length,
      packIds: packs.map((p) => p.id),
      foundSignaturePack: packs.some((p) => p.id === "domolux.signature_assets_phase_2_4"),
    };
  });
  console.log("[Phase 2.4.1 Forensic Qualification] Pack Registry State:", packRegistryState);

  // Helper to set building floor
  async function setBuilding(name, floor) {
    await page.evaluate(async (fl, nm) => {
      const panel = document.querySelector("neonplan3d-panel");
      const hass = panel.hass;

      const building = {
        version: 1,
        settings: {
          presentation_tier: true,
          wall_exterior: 0.30,
          wall_interior: 0.15,
          grid: 0.05,
        },
        floors: [fl],
      };

      await hass.callWS({
        type: "neonplan3d/building/save",
        plan: "main",
        building: building,
      });
    }, floor, name);

    await new Promise((r) => setTimeout(r, 2000));
  }

  // Helper to position camera
  async function setCamera(targetX, targetY, targetZ, radius, theta, phi) {
    await page.evaluate((tx, ty, tz, r, th, ph) => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      if (viewer && viewer.controls) {
        const c = viewer.controls;
        c.view.target.set(tx, ty, tz);
        c.view.radius = r;
        c.view.theta = th;
        c.view.phi = ph;
        c.events.change();
        viewer.invalidate();
      }
    }, targetX, targetY, targetZ, radius, theta, phi);
    await new Promise((r) => setTimeout(r, 1200));
  }

  // Helper to read detailed rendering metrics
  async function getDetailedMetrics() {
    return await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      const renderer = viewer.renderer;
      const fv = viewer.floors[0];
      const groups = fv.furnMesh?.geometry?.groups || [];
      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        activeTextures: renderer.info.memory.textures,
        geometriesInMemory: renderer.info.memory.geometries,
        floorMeshTris: (fv.floorMesh?.geometry?.attributes?.position?.count || 0) / 3,
        wallMeshTris: (fv.wallMesh?.geometry?.attributes?.position?.count || 0) / 3,
        furnMeshTris: (fv.furnMesh?.geometry?.attributes?.position?.count || 0) / 3,
        furnMeshDefined: !!fv.furnMesh,
        furnMeshGroupsCount: groups.length,
        furnMeshMaterialsCount: Array.isArray(fv.furnMesh?.material) ? fv.furnMesh.material.length : 1,
        buildingFurnitureCount: panel.data?.building?.floors[0]?.furniture?.length || 0,
        viewerBuildingFurnitureCount: viewer.building?.floors[0]?.furniture?.length || 0,
      };
    });
  }

  // Helper to run continuous benchmark with separate rAF interval and CPU render time
  async function runContinuousBenchmark(durationSeconds, sceneLabel) {
    console.log(`[Phase 2.4.1 Forensic Qualification] Starting ${durationSeconds}s benchmark for ${sceneLabel}...`);
    return await page.evaluate(async (targetDurationSec, label) => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

      const rafIntervals = [];
      const cpuRenderTimes = [];
      let lastVsyncTime = null;

      const startTime = performance.now();
      const endTime = startTime + targetDurationSec * 1000;

      while (performance.now() < endTime) {
        await new Promise((resolveFrame) => {
          requestAnimationFrame((timestamp) => {
            if (lastVsyncTime !== null) {
              const delta = timestamp - lastVsyncTime;
              if (delta > 0) rafIntervals.push(delta);
            }
            lastVsyncTime = timestamp;

            // Measure CPU frame submission time
            const cpuStart = performance.now();
            viewer.controls.view.theta += 0.003;
            viewer.controls.events.change();
            viewer.invalidate();
            const cpuEnd = performance.now();
            cpuRenderTimes.push(cpuEnd - cpuStart);

            resolveFrame();
          });
        });
      }

      const totalElapsedMs = performance.now() - startTime;
      const sampleCount = rafIntervals.length;

      // Calculate percentiles helper
      function stats(arr) {
        if (!arr.length) return null;
        const sorted = [...arr].sort((a, b) => a - b);
        const sum = sorted.reduce((a, b) => a + b, 0);
        const mean = sum / sorted.length;
        const p = (pct) => sorted[Math.min(sorted.length - 1, Math.floor((pct / 100) * sorted.length))];
        const variance = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / sorted.length;
        const stdDev = Math.sqrt(variance);

        return {
          count: sorted.length,
          meanMs: Number(mean.toFixed(2)),
          p50Ms: Number(p(50).toFixed(2)),
          p90Ms: Number(p(90).toFixed(2)),
          p95Ms: Number(p(95).toFixed(2)),
          p99Ms: Number(p(99).toFixed(2)),
          minMs: Number(sorted[0].toFixed(2)),
          maxMs: Number(sorted[sorted.length - 1].toFixed(2)),
          stdDevMs: Number(stdDev.toFixed(2)),
          over16_67ms: sorted.filter((x) => x > 16.67).length,
          over33_33ms: sorted.filter((x) => x > 33.33).length,
          over50ms: sorted.filter((x) => x > 50.0).length,
          over100ms: sorted.filter((x) => x > 100.0).length,
        };
      }

      const rafStats = stats(rafIntervals);
      const cpuStats = stats(cpuRenderTimes);
      const avgFps = Number((sampleCount / (totalElapsedMs / 1000)).toFixed(1));

      return {
        label,
        elapsedSeconds: Number((totalElapsedMs / 1000).toFixed(2)),
        totalFrames: sampleCount,
        averageFps: avgFps,
        rafPresentationInterval: rafStats,
        cpuRenderDuration: cpuStats,
      };
    }, durationSeconds, sceneLabel);
  }

  // --------------------------------------------------------------------------
  // SCENE A: Premium Residential Living (6 assets)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Setting up Scene A: Premium Residential Living...");
  console.log("==================================================");

  const floorSceneA = {
    id: "fl_scene_a",
    name: "Level 01 — Penthouse Living Suite",
    elevation: 0,
    height: 3.2,
    cut_height: 1.4,
    rooms: [
      {
        id: "living_salon",
        name: "Grand Living Salon",
        area_id: "living_room",
        floor_material: "oak_smoked",
        points: [[0, 0], [10, 0], [10, 8], [0, 8]],
      },
    ],
    openings: [],
    furniture: [
      { id: "media_wall_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_media_wall", x: 5.0, z: 0.3, w: 3.2, d: 0.45, h: 2.40, rotation: 0 },
      { id: "cove_ceiling_01", type: "pack:domolux.signature_assets_phase_2_4:arch_cove_ceiling", x: 5.0, z: 4.0, w: 3.0, d: 3.0, h: 0.25, rotation: 0 },
      { id: "pendant_cluster_01", type: "pack:domolux.signature_assets_phase_2_4:light_pendant_cluster", x: 5.0, z: 4.0, w: 1.1, d: 1.1, h: 1.40, rotation: 0 },
      { id: "balustrade_01", type: "pack:domolux.signature_assets_phase_2_4:arch_glass_balustrade", x: 5.0, z: 7.85, w: 2.4, d: 0.12, h: 1.05, rotation: 0 },
      { id: "partition_01", type: "pack:domolux.signature_assets_phase_2_4:bio_architectural_partition", x: 8.5, z: 4.0, w: 2.4, d: 0.40, h: 2.40, rotation: 90 },
      { id: "moss_hex_01", type: "pack:domolux.signature_assets_phase_2_4:bio_moss_acoustic_hex", x: 1.5, z: 0.12, w: 2.0, d: 0.15, h: 1.80, rotation: 0 },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene A — Premium Residential Living", floorSceneA);
  await setCamera(5.0, 1.2, 4.0, 7.8, 0.65, 1.05);

  const fileSceneA = join(outputDir, "scene_a_residential_living.png");
  await page.screenshot({ path: fileSceneA });
  if (existsSync(brainDir)) copyFileSync(fileSceneA, join(brainDir, "scene_a_residential_living.png"));
  console.log(`[Phase 2.4.1 Forensic Qualification] Saved: ${fileSceneA}`);

  const metricsA = await getDetailedMetrics();
  console.log("[Phase 2.4.1 Forensic Qualification] Scene A Detailed Metrics:", metricsA);
  const benchA = await runContinuousBenchmark(60, "Scene A (60s)");
  console.log("[Phase 2.4.1 Forensic Qualification] Scene A Benchmark Summary:", {
    fps: benchA.averageFps,
    meanMs: benchA.rafPresentationInterval.meanMs,
    p95Ms: benchA.rafPresentationInterval.p95Ms,
    maxMs: benchA.rafPresentationInterval.maxMs,
  });
  forensicResults.scenes.sceneA = { metrics: metricsA, benchmark: benchA, screenshot: fileSceneA };

  // --------------------------------------------------------------------------
  // SCENE B: Luxury Kitchen & Bath (6 assets)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Setting up Scene B: Luxury Kitchen & Bath...");
  console.log("==================================================");

  const floorSceneB = {
    id: "fl_scene_b",
    name: "Level 01 — Luxury Culinary & Wellness Suite",
    elevation: 0,
    height: 3.0,
    cut_height: 1.4,
    rooms: [
      {
        id: "culinary_suite",
        name: "Chef Kitchen & Bath Suite",
        area_id: "kitchen",
        floor_material: "marble_calacatta",
        points: [[0, 0], [10, 0], [10, 7], [0, 7]],
      },
    ],
    openings: [],
    furniture: [
      { id: "fluted_panel_01", type: "pack:domolux.signature_assets_phase_2_4:arch_fluted_wall_panel", x: 5.0, z: 0.08, w: 2.4, d: 0.08, h: 2.70, rotation: 0 },
      { id: "waterfall_island_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_waterfall_island", x: 5.0, z: 3.5, w: 2.8, d: 1.1, h: 0.92, rotation: 0 },
      { id: "linear_channel_01", type: "pack:domolux.signature_assets_phase_2_4:light_linear_channel", x: 5.0, z: 3.5, w: 2.4, d: 0.08, h: 0.08, rotation: 0 },
      { id: "pantry_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_pantry_cabinet", x: 1.5, z: 0.35, w: 1.2, d: 0.65, h: 2.40, rotation: 0 },
      { id: "double_vanity_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_double_vanity", x: 8.5, z: 3.5, w: 1.8, d: 0.55, h: 0.85, rotation: 0 },
      { id: "wall_washer_01", type: "pack:domolux.signature_assets_phase_2_4:light_wall_washer_sconce", x: 8.5, z: 0.1, w: 0.15, d: 0.12, h: 0.45, rotation: 0 },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene B — Luxury Kitchen & Bath", floorSceneB);
  await setCamera(5.0, 1.1, 3.5, 7.0, 0.55, 1.05);

  const fileSceneB = join(outputDir, "scene_b_kitchen_bath.png");
  await page.screenshot({ path: fileSceneB });
  if (existsSync(brainDir)) copyFileSync(fileSceneB, join(brainDir, "scene_b_kitchen_bath.png"));
  console.log(`[Phase 2.4.1 Forensic Qualification] Saved: ${fileSceneB}`);

  const metricsB = await getDetailedMetrics();
  console.log("[Phase 2.4.1 Forensic Qualification] Scene B Detailed Metrics:", metricsB);
  const benchB = await runContinuousBenchmark(60, "Scene B (60s)");
  console.log("[Phase 2.4.1 Forensic Qualification] Scene B Benchmark Summary:", {
    fps: benchB.averageFps,
    meanMs: benchB.rafPresentationInterval.meanMs,
    p95Ms: benchB.rafPresentationInterval.p95Ms,
    maxMs: benchB.rafPresentationInterval.maxMs,
  });
  forensicResults.scenes.sceneB = { metrics: metricsB, benchmark: benchB, screenshot: fileSceneB };

  // --------------------------------------------------------------------------
  // SCENE C: Premium Commercial Interior (9 assets)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Setting up Scene C: Premium Commercial Interior...");
  console.log("==================================================");

  const floorSceneC = {
    id: "fl_scene_c",
    name: "Level 01 — Commercial Executive Atrium",
    elevation: 0,
    height: 3.4,
    cut_height: 1.4,
    rooms: [
      {
        id: "atrium_hall",
        name: "Corporate Headquarters Atrium",
        area_id: "hall",
        floor_material: "walnut_american",
        points: [[0, 0], [12, 0], [12, 8], [0, 8]],
      },
    ],
    openings: [],
    furniture: [
      { id: "column_01", type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding", x: 3.0, z: 4.0, w: 0.65, d: 0.65, h: 2.80, rotation: 0 },
      { id: "column_02", type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding", x: 9.0, z: 4.0, w: 0.65, d: 0.65, h: 2.80, rotation: 0 },
      { id: "slatted_divider_01", type: "pack:domolux.signature_assets_phase_2_4:arch_slatted_divider", x: 6.0, z: 4.0, w: 2.2, d: 0.18, h: 2.70, rotation: 90 },
      { id: "magnetic_track_01", type: "pack:domolux.signature_assets_phase_2_4:light_magnetic_track", x: 6.0, z: 2.0, w: 2.0, d: 0.06, h: 0.18, rotation: 0 },
      { id: "entry_console_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_entry_console", x: 6.0, z: 0.25, w: 1.4, d: 0.35, h: 0.28, rotation: 0 },
      { id: "tree_planter_01", type: "pack:domolux.signature_assets_phase_2_4:bio_indoor_tree_planter", x: 1.5, z: 6.5, w: 1.2, d: 1.2, h: 2.40, rotation: 0 },
      { id: "planter_bench_01", type: "pack:domolux.signature_assets_phase_2_4:bio_planter_bench", x: 10.5, z: 6.5, w: 2.2, d: 0.70, h: 0.95, rotation: 0 },
      { id: "wall_niche_01", type: "pack:domolux.signature_assets_phase_2_4:arch_wall_niche", x: 1.5, z: 0.16, w: 1.2, d: 0.28, h: 2.10, rotation: 0 },
      { id: "wardrobe_01", type: "pack:domolux.signature_assets_phase_2_4:builtin_wardrobe_bay", x: 10.5, z: 0.35, w: 2.0, d: 0.60, h: 2.40, rotation: 0 },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene C — Premium Commercial Interior", floorSceneC);
  await setCamera(6.0, 1.3, 4.0, 8.5, 0.60, 1.05);

  const fileSceneC = join(outputDir, "scene_c_commercial_interior.png");
  await page.screenshot({ path: fileSceneC });
  if (existsSync(brainDir)) copyFileSync(fileSceneC, join(brainDir, "scene_c_commercial_interior.png"));
  console.log(`[Phase 2.4.1 Forensic Qualification] Saved: ${fileSceneC}`);

  const metricsC = await getDetailedMetrics();
  console.log("[Phase 2.4.1 Forensic Qualification] Scene C Detailed Metrics:", metricsC);
  const benchC = await runContinuousBenchmark(60, "Scene C (60s)");
  console.log("[Phase 2.4.1 Forensic Qualification] Scene C Benchmark Summary:", {
    fps: benchC.averageFps,
    meanMs: benchC.rafPresentationInterval.meanMs,
    p95Ms: benchC.rafPresentationInterval.p95Ms,
    maxMs: benchC.rafPresentationInterval.maxMs,
  });
  forensicResults.scenes.sceneC = { metrics: metricsC, benchmark: benchC, screenshot: fileSceneC };

  // --------------------------------------------------------------------------
  // SCENE D: Full 20-Asset Exhibition Scene (All 20 Assets simultaneously)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Setting up Scene D: Full 20-Asset Validation Scene...");
  console.log("==================================================");

  const packObj = JSON.parse(packRaw);
  const itemsD = packObj.payload.items.map((it, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    return {
      id: "d_" + it.id,
      type: "pack:domolux.signature_assets_phase_2_4:" + it.id,
      x: 3.0 + col * 4.0,
      z: 2.5 + row * 3.5,
      w: it.size[0],
      d: it.size[1],
      h: it.size[2],
      rotation: 0,
    };
  });

  const floorSceneD = {
    id: "fl_scene_d",
    name: "Level 01 — DOMOLUX Signature 20-Asset Master Showcase Gallery",
    elevation: 0,
    height: 3.6,
    cut_height: 1.4,
    rooms: [
      {
        id: "master_gallery",
        name: "Grand Architectural Exhibition Pavillion",
        area_id: "hall",
        floor_material: "oak_smoked",
        points: [[0, 0], [22, 0], [22, 16], [0, 16]],
      },
    ],
    openings: [],
    furniture: itemsD,
    placements: [],
    background: null,
  };

  await setBuilding("Scene D — Full 20-Asset Master Validation Gallery", floorSceneD);
  await setCamera(11.0, 1.6, 8.0, 16.0, 0.65, 1.05);

  const fileSceneD = join(outputDir, "scene_d_all_20_assets_validation.png");
  await page.screenshot({ path: fileSceneD });
  if (existsSync(brainDir)) copyFileSync(fileSceneD, join(brainDir, "scene_d_all_20_assets_validation.png"));
  console.log(`[Phase 2.4.1 Forensic Qualification] Saved: ${fileSceneD}`);

  const metricsD = await getDetailedMetrics();
  console.log("[Phase 2.4.1 Forensic Qualification] Scene D Detailed Metrics (All 20 Assets):", metricsD);

  // 300-SECOND CONTINUOUS BENCHMARK FOR SCENE D
  console.log("[Phase 2.4.1 Forensic Qualification] Launching 300-second (5-minute) sustained benchmark for Scene D...");
  const benchD = await runContinuousBenchmark(300, "Scene D (300s Sustained)");
  console.log("[Phase 2.4.1 Forensic Qualification] Scene D 300s Benchmark Summary:", {
    fps: benchD.averageFps,
    totalFrames: benchD.totalFrames,
    meanMs: benchD.rafPresentationInterval.meanMs,
    p95Ms: benchD.rafPresentationInterval.p95Ms,
    p99Ms: benchD.rafPresentationInterval.p99Ms,
    maxMs: benchD.rafPresentationInterval.maxMs,
    over100ms: benchD.rafPresentationInterval.over100ms,
  });
  forensicResults.scenes.sceneD = { metrics: metricsD, benchmark: benchD, screenshot: fileSceneD };

  // --------------------------------------------------------------------------
  // 5 MACRO & CRAFTSMANSHIP CLOSE-UPS
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Capturing 5 Architectural Macro Close-Ups...");
  console.log("==================================================");

  // Close-Up 1: Calacatta Waterfall Island (at row 1, col 1 in grid: x=7.0, z=6.0)
  const islandItem = itemsD.find((x) => x.type.includes("builtin_waterfall_island"));
  await setCamera(islandItem.x, islandItem.h * 0.85, islandItem.z, 2.5, 0.55, 1.15);
  const fileCuIsland = join(outputDir, "closeup_waterfall_island_calacatta.png");
  await page.screenshot({ path: fileCuIsland });
  if (existsSync(brainDir)) copyFileSync(fileCuIsland, join(brainDir, "closeup_waterfall_island_calacatta.png"));
  forensicResults.closeups.waterfallIsland = { path: fileCuIsland };

  // Close-Up 2: Smoked Oak Fluted Wall Panel
  const flutedItem = itemsD.find((x) => x.type.includes("arch_fluted_wall_panel"));
  await setCamera(flutedItem.x, flutedItem.h * 0.5, flutedItem.z, 2.2, 0.25, 1.25);
  const fileCuFluted = join(outputDir, "closeup_fluted_wall_panel_oak.png");
  await page.screenshot({ path: fileCuFluted });
  if (existsSync(brainDir)) copyFileSync(fileCuFluted, join(brainDir, "closeup_fluted_wall_panel_oak.png"));
  forensicResults.closeups.flutedPanel = { path: fileCuFluted };

  // Close-Up 3: Brushed Brass Pendant Cluster
  const pendantItem = itemsD.find((x) => x.type.includes("light_pendant_cluster"));
  await setCamera(pendantItem.x, pendantItem.h * 0.6, pendantItem.z, 2.4, 0.45, 1.10);
  const fileCuPendant = join(outputDir, "closeup_pendant_cluster_brass.png");
  await page.screenshot({ path: fileCuPendant });
  if (existsSync(brainDir)) copyFileSync(fileCuPendant, join(brainDir, "closeup_pendant_cluster_brass.png"));
  forensicResults.closeups.pendantCluster = { path: fileCuPendant };

  // Close-Up 4: American Walnut Media Wall
  const mediaItem = itemsD.find((x) => x.type.includes("builtin_media_wall"));
  await setCamera(mediaItem.x, mediaItem.h * 0.5, mediaItem.z, 2.8, 0.35, 1.20);
  const fileCuMedia = join(outputDir, "closeup_media_wall_walnut.png");
  await page.screenshot({ path: fileCuMedia });
  if (existsSync(brainDir)) copyFileSync(fileCuMedia, join(brainDir, "closeup_media_wall_walnut.png"));
  forensicResults.closeups.mediaWall = { path: fileCuMedia };

  // Close-Up 5: Preserved Moss Hexagonal Relief
  const mossItem = itemsD.find((x) => x.type.includes("bio_moss_acoustic_hex"));
  await setCamera(mossItem.x, mossItem.h * 0.5, mossItem.z, 2.4, 0.40, 1.20);
  const fileCuMoss = join(outputDir, "closeup_bio_moss_hex.png");
  await page.screenshot({ path: fileCuMoss });
  if (existsSync(brainDir)) copyFileSync(fileCuMoss, join(brainDir, "closeup_bio_moss_hex.png"));
  forensicResults.closeups.mossHex = { path: fileCuMoss };

  // --------------------------------------------------------------------------
  // INDIVIDUAL ASSET VISUAL QUALIFICATION (ALL 20 ASSETS)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Capturing Individual Visual Qualification Views for all 20 Assets...");
  console.log("==================================================");

  for (const it of itemsD) {
    const aid = it.type.split(":").pop();
    const eyeRadius = Math.max(it.w, it.d, it.h) * 2.2;
    await setCamera(it.x, it.h * 0.5, it.z, eyeRadius, 0.55, 1.15);
    const picPath = join(indivDir, `${aid}.png`);
    await page.screenshot({ path: picPath });
    forensicResults.individualAssets[aid] = {
      path: picPath,
      position: [it.x, it.z],
      dimensions: [it.w, it.d, it.h],
    };
  }
  console.log("[Phase 2.4.1 Forensic Qualification] Captured all 20 individual asset views in artifacts/phase-2.4.1/individual_assets/");

  // --------------------------------------------------------------------------
  // RESOURCE LIFECYCLE STRESS TEST (10 CYCLES)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4.1 Forensic Qualification] Running Resource Lifecycle Stress Test (10 Scene Transitions)...");
  console.log("==================================================");

  const lifecycleData = [];
  const scenesList = [
    { name: "Scene A", floor: floorSceneA },
    { name: "Scene B", floor: floorSceneB },
    { name: "Scene C", floor: floorSceneC },
    { name: "Scene D", floor: floorSceneD },
  ];

  for (let cycle = 1; cycle <= 10; cycle++) {
    const sc = scenesList[(cycle - 1) % scenesList.length];
    await setBuilding(`Lifecycle Cycle ${cycle} (${sc.name})`, sc.floor);
    await setCamera(5.0, 1.2, 4.0, 8.0, 0.6, 1.1);
    const m = await getDetailedMetrics();
    lifecycleData.push({
      cycle,
      scene: sc.name,
      drawCalls: m.drawCalls,
      triangles: m.triangles,
      furnMeshTris: m.furnMeshTris,
      textures: m.activeTextures,
      geometries: m.geometriesInMemory,
    });
  }
  console.log("[Phase 2.4.1 Forensic Qualification] Lifecycle 10-Cycle Results:", lifecycleData);
  forensicResults.lifecycle = lifecycleData;

  // Final summary assembly
  forensicResults.textureRequests = Array.from(textureRequests.entries()).map(([k, v]) => ({
    texture: k,
    bytes: v.bytes,
    status: v.status,
  }));
  forensicResults.errors = jsErrors;

  const resultsFile = join(outputDir, "phase_2_4_1_benchmark_results.json");
  writeFileSync(resultsFile, JSON.stringify(forensicResults, null, 2), "utf8");
  if (existsSync(brainDir)) copyFileSync(resultsFile, join(brainDir, "phase_2_4_1_benchmark_results.json"));
  console.log(`[Phase 2.4.1 Forensic Qualification] Written results to ${resultsFile}`);

  console.log("\n==================================================");
  console.log("PHASE 2.4.1 FORENSIC QUALIFICATION COMPLETE!");
  console.log("==================================================");

} finally {
  await browser.close();
  server.close();
}
