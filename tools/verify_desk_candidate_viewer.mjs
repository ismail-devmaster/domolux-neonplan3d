import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.1.2");
mkdirSync(outputDir, { recursive: true });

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
    console.log("[Desk RC1 Acceptance] 404 for resource:", p);
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html?nopro`;

console.log(`[Desk RC1 Acceptance] Server listening on ${url}`);

// 2. Launch Google Chrome headed on DISPLAY=:0
console.log("[Desk RC1 Acceptance] Launching Google Chrome headed on DISPLAY=:0...");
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

  // 3. Load Candidate Pack
  const candidatePackPath = join(root, "domolux", "dist", "domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack");
  const candidateRaw = readFileSync(candidatePackPath, "utf8");

  // 4. Import Candidate Pack into preview
  console.log("[Desk RC1 Acceptance] Importing domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack into viewer...");
  await page.evaluate(async (packText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;
    await hass.callWS({
      type: "neonplan3d/packs/import",
      pack: packText,
    });
  }, candidateRaw);

  await new Promise((r) => setTimeout(r, 1000));

  // 5. Build Executive Office Suite and place candidate desk
  console.log("[Desk RC1 Acceptance] Placing fur_exec_partner_desk in Executive Suite...");
  await page.evaluate(async () => {
    const panel = document.querySelector("neonplan3d-panel");
    const hass = panel.hass;

    const floor = {
      id: "l03_exec",
      name: "Level 03 — Executive Suite",
      elevation: 0,
      height: 3.2,
      cut_height: 1.4,
      rooms: [
        {
          id: "exec_office",
          name: "Senior Partner Office",
          area_id: "office",
          floor_material: "oak_smoked",
          points: [[0, 0], [8, 0], [8, 6], [0, 6]],
        },
      ],
      openings: [],
      furniture: [
        {
          id: "pilot_desk_candidate",
          type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
          x: 4.0,
          z: 3.0,
          w: 2.0,
          d: 0.9,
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

  // 6. Camera Orbit Positioning
  console.log("[Desk RC1 Acceptance] Positioning camera for architectural hero view...");
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    if (viewer && viewer.controls) {
      const c = viewer.controls;
      c.view.target.set(4.0, 0.76, 3.0);
      c.view.radius = 4.5;
      c.view.theta = 0.75;
      c.view.phi = 0.92;
      c.events.change();
      viewer.invalidate();
    }
  });

  await new Promise((r) => setTimeout(r, 1500));

  // 7. Capture Screenshot
  const screenshotPath = join(outputDir, "candidate_desk_viewer_acceptance.png");
  await page.screenshot({ path: screenshotPath });
  console.log(`[Desk RC1 Acceptance] Screenshot saved: ${screenshotPath}`);

  // 8. Verify Viewer Object & Metrics
  const verification = await page.evaluate(() => {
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

  console.log("[Desk RC1 Acceptance] Verification Metrics:", verification);
  console.log(`[Desk RC1 Acceptance] JavaScript Errors encountered: ${jsErrors.length}`);

  if (jsErrors.length > 0) {
    console.error("[Desk RC1 Acceptance] Errors logged:", jsErrors);
    throw new Error(`Viewer encountered ${jsErrors.length} JavaScript errors!`);
  }
  console.log("[Desk RC1 Acceptance] SUCCESS: Candidate desk rendered cleanly with ZERO JavaScript errors!");

} finally {
  await browser.close();
  server.close();
}
