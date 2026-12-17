/**
 * Phase 9 Pure Three.js Procedural Architectural Exterior Shell for DOMOLUX HQ.
 * Constructs ONE unified, closed, beveled 4-story + rooftop Grade-A Commercial Landmark
 * with zero vertical floor gaps, procedural PBR materials, instanced architectural craft,
 * warm illuminated interior office backing, and crystal-clear backlit tenant signage.
 */
import {
  BoxGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Path,
  PlaneGeometry,
  Quaternion,
  Shape,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import type { Building } from "../model.ts";
import { createDomoluxMaterialSet, type DomoluxMaterialSet } from "./domoluxProceduralMaterials.ts";
import {
  buildArchitecturalSign,
  buildDentalCrossEmblem,
  buildGroundDirectoryTotem,
  type SignageResourceTracker,
} from "./domoluxSignageBuilder.ts";

export interface DomoluxExteriorShellHandle {
  group: Group;
  setTwilight: (factor: number) => void;
  dispose: () => void;
}

interface Seg2D {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  nx: number;
  nz: number;
  len: number;
  isEndCap: boolean;
  isFrontBay: boolean;
  levelFlags?: string;
}

function buildSteppedShape(pts: [number, number][], outset = 0): Shape {
  const s = new Shape();
  // pts are in CCW XZ architectural plan space; Shape lives in XY -> Extrude in +Z, then rotateX(-PI/2)
  // Using (x, -z) in Shape guarantees positive +Y extrusion after rotateX(-PI/2)
  const expand = outset === 0 ? pts : offsetOrthoPolygon(pts, outset);
  s.moveTo(expand[0][0], -expand[0][1]);
  for (let i = 1; i < expand.length; i++) {
    s.lineTo(expand[i][0], -expand[i][1]);
  }
  s.closePath();
  return s;
}

/** Outward orthogonal polygon offset (works cleanly on axis-aligned architectural footprints). */
function offsetOrthoPolygon(pts: [number, number][], d: number): [number, number][] {
  const n = pts.length;
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const e1x = p1[0] - p0[0];
    const e1z = p1[1] - p0[1];
    const l1 = Math.hypot(e1x, e1z) || 1;
    // Outward right-hand normal for CCW XZ loop: (-dz, dx) wait: check winding!
    // In our CCW XZ polygon (x goes + on East, z goes + on South):
    // Walking N->S on East edge (dx=0, dz=+1) -> outward is East (+X) = (dz, -dx) = (+1, 0)!
    const n1x = e1z / l1;
    const n1z = -e1x / l1;
    const e2x = p2[0] - p1[0];
    const e2z = p2[1] - p1[1];
    const l2 = Math.hypot(e2x, e2z) || 1;
    const n2x = e2z / l2;
    const n2z = -e2x / l2;
    out.push([p1[0] + (n1x + n2x) * d, p1[1] + (n1z + n2z) * d]);
  }
  return out;
}

function buildRingExtrude(
  outerPts: [number, number][],
  outsetOuter: number,
  outsetInner: number,
  y0: number,
  y1: number,
  mat: Material,
  tracker: BufferGeometry[],
): Mesh {
  const oPoly = offsetOrthoPolygon(outerPts, outsetOuter);
  const iPoly = offsetOrthoPolygon(outerPts, outsetInner);
  const shape = new Shape();
  shape.moveTo(oPoly[0][0], -oPoly[0][1]);
  for (let i = 1; i < oPoly.length; i++) shape.lineTo(oPoly[i][0], -oPoly[i][1]);
  shape.closePath();

  const hole = new Path();
  hole.moveTo(iPoly[0][0], -iPoly[0][1]);
  for (let i = iPoly.length - 1; i >= 1; i--) hole.lineTo(iPoly[i][0], -iPoly[i][1]);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new ExtrudeGeometry(shape, {
    depth: Math.max(0.02, y1 - y0),
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  tracker.push(geo);
  const mesh = new Mesh(geo, mat);
  mesh.position.y = y0;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildSolidExtrude(
  pts: [number, number][],
  outset: number,
  y0: number,
  y1: number,
  mat: Material,
  tracker: BufferGeometry[],
  bevel = true,
): Mesh {
  const shape = buildSteppedShape(pts, outset);
  const geo = new ExtrudeGeometry(shape, {
    depth: Math.max(0.02, y1 - y0),
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.02 : 0,
    bevelSize: bevel ? 0.02 : 0,
    bevelSegments: bevel ? 2 : 1,
  });
  geo.rotateX(-Math.PI / 2);
  tracker.push(geo);
  const mesh = new Mesh(geo, mat);
  mesh.position.y = y0;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function segmentsFromPoly(pts: [number, number][]): Seg2D[] {
  const segs: Seg2D[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[(i + 1) % pts.length];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.25) continue;
    // Outward normal (for CCW XZ polygon walked North->South on East edge)
    const nx = dz / len;
    const nz = -dx / len;
    segs.push({
      ax,
      az,
      bx,
      bz,
      nx,
      nz,
      len,
      isEndCap: Math.abs(nz) > 0.7 && len > 6,
      isFrontBay: nx > 0.7 && Math.abs(az - -4.6) < 0.5 && Math.abs(bz - 3.6) < 0.5,
    });
  }
  return segs;
}

class InstanceCollector {
  private entries: { pos: Vector3; quat: Quaternion; scale: Vector3 }[] = [];
  add(px: number, py: number, pz: number, rotY: number, sx = 1, sy = 1, sz = 1, tiltX = 0): void {
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rotY);
    if (tiltX !== 0) q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tiltX));
    this.entries.push({ pos: new Vector3(px, py, pz), quat: q, scale: new Vector3(sx, sy, sz) });
  }
  addYawTiltY(px: number, py: number, pz: number, yaw: number, sx = 1, sy = 1, sz = 1): void {
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);
    this.entries.push({ pos: new Vector3(px, py, pz), quat: q, scale: new Vector3(sx, sy, sz) });
  }
  build(geo: BufferGeometry, mat: Material, name: string, tracker: BufferGeometry[], castShadow = true): InstancedMesh | null {
    if (this.entries.length === 0) return null;
    tracker.push(geo);
    const mesh = new InstancedMesh(geo, mat, this.entries.length);
    mesh.name = name;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    const m = new Matrix4();
    for (let i = 0; i < this.entries.length; i++) {
      const e = this.entries[i];
      m.compose(e.pos, e.quat, e.scale);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }
}

