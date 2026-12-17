/**
 * Architectural Landmark Site & Landscape Composer.
 * Grounds the DOMOLUX headquarters on a sculpted podium plaza with reflecting pools,
 * cantilevered entrance canopy, monolith entry totem, executive & EV parking,
 * curated low-poly vehicles, multi-tiered biophilic landscaping, and night/day lighting.
 */

import { CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type BufferGeometry, type Material } from "three";
import type { Building, Vec2 } from "../model.ts";
import { ALWAYS, GeoBuffer, pushLoft, pushPrism, shade } from "./geo.ts";
import type { PresentationMaterialRegistry } from "./presentation-materials.ts";
import { pushExtrudedTenantSign, signReadAxis } from "./signage3d.ts";

export interface SiteLayerGroup {
  group: Group;
  /** Emissive glow materials whose brightness adapts between daylight and evening/twilight. */
  glowMaterials: MeshBasicMaterial[];
  /** CanvasTexture signage planes disposed cleanly when rebuilding. */
  extraTextures: CanvasTexture[];
  /** Dedicated materials retired cleanly on rebuild/dispose. */
  extraMaterials: Material[];
}

export interface SiteBounds {
  bx0: number;
  bx1: number;
  bz0: number;
  bz1: number;
  sx0: number;
  sx1: number;
  sz0: number;
  sz1: number;
}

function rect(x0: number, z0: number, x1: number, z1: number): Vec2[] {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
}

function box(buf: GeoBuffer, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, side: number, top = side, bottom = false): void {
  if (x1 <= x0 + 1e-4 || z1 <= z0 + 1e-4 || y1 <= y0 + 1e-4) return;
  pushPrism(buf, rect(x0, z0, x1, z1), y0, y1, side, top, { aoFrom: y0, bottom });
}

function pushRotatedBox(buf: GeoBuffer, cx: number, cz: number, w: number, d: number, rotRad: number, y0: number, y1: number, side: number, top = side, bottom = false): void {
  const hw = w / 2;
  const hd = d / 2;
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  const pts: Vec2[] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ].map(([lx, lz]): Vec2 => [cx + lx * cos - lz * sin, cz + lx * sin + lz * cos]);
  pushPrism(buf, pts, y0, y1, side, top, { aoFrom: y0, bottom });
}

function discPoly(cx: number, cz: number, rx: number, rz: number, n = 10, seed = 0): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const jitter = seed ? 0.86 + 0.24 * Math.sin(i * 2.7 + seed) : 1;
    pts.push([cx + Math.cos(a) * rx * jitter, cz + Math.sin(a) * rz * jitter]);
  }
  return pts;
}

function pushTaperedCrownLobe(buf: GeoBuffer, cx: number, cz: number, rx0: number, rz0: number, rx1: number, rz1: number, y0: number, y1: number, colSide: number, colTop: number, seed: number): void {
  const n = 10;
  const ring = (rx: number, rz: number, scale: number): Vec2[] => {
    const pts: Vec2[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wav = 0.88 + 0.2 * Math.sin(i * 2.3 + seed);
      pts.push([cx + Math.cos(a) * rx * scale * wav, cz + Math.sin(a) * rz * scale * wav]);
    }
    return pts;
  };
  const yMid = y0 + (y1 - y0) * 0.45;
  const base = ring(rx0, rz0, 0.72);
  const belly = ring(rx0, rz0, 1.04);
  const crown = ring(rx1, rz1, 0.56);
  // 10-gon tapered loft chunks by breaking into 4-vertex quad fan segments? No, pushLoft expects 4 vertices!
  // Build clean 10-sided tapered conic frustum slices directly into GeoBuffer:
  const loftRing = (lo: Vec2[], hi: Vec2[], ya: number, yb: number, sideHex: number, topHex: number | null) => {
    const kLo = 0.72;
    const kHi = 1.02;
    for (let i = 0; i < n; i++) {
      const a = lo[i];
      const b = lo[(i + 1) % n];
      const A = hi[i];
      const B = hi[(i + 1) % n];
      const dir = 0.84 + 0.22 * Math.sin((i / n) * Math.PI * 2 + 0.6);
      const cLo = shade(sideHex, kLo * dir);
      const cHi = shade(sideHex, kHi * dir);
      buf.tri([a[0], ya, a[1]], [A[0], yb, A[1]], [B[0], yb, B[1]], cLo, cHi, cHi);
      buf.tri([a[0], ya, a[1]], [B[0], yb, B[1]], [b[0], ya, b[1]], cLo, cHi, cLo);
    }
    if (topHex !== null) {
      const topC = new Color(topHex);
      const peakY = yb + (yb - ya) * 0.24;
      for (let i = 0; i < n; i++) {
        const A = hi[i];
        const B = hi[(i + 1) % n];
        buf.tri([cx, peakY, cz], [B[0], yb, B[1]], [A[0], yb, A[1]], topC);
      }
    }
  };
  loftRing(base, belly, y0, yMid, colSide, null);
  loftRing(belly, crown, yMid, y1, shade(colSide, 1.08).getHex(), colTop);
}

