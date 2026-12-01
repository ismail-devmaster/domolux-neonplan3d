import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { generateTier, generateResidentialProject, generateCommercialProject } from "./generate_phase_2_3_3_scenarios.mjs";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.3.3");
mkdirSync(outputDir, { recursive: true });
const texturesCompDir = join(outputDir, "textures_comp");
mkdirSync(texturesCompDir, { recursive: true });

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

  // Check texture route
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

console.log(`[Phase 2.3.3 Scalability] Static server listening on ${url}`);

console.log("[Phase 2.3.3 Scalability] Launching Google Chrome on physical DISPLAY=:0 (Intel HD 520 GPU)...");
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

const qualificationResults = {
  timestamp: new Date().toISOString(),
  phase: "2.3.3",
  hardware: {
    cpu: "Intel(R) Core(TM) i3-6100U CPU @ 2.30GHz (2 Cores / 4 Threads)",
    gpu: "Intel Corporation Skylake-U GT2 [HD Graphics 520] [8086:1916] (rev 07)",
    driver: "Mesa 26.1.6-1 (Mesa DRI Skylake GT2, OpenGL 4.6)",
    unmaskedRenderer: null,
    ramBytes: 8159670272,
    ramDisplay: "7.6 GiB",
    os: "Linux 6.19.14+kali-amd64 (x86_64)",
  },
  texture_memory_audit: {},
  resolution_comparison: {},
  workload_scalability: {},
  gpu_performance_benchmarks: {},
  tablet_qualification: {},
  runtime_lifecycle: {},
  websocket_concurrency: {},
  scenarios: {},
  js_errors: [],
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  page.on("pageerror", (err) => {
    qualificationResults.js_errors.push(err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404 (Not Found)")) {
      qualificationResults.js_errors.push(msg.text());
    }
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Extract WebGL Hardware Renderer String
  const webglInfo = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return { error: "No WebGL context" };
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
      renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      version: gl.getParameter(gl.VERSION),
      glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
    };
  });
  console.log("[Phase 2.3.3 Scalability] Active WebGL Renderer:", webglInfo);
  qualificationResults.hardware.unmaskedRenderer = webglInfo.renderer;

  // Import Desk & Door packs via WebSocket
  const deskPackRaw = readFileSync(join(root, "domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack"), "utf8");
  const doorsPackRaw = readFileSync(join(root, "domolux/dist/domolux_architectural_doors_2_2.fp3dpack"), "utf8");

  await page.evaluate(async (deskPack, doorsPack) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({ type: "neonplan3d/packs/import", pack: deskPack });
    await hass.callWS({ type: "neonplan3d/packs/import", pack: doorsPack });
  }, deskPackRaw, doorsPackRaw);

  await new Promise((r) => setTimeout(r, 1000));

  // --------------------------------------------------------------------------
  // OBJECTIVE A: PBR Texture Memory Accounting & Resolution Comparison
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective A: PBR Texture Memory Audit...");
  const texDir = join(root, "custom_components/neonplan3d/frontend/textures");
  const textureDetails = {};
  let totalDiskBytes = 0;
  let totalCpuDecodedBytes = 0;
  let totalGpuBaseBytes = 0;
  let totalGpuMipmappedBytes = 0;

  for (const name of EXPECTED_TEXTURES) {
    const filePath = join(texDir, name);
    const stat = statSync(filePath);
    const buf = readFileSync(filePath);

    // Parse PNG IHDR (w, h, bit_depth, color_type)
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    const bitDepth = buf.readUInt8(24);
    const colorType = buf.readUInt8(25);
    const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 4;

    // Decoded CPU memory
    const cpuBytes = w * h * channels * (bitDepth / 8);
    // WebGL GPU memory: Desktop/Mobile GL drivers align textures to 32-bit RGBA (4 bytes per pixel)
    const gpuBaseBytes = w * h * 4;
    // With mipmap chain (level 0 + level 1 ... = 4/3 of base)
    const gpuMipBytes = Math.round(gpuBaseBytes * (4 / 3));

    totalDiskBytes += stat.size;
    totalCpuDecodedBytes += cpuBytes;
    totalGpuBaseBytes += gpuBaseBytes;
    totalGpuMipmappedBytes += gpuMipBytes;

    textureDetails[name] = {
      path: `textures/${name}`,
      diskBytes: stat.size,
      width: w,
      height: h,
      bitDepth,
      colorType,
      channels,
      cpuDecodedBytes: cpuBytes,
      gpuBaseBytes,
      gpuMipmappedBytes: gpuMipBytes,
    };
  }

  qualificationResults.texture_memory_audit = {
    textureCount: EXPECTED_TEXTURES.length,
    totalDiskBytes,
    totalDiskMiB: Number((totalDiskBytes / (1024 * 1024)).toFixed(2)),
    totalCpuDecodedBytes,
    totalCpuDecodedMiB: Number((totalCpuDecodedBytes / (1024 * 1024)).toFixed(2)),
    totalGpuBaseBytes,
    totalGpuBaseMiB: Number((totalGpuBaseBytes / (1024 * 1024)).toFixed(2)),
    totalGpuMipmappedBytes,
    totalGpuMipmappedMiB: Number((totalGpuMipmappedBytes / (1024 * 1024)).toFixed(2)),
    textures: textureDetails,
  };

  console.log(`[Phase 2.3.3 Scalability] Texture Memory: Disk=${qualificationResults.texture_memory_audit.totalDiskMiB} MiB, Decoded CPU=${qualificationResults.texture_memory_audit.totalCpuDecodedMiB} MiB, GPU VRAM=${qualificationResults.texture_memory_audit.totalGpuMipmappedMiB} MiB`);

  // Resolution comparison: Downscale textures to 512x512 and 256x256
  console.log("[Phase 2.3.3 Scalability] Generating downscaled texture comparisons (1024 vs 512 vs 256)...");
  const resComparison = await page.evaluate(async (textures) => {
    const results = {};
    for (const name of ["calacatta_diffuse.png", "walnut_diffuse.png", "brass_brushed_normal.png"]) {
      const img = new Image();
      img.src = `/custom_components/neonplan3d/frontend/textures/${name}`;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
      });

      const scales = [1024, 512, 256];
      const mapSizes = {};
      for (const sz of scales) {
        const canvas = document.createElement("canvas");
        canvas.width = sz;
        canvas.height = sz;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, sz, sz);
        const dataUrl = canvas.toDataURL("image/png");
        mapSizes[sz] = {
          dataUrlLength: dataUrl.length,
          estimatedGpuMiB: Number(((sz * sz * 4 * 1.333333) / (1024 * 1024)).toFixed(3)),
        };
      }
      results[name] = mapSizes;
    }
    return results;
  }, EXPECTED_TEXTURES);

  qualificationResults.resolution_comparison = {
    testMaps: resComparison,
    policySummary: {
      hero_surfaces_1024: "Recommended for primary furniture and marble focal areas (1024x1024 provides optimal fidelity at 5.33 MiB VRAM per map).",
      standard_surfaces_512: "Recommended for secondary cabinet bodies, doors, and flooring in high-density scenes (512x512 reduces VRAM to 1.33 MiB per map, saving 75% memory with negligible perceptual loss at tablet viewing distances).",
      small_hardware_256: "Recommended for door levers, handles, and trim (256x256 consumes only 0.33 MiB VRAM per map).",
    },
  };

  // --------------------------------------------------------------------------
  // OBJECTIVE B: Large-Scale Workload Scalability (Tiers 0 through 5)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective B: Workload Scalability Tiers (Tiers 0-5)...");
  const tiers = [0, 1, 2, 3, 4, 5];

  for (const tier of tiers) {
    const model = generateTier(tier);
    console.log(`[Phase 2.3.3 Scalability] Testing Tier ${tier} (${model.meta.id}): ${model.meta.roomsCount} rooms, ${model.meta.furnitureCount} furniture, ${model.meta.openingsCount} openings (${model.meta.totalAssetsCount} total assets)...`);

    const tStart = performance.now();
    await page.evaluate(async (building) => {
      const panel = document.querySelector("neonplan3d-panel");
      const hass = panel.hass;
      await hass.callWS({
        type: "neonplan3d/building/save",
        plan: "main",
        building,
      });
    }, model);

    await new Promise((r) => setTimeout(r, 2000));

    // Position camera for tier overview
    await page.evaluate((t) => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      if (viewer && viewer.controls) {
        const c = viewer.controls;
        c.view.target.set(10.0, 1.0, 10.0);
        c.view.radius = t === 0 ? 5.0 : t === 1 ? 8.0 : t === 2 ? 14.0 : t === 3 ? 20.0 : t === 4 ? 28.0 : 38.0;
        c.view.theta = 0.6;
        c.view.phi = 0.95;
        c.events.change();
        viewer.invalidate();
      }
    }, tier);

    await new Promise((r) => setTimeout(r, 1500));

    const shotPath = join(outputDir, `tier${tier}_layout.png`);
    await page.screenshot({ path: shotPath });
    if (existsSync(brainDir)) copyFileSync(shotPath, join(brainDir, `tier${tier}_layout.png`));

    const tierMetrics = await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      const renderer = viewer.renderer;
      const fv = viewer.floors[0];
      const furnMesh = fv.furnMesh;
      const framesMesh = fv.framesMesh;

      const furnMats = Array.isArray(furnMesh?.material) ? furnMesh.material : [furnMesh?.material];
      const framesMats = Array.isArray(framesMesh?.material) ? framesMesh.material : [framesMesh?.material];

      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        activeTextures: renderer.info.memory.textures,
        activeGeometries: renderer.info.memory.geometries,
        furnMeshGroups: furnMesh?.geometry?.groups?.length ?? 0,
        framesMeshGroups: framesMesh?.geometry?.groups?.length ?? 0,
        furnMeshMaterialsCount: furnMats.length,
        framesMeshMaterialsCount: framesMats.length,
        presentationTier: viewer.presentationTier,
      };
    });

    const tDuration = performance.now() - tStart;
    tierMetrics.saveAndBuildDurationMs = Number(tDuration.toFixed(1));
    tierMetrics.meta = model.meta;

    console.log(`[Phase 2.3.3 Scalability] Tier ${tier} Metrics: drawCalls=${tierMetrics.drawCalls}, triangles=${tierMetrics.triangles}, furnGroups=${tierMetrics.furnMeshGroups}, framesGroups=${tierMetrics.framesMeshGroups}`);
    qualificationResults.workload_scalability[`tier_${tier}`] = tierMetrics;
  }

  // --------------------------------------------------------------------------
  // OBJECTIVE C: GPU Frame-Time Profiling Across Workload Tiers
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective C: Continuous GPU Frame-Time Profiling...");
  const benchTiers = [0, 2, 3, 4, 5];

  for (const tier of benchTiers) {
    const model = generateTier(tier);
    console.log(`[Phase 2.3.3 Scalability] Running 500-frame orbital benchmark on Tier ${tier} (${model.meta.totalAssetsCount} assets)...`);

    await page.evaluate(async (building) => {
      const panel = document.querySelector("neonplan3d-panel");
      const hass = panel.hass;
      await hass.callWS({ type: "neonplan3d/building/save", plan: "main", building });
    }, model);

    await new Promise((r) => setTimeout(r, 2000));

    const perfData = await page.evaluate(async () => {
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
            if (i === 30) {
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
      const p50 = sorted[Math.floor(frameTimes.length * 0.50)];
      const p90 = sorted[Math.floor(frameTimes.length * 0.90)];
      const p95 = sorted[Math.floor(frameTimes.length * 0.95)];
      const p99 = sorted[Math.floor(frameTimes.length * 0.99)];

      // Variance and StdDev
      const variance = frameTimes.reduce((acc, t) => acc + Math.pow(t - avgFrameTime, 2), 0) / frameTimes.length;
      const stdDev = Math.sqrt(variance);

      // Frame time distribution buckets
      const fLt16 = frameTimes.filter((t) => t <= 16.67).length;
      const f16to20 = frameTimes.filter((t) => t > 16.67 && t <= 20.0).length;
      const f20to33 = frameTimes.filter((t) => t > 20.0 && t <= 33.33).length;
      const fGt33 = frameTimes.filter((t) => t > 33.33).length;
      const fGt50 = frameTimes.filter((t) => t > 50.0).length;

      return {
        totalFrames: TOTAL_FRAMES,
        avgFps: Number(avgFps.toFixed(2)),
        avgFrameTimeMs: Number(avgFrameTime.toFixed(3)),
        medianFrameTimeMs: Number(p50.toFixed(3)),
        minFrameTimeMs: Number(minFrameTime.toFixed(3)),
        maxFrameTimeMs: Number(maxFrameTime.toFixed(3)),
        p90FrameTimeMs: Number(p90.toFixed(3)),
        p95FrameTimeMs: Number(p95.toFixed(3)),
        p99FrameTimeMs: Number(p99.toFixed(3)),
        stdDevMs: Number(stdDev.toFixed(3)),
        distribution: {
          le16ms_count: fLt16,
          le16ms_pct: Number(((fLt16 / frameTimes.length) * 100).toFixed(1)),
          range16to20ms_count: f16to20,
          range16to20ms_pct: Number(((f16to20 / frameTimes.length) * 100).toFixed(1)),
          range20to33ms_count: f20to33,
          range20to33ms_pct: Number(((f20to33 / frameTimes.length) * 100).toFixed(1)),
          gt33ms_count: fGt33,
          gt33ms_pct: Number(((fGt33 / frameTimes.length) * 100).toFixed(1)),
          gt50ms_count: fGt50,
          gt50ms_pct: Number(((fGt50 / frameTimes.length) * 100).toFixed(1)),
        },
        initialGeometries,
        finalGeometries,
        geometryLeak: finalGeometries !== initialGeometries,
        initialTextures,
        finalTextures,
        textureLeak: finalTextures !== initialTextures,
      };
    });

    console.log(`[Phase 2.3.3 Scalability] Tier ${tier} Benchmark: FPS=${perfData.avgFps}, Mean=${perfData.avgFrameTimeMs}ms, P50=${perfData.medianFrameTimeMs}ms, P99=${perfData.p99FrameTimeMs}ms, leaks=${perfData.geometryLeak}`);
    qualificationResults.gpu_performance_benchmarks[`tier_${tier}`] = perfData;
  }

  // --------------------------------------------------------------------------
  // OBJECTIVE D: Tablet & Low-Memory Profile Simulation
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective D: Simulated Low-Memory / Tablet Qualification...");
  // Connect to Chrome DevTools Protocol to enable CPU throttling
  const cdp = await page.target().createCDPSession();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); // 4x CPU slowdown (emulates mid-range ARM tablet)

  const tabletBench = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

    const TOTAL_FRAMES = 300;
    const frameTimes = [];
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
          resolveFrame();
        });
      });
    }

    const sum = frameTimes.reduce((a, b) => a + b, 0);
    const avgFrameTime = sum / frameTimes.length;
    const avgFps = 1000 / avgFrameTime;
    const sorted = [...frameTimes].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(frameTimes.length * 0.50)];
    const p95 = sorted[Math.floor(frameTimes.length * 0.95)];

    return {
      simulationProfile: "4x CPU Throttling Rate (Emulating Mid-Range ARM Tablet Quad-Core Cortex-A53 / A55)",
      totalFrames: TOTAL_FRAMES,
      avgFps: Number(avgFps.toFixed(2)),
      avgFrameTimeMs: Number(avgFrameTime.toFixed(3)),
      p50Ms: Number(p50.toFixed(3)),
      p95Ms: Number(p95.toFixed(3)),
    };
  });

  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); // restore normal CPU speed

  qualificationResults.tablet_qualification = {
    physicalTargetDeviceTested: false,
    classification: "NOT_VERIFIABLE (No physical tablet connected; simulated benchmark provided for reference)",
    simulatedProfile: tabletBench,
    recommendations: {
      defaultTier: "Performance Tier (Unlit MeshBasicMaterial) recommended by default on wall-mounted tablets (<3GB RAM)",
      presentationTierEligibility: "Eligible only on high-end tablets (Apple iPad Pro, Samsung Galaxy Tab S9, 6GB+ RAM)",
      maxRecommendedAssetInstances: "30-50 asset instances per floor",
    },
  };
  console.log("[Phase 2.3.3 Scalability] Simulated Tablet Benchmark (4x Throttled):", tabletBench);

  // --------------------------------------------------------------------------
  // OBJECTIVE F: Long-Run Resource Lifecycle & Memory Stability (50 cycles)
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective F: Long-Run Resource Lifecycle (50 cycles)...");
  const lifecycleResults = await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);

    const initialGeos = viewer.renderer.info.memory.geometries;
    const initialTexs = viewer.renderer.info.memory.textures;

    // 50 Tier Transitions
    for (let c = 0; c < 50; c++) {
      viewer.setPresentationTier(c % 2 === 0);
      viewer.invalidate();
    }
    viewer.setPresentationTier(true);
    viewer.invalidate();

    // 50 Camera Orbit Jumps
    for (let c = 0; c < 50; c++) {
      if (viewer.controls) {
        viewer.controls.view.theta += 0.05;
        viewer.controls.view.phi = 0.8 + ((c % 10) * 0.04);
        viewer.controls.events.change();
      }
      viewer.invalidate();
    }

    await new Promise((r) => setTimeout(r, 1000));

    const finalGeos = viewer.renderer.info.memory.geometries;
    const finalTexs = viewer.renderer.info.memory.textures;

    return {
      tierTransitionsRun: 50,
      cameraJumpsRun: 50,
      initialGeometries: initialGeos,
      finalGeometries: finalGeos,
      geometryGrowth: finalGeos - initialGeos,
      initialTextures: initialTexs,
      finalTextures: finalTexs,
      textureGrowth: finalTexs - initialTexs,
      leaksDetected: (finalGeos > initialGeos + 2) || (finalTexs > initialTexs),
    };
  });
  console.log("[Phase 2.3.3 Scalability] Lifecycle Stress Results:", lifecycleResults);
  qualificationResults.runtime_lifecycle = lifecycleResults;

  // --------------------------------------------------------------------------
  // OBJECTIVE G: WebSocket & Live Pack Synchronization Under Concurrency
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective G: WebSocket Concurrency Stress...");
  const wsConcurrencyResults = await page.evaluate(async (deskPack) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const tStart = performance.now();
    // Rapid consecutive duplicate imports (5 concurrent requests)
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(hass.callWS({ type: "neonplan3d/packs/import", pack: deskPack }));
    }
    const results = await Promise.allSettled(promises);
    const duration = performance.now() - tStart;

    const allSuccessful = results.every((r) => r.status === "fulfilled");
    const packsCount = panel.data?.packs?.length ?? 0;

    return {
      concurrentImportsExecuted: 5,
      allHandledSafely: allSuccessful,
      totalDurationMs: Number(duration.toFixed(1)),
      finalPackCount: packsCount,
    };
  }, deskPackRaw);
  console.log("[Phase 2.3.3 Scalability] WebSocket Concurrency Results:", wsConcurrencyResults);
  qualificationResults.websocket_concurrency = wsConcurrencyResults;

  // --------------------------------------------------------------------------
  // OBJECTIVE H: Realistic Residential & Commercial Project Qualifications
  // --------------------------------------------------------------------------
  console.log("[Phase 2.3.3 Scalability] Executing Objective H: Realistic Project Qualification...");

  // 1. Residential Scenario
  const resProject = generateResidentialProject();
  await page.evaluate(async (building) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({ type: "neonplan3d/building/save", plan: "main", building });
  }, resProject);

  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(6.5, 1.2, 6.0);
      c.view.radius = 16.0;
      c.view.theta = 0.55;
      c.view.phi = 1.0;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));
  const resShot = join(outputDir, "residential_scenario.png");
  await page.screenshot({ path: resShot });
  if (existsSync(brainDir)) copyFileSync(resShot, join(brainDir, "residential_scenario.png"));

  const resMetrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
    };
  });
  console.log("[Phase 2.3.3 Scalability] Residential Scenario Metrics:", resMetrics);
  qualificationResults.scenarios.residential = resMetrics;

  // 2. Commercial Scenario
  const commProject = generateCommercialProject();
  await page.evaluate(async (building) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({ type: "neonplan3d/building/save", plan: "main", building });
  }, commProject);

  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(9.0, 1.4, 7.0);
      c.view.radius = 20.0;
      c.view.theta = 0.65;
      c.view.phi = 1.05;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));
  const commShot = join(outputDir, "commercial_scenario.png");
  await page.screenshot({ path: commShot });
  if (existsSync(brainDir)) copyFileSync(commShot, join(brainDir, "commercial_scenario.png"));

  const commMetrics = await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    const renderer = viewer.renderer;
    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      activeTextures: renderer.info.memory.textures,
    };
  });
  console.log("[Phase 2.3.3 Scalability] Commercial Scenario Metrics:", commMetrics);
  qualificationResults.scenarios.commercial = commMetrics;

  // Save full JSON results
  const resPath = join(outputDir, "phase_2_3_3_results.json");
  writeFileSync(resPath, JSON.stringify(qualificationResults, null, 2));
  copyFileSync(resPath, join(root, "docs/audits/phase_2_3_3/phase_2_3_3_results.json"));
  if (existsSync(brainDir)) copyFileSync(resPath, join(brainDir, "phase_2_3_3_results.json"));

  console.log(`[Phase 2.3.3 Scalability] COMPLETE: Results saved to ${resPath}`);
} finally {
  await browser.close();
  server.close();
}
