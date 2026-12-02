import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { Group } from "three";
import { emptyBuilding, newFloor, type Room } from "../model.ts";
import { buildFloorGeometry, stairHoleParts } from "./build.ts";
import { buildFloorFacadeEnvelope, extractExteriorSpans, resolveFloorArchetype } from "./facade-envelopes.ts";
import { buildLandmarkSiteGroup, computeSiteBounds } from "./landmark-site.ts";
import { PresentationMaterialRegistry } from "./presentation-materials.ts";
import { sunArcFrame } from "./sun-arc.ts";

function rectRoom(id: string, x0: number, z0: number, x1: number, z1: number): Room {
  return { id, name: id, area_id: null, points: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], floor_material: "wood" };
}

test("resolveFloorArchetype resolves all 5 distinct architectural worlds", () => {
  const names = [
    ["floor_level_01_clinic", "Medical Clinic", "clinic_travertine"],
    ["floor_level_02_design", "Positive Agency", "studio_timber_steel"],
    ["floor_level_03_domolux", "DOMOLUX", "domolux_monolith"],
    ["floor_level_04_law", "Law Firm", "law_colonnade"],
    ["floor_level_05_rooftop", "Terrace", "rooftop_sky_resort"],
  ] as const;
  names.forEach(([id, name, expected], rank) => {
    const fl = newFloor(id, name, rank * 3.5);
    assert.equal(resolveFloorArchetype(fl, rank), expected);
  });
});

test("PresentationMaterialRegistry resolves upgraded architectural materials", () => {
  const reg = new PresentationMaterialRegistry();
  for (const id of ["marble_calacatta", "walnut_american", "oak_smoked", "brass_brushed", "oak", "tiles", "stone", "concrete"]) {
    const m = reg.getMaterial(id);
    assert.ok(m, `Expected material ${id}`);
  }
  const vm = reg.getArchitecturalVertexMaterial({ key: "test_stone", roughness: 0.65, metalness: 0.05 });
  assert.equal(vm.vertexColors, true);
  reg.dispose();
});

test("sunArcFrame expands for landmark_site and computeSiteBounds brackets footprint", () => {
  const b = emptyBuilding();
  const f = newFloor("l1", "L1", 0);
  f.rooms = [rectRoom("r1", -15, -26, 1, 29)];
  b.floors = [f];
  const sb = computeSiteBounds(b);
  assert.ok(sb.sx0 < sb.bx0 && sb.sx1 > sb.bx1);
  assert.ok(sb.sz0 < sb.bz0 && sb.sz1 > sb.bz1);
  const plainR = sunArcFrame(b)!.r;
  b.settings.landmark_site = true;
  const siteR = sunArcFrame(b)!.r;
  assert.ok(siteR > plainR, "Landmark site must widen compass ring around estate");
});

test("extractExteriorSpans, buildFloorFacadeEnvelope, and buildLandmarkSiteGroup preserve opening clearances", () => {
  const baselinePath = path.resolve(import.meta.dirname, "../../../artifacts/domolux_headquarters/domolux_hq_master_building.json");
  const b = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  b.settings.presentation_tier = true;
  b.settings.landmark_site = true;
  const reg = new PresentationMaterialRegistry();

  for (let i = 0; i < b.floors.length; i++) {
    const fl = b.floors[i];
    const geo = buildFloorGeometry(fl, b.settings.wall_exterior, b.settings.wall_interior, stairHoleParts(b.floors, fl), []);
    const spans = extractExteriorSpans(geo.walls2d, geo.wallBuckets, geo.openings);
    assert.ok(spans.length > 0, `Expected exterior spans on floor ${fl.id}`);
    for (const sp of spans) {
      for (const [sa, sb] of sp.solidSegments) {
        assert.ok(sb > sa, "Solid segment must have positive length");
        for (const op of sp.openings) {
          assert.ok(sb <= op.s0 + 1e-4 || sa >= op.s1 - 1e-4, `Solid segment [${sa},${sb}] overlapped opening [${op.s0},${op.s1}]`);
        }
      }
    }
    const g = new Group();
    buildFloorFacadeEnvelope(b, fl, i, geo.walls2d, geo.wallBuckets, geo.openings, g, reg);
    assert.ok(g.children.length >= 2, `Expected architectural envelope meshes on floor ${fl.id}`);
    if (i === 0) {
      const sg = new Group();
      buildLandmarkSiteGroup(b, sg, reg);
      assert.ok(sg.children.length >= 5, "Expected multi-material landmark site meshes");
      sg.traverse((o) => {
        if ("geometry" in o && o.geometry) (o.geometry as { dispose(): void }).dispose();
      });
    }
    g.traverse((o) => {
      if ("geometry" in o && o.geometry) (o.geometry as { dispose(): void }).dispose();
    });
  }
  reg.dispose();
});