function pushTree(foliage: GeoBuffer, timber: GeoBuffer, x: number, z: number, height: number, spread: number, seed: number): void {
  const isCypress = Math.abs(Math.round(seed * 10)) % 5 === 2;
  const trunkH = isCypress ? height * 0.22 : height * 0.44;
  const rBase = Math.max(0.1, spread * 0.08);
  const rTop = rBase * 0.58;
  // Tapered sculptural trunk + two angled Y-branches on shade trees
  const trunkLower = discPoly(x, z, rBase, rBase, 8);
  pushPrism(timber, trunkLower, 0, trunkH * 0.55, 0x5c4634, 0x6a523e);
  const trunkUpper = discPoly(x, z, rTop, rTop, 8);
  pushPrism(timber, trunkUpper, trunkH * 0.5, trunkH + 0.35, 0x644d39, 0x6f5742);
  if (!isCypress) {
    pushLoft(timber, discPoly(x, z, rTop * 0.7, rTop * 0.7, 4), discPoly(x + spread * 0.16, z + spread * 0.1, rTop * 0.4, rTop * 0.4, 4), trunkH * 0.72, trunkH * 1.18, 0x5e4735, 0x6d5440);
    pushLoft(timber, discPoly(x, z, rTop * 0.7, rTop * 0.7, 4), discPoly(x - spread * 0.15, z - spread * 0.12, rTop * 0.4, rTop * 0.4, 4), trunkH * 0.78, trunkH * 1.15, 0x5e4735, 0x6d5440);
  }

  const leafTones = [0x4c7347, 0x5d8552, 0x3b5f39, 0x6a8d57, 0x315435];
  const primary = leafTones[Math.abs(Math.round(seed * 7)) % leafTones.length];
  const accent = leafTones[(Math.abs(Math.round(seed * 7)) + 1) % leafTones.length];
  const crownTop = leafTones[(Math.abs(Math.round(seed * 7)) + 3) % leafTones.length];

  if (isCypress) {
    // Tall slender architectural Mediterranean cypress
    pushTaperedCrownLobe(foliage, x, z, spread * 0.28, spread * 0.28, spread * 0.1, spread * 0.1, trunkH * 0.7, height * 0.96, 0x2e5135, 0x3b6642, seed);
    return;
  }

  const tiers = [
    { dx: 0, dz: 0, rx: spread * 0.54, rz: spread * 0.52, y0: trunkH * 0.78, y1: height * 0.76, col: primary, seed: seed + 1.1 },
    { dx: spread * 0.22 * Math.cos(seed), dz: spread * 0.22 * Math.sin(seed), rx: spread * 0.42, rz: spread * 0.39, y0: trunkH * 0.92, y1: height * 0.88, col: accent, seed: seed + 2.3 },
    { dx: -spread * 0.2 * Math.sin(seed * 1.4), dz: spread * 0.18 * Math.cos(seed * 1.2), rx: spread * 0.38, rz: spread * 0.41, y0: trunkH * 0.88, y1: height * 0.84, col: primary, seed: seed + 3.7 },
    { dx: spread * 0.05 * Math.cos(seed * 2), dz: -spread * 0.06 * Math.sin(seed), rx: spread * 0.34, rz: spread * 0.32, y0: height * 0.6, y1: height * 0.94, col: crownTop, seed: seed + 4.9 },
  ];
  for (const t of tiers) {
    pushTaperedCrownLobe(foliage, x + t.dx, z + t.dz, t.rx, t.rz, t.rx * 0.72, t.rz * 0.72, t.y0, t.y1, t.col, shade(t.col, 1.12).getHex(), t.seed);
  }
}

function pushBench(stone: GeoBuffer, timber: GeoBuffer, cx: number, cz: number, rotRad: number): void {
  const baseSide = 0xd6cfc3;
  const seatTop = 0xb88655;
  pushRotatedBox(stone, cx, cz, 2.2, 0.58, rotRad, -0.01, 0.36, baseSide, 0xe2dcd2);
  pushRotatedBox(timber, cx, cz, 2.1, 0.54, rotRad, 0.36, 0.44, 0x9c6e44, seatTop);
}

function pushBollard(metal: GeoBuffer, glow: GeoBuffer, x: number, z: number): void {
  box(metal, x - 0.09, z - 0.09, x + 0.09, z + 0.09, -0.01, 0.62, 0x222630, 0x2c313d);
  box(glow, x - 0.085, z - 0.085, x + 0.085, z + 0.085, 0.62, 0.74, 0xffd796, 0xffdfab);
  box(metal, x - 0.095, z - 0.095, x + 0.095, z + 0.095, 0.74, 0.82, 0x222630, 0xb89668);
}

function pushVehicle(vehicles: GeoBuffer, paving: GeoBuffer, metal: GeoBuffer, glow: GeoBuffer, cx: number, cz: number, rotRad: number, bodyColor: number, isSuv = false): void {
  const L = isSuv ? 4.55 : 4.45;
  const W = isSuv ? 1.88 : 1.82;
  const hLower = isSuv ? 0.86 : 0.76;
  const hCabin = isSuv ? 1.56 : 1.38;

  // Flush ground contact shadow oval at y = -0.056 (just above pavement -0.06)
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  const shadowPoly = discPoly(0, 0, W * 0.58, L * 0.54, 12).map(([lx, lz]): Vec2 => [cx + lx * cos - lz * sin, cz + lx * sin + lz * cos]);
  pushPrism(paving, shadowPoly, -0.06, -0.054, 0x101318, 0x101318);

  // Wheels resting on y = -0.055 .. 0.34
  const wheelOffsets: [number, number][] = [
    [-W * 0.44, -L * 0.31],
    [W * 0.44, -L * 0.31],
    [-W * 0.44, L * 0.31],
    [W * 0.44, L * 0.31],
  ];
  for (const [wx, wz] of wheelOffsets) {
    const gx = cx + wx * cos - wz * sin;
    const gz = cz + wx * sin + wz * cos;
    pushRotatedBox(paving, gx, gz, 0.24, 0.62, rotRad, -0.05, 0.52, 0x17191e, 0x1e2128);
    pushRotatedBox(metal, gx, gz, 0.26, 0.38, rotRad, 0.1, 0.38, 0xb6bcc6, 0xd0d6e0);
  }

  // Lower tapered aerodynamic chassis + sloped hood/rear + lofted A/C-pillar greenhouse!
  const rotPt = (lx: number, lz: number): Vec2 => [cx + lx * cos - lz * sin, cz + lx * sin + lz * cos];
  const rectRot = (hw: number, zBack: number, zFront: number): Vec2[] => [
    rotPt(-hw, zBack),
    rotPt(hw, zBack),
    rotPt(hw, zFront),
    rotPt(-hw, zFront),
  ];
  pushLoft(vehicles, rectRot(W * 0.48, -L * 0.48, L * 0.48), rectRot(W * 0.46, -L * 0.45, L * 0.45), 0.16, hLower, bodyColor, shade(bodyColor, 1.08).getHex());

  // Lofted tinted glass greenhouse with sloped windshield & fastback rear glass
  const gBack = isSuv ? -L * 0.41 : -L * 0.35;
  const gFront = L * 0.24;
  const rBack = isSuv ? -L * 0.35 : -L * 0.24;
  const rFront = L * 0.1;
  pushLoft(vehicles, rectRot(W * 0.42, gBack, gFront), rectRot(W * 0.36, rBack, rFront), hLower, hCabin - 0.05, 0x1b2838, 0x223347);
  pushLoft(vehicles, rectRot(W * 0.36, rBack, rFront), rectRot(W * 0.34, rBack + 0.06, rFront - 0.04), hCabin - 0.05, hCabin, bodyColor, shade(bodyColor, 1.12).getHex());

  // Headlight (+Z front in local) & taillight (-Z rear in local) bars
  const frontZ = cz + (L * 0.495) * cos;
  const frontX = cx - (L * 0.495) * sin;
  const rearZ = cz - (L * 0.495) * cos;
  const rearX = cx + (L * 0.495) * sin;
  pushRotatedBox(glow, frontX, frontZ, W * 0.72, 0.06, rotRad, 0.48, 0.58, 0xfff3d8, 0xfff6e5);
  pushRotatedBox(glow, rearX, rearZ, W * 0.74, 0.05, rotRad, 0.52, 0.6, 0xd94b3b, 0xff5a48);
}

