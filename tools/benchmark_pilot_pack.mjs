import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const dataDir = resolve("docs/data");
mkdirSync(dataDir, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
};

// 1. Static file server
const server = createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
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

console.log(`[Pilot Benchmark] Server listening on ${url}`);

// 2. Launch Google Chrome in HEADED mode on physical GPU (Intel HD Graphics 520)
console.log("[Pilot Benchmark] Launching Google Chrome headed on DISPLAY=:0...");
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

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // 3. Load & Import DOMOLUX Foundation Pilot Pack
  const pilotPackPath = join(root, "domolux", "dist", "domolux_foundation_pilot.fp3dpack");
  const pilotPackRaw = readFileSync(pilotPackPath, "utf8");

  console.log("[Pilot Benchmark] Importing domolux_foundation_pilot.fp3dpack into viewer...");
  await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({
      type: "neonplan3d/packs/import",
      pack: packText,
    });
  }, pilotPackRaw);

  await new Promise((r) => setTimeout(r, 1000));

  // 4. Benchmark Execution Runner
  async function runScenario(scenarioName, furnitureList, floorMaterial, isPresentation) {
    console.log(`\n--- Running Scenario: ${scenarioName} | Tier: ${isPresentation ? "Presentation (PBR)" : "Performance"} ---`);

    // Inject building
    await page.evaluate(async (args) => {
      const { furnList, mat, presTier } = args;
      const panel = document.querySelector("neonplan3d-panel");
      const hass = panel.hass;

      const floor = {
        id: "bench_floor",
        name: "Benchmark Suite Floor",
        elevation: 0,
        height: 3.2,
        cut_height: 1.4,
        rooms: [
          {
            id: "room_main",
            name: "Main Architectural Suite",
            area_id: "office",
            floor_material: mat,
            points: [[0, 0], [12, 0], [12, 10], [0, 10]],
          },
        ],
        openings: [],
        furniture: furnList,
        placements: [],
        background: null,
      };

      const building = {
        version: 1,
        settings: {
          presentation_tier: presTier,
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
    }, { furnList: furnitureList, mat: floorMaterial, presTier: isPresentation });

    await new Promise((r) => setTimeout(r, 1500));

    // Measure frame pacing over 180 continuous frames
    const stats = await page.evaluate(async () => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      const renderer = viewer.renderer;
      const c = viewer.controls;

      // Warm-up 30 frames
      let theta = 0.5;
      for (let i = 0; i < 30; i++) {
        theta += 0.02;
        c.view.target.set(6, 1.2, 5);
        c.view.radius = 16;
        c.view.theta = theta;
        c.view.phi = 1.0;
        c.events.change();
        viewer.invalidate();
        await new Promise(requestAnimationFrame);
      }

      // Reset renderer metrics
      renderer.info.reset();

      // Measurement loop (180 frames)
      const SAMPLES = 180;
      const frameTimes = [];
      let lastTime = performance.now();

      for (let i = 0; i < SAMPLES; i++) {
        theta += 0.015;
        c.view.theta = theta;
        c.events.change();
        viewer.invalidate();
        await new Promise(requestAnimationFrame);

        const now = performance.now();
        const delta = now - lastTime;
        lastTime = now;
        frameTimes.push(delta);
      }

      // Statistical calculations
      frameTimes.sort((a, b) => a - b);
      const sum = frameTimes.reduce((acc, t) => acc + t, 0);
      const mean = sum / frameTimes.length;
      const p50 = frameTimes[Math.floor(frameTimes.length * 0.5)];
      const p95 = frameTimes[Math.floor(frameTimes.length * 0.95)];
      const p99 = frameTimes[Math.floor(frameTimes.length * 0.99)];
      const min = frameTimes[0];
      const max = frameTimes[frameTimes.length - 1];
      const variance = frameTimes.reduce((acc, t) => acc + Math.pow(t - mean, 2), 0) / frameTimes.length;
      const stdDev = Math.sqrt(variance);

      // Rendering stats
      const drawCalls = renderer.info.render.calls;
      const triangles = renderer.info.render.triangles;
      const textures = renderer.info.memory.textures;
      const geometries = renderer.info.memory.geometries;

      return {
        sampleCount: SAMPLES,
        drawCalls,
        triangles,
        textures,
        geometries,
        meanMs: Number(mean.toFixed(2)),
        fps: Number((1000 / mean).toFixed(1)),
        p50Ms: Number(p50.toFixed(2)),
        p95Ms: Number(p95.toFixed(2)),
        p99Ms: Number(p99.toFixed(2)),
        minMs: Number(min.toFixed(2)),
        maxMs: Number(max.toFixed(2)),
        stdDevMs: Number(stdDev.toFixed(2)),
      };
    });

    console.log(`Results: ${stats.fps} FPS (Mean: ${stats.meanMs}ms, P95: ${stats.p95Ms}ms) | DrawCalls: ${stats.drawCalls} | Tris: ${stats.triangles} | Textures: ${stats.textures}`);
    return {
      scenario: scenarioName,
      tier: isPresentation ? "presentation" : "performance",
      ...stats
    };
  }

  // Define Furniture Layouts
  const singleDesk = [
    { id: "desk_hero", type: "pack:domolux.foundation_pilot:fur_exec_partner_desk", x: 6, z: 5, w: 2.0, d: 0.9, h: 0.76, rotation: 0 },
  ];

  const fullSuite = [
    { id: "desk_main", type: "pack:domolux.foundation_pilot:fur_exec_partner_desk", x: 6, z: 5, w: 2.0, d: 0.9, h: 0.76, rotation: 0 },
    { id: "door_piv", type: "pack:domolux.foundation_pilot:door_grand_pivot", x: 6, z: 0.125, w: 1.4, d: 0.25, h: 2.8, rotation: 0 },
    { id: "door_flush", type: "pack:domolux.foundation_pilot:door_flush_concealed", x: 10, z: 0.075, w: 1.0, d: 0.15, h: 2.4, rotation: 0 },
  ];

  const stress20Assets = [];
  // 10 Desks in 2 rows
  for (let i = 0; i < 5; i++) {
    stress20Assets.push({ id: `desk_a_${i}`, type: "pack:domolux.foundation_pilot:fur_exec_partner_desk", x: 2.5 + i * 1.8, z: 3.5, w: 2.0, d: 0.9, h: 0.76, rotation: 0 });
    stress20Assets.push({ id: `desk_b_${i}`, type: "pack:domolux.foundation_pilot:fur_exec_partner_desk", x: 2.5 + i * 1.8, z: 6.5, w: 2.0, d: 0.9, h: 0.76, rotation: 0 });
  }
  // 5 Pivot doors along north wall
  for (let i = 0; i < 5; i++) {
    stress20Assets.push({ id: `door_p_${i}`, type: "pack:domolux.foundation_pilot:door_grand_pivot", x: 1.5 + i * 2.2, z: 0.125, w: 1.4, d: 0.25, h: 2.8, rotation: 0 });
  }
  // 5 Flush doors along south wall
  for (let i = 0; i < 5; i++) {
    stress20Assets.push({ id: `door_f_${i}`, type: "pack:domolux.foundation_pilot:door_flush_concealed", x: 1.5 + i * 2.2, z: 9.925, w: 1.0, d: 0.15, h: 2.4, rotation: 180 });
  }

  const allBenchmarkResults = [];

  // 1. Baseline Empty Room
  allBenchmarkResults.push(await runScenario("Baseline Empty Room", [], "oak_smoked", false));
  allBenchmarkResults.push(await runScenario("Baseline Empty Room", [], "oak_smoked", true));

  // 2. Single Hero Asset (Partner Desk)
  allBenchmarkResults.push(await runScenario("Single Hero Desk", singleDesk, "oak_smoked", false));
  allBenchmarkResults.push(await runScenario("Single Hero Desk", singleDesk, "oak_smoked", true));

  // 3. Full Pilot Suite (Desk + Pivot Door + Flush Door)
  allBenchmarkResults.push(await runScenario("Full Pilot Suite (3 Assets)", fullSuite, "oak_smoked", false));
  allBenchmarkResults.push(await runScenario("Full Pilot Suite (3 Assets)", fullSuite, "oak_smoked", true));

  // 4. Stress Test (20 Batched Pilot Assets)
  allBenchmarkResults.push(await runScenario("Stress Test (20 Pilot Assets)", stress20Assets, "oak_smoked", false));
  allBenchmarkResults.push(await runScenario("Stress Test (20 Pilot Assets)", stress20Assets, "oak_smoked", true));

  // Write Benchmark Results
  const outputPath = join(dataDir, "pilot_pack_benchmark_results.json");
  const finalReport = {
    benchmarkDate: new Date().toISOString(),
    platform: "Intel Skylake GT2 — Intel HD Graphics 520 (Mesa 26.1.6)",
    browser: "Google Chrome 149 (Physical Hardware Accelerated)",
    packId: "domolux.foundation_pilot",
    results: allBenchmarkResults,
  };
  writeFileSync(outputPath, JSON.stringify(finalReport, null, 2), "utf8");
  console.log(`\n=== ALL BENCHMARKS COMPLETED. SAVED TO: ${outputPath} ===`);

} finally {
  await browser.close();
  server.close();
}
