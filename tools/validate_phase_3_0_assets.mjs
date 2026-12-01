import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outDir = resolve("artifacts/domolux_headquarters/asset_validation");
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
const packSha = createHash("sha256").update(packBuf).digest("hex");
const packRaw = packBuf.toString("utf8");
const packObj = JSON.parse(packRaw);

console.log(`[Phase 3.0 Asset Validation] Package bytes=${packBuf.length}, sha256=${packSha}`);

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

const results = {
  timestamp: new Date().toISOString(),
  package: {
    path: "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack",
    bytes: packBuf.length,
    sha256: packSha,
    id: packObj.payload.id,
    signature_status: packObj.signature.status,
    signature_sig: packObj.signature.sig,
    signature_key: packObj.signature.key,
    item_count: packObj.payload.items.length,
  },
  import_result: null,
  registered_ids: [],
  console_errors: [],
  textures_loaded: {},
  individual_assets: {},
  catalog_20_unclipped: null,
  catalog_20_cut140: null,
};

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(120000);
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });

  page.on("pageerror", (err) => results.console_errors.push(`PAGEERROR: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404 (Not Found)")) {
      results.console_errors.push(`CONSOLE: ${msg.text()}`);
    }
  });

  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("neonplan3d.news.fun_gifts_winter_2026", "never");
  });

  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  // Turn on demo lights cleanly in mock hass states for bright studio validation
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    if (panel?.hass?.states) {
      panel.hass.states["light.wohnzimmer_decke"] = {
        entity_id: "light.wohnzimmer_decke",
        state: "on",
        attributes: { brightness: 255, color_temp_kelvin: 3200, friendly_name: "Gallery Studio Light" },
      };
      panel.hass.states["light.val_warm"] = {
        entity_id: "light.val_warm",
        state: "on",
        attributes: { brightness: 255, rgb_color: [255, 226, 185], friendly_name: "Warm Validation Accent" },
      };
      panel.hass = { ...panel.hass };
    }
  });

  // Import frozen unsigned pack via supported dev preview loader
  results.import_result = await page.evaluate(async (pText) => {
    const panel = document.querySelector("neonplan3d-panel");
    const res = await panel.hass.callWS({ type: "neonplan3d/packs/import", pack: pText });
    const list = await panel.hass.callWS({ type: "neonplan3d/packs/list" });
    const found = list.packs.find((p) => p.id === res.id);
    return { res, registeredIds: found ? found.items.map((i) => i.id) : [] };
  }, packRaw);

  results.registered_ids = results.import_result.registeredIds;
  console.log(`[Phase 3.0 Asset Validation] Imported pack: ${results.import_result.res.id}, registered ${results.registered_ids.length} assets`);

  async function loadScene(floors, cutHeight = 3.2) {
    await page.evaluate(async (fls, ch) => {
      const panel = document.querySelector("neonplan3d-panel");
      await panel.hass.callWS({
        type: "neonplan3d/building/save",
        plan: "main",
        building: {
          version: 1,
          settings: {
            presentation_tier: true,
            wall_exterior: 0.24,
            wall_interior: 0.14,
            grid: 0.05,
            sun_patches: true,
            sun_shadow: true,
            window_glow: true,
            roof: { type: "none", pitch: 35, overhang: 0.4, sections: [] },
          },
          floors: fls,
        },
      });
    }, floors, cutHeight);
    await new Promise((r) => setTimeout(r, 900));
  }

  async function setCamera(tx, ty, tz, radius, theta, phi) {
    await page.evaluate((x, y, z, r, th, ph) => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((v) => v && v.floors && v.floorMap);
      viewer.controls.view.target.set(x, y, z);
      viewer.controls.view.radius = r;
      viewer.controls.view.theta = th;
      viewer.controls.view.phi = ph;
      viewer.controls.events.change();
      viewer.invalidate();
    }, tx, ty, tz, radius, theta, phi);
    await new Promise((r) => setTimeout(r, 450));
  }

  async function readFloorStats() {
    return await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((v) => v && v.floors && v.floorMap);
      const renderer = viewer.renderer;
      const fv = viewer.floors[0];
      const mats = Array.isArray(fv?.furnMesh?.material)
        ? fv.furnMesh.material.map((m) => m.name || m.type)
        : [fv?.furnMesh?.material?.name || fv?.furnMesh?.material?.type || "none"];
      return {
        drawCalls: renderer.info.render.calls,
        renderedTris: renderer.info.render.triangles,
        furnMeshStoredTris: (fv?.furnMesh?.geometry?.attributes?.position?.count || 0) / 3,
        lampMeshStoredTris: (fv?.lampMesh?.geometry?.attributes?.position?.count || 0) / 3,
        furnGroups: fv?.furnMesh?.geometry?.groups?.length || 0,
        furnMaterials: mats,
      };
    });
  }

  // Validate each of the 20 assets individually in a bright architectural gallery bay
  for (let i = 0; i < packObj.payload.items.length; i++) {
    const it = packObj.payload.items[i];
    const [w, d, h] = it.size;
    const isWallMount = it.mount === "wall";
    const isCeiling = it.mount === "ceiling";
    const zPos = isWallMount ? Math.max(0.18, d / 2 + 0.02) : 3.0;
    const xPos = 3.0;

    const furnitureItem = {
      id: `val_${it.id}`,
      type: `pack:domolux.signature_assets_phase_2_4:${it.id}`,
      x: xPos,
      z: zPos,
      w,
      d,
      h,
      rotation: 0,
      variant: null,
      name: it.name.en,
      ...(it.light ? { entity: "light.wohnzimmer_decke", glow_color: "#ffe7c2", glow_scale: 1.2 } : {}),
    };

    const floor = {
      id: "fl_val",
      name: `Validation Bay — ${it.name.en}`,
      elevation: 0,
      height: 3.4,
      cut_height: 3.3, // unclipped individual asset inspection
      rooms: [
        {
          id: "bay",
          name: it.name.en,
          area_id: null,
          floor_material: "marble_calacatta",
          wall_color: "#f4efe8",
          points: [[0, 0], [6, 0], [6, 6], [0, 6]],
        },
      ],
      openings: [
        { id: "win_e", room_id: "bay", edge: 1, offset: 3.0, type: "window", width: 2.6, height: 1.8, sill: 0.7, leaves: 2 },
        { id: "win_s", room_id: "bay", edge: 2, offset: 3.0, type: "window", width: 3.0, height: 1.8, sill: 0.7, leaves: 2 },
      ],
      furniture: [furnitureItem],
      placements: [
        { entity_id: "light.wohnzimmer_decke", x: 3.0, z: 3.5, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.5 },
      ],
      background: null,
      outdoor: [],
      walls: [],
    };

    await loadScene([floor], 3.3);
    const targetY = isCeiling ? 2.6 : isWallMount ? (it.wall_y ?? 1.0) + h / 2 : h / 2;
    const span = Math.max(w, d, h, 1.0);
    const radius = Math.max(2.0, span * 1.45);
    await setCamera(xPos, targetY, zPos, radius, 0.55, 1.12);

    const stats = await readFloorStats();
    const numStr = String(i + 1).padStart(2, "0");
    const shotPath = join(outDir, `${numStr}_${it.id}.png`);
    await page.screenshot({ path: shotPath });

    results.individual_assets[it.id] = {
      index: i + 1,
      name: it.name.en,
      size: it.size,
      mount: it.mount || "floor",
      light: it.light || null,
      ...stats,
      screenshot: `artifacts/domolux_headquarters/asset_validation/${numStr}_${it.id}.png`,
    };
    console.log(`  [${numStr}/20] ${it.id}: furnTris=${stats.furnMeshStoredTris}, lampTris=${stats.lampMeshStoredTris}, mats=${JSON.stringify(stats.furnMaterials)}`);
  }

  // Now inspect ALL 20 assets together: both unclipped (cut_height=3.4) and architectural cut (cut_height=1.4)
  const itemsAll = packObj.payload.items.map((it, idx) => ({
    id: `all_${it.id}`,
    type: `pack:domolux.signature_assets_phase_2_4:${it.id}`,
    x: 3.0 + (idx % 5) * 4.0,
    z: 2.5 + Math.floor(idx / 5) * 3.5,
    w: it.size[0],
    d: it.size[1],
    h: it.size[2],
    rotation: 0,
    variant: null,
    name: it.name.en,
    ...(it.light ? { glow_color: "#ffe7c2", glow_scale: 1.2 } : {}),
  }));

  const makeCatalogFloor = (cutH) => ({
    id: "fl_catalog",
    name: "DOMOLUX 20-Asset Live Validation Hall",
    elevation: 0,
    height: 3.6,
    cut_height: cutH,
    rooms: [
      {
        id: "hall",
        name: "DOMOLUX Exhibition Hall",
        area_id: null,
        floor_material: "marble_calacatta",
        wall_color: "#efeae2",
        points: [[0, 0], [22, 0], [22, 16], [0, 16]],
      },
    ],
    openings: [
      { id: "win_s", room_id: "hall", edge: 2, offset: 11.0, type: "window", width: 8.0, height: 2.2, sill: 0.6, leaves: 2 },
    ],
    furniture: itemsAll,
    placements: [
      { entity_id: "light.wohnzimmer_decke", x: 11.0, z: 8.0, y: 3.4, mount: "ceiling", rotation: 0, glow_scale: 1.5 },
    ],
    background: null,
    outdoor: [],
    walls: [],
  });

  // Unclipped catalog load
  await loadScene([makeCatalogFloor(3.5)], 3.5);
  await setCamera(11.0, 1.4, 8.0, 17.5, 0.55, 1.05);
  results.catalog_20_unclipped = await readFloorStats();
  await page.screenshot({ path: join(outDir, "catalog_all_20_overview_unclipped.png") });

  // Architectural 1.4m cut load (for direct comparison against Phase 2.4.2 baseline 9,562 furnMesh tris)
  await loadScene([makeCatalogFloor(1.4)], 1.4);
  await setCamera(11.0, 1.2, 8.0, 17.5, 0.55, 1.05);
  results.catalog_20_cut140 = await readFloorStats();
  await page.screenshot({ path: join(outDir, "catalog_all_20_cut140.png") });

  // Macro PBR close-up of waterfall island + fluted walnut + pendant cluster
  await setCamera(3.0, 1.2, 13.0, 3.2, 0.45, 1.15);
  await page.screenshot({ path: join(outDir, "pbr_materials_and_lighting_closeup.png") });

  results.textures_loaded = Object.fromEntries(textureRequests.entries());
  writeFileSync(join(outDir, "asset_validation_results.json"), JSON.stringify(results, null, 2));
  console.log("[Phase 3.0 Asset Validation] Saved asset_validation_results.json");
  console.log("[Phase 3.0 Asset Validation] Unclipped catalog:", results.catalog_20_unclipped);
  console.log("[Phase 3.0 Asset Validation] Cut 1.4m catalog:", results.catalog_20_cut140);
  console.log("[Phase 3.0 Asset Validation] Textures loaded:", Object.keys(results.textures_loaded).length);
  console.log("[Phase 3.0 Asset Validation] Console errors:", results.console_errors.length);
} finally {
  await browser.close();
  server.close();
}
