import { createServer } from "node:http";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(".");
const outputDir = resolve("artifacts/phase-2.4.2");
const docsDir = resolve("docs/audits/phase_2_4_2");

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".json": "application/json",
  ".fp3dpack": "application/json",
};

const server = createServer((req, res) => {
  const parsed = new URL(req.url, "http://x");
  let pathname = decodeURIComponent(parsed.pathname);

  if (pathname.includes("textures/")) {
    const texName = pathname.split("textures/").pop();
    const possiblePaths = [
      join(root, "custom_components/neonplan3d/frontend/textures", texName),
      join(root, "frontend/src/textures", texName),
    ];
    for (const texPath of possiblePaths) {
      if (existsSync(texPath)) {
        res.writeHead(200, {
          "content-type": "image/png",
          "cache-control": "public, max-age=31536000",
        });
        res.end(readFileSync(texPath));
        return;
      }
    }
  }

  let p = normalize(pathname).replace(/^([/\\])+/, "");
  const file = join(root, p);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end("Not found");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/preview/index.html?nopro`;

const browser = await puppeteer.launch({
  executablePath: "/opt/google/chrome/google-chrome",
  headless: false,
  env: { ...process.env, DISPLAY: ":0" },
  args: ["--no-sandbox", "--window-size=1600,1000"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2000));

  const packRaw = readFileSync(join(root, "domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack"), "utf8");
  await page.evaluate(async (pText) => {
    const panel = document.querySelector("neonplan3d-panel");
    await panel.hass.callWS({ type: "neonplan3d/packs/import", pack: pText });
  }, packRaw);
  await new Promise((r) => setTimeout(r, 1200));

  const packObj = JSON.parse(packRaw);

  // 1. Asset geometry breakdown (all 20 assets)
  const assetBreakdown = {};
  for (const it of packObj.payload.items) {
    const aid = it.id;
    const parts = it.parts || [];
    let boxes = 0;
    let cyls = 0;
    let lofts = 0;
    let unclippedTris = 0;
    const h = it.size[2];

    for (const p of parts) {
      const shape = p.shape || "box";
      const y0 = (p.y || 0) * h;
      const bottom = y0 > 0.05;

      if (shape === "box") {
        boxes++;
        unclippedTris += bottom ? 12 : 10;
      } else if (shape === "cyl") {
        cyls++;
        const n = 14;
        unclippedTris += n * 2 + (n - 2) + (bottom ? n - 2 : 0);
      } else if (shape === "loft") {
        lofts++;
        unclippedTris += bottom ? 12 : 10;
      }
    }

    assetBreakdown[aid] = {
      asset_id: aid,
      category: it.category,
      dimensions_m: it.size,
      parts_count: parts.length,
      boxes_count: boxes,
      cylinders_count: cyls,
      lofts_count: lofts,
      base_unclipped_triangles: unclippedTris,
      materials: [...new Set(parts.map((p) => p.material).filter(Boolean))],
      finish_roles: [...new Set(parts.map((p) => p.finish).filter(Boolean))],
    };
  }

  writeFileSync(
    join(docsDir, "asset_geometry_breakdown.json"),
    JSON.stringify(assetBreakdown, null, 2),
    "utf8"
  );
  console.log("[Phase 2.4.2] Wrote docs/audits/phase_2_4_2/asset_geometry_breakdown.json");

  // Helper to setup floor and capture draw calls
  async function auditScene(sceneName, floor) {
    await page.evaluate(async (fl) => {
      const panel = document.querySelector("neonplan3d-panel");
      await panel.hass.callWS({
        type: "neonplan3d/building/save",
        plan: "main",
        building: { version: 1, settings: { presentation_tier: true }, floors: [fl] },
      });
    }, floor);
    await new Promise((r) => setTimeout(r, 1800));

    return await page.evaluate(() => {
      const panel = document.querySelector("neonplan3d-panel");
      const view = panel.shadowRoot.querySelector("fp3d-view3d");
      const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
      const renderer = viewer.renderer;
      const fv = viewer.floors[0];

      const calls = [];
      const orig = renderer.renderBufferDirect.bind(renderer);
      renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
        let count = 0;
        if (geometry.index !== null) {
          count = group ? group.count : geometry.index.count;
        } else if (geometry.attributes.position !== undefined) {
          count = group ? group.count : geometry.attributes.position.count;
        }
        let ident = object.name || "";
        if (!ident) {
          for (const [k, v] of Object.entries(fv)) {
            if (v === object) {
              ident = "floorView." + k;
              break;
            }
          }
        }
        if (!ident) ident = object.type;

        calls.push({
          ident,
          type: object.type,
          material: material?.name || material?.type,
          triangles: Math.round(count / 3),
        });
        return orig(camera, scene, geometry, material, object, group);
      };

      viewer.invalidate();
      viewer.controls.events.change();
      renderer.render(viewer.scene, viewer.camera);
      renderer.renderBufferDirect = orig;

      // Group calls by ident
      const byIdent = {};
      let totalTris = 0;
      for (const c of calls) {
        if (!byIdent[c.ident]) byIdent[c.ident] = { calls: 0, triangles: 0, materials: new Set() };
        byIdent[c.ident].calls++;
        byIdent[c.ident].triangles += c.triangles;
        byIdent[c.ident].materials.add(c.material);
        totalTris += c.triangles;
      }

      const categorized = {};
      for (const [k, v] of Object.entries(byIdent)) {
        categorized[k] = {
          calls: v.calls,
          triangles: v.triangles,
          materials: [...v.materials],
        };
      }

      return {
        rendererInfo: {
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
        },
        categorized,
        totalTris,
      };
    });
  }

  // -------------------------------------------------------------------------
  // Audit Scene A
  // -------------------------------------------------------------------------
  const floorA = {
    id: "fl_a", name: "Penthouse Living", elevation: 0, height: 3.2, cut_height: 1.4,
    rooms: [{ id: "rm_a", name: "Living", area_id: "living_room", floor_material: "oak_smoked", points: [[0,0],[10,0],[10,8],[0,8]] }],
    openings: [],
    furniture: [
      { id: "mw", type: "pack:domolux.signature_assets_phase_2_4:builtin_media_wall", x: 5.0, z: 0.3, w: 3.2, d: 0.45, h: 2.4, rotation: 0 },
      { id: "cc", type: "pack:domolux.signature_assets_phase_2_4:arch_cove_ceiling", x: 5.0, z: 4.0, w: 3.0, d: 3.0, h: 0.25, rotation: 0 },
      { id: "pc", type: "pack:domolux.signature_assets_phase_2_4:light_pendant_cluster", x: 5.0, z: 4.0, w: 1.1, d: 1.1, h: 1.4, rotation: 0 },
      { id: "gb", type: "pack:domolux.signature_assets_phase_2_4:arch_glass_balustrade", x: 5.0, z: 7.85, w: 2.4, d: 0.12, h: 1.05, rotation: 0 },
      { id: "bp", type: "pack:domolux.signature_assets_phase_2_4:bio_architectural_partition", x: 8.5, z: 4.0, w: 2.4, d: 0.4, h: 2.4, rotation: 90 },
      { id: "mh", type: "pack:domolux.signature_assets_phase_2_4:bio_moss_acoustic_hex", x: 1.5, z: 0.12, w: 2.0, d: 0.15, h: 1.8, rotation: 0 },
    ],
    placements: [], background: null,
  };
  const resultA = await auditScene("Scene A", floorA);

  // -------------------------------------------------------------------------
  // Audit Scene B
  // -------------------------------------------------------------------------
  const floorB = {
    id: "fl_b", name: "Kitchen & Bath", elevation: 0, height: 3.0, cut_height: 1.4,
    rooms: [{ id: "rm_b", name: "Kitchen", area_id: "kitchen", floor_material: "marble_calacatta", points: [[0,0],[10,0],[10,7],[0,7]] }],
    openings: [],
    furniture: [
      { id: "fp", type: "pack:domolux.signature_assets_phase_2_4:arch_fluted_wall_panel", x: 5.0, z: 0.08, w: 2.4, d: 0.08, h: 2.7, rotation: 0 },
      { id: "wi", type: "pack:domolux.signature_assets_phase_2_4:builtin_waterfall_island", x: 5.0, z: 3.5, w: 2.8, d: 1.1, h: 0.92, rotation: 0 },
      { id: "lc", type: "pack:domolux.signature_assets_phase_2_4:light_linear_channel", x: 5.0, z: 3.5, w: 2.4, d: 0.08, h: 0.08, rotation: 0 },
      { id: "pc", type: "pack:domolux.signature_assets_phase_2_4:builtin_pantry_cabinet", x: 1.5, z: 0.35, w: 1.2, d: 0.65, h: 2.4, rotation: 0 },
      { id: "dv", type: "pack:domolux.signature_assets_phase_2_4:builtin_double_vanity", x: 8.5, z: 3.5, w: 1.8, d: 0.55, h: 0.85, rotation: 0 },
      { id: "ww", type: "pack:domolux.signature_assets_phase_2_4:light_wall_washer_sconce", x: 8.5, z: 0.1, w: 0.15, d: 0.12, h: 0.45, rotation: 0 },
    ],
    placements: [], background: null,
  };
  const resultB = await auditScene("Scene B", floorB);

  // -------------------------------------------------------------------------
  // Audit Scene C
  // -------------------------------------------------------------------------
  const floorC = {
    id: "fl_c", name: "Commercial Atrium", elevation: 0, height: 3.4, cut_height: 1.4,
    rooms: [{ id: "rm_c", name: "Atrium", area_id: "hall", floor_material: "walnut_american", points: [[0,0],[12,0],[12,8],[0,8]] }],
    openings: [],
    furniture: [
      { id: "c1", type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding", x: 3.0, z: 4.0, w: 0.65, d: 0.65, h: 2.8, rotation: 0 },
      { id: "c2", type: "pack:domolux.signature_assets_phase_2_4:arch_column_cladding", x: 9.0, z: 4.0, w: 0.65, d: 0.65, h: 2.8, rotation: 0 },
      { id: "sd", type: "pack:domolux.signature_assets_phase_2_4:arch_slatted_divider", x: 6.0, z: 4.0, w: 2.2, d: 0.18, h: 2.7, rotation: 90 },
      { id: "mt", type: "pack:domolux.signature_assets_phase_2_4:light_magnetic_track", x: 6.0, z: 2.0, w: 2.0, d: 0.06, h: 0.18, rotation: 0 },
      { id: "ec", type: "pack:domolux.signature_assets_phase_2_4:builtin_entry_console", x: 6.0, z: 0.25, w: 1.4, d: 0.35, h: 0.28, rotation: 0 },
      { id: "tp", type: "pack:domolux.signature_assets_phase_2_4:bio_indoor_tree_planter", x: 1.5, z: 6.5, w: 1.2, d: 1.2, h: 2.4, rotation: 0 },
      { id: "pb", type: "pack:domolux.signature_assets_phase_2_4:bio_planter_bench", x: 10.5, z: 6.5, w: 2.2, d: 0.7, h: 0.95, rotation: 0 },
      { id: "wn", type: "pack:domolux.signature_assets_phase_2_4:arch_wall_niche", x: 1.5, z: 0.16, w: 1.2, d: 0.28, h: 2.1, rotation: 0 },
      { id: "wb", type: "pack:domolux.signature_assets_phase_2_4:builtin_wardrobe_bay", x: 10.5, z: 0.35, w: 2.0, d: 0.6, h: 2.4, rotation: 0 },
    ],
    placements: [], background: null,
  };
  const resultC = await auditScene("Scene C", floorC);

  // -------------------------------------------------------------------------
  // Audit Scene D (All 20 Assets)
  // -------------------------------------------------------------------------
  const itemsD = packObj.payload.items.map((it, i) => ({
    id: "d_" + it.id,
    type: "pack:domolux.signature_assets_phase_2_4:" + it.id,
    x: 3.0 + (i % 5) * 4.0,
    z: 2.5 + Math.floor(i / 5) * 3.5,
    w: it.size[0],
    d: it.size[1],
    h: it.size[2],
    rotation: 0,
  }));
  const floorD = {
    id: "fl_d", name: "Master Exhibition Gallery", elevation: 0, height: 3.6, cut_height: 1.4,
    rooms: [{ id: "rm_d", name: "Grand Gallery", area_id: "hall", floor_material: "oak_smoked", points: [[0,0],[22,0],[22,16],[0,16]] }],
    openings: [], furniture: itemsD, placements: [], background: null,
  };
  const resultD = await auditScene("Scene D", floorD);

  // Position camera for Scene D overview screenshot
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    viewer.controls.view.target.set(11.0, 1.6, 8.0);
    viewer.controls.view.radius = 16.0;
    viewer.controls.view.theta = 0.65;
    viewer.controls.view.phi = 1.05;
    viewer.controls.events.change();
    viewer.invalidate();
  });
  await new Promise((r) => setTimeout(r, 1200));

  const shotSceneD = join(outputDir, "scene_d_full_view.png");
  await page.screenshot({ path: shotSceneD });
  console.log(`[Phase 2.4.2] Saved ${shotSceneD}`);

  // Position camera for diagnostic geometry capture
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    viewer.controls.view.target.set(7.0, 1.0, 6.0);
    viewer.controls.view.radius = 4.5;
    viewer.controls.view.theta = 0.45;
    viewer.controls.view.phi = 1.15;
    viewer.controls.events.change();
    viewer.invalidate();
  });
  await new Promise((r) => setTimeout(r, 1000));
  const shotDiag = join(outputDir, "scene_d_diagnostic_geometry.png");
  await page.screenshot({ path: shotDiag });
  console.log(`[Phase 2.4.2] Saved ${shotDiag}`);

  // Position camera on timber paneling to capture dominant-axis planar projection
  await page.evaluate(() => {
    const panel = document.querySelector("neonplan3d-panel");
    const view = panel.shadowRoot.querySelector("fp3d-view3d");
    const viewer = Object.values(view).find((x) => x && x.floors && x.floorMap);
    viewer.controls.view.target.set(11.0, 1.35, 2.5);
    viewer.controls.view.radius = 2.2;
    viewer.controls.view.theta = 0.20;
    viewer.controls.view.phi = 1.25;
    viewer.controls.events.change();
    viewer.invalidate();
  });
  await new Promise((r) => setTimeout(r, 1000));
  const shotProj = join(outputDir, "dominant_axis_projection_closeup.png");
  await page.screenshot({ path: shotProj });
  console.log(`[Phase 2.4.2] Saved ${shotProj}`);

  // Assemble full scene geometry breakdown
  const sceneLedger = {
    sceneA: { name: "Scene A: Penthouse Living", ...resultA },
    sceneB: { name: "Scene B: Kitchen & Bath", ...resultB },
    sceneC: { name: "Scene C: Commercial Atrium", ...resultC },
    sceneD: { name: "Scene D: 20-Asset Master Gallery", ...resultD },
  };

  writeFileSync(
    join(docsDir, "scene_geometry_breakdown.json"),
    JSON.stringify(sceneLedger, null, 2),
    "utf8"
  );
  console.log("[Phase 2.4.2] Wrote docs/audits/phase_2_4_2/scene_geometry_breakdown.json");

} finally {
  await browser.close();
  server.close();
}
