import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outBase = resolve("artifacts/phase-1.6-hardware-qualification");
const benchDir = join(outBase, "benchmarks");
const rawSamplesDir = join(benchDir, "raw-frame-samples");
const envDir = join(outBase, "environment");
const screenDir = join(outBase, "screenshots");
mkdirSync(rawSamplesDir, { recursive: true });
mkdirSync(envDir, { recursive: true });
mkdirSync(screenDir, { recursive: true });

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
const url = `http://127.0.0.1:${port}/preview/index.html`;

console.log(`[Phase 1.6 Benchmark] Serving application at: ${url}`);

// 2. Launch Google Chrome in HEADED mode on physical GPU (Intel HD Graphics 520)
console.log("[Phase 1.6 Benchmark] Launching Google Chrome headed on DISPLAY=:0 with physical GPU...");
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 300000,
  args: [
    "--no-sandbox",
    "--ignore-gpu-blocklist",
    "--enable-gpu-rasterization",
    "--enable-zero-copy",
    "--use-gl=angle",
    "--use-angle=gl",
    "--window-size=1920,1080",
  ],
});

// 3. Inject representative DOMOLUX Level 03 Executive Headquarters scene
const domoluxHQBuilding = {
  version: 1,
  settings: {
    presentation_tier: false,
    wall_exterior: 0.28,
    wall_interior: 0.15,
    grid: 0.05,
  },
  floors: [
    {
      id: "l03_domolux_hq",
      name: "Level 03 — DOMOLUX Executive HQ",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "boardroom",
          name: "Executive Boardroom",
          area_id: "boardroom",
          floor_material: "marble_calacatta",
          points: [[0, 0], [10, 0], [10, 8], [0, 8]],
        },
        {
          id: "ceo_suite",
          name: "Presidential Office",
          area_id: "ceo_suite",
          floor_material: "walnut_american",
          points: [[10, 0], [18, 0], [18, 8], [10, 8]],
        },
        {
          id: "lounge",
          name: "VIP Reception & Lounge",
          area_id: "lounge",
          floor_material: "marble_calacatta",
          points: [[0, 8], [10, 8], [10, 14], [0, 14]],
        },
        {
          id: "gallery",
          name: "Private Art Gallery",
          area_id: "gallery",
          floor_material: "walnut_american",
          points: [[10, 8], [18, 8], [18, 14], [10, 14]],
        },
      ],
      openings: [],
      furniture: [
        { id: "board_table", type: "table", x: 5, z: 4, w: 4.5, d: 1.8, h: 0.75, rotation: 0 },
        { id: "ceo_desk", type: "desk", x: 14, z: 4, w: 2.4, d: 1.1, h: 0.75, rotation: 0 },
        { id: "lounge_sofa", type: "sofa", x: 5, z: 11, w: 3.2, d: 1.0, h: 0.8, rotation: 180 },
        { id: "credenza_1", type: "shelf", x: 9.5, z: 2, w: 1.6, d: 0.5, h: 0.8, rotation: 90 },
        { id: "credenza_2", type: "shelf", x: 17.5, z: 2, w: 1.6, d: 0.5, h: 0.8, rotation: 90 },
      ],
      placements: [],
      background: null,
    },
  ],
};

