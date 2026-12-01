import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outBase = resolve("artifacts/phase-1.6.1-revalidation");
const benchDir = join(outBase, "benchmarks");
const rawSamplesDir = join(benchDir, "raw-frame-samples");
const gpuTracesDir = join(outBase, "gpu-traces");
const envDir = join(outBase, "environment");
mkdirSync(rawSamplesDir, { recursive: true });
mkdirSync(gpuTracesDir, { recursive: true });
mkdirSync(envDir, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
};

let activeBundleMode = "current";

// 1. Static file server with texture routing and baseline switching
const server = createServer((req, res) => {
  const urlObj = new URL(req.url, "http://x");
  let p = normalize(decodeURIComponent(urlObj.pathname)).replace(/^([/\\])+/, "");

  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Pragma": "no-cache",
  };

  // Serve baseline 3D bundle if requested
  if (p.includes("neonplan3d-3d.js")) {
    if (activeBundleMode === "baseline") {
      const baseFile = join(outBase, "baseline", "neonplan3d-3d.original.js");
      if (existsSync(baseFile)) {
        console.log(`[HTTP Server] Serving original pre-Phase-1 baseline bundle (${baseFile})...`);
        res.writeHead(200, { ...headers, "content-type": "text/javascript" }).end(readFileSync(baseFile));
        return;
      }
    }
  }

  // Proper texture routing: map any request containing textures/<filename> to actual textures directory
  if (p.includes("textures/")) {
    const texName = p.split("textures/").pop();
    const candidate = join(root, "custom_components/neonplan3d/frontend/textures", texName);
    if (existsSync(candidate)) {
      res.writeHead(200, { ...headers, "content-type": "image/png" }).end(readFileSync(candidate));
      return;
    }
  }

  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404, headers).end();
    return;
  }
  res.writeHead(200, { ...headers, "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const serverBaseUrl = `http://127.0.0.1:${port}/preview/index.html`;

console.log(`[Phase 1.6.1] Server active at: ${serverBaseUrl}`);

// 2. Launch Google Chrome headed on physical Intel HD Graphics 520 GPU
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 600000,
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

// Representative DOMOLUX HQ project definition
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
      ],
      placements: [],
      background: null,
    },
  ],
};