function pushEvPedestal(metal: GeoBuffer, glow: GeoBuffer, cx: number, cz: number): void {
  box(metal, cx - 0.22, cz - 0.16, cx + 0.22, cz + 0.16, -0.05, 0.08, 0x3b4048, 0x4c525c);
  box(metal, cx - 0.14, cz - 0.1, cx + 0.14, cz + 0.1, 0.08, 1.38, 0x1d2129, 0x2c323e);
  box(metal, cx - 0.16, cz - 0.12, cx + 0.16, cz + 0.12, 1.38, 1.48, 0xb89668, 0xc9a87a);
  box(glow, cx - 0.15, cz - 0.11, cx + 0.15, cz + 0.11, 1.3, 1.37, 0x37e0a8, 0x4cf0bc);
}

export function createSignageTexture(title: string, subtitle: string, accentHex = "#d1af78"): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#161a22";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Brushed bronze hairline border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Minimalist architectural prism mark (geometry-derived brand emblem, clean lines)
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(48, 132);
  ctx.lineTo(48, 60);
  ctx.lineTo(86, 46);
  ctx.lineTo(124, 60);
  ctx.lineTo(124, 132);
  ctx.lineTo(110, 132);
  ctx.lineTo(110, 70);
  ctx.lineTo(86, 61);
  ctx.lineTo(62, 70);
  ctx.lineTo(62, 132);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.font = "700 48px 'Inter', 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 152, 84);

  ctx.fillStyle = accentHex;
  ctx.font = "600 15px 'Inter', 'Segoe UI', sans-serif";
  ctx.fillText(subtitle, 154, 128);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function createDirectoryTexture(
  entries: readonly { floor: string; tenant: string; accent: string }[],
  accentHex = "#d1af78",
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#12161f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "700 42px 'Inter', 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("DOMOLUX", 42, 68);

  ctx.fillStyle = accentHex;
  ctx.font = "600 16px 'Inter', 'Segoe UI', sans-serif";
  ctx.fillText("MULTI-TENANT HEADQUARTERS", 42, 108);

  ctx.fillStyle = accentHex;
  ctx.fillRect(42, 136, canvas.width - 84, 3);

  entries.forEach((e, idx) => {
    const y = 205 + idx * 116;
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.fillRect(42, y - 42, canvas.width - 84, 92);
    ctx.fillStyle = e.accent;
    ctx.fillRect(42, y - 42, 10, 92);

    ctx.fillStyle = e.accent;
    ctx.font = "700 26px 'Inter', 'Segoe UI', sans-serif";
    ctx.fillText(e.floor, 74, y + 4);

    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 32px 'Inter', 'Segoe UI', sans-serif";
    ctx.fillText(e.tenant, 152, y + 4);
  });

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function computeSiteBounds(b: Building): SiteBounds {
  const pts = b.floors.flatMap((f) => f.rooms.filter((r) => !r.outdoor).flatMap((r) => r.points));
  let bx0 = -15.03;
  let bx1 = 0.61;
  let bz0 = -26.38;
  let bz1 = 29.44;
  if (pts.length) {
    bx0 = Math.min(...pts.map((p) => p[0]));
    bx1 = Math.max(...pts.map((p) => p[0]));
    bz0 = Math.min(...pts.map((p) => p[1]));
    bz1 = Math.max(...pts.map((p) => p[1]));
  }
  return {
    bx0,
    bx1,
    bz0,
    bz1,
    sx0: bx0 - 22.5,
    sx1: bx1 + 29.5,
    sz0: bz0 - 14.5,
    sz1: bz1 + 14.5,
  };
}

/** Builds the physical site & landscape hierarchy around the ground floor (`y = 0`). */
export function buildLandmarkSiteGroup(
  building: Building,
  targetGroup: Group,
  registry: PresentationMaterialRegistry,
): SiteLayerGroup {
  const sb = computeSiteBounds(building);
  const stone = new GeoBuffer(true);
  const paving = new GeoBuffer(true);
  const metal = new GeoBuffer(true);
  const timber = new GeoBuffer(true);
  const foliage = new GeoBuffer(true);
  const vehicles = new GeoBuffer(true);
  const water = new GeoBuffer(true);
  const glow = new GeoBuffer(true);
  const arrivalStone = new GeoBuffer(true);
  const arrivalMetal = new GeoBuffer(true);
  const arrivalTimber = new GeoBuffer(true);
  const arrivalWater = new GeoBuffer(true);
  const arrivalGlow = new GeoBuffer(true);
  const glowMaterials: MeshBasicMaterial[] = [];
  const extraTextures: CanvasTexture[] = [];
  const extraMaterials: Material[] = [];

  // Reflecting pool coordinates (cut as holes cleanly out of the stone plinth deck!)
  const westPool: Vec2[] = rect(-19.8, -22.2, -9.8, -7.4);
  const eastPool: Vec2[] = rect(2.8, -18.0, 5.5, 14.5);

  // 1. Ground Meadow Base beneath the site (y = -0.26..-0.14) — completely below stone plinth & roads
  box(paving, sb.sx0, sb.sz0, sb.sx1, sb.sz1, -0.32, -0.13, 0x5f7d52, 0x6f915d, true);

  // Subtle architectural stone border kerbs framing the entire estate
  box(stone, sb.sx0, sb.sz0, sb.sx1, sb.sz0 + 0.45, -0.13, -0.02, 0xc4beb2, 0xd4cec2);
  box(stone, sb.sx0, sb.sz1 - 0.45, sb.sx1, sb.sz1, -0.13, -0.02, 0xc4beb2, 0xd4cec2);
  box(stone, sb.sx0, sb.sz0, sb.sx0 + 0.45, sb.sz1, -0.13, -0.02, 0xc4beb2, 0xd4cec2);
  box(stone, sb.sx1 - 0.45, sb.sz0, sb.sx1, sb.sz1, -0.13, -0.02, 0xc4beb2, 0xd4cec2);

  // 2. Sculpted Multi-Tier Architectural Podium / Plinth (y = -0.36..0.0, zero floating gaps!)
  // Lower dark basalt footing (steps outside building footprint + under plinth deck)
  box(stone, -20.8, -30.8, 7.6, 33.8, -0.38, -0.18, 0x262a33, 0x323744, true);
  // Shadow-reveal warm LED hairline under upper travertine terrace (-0.18..-0.15)
  box(glow, -20.5, -30.5, 7.3, 33.5, -0.18, -0.145, 0xffd18c, 0xffd18c);
  // Upper honed limestone & travertine terrace podium (-0.14..-0.015), cleanly cutting both reflecting pools
  pushPrism(stone, rect(-20.6, -30.6, 7.4, 33.6), -0.145, -0.015, 0xc8c0b2, 0xdfd8cc, {
    aoFrom: -0.145,
    holes: [westPool, eastPool],
  });

  // Geometric contrasting stone inlays (travertine bands along East Hero Promenade, keeping below room floor y=0)
  for (let z = -26; z <= 30; z += 4) {
    box(stone, 1.15, z, 2.55, z + 0.22, -0.014, -0.004, 0x9b9488, 0xaba396);
    box(stone, 5.75, z, 7.15, z + 0.22, -0.014, -0.004, 0x9b9488, 0xaba396);
  }
  // Stepped entry stair treads bridging the Arrival Apron (West Plaza) up onto the entrance vestibule
  box(stone, -22.2, -5.2, -20.6, 2.2, -0.06, -0.02, 0xc6beb0, 0xd8d1c4);
  box(glow, -22.24, -5.2, -22.18, 2.2, -0.055, -0.025, 0xffcf87, 0xffcf87);

  // 3. Signature Reflecting Pools (West Arrival Basin + East Hero Water Channel)
  for (const [x0, z0, x1, z1] of [
    [-19.8, -22.2, -9.8, -7.4],
    [2.8, -18.0, 5.5, 14.5],
  ]) {
    // Sunken dark-slate pool floor and inner wall lining
    box(stone, x0, z0, x1, z1, -0.2, -0.13, 0x16222c, 0x182b38);
    // Crisp honed limestone perimeter coping rims
    box(stone, x0 - 0.25, z0 - 0.25, x1 + 0.25, z0, -0.14, 0.03, 0xd6cfc2, 0xe8e2d6);
    box(stone, x0 - 0.25, z1, x1 + 0.25, z1 + 0.25, -0.14, 0.03, 0xd6cfc2, 0xe8e2d6);
    box(stone, x0 - 0.25, z0, x0, z1, -0.14, 0.03, 0xd6cfc2, 0xe8e2d6);
    box(stone, x1, z0, x1 + 0.25, z1, -0.14, 0.03, 0xd6cfc2, 0xe8e2d6);
    // Submerged warm LED edge glow strips
    box(glow, x0 + 0.04, z0 + 0.04, x1 - 0.04, z0 + 0.1, -0.13, -0.09, 0x80e8ff, 0x9bf0ff);
    box(glow, x0 + 0.04, z1 - 0.1, x1 - 0.04, z1 - 0.04, -0.13, -0.09, 0x80e8ff, 0x9bf0ff);
    // Shimmering water surface plane
    box(water, x0 + 0.01, z0 + 0.01, x1 - 0.01, z1 - 0.01, -0.05, -0.018, 0x267996, 0x2e8fae);
  }

  // Floating monolithic stepping stones bridging East water channel + West reflecting plaza
  for (const z of [-13.5, -0.5, 10.0]) {
    box(stone, 2.75, z - 0.9, 5.55, z + 0.9, -0.12, 0.015, 0xcec6b9, 0xe5dfd4);
  }
  for (const x of [-17.6, -14.8, -12.0]) {
    box(stone, x - 0.75, -15.6, x + 0.75, -13.8, -0.12, 0.015, 0xcec6b9, 0xe5dfd4);
  }

  // 4. Iconic Cantilevered Main Entrance Canopy (covers l1_main_entrance @ x=-7.87, z=-0.50; safely stays Z <= 1.70 clear of WC1!)
  // Perimeter obsidian & champagne-bronze cantilevered frame with open architectural skylight louver ribs (sculpted, never a black box!)
  box(arrivalMetal, -15.42, -5.02, -8.12, -4.45, 3.68, 3.98, 0x1a1e28, 0x2c3240, true);
  box(arrivalMetal, -15.42, 1.15, -8.12, 1.78, 3.68, 3.98, 0x1a1e28, 0x2c3240, true);
  box(arrivalMetal, -15.42, -4.45, -14.72, 1.15, 3.68, 3.98, 0x1a1e28, 0x2c3240, true);
  box(arrivalMetal, -8.72, -4.45, -8.12, 1.15, 3.68, 3.98, 0x1a1e28, 0x2c3240, true);
  // Crisp brushed-bronze chamfered outer brow trim & top skylight pergola fascia
  box(arrivalMetal, -15.48, -5.08, -15.42, 1.84, 3.7, 3.95, 0xb89563, 0xd4b27f);
  box(arrivalMetal, -15.48, -5.08, -8.12, -5.02, 3.7, 3.95, 0xb89563, 0xd4b27f);
  box(arrivalMetal, -15.48, 1.78, -8.12, 1.84, 3.7, 3.95, 0xb89563, 0xd4b27f);
  // Warm smoked-glass skylight roof sheet + rhythmic slatted cedar timber soffit ribs spanning the bay!
  box(arrivalWater, -14.72, -4.45, -8.72, 1.15, 3.84, 3.88, 0x2d4a5e, 0x3b5f78);
  for (let z = -4.6; z <= 1.45; z += 0.34) {
    box(arrivalTimber, -15.1, z, -8.25, z + 0.14, 3.58, 3.82, 0x996a3f, 0xb8824e, true);
  }
  // Concealed linear warm LED soffit rails & arrival welcome floor light strip
  box(arrivalGlow, -14.9, -4.5, -14.78, 1.35, 3.57, 3.63, 0xffe0a8, 0xffe0a8);
  box(arrivalGlow, -8.45, -4.5, -8.33, 1.35, 3.57, 3.63, 0xffe0a8, 0xffe0a8);
  box(arrivalGlow, -8.45, -1.75, -8.25, 0.75, -0.014, 0.005, 0xffe2ad, 0xffe2ad);
  // Sculptural diagonal brushed-bronze V-struts + tapered obsidian piers anchored on stepped travertine pads
  for (const [pz, leanZ] of [[-4.2, -3.5], [1.1, 0.4]] as const) {
    box(arrivalStone, -14.75, pz - 0.34, -14.05, pz + 0.34, -0.02, 0.16, 0xc8c0b4, 0xe4ddd2);
    pushLoft(arrivalMetal, [[-14.52, pz - 0.1], [-14.28, pz - 0.1], [-14.28, pz + 0.1], [-14.52, pz + 0.1]], [[-14.5, pz - 0.08], [-14.3, pz - 0.08], [-14.3, pz + 0.08], [-14.5, pz + 0.08]], 0.16, 3.68, 0x1c202a, 0x2c3240);
    pushLoft(arrivalMetal, [[-14.48, pz - 0.07], [-14.32, pz - 0.07], [-14.32, pz + 0.07], [-14.48, pz + 0.07]], [[-14.48, leanZ - 0.07], [-14.32, leanZ - 0.07], [-14.32, leanZ + 0.07], [-14.48, leanZ + 0.07]], 1.4, 3.68, 0xb89563, 0xd4b27f);
  }
  // Diagonal structural stainless tension tie-rods anchoring canopy leading edge to Level 2 spandrel
  for (const rz of [-4.65, 1.35]) {
    box(arrivalMetal, -15.22, rz - 0.08, -14.94, rz + 0.08, 3.92, 4.06, 0xd0d7e0, 0xe8edf5);
    pushLoft(
      arrivalMetal,
      [[-15.16, rz - 0.025], [-15.08, rz - 0.025], [-15.08, rz + 0.025], [-15.16, rz + 0.025]],
      [[-8.06, rz - 0.025], [-7.98, rz - 0.025], [-7.98, rz + 0.025], [-8.06, rz + 0.025]],
      4.02,
      4.56,
      0xc4ccd6,
      0xe6ecf4,
    );
  }
  // Double-depth frameless glazed arrival vestibule projecting cleanly around l1_main_entrance (z in [-2.05..+1.05])
  box(arrivalMetal, -9.85, -2.08, -7.95, -2.0, 2.94, 3.06, 0xbec6d1, 0xdce2ea);
  box(arrivalMetal, -9.85, 0.98, -7.95, 1.06, 2.94, 3.06, 0xbec6d1, 0xdce2ea);
  box(arrivalMetal, -9.88, -2.08, -9.76, 1.06, 2.94, 3.08, 0xbec6d1, 0xdce2ea);
  box(arrivalMetal, -9.85, -2.06, -9.79, -2.0, 0.0, 2.94, 0x9aa3af, 0xbec6d1);
  box(arrivalMetal, -9.85, 0.98, -9.79, 1.04, 0.0, 2.94, 0x9aa3af, 0xbec6d1);
  box(arrivalWater, -9.82, -2.0, -8.0, -1.96, 0.02, 2.94, 0x456b84, 0x5c89a6);
  box(arrivalWater, -9.82, 0.94, -8.0, 0.98, 0.02, 2.94, 0x456b84, 0x5c89a6);
  box(arrivalWater, -9.78, -1.96, -7.98, 0.94, 2.96, 3.0, 0x456b84, 0x5c89a6);
  // Crisp extruded 3D silver DENTAL CLINIC entrance sign on outer West canopy fascia
  pushExtrudedTenantSign(arrivalMetal, arrivalMetal, arrivalGlow, {
    text: "DENTAL CLINIC",
    center: [-15.5, 3.83, -1.62],
    ax: signReadAxis([-1, 0]),
    out: [-1, 0],
    letterH: 0.25,
    depth: 0.055,
    letterColor: 0xeef4fb,
    letterTopColor: 0xffffff,
    haloColor: 0xe6f7ff,
    backingColor: 0x1e2530,
    emblem: "dental",
  });

  // Secondary sculpted East Showcase Canopy Brow framing East Lobby picture window bay (x=0.83..3.1, z=-3.2..2.2)
  box(arrivalMetal, 0.85, -3.2, 3.15, 2.2, 3.58, 3.8, 0x262c38, 0x353d4d, true);
  box(arrivalMetal, 3.1, -3.24, 3.2, 2.24, 3.59, 3.78, 0xc7a36f, 0xe2c390);
  for (let z = -2.9; z <= 1.9; z += 0.38) {
    box(arrivalTimber, 0.92, z, 3.02, z + 0.14, 3.51, 3.58, 0x8f623c, 0xa8764a, true);
  }
  box(arrivalGlow, 2.94, -2.95, 3.04, 1.95, 3.49, 3.54, 0xffe0a8, 0xffe0a8);
  // Crisp extruded 3D silver DENTAL CLINIC entrance sign on outer East Showcase Canopy fascia
  pushExtrudedTenantSign(arrivalMetal, arrivalMetal, arrivalGlow, {
    text: "DENTAL CLINIC",
    center: [3.23, 3.69, -0.5],
    ax: signReadAxis([1, 0]),
    out: [1, 0],
    letterH: 0.25,
    depth: 0.055,
    letterColor: 0xeef4fb,
    letterTopColor: 0xffffff,
    haloColor: 0xe6f7ff,
    backingColor: 0x1e2530,
    emblem: "dental",
  });

  // 5. DOMOLUX 4-Tenant Corporate Directory Monolith Totem (West Arrival Crescent @ x=-21.45, z=-5.55)
  box(arrivalStone, -22.1, -6.58, -20.8, -4.52, -0.08, 0.18, 0x242832, 0x353b4a);
  box(arrivalMetal, -21.74, -6.34, -21.16, -4.76, 0.18, 4.52, 0x161a22, 0x242a36);
  // Brushed bronze chamfer collar & vertical accent reveal
  box(arrivalMetal, -21.78, -6.4, -21.12, -6.3, 0.18, 4.58, 0xb89668, 0xd0ae7e);
  box(arrivalMetal, -21.78, -4.8, -21.12, -4.7, 0.18, 4.58, 0xb89668, 0xd0ae7e);
  box(arrivalMetal, -21.78, -6.4, -21.12, -4.7, 4.52, 4.6, 0xb89668, 0xd0ae7e);
  box(arrivalGlow, -21.52, -6.42, -21.38, -6.38, 0.3, 4.42, 0xffd796, 0xffd796);
  box(arrivalGlow, -21.52, -4.72, -21.38, -4.68, 0.3, 4.42, 0xffd796, 0xffd796);
  for (const [tx, outVec] of [
    [-21.75, [-1, 0] as Vec2],
    [-21.15, [1, 0] as Vec2],
  ] as const) {
    pushExtrudedTenantSign(arrivalMetal, arrivalMetal, arrivalGlow, {
      text: "DOMOLUX",
      center: [tx, 4.22, -5.55],
      ax: signReadAxis(outVec),
      out: outVec,
      letterH: 0.21,
      depth: 0.045,
      letterColor: 0xf4d8a2,
      letterTopColor: 0xffefc9,
      haloColor: 0xffe4ad,
      backingColor: 0x1a1f28,
      emblem: "domolux",
    });
  }

  // 6. Executive Parking, VIP Drop-Off Loop, Drives & Crosswalks (y = -0.075 above meadow -0.13)
  // West Arrival Porte-Cochere & Driveways
  box(paving, -36.5, -39.5, -21.6, 39.5, -0.13, -0.06, 0x242932, 0x2f3540);
  // South Perimeter Boulevard connecting West Drive & East Guest/EV Court cleanly
  box(paving, -36.5, 34.4, 29.5, 41.5, -0.13, -0.06, 0x242932, 0x2f3540);
  // North Service & Perimeter Connector Drive
  box(paving, -36.5, -39.5, 29.5, -33.2, -0.13, -0.06, 0x242932, 0x2f3540);
  // East Guest & EV Courtyard Parking Lot (X ∈ [11.5, 29.5], Z ∈ [-33.2, +34.4])
  box(paving, 11.5, -33.2, 29.5, 34.4, -0.13, -0.06, 0x242932, 0x2f3540);

  // Granite highway kerbs & raised pedestrian walkways
  box(stone, 7.6, -26.0, 11.5, 28.0, -0.13, 0.02, 0xbeb7aa, 0xd6cfc2); // East landscaped tree promenade walk
  box(stone, 11.3, -24.0, 11.65, 24.0, -0.1, 0.05, 0xa8a196, 0xbdb6aa); // East kerb
  box(stone, -21.75, -30.5, -21.45, 33.0, -0.1, 0.05, 0xa8a196, 0xbdb6aa); // West kerb
  // Pedestrian crosswalk connecting East parking directly across drive to East bridge
  for (let z = -2.6; z <= 1.4; z += 0.9) {
    box(stone, 11.7, z, 15.6, z + 0.42, -0.06, -0.052, 0xe8e4dc, 0xf2efe8);
  }
  // Pedestrian crosswalk on West VIP porte-cochere
  for (let z = -3.0; z <= 1.0; z += 0.9) {
    box(stone, -26.0, z, -22.2, z + 0.42, -0.06, -0.052, 0xe8e4dc, 0xf2efe8);
  }

  // East 8-Bay Executive & EV Parking Stalls (X ∈ [13.5..18.7], angled/90° bays facing East drive aisle X ∈ [19.0..26.5])
  const eastBayCentersZ = [-18.5, -15.3, -12.1, -8.9, 6.5, 9.7, 12.9, 16.1];
  for (let i = 0; i < eastBayCentersZ.length; i++) {
    const bz = eastBayCentersZ[i];
    const isEv = i < 4;
    // White bay divider stripes + wheel stops
    box(stone, 13.0, bz - 1.62, 18.4, bz - 1.5, -0.06, -0.052, 0xd8d5ce, 0xedeae2);
    box(stone, 13.0, bz + 1.5, 18.4, bz + 1.62, -0.06, -0.052, 0xd8d5ce, 0xedeae2);
    box(stone, 13.4, bz - 0.9, 13.65, bz + 0.9, -0.06, 0.05, 0xb0aba2, 0xcac4b8);
    if (isEv) {
      // Subtle emerald-teal EV charging bay accent bar & pedestal
      box(glow, 13.05, bz - 1.4, 18.3, bz - 1.32, -0.06, -0.053, 0x32cfa0, 0x3de0b0);
      pushEvPedestal(metal, glow, 12.45, bz);
    }
  }
  // Accessible VIP Parking Bays beside East walkway (z = 1.9..5.1)
  box(stone, 13.0, 2.0, 18.4, 5.2, -0.06, -0.053, 0x2b4b75, 0x355c8e);
  box(stone, 13.0, 1.9, 18.4, 2.02, -0.06, -0.051, 0xeae6de, 0xf5f2ec);
  box(stone, 13.0, 5.18, 18.4, 5.3, -0.06, -0.051, 0xeae6de, 0xf5f2ec);

  // West Executive Parking Stalls along West border (X ∈ [-35.2, -29.8], Z ∈ [-24..24])
  const westBayCentersZ = [-22.5, -19.3, -16.1, -12.9, 10.5, 13.7, 16.9, 20.1, 23.3];
  for (let i = 0; i < westBayCentersZ.length; i++) {
    const bz = westBayCentersZ[i];
    box(stone, -35.4, bz - 1.62, -29.8, bz - 1.5, -0.06, -0.052, 0xd8d5ce, 0xedeae2);
    box(stone, -35.4, bz + 1.5, -29.8, bz + 1.62, -0.06, -0.052, 0xd8d5ce, 0xedeae2);
    box(stone, -35.0, bz - 0.9, -34.75, bz + 0.9, -0.06, 0.05, 0xb0aba2, 0xcac4b8);
  }

  // Landscaped Parking Green Islands & Tree Curbs breaking up asphalt planes cleanly
  for (const [ix0, iz0, ix1, iz1] of [
    [12.4, -27.5, 19.2, -20.8],
    [12.4, 18.4, 19.2, 26.5],
    [-35.6, -9.8, -29.8, 7.6],
    [-35.6, 25.5, -29.8, 32.0],
  ]) {
    box(stone, ix0, iz0, ix1, iz1, -0.09, 0.08, 0xbdb5a8, 0xd4ccc0);
    box(foliage, ix0 + 0.25, iz0 + 0.25, ix1 - 0.25, iz1 - 0.25, 0.05, 0.14, 0x4b3b2c, 0x567c4a);
    box(foliage, ix0 + 0.45, iz0 + 0.45, ix1 - 0.45, iz1 - 0.45, 0.14, 0.72, 0x3b633c, 0x4d794c);
  }

  // Bicycle Parking Enclosure (West South terrace corner, x=-18.5..-16.2, z=10.0..15.0)
  for (let z = 10.6; z <= 14.2; z += 0.9) {
    box(metal, -18.2, z, -17.1, z + 0.06, -0.01, 0.72, 0x353c48, 0x4a5363);
  }
  // Discreet Screened Exterior Service / Waste Enclosure tucked behind greenery on SW edge (-19.6..-16.2, z=24.5..29.5)
  box(metal, -19.8, 24.4, -16.3, 29.4, -0.02, 2.05, 0x252a34, 0x343b48);
  for (let y = 0.25; y <= 1.95; y += 0.24) {
    box(timber, -19.86, 24.36, -16.24, 29.44, y, y + 0.11, 0x825937, 0x996b42);
  }

  // 7. Curated Low-Poly Luxury Vehicles (unbranded, zero floating, generous spacing)
  pushVehicle(vehicles, paving, metal, glow, 15.8, -15.3, -Math.PI / 2, 0x232934, true); // East EV SUV
  pushVehicle(vehicles, paving, metal, glow, 15.8, -8.9, -Math.PI / 2, 0xc9cdd4, false); // East EV Champagne Silver
  pushVehicle(vehicles, paving, metal, glow, 15.8, 6.5, -Math.PI / 2, 0x2d3b4d, false); // East Slate Metallic
  pushVehicle(vehicles, paving, metal, glow, 15.8, 12.9, -Math.PI / 2, 0xe8e4dc, true); // East Pearl SUV
  pushVehicle(vehicles, paving, metal, glow, -32.4, -19.3, Math.PI / 2, 0x3a404a, false); // West Charcoal Sedan
  pushVehicle(vehicles, paving, metal, glow, -32.4, -12.9, Math.PI / 2, 0xb4ab9b, true); // West Champagne SUV
  pushVehicle(vehicles, paving, metal, glow, -32.4, 13.7, Math.PI / 2, 0x1d232b, false); // West Obsidian Sedan
  // VIP Drop-Off Arrival Vehicle paused cleanly at the porte-cochere crescent
  pushVehicle(vehicles, paving, metal, glow, -23.6, -1.0, 0, 0x1a1f27, true);

  // 8. Layered Biophilic Landscape Beds, Clipped Hedges & ~26 Specimen/Shade Trees
  const groundBeds: [number, number, number, number, number][] = [
    [-7.6, -30.2, 0.4, -27.0, 0.58], // North clinical garden bed
    [-7.6, 30.0, 0.4, 33.0, 0.58], // South facade hedge bed
    [7.8, -25.0, 10.9, -6.5, 0.65], // East north buffer garden
    [7.8, 4.5, 10.9, 24.0, 0.65], // East south buffer garden
    [-20.2, -30.2, -10.5, -23.8, 0.62], // NW reflecting corner garden
    [-20.2, 4.0, -15.8, 23.0, 0.6], // West courtyard border garden
  ];
  for (const [bx0, bz0, bx1, bz1, h] of groundBeds) {
    box(stone, bx0, bz0, bx1, bz1, -0.02, 0.18, 0xc9c2b5, 0xdbd5c8);
    box(foliage, bx0 + 0.16, bz0 + 0.16, bx1 - 0.16, bz1 - 0.16, 0.16, 0.24, 0x4b3b2c, 0x564332);
    box(foliage, bx0 + 0.35, bz0 + 0.35, bx1 - 0.35, bz1 - 0.35, 0.24, h + 0.24, 0x3b663d, 0x4f7d4c);
  }

  const treeSpecs: [number, number, number, number, number][] = [
    // East Hero Promenade Specimen Trees (framing the main 55.8m showcase facade)
    [9.4, -23.0, 7.6, 4.4, 1.1],
    [9.2, -15.0, 6.2, 3.6, 2.4],
    [9.5, -8.5, 8.2, 4.6, 3.7],
    [9.2, 7.5, 7.2, 4.1, 4.2],
    [9.5, 16.5, 8.5, 4.8, 5.5],
    [9.2, 23.5, 6.4, 3.5, 6.8],
    // East Parking Green Islands
    [15.8, -24.5, 7.4, 4.3, 7.3],
    [15.8, 22.5, 7.0, 4.0, 8.6],
    [27.8, -24.0, 8.4, 4.8, 9.1],
    [27.8, -6.0, 7.1, 4.1, 10.4],
    [27.8, 12.0, 8.0, 4.5, 11.7],
    [27.8, 28.0, 6.8, 3.9, 12.2],
    // West Arrival Forecourt & Reflecting Plaza Specimen Trees
    [-19.2, -26.5, 7.2, 4.2, 13.5],
    [-11.8, -26.8, 6.0, 3.4, 14.8],
    [-32.8, -4.5, 8.6, 4.9, 15.1],
    [-32.8, 3.5, 7.4, 4.2, 16.4],
    [-32.8, 28.8, 6.6, 3.7, 17.7],
    [-18.2, 18.5, 6.2, 3.5, 18.3],
    // North & South Landmark Perimeter Trees
    [-3.5, -36.5, 8.8, 5.0, 19.6],
    [6.5, -36.5, 7.5, 4.3, 20.9],
    [-15.5, -36.5, 7.0, 4.0, 21.2],
    [-4.5, 43.2, 8.2, 4.6, 22.5],
    [6.5, 43.2, 7.4, 4.2, 23.8],
    [-18.5, 43.2, 6.8, 3.8, 24.1],
  ];
  for (const [tx, tz, th, tsp, tseed] of treeSpecs) {
    pushTree(foliage, timber, tx, tz, th, tsp, tseed);
    // Warm architectural uplight collars around hero plaza & promenade trees
    if (Math.abs(tz) < 25 && (tx > 8 || tx < -11)) {
      box(glow, tx - 0.35, tz - 0.35, tx + 0.35, tz + 0.35, 0.24, 0.28, 0xffd796, 0xffd796);
    }
  }

  // 9. Plaza Benches & Pathway Bollard Lights
  pushBench(stone, timber, 1.8, -11.5, Math.PI / 2);
  pushBench(stone, timber, 1.8, -6.5, Math.PI / 2);
  pushBench(stone, timber, 1.8, 6.5, Math.PI / 2);
  pushBench(stone, timber, 1.8, 12.5, Math.PI / 2);
  pushBench(stone, timber, -19.2, -4.8, 0);
  pushBench(stone, timber, -17.2, 2.8, 0);

  for (const [bx, bz] of [
    [6.6, -24.5],
    [6.6, -15.5],
    [6.6, -6.5],
    [6.6, 2.5],
    [6.6, 11.5],
    [6.6, 20.5],
    [6.6, 28.5],
    [-20.2, -23.0],
    [-20.2, -14.5],
    [-20.2, -6.8],
    [-20.2, 2.2],
    [-16.4, -6.4],
    [-12.2, -6.4],
    [-8.6, 24.0],
  ]) {
    pushBollard(metal, glow, bx, bz);
  }

  // 10. Attach all site meshes to the ground floor group with calibrated PBR/Standard materials
  const specs: { name: string; buf: GeoBuffer; mat: Material; renderOrder?: number; castShadow?: boolean }[] = [
    { name: "site-stone", buf: stone, mat: registry.getArchitecturalVertexMaterial({ key: "site_stone", roughness: 0.68, metalness: 0.04 }) },
    { name: "site-paving", buf: paving, mat: registry.getArchitecturalVertexMaterial({ key: "site_paving", roughness: 0.86, metalness: 0.02 }) },
    { name: "site-metal", buf: metal, mat: registry.getArchitecturalVertexMaterial({ key: "site_metal", roughness: 0.34, metalness: 0.28 }) },
    { name: "site-timber", buf: timber, mat: registry.getArchitecturalVertexMaterial({ key: "site_timber", roughness: 0.56, metalness: 0.02 }) },
    { name: "site-foliage", buf: foliage, mat: registry.getArchitecturalVertexMaterial({ key: "site_foliage", roughness: 0.82, metalness: 0.0 }) },
    { name: "site-vehicles", buf: vehicles, mat: registry.getArchitecturalVertexMaterial({ key: "site_vehicles", roughness: 0.26, metalness: 0.58 }) },
  ];

  const glowMat = new MeshBasicMaterial({
    name: "site_glow",
    vertexColors: true,
    color: new Color(0xffffff),
  });
  glowMaterials.push(glowMat);
  extraMaterials.push(glowMat);
  specs.push({ name: "site-glow", buf: glow, mat: glowMat, castShadow: false });

  const waterMat = new MeshPhysicalMaterial({
    name: "site_reflecting_water",
    color: new Color(0x3a92b0),
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.82,
    side: DoubleSide,
  });
  extraMaterials.push(waterMat);
  specs.push({ name: "site-water", buf: water, mat: waterMat, renderOrder: 4, castShadow: false });

  for (const s of specs) {
    if (s.buf.count === 0) continue;
    const g: BufferGeometry = s.buf.geometry();
    // Ensure ALL vertices default to ALWAYS (-1) fold
    void ALWAYS;
    const mesh = new Mesh(g, s.mat);
    mesh.name = s.name;
    mesh.castShadow = s.castShadow ?? true;
    mesh.receiveShadow = true;
    if (s.renderOrder !== undefined) mesh.renderOrder = s.renderOrder;
    targetGroup.add(mesh);
  }

  const arrivalGroup = new Group();
  arrivalGroup.name = "site-arrival-furnishings";
  const arrivalSpecs: { name: string; buf: GeoBuffer; mat: Material; renderOrder?: number; castShadow?: boolean }[] = [
    { name: "site-arrival-stone", buf: arrivalStone, mat: specs[0].mat },
    { name: "site-arrival-metal", buf: arrivalMetal, mat: specs[2].mat },
    { name: "site-arrival-timber", buf: arrivalTimber, mat: specs[3].mat },
    { name: "site-arrival-glow", buf: arrivalGlow, mat: glowMat, castShadow: false },
    { name: "site-arrival-water", buf: arrivalWater, mat: waterMat, renderOrder: 4, castShadow: false },
  ];
  for (const s of arrivalSpecs) {
    if (s.buf.count === 0) continue;
    const g: BufferGeometry = s.buf.geometry();
    const mesh = new Mesh(g, s.mat);
    mesh.name = s.name;
    mesh.castShadow = s.castShadow ?? true;
    mesh.receiveShadow = true;
    if (s.renderOrder !== undefined) mesh.renderOrder = s.renderOrder;
    arrivalGroup.add(mesh);
  }

  // 4-Tenant Corporate Directory Plaques (West street-facing & East plaza-facing totem planes)
  const dirTex = createDirectoryTexture([
    { floor: "L4", tenant: "LAW FIRM", accent: "#c79e63" },
    { floor: "L3", tenant: "DOMOLUX", accent: "#e4c283" },
    { floor: "L2", tenant: "POSITIVE AGENCY", accent: "#d18258" },
    { floor: "L1", tenant: "DENTAL CLINIC", accent: "#93d8eb" },
  ]);
  if (dirTex) {
    extraTextures.push(dirTex);
    const plaqueMat = new MeshStandardMaterial({
      map: dirTex,
      roughness: 0.28,
      metalness: 0.25,
      emissive: new Color(0x70604a),
      emissiveMap: dirTex,
      emissiveIntensity: 0.88,
    });
    extraMaterials.push(plaqueMat);
    const plaqueGeo = new PlaneGeometry(1.4, 1.82);
    const plaqueW = new Mesh(plaqueGeo, plaqueMat);
    plaqueW.name = "site-monolith-sign-w";
    plaqueW.position.set(-21.76, 2.18, -5.55);
    plaqueW.rotation.y = -Math.PI / 2;
    arrivalGroup.add(plaqueW);

    const plaqueE = new Mesh(plaqueGeo, plaqueMat);
    plaqueE.name = "site-monolith-sign-e";
    plaqueE.position.set(-21.14, 2.18, -5.55);
    plaqueE.rotation.y = Math.PI / 2;
    arrivalGroup.add(plaqueE);
  }
  targetGroup.add(arrivalGroup);

  return { group: targetGroup, glowMaterials, extraTextures, extraMaterials };
}