const viewports = [
  { name: "1320x785", width: 1320, height: 785 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

const benchmarkResults = [];

// Helper function to run a controlled benchmark pass
async function runBenchmarkPass(page, viewportName, tier, runIndex, isPresentation) {
  console.log(`[Run ${runIndex}] Testing ${viewportName} | ${tier}...`);

  const runData = await page.evaluate(async (presTierEnabled) => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const gl = renderer.getContext();

    // Set tier
    viewer.setPresentationTier(presTierEnabled);
    viewer.invalidate();

    // Check timer query extension
    const timerExt = gl.getExtension("EXT_disjoint_timer_query_webgl2") || gl.getExtension("EXT_disjoint_timer_query");

    // Warm-up: 60 frames of deterministic orbit
    const c = viewer.controls;
    let thetaBase = 0.75;
    for (let i = 0; i < 60; i++) {
      thetaBase += 0.02;
      c.view.target.set(9, 0, 7);
      c.view.radius = 28;
      c.view.theta = thetaBase;
      c.view.phi = 0.95;
      c.events.change();
      viewer.invalidate();
      await new Promise(requestAnimationFrame);
    }

    // Reset renderer info
    renderer.info.reset();

    // Measure: 300 frames of active continuous camera orbit
    const SAMPLES = 300;
    const frameIntervals = [];
    let lastTime = performance.now();
    const startTime = performance.now();

    for (let i = 0; i < SAMPLES; i++) {
      thetaBase += 0.015;
      c.view.theta = thetaBase;
      c.events.change();
      viewer.invalidate();
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      frameIntervals.push(now - lastTime);
      lastTime = now;
    }

    const totalDuration = performance.now() - startTime;

    // Statistics
    const sorted = [...frameIntervals].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length * 0.5)];
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    const p99 = sorted[Math.floor(sorted.length * 0.99)];
    const avgMs = frameIntervals.reduce((a, b) => a + b, 0) / frameIntervals.length;
    const avgFps = (frameIntervals.length / (totalDuration / 1000));

    // 1% low: average of worst 1% frames
    const worstCount = Math.max(1, Math.floor(sorted.length * 0.01));
    const worstSlice = sorted.slice(sorted.length - worstCount);
    const worstAvgMs = worstSlice.reduce((a, b) => a + b, 0) / worstCount;
    const onePercentLowFps = 1000 / worstAvgMs;

    const longFrames16 = frameIntervals.filter((f) => f > 16.7).length;
    const longFrames33 = frameIntervals.filter((f) => f > 33.3).length;
    const longFrames50 = frameIntervals.filter((f) => f > 50.0).length;

    return {
      sampleCount: SAMPLES,
      totalDurationMs: Number(totalDuration.toFixed(2)),
      medianMs: Number(median.toFixed(2)),
      p95Ms: Number(p95.toFixed(2)),
      p99Ms: Number(p99.toFixed(2)),
      avgMs: Number(avgMs.toFixed(2)),
      avgFps: Number(avgFps.toFixed(2)),
      onePercentLowFps: Number(onePercentLowFps.toFixed(2)),
      longFrames16,
      longFrames33,
      longFrames50,
      renderCalls: renderer.info.render.calls,
      renderTriangles: renderer.info.render.triangles,
      memoryTextures: renderer.info.memory.textures,
      memoryGeometries: renderer.info.memory.geometries,
      hasTimerQuery: !!timerExt,
      drawingBufferWidth: gl.drawingBufferWidth,
      drawingBufferHeight: gl.drawingBufferHeight,
      devicePixelRatio: window.devicePixelRatio,
      frameIntervals: frameIntervals.map((f) => Number(f.toFixed(2))),
    };
  }, isPresentation);

  // Save raw samples
  const rawSampleFileName = `samples_${viewportName}_${tier.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_run${runIndex}.json`;
  writeFileSync(join(rawSamplesDir, rawSampleFileName), JSON.stringify(runData.frameIntervals, null, 2));

  const summary = {
    resolution: viewportName,
    tier,
    run: runIndex,
    medianMs: runData.medianMs,
    p95Ms: runData.p95Ms,
    p99Ms: runData.p99Ms,
    avgFps: runData.avgFps,
    onePercentLowFps: runData.onePercentLowFps,
    longFrames16: runData.longFrames16,
    longFrames33: runData.longFrames33,
    longFrames50: runData.longFrames50,
    drawCalls: Math.round(runData.renderCalls / runData.sampleCount),
    triangles: runData.renderTriangles,
    textures: runData.memoryTextures,
    geometries: runData.memoryGeometries,
    drawingBuffer: `${runData.drawingBufferWidth}x${runData.drawingBufferHeight}`,
    hasTimerQuery: runData.hasTimerQuery,
  };

  benchmarkResults.push(summary);
  console.log(`[Result] Median: ${summary.medianMs}ms | Avg FPS: ${summary.avgFps} | 1% Low: ${summary.onePercentLowFps} FPS | P95: ${summary.p95Ms}ms | DrawCalls: ${summary.drawCalls}`);
}

// Execute benchmark matrix
for (const vp of viewports) {
  console.log(`\n========================================`);
  console.log(`BENCHMARKING VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`);
  console.log(`========================================`);

  const page = await browser.newPage();
  await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Inject DOMOLUX HQ project
  await page.evaluate((b) => {
    const panel = document.querySelector("neonplan3d-panel");
    panel.hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: b,
    });
  }, domoluxHQBuilding);
  await new Promise((r) => setTimeout(r, 2000));

  // Counterbalanced rounds:
  // Round 1: Performance -> Presentation
  await runBenchmarkPass(page, vp.name, "Performance Tier", 1, false);
  await runBenchmarkPass(page, vp.name, "Presentation Tier", 1, true);

  // Round 2: Presentation -> Performance
  await runBenchmarkPass(page, vp.name, "Presentation Tier", 2, true);
  await runBenchmarkPass(page, vp.name, "Performance Tier", 2, false);

  // Round 3: Performance -> Presentation
  await runBenchmarkPass(page, vp.name, "Performance Tier", 3, false);
  await runBenchmarkPass(page, vp.name, "Presentation Tier", 3, true);

  await page.close();
}

// 4. Save aggregated hardware benchmark results
const resultPath = join(benchDir, "hardware_benchmark_results.json");
writeFileSync(resultPath, JSON.stringify(benchmarkResults, null, 2));
console.log(`\n[Phase 1.6 Benchmark] All runs completed. Results written to: ${resultPath}`);

// 5. Run 10-Cycle Resource Lifecycle Stability Test
console.log("\n[Phase 1.6 Stability] Running 10-Cycle Resource Lifecycle Test on Physical GPU...");
const stabPage = await browser.newPage();
await stabPage.setViewport({ width: 1320, height: 785 });
await stabPage.goto(url, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 2000));