// Rigorous 30-second benchmark execution function
async function runExtendedBenchmarkPass(page, viewportName, tierName, runIndex, presTierFlag) {
  console.log(`[Run ${runIndex}] Testing ${viewportName} | ${tierName} (10s warm-up + 30s measurement)...`);

  const results = await page.evaluate(async (isPresTier) => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    const gl = renderer.getContext();

    // Set tier if available
    if (viewer.setPresentationTier) {
      viewer.setPresentationTier(isPresTier);
      viewer.invalidate();
    }

    // EXT_disjoint_timer_query_webgl2 query setup and render hook
    const timerExt = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    const gpuQueries = [];
    const gpuTimesMs = [];
    let disjointCount = 0;
    let invalidQueryCount = 0;
    let measuringGpu = false;
    let totalDrawCalls = 0;

    const origRender = renderer.render.bind(renderer);
    renderer.render = function (scene, camera) {
      let q = null;
      if (measuringGpu && timerExt) {
        q = gl.createQuery();
        gl.beginQuery(timerExt.TIME_ELAPSED_EXT, q);
      }
      origRender(scene, camera);
      if (measuringGpu) {
        totalDrawCalls += renderer.info.render.calls;
      }
      if (q) {
        gl.endQuery(timerExt.TIME_ELAPSED_EXT);
        gpuQueries.push(q);
      }
    };

    // 10-Second Warm-up (approx 600 frames at 60Hz)
    const c = viewer.controls;
    let theta = 0.75;
    const warmUpStart = performance.now();
    while (performance.now() - warmUpStart < 10000) {
      theta += 0.015;
      c.view.target.set(9, 0, 7);
      c.view.radius = 28;
      c.view.theta = theta;
      c.view.phi = 0.95;
      c.events.change();
      viewer.invalidate();
      await new Promise(requestAnimationFrame);
    }

    // Reset counters and begin active measurement
    renderer.info.reset();
    measuringGpu = true;

    // 30-Second Active Measurement Window
    const frameIntervals = [];
    let lastTime = performance.now();
    const benchStart = performance.now();

    while (performance.now() - benchStart < 30000) {
      theta += 0.012;
      c.view.theta = theta;
      c.events.change();
      viewer.invalidate();

      await new Promise(requestAnimationFrame);
      const now = performance.now();
      frameIntervals.push(now - lastTime);
      lastTime = now;

      // Poll older GPU queries (asynchronously)
      while (timerExt && gpuQueries.length > 5) {
        const queryToCheck = gpuQueries.shift();
        const available = gl.getQueryParameter(queryToCheck, gl.QUERY_RESULT_AVAILABLE);
        const disjoint = gl.getParameter(timerExt.GPU_DISJOINT_EXT);
        if (disjoint) {
          disjointCount++;
        } else if (available) {
          const timeNs = gl.getQueryParameter(queryToCheck, gl.QUERY_RESULT);
          gpuTimesMs.push(timeNs / 1e6);
        } else {
          invalidQueryCount++;
        }
        gl.deleteQuery(queryToCheck);
      }
    }

    measuringGpu = false;
    renderer.render = origRender;

    // Drain remaining GPU queries
    if (timerExt) {
      for (const q of gpuQueries) {
        await new Promise(requestAnimationFrame);
        const available = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE);
        const disjoint = gl.getParameter(timerExt.GPU_DISJOINT_EXT);
        if (disjoint) {
          disjointCount++;
        } else if (available) {
          const timeNs = gl.getQueryParameter(q, gl.QUERY_RESULT);
          gpuTimesMs.push(timeNs / 1e6);
        }
        gl.deleteQuery(q);
      }
    }

    const totalDuration = performance.now() - benchStart;
    const totalSamples = frameIntervals.length;
    const samples = frameIntervals.map((f) => Number(f.toFixed(2)));

    // Strict mathematical percentile calculation from identical sorted array
    const sorted = [...samples].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(totalSamples * 0.50)];
    const p95 = sorted[Math.floor(totalSamples * 0.95)];
    const p99 = sorted[Math.floor(totalSamples * 0.99)];
    const meanMs = samples.reduce((a, b) => a + b, 0) / totalSamples;
    const avgFps = totalSamples / (totalDuration / 1000);

    // 1% Low FPS: reciprocal of the average frame time of the slowest 1% samples
    const worstCount = Math.max(1, Math.floor(totalSamples * 0.01));
    const worstSlice = sorted.slice(totalSamples - worstCount);
    const worstMeanMs = worstSlice.reduce((a, b) => a + b, 0) / worstCount;
    const onePercentLowFps = 1000 / worstMeanMs;

    // Threshold counts strictly from the exact same raw array
    const countGt16_7 = samples.filter((f) => f > 16.7).length;
    const countGt25_0 = samples.filter((f) => f > 25.0).length;
    const countGt33_3 = samples.filter((f) => f > 33.3).length;
    const countGt50_0 = samples.filter((f) => f > 50.0).length;

    // GPU Timing Statistics
    let gpuStats = null;
    if (gpuTimesMs.length > 0) {
      const sortedGpu = [...gpuTimesMs].sort((a, b) => a - b);
      gpuStats = {
        validCount: gpuTimesMs.length,
        disjointCount,
        invalidQueryCount,
        medianMs: Number(sortedGpu[Math.floor(sortedGpu.length * 0.50)].toFixed(3)),
        p95Ms: Number(sortedGpu[Math.floor(sortedGpu.length * 0.95)].toFixed(3)),
        p99Ms: Number(sortedGpu[Math.floor(sortedGpu.length * 0.99)].toFixed(3)),
        meanMs: Number((gpuTimesMs.reduce((a, b) => a + b, 0) / gpuTimesMs.length).toFixed(3)),
        rawGpuSamples: gpuTimesMs.map((g) => Number(g.toFixed(3))),
      };
    }

    return {
      totalSamples,
      totalDurationMs: Number(totalDuration.toFixed(2)),
      p50Ms: Number(p50.toFixed(2)),
      p95Ms: Number(p95.toFixed(2)),
      p99Ms: Number(p99.toFixed(2)),
      meanMs: Number(meanMs.toFixed(2)),
      avgFps: Number(avgFps.toFixed(2)),
      onePercentLowFps: Number(onePercentLowFps.toFixed(2)),
      countGt16_7,
      pctGt16_7: Number(((countGt16_7 / totalSamples) * 100).toFixed(2)),
      countGt25_0,
      pctGt25_0: Number(((countGt25_0 / totalSamples) * 100).toFixed(2)),
      countGt33_3,
      pctGt33_3: Number(((countGt33_3 / totalSamples) * 100).toFixed(2)),
      countGt50_0,
      pctGt50_0: Number(((countGt50_0 / totalSamples) * 100).toFixed(2)),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      drawingBufferWidth: gl.drawingBufferWidth,
      drawingBufferHeight: gl.drawingBufferHeight,
      gpuTiming: gpuStats,
      rawFrameIntervals: frameIntervals.map((f) => Number(f.toFixed(2))),
    };
  }, presTierFlag);

  // Save raw sample files
  const slug = `${viewportName}_${tierName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_run${runIndex}`;
  const rawSamplePath = join(rawSamplesDir, `raw_${slug}.json`);
  writeFileSync(rawSamplePath, JSON.stringify(results.rawFrameIntervals, null, 2));

  if (results.gpuTiming?.rawGpuSamples) {
    const gpuTracePath = join(gpuTracesDir, `gpu_${slug}.json`);
    writeFileSync(gpuTracePath, JSON.stringify(results.gpuTiming.rawGpuSamples, null, 2));
  }

  const record = {
    resolution: viewportName,
    tier: tierName,
    run: runIndex,
    samples: results.totalSamples,
    durationSeconds: Number((results.totalDurationMs / 1000).toFixed(1)),
    p50Ms: results.p50Ms,
    p95Ms: results.p95Ms,
    p99Ms: results.p99Ms,
    avgFps: results.avgFps,
    onePercentLowFps: results.onePercentLowFps,
    countGt16_7: results.countGt16_7,
    pctGt16_7: results.pctGt16_7,
    countGt25_0: results.countGt25_0,
    pctGt25_0: results.pctGt25_0,
    countGt33_3: results.countGt33_3,
    pctGt33_3: results.pctGt33_3,
    countGt50_0: results.countGt50_0,
    pctGt50_0: results.pctGt50_0,
    drawCalls: results.drawCalls,
    triangles: results.triangles,
    textures: results.textures,
    geometries: results.geometries,
    gpuMedianMs: results.gpuTiming ? results.gpuTiming.medianMs : null,
    gpuP95Ms: results.gpuTiming ? results.gpuTiming.p95Ms : null,
    gpuValidCount: results.gpuTiming ? results.gpuTiming.validCount : 0,
    gpuDisjointCount: results.gpuTiming ? results.gpuTiming.disjointCount : 0,
  };

  console.log(`[Result] Samples: ${record.samples} (${record.durationSeconds}s) | P50: ${record.p50Ms}ms | P95: ${record.p95Ms}ms | Avg FPS: ${record.avgFps} | 1% Low: ${record.onePercentLowFps} FPS | GPU Median: ${record.gpuMedianMs}ms | Textures: ${record.textures}`);
  return record;
}

