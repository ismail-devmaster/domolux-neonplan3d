import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { Group, Mesh } from "three";
import { newFloor } from "../frontend/src/model.ts";
import { buildFloorGeometry, stairHoleParts } from "../frontend/src/viewer/build.ts";
import { buildFloorFacadeEnvelope, resolveFloorArchetype } from "../frontend/src/viewer/facade-envelopes.ts";
import { GeoBuffer } from "../frontend/src/viewer/geo.ts";
import { buildLandmarkSiteGroup } from "../frontend/src/viewer/landmark-site.ts";
import { PresentationMaterialRegistry } from "../frontend/src/viewer/presentation-materials.ts";
import { estimateSignWidth, pushExtrudedTenantSign, signReadAxis } from "../frontend/src/viewer/signage3d.ts";

const ROOT = process.cwd();
const P8_DIR = path.join(ROOT, "artifacts/domolux_headquarters/phase8");
const BASE_EXPORT = path.join(P8_DIR, "baseline_p519ad6c344_export.json");
const P8_EXPORT = path.join(P8_DIR, "phase8_staging_plan.json");

function meshVertexBounds(mesh: Mesh): { minY: number; maxY: number; count: number } {
  const pos = mesh.geometry.getAttribute("position");
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    assert.ok(Number.isFinite(y), "Vertex Y coordinate must be finite");
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minY, maxY, count: pos.count };
}

test("Phase 8 Signage3D: signReadAxis & extruded 3D typography geometry stay upright and finite", () => {
  assert.deepEqual(signReadAxis([1, 0]), [0, -1]);
  assert.deepEqual(signReadAxis([-1, 0]), [0, 1]);
  assert.deepEqual(signReadAxis([0, 1]), [1, 0]);
  assert.deepEqual(signReadAxis([0, -1]), [-1, 0]);

  const plainW = estimateSignWidth("DOMOLUX", 0.5, false);
  const emblemW = estimateSignWidth("DOMOLUX", 0.5, true);
  assert.ok(emblemW > plainW && plainW > 1.5);

  const metal = new GeoBuffer();
  const backing = new GeoBuffer();
  const glow = new GeoBuffer(true);

  pushExtrudedTenantSign(metal, backing, glow, {
    text: "DOMOLUX",
    center: [1, 2, 0],
    ax: signReadAxis([1, 0]),
    out: [1, 0],
    letterH: 0.45,
    depth: 0.08,
    letterColor: 0xeed29c,
    haloColor: 0xffe4ad,
    backingColor: 0x1e2530,
    emblem: "domolux",
  });
  pushExtrudedTenantSign(metal, backing, glow, {
    text: "DENTAL CLINIC",
    center: [-1, 2, 0],
    ax: signReadAxis([-1, 0]),
    out: [-1, 0],
    letterH: 0.28,
    depth: 0.05,
    letterColor: 0xeff4fa,
    haloColor: 0xe6f7ff,
    backingColor: 0x1e2530,
    emblem: "dental",
  });

  assert.ok(metal.count > 200, "3D extruded letters and standoff pins must generate substantive vertex geometry");
  assert.ok(backing.count >= 16, "3D signage backing plates must be generated");
  assert.ok(glow.count > 100, "3D backlit LED letter halo geometry must be generated");

  for (const g of [metal.geometry(), backing.geometry(), glow.geometry()]) {
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    }
    g.dispose();
  }
});