const lifecycleResults = await stabPage.evaluate(async (domoluxBuilding) => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  const renderer = viewer.renderer;
  const gl = renderer.getContext();

  const cycleLogs = [];

  for (let cycle = 1; cycle <= 10; cycle++) {
    // 1. Open project in Performance Tier
    viewer.setPresentationTier(false);
    viewer.invalidate();
    await new Promise(requestAnimationFrame);

    const perfTextures = renderer.info.memory.textures;
    const perfGeometries = renderer.info.memory.geometries;

    // 2. Switch to Presentation Tier
    viewer.setPresentationTier(true);
    viewer.invalidate();
    await new Promise((r) => setTimeout(r, 500)); // Allow PBR textures & shader compilation
    await new Promise(requestAnimationFrame);

    const presTextures = renderer.info.memory.textures;
    const presGeometries = renderer.info.memory.geometries;

    // 3. Switch back to Performance Tier
    viewer.setPresentationTier(false);
    viewer.invalidate();
    await new Promise(requestAnimationFrame);

    const restoredTextures = renderer.info.memory.textures;
    const restoredGeometries = renderer.info.memory.geometries;

    cycleLogs.push({
      cycle,
      performanceTierTextures: perfTextures,
      performanceTierGeometries: perfGeometries,
      presentationTierTextures: presTextures,
      presentationTierGeometries: presGeometries,
      restoredTextures: restoredTextures,
      restoredGeometries: restoredGeometries,
      isContextLost: gl.isContextLost(),
    });
  }

  return cycleLogs;
}, domoluxHQBuilding);

const stabPath = join(outBase, "memory", "lifecycle_stability_10_cycles.json");
writeFileSync(stabPath, JSON.stringify(lifecycleResults, null, 2));
console.log(`[Phase 1.6 Stability] Lifecycle logs written to: ${stabPath}`);
console.log(JSON.stringify(lifecycleResults, null, 2));

// 6. Capture genuine hardware screenshots on Intel HD 520 GPU
console.log("\n[Phase 1.6 Visual] Capturing genuine physical GPU screenshots...");
const shotPage = await browser.newPage();
await shotPage.setViewport({ width: 1320, height: 785 });
await shotPage.goto(url, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 2000));

// Setup camera
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  const c = viewer.controls;
  c.view.target.set(9, 0, 7);
  c.view.radius = 28;
  c.view.theta = 0.75;
  c.view.phi = 0.95;
  c.events.change();
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1200));

// Shot 1: Performance Tier Overall
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  viewer.setPresentationTier(false);
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1000));
const shot1 = join(screenDir, "hardware_gpu_screenshot_1_performance_overall.png");
await shotPage.screenshot({ path: shot1 });
console.log(`Saved: ${shot1}`);

// Shot 2: Presentation Tier Overall
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  viewer.setPresentationTier(true);
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1000));
const shot2 = join(screenDir, "hardware_gpu_screenshot_2_presentation_overall.png");
await shotPage.screenshot({ path: shot2 });
console.log(`Saved: ${shot2}`);

// Shot 3: Calacatta Marble Close-up
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  const c = viewer.controls;
  c.view.target.set(4.5, 0.05, 4.0);
  c.view.radius = 4.2;
  c.view.theta = 0.6;
  c.view.phi = 1.25;
  c.events.change();
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1200));
const shot3 = join(screenDir, "hardware_gpu_screenshot_3_calacatta_closeup.png");
await shotPage.screenshot({ path: shot3 });
console.log(`Saved: ${shot3}`);

// Shot 4: American Walnut Close-up
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  const c = viewer.controls;
  c.view.target.set(13.8, 0.05, 4.0);
  c.view.radius = 4.2;
  c.view.theta = 0.6;
  c.view.phi = 1.25;
  c.events.change();
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1200));
const shot4 = join(screenDir, "hardware_gpu_screenshot_4_walnut_closeup.png");
await shotPage.screenshot({ path: shot4 });
console.log(`Saved: ${shot4}`);

// Shot 5: Tier Switch Verification
await shotPage.evaluate(() => {
  const panel = document.querySelector("neonplan3d-panel");
  const view = panel.shadowRoot.querySelector("fp3d-view3d");
  const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
  const c = viewer.controls;
  c.view.target.set(9, 0, 7);
  c.view.radius = 28;
  c.view.theta = 0.75;
  c.view.phi = 0.95;
  c.events.change();
  viewer.setPresentationTier(false);
  viewer.invalidate();
  viewer.setPresentationTier(true);
  viewer.invalidate();
});
await new Promise((r) => setTimeout(r, 1200));
const shot5 = join(screenDir, "hardware_gpu_screenshot_5_tier_switch.png");
await shotPage.screenshot({ path: shot5 });
console.log(`Saved: ${shot5}`);

await browser.close();
server.close();
console.log("\n[Phase 1.6 Benchmark] Suite completed successfully.");
