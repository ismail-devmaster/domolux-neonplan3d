import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outDir = resolve("artifacts/domolux_headquarters/viewer_captures");
mkdirSync(outDir, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".fp3dpack": "application/json",
};

const textureRequests = new Map();
const server = createServer((req, res) => {
  const parsed = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsed.pathname);

  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const candidates = [
      join(root, "custom_components/neonplan3d/frontend/textures", texName),
      join(root, "frontend/src/textures", texName),
    ];
    for (const texPath of candidates) {
      if (existsSync(texPath)) {
        const data = readFileSync(texPath);
        textureRequests.set(texName, { status: 200, bytes: data.length, url: req.url });
        res.writeHead(200, { "content-type": "image/png", "cache-control": "public, max-age=31536000" });
        res.end(data);
        return;
      }
    }
  }

  let p = pathname;
  if (p.startsWith("/neonplan3d_static/")) {
    p = p.replace("/neonplan3d_static/", "custom_components/neonplan3d/frontend/");
  } else {
    p = normalize(p).replace(/^([/\\])+/, "");
  }
  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end("Not found");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html?nopro&lang=en&style=cozy`;

const packPath = join(root, "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack");
const packBuf = readFileSync(packPath);
const packRaw = packBuf.toString("utf8");
const packSha = createHash("sha256").update(packBuf).digest("hex");

const buildingPath = resolve("artifacts/domolux_headquarters/domolux_hq_master_building.json");
const building = JSON.parse(readFileSync(buildingPath, "utf8"));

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

const telemetry = {
  timestamp: new Date().toISOString(),
  source_building: buildingPath,
  package_sha256: packSha,
  console_errors: [],
  page_errors: [],
  textures_loaded: {},
  views: [],
};

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("neonplan3d.news.fun_gifts_winter_2026", "never");
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") telemetry.console_errors.push(msg.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400) telemetry.page_errors.push(`HTTP ${res.status()} ${res.url()}`);
  });

  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector("neonplan3d-panel", { timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1500));

  // Import frozen 20-asset package (supported dev preview path) + load HQ building + light states
  const loadInfo = await page.evaluate(async (pText, bObj) => {
    const panel = document.querySelector("neonplan3d-panel");
    const importRes = await panel.hass.callWS({ type: "neonplan3d/packs/import", pack: pText });
    const lightIds = [
      "light.l1_clinic", "light.l1_lobby", "light.l1_waiting",
      "light.l2_studio", "light.l3_boardroom", "light.l3_exec",
      "light.l3_hospitality", "light.l3_lab", "light.l3_reception",
      "light.l3_showroom", "light.l4_law", "light.l5_roof",
    ];
    const now = new Date().toISOString();
    const newStates = { ...(panel.hass.states || {}) };
    for (const id of lightIds) {
      newStates[id] = {
        entity_id: id,
        state: "on",
        attributes: {
          friendly_name: id,
          brightness: 240,
          color_temp_kelvin: 3200,
          rgb_color: [255, 232, 198],
          supported_color_modes: ["color_temp", "rgb"],
        },
        last_changed: now,
        last_updated: now,
      };
    }
    panel.hass = { ...panel.hass, states: newStates };
    await panel.hass.callWS({
      type: "neonplan3d/building/save",
      plan: "main",
      building: bObj,
    });
    await new Promise((r) => setTimeout(r, 1800));
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((v) => v && v.floors && v.floorMap);
    return {
      importedId: importRes.id,
      importedItems: importRes.items,
      viewerFloorCount: viewer?.floors?.length ?? 0,
      presentationTier: viewer?.presentationTier ?? null,
    };
  }, packRaw, building);

  console.log("[Viewer Load]", loadInfo);

  async function applyViewAndCapture(spec) {
    const metrics = await page.evaluate(async (s) => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((v) => v && v.floors && v.floorMap);
      viewer.setHideRoof(!!s.hideRoof);
      viewer.setExplode(!!s.explode);
      viewer.setFloorStack(s.floorStack || "dim");
      viewer.setWallMode(s.wallMode || "cut");
      viewer.setFloor(s.floorId ?? null, false);
      await new Promise((r) => setTimeout(r, 350));
      viewer.controls.view.target.set(s.tx, s.ty, s.tz);
      viewer.controls.view.radius = s.radius;
      viewer.controls.view.theta = s.theta;
      viewer.controls.view.phi = s.phi;
      viewer.controls.events.change();
      viewer.invalidate();
      await new Promise((r) => setTimeout(r, 850));

      const stats = {
        drawCalls: viewer.renderer.info.render.calls,
        renderedTris: viewer.renderer.info.render.triangles,
        floors: viewer.floors.map((fv) => ({
          id: fv.floor.id,
          furnTris: (fv.furnMesh?.geometry?.attributes?.position?.count || 0) / 3,
          lampTris: (fv.lampMesh?.geometry?.attributes?.position?.count || 0) / 3,
          roomCount: fv.floor.rooms.length,
        })),
      };
      return stats;
    }, spec);

    const filePath = resolve(outDir, spec.file);
    await page.screenshot({ path: filePath });
    telemetry.views.push({ ...spec, path: filePath, metrics });
    console.log(`[Captured] ${spec.file} | drawCalls=${metrics.drawCalls}, tris=${metrics.renderedTris}`);
  }

  // Required overview, cutaway, roof, floor-by-floor & Level 03 zone captures
  const views = [
    // 1. Exterior 3/4 + Isometric + Cutaway + Roof
    {
      name: "Exterior 3/4 Perspective",
      file: "01_exterior_3_4_perspective.png",
      floorId: null, floorStack: "stacked", wallMode: "auto", explode: false, hideRoof: false,
      tx: -7.2, ty: 7.4, tz: 1.5, radius: 66, theta: 0.72, phi: 1.08,
    },
    {
      name: "Full Isometric View",
      file: "02_full_isometric_view.png",
      floorId: null, floorStack: "stacked", wallMode: "auto", explode: false, hideRoof: false,
      tx: -7.2, ty: 7.5, tz: 1.5, radius: 68, theta: 0.785, phi: 0.88,
    },
    {
      name: "Four-Floor Cutaway / Exploded House View",
      file: "03_four_floor_cutaway_exploded.png",
      floorId: null, floorStack: "stacked", wallMode: "auto", explode: true, hideRoof: false,
      tx: -7.2, ty: 10.5, tz: 1.5, radius: 70, theta: 0.65, phi: 1.02,
    },
    {
      name: "Roof-Inclusive Overview",
      file: "04_roof_inclusive_overview.png",
      floorId: null, floorStack: "stacked", wallMode: "auto", explode: false, hideRoof: false,
      tx: -7.2, ty: 14.8, tz: 1.5, radius: 60, theta: -0.58, phi: 0.72,
    },

    // 2. Floor-by-floor (isolated single-floor views, full footprint, unclipped furniture)
    {
      name: "Level 01 — Premium Medical Clinic",
      file: "05_level_01_medical_clinic.png",
      floorId: "floor_level_01_clinic", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -7.2, ty: 1.2, tz: 1.5, radius: 64, theta: 0.72, phi: 0.76,
    },
    {
      name: "Level 02 — Contemporary Design Startup",
      file: "06_level_02_design_startup.png",
      floorId: "floor_level_02_design", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -7.2, ty: 5.2, tz: 1.5, radius: 64, theta: 0.72, phi: 0.76,
    },
    {
      name: "Level 03 — DOMOLUX Flagship Headquarters",
      file: "07_level_03_domolux_headquarters.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -7.2, ty: 8.8, tz: 1.5, radius: 64, theta: 0.72, phi: 0.76,
    },
    {
      name: "Level 04 — Premium Law Firm",
      file: "08_level_04_law_firm.png",
      floorId: "floor_level_04_law", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -7.2, ty: 12.4, tz: 1.5, radius: 64, theta: 0.72, phi: 0.76,
    },
    {
      name: "Roof — Landscaped Terrace & Sky Pavilion",
      file: "09_level_05_rooftop_terrace.png",
      floorId: "floor_level_05_rooftop", floorStack: "single", wallMode: "auto", explode: false, hideRoof: false,
      tx: -7.2, ty: 15.6, tz: 1.5, radius: 62, theta: 0.65, phi: 0.74,
    },

    // 3. Level 03 DOMOLUX Headquarters Interior Zone Close-ups (unclipped solid PBR)
    {
      name: "Level 03 Zone A — Executive Reception & Stair Spine",
      file: "10_l3_zone_a_executive_reception.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -3.4, ty: 8.7, tz: -0.2, radius: 9.8, theta: 0.65, phi: 1.04,
    },
    {
      name: "Level 03 Zone B — Smart-Home Architecture Showroom",
      file: "11_l3_zone_b_smart_home_showroom.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -3.0, ty: 8.7, tz: -14.2, radius: 10.5, theta: 0.72, phi: 1.02,
    },
    {
      name: "Level 03 Zone C — Boardroom & Strategic Briefing",
      file: "12_l3_zone_c_boardroom.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -3.7, ty: 8.8, tz: -23.0, radius: 9.6, theta: 0.68, phi: 1.02,
    },
    {
      name: "Level 03 Zone D — Flagship Executive Office",
      file: "13_l3_zone_d_executive_office.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -3.2, ty: 8.7, tz: 13.0, radius: 10.0, theta: 0.65, phi: 1.02,
    },
    {
      name: "Level 03 Zone E — Client Hospitality & Restroom Suites",
      file: "14_l3_zone_e_collaboration_hospitality.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -9.8, ty: 8.7, tz: 4.5, radius: 10.2, theta: 2.35, phi: 1.00,
    },
    {
      name: "Level 03 Zone F — Culinary Tasting Bar & Tech Lab",
      file: "15_l3_zone_f_tech_lab_tasting_bar.png",
      floorId: "floor_level_03_domolux", floorStack: "single", wallMode: "auto", explode: false, hideRoof: true,
      tx: -9.5, ty: 8.7, tz: 20.5, radius: 12.2, theta: 0.75, phi: 1.00,
    },
  ];

  for (const v of views) {
    await applyViewAndCapture(v);
  }

  telemetry.textures_loaded = Object.fromEntries(textureRequests.entries());
  writeFileSync(resolve(outDir, "viewer_validation_telemetry.json"), JSON.stringify(telemetry, null, 2));
  console.log(`[Viewer Telemetry] Console errors=${telemetry.console_errors.length}, textures=${textureRequests.size}`);
} finally {
  await browser.close();
  server.close();
}
