import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.4");
mkdirSync(outputDir, { recursive: true });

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

// 1. Static file server supporting textures & preview
const textureRequests = new Map();
const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Check texture route (supports /neonplan3d_static/textures/, /custom_components/.../textures/, and /textures/)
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

console.log(`[Phase 2.4 Verification] Static server listening on ${url}`);

console.log("[Phase 2.4 Verification] Launching Google Chrome headed on DISPLAY=:0...");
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
    "--window-size=1600,1000",
  ],
});

const benchmarkResults = {
  timestamp: new Date().toISOString(),
  gpu: "Intel HD Graphics 520 (Skylake GT2)",
  browser: "Google Chrome",
  scenes: {},
  closeups: {},
  performance: {},
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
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

  // Import Phase 2.4 Signature Asset Pack
  const packPath = join(root, "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack");
  const packRaw = readFileSync(packPath, "utf8");
  console.log(`[Phase 2.4 Verification] Importing Phase 2.4 pack (${packRaw.length} bytes)...`);
  const importResult = await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    return await hass.callWS({ type: "neonplan3d/packs/import", pack: packText });
  }, packRaw);
  console.log("[Phase 2.4 Verification] Import result:", importResult);

  await new Promise((r) => setTimeout(r, 1500));

  // Helper to set building layout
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

  // Helper to read metrics
  async function getMetrics() {
    return await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      const renderer = viewer.renderer;
      const fv = viewer.floors[0];
      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        activeTextures: renderer.info.memory.textures,
        furnMeshGroups: fv.furnMesh?.geometry?.groups?.length ?? 0,
        furnMeshMaterials: Array.isArray(fv.furnMesh?.material) ? fv.furnMesh.material.length : 1,
        materialTypes: Array.isArray(fv.furnMesh?.material)
          ? fv.furnMesh.material.map((m) => m.name || m.type)
          : [fv.furnMesh?.material?.name || fv.furnMesh?.material?.type || "unknown"],
      };
    });
  }

  // Helper to run 100-frame benchmark
  async function run100FrameBenchmark() {
    return await page.evaluate(async () => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

      const frameTimes = [];
      let lastTime = performance.now();

      for (let i = 0; i < 100; i++) {
        await new Promise((resolveFrame) => {
          requestAnimationFrame(() => {
            const now = performance.now();
            frameTimes.push(now - lastTime);
            lastTime = now;
            viewer.controls.view.theta += 0.005;
            viewer.controls.events.change();
            viewer.invalidate();
            resolveFrame();
          });
        });
      }

      const avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      const minFrameTime = Math.min(...frameTimes);
      const maxFrameTime = Math.max(...frameTimes);
      const fps = 1000 / avgFrameTime;

      return {
        sampleCount: frameTimes.length,
        avgFrameTimeMs: Number(avgFrameTime.toFixed(2)),
        minFrameTimeMs: Number(minFrameTime.toFixed(2)),
        maxFrameTimeMs: Number(maxFrameTime.toFixed(2)),
        calculatedFps: Number(fps.toFixed(1)),
      };
    });
  }

  // --------------------------------------------------------------------------
  // SCENE A: Premium Residential Living
  // Assets: Glass Balustrade, Cove Ceiling, Media Wall, Pendant Cluster, Biophilic Partition, Moss Hex
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4 Verification] Setting up Scene A: Premium Residential Living...");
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
      {
        id: "media_wall_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_media_wall",
        x: 5.0,
        z: 0.3,
        w: 3.2,
        d: 0.45,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "cove_ceiling_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_cove_ceiling",
        x: 5.0,
        z: 4.0,
        w: 3.0,
        d: 3.0,
        h: 0.25,
        rotation: 0,
      },
      {
        id: "pendant_cluster_01",
        type: "pack:domolux.signature_assets_phase_2_4:light_pendant_cluster",
        x: 5.0,
        z: 4.0,
        w: 1.1,
        d: 1.1,
        h: 1.40,
        rotation: 0,
      },
      {
        id: "balustrade_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_glass_balustrade",
        x: 5.0,
        z: 7.85,
        w: 2.4,
        d: 0.12,
        h: 1.05,
        rotation: 0,
      },
      {
        id: "partition_01",
        type: "pack:domolux.signature_assets_phase_2_4:bio_architectural_partition",
        x: 8.5,
        z: 4.0,
        w: 2.4,
        d: 0.40,
        h: 2.40,
        rotation: 90,
      },
      {
        id: "moss_hex_01",
        type: "pack:domolux.signature_assets_phase_2_4:bio_moss_acoustic_hex",
        x: 1.5,
        z: 0.12,
        w: 2.0,
        d: 0.15,
        h: 1.80,
        rotation: 0,
      },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene A — Premium Residential Living", floorSceneA);
  await setCamera(5.0, 1.2, 4.0, 7.8, 0.65, 1.05);

  const fileSceneA = join(outputDir, "scene_a_residential_living.png");
  await page.screenshot({ path: fileSceneA });
  console.log(`[Phase 2.4 Verification] Saved: ${fileSceneA}`);
  if (existsSync(brainDir)) copyFileSync(fileSceneA, join(brainDir, "scene_a_residential_living.png"));

  const metricsSceneA = await getMetrics();
  const perfSceneA = await run100FrameBenchmark();
  console.log("[Phase 2.4 Verification] Scene A Metrics:", metricsSceneA);
  console.log("[Phase 2.4 Verification] Scene A Performance:", perfSceneA);
  benchmarkResults.scenes.sceneA = { metrics: metricsSceneA, performance: perfSceneA };

  // --------------------------------------------------------------------------
  // SCENE B: Luxury Kitchen & Bath
  // Assets: Waterfall Island, Pantry Cabinet, Fluted Panel, Linear Channel, Double Vanity, Wall Washer
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4 Verification] Setting up Scene B: Luxury Kitchen & Bath...");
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
      {
        id: "fluted_panel_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_fluted_wall_panel",
        x: 5.0,
        z: 0.08,
        w: 2.4,
        d: 0.08,
        h: 2.70,
        rotation: 0,
      },
      {
        id: "waterfall_island_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_waterfall_island",
        x: 5.0,
        z: 3.5,
        w: 2.8,
        d: 1.1,
        h: 0.92,
        rotation: 0,
      },
      {
        id: "linear_channel_01",
        type: "pack:domolux.signature_assets_phase_2_4:light_linear_channel",
        x: 5.0,
        z: 3.5,
        w: 2.4,
        d: 0.08,
        h: 0.08,
        rotation: 0,
      },
      {
        id: "pantry_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_pantry_cabinet",
        x: 1.5,
        z: 0.35,
        w: 1.2,
        d: 0.65,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "double_vanity_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_double_vanity",
        x: 8.5,
        z: 3.5,
        w: 1.8,
        d: 0.55,
        h: 0.85,
        rotation: 0,
      },
      {
        id: "wall_washer_01",
        type: "pack:domolux.signature_assets_phase_2_4:light_wall_washer_sconce",
        x: 8.5,
        z: 0.1,
        w: 0.15,
        d: 0.12,
        h: 0.45,
        rotation: 0,
      },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene B — Luxury Kitchen & Bath", floorSceneB);
  await setCamera(5.0, 1.1, 3.5, 7.0, 0.55, 1.05);

  const fileSceneB = join(outputDir, "scene_b_kitchen_bath.png");
  await page.screenshot({ path: fileSceneB });
  console.log(`[Phase 2.4 Verification] Saved: ${fileSceneB}`);
  if (existsSync(brainDir)) copyFileSync(fileSceneB, join(brainDir, "scene_b_kitchen_bath.png"));

  const metricsSceneB = await getMetrics();
  const perfSceneB = await run100FrameBenchmark();
  console.log("[Phase 2.4 Verification] Scene B Metrics:", metricsSceneB);
  console.log("[Phase 2.4 Verification] Scene B Performance:", perfSceneB);
  benchmarkResults.scenes.sceneB = { metrics: metricsSceneB, performance: perfSceneB };

  // --------------------------------------------------------------------------
  // SCENE C: Premium Commercial Interior
  // Assets: Column Cladding, Slatted Divider, Magnetic Track, Entry Console, Tree Planter, Planter Bench, Wall Niche, Wardrobe Bay
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4 Verification] Setting up Scene C: Premium Commercial Interior...");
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
      {
        id: "column_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding",
        x: 3.0,
        z: 4.0,
        w: 0.65,
        d: 0.65,
        h: 2.80,
        rotation: 0,
      },
      {
        id: "column_02",
        type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding",
        x: 9.0,
        z: 4.0,
        w: 0.65,
        d: 0.65,
        h: 2.80,
        rotation: 0,
      },
      {
        id: "slatted_divider_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_slatted_divider",
        x: 6.0,
        z: 4.0,
        w: 2.2,
        d: 0.18,
        h: 2.70,
        rotation: 90,
      },
      {
        id: "magnetic_track_01",
        type: "pack:domolux.signature_assets_phase_2_4:light_magnetic_track",
        x: 6.0,
        z: 2.0,
        w: 2.0,
        d: 0.06,
        h: 0.18,
        rotation: 0,
      },
      {
        id: "entry_console_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_entry_console",
        x: 6.0,
        z: 0.25,
        w: 1.4,
        d: 0.35,
        h: 0.28,
        rotation: 0,
      },
      {
        id: "tree_planter_01",
        type: "pack:domolux.signature_assets_phase_2_4:bio_indoor_tree_planter",
        x: 1.5,
        z: 6.5,
        w: 1.2,
        d: 1.2,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "planter_bench_01",
        type: "pack:domolux.signature_assets_phase_2_4:bio_planter_bench",
        x: 10.5,
        z: 6.5,
        w: 2.2,
        d: 0.70,
        h: 0.95,
        rotation: 0,
      },
      {
        id: "wall_niche_01",
        type: "pack:domolux.signature_assets_phase_2_4:arch_wall_niche",
        x: 1.5,
        z: 0.16,
        w: 1.2,
        d: 0.28,
        h: 2.10,
        rotation: 0,
      },
      {
        id: "wardrobe_01",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_wardrobe_bay",
        x: 10.5,
        z: 0.35,
        w: 2.0,
        d: 0.60,
        h: 2.40,
        rotation: 0,
      },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene C — Premium Commercial Interior", floorSceneC);
  await setCamera(6.0, 1.3, 4.0, 8.5, 0.60, 1.05);

  const fileSceneC = join(outputDir, "scene_c_commercial_interior.png");
  await page.screenshot({ path: fileSceneC });
  console.log(`[Phase 2.4 Verification] Saved: ${fileSceneC}`);
  if (existsSync(brainDir)) copyFileSync(fileSceneC, join(brainDir, "scene_c_commercial_interior.png"));

  const metricsSceneC = await getMetrics();
  const perfSceneC = await run100FrameBenchmark();
  console.log("[Phase 2.4 Verification] Scene C Metrics:", metricsSceneC);
  console.log("[Phase 2.4 Verification] Scene C Performance:", perfSceneC);
  benchmarkResults.scenes.sceneC = { metrics: metricsSceneC, performance: perfSceneC };

  // --------------------------------------------------------------------------
  // SCENE D: Full 20-Asset Validation Scene (All 20 Assets simultaneously)
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4 Verification] Setting up Scene D: Full 20-Asset Validation Scene...");
  console.log("==================================================");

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
    furniture: [
      // Category I: Architectural Systems
      {
        id: "s4_glass_balustrade",
        type: "pack:domolux.signature_assets_phase_2_4:arch_glass_balustrade",
        x: 4.0,
        z: 14.5,
        w: 2.4,
        d: 0.12,
        h: 1.05,
        rotation: 0,
      },
      {
        id: "s4_fluted_panel",
        type: "pack:domolux.signature_assets_phase_2_4:arch_fluted_wall_panel",
        x: 4.0,
        z: 0.15,
        w: 2.4,
        d: 0.08,
        h: 2.70,
        rotation: 0,
      },
      {
        id: "s4_cove_ceiling",
        type: "pack:domolux.signature_assets_phase_2_4:arch_cove_ceiling",
        x: 4.0,
        z: 5.0,
        w: 3.0,
        d: 3.0,
        h: 0.25,
        rotation: 0,
      },
      {
        id: "s4_wall_niche",
        type: "pack:domolux.signature_assets_phase_2_4:arch_wall_niche",
        x: 0.25,
        z: 5.0,
        w: 1.2,
        d: 0.28,
        h: 2.10,
        rotation: 90,
      },
      {
        id: "s4_column_cladding",
        type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding",
        x: 7.5,
        z: 5.0,
        w: 0.65,
        d: 0.65,
        h: 2.80,
        rotation: 0,
      },
      {
        id: "s4_slatted_divider",
        type: "pack:domolux.signature_assets_phase_2_4:arch_slatted_divider",
        x: 7.5,
        z: 9.5,
        w: 2.2,
        d: 0.18,
        h: 2.70,
        rotation: 90,
      },

      // Category II: Built-In Luxury Interiors
      {
        id: "s4_waterfall_island",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_waterfall_island",
        x: 14.5,
        z: 5.0,
        w: 2.8,
        d: 1.1,
        h: 0.92,
        rotation: 0,
      },
      {
        id: "s4_pantry_cabinet",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_pantry_cabinet",
        x: 19.5,
        z: 2.5,
        w: 1.2,
        d: 0.65,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "s4_double_vanity",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_double_vanity",
        x: 14.5,
        z: 9.5,
        w: 1.8,
        d: 0.55,
        h: 0.85,
        rotation: 0,
      },
      {
        id: "s4_wardrobe_bay",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_wardrobe_bay",
        x: 19.5,
        z: 7.5,
        w: 2.0,
        d: 0.60,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "s4_media_wall",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_media_wall",
        x: 11.0,
        z: 0.35,
        w: 3.2,
        d: 0.45,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "s4_entry_console",
        type: "pack:domolux.signature_assets_phase_2_4:builtin_entry_console",
        x: 19.5,
        z: 12.0,
        w: 1.4,
        d: 0.35,
        h: 0.28,
        rotation: 0,
      },

      // Category III: Architectural Lighting
      {
        id: "s4_linear_channel",
        type: "pack:domolux.signature_assets_phase_2_4:light_linear_channel",
        x: 14.5,
        z: 5.0,
        w: 2.4,
        d: 0.08,
        h: 0.08,
        rotation: 0,
      },
      {
        id: "s4_magnetic_track",
        type: "pack:domolux.signature_assets_phase_2_4:light_magnetic_track",
        x: 4.0,
        z: 5.0,
        w: 2.0,
        d: 0.06,
        h: 0.18,
        rotation: 0,
      },
      {
        id: "s4_pendant_cluster",
        type: "pack:domolux.signature_assets_phase_2_4:light_pendant_cluster",
        x: 11.0,
        z: 7.5,
        w: 1.1,
        d: 1.1,
        h: 1.40,
        rotation: 0,
      },
      {
        id: "s4_wall_washer",
        type: "pack:domolux.signature_assets_phase_2_4:light_wall_washer_sconce",
        x: 0.15,
        z: 9.5,
        w: 0.15,
        d: 0.12,
        h: 0.45,
        rotation: 90,
      },

      // Category IV: Signature Biophilic Elements
      {
        id: "s4_planter_bench",
        type: "pack:domolux.signature_assets_phase_2_4:bio_planter_bench",
        x: 11.0,
        z: 13.5,
        w: 2.2,
        d: 0.70,
        h: 0.95,
        rotation: 0,
      },
      {
        id: "s4_moss_hex",
        type: "pack:domolux.signature_assets_phase_2_4:bio_moss_acoustic_hex",
        x: 0.2,
        z: 13.5,
        w: 2.0,
        d: 0.15,
        h: 1.80,
        rotation: 90,
      },
      {
        id: "s4_tree_planter",
        type: "pack:domolux.signature_assets_phase_2_4:bio_indoor_tree_planter",
        x: 19.5,
        z: 14.5,
        w: 1.2,
        d: 1.2,
        h: 2.40,
        rotation: 0,
      },
      {
        id: "s4_architectural_partition",
        type: "pack:domolux.signature_assets_phase_2_4:bio_architectural_partition",
        x: 6.0,
        z: 13.5,
        w: 2.4,
        d: 0.40,
        h: 2.40,
        rotation: 0,
      },
    ],
    placements: [],
    background: null,
  };

  await setBuilding("Scene D — Full 20-Asset Master Validation Gallery", floorSceneD);
  await setCamera(11.0, 1.6, 8.0, 16.0, 0.65, 1.05);

  const fileSceneD = join(outputDir, "scene_d_all_20_assets_validation.png");
  await page.screenshot({ path: fileSceneD });
  console.log(`[Phase 2.4 Verification] Saved: ${fileSceneD}`);
  if (existsSync(brainDir)) copyFileSync(fileSceneD, join(brainDir, "scene_d_all_20_assets_validation.png"));

  const metricsSceneD = await getMetrics();
  const perfSceneD = await run100FrameBenchmark();
  console.log("[Phase 2.4 Verification] Scene D Metrics (20 Assets):", metricsSceneD);
  console.log("[Phase 2.4 Verification] Scene D Performance (20 Assets):", perfSceneD);
  benchmarkResults.scenes.sceneD = { metrics: metricsSceneD, performance: perfSceneD };

  // --------------------------------------------------------------------------
  // 5 MACRO & CRAFTSMANSHIP CLOSE-UPS
  // --------------------------------------------------------------------------
  console.log("\n==================================================");
  console.log("[Phase 2.4 Verification] Capturing 5 Architectural Craftsmanship Close-Ups...");
  console.log("==================================================");

  // Close-Up 1: Calacatta Waterfall Island
  await setCamera(14.5, 0.9, 5.0, 3.2, 0.6, 1.15);
  const fileCuIsland = join(outputDir, "closeup_waterfall_island_calacatta.png");
  await page.screenshot({ path: fileCuIsland });
  console.log(`[Phase 2.4 Verification] Saved: ${fileCuIsland}`);
  if (existsSync(brainDir)) copyFileSync(fileCuIsland, join(brainDir, "closeup_waterfall_island_calacatta.png"));
  benchmarkResults.closeups.waterfallIsland = { path: fileCuIsland };

  // Close-Up 2: Smoked Oak Fluted Wall Panel
  await setCamera(4.0, 1.4, 0.4, 2.5, 0.25, 1.25);
  const fileCuFluted = join(outputDir, "closeup_fluted_wall_panel_oak.png");
  await page.screenshot({ path: fileCuFluted });
  console.log(`[Phase 2.4 Verification] Saved: ${fileCuFluted}`);
  if (existsSync(brainDir)) copyFileSync(fileCuFluted, join(brainDir, "closeup_fluted_wall_panel_oak.png"));
  benchmarkResults.closeups.flutedPanel = { path: fileCuFluted };

  // Close-Up 3: Brushed Brass Pendant Cluster
  await setCamera(11.0, 1.4, 7.5, 2.5, 0.45, 1.10);
  const fileCuPendant = join(outputDir, "closeup_pendant_cluster_brass.png");
  await page.screenshot({ path: fileCuPendant });
  console.log(`[Phase 2.4 Verification] Saved: ${fileCuPendant}`);
  if (existsSync(brainDir)) copyFileSync(fileCuPendant, join(brainDir, "closeup_pendant_cluster_brass.png"));
  benchmarkResults.closeups.pendantCluster = { path: fileCuPendant };

  // Close-Up 4: American Walnut Media Wall
  await setCamera(11.0, 1.2, 0.8, 3.2, 0.35, 1.20);
  const fileCuMedia = join(outputDir, "closeup_media_wall_walnut.png");
  await page.screenshot({ path: fileCuMedia });
  console.log(`[Phase 2.4 Verification] Saved: ${fileCuMedia}`);
  if (existsSync(brainDir)) copyFileSync(fileCuMedia, join(brainDir, "closeup_media_wall_walnut.png"));
  benchmarkResults.closeups.mediaWall = { path: fileCuMedia };

  // Close-Up 5: Preserved Moss Hexagonal Relief
  await setCamera(0.6, 1.2, 13.5, 2.6, 1.45, 1.20);
  const fileCuMoss = join(outputDir, "closeup_bio_moss_hex.png");
  await page.screenshot({ path: fileCuMoss });
  console.log(`[Phase 2.4 Verification] Saved: ${fileCuMoss}`);
  if (existsSync(brainDir)) copyFileSync(fileCuMoss, join(brainDir, "closeup_bio_moss_hex.png"));
  benchmarkResults.closeups.mossHex = { path: fileCuMoss };

  // --------------------------------------------------------------------------
  // SUMMARY RESULTS & DISK WRITE
  // --------------------------------------------------------------------------
  benchmarkResults.errors = jsErrors;
  benchmarkResults.textureRequests = Array.from(textureRequests.entries()).map(([k, v]) => ({
    texture: k,
    bytes: v.bytes,
    status: v.status,
  }));

  const resultsPath = join(outputDir, "phase_2_4_benchmark_results.json");
  writeFileSync(resultsPath, JSON.stringify(benchmarkResults, null, 2), "utf8");
  if (existsSync(brainDir)) copyFileSync(resultsPath, join(brainDir, "phase_2_4_benchmark_results.json"));
  console.log(`[Phase 2.4 Verification] Benchmark results written to ${resultsPath}`);

  console.log("\n==================================================");
  console.log("PHASE 2.4 VIEWER QUALIFICATION SUMMARY:");
  console.log(`Scene A: calls=${metricsSceneA.drawCalls}, tris=${metricsSceneA.triangles}, avgMs=${perfSceneA.avgFrameTimeMs}, maxMs=${perfSceneA.maxFrameTimeMs}, fps=${perfSceneA.calculatedFps}`);
  console.log(`Scene B: calls=${metricsSceneB.drawCalls}, tris=${metricsSceneB.triangles}, avgMs=${perfSceneB.avgFrameTimeMs}, maxMs=${perfSceneB.maxFrameTimeMs}, fps=${perfSceneB.calculatedFps}`);
  console.log(`Scene C: calls=${metricsSceneC.drawCalls}, tris=${metricsSceneC.triangles}, avgMs=${perfSceneC.avgFrameTimeMs}, maxMs=${perfSceneC.maxFrameTimeMs}, fps=${perfSceneC.calculatedFps}`);
  console.log(`Scene D: calls=${metricsSceneD.drawCalls}, tris=${metricsSceneD.triangles}, avgMs=${perfSceneD.avgFrameTimeMs}, maxMs=${perfSceneD.maxFrameTimeMs}, fps=${perfSceneD.calculatedFps}`);
  console.log(`Textures Served: ${textureRequests.size}`);
  console.log(`JS Errors: ${jsErrors.length}`);
  console.log("==================================================");

} finally {
  await browser.close();
  server.close();
}