// Master benchmark execution matrix
const masterRevalidationRecords = [];

const testResolutions = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1320x785", width: 1320, height: 785 },
];

for (const res of testResolutions) {
  console.log(`\n======================================================`);
  console.log(`STARTING EXTENDED REVALIDATION: ${res.name} (${res.width}x${res.height})`);
  console.log(`======================================================`);

  activeBundleMode = "current";
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: res.width, height: res.height, deviceScaleFactor: 1 });
  await page.goto(serverBaseUrl, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Inject DOMOLUX HQ Building
  await page.evaluate((b) => {
    const panel = document.querySelector("neonplan3d-panel");
    panel.hass.callWS({ type: "neonplan3d/building/save", plan: "main", building: b });
  }, domoluxHQBuilding);
  await new Promise((r) => setTimeout(r, 2500));

  // Run 1: Performance Tier -> Presentation Tier
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Performance Tier", 1, false));
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Presentation Tier", 1, true));

  // Run 2: Presentation Tier -> Performance Tier
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Presentation Tier", 2, true));
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Performance Tier", 2, false));

  // Run 3: Performance Tier -> Presentation Tier
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Performance Tier", 3, false));
  masterRevalidationRecords.push(await runExtendedBenchmarkPass(page, res.name, "Presentation Tier", 3, true));

  await page.close();

  // Run 4: Original Pre-Phase-1 Baseline in fresh page with cache disabled
  console.log(`\n[Baseline Test] Loading original pre-Phase-1 bundle for ${res.name}...`);
  activeBundleMode = "baseline";
  const basePage = await browser.newPage();
  await basePage.setCacheEnabled(false);
  await basePage.setViewport({ width: res.width, height: res.height, deviceScaleFactor: 1 });
  await basePage.goto(`${serverBaseUrl}?baseline=1`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2500));
  await basePage.evaluate((b) => {
    const panel = document.querySelector("neonplan3d-panel");
    panel.hass.callWS({ type: "neonplan3d/building/save", plan: "main", building: b });
  }, domoluxHQBuilding);
  await new Promise((r) => setTimeout(r, 2000));

  masterRevalidationRecords.push(await runExtendedBenchmarkPass(basePage, res.name, "Original Baseline (c1e970c0)", 1, false));
  await basePage.close();
  activeBundleMode = "current";
}

// Save complete revalidation benchmark records
const revalidationJsonPath = join(benchDir, "revalidation_benchmark_results.json");
writeFileSync(revalidationJsonPath, JSON.stringify(masterRevalidationRecords, null, 2));
console.log(`\n[Phase 1.6.1] Extended benchmarks complete. Records written to: ${revalidationJsonPath}`);

await browser.close();
server.close();
console.log("[Phase 1.6.1] Script finished successfully.");
