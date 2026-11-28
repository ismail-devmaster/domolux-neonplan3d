import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { generateTier } from "./generate_phase_2_3_3_scenarios.mjs";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.3.4");
const auditDir = resolve("docs/audits/phase_2_3_4");
mkdirSync(outputDir, { recursive: true });
mkdirSync(auditDir, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
};

// 1. Static file server emulating Home Assistant deterministic static file routing
const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Check texture route
  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const texPath = join(root, "custom_components/neonplan3d/frontend/textures", texName);
    if (existsSync(texPath)) {
      const data = readFileSync(texPath);
      res.writeHead(200, {
        "content-type": "image/png",
        "cache-control": "public, max-age=31536000",
      });
      res.end(data);
      return;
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

console.log(`[Phase 2.3.4 Long-Run] Server listening on ${url}`);
console.log("[Phase 2.3.4 Long-Run] Launching Google Chrome on physical DISPLAY=:0 (Mesa Intel HD 520 GPU)...");

const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  protocolTimeout: 2400000, // 40 minutes timeout
  args: [
    "--no-sandbox",
    "--ignore-gpu-blocklist",
    "--enable-gpu-rasterization",
    "--enable-zero-copy",
    "--window-size=1280,800",
  ],
});

const benchmarkData = {
  timestamp: new Date().toISOString(),
  phase: "2.3.4",
  sessionType: "30-Minute Sustained Continuous Tier 5 Benchmark",
  hardware: {
    cpu: "Intel(R) Core(TM) i3-6100U CPU @ 2.30GHz (2 Cores / 4 Threads, 15W TDP)",
    gpu: "Intel Corporation Skylake-U GT2 [HD Graphics 520] [8086:1916] (rev 07)",
    driver: "Mesa 26.1.6-1 (Mesa DRI Skylake GT2, OpenGL 4.6 Compatibility)",
    unmaskedRenderer: null,
    ramBytes: 8159670272,
    ramDisplay: "7.6 GiB",
    os: "Linux 6.19.14+kali-amd64 (x86_64)",
    display: ":0 (X11)",
  },
  workloadTier: {
    tier: 5,
    id: "tier5_extreme_stress",
    rooms: 16,
    furniture: 256,
    openings: 64,
    totalAssets: 320,
    triangles: 86400,
    drawCalls: 717,
    furnitureGroups: 512,
    frameGroups: 160,
  },
  draw_call_scaling_curve: {},
  warmup_seconds: 10,
  target_duration_seconds: 1800, // 30 minutes
  actual_duration_seconds: 0,
  total_frames_rendered: 0,
  overall_statistics: {},
  time_windows_5min: [],
  thermal_degradation_comparison: {},
  resource_lifecycle: {},
  js_errors: [],
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(2400000);
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  page.on("pageerror", (err) => {
    benchmarkData.js_errors.push(err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404")) {
      benchmarkData.js_errors.push(msg.text());
    }
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Extract WebGL Hardware Renderer String
  const glInfo = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : "unknown",
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "unknown",
    };
  });
  benchmarkData.hardware.unmaskedRenderer = glInfo.renderer;
  console.log(`[Phase 2.3.4 Long-Run] Unmasked WebGL Renderer: ${glInfo.renderer}`);

  // Part 1: Verify draw calls across Tiers 0 to 5
  console.log("[Phase 2.3.4 Long-Run] Verifying draw call curve across Tiers 0 to 5...");
  for (let t = 0; t <= 5; t++) {
    const tierModel = generateTier(t);
    await page.evaluate(async (building) => {
      const panel = document.querySelector("neonplan3d-panel");
      await panel.hass.callWS({ type: "neonplan3d/building/save", plan: "main", building });
    }, tierModel);
    await new Promise((r) => setTimeout(r, 1500));

    const metrics = await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      viewer.invalidate();
      const floor = viewer.floor;
      const furnMesh = floor?.furnMesh;
      const framesMesh = floor?.framesMesh;
      return {
        drawCalls: viewer.renderer.info.render.calls,
        triangles: viewer.renderer.info.render.triangles,
        furnMeshGroups: furnMesh?.geometry?.groups?.length ?? 0,
        framesMeshGroups: framesMesh?.geometry?.groups?.length ?? 0,
      };
    });
    metrics.totalAssets = tierModel.meta.totalAssetsCount;
    metrics.furniture = tierModel.meta.furnitureCount;
    metrics.openings = tierModel.meta.openingsCount;
    benchmarkData.draw_call_scaling_curve[`tier_${t}`] = metrics;
    console.log(`[Phase 2.3.4 Long-Run] Tier ${t}: assets=${metrics.totalAssets}, drawCalls=${metrics.drawCalls}, triangles=${metrics.triangles}, furnGroups=${metrics.furnMeshGroups}, framesGroups=${metrics.framesMeshGroups}`);
  }

  // Part 2: Setup Tier 5 for the 30-Minute Sustained Benchmark
  console.log("[Phase 2.3.4 Long-Run] Loading Tier 5 (320 assets) for 30-minute sustained benchmark...");
  const tier5Model = generateTier(5);
  await page.evaluate(async (building) => {
    const panel = document.querySelector("neonplan3d-panel");
    await panel.hass.callWS({ type: "neonplan3d/building/save", plan: "main", building });
  }, tier5Model);
  await new Promise((r) => setTimeout(r, 2000));

  // Run the 30-minute test inside the browser
  console.log("[Phase 2.3.4 Long-Run] Starting 10s warmup + 30m (1800s) continuous orbital benchmark...");
  const benchResult = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

    const WARMUP_MS = 10000; // 10s warmup
    const BENCHMARK_MS = 1800000; // 1800s = 30 minutes

    // 1. Warm-up
    const warmupStart = performance.now();
    while (performance.now() - warmupStart < WARMUP_MS) {
      await new Promise((resolveFrame) => {
        requestAnimationFrame(() => {
          if (viewer.controls) viewer.controls.view.theta += 0.003;
          viewer.invalidate();
          resolveFrame();
        });
      });
    }

    const initialGeometries = viewer.renderer.info.memory.geometries;
    const initialTextures = viewer.renderer.info.memory.textures;

    // 2. Active 30-minute measurement
    const benchStart = performance.now();
    const frameTimes = []; // Float32 storage
    const windowMetrics = []; // 5-minute windows

    let windowFrames = [];
    let windowStartTime = benchStart;
    let windowIndex = 1;

    let lastTime = benchStart;
    let longestDegradationMs = 0;
    let currentDegradationMs = 0;
    let frameCount = 0;

    const baseRadius = viewer.controls?.view?.radius ?? 15;
    const basePhi = viewer.controls?.view?.phi ?? 0.8;

    while (performance.now() - benchStart < BENCHMARK_MS) {
      await new Promise((resolveFrame) => {
        requestAnimationFrame(() => {
          const now = performance.now();
          const dt = now - lastTime;
          lastTime = now;
          frameCount++;

          frameTimes.push(dt);
          windowFrames.push(dt);

          // Track continuous degradation interval (> 33.33ms)
          if (dt > 33.33) {
            currentDegradationMs += dt;
            if (currentDegradationMs > longestDegradationMs) {
              longestDegradationMs = currentDegradationMs;
            }
          } else {
            currentDegradationMs = 0;
          }

          // Camera motion: continuous orbital rotation + zoom oscillation + phi oscillation
          if (viewer.controls) {
            viewer.controls.view.theta += 0.003;
            viewer.controls.view.radius = baseRadius + Math.sin(frameCount * 0.005) * 1.5;
            viewer.controls.view.phi = basePhi + Math.sin(frameCount * 0.002) * 0.08;
            viewer.controls.events.change();
          }
          viewer.invalidate();

          // Check if 5 minutes (300,000 ms) elapsed for current window
          if (now - windowStartTime >= 300000) {
            const wSum = windowFrames.reduce((a, b) => a + b, 0);
            const wAvg = wSum / windowFrames.length;
            const wSorted = [...windowFrames].sort((a, b) => a - b);
            const wP50 = wSorted[Math.floor(windowFrames.length * 0.50)];
            const wP90 = wSorted[Math.floor(windowFrames.length * 0.90)];
            const wP95 = wSorted[Math.floor(windowFrames.length * 0.95)];
            const wP99 = wSorted[Math.floor(windowFrames.length * 0.99)];
            const wMin = wSorted[0];
            const wMax = wSorted[wSorted.length - 1];

            windowMetrics.push({
              windowIndex: windowIndex++,
              durationMs: now - windowStartTime,
              framesCount: windowFrames.length,
              avgFps: Number((1000 / wAvg).toFixed(2)),
              avgFrameTimeMs: Number(wAvg.toFixed(3)),
              p50FrameTimeMs: Number(wP50.toFixed(3)),
              p90FrameTimeMs: Number(wP90.toFixed(3)),
              p95FrameTimeMs: Number(wP95.toFixed(3)),
              p99FrameTimeMs: Number(wP99.toFixed(3)),
              minFrameTimeMs: Number(wMin.toFixed(3)),
              maxFrameTimeMs: Number(wMax.toFixed(3)),
              gt16msCount: windowFrames.filter((t) => t > 16.67).length,
              gt33msCount: windowFrames.filter((t) => t > 33.33).length,
            });

            windowFrames = [];
            windowStartTime = now;
          }

          resolveFrame();
        });
      });
    }

    // Flush any remaining window frames for final window
    if (windowFrames.length > 0) {
      const wSum = windowFrames.reduce((a, b) => a + b, 0);
      const wAvg = wSum / windowFrames.length;
      const wSorted = [...windowFrames].sort((a, b) => a - b);
      const wP50 = wSorted[Math.floor(windowFrames.length * 0.50)];
      const wP90 = wSorted[Math.floor(windowFrames.length * 0.90)];
      const wP95 = wSorted[Math.floor(windowFrames.length * 0.95)];
      const wP99 = wSorted[Math.floor(windowFrames.length * 0.99)];
      const wMin = wSorted[0];
      const wMax = wSorted[wSorted.length - 1];

      windowMetrics.push({
        windowIndex: windowIndex++,
        durationMs: performance.now() - windowStartTime,
        framesCount: windowFrames.length,
        avgFps: Number((1000 / wAvg).toFixed(2)),
        avgFrameTimeMs: Number(wAvg.toFixed(3)),
        p50FrameTimeMs: Number(wP50.toFixed(3)),
        p90FrameTimeMs: Number(wP90.toFixed(3)),
        p95FrameTimeMs: Number(wP95.toFixed(3)),
        p99FrameTimeMs: Number(wP99.toFixed(3)),
        minFrameTimeMs: Number(wMin.toFixed(3)),
        maxFrameTimeMs: Number(wMax.toFixed(3)),
        gt16msCount: windowFrames.filter((t) => t > 16.67).length,
        gt33msCount: windowFrames.filter((t) => t > 33.33).length,
      });
    }

    const benchEnd = performance.now();
    const finalGeometries = viewer.renderer.info.memory.geometries;
    const finalTextures = viewer.renderer.info.memory.textures;

    // Overall metrics calculation
    const totalDurationMs = benchEnd - benchStart;
    const totalFrames = frameTimes.length;
    const sum = frameTimes.reduce((a, b) => a + b, 0);
    const avgFrameTime = sum / totalFrames;
    const avgFps = 1000 / avgFrameTime;

    const sorted = [...frameTimes].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(totalFrames * 0.50)];
    const p90 = sorted[Math.floor(totalFrames * 0.90)];
    const p95 = sorted[Math.floor(totalFrames * 0.95)];
    const p99 = sorted[Math.floor(totalFrames * 0.99)];
    const minFrameTime = sorted[0];
    const maxFrameTime = sorted[totalFrames - 1];

    const variance = frameTimes.reduce((acc, t) => acc + Math.pow(t - avgFrameTime, 2), 0) / totalFrames;
    const stdDev = Math.sqrt(variance);

    const fLe16 = frameTimes.filter((t) => t <= 16.67).length;
    const f16to20 = frameTimes.filter((t) => t > 16.67 && t <= 20.0).length;
    const f20to33 = frameTimes.filter((t) => t > 20.0 && t <= 33.33).length;
    const fGt33 = frameTimes.filter((t) => t > 33.33).length;
    const fGt50 = frameTimes.filter((t) => t > 50.0).length;
    const fGt100 = frameTimes.filter((t) => t > 100.0).length;

    return {
      totalDurationSeconds: Number((totalDurationMs / 1000).toFixed(1)),
      totalFrames,
      avgFps: Number(avgFps.toFixed(2)),
      avgFrameTimeMs: Number(avgFrameTime.toFixed(3)),
      medianFrameTimeMs: Number(p50.toFixed(3)),
      minFrameTimeMs: Number(minFrameTime.toFixed(3)),
      maxFrameTimeMs: Number(maxFrameTime.toFixed(3)),
      p90FrameTimeMs: Number(p90.toFixed(3)),
      p95FrameTimeMs: Number(p95.toFixed(3)),
      p99FrameTimeMs: Number(p99.toFixed(3)),
      stdDevMs: Number(stdDev.toFixed(3)),
      longestDegradationMs: Number(longestDegradationMs.toFixed(1)),
      distribution: {
        le16ms_count: fLe16,
        le16ms_pct: Number(((fLe16 / totalFrames) * 100).toFixed(2)),
        range16to20ms_count: f16to20,
        range16to20ms_pct: Number(((f16to20 / totalFrames) * 100).toFixed(2)),
        range20to33ms_count: f20to33,
        range20to33ms_pct: Number(((f20to33 / totalFrames) * 100).toFixed(2)),
        gt33ms_count: fGt33,
        gt33ms_pct: Number(((fGt33 / totalFrames) * 100).toFixed(2)),
        gt50ms_count: fGt50,
        gt50ms_pct: Number(((fGt50 / totalFrames) * 100).toFixed(2)),
        gt100ms_count: fGt100,
        gt100ms_pct: Number(((fGt100 / totalFrames) * 100).toFixed(2)),
      },
      timeWindows: windowMetrics,
      initialGeometries,
      finalGeometries,
      geometryGrowth: finalGeometries - initialGeometries,
      initialTextures,
      finalTextures,
      textureGrowth: finalTextures - initialTextures,
    };
  });

  console.log(`[Phase 2.3.4 Long-Run] 30-Minute Benchmark Complete! Rendered ${benchResult.totalFrames} frames in ${benchResult.totalDurationSeconds}s`);
  console.log(`[Phase 2.3.4 Long-Run] Overall: FPS=${benchResult.avgFps}, Mean=${benchResult.avgFrameTimeMs}ms, P50=${benchResult.medianFrameTimeMs}ms, P99=${benchResult.p99FrameTimeMs}ms, Max=${benchResult.maxFrameTimeMs}ms`);

  benchmarkData.actual_duration_seconds = benchResult.totalDurationSeconds;
  benchmarkData.total_frames_rendered = benchResult.totalFrames;
  benchmarkData.overall_statistics = {
    avgFps: benchResult.avgFps,
    avgFrameTimeMs: benchResult.avgFrameTimeMs,
    medianFrameTimeMs: benchResult.medianFrameTimeMs,
    minFrameTimeMs: benchResult.minFrameTimeMs,
    maxFrameTimeMs: benchResult.maxFrameTimeMs,
    p90FrameTimeMs: benchResult.p90FrameTimeMs,
    p95FrameTimeMs: benchResult.p95FrameTimeMs,
    p99FrameTimeMs: benchResult.p99FrameTimeMs,
    stdDevMs: benchResult.stdDevMs,
    longestDegradationMs: benchResult.longestDegradationMs,
    distribution: benchResult.distribution,
  };
  benchmarkData.time_windows_5min = benchResult.timeWindows;
  benchmarkData.resource_lifecycle = {
    initialGeometries: benchResult.initialGeometries,
    finalGeometries: benchResult.finalGeometries,
    geometryGrowth: benchResult.geometryGrowth,
    initialTextures: benchResult.initialTextures,
    finalTextures: benchResult.finalTextures,
    textureGrowth: benchResult.textureGrowth,
    leaksDetected: benchResult.geometryGrowth > 0 || benchResult.textureGrowth > 0,
  };

  // Compare Window 1 vs Window 6 (Thermal / Degradation analysis)
  const w1 = benchResult.timeWindows[0];
  const w6 = benchResult.timeWindows[benchResult.timeWindows.length - 1];
  if (w1 && w6) {
    benchmarkData.thermal_degradation_comparison = {
      window1_initial_5min: { fps: w1.avgFps, meanMs: w1.avgFrameTimeMs, p95Ms: w1.p95FrameTimeMs },
      window6_final_5min: { fps: w6.avgFps, meanMs: w6.avgFrameTimeMs, p95Ms: w6.p95FrameTimeMs },
      fpsDelta: Number((w6.avgFps - w1.avgFps).toFixed(2)),
      frameTimeDeltaMs: Number((w6.avgFrameTimeMs - w1.avgFrameTimeMs).toFixed(3)),
      p95DeltaMs: Number((w6.p95FrameTimeMs - w1.p95FrameTimeMs).toFixed(3)),
      significantDegradationDetected: Math.abs(w6.avgFps - w1.avgFps) > 5.0 || (w6.avgFrameTimeMs - w1.avgFrameTimeMs) > 3.0,
      conclusion: Math.abs(w6.avgFps - w1.avgFps) <= 2.0
        ? "Negligible thermal or GC degradation; performance sustained stably across 30 minutes."
        : "Observable performance shift detected between initial and final intervals.",
    };
  }

  // Capture screenshot after 30 minutes
  const screenshotPath = join(outputDir, "tier5_sustained_30min.png");
  await page.screenshot({ path: screenshotPath, type: "png" });
  console.log(`[Phase 2.3.4 Long-Run] Saved 30-minute sustained screenshot to ${screenshotPath}`);

} catch (err) {
  console.error("[Phase 2.3.4 Long-Run] Error during execution:", err);
  benchmarkData.js_errors.push(err.message);
} finally {
  await browser.close();
  server.close();

  // Write results JSON
  const jsonArtifact = join(outputDir, "long_run_benchmark.json");
  const jsonAudit = join(auditDir, "long_run_benchmark.json");
  const jsonStr = JSON.stringify(benchmarkData, null, 2);
  writeFileSync(jsonArtifact, jsonStr);
  writeFileSync(jsonAudit, jsonStr);
  console.log(`[Phase 2.3.4 Long-Run] Saved results to ${jsonArtifact} and ${jsonAudit}`);
}
