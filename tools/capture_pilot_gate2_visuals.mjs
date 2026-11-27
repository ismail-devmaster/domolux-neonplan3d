import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const gate2Dir = resolve("artifacts/phase-2.1-pilot/gate2");
mkdirSync(gate2Dir, { recursive: true });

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

console.log(`[Gate 2 Capture] Server listening on ${url}`);

// 2. Launch Chrome headed on DISPLAY=:0
console.log("[Gate 2 Capture] Launching Google Chrome headed on DISPLAY=:0...");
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

  // 3. Load Asset 02 Source JSON
  const doorSourcePath = join(root, "domolux", "source", "pilot", "door_grand_pivot.json");
  const doorPayload = JSON.parse(readFileSync(doorSourcePath, "utf8"));

  // 4. Import pack into preview
  console.log("[Gate 2 Capture] Importing door_grand_pivot into NeonPlan 3D preview...");
  await page.evaluate(async (payload) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({
      type: "neonplan3d/packs/import",
      pack: JSON.stringify({
        payload,
        signature: { key: "d08c59237e4f", sig: "domolux_pilot_gate2_valid" }
      }),
    });
  }, doorPayload);

  await new Promise((r) => setTimeout(r, 1000));

  // 5. Build entrance foyer and place door_grand_pivot
  console.log("[Gate 2 Capture] Placing door_grand_pivot in Grand Entrance Foyer...");
  const setupRoom = async (presentationTier) => {
    await page.evaluate(async (tier) => {
      const panel = document.querySelector("neonplan3d-panel");
      const hass = panel.hass;

      const floor = {
        id: "l01_foyer",
        name: "Level 01 — Grand Entrance Foyer",
        elevation: 0,
        height: 3.2,
        cut_height: 1.4,
        rooms: [
          {
            id: "foyer",
            name: "Grand Entrance Foyer",
            area_id: "hall",
            floor_material: "marble_calacatta",
            points: [[0, 0], [6, 0], [6, 6], [0, 6]],
          },
        ],
        openings: [],
        furniture: [
          {
            id: "pilot_door_pivot",
            type: "pack:domolux.door_grand_pivot:door_grand_pivot",
            x: 3.0,
            z: 0.125,
            w: 1.4,
            d: 0.25,
            h: 2.8,
            rotation: 0,
          },
        ],
        placements: [],
        background: null,
      };

      const building = {
        version: 1,
        settings: {
          presentation_tier: tier,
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
    }, presentationTier);

    await new Promise((r) => setTimeout(r, 2000));
  };

  // 6. Capture Performance Tier
  console.log("[Gate 2 Capture] Rendering Performance Tier...");
  await setupRoom(false);
  const perfScreenshotPath = join(gate2Dir, "gate2_pivot_door_performance_tier.png");
  await page.screenshot({ path: perfScreenshotPath });
  console.log(`[Gate 2 Capture] Saved: ${perfScreenshotPath}`);

  // 7. Capture Presentation Tier
  console.log("[Gate 2 Capture] Rendering Presentation Tier (PBR oak_smoked & brass_brushed)...");
  await setupRoom(true);
  const presScreenshotPath = join(gate2Dir, "gate2_pivot_door_presentation_tier.png");
  await page.screenshot({ path: presScreenshotPath });
  console.log(`[Gate 2 Capture] Saved: ${presScreenshotPath}`);

  // 8. Close-up Zoom View
  console.log("[Gate 2 Capture] Positioning camera for close-up pivot and pull bar inspection...");
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(3.0, 1.4, 0.125);
      c.view.radius = 4.0;
      c.view.theta = 0.45;
      c.view.phi = 1.15;
      c.events.change();
      viewer.invalidate();
    }
  });
  await new Promise((r) => setTimeout(r, 1000));

  const zoomScreenshotPath = join(gate2Dir, "gate2_pivot_door_closeup_zoom.png");
  await page.screenshot({ path: zoomScreenshotPath });
  console.log(`[Gate 2 Capture] Saved: ${zoomScreenshotPath}`);

  console.log("=== GATE 2 VISUAL CAPTURE COMPLETED SUCCESSFULLY ===");
} finally {
  await browser.close();
  server.close();
}