test("Phase 8 Envelopes & Site: Dental Clinic compat, slab sealing [-0.22..H+0.20], balustrades, canopy & totem", () => {
  assert.equal(resolveFloorArchetype(newFloor("floor_level_01_clinic", "Dental Clinic", 0), 0), "clinic_travertine");
  assert.equal(resolveFloorArchetype(newFloor("floor_level_01_clinic", "Medical Clinic", 0), 0), "clinic_travertine");

  assert.ok(fs.existsSync(P8_EXPORT), "Phase 8 staging export must exist");
  const building = JSON.parse(fs.readFileSync(P8_EXPORT, "utf8"));
  const reg = new PresentationMaterialRegistry();

  const expectedArchetypes = [
    "clinic_travertine",
    "studio_timber_steel",
    "domolux_monolith",
    "law_colonnade",
    "rooftop_sky_resort",
  ];

  for (let i = 0; i < building.floors.length; i++) {
    const fl = building.floors[i];
    const geo = buildFloorGeometry(fl, building.settings.wall_exterior, building.settings.wall_interior, stairHoleParts(building.floors, fl), []);
    const g = new Group();
    const res = buildFloorFacadeEnvelope(building, fl, i, geo.walls2d, geo.wallBuckets, geo.openings, g, reg);
    const arch = expectedArchetypes[i];

    const byName = new Map<string, Mesh>();
    g.traverse((o) => {
      if (o instanceof Mesh) byName.set(o.name, o);
    });

    if (i < 4) {
      const smoked = byName.get(`facade-${arch}-smoked`);
      assert.ok(smoked, `Floor ${fl.id} must have continuous curtain-wall & spandrel smoked glass`);
      const bounds = meshVertexBounds(smoked);
      assert.ok(bounds.minY <= -0.18, `Slab spandrel bottom must seal lower joint on ${fl.id} (got ${bounds.minY})`);
      assert.ok(bounds.maxY >= fl.height + 0.16, `Slab spandrel top must seal upper joint on ${fl.id} (got ${bounds.maxY})`);
      assert.ok(res.glowMaterials.length >= 1);
    } else {
      const smoked = byName.get(`facade-${arch}-smoked`);
      const coping = byName.get(`facade-${arch}-obsidian`);
      const railCap = byName.get(`facade-${arch}-bronze`);
      assert.ok(smoked && coping && railCap, "Rooftop must include full-perimeter smoked glass balustrades, dark coping, and bronze rail caps");
      assert.ok(smoked.geometry.getAttribute("position").count > 100);
    }

    // Calibrated non-blackened PBR metallic range for no-HDR-envMap viewer
    for (const key of ["metal", "obsidian", "bronze"]) {
      const mesh = byName.get(`facade-${arch}-${key}`);
      if (mesh && "metalness" in mesh.material) {
        const m = (mesh.material as { metalness: number }).metalness;
        assert.ok(m <= 0.45, `Architectural material ${key} metalness ${m} must avoid blackening`);
      }
    }

    g.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
  }

  const sg = new Group();
  const siteRes = buildLandmarkSiteGroup(building, sg, reg);
  assert.ok(siteRes.glowMaterials.length >= 1, "Site glow material must be generated");
  const siteNames = new Set<string>();
  sg.traverse((o) => {
    if (o instanceof Mesh) {
      siteNames.add(o.name);
      o.geometry.dispose();
    }
  });
  for (const reqName of ["site-metal", "site-water", "site-glow", "site-stone", "site-paving"]) {
    assert.ok(siteNames.has(reqName), `Site group must contain ${reqName}`);
  }
  reg.dispose();
});

test("Phase 8 Staging Plan Preservation: 100% rooms, openings, L3 Phase 7 interiors & floors 2..5 byte-for-byte", () => {
  assert.ok(fs.existsSync(BASE_EXPORT) && fs.existsSync(P8_EXPORT), "Baseline and Phase 8 staging exports must exist");
  const baseB = JSON.parse(fs.readFileSync(BASE_EXPORT, "utf8"));
  const p8B = JSON.parse(fs.readFileSync(P8_EXPORT, "utf8"));

  assert.equal(p8B.floors.length, 5);
  assert.equal(p8B.floors[0].id, "floor_level_01_clinic");
  assert.equal(p8B.floors[0].name, "Dental Clinic");
  assert.deepEqual(p8B.settings, baseB.settings);
  assert.deepEqual(p8B.floors.slice(1), baseB.floors.slice(1), "Levels 2..5 must match baseline byte-for-byte");

  const { name: _n0, ...baseF0Rest } = baseB.floors[0];
  const { name: _n1, ...p8F0Rest } = p8B.floors[0];
  assert.deepEqual(p8F0Rest, baseF0Rest, "Level 1 interior layout/openings/furniture must stay untouched beyond tenant name");

  const totalRooms = p8B.floors.reduce((s: number, f: { rooms: unknown[] }) => s + f.rooms.length, 0);
  const totalOpenings = p8B.floors.reduce((s: number, f: { openings: unknown[] }) => s + f.openings.length, 0);
  assert.equal(totalRooms, 37);
  assert.equal(totalOpenings, 66);
  assert.equal(p8B.floors[2].furniture.length, 162);

  const bundlePath = path.join(ROOT, "custom_components/neonplan3d/frontend/neonplan3d-3d.js");
  assert.ok(fs.statSync(bundlePath).size <= 1030 * 1024, "neonplan3d-3d.js must stay within Phase 9 1030 KB budget");
});