function yawForNormal(nx: number, nz: number): number {
  return Math.atan2(nx, nz);
}

/**
 * Measures active building bounding box and constructs the complete unified Grade-A Architectural Exterior Shell
 * seated flush onto y = 0.0m podium plinth, wrapping all 4 floors + rooftop crown 360 degrees.
 */
export function buildDomoluxExteriorShell(building: Building, maxAnisotropy = 8): DomoluxExteriorShellHandle {
  const root = new Group();
  root.name = "domolux-exterior-shell";

  const mats: DomoluxMaterialSet = createDomoluxMaterialSet(maxAnisotropy);
  const geos: BufferGeometry[] = [];
  const signageTracker: SignageResourceTracker = { geos, mats: [], texs: [], emissiveMats: [] };

  // Measure live footprint bounds directly from building rooms
  let minX = -15.03;
  let maxX = 0.61;
  let minZ = -26.38;
  let maxZ = 29.44;
  const pts = building.floors.flatMap((f) => f.rooms.filter((r) => !r.outdoor).flatMap((r) => r.points));
  if (pts.length) {
    minX = Math.min(...pts.map((p) => p[0]));
    maxX = Math.max(...pts.map((p) => p[0]));
    minZ = Math.min(...pts.map((p) => p[1]));
    maxZ = Math.max(...pts.map((p) => p[1]));
  }

  // Unified rationalized stepped commercial footprint tightly enveloping real floor coordinates
  // East Promenade Edge stays well behind East Pool (x >= 2.8); West stays clear of West Pool (x <= -9.8, z <= -7.4)
  const xN_W = -8.02;
  const xS_W = minX - 0.1; // ~ -15.13
  const xE = maxX + 0.16; // ~ +0.77
  const xE_Atrium = maxX + 0.56; // ~ +1.17 (hero forward bay aligned to central axis z=-0.5)
  const zN = minZ - 0.08; // ~ -26.46
  const zS = maxZ + 0.08; // ~ +29.52
  const zStepW = 1.72; // West step just south of entrance canopy & well clear of West Pool

  // Strictly CCW polygon in XZ plane (walks N->S along East face so outward normal points +X!)
  const FOOTPRINT_2D: [number, number][] = [
    [xN_W, zN],
    [xE, zN],
    [xE, -4.6],
    [xE_Atrium, -4.6],
    [xE_Atrium, 3.6],
    [xE, 3.6],
    [xE, zS],
    [xS_W, zS],
    [xS_W, zStepW],
    [xN_W, zStepW],
  ];

  // Exact unified architectural floor elevations matching site plinth (0.0m flush!)
  const Y1_1 = 3.9;
  const Y2_1 = 7.5;
  const Y3_1 = 11.4;
  const Y4_1 = 15.2;

  const baseSegs = segmentsFromPoly(FOOTPRINT_2D);

  // =========================================================================
  // 1. CONTINUOUS SLAB SPANDRELS & WARM ILLUMINATED INTERIOR DEPTH CORE (L1..L4)
  // =========================================================================
  const gInterior = new Group();
  gInterior.name = "Interior_WarmGlowBacking";
  const depthWall = buildSolidExtrude(FOOTPRINT_2D, -0.46, 0.08, Y4_1 - 0.08, mats.interiorDepth, geos, false);
  gInterior.add(depthWall);
  // Solid floor & ceiling shadow slabs separating each floor inside the glass (zero transparency bleed between floors!)
  for (const [sy0, sy1, outset] of [
    [0.0, 0.14, 0.02],
    [Y1_1 - 0.24, Y1_1 + 0.06, 0.04],
    [Y2_1 - 0.24, Y2_1 + 0.06, 0.04],
    [Y3_1 - 0.24, Y3_1 + 0.08, 1.12], // L3 lower cantilever deck
    [Y3_1 - 0.08, Y3_1 + 0.14, 0.04], // L4 floor slab (keeps L4 interior glow unblocked!)
    [Y4_1 - 0.18, Y4_1 + 0.08, 0.08], // Rooftop closed deck slab
  ] as [number, number, number][]) {
    gInterior.add(buildSolidExtrude(FOOTPRINT_2D, outset, sy0, sy1, mats.obsidianAlum, geos, true));
  }
  root.add(gInterior);

  // Instanced Collectors
  const l1Mullions = new InstanceCollector();
  const l1Planters = new InstanceCollector();
  const l1ShrubsA = new InstanceCollector();
  const l1ShrubsB = new InstanceCollector();
  const l1Spots = new InstanceCollector();

  const l2Piers = new InstanceCollector();
  const l2CedarLouvers = new InstanceCollector();
  const l2PlanterBoxes = new InstanceCollector();
  const l2FoliageA = new InstanceCollector();
  const l2FoliageB = new InstanceCollector();

  const l3Mullions = new InstanceCollector();
  const l3BronzeKnife = new InstanceCollector();

  const l4ZincPiers = new InstanceCollector();
  const l4BronzeMullions = new InstanceCollector();
  const l4MicroFins = new InstanceCollector();
  const l4WashSpots = new InstanceCollector();

  const glassPanels: { x: number; y: number; z: number; yaw: number; w: number; h: number; frit?: boolean }[] = [];

  // =========================================================================
  // 2. LEVEL 1 — DENTAL CLINIC (White Honed Limestone, Silver Mullions, Frit & Entrance)
  // =========================================================================
  const gL1 = new Group();
  gL1.name = "L1_DentalClinic";

  // Dark bronze/charcoal L1 header spandrel band carrying illuminated signage cleanly
  gL1.add(buildRingExtrude(FOOTPRINT_2D, 0.08, -0.18, Y1_1 - 0.62, Y1_1 + 0.04, mats.obsidianAlum, geos));
  // Honed off-white limestone plinth kerb
  gL1.add(buildRingExtrude(FOOTPRINT_2D, 0.06, -0.15, 0.0, 0.16, mats.limestone, geos));

  for (const s of baseSegs) {
    const yaw = yawForNormal(s.nx, s.nz);
    // Corner solid limestone architectural piers (beveled feel cleanly framed at each corner!)
    const pierW = Math.min(1.35, s.len * 0.22);
    for (const ps of [pierW / 2, s.len - pierW / 2]) {
      const px = s.ax + ((s.bx - s.ax) * ps) / s.len + s.nx * 0.05;
      const pz = s.az + ((s.bz - s.az) * ps) / s.len + s.nz * 0.05;
      const pierGeo = new BoxGeometry(pierW, Y1_1 - 0.62, 0.24);
      geos.push(pierGeo);
      const pm = new Mesh(pierGeo, mats.limestone);
      pm.position.set(px, (Y1_1 - 0.62) / 2 + 0.08, pz);
      pm.rotation.y = yaw;
      pm.castShadow = true;
      pm.receiveShadow = true;
      gL1.add(pm);
    }

    const gStart = pierW;
    const gEnd = s.len - pierW;
    const gSpan = gEnd - gStart;
    if (gSpan > 0.6) {
      const mx = s.ax + ((s.bx - s.ax) * (gStart + gEnd) * 0.5) / s.len + s.nx * 0.02;
      const mz = s.az + ((s.bz - s.az) * (gStart + gEnd) * 0.5) / s.len + s.nz * 0.02;
      glassPanels.push({ x: mx, y: (Y1_1 - 0.62 + 0.16) / 2, z: mz, yaw, w: gSpan, h: Y1_1 - 0.78 });
      // Clinical lower frosted privacy band on side & rear bays (leave central entrances full crystal clear)
      const isEntrance =
        (s.nx > 0.7 && Math.abs((s.az + s.bz) / 2 + 0.5) < 4.5) ||
        (s.nx < -0.7 && s.ax < -7.5 && s.ax > -8.5 && Math.min(s.az, s.bz) < 1.8 && Math.max(s.az, s.bz) > -6.0);
      if (!isEntrance) {
        glassPanels.push({ x: mx + s.nx * 0.015, y: 0.6, z: mz + s.nz * 0.015, yaw, w: gSpan - 0.06, h: 0.86, frit: true });
      }
      // Silver aluminum vertical mullions + horizontal transom bar
      const mCount = Math.max(2, Math.floor(gSpan / 1.45));
      for (let i = 0; i <= mCount; i++) {
        const ms = gStart + (gSpan * i) / mCount;
        const mpx = s.ax + ((s.bx - s.ax) * ms) / s.len + s.nx * 0.045;
        const mpz = s.az + ((s.bz - s.az) * ms) / s.len + s.nz * 0.045;
        l1Mullions.add(mpx, (Y1_1 - 0.54) / 2, mpz, yaw, 0.06, Y1_1 - 0.66, 0.14);
      }
      // Low stone ground-edge planter along long segments clear of main entrance doors
      if (s.len > 6 && !isEntrance) {
        const qx = s.ax + ((s.bx - s.ax) * 0.5) / 1 + s.nx * 0.36;
        const qz = s.az + ((s.bz - s.az) * 0.5) / 1 + s.nz * 0.36;
        l1Planters.add(qx, 0.21, qz, yaw, Math.min(4.8, gSpan * 0.42), 0.42, 0.46);
        for (let k = -2; k <= 2; k++) {
          const offset = k * 0.78;
          const ox = qx + ((s.bx - s.ax) / s.len) * offset;
          const oz = qz + ((s.bz - s.az) / s.len) * offset;
          (k % 2 === 0 ? l1ShrubsA : l1ShrubsB).add(ox, 0.56, oz, yaw + k * 0.4, 0.64, 0.42 + (k % 2) * 0.14, 0.38);
        }
      }
    }
  }

  // Sculpted Entrance Canopies, Vestibule & 3D Dental Cross Emblem + DENTAL CLINIC signage
  // West Main Plaza Canopy (covers z in [-4.5 .. +1.5], projecting to x = -13.6 clear of plaza walkways)
  const wCanopy = new Group();
  wCanopy.name = "L1_WestEntranceCanopy";
  const wcDeckGeo = new BoxGeometry(5.6, 0.24, 6.4);
  geos.push(wcDeckGeo);
  const wcDeck = new Mesh(wcDeckGeo, mats.obsidianAlum);
  wcDeck.position.set(xN_W - 2.8, 3.55, -1.5);
  wcDeck.castShadow = true;
  wCanopy.add(wcDeck);
  const wcTrimGeo = new BoxGeometry(5.68, 0.07, 6.48);
  geos.push(wcTrimGeo);
  const wcTrim = new Mesh(wcTrimGeo, mats.silverAlum);
  wcTrim.position.set(xN_W - 2.8, 3.66, -1.5);
  wCanopy.add(wcTrim);
  const wcGlassGeo = new PlaneGeometry(5.0, 5.6);
  geos.push(wcGlassGeo);
  const wcGlass = new Mesh(wcGlassGeo, mats.curtainGlass);
  wcGlass.position.set(xN_W - 2.8, 3.71, -1.5);
  wcGlass.rotation.x = -Math.PI / 2;
  wCanopy.add(wcGlass);
  // Two diagonal stainless tension tie-rods anchoring leading outer canopy corners to L2 frame
  const rodGeo = new BoxGeometry(5.85, 0.06, 0.06);
  geos.push(rodGeo);
  for (const rz of [-4.4, 1.4]) {
    const rod = new Mesh(rodGeo, mats.silverAlum);
    rod.position.set(xN_W - 2.75, 4.22, rz);
    rod.rotation.z = 0.19;
    wCanopy.add(rod);
    l1Spots.add(xN_W - 4.8, 3.42, rz + (rz < 0 ? 1.1 : -1.1), 0);
  }
  // Double glass entrance doors & sleek frameless glazed vestibule
  const vestGlassGeo = new BoxGeometry(1.6, 3.1, 0.05);
  geos.push(vestGlassGeo);
  for (const vz of [-3.1, 0.1]) {
    const sideV = new Mesh(vestGlassGeo, mats.curtainGlass);
    sideV.position.set(xN_W - 0.8, 1.55, vz);
    wCanopy.add(sideV);
  }
  gL1.add(wCanopy);

  // Dental Cross 3D Emblem (left of West entrance @ z=-5.6 & left of East Atrium entrance @ z=+2.8)
  const crossW = buildDentalCrossEmblem(mats.silverAlum, signageTracker);
  crossW.position.set(xN_W - 0.16, 2.35, -6.2);
  crossW.rotation.y = -Math.PI / 2;
  gL1.add(crossW);

  const crossE = buildDentalCrossEmblem(mats.silverAlum, signageTracker);
  crossE.position.set(xE_Atrium + 0.16, 2.35, 2.65);
  crossE.rotation.y = Math.PI / 2;
  gL1.add(crossE);

  // East Showcase Atrium Canopy Brow (projects safely to x = +2.42 clear of East Pool at +2.80!)
  const ecGeo = new BoxGeometry(1.3, 0.22, 5.8);
  geos.push(ecGeo);
  const ecBrow = new Mesh(ecGeo, mats.obsidianAlum);
  ecBrow.position.set(xE_Atrium + 0.65, 3.15, -0.5);
  ecBrow.castShadow = true;
  gL1.add(ecBrow);

  // L1 DENTAL CLINIC Signage (East Atrium & West Main Canopy outer brow)
  const l1SignE = buildArchitecturalSign(
    {
      name: "Sign_L1_DentalClinic_East",
      text: "DENTAL CLINIC",
      width: 5.4,
      height: 0.64,
      letterColor: "#ffffff",
      emissiveColor: 0xe6f8ff,
      haloColor: "#bdefff",
      frameMat: mats.obsidianAlum,
      trimMat: mats.silverAlum,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l1SignE.position.set(xE_Atrium + 0.12, Y1_1 - 0.34, -0.5);
  l1SignE.rotation.y = Math.PI / 2;
  gL1.add(l1SignE);

  const l1SignW = buildArchitecturalSign(
    {
      name: "Sign_L1_DentalClinic_West",
      text: "DENTAL CLINIC",
      width: 5.2,
      height: 0.62,
      letterColor: "#ffffff",
      emissiveColor: 0xe6f8ff,
      haloColor: "#bdefff",
      frameMat: mats.obsidianAlum,
      trimMat: mats.silverAlum,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l1SignW.position.set(xN_W - 5.62, 3.55, -1.5);
  l1SignW.rotation.y = -Math.PI / 2;
  gL1.add(l1SignW);

  root.add(gL1);

  // =========================================================================
  // 3. LEVEL 2 — POSITIVE AGENCY (Dark Steel Frame Bays, Cedar Louvers & Planters)
  // =========================================================================
  const gL2 = new Group();
  gL2.name = "L2_PositiveAgency";
  const hL2 = Y2_1 - Y1_1;
  // Bold dark architectural steel lower & upper frame spandrel ribbons
  gL2.add(buildRingExtrude(FOOTPRINT_2D, 0.14, -0.18, Y1_1, Y1_1 + 0.36, mats.obsidianAlum, geos));
  gL2.add(buildRingExtrude(FOOTPRINT_2D, 0.14, -0.18, Y2_1 - 0.54, Y2_1, mats.obsidianAlum, geos));

  for (let si = 0; si < baseSegs.length; si++) {
    const s = baseSegs[si];
    const yaw = yawForNormal(s.nx, s.nz);
    const bayCount = Math.max(1, Math.round(s.len / 6.2));
    for (let bi = 0; bi <= bayCount; bi++) {
      const bs = (s.len * bi) / bayCount;
      const px = s.ax + ((s.bx - s.ax) * bs) / s.len + s.nx * 0.1;
      const pz = s.az + ((s.bz - s.az) * bs) / s.len + s.nz * 0.1;
      l2Piers.add(px, Y1_1 + hL2 / 2, pz, yaw, 0.26, hL2 - 0.04, 0.24);
    }
    for (let bi = 0; bi < bayCount; bi++) {
      const sa = (s.len * bi) / bayCount + 0.16;
      const sb = (s.len * (bi + 1)) / bayCount - 0.16;
      const bLen = sb - sa;
      if (bLen < 0.8) continue;
      const mx = s.ax + ((s.bx - s.ax) * (sa + sb) * 0.5) / s.len + s.nx * 0.02;
      const mz = s.az + ((s.bz - s.az) * (sa + sb) * 0.5) / s.len + s.nz * 0.02;
      glassPanels.push({ x: mx, y: Y1_1 + hL2 / 2, z: mz, yaw, w: bLen, h: hL2 - 0.72 });

      // Alternate between angled natural-cedar louver screens and open studio windows with cascading planters!
      const isCentralSignBay =
        (s.nx > 0.7 && Math.abs((s.az + s.bz) / 2 + 0.5) < 4.5) ||
        (s.nx < -0.7 && Math.abs((s.az + s.bz) / 2 + 12) < 9 && bi === 1);
      if ((bi + si) % 2 === 0 && !isCentralSignBay) {
        const louverCount = Math.max(3, Math.floor(bLen / 0.34));
        for (let li = 1; li < louverCount; li++) {
          const ls = sa + (bLen * li) / louverCount;
          const lx = s.ax + ((s.bx - s.ax) * ls) / s.len + s.nx * 0.18;
          const lz = s.az + ((s.bz - s.az) * ls) / s.len + s.nz * 0.18;
          l2CedarLouvers.addYawTiltY(lx, Y1_1 + hL2 / 2 - 0.06, lz, yaw + 0.42, 0.055, hL2 - 0.82, 0.16);
        }
      } else {
        // Cascading green botanical planter box along window sill
        const qx = mx + s.nx * 0.24;
        const qz = mz + s.nz * 0.24;
        const pw = Math.min(3.6, bLen * 0.82);
        l2PlanterBoxes.add(qx, Y1_1 + 0.44, qz, yaw, pw, 0.36, 0.38);
        const fCount = Math.max(3, Math.floor(pw / 0.55));
        for (let fi = 0; fi < fCount; fi++) {
          const t = (fi + 0.5) / fCount - 0.5;
          const ox = qx + ((s.bx - s.ax) / s.len) * t * (pw - 0.35);
          const oz = qz + ((s.bz - s.az) / s.len) * t * (pw - 0.35);
          (fi % 2 === 0 ? l2FoliageA : l2FoliageB).add(ox, Y1_1 + 0.74, oz, yaw + fi * 0.6, 0.52, 0.4 + (fi % 2) * 0.16, 0.38);
        }
      }
    }
  }

  // L2 POSITIVE AGENCY Signage (East Atrium & West Arrival North-West Wing, sized cleanly for 15 chars!)
  const l2SignE = buildArchitecturalSign(
    {
      name: "Sign_L2_PositiveAgency_East",
      text: "POSITIVE AGENCY",
      width: 7.4,
      height: 0.58,
      letterColor: "#fff8ee",
      emissiveColor: 0xffe2be,
      haloColor: "#ffd29d",
      frameMat: mats.obsidianAlum,
      trimMat: mats.cedar,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l2SignE.position.set(xE_Atrium + 0.36, Y2_1 - 0.5, -0.5);
  l2SignE.rotation.y = Math.PI / 2;
  gL2.add(l2SignE);

  const l2SignW = buildArchitecturalSign(
    {
      name: "Sign_L2_PositiveAgency_West",
      text: "POSITIVE AGENCY",
      width: 7.4,
      height: 0.58,
      letterColor: "#fff8ee",
      emissiveColor: 0xffe2be,
      haloColor: "#ffd29d",
      frameMat: mats.obsidianAlum,
      trimMat: mats.cedar,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l2SignW.position.set(xN_W - 0.2, Y2_1 - 0.48, -11.5);
  l2SignW.rotation.y = -Math.PI / 2;
  gL2.add(l2SignW);

  root.add(gL2);

  // =========================================================================
  // 4. LEVEL 3 — DOMOLUX (+1.10m CANTILEVERED HERO EXOSKELETON, LEDS & FLAGSHIP SIGN)
  // =========================================================================
  const gL3 = new Group();
  gL3.name = "L3_Domolux_Cantilever";
  const CANT = 1.1; // +1.10m dramatic outward structural cantilever!
  const hL3 = Y3_1 - Y2_1;

  // Lower Cantilevered Horizontal Horizon Ribbon + Smoked-Oak Soffit Underside + Champagne LED Rim Blade
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT, 0.02, Y2_1, Y2_1 + 0.12, mats.smokedOak, geos));
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT + 0.04, 0.0, Y2_1 + 0.12, Y2_1 + 0.48, mats.obsidianAlum, geos));
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT + 0.065, CANT - 0.02, Y2_1 + 0.24, Y2_1 + 0.285, mats.ledWarmBlade, geos));

  // Upper Cantilevered Aerodynamic Horizon Brow + Smoked-Oak Soffit + Continuous LED Blade
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT, 0.02, Y3_1 - 0.46, Y3_1 - 0.34, mats.smokedOak, geos));
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT + 0.04, -0.06, Y3_1 - 0.34, Y3_1 + 0.08, mats.obsidianAlum, geos));
  gL3.add(buildRingExtrude(FOOTPRINT_2D, CANT + 0.065, CANT - 0.02, Y3_1 - 0.12, Y3_1 - 0.075, mats.ledWarmBlade, geos));

  // Corner champagne-bronze vertical accent collars wrapping the cantilevered wing silhouette
  const cantPoly = offsetOrthoPolygon(FOOTPRINT_2D, CANT * 0.94);
  const cantSegs = segmentsFromPoly(cantPoly);
  for (const s of cantSegs) {
    const yaw = yawForNormal(s.nx, s.nz);
    const mx = (s.ax + s.bx) / 2;
    const mz = (s.az + s.bz) / 2;
    glassPanels.push({ x: mx, y: Y2_1 + hL3 / 2, z: mz, yaw, w: s.len, h: hL3 - 0.72 });

    const mStep = 2.4;
    const mCount = Math.max(1, Math.floor(s.len / mStep));
    for (let i = 0; i <= mCount; i++) {
      const ms = (s.len * i) / mCount;
      const px = s.ax + ((s.bx - s.ax) * ms) / s.len + s.nx * 0.03;
      const pz = s.az + ((s.bz - s.az) * ms) / s.len + s.nz * 0.03;
      l3Mullions.add(px, Y2_1 + hL3 / 2, pz, yaw, 0.045, hL3 - 0.74, 0.12);
      if (i > 0 && i < mCount && i % 2 === 0) {
        l3BronzeKnife.add(px + s.nx * 0.06, Y2_1 + hL3 / 2, pz + s.nz * 0.06, yaw, 0.038, hL3 - 0.78, 0.16);
      }
    }
  }

  // Flagship Oversized DOMOLUX 4096x1024 Backlit Architectural Signage (East Hero, West Plaza, North & South Crowns)
  const heroEastX = xE_Atrium + CANT + 0.08;
  const l3SignE = buildArchitecturalSign(
    {
      name: "Sign_L3_DOMOLUX_EastHero",
      text: "DOMOLUX",
      width: 10.6,
      height: 1.48,
      letterColor: "#fff4d8",
      emissiveColor: 0xffe4aa,
      haloColor: "#ffd48a",
      frameMat: mats.obsidianAlum,
      trimMat: mats.champagneBronze,
      hiRes: true,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l3SignE.position.set(heroEastX, Y2_1 + hL3 * 0.56, -0.5);
  l3SignE.rotation.y = Math.PI / 2;
  gL3.add(l3SignE);

  const heroWestX = xN_W - CANT - 0.08;
  const l3SignW = buildArchitecturalSign(
    {
      name: "Sign_L3_DOMOLUX_WestHero",
      text: "DOMOLUX",
      width: 9.8,
      height: 1.38,
      letterColor: "#fff4d8",
      emissiveColor: 0xffe4aa,
      haloColor: "#ffd48a",
      frameMat: mats.obsidianAlum,
      trimMat: mats.champagneBronze,
      hiRes: true,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l3SignW.position.set(heroWestX, Y2_1 + hL3 * 0.56, -6.8);
  l3SignW.rotation.y = -Math.PI / 2;
  gL3.add(l3SignW);

  const l3SignN = buildArchitecturalSign(
    {
      name: "Sign_L3_DOMOLUX_North",
      text: "DOMOLUX",
      width: 7.4,
      height: 1.05,
      letterColor: "#fff4d8",
      emissiveColor: 0xffe4aa,
      haloColor: "#ffd48a",
      frameMat: mats.obsidianAlum,
      trimMat: mats.champagneBronze,
      hiRes: true,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l3SignN.position.set((xN_W + xE) / 2, Y3_1 - 0.16, zN - CANT - 0.08);
  l3SignN.rotation.y = Math.PI;
  gL3.add(l3SignN);

  const l3SignS = buildArchitecturalSign(
    {
      name: "Sign_L3_DOMOLUX_South",
      text: "DOMOLUX",
      width: 8.6,
      height: 1.12,
      letterColor: "#fff4d8",
      emissiveColor: 0xffe4aa,
      haloColor: "#ffd48a",
      frameMat: mats.obsidianAlum,
      trimMat: mats.champagneBronze,
      hiRes: true,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l3SignS.position.set((xS_W + xE) / 2, Y3_1 - 0.16, zS + CANT + 0.08);
  gL3.add(l3SignS);

  root.add(gL3);

  // =========================================================================
  // 5. LEVEL 4 — LAW FIRM (Stepped-Back Dark Zinc & Bronze Executive, ZERO Pillars)
  // =========================================================================
  const gL4 = new Group();
  gL4.name = "L4_LawFirm";
  const hL4 = Y4_1 - Y3_1;
  gL4.add(buildRingExtrude(FOOTPRINT_2D, 0.06, -0.18, Y3_1, Y3_1 + 0.34, mats.darkZinc, geos));
  // Executive bronze & zinc overhanging top cornice with warm soffit wash spots
  gL4.add(buildRingExtrude(FOOTPRINT_2D, 0.42, -0.12, Y4_1 - 0.56, Y4_1 + 0.06, mats.darkZinc, geos));
  gL4.add(buildRingExtrude(FOOTPRINT_2D, 0.46, 0.34, Y4_1 - 0.12, Y4_1 + 0.08, mats.champagneBronze, geos));

  for (const s of baseSegs) {
    const yaw = yawForNormal(s.nx, s.nz);
    const pierW = Math.min(1.4, s.len * 0.18);
    // Crisp dark architectural zinc corner/bay piers (ZERO round/Greek pillars!)
    const pierCount = Math.max(1, Math.floor(s.len / 7.5));
    for (let pi = 0; pi <= pierCount; pi++) {
      const ps = (s.len * pi) / pierCount;
      const px = s.ax + ((s.bx - s.ax) * ps) / s.len + s.nx * 0.04;
      const pz = s.az + ((s.bz - s.az) * ps) / s.len + s.nz * 0.04;
      l4ZincPiers.add(px, Y3_1 + hL4 / 2, pz, yaw, pierW * 0.72, hL4 - 0.38, 0.2);
    }
    const mx = (s.ax + s.bx) / 2 + s.nx * 0.01;
    const mz = (s.az + s.bz) / 2 + s.nz * 0.01;
    glassPanels.push({ x: mx, y: Y3_1 + hL4 / 2, z: mz, yaw, w: Math.max(0.5, s.len - pierW * 0.8), h: hL4 - 0.8 });

    // Slim brushed-bronze executive mullions + 0.04m vertical bronze micro-fins + cornice wash spots
    const mCount = Math.max(2, Math.floor(s.len / 1.55));
    for (let i = 1; i < mCount; i++) {
      const ms = (s.len * i) / mCount;
      const px = s.ax + ((s.bx - s.ax) * ms) / s.len + s.nx * 0.05;
      const pz = s.az + ((s.bz - s.az) * ms) / s.len + s.nz * 0.05;
      l4BronzeMullions.add(px, Y3_1 + hL4 / 2, pz, yaw, 0.05, hL4 - 0.82, 0.12);
      if (i % 2 === 0) {
        l4MicroFins.add(px + s.nx * 0.09, Y3_1 + hL4 / 2, pz + s.nz * 0.09, yaw, 0.036, hL4 - 0.82, 0.18);
      }
      if (i % 3 === 0) {
        l4WashSpots.add(px + s.nx * 0.24, Y4_1 - 0.58, pz + s.nz * 0.24, yaw);
      }
    }
  }

  // L4 LAW FIRM Executive Illuminated Signage aligned along central signage axis
  const l4SignE = buildArchitecturalSign(
    {
      name: "Sign_L4_LawFirm_East",
      text: "LAW FIRM",
      width: 5.0,
      height: 0.68,
      letterColor: "#fff2d4",
      emissiveColor: 0xffe0a8,
      haloColor: "#ffd28a",
      frameMat: mats.darkZinc,
      trimMat: mats.champagneBronze,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l4SignE.position.set(xE_Atrium + 0.48, Y4_1 - 0.28, -0.5);
  l4SignE.rotation.y = Math.PI / 2;
  gL4.add(l4SignE);

  const l4SignW = buildArchitecturalSign(
    {
      name: "Sign_L4_LawFirm_West",
      text: "LAW FIRM",
      width: 5.0,
      height: 0.68,
      letterColor: "#fff2d4",
      emissiveColor: 0xffe0a8,
      haloColor: "#ffd28a",
      frameMat: mats.darkZinc,
      trimMat: mats.champagneBronze,
      anisotropy: maxAnisotropy,
    },
    signageTracker,
  );
  l4SignW.position.set(xN_W - 0.48, Y4_1 - 0.28, -6.8);
  l4SignW.rotation.y = -Math.PI / 2;
  gL4.add(l4SignW);

  root.add(gL4);

  // =========================================================================
  // 6. LEVEL 5 — ROOFTOP CROWN (Glass Balustrades, Pergolas, Pavilion & MEP Screen)
  // =========================================================================
  const gL5 = new Group();
  gL5.name = "L5_RooftopCrown";
  // Full perimeter brushed-silver balustrade base channel + top handrail + 1.15m laminated glass
  gL5.add(buildRingExtrude(FOOTPRINT_2D, 0.04, -0.14, Y4_1 + 0.06, Y4_1 + 0.2, mats.silverAlum, geos));
  gL5.add(buildRingExtrude(FOOTPRINT_2D, -0.02, -0.06, Y4_1 + 1.18, Y4_1 + 1.24, mats.silverAlum, geos));
  for (const s of baseSegs) {
    const yaw = yawForNormal(s.nx, s.nz);
    const mx = (s.ax + s.bx) / 2 - s.nx * 0.04;
    const mz = (s.az + s.bz) / 2 - s.nz * 0.04;
    const rGlassGeo = new PlaneGeometry(s.len, 1.0);
    geos.push(rGlassGeo);
    const rGlass = new Mesh(rGlassGeo, mats.balustradeGlass);
    rGlass.position.set(mx, Y4_1 + 0.69, mz);
    rGlass.rotation.y = yaw;
    rGlass.renderOrder = 4;
    gL5.add(rGlass);
  }

  // North & South Honey-Timber Rooftop Pergolas (with double headers, posts & instanced louvers)
  const pergolaSlats = new InstanceCollector();
  for (const [px0, px1, pz0, pz1] of [
    [-7.25, -0.35, -23.55, -14.45],
    [-7.25, -0.35, 14.95, 24.55],
  ] as [number, number, number, number][]) {
    const pw = px1 - px0;
    const pd = pz1 - pz0;
    const cx = (px0 + px1) / 2;
    const cz = (pz0 + pz1) / 2;
    const beamH = Y4_1 + 2.75;
    // 4 posts
    const postGeo = new BoxGeometry(0.16, 2.75, 0.16);
    geos.push(postGeo);
    for (const bx of [px0 + 0.12, px1 - 0.12]) {
      for (const bz of [pz0 + 0.12, pz1 - 0.12]) {
        const post = new Mesh(postGeo, mats.obsidianAlum);
        post.position.set(bx, Y4_1 + 1.38, bz);
        post.castShadow = true;
        gL5.add(post);
      }
    }
    // Perimeter double-beam headers
    const beamXGeo = new BoxGeometry(pw + 0.24, 0.24, 0.18);
    const beamZGeo = new BoxGeometry(0.18, 0.24, pd + 0.24);
    geos.push(beamXGeo, beamZGeo);
    for (const bz of [pz0, pz1]) {
      const b = new Mesh(beamXGeo, mats.obsidianAlum);
      b.position.set(cx, beamH, bz);
      gL5.add(b);
    }
    for (const bx of [px0, px1]) {
      const b = new Mesh(beamZGeo, mats.obsidianAlum);
      b.position.set(bx, beamH, cz);
      gL5.add(b);
    }
    for (let z = pz0 + 0.35; z <= pz1 - 0.35; z += 0.46) {
      pergolaSlats.add(cx, beamH + 0.04, z, 0, pw - 0.2, 0.12, 0.07);
    }
  }
  const pergolaSlatGeo = new BoxGeometry(1, 1, 1);
  const pMesh = pergolaSlats.build(pergolaSlatGeo, mats.cedar, "L5_PergolaSlats", geos);
  if (pMesh) gL5.add(pMesh);

  // Central Modern Dark-Metal & Glass Rooftop Sky Pavilion with warm illuminated core + cantilevered lid
  const pavCoreGeo = new BoxGeometry(7.2, 2.35, 7.6);
  const pavLidGeo = new BoxGeometry(8.9, 0.34, 9.2);
  const pavGlassGeo = new BoxGeometry(8.1, 2.38, 8.5);
  geos.push(pavCoreGeo, pavLidGeo, pavGlassGeo);
  const pavCore = new Mesh(pavCoreGeo, mats.interiorDepth);
  pavCore.position.set(-3.7, Y4_1 + 1.25, -0.5);
  gL5.add(pavCore);
  const pavGlass = new Mesh(pavGlassGeo, mats.curtainGlass);
  pavGlass.position.set(-3.6, Y4_1 + 1.28, -0.5);
  pavGlass.renderOrder = 3;
  gL5.add(pavGlass);
  const pavLid = new Mesh(pavLidGeo, mats.obsidianAlum);
  pavLid.position.set(-3.6, Y4_1 + 2.65, -0.5);
  pavLid.castShadow = true;
  gL5.add(pavLid);

  // Louvered MEP enclosure (West rooftop bay, z=2.0..10.4, x=-14.8..-8.2) with dark equipment core & corner posts
  const mepCoreGeo = new BoxGeometry(5.8, 1.85, 7.6);
  const mepPostGeo = new BoxGeometry(0.18, 2.3, 0.18);
  geos.push(mepCoreGeo, mepPostGeo);
  const mepCore = new Mesh(mepCoreGeo, mats.darkZinc);
  mepCore.position.set(-11.5, Y4_1 + 1.0, 6.2);
  mepCore.castShadow = true;
  gL5.add(mepCore);
  for (const [mx, mz] of [
    [-14.8, 2.0],
    [-8.2, 2.0],
    [-14.8, 10.4],
    [-8.2, 10.4],
  ]) {
    const mp = new Mesh(mepPostGeo, mats.obsidianAlum);
    mp.position.set(mx, Y4_1 + 1.22, mz);
    mp.castShadow = true;
    gL5.add(mp);
  }
  const mepScreenSlats = new InstanceCollector();
  for (let i = 0; i < 9; i++) {
    const ly = Y4_1 + 0.35 + i * 0.24;
    mepScreenSlats.add(-11.5, ly, 2.0, 0, 6.6, 0.1, 0.06);
    mepScreenSlats.add(-11.5, ly, 10.4, 0, 6.6, 0.1, 0.06);
    mepScreenSlats.add(-14.8, ly, 6.2, Math.PI / 2, 8.4, 0.1, 0.06);
    mepScreenSlats.add(-8.2, ly, 6.2, Math.PI / 2, 8.4, 0.1, 0.06);
  }
  const mMesh = mepScreenSlats.build(new BoxGeometry(1, 1, 1), mats.darkZinc, "L5_MEPLouverScreen", geos);
  if (mMesh) gL5.add(mMesh);

  // Corner sculpted rooftop planters
  const roofPlanterGeo = new BoxGeometry(1.1, 0.52, 1.1);
  const roofCrownGeo = new BoxGeometry(1.0, 1.35, 1.0);
  geos.push(roofPlanterGeo, roofCrownGeo);
  for (const [tx, tz] of [
    [-7.1, -25.1],
    [-0.4, -25.1],
    [-13.8, 28.1],
    [-0.4, 28.1],
  ]) {
    const pot = new Mesh(roofPlanterGeo, mats.obsidianAlum);
    pot.position.set(tx, Y4_1 + 0.32, tz);
    gL5.add(pot);
    const tree = new Mesh(roofCrownGeo, mats.foliageLight);
    tree.position.set(tx, Y4_1 + 1.25, tz);
    tree.castShadow = true;
    gL5.add(tree);
  }

  root.add(gL5);

  // =========================================================================
  // 7. ATTACH ALL INSTANCED ARCHITECTURAL DETAILS & MERGED CURTAIN GLASS GROUP
  // =========================================================================
  const unitBox = new BoxGeometry(1, 1, 1);
  const cylinderSpot = new BoxGeometry(0.14, 0.05, 0.14);
  const instancedSpecs: [InstanceCollector, BufferGeometry, Material, string, boolean][] = [
    [l1Mullions, new BoxGeometry(1, 1, 1), mats.silverAlum, "L1_SilverMullions", true],
    [l1Planters, new BoxGeometry(1, 1, 1), mats.limestone, "L1_GroundPlanters", true],
    [l1ShrubsA, new BoxGeometry(1, 1, 1), mats.foliageDark, "L1_ShrubsDark", true],
    [l1ShrubsB, new BoxGeometry(1, 1, 1), mats.foliageLight, "L1_ShrubsLight", true],
    [l1Spots, cylinderSpot, mats.ledWarmBlade, "L1_SoffitDownlights", false],
    [l2Piers, unitBox, mats.obsidianAlum, "L2_SteelFrameBays", true],
    [l2CedarLouvers, new BoxGeometry(1, 1, 1), mats.cedar, "L2_CedarLouvers", true],
    [l2PlanterBoxes, new BoxGeometry(1, 1, 1), mats.planterMetal, "L2_PlanterTroughs", true],
    [l2FoliageA, new BoxGeometry(1, 1, 1), mats.foliageDark, "L2_PlanterFoliageDark", true],
    [l2FoliageB, new BoxGeometry(1, 1, 1), mats.foliageLight, "L2_PlanterFoliageLight", true],
    [l3Mullions, new BoxGeometry(1, 1, 1), mats.obsidianAlum, "L3_CurtainMullions", true],
    [l3BronzeKnife, new BoxGeometry(1, 1, 1), mats.champagneBronze, "L3_BronzeKnifeFins", true],
    [l4ZincPiers, new BoxGeometry(1, 1, 1), mats.darkZinc, "L4_ZincPiers", true],
    [l4BronzeMullions, new BoxGeometry(1, 1, 1), mats.champagneBronze, "L4_BronzeMullions", true],
    [l4MicroFins, new BoxGeometry(1, 1, 1), mats.champagneBronze, "L4_BronzeMicroFins", true],
    [l4WashSpots, new BoxGeometry(0.14, 0.04, 0.14), mats.ledWarmBlade, "L4_CorniceWashLights", false],
  ];
  for (const [col, geo, mat, name, cast] of instancedSpecs) {
    const m = col.build(geo, mat, name, geos, cast);
    if (m) root.add(m);
  }

  const gGlass = new Group();
  gGlass.name = "Glass_CurtainWalls";
  const unitPlane = new PlaneGeometry(1, 1);
  geos.push(unitPlane);
  for (const p of glassPanels) {
    const gm = new Mesh(unitPlane, p.frit ? mats.fritGlass : mats.curtainGlass);
    gm.position.set(p.x, p.y, p.z);
    gm.rotation.y = p.yaw;
    gm.scale.set(p.w, p.h, 1);
    gm.renderOrder = p.frit ? 3 : 2;
    gGlass.add(gm);
  }
  root.add(gGlass);

  // =========================================================================
  // 8. GROUND PLAZA 4-TENANT DIRECTORY TOTEM (Aligned on West Arrival Crescent)
  // =========================================================================
  const totem = buildGroundDirectoryTotem(mats.limestone, mats.obsidianAlum, mats.champagneBronze, maxAnisotropy, signageTracker);
  totem.position.set(-21.45, -0.06, -5.55);
  root.add(totem);

  return {
    group: root,
    setTwilight(factor: number) {
      mats.setTwilightFactor(factor);
      const t = Math.max(0, Math.min(1, factor));
      for (const sm of signageTracker.emissiveMats) {
        sm.emissiveIntensity = (sm.name.includes("DOMOLUX") ? 2.15 : 1.85) + t * 0.9;
      }
    },
    dispose() {
      const seen = new Set<Object3D>();
      root.traverse((o) => {
        if (seen.has(o)) return;
        seen.add(o);
      });
      for (const g of geos) g.dispose();
      for (const t of signageTracker.texs) t.dispose();
      for (const m of signageTracker.mats) m.dispose();
      mats.dispose();
    },
  };
}
