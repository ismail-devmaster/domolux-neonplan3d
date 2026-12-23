import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { InstancedMesh, Mesh, MeshPhysicalMaterial, Box3 } from "three";
import { createDomoluxMaterialSet } from "../frontend/src/presentation/domoluxProceduralMaterials.ts";
import {
  buildArchitecturalSign,
  buildDentalCrossEmblem,
  buildGroundDirectoryTotem,
  type SignageResourceTracker,
} from "../frontend/src/presentation/domoluxSignageBuilder.ts";
import { buildDomoluxExteriorShell } from "../frontend/src/presentation/domoluxExteriorShell.ts";

const ROOT = process.cwd();
const P9_DIR = path.join(ROOT, "artifacts/domolux_headquarters/phase9");
const BASE_EXPORT = path.join(P9_DIR, "baseline_p519ad6c344_export.json");
const P9_EXPORT = path.join(P9_DIR, "phase9_staging_plan.json");

test("Phase 9 Procedural PBR Material Engine builds physical glazing and scales twilight emissive", () => {
  const mats = createDomoluxMaterialSet(8);
  assert.ok(mats.curtainGlass instanceof MeshPhysicalMaterial);
  assert.ok(mats.balustradeGlass instanceof MeshPhysicalMaterial);
  assert.ok(mats.curtainGlass.ior >= 1.5 && mats.curtainGlass.envMapIntensity >= 1.5);
  assert.equal(mats.curtainGlass.transparent, true);
  assert.equal(mats.curtainGlass.depthWrite, false);

  const dayBlade = mats.ledWarmBlade.emissiveIntensity;
  const dayDepth = mats.interiorDepth.emissiveIntensity;
  mats.setTwilightFactor(1);
  assert.ok(mats.ledWarmBlade.emissiveIntensity > dayBlade);
  assert.ok(mats.interiorDepth.emissiveIntensity > dayDepth);
  mats.dispose();
});

test("Phase 9 Signage Builder constructs beveled cassettes, 3D dental cross & 4-tenant directory totem", () => {
  const mats = createDomoluxMaterialSet(8);
  const tracker: SignageResourceTracker = { geos: [], mats: [], texs: [], emissiveMats: [] };

  const sign = buildArchitecturalSign(
    {
      name: "Test_DOMOLUX",
      text: "DOMOLUX",
      width: 10.6,
      height: 1.48,
      letterColor: "#fff4d8",
      emissiveColor: 0xffe4aa,
      haloColor: "#ffd48a",
      frameMat: mats.obsidianAlum,
      trimMat: mats.champagneBronze,
      hiRes: true,
    },
    tracker,
  );
  assert.ok(sign.children.length >= 4, "Architectural sign must combine extruded backing, top/bot lips, and letter face");

  const cross = buildDentalCrossEmblem(mats.silverAlum, tracker);
  assert.ok(cross.children.length >= 1);

  const totem = buildGroundDirectoryTotem(mats.limestone, mats.obsidianAlum, mats.champagneBronze, 8, tracker);
  assert.ok(totem.getObjectByName("totem_dir_west") && totem.getObjectByName("totem_dir_east"));

  for (const g of tracker.geos) g.dispose();
  for (const t of tracker.texs) t.dispose();
  for (const m of tracker.mats) m.dispose();
  mats.dispose();
});

