import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, copyFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.2");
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

console.log(`[Phase 2.2 Acceptance] Server listening on ${url}`);

// 2. Launch Google Chrome headed on DISPLAY=:0
console.log("[Phase 2.2 Acceptance] Launching Google Chrome headed on DISPLAY=:0...");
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

  // 3. Load Phase 2.2 Doors Pack
  const doorsPackPath = join(root, "domolux", "dist", "domolux_architectural_doors_2_2.fp3dpack");
  const doorsPackRaw = readFileSync(doorsPackPath, "utf8");

  console.log("[Phase 2.2 Acceptance] Importing domolux_architectural_doors_2_2.fp3dpack into viewer...");
  await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({
      type: "neonplan3d/packs/import",
      pack: packText,
    });
  }, doorsPackRaw);

  await new Promise((r) => setTimeout(r, 1000));

  // ----------------------------------------------------
  // SCENE 1: Flush Concealed Door in Partition Wall
  // ----------------------------------------------------
  console.log("[Phase 2.2 Acceptance] Constructing Scene 1: Flush Concealed Door in Partition Wall...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_concealed",
      name: "Level 01 — Executive Gallery",
      elevation: 0,
      height: 2.8,
      cut_height: 1.4,
      rooms: [
        {
          id: "gallery_corridor",
          name: "Architectural Gallery",
          area_id: "hall",
          floor_material: "oak_smoked",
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

  // Camera Orbit for Scene 1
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

  const screenshotConcealed = join(outputDir, "candidate_concealed_door_viewer.png");
  await page.screenshot({ path: screenshotConcealed });
  console.log(`[Phase 2.2 Acceptance] Screenshot 1 saved: ${screenshotConcealed}`);
  if (existsSync(brainDir)) {
    copyFileSync(screenshotConcealed, join(brainDir, "candidate_concealed_door_viewer.png"));
  }

  const metricsConcealed = await page.evaluate(() => {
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
  console.log("[Phase 2.2 Acceptance] Scene 1 Metrics (Concealed Door):", metricsConcealed);

  // ----------------------------------------------------
  // SCENE 2: Grand Pivot Door in Monumental Foyer
  // ----------------------------------------------------
  console.log("[Phase 2.2 Acceptance] Constructing Scene 2: Grand Pivot Door in Monumental Foyer...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "fl_pivot",
      name: "Level 01 — Grand Entrance Foyer",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "grand_foyer",
          name: "Grand Foyer",
          area_id: "hall",
          floor_material: "stone",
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

  // Camera Orbit for Scene 2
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

  const screenshotPivot = join(outputDir, "candidate_pivot_door_viewer.png");
  await page.screenshot({ path: screenshotPivot });
  console.log(`[Phase 2.2 Acceptance] Screenshot 2 saved: ${screenshotPivot}`);
  if (existsSync(brainDir)) {
    copyFileSync(screenshotPivot, join(brainDir, "candidate_pivot_door_viewer.png"));
  }

  const metricsPivot = await page.evaluate(() => {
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
  console.log("[Phase 2.2 Acceptance] Scene 2 Metrics (Pivot Door):", metricsPivot);

  console.log(`[Phase 2.2 Acceptance] JavaScript Errors encountered: ${jsErrors.length}`);
  if (jsErrors.length > 0) {
    console.error("[Phase 2.2 Acceptance] Errors logged:", jsErrors);
    throw new Error(`Viewer encountered ${jsErrors.length} JavaScript errors!`);
  }

  console.log("[Phase 2.2 Acceptance] SUCCESS: Both architectural doors rendered cleanly with ZERO JavaScript errors!");

} finally {
  await browser.close();
  server.close();
}