test("Phase 9 Exterior Shell builds unified 360-degree landmark with L3 cantilever, InstancedMesh & flush plinth alignment", () => {
  assert.ok(fs.existsSync(P9_EXPORT), "Phase 9 staging export must exist");
  const building = JSON.parse(fs.readFileSync(P9_EXPORT, "utf8"));
  const handle = buildDomoluxExteriorShell(building, 8);

  const requiredGroups = [
    "Interior_WarmGlowBacking",
    "L1_DentalClinic",
    "L1_WestEntranceCanopy",
    "L1_DentalCrossEmblem",
    "L2_PositiveAgency",
    "L3_Domolux_Cantilever",
    "L4_LawFirm",
    "L5_RooftopCrown",
    "Glass_CurtainWalls",
    "Plaza_DirectoryTotem",
    "Sign_L1_DentalClinic_East",
    "Sign_L1_DentalClinic_West",
    "Sign_L2_PositiveAgency_East",
    "Sign_L2_PositiveAgency_West",
    "Sign_L3_DOMOLUX_EastHero",
    "Sign_L3_DOMOLUX_WestHero",
    "Sign_L3_DOMOLUX_North",
    "Sign_L3_DOMOLUX_South",
    "Sign_L4_LawFirm_East",
    "Sign_L4_LawFirm_West",
  ];
  for (const name of requiredGroups) {
    assert.ok(handle.group.getObjectByName(name), `Missing exterior shell group/sign: ${name}`);
  }

  let instancedCount = 0;
  let meshCount = 0;
  handle.group.traverse((o) => {
    if (o instanceof InstancedMesh) instancedCount++;
    if (o instanceof Mesh) {
      meshCount++;
      const pos = o.geometry.getAttribute("position");
      assert.ok(pos && pos.count > 0);
      assert.ok(Number.isFinite(pos.getX(0)) && Number.isFinite(pos.getY(0)) && Number.isFinite(pos.getZ(0)));
    }
  });
  assert.ok(instancedCount >= 10, `Expected instanced architectural elements (>=10 InstancedMesh groups, got ${instancedCount})`);
  assert.ok(meshCount >= 40, `Expected rich composite geometry across shell (${meshCount} meshes)`);

  // Verify L3 physically cantilevers +1.10m beyond L2 & L4
  const l2Box = new Box3().setFromObject(handle.group.getObjectByName("L2_PositiveAgency")!);
  const l3Box = new Box3().setFromObject(handle.group.getObjectByName("L3_Domolux_Cantilever")!);
  const l4Box = new Box3().setFromObject(handle.group.getObjectByName("L4_LawFirm")!);
  assert.ok(l3Box.max.x - l2Box.max.x >= 0.7, "Level 3 East cantilever must project significantly beyond Level 2");
  assert.ok(l3Box.max.x - l4Box.max.x >= 0.5, "Level 3 East cantilever must project beyond recessed Level 4");

  handle.setTwilight(0.9);
  handle.dispose();
});

test("Phase 9 Dual-Mode Renderer & Strict Preservation of Rooms, Openings, L3 Phase 7 & Site", () => {
  const viewerSrc = fs.readFileSync(path.join(ROOT, "frontend/src/viewer/viewer3d.ts"), "utf8");
  assert.ok(viewerSrc.includes("ACESFilmicToneMapping"));
  assert.ok(viewerSrc.includes("createGoldenHourEnvironment"));
  assert.ok(viewerSrc.includes("setExteriorShell("));
  assert.ok(viewerSrc.includes("setWalkingMode("));
  assert.ok(viewerSrc.includes("isExteriorShellActive()"));

  const panelSrc = fs.readFileSync(path.join(ROOT, "frontend/src/panel.ts"), "utf8");
  assert.ok(panelSrc.includes("exterior_shell"));

  assert.ok(fs.existsSync(BASE_EXPORT) && fs.existsSync(P9_EXPORT));
  const baseB = JSON.parse(fs.readFileSync(BASE_EXPORT, "utf8"));
  const p9B = JSON.parse(fs.readFileSync(P9_EXPORT, "utf8"));

  assert.equal(p9B.floors[0].name, "Dental Clinic");
  assert.deepEqual(p9B.settings, baseB.settings);
  assert.deepEqual(p9B.floors.slice(1), baseB.floors.slice(1), "Floors 2..5 and Phase 7 Level 3 must be 100% preserved");
  assert.equal(p9B.floors[2].furniture.length, 162);
  assert.equal(p9B.floors.reduce((s: number, f: { rooms: unknown[] }) => s + f.rooms.length, 0), 37);
  assert.equal(p9B.floors.reduce((s: number, f: { openings: unknown[] }) => s + f.openings.length, 0), 66);
});
