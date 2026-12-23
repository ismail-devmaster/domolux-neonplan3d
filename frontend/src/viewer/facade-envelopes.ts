/**
 * Phase 8 Architectural Facade Envelopes, Curtain-Wall Systems, Anti-Colonnade Massing & 3D Signage.
 * Strictly preserves all validated interior rooms, openings, staircases, and Phase 7 Level 3 interiors
 * while unifying all 5 levels into a cohesive Grade-A contemporary multi-tenant office building.
 */

import { Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, type Material, type CanvasTexture } from "three";
import type { Building, Floor, FloorArchetype, Vec2 } from "../model.ts";
import { ALWAYS, GeoBuffer, pushPrism } from "./geo.ts";
import type { OpeningInfo } from "./build.ts";
import type { Wall } from "../geometry/walls.ts";
import type { PresentationMaterialRegistry } from "./presentation-materials.ts";
import { estimateSignWidth, pushExtrudedTenantSign, signReadAxis } from "./signage3d.ts";

export interface FacadeEnvelopeResult {
  glowMaterials: MeshBasicMaterial[];
  extraTextures: CanvasTexture[];
  extraMaterials: Material[];
}

export interface ExteriorSpan {
  wall: Wall;
  bucket: number;
  a: Vec2;
  b: Vec2;
  ax: Vec2;
  out: Vec2;
  len: number;
  dOut: number;
  openings: { s0: number; s1: number; sill: number; top: number; type: string; style: string | null }[];
  solidSegments: [number, number][];
}

export function resolveFloorArchetype(floor: Floor, rank: number): FloorArchetype | null {
  if (floor.archetype) return floor.archetype;
  const id = `${floor.id} ${floor.name}`.toLowerCase();
  if (id.includes("clinic") || rank === 0) return "clinic_travertine";
  if (id.includes("design") || id.includes("agency") || rank === 1) return "studio_timber_steel";
  if (id.includes("domolux") || rank === 2) return "domolux_monolith";
  if (id.includes("law") || rank === 3) return "law_colonnade";
  if (id.includes("roof") || id.includes("terrace") || rank === 4) return "rooftop_sky_resort";
  return null;
}

function pushLocalBox(
  buf: GeoBuffer,
  wall: ExteriorSpan,
  s0: number,
  s1: number,
  d0: number,
  d1: number,
  y0: number,
  y1: number,
  side: number,
  top = side,
  bottom = true,
  fold = ALWAYS,
): void {
  if (s1 <= s0 + 1e-4 || d1 <= d0 + 1e-4 || y1 <= y0 + 1e-4) return;
  const { a, ax, out } = wall;
  const pt = (s: number, d: number): Vec2 => [a[0] + ax[0] * s + out[0] * d, a[1] + ax[1] * s + out[1] * d];
  const poly: Vec2[] = [pt(s0, d0), pt(s0, d1), pt(s1, d1), pt(s1, d0)];
  pushPrism(buf, poly, y0, y1, side, top, { aoFrom: y0, bottom, fold });
}

function pushWorldBox(buf: GeoBuffer, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, side: number, top = side, bottom = true): void {
  if (x1 <= x0 + 1e-4 || z1 <= z0 + 1e-4 || y1 <= y0 + 1e-4) return;
  pushPrism(buf, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, side, top, { aoFrom: y0, bottom });
}

function pushAngledFin(
  buf: GeoBuffer,
  wall: ExteriorSpan,
  sc: number,
  dc: number,
  wAlong: number,
  dOut: number,
  angleRad: number,
  y0: number,
  y1: number,
  side: number,
  top = side,
): void {
  const { a, ax, out } = wall;
  const hw = wAlong / 2;
  const hd = dOut / 2;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const pt = (ls: number, ld: number): Vec2 => {
    const rs = sc + ls * cos - ld * sin;
    const rd = dc + ls * sin + ld * cos;
    return [a[0] + ax[0] * rs + out[0] * rd, a[1] + ax[1] * rs + out[1] * rd];
  };
  const poly: Vec2[] = [pt(-hw, -hd), pt(-hw, hd), pt(hw, hd), pt(hw, -hd)];
  pushPrism(buf, poly, y0, y1, side, top, { aoFrom: y0, bottom: true });
}

export function extractExteriorSpans(walls: readonly Wall[], wallBuckets: readonly number[], openings: readonly OpeningInfo[]): ExteriorSpan[] {
  const spans: ExteriorSpan[] = [];
  for (let wi = 0; wi < walls.length; wi++) {
    const w = walls[wi];
    if (!w.exterior) continue;
    const dx = w.b[0] - w.a[0];
    const dz = w.b[1] - w.a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.2) continue;
    const ax: Vec2 = [dx / len, dz / len];
    const out: Vec2 = [ax[1], -ax[0]];
    const dOut = Math.max(0.08, w.right || w.left || 0.14);

    const wallOpenings: ExteriorSpan["openings"] = [];
    for (const op of openings) {
      if (!op.exterior) continue;
      const hw = op.width / 2;
      const mx = op.start[0] + op.axis[0] * hw - w.a[0];
      const mz = op.start[1] + op.axis[1] * hw - w.a[1];
      const along = mx * ax[0] + mz * ax[1];
      const across = Math.abs(mx * out[0] + mz * out[1]);
      if (along < -0.25 || along > len + 0.25 || across > dOut + 0.35) continue;
      const s0 = Math.max(0, along - hw);
      const s1 = Math.min(len, along + hw);
      if (s1 > s0 + 0.05) {
        wallOpenings.push({
          s0,
          s1,
          sill: op.sill,
          top: op.top,
          type: op.opening.type,
          style: op.opening.style ?? null,
        });
      }
    }
    wallOpenings.sort((u, v) => u.s0 - v.s0);

    const solids: [number, number][] = [];
    let cursor = 0;
    for (const op of wallOpenings) {
      if (op.s0 > cursor + 0.08) solids.push([cursor, op.s0]);
      cursor = Math.max(cursor, op.s1);
    }
    if (cursor < len - 0.08) solids.push([cursor, len]);

    spans.push({ wall: w, bucket: wallBuckets[wi] ?? 0, a: w.a, b: w.b, ax, out, len, dOut, openings: wallOpenings, solidSegments: solids });
  }
  return spans;
}

interface EnvelopeBuffers {
  stone: GeoBuffer;
  timber: GeoBuffer;
  metal: GeoBuffer;
  obsidian: GeoBuffer;
  bronze: GeoBuffer;
  terracotta: GeoBuffer;
  foliage: GeoBuffer;
  frostedGlass: GeoBuffer;
  smokedGlass: GeoBuffer;
  glow: GeoBuffer;
}

function isEastAtriumBay(w: ExteriorSpan): boolean {
  return w.out[0] > 0.7 && Math.abs(w.a[0] - 0.61) < 0.25 && Math.min(w.a[1], w.b[1]) <= 0.5 && Math.max(w.a[1], w.b[1]) >= -1.5;
}

function isWestAtriumBay(w: ExteriorSpan): boolean {
  return w.out[0] < -0.7 && Math.abs(w.a[0] + 7.87) < 0.25 && Math.min(w.a[1], w.b[1]) <= 0.5 && Math.max(w.a[1], w.b[1]) >= -1.5;
}

function isAtriumBevel(w: ExteriorSpan): boolean {
  return w.out[0] > 0.3 && Math.abs(w.out[1]) > 0.25 && ((w.a[1] < 0 && w.b[1] < 0) || (w.a[1] > 0 && w.b[1] > 0));
}

function pointOnSpan(w: ExteriorSpan, worldZ: number, offsetOut: number): [number, number] {
  const midZ = Math.max(Math.min(w.a[1], w.b[1]) + 0.2, Math.min(Math.max(w.a[1], w.b[1]) - 0.2, worldZ));
  const t = Math.abs(w.b[1] - w.a[1]) > 1e-4 ? (midZ - w.a[1]) / (w.b[1] - w.a[1]) : 0.5;
  return [
    w.a[0] + (w.b[0] - w.a[0]) * t + w.out[0] * offsetOut,
    midZ + w.out[1] * offsetOut,
  ];
}

/**
 * Seals horizontal floor-to-floor slab joints cleanly using dark reflective spandrel glass,
 * shadow-gap reveals, and perimeter curtain-wall glazing mullions + transoms + atrium vertical spine blades.
 */
function buildUnifiedCurtainAndAtrium(
  w: ExteriorSpan,
  b: EnvelopeBuffers,
  H: number,
  trimColor: number,
  trimTop: number,
  spandrelTransomColor: number,
  finColor: number,
  withAtriumSpine: boolean,
): void {
  const d0 = w.dOut + 0.008;
  // Sealed floor-to-floor spandrel glass masking raw slab thickness across y in [-0.22, +H+0.20]
  pushLocalBox(b.smokedGlass, w, -0.04, w.len + 0.04, d0, d0 + 0.06, -0.22, 0.22, 0x1a2634, 0x243446);
  pushLocalBox(b.smokedGlass, w, -0.04, w.len + 0.04, d0, d0 + 0.06, H - 0.32, H + 0.2, 0x1a2634, 0x243446);
  // Crisp anodized metal slab-edge flashing + recessed shadow-gap joint caps
  pushLocalBox(b.metal, w, -0.05, w.len + 0.05, d0 + 0.06, d0 + 0.13, -0.03, 0.03, spandrelTransomColor, trimTop);
  pushLocalBox(b.metal, w, -0.05, w.len + 0.05, d0 + 0.06, d0 + 0.13, H - 0.33, H - 0.27, spandrelTransomColor, trimTop);
  pushLocalBox(b.metal, w, -0.05, w.len + 0.05, d0 + 0.04, d0 + 0.11, H + 0.16, H + 0.21, trimColor, trimTop);

  // Structural curtain-wall mullions, transoms & calibrated reflective glazing on every window/glass wall
  for (const op of w.openings) {
    pushLocalBox(b.metal, w, op.s0 - 0.04, op.s0 + 0.02, d0, d0 + 0.14, op.sill, op.top + 0.04, trimColor, trimTop);
    pushLocalBox(b.metal, w, op.s1 - 0.02, op.s1 + 0.04, d0, d0 + 0.14, op.sill, op.top + 0.04, trimColor, trimTop);
    pushLocalBox(b.metal, w, op.s0 - 0.04, op.s1 + 0.04, d0, d0 + 0.15, op.top, op.top + 0.05, trimColor, trimTop);
    if (op.type === "window") {
      pushLocalBox(b.metal, w, op.s0 - 0.05, op.s1 + 0.05, d0, d0 + 0.16, Math.max(0.02, op.sill - 0.05), op.sill + 0.01, trimColor, trimTop);
      // Low-iron architectural curtain-wall glazing sheen (transparent enough for clear interior reading!)
      pushLocalBox(b.smokedGlass, w, op.s0 + 0.02, op.s1 - 0.02, d0 + 0.01, d0 + 0.03, op.sill + 0.01, op.top, 0x3b5870, 0x4c718f);
      // Horizontal structural transom near upper third
      const ty = op.sill + (op.top - op.sill) * 0.74;
      pushLocalBox(b.metal, w, op.s0, op.s1, d0 + 0.02, d0 + 0.1, ty - 0.02, ty + 0.02, spandrelTransomColor, trimTop);
      // Slim vertical mullions subdividing wide spans cleanly without obstructing rooms
      const width = op.s1 - op.s0;
      const bays = width > 2.4 ? 3 : width > 1.3 ? 2 : 1;
      for (let i = 1; i < bays; i++) {
        const ms = op.s0 + (width * i) / bays;
        pushLocalBox(b.metal, w, ms - 0.018, ms + 0.018, d0 + 0.02, d0 + 0.1, op.sill, op.top, trimColor, trimTop);
      }
    }
  }

  // Vertical Architectural Atrium Spine Continuity (fuses L1->L4 centrally across East flare, bevels & West arrival bay!)
  if (withAtriumSpine && (isEastAtriumBay(w) || isAtriumBevel(w))) {
    for (const vs of [0.08, w.len - 0.08]) {
      pushLocalBox(b.bronze, w, vs - 0.04, vs + 0.04, d0 + 0.06, d0 + 0.42, -0.24, H + 0.22, finColor, 0xd8b882);
      pushLocalBox(b.glow, w, vs - 0.015, vs + 0.015, d0 + 0.41, d0 + 0.44, -0.2, H + 0.18, 0xffe0a8, 0xffe0a8);
    }
  } else if (withAtriumSpine && isWestAtriumBay(w)) {
    // Symmetric vertical bronze spine blades framing the central entrance bay across all 4 levels (z=-4.95..+1.70)
    for (const wz of [-4.95, 1.7]) {
      const s = (-7.87 - w.a[0]) * w.ax[0] + (wz - w.a[1]) * w.ax[1];
      if (s > 0.15 && s < w.len - 0.15) {
        pushLocalBox(b.bronze, w, s - 0.04, s + 0.04, d0 + 0.06, d0 + 0.36, -0.24, H + 0.22, finColor, 0xd8b882);
        pushLocalBox(b.glow, w, s - 0.014, s + 0.014, d0 + 0.35, d0 + 0.38, -0.2, H + 0.18, 0xffe0a8, 0xffe0a8);
      }
    }
  }
}

function buildLevel1DentalClinic(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  const alucobond = 0xf0f3f7;
  const alucobondTop = 0xfafcff;
  const silver = 0xcfd6df;
  const silverTop = 0xe3e8ef;
  const champagne = 0xc5b293;
  const leaf = 0x457348;
  const soil = 0x453528;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    buildUnifiedCurtainAndAtrium(w, b, H, silver, silverTop, 0x9aa3af, 0xb89662, true);

    // Sleek smooth Alucobond rainscreen cassettes & slim champagne-silver curtain mullions (NO classical pillars!)
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      pushLocalBox(b.stone, w, sa + 0.02, sb - 0.02, d0 + 0.02, d0 + 0.09, 0.22, H - 0.33, alucobond, alucobondTop);
      const step = Math.max(1, Math.floor(span / 1.35));
      for (let i = 1; i < step; i++) {
        const ms = sa + (span * i) / step;
        pushLocalBox(b.metal, w, ms - 0.02, ms + 0.02, d0 + 0.09, d0 + 0.13, 0.22, H - 0.33, silver, silverTop);
      }
      // Sleek brushed-steel ground-level perimeter linear planters (clear of West vestibule entry [-8.2..-7.5])
      if (span >= 2.2 && !(Math.abs(w.a[0] + 7.87) < 0.3 && w.out[0] < -0.5)) {
        pushLocalBox(b.metal, w, sa + 0.24, sb - 0.24, d0 + 0.14, d0 + 0.56, -0.02, 0.42, 0x9ba3ae, silverTop);
        pushLocalBox(b.foliage, w, sa + 0.3, sb - 0.3, d0 + 0.2, d0 + 0.5, 0.42, 0.48, soil, soil);
        pushLocalBox(b.foliage, w, sa + 0.35, sb - 0.35, d0 + 0.24, d0 + 0.46, 0.48, 0.9, leaf, 0x5d8d5b);
      }
    }

    // Horizontal ceramic-frit frosted clinical privacy band + glowing neutral-white clinic soffit strip
    for (const op of w.openings) {
      if (op.type === "window") {
        const fh = Math.min(op.top - 0.3, op.sill + 0.72);
        pushLocalBox(b.frostedGlass, w, op.s0 + 0.03, op.s1 - 0.03, d0 + 0.03, d0 + 0.048, op.sill + 0.02, fh, 0xdff0f5, 0xecf7fa);
        // Double precision white ceramic-frit horizon accent stripes
        pushLocalBox(b.stone, w, op.s0 + 0.03, op.s1 - 0.03, d0 + 0.048, d0 + 0.056, fh + 0.04, fh + 0.065, 0xffffff, 0xffffff);
        pushLocalBox(b.stone, w, op.s0 + 0.03, op.s1 - 0.03, d0 + 0.048, d0 + 0.056, fh + 0.11, fh + 0.13, 0xffffff, 0xffffff);
      } else if (op.style === "front_glass") {
        // Inviting satin-silver entrance portal trim + crisp 4000K welcome soffit header
        pushLocalBox(b.metal, w, op.s0 - 0.14, op.s1 + 0.14, d0 + 0.1, d0 + 0.38, op.top + 0.02, op.top + 0.22, silver, champagne);
        pushLocalBox(b.glow, w, op.s0, op.s1, d0 + 0.16, d0 + 0.34, op.top - 0.01, op.top + 0.02, 0xecf8ff, 0xecf8ff);
      }
    }
    // Soft neutral-white 4000K clinical recessed soffit spot downlights along East/West spandrels
    if (w.len > 4.0) {
      for (let ls = 1.2; ls < w.len - 1.0; ls += 3.2) {
        pushLocalBox(b.glow, w, ls - 0.09, ls + 0.09, d0 + 0.06, d0 + 0.12, H - 0.35, H - 0.31, 0xeef8ff, 0xeef8ff);
      }
    }
  }

  // Physical 3D DENTAL CLINIC signage is integrated on both West Entrance Canopy & East Showcase Canopy outer brows (zero wall occlusion)
}

function buildLevel2Studio(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  const charcoal = 0x262c36;
  const charTop = 0x353d4b;
  const cedar = 0xb97a44;
  const cedarTop = 0xd29359;
  const terracotta = 0xb85939;
  const leaf = 0x4f7f47;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    buildUnifiedCurtainAndAtrium(w, b, H, charcoal, charTop, 0x3a4250, 0xc49c64, true);

    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      // Dark architectural steel rainscreen + terracotta studio accent reveal
      pushLocalBox(b.obsidian, w, sa + 0.02, sb - 0.02, d0 + 0.02, d0 + 0.09, 0.22, H - 0.33, charcoal, charTop);
      if (span >= 0.9) {
        pushLocalBox(b.terracotta, w, sa + 0.1, sb - 0.1, d0 + 0.09, d0 + 0.13, 0.24, 0.62, terracotta, 0xcd6d4c);
      }
      // Rhythmic angled kinetic cedar louvers inside steel louver subframes (never overlapping windows)
      for (let s = sa + 0.3; s < sb - 0.26; s += 0.56) {
        pushAngledFin(b.timber, w, s, d0 + 0.22, 0.075, 0.38, 0.42, 0.24, H - 0.34, cedar, cedarTop);
      }
      // Warm 3200K louver grazing glow at base of timber screen
      if (span >= 1.4) {
        pushLocalBox(b.glow, w, sa + 0.28, sb - 0.28, d0 + 0.14, d0 + 0.22, 0.25, 0.29, 0xffdfaa, 0xffdfaa);
      }
      // Recessed trailing-greenery creative sky-planter pockets on generous bays
      if (span >= 2.2) {
        pushLocalBox(b.obsidian, w, sa + 0.32, Math.min(sb - 0.32, sa + 2.3), d0 + 0.22, d0 + 0.6, 0.16, 0.54, charcoal, charTop);
        pushLocalBox(b.foliage, w, sa + 0.4, Math.min(sb - 0.4, sa + 2.22), d0 + 0.28, d0 + 0.54, 0.54, 1.0, leaf, 0x679857);
      }
    }

    // Asymmetrical projecting matte-charcoal steel picture-frame bay windows breaking flat wall silhouette
    for (let oi = 0; oi < w.openings.length; oi++) {
      const op = w.openings[oi];
      const pad = 0.08;
      const proj = oi % 2 === 0 ? 0.54 : 0.36;
      pushLocalBox(b.obsidian, w, op.s0 - pad, op.s0 + 0.03, d0, d0 + proj, op.sill - 0.04, op.top + 0.08, charcoal, charTop);
      pushLocalBox(b.obsidian, w, op.s1 - 0.03, op.s1 + pad, d0, d0 + proj, op.sill - 0.04, op.top + 0.08, charcoal, charTop);
      pushLocalBox(b.obsidian, w, op.s0 - pad, op.s1 + pad, d0, d0 + proj, op.sill - 0.06, op.sill + 0.02, charcoal, charTop);
      pushLocalBox(b.obsidian, w, op.s0 - pad - 0.1, op.s1 + pad + 0.1, d0, d0 + proj + 0.14, op.top, op.top + 0.12, charcoal, charTop);
      for (let ls = op.s0; ls <= op.s1; ls += 0.36) {
        pushLocalBox(b.timber, w, ls, ls + 0.09, d0 + 0.06, d0 + proj + 0.08, op.top - 0.05, op.top, cedar, cedarTop);
      }
    }
  }

  // Physical 3D POSITIVE AGENCY signs mounted on cedar-and-steel fascia blades (East Atrium & West Arrival North-West wall)
  const eastAtrium = sp.find(isEastAtriumBay);
  if (eastAtrium) {
    const [sx, sz] = pointOnSpan(eastAtrium, -0.5, eastAtrium.dOut + 0.15);
    pushExtrudedTenantSign(b.metal, b.timber, b.glow, {
      text: "POSITIVE AGENCY",
      center: [sx, H - 0.32, sz],
      ax: signReadAxis(eastAtrium.out),
      out: eastAtrium.out,
      letterH: 0.26,
      depth: 0.06,
      letterColor: 0xf4f0e8,
      letterTopColor: 0xffffff,
      haloColor: 0xffe0aa,
      backingColor: cedar,
    });
  }
  const westAtrium = sp.find(isWestAtriumBay);
  if (westAtrium) {
    // Center cleanly on West Arrival courtyard north of central canopy projection
    const [sx, sz] = pointOnSpan(westAtrium, -10.5, westAtrium.dOut + 0.15);
    pushExtrudedTenantSign(b.metal, b.timber, b.glow, {
      text: "POSITIVE AGENCY",
      center: [sx, H - 0.32, sz],
      ax: signReadAxis(westAtrium.out),
      out: westAtrium.out,
      letterH: 0.28,
      depth: 0.065,
      letterColor: 0xf4f0e8,
      letterTopColor: 0xffffff,
      haloColor: 0xffe0aa,
      backingColor: cedar,
    });
  }
}

function buildLevel3Domolux(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  // Architectural crown jewel: slim beveled champagne-bronze & anodized satin-titanium cantilevered wing (ZERO chunky black box!)
  const titanium = 0x4b5565;
  const titTop = 0x647084;
  const champagneBronze = 0xd6b276;
  const bronzeTop = 0xf8dfb2;
  const oak = 0x734d33;
  const leaf = 0x46764a;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    const isEndWing = Math.abs(w.out[1]) > 0.7; // North or South wing projection breaks rectangular footprint!
    const cant = isEndWing ? 1.12 : 0.96;

    // Unified sealed curtain-wall spandrel + mullions first (zero air seam)
    buildUnifiedCurtainAndAtrium(w, b, H, titanium, titTop, 0x3b4556, champagneBronze, true);

    // 1. Sleek aerodynamic cantilevered lower wing sill (-0.16..+0.06 — slim 22cm knife-profile, NOT thick dark slab)
    pushLocalBox(b.timber, w, -0.78, w.len + 0.78, d0 + 0.04, d0 + cant - 0.08, -0.14, -0.05, oak, oak);
    pushLocalBox(b.metal, w, -cant, w.len + cant, d0 + 0.06, d0 + cant, -0.05, 0.08, titanium, titTop);
    pushLocalBox(b.bronze, w, -cant - 0.03, w.len + cant + 0.03, d0 + cant - 0.04, d0 + cant + 0.04, -0.07, 0.09, champagneBronze, bronzeTop);
    // Warm-champagne smart architectural LED shadow blade tucked under outer reveal
    pushLocalBox(b.glow, w, -cant + 0.06, w.len + cant - 0.06, d0 + cant - 0.09, d0 + cant - 0.02, -0.16, -0.11, 0xffe3ab, 0xffe3ab);

    // 2. Razor-sharp cantilevered overhead aerodynamic horizon brow (H - 0.16 .. H + 0.10) with smoked-oak soffit
    pushLocalBox(b.timber, w, -0.82, w.len + 0.82, d0 + 0.04, d0 + cant - 0.06, H - 0.16, H - 0.07, oak, oak);
    pushLocalBox(b.metal, w, -cant - 0.04, w.len + cant + 0.04, d0 + 0.06, d0 + cant + 0.04, H - 0.07, H + 0.1, titanium, titTop);
    pushLocalBox(b.bronze, w, -cant - 0.06, w.len + cant + 0.06, d0 + cant, d0 + cant + 0.08, H - 0.04, H + 0.08, champagneBronze, bronzeTop);
    // Razor-thin continuous champagne-ice gallery LED blade along wing lip (sophisticated glow, never heavy gaming bar!)
    pushLocalBox(b.glow, w, -cant, w.len + cant, d0 + cant + 0.05, d0 + cant + 0.09, H - 0.11, H - 0.06, 0xffe5b8, 0xfff0d4);

    // 3. Edge-on slender brushed champagne-bronze vertical knife-fins + micro-terrace glass balustrades
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      pushLocalBox(b.metal, w, sa + 0.02, sb - 0.02, d0 + 0.02, d0 + 0.08, 0.22, H - 0.33, titanium, titTop);
      const count = Math.max(1, Math.floor(span / 2.2));
      for (let i = 1; i <= count; i++) {
        const sc = sa + (span * i) / (count + 1);
        // Ultra-thin 4.5cm brushed bronze vertical knife blade (ZERO chunky pillars!)
        pushLocalBox(b.bronze, w, sc - 0.022, sc + 0.022, d0 + 0.08, d0 + cant - 0.12, 0.08, H - 0.16, champagneBronze, bronzeTop);
      }
      // Frameless laminated glass sky-loggia balustrade & recessed architectural planter along cantilevered apron
      if (span >= 1.9) {
        pushLocalBox(b.smokedGlass, w, sa + 0.12, sb - 0.12, d0 + cant - 0.08, d0 + cant - 0.05, 0.09, 0.96, 0x6285a0, 0x8db2ce);
        pushLocalBox(b.bronze, w, sa + 0.1, sb - 0.1, d0 + cant - 0.09, d0 + cant - 0.04, 0.96, 1.0, champagneBronze, bronzeTop);
        pushLocalBox(b.metal, w, sa + 0.28, sb - 0.28, d0 + 0.2, d0 + 0.54, 0.08, 0.4, titanium, titTop);
        pushLocalBox(b.foliage, w, sa + 0.34, sb - 0.34, d0 + 0.26, d0 + 0.48, 0.4, 0.84, leaf, 0x578c59);
      }
    }

    // Illuminated champagne-bronze glazing frames on DOMOLUX openings
    for (const op of w.openings) {
      pushLocalBox(b.bronze, w, op.s0 - 0.04, op.s0 + 0.015, d0, d0 + 0.22, op.sill, op.top + 0.04, champagneBronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s1 - 0.015, op.s1 + 0.04, d0, d0 + 0.22, op.sill, op.top + 0.04, champagneBronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s0 - 0.04, op.s1 + 0.04, d0, d0 + 0.24, op.top, op.top + 0.045, champagneBronze, bronzeTop);
    }
  }

  // HERO FLAGSHIP 3D BACKLIT DOMOLUX SIGNAGE (mounted on East Hero Wing, West Arrival Wing & North/South Wing Crowns!)
  const eastAtrium = sp.find(isEastAtriumBay);
  if (eastAtrium) {
    const [sx, sz] = pointOnSpan(eastAtrium, -0.5, eastAtrium.dOut + 1.04);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "DOMOLUX",
      center: [sx, H - 0.36, sz],
      ax: signReadAxis(eastAtrium.out),
      out: eastAtrium.out,
      letterH: 0.56,
      depth: 0.1,
      letterColor: bronzeTop,
      letterTopColor: 0xf4dca8,
      haloColor: 0xffe4ad,
      backingColor: titanium,
      emblem: "domolux",
    });
  }
  const westAtrium = sp.find(isWestAtriumBay);
  if (westAtrium) {
    const [sx, sz] = pointOnSpan(westAtrium, -0.5, westAtrium.dOut + 1.04);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "DOMOLUX",
      center: [sx, H - 0.36, sz],
      ax: signReadAxis(westAtrium.out),
      out: westAtrium.out,
      letterH: 0.52,
      depth: 0.095,
      letterColor: bronzeTop,
      letterTopColor: 0xf4dca8,
      haloColor: 0xffe4ad,
      backingColor: titanium,
      emblem: "domolux",
    });
  }
  // Secondary North & South crown corner blades so DOMOLUX reads clearly from end elevations too!
  const northSpan = sp.find((w) => w.out[1] < -0.7 && Math.abs(w.a[1] + 26.38) < 0.3);
  if (northSpan && northSpan.len >= 4.0) {
    const mx = (northSpan.a[0] + northSpan.b[0]) / 2;
    const mz = northSpan.a[1] + northSpan.out[1] * (northSpan.dOut + 1.18);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "DOMOLUX",
      center: [mx, H - 0.34, mz],
      ax: signReadAxis(northSpan.out),
      out: northSpan.out,
      letterH: 0.44,
      depth: 0.08,
      letterColor: bronzeTop,
      letterTopColor: 0xf4dca8,
      haloColor: 0xffe4ad,
      backingColor: titanium,
    });
  }
  const southSpan = sp.find((w) => w.out[1] > 0.7 && Math.abs(w.a[1] - 29.44) < 0.3);
  if (southSpan && southSpan.len >= 4.0) {
    const mx = (southSpan.a[0] + southSpan.b[0]) / 2;
    const mz = southSpan.a[1] + southSpan.out[1] * (southSpan.dOut + 1.18);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "DOMOLUX",
      center: [mx, H - 0.34, mz],
      ax: signReadAxis(southSpan.out),
      out: southSpan.out,
      letterH: 0.44,
      depth: 0.08,
      letterColor: bronzeTop,
      letterTopColor: 0xf4dca8,
      haloColor: 0xffe4ad,
      backingColor: titanium,
    });
  }
}

function buildLevel4Law(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  // 100% Anti-Colonnade Executive Penthouse: architectural slate-zinc + satin antique-bronze rainscreen & slim micro-fins (ZERO Greek pillars!)
  const zinc = 0x434a58;
  const zincTop = 0x596272;
  const slateBronze = 0x67584c;
  const bronzeFin = 0xcfa66c;
  const bronzeTop = 0xf5daaa;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    buildUnifiedCurtainAndAtrium(w, b, H, slateBronze, bronzeTop, 0x3b424d, bronzeFin, true);

    // Modern cantilevered executive roofline cornice blade (0.64m overhang with warm 2700K soffit wash)
    pushLocalBox(b.obsidian, w, -0.64, w.len + 0.64, d0 + 0.02, d0 + 0.64, H - 0.14, H + 0.18, zinc, zincTop);
    pushLocalBox(b.bronze, w, -0.66, w.len + 0.66, d0 + 0.6, d0 + 0.68, H - 0.12, H + 0.14, bronzeFin, bronzeTop);
    pushLocalBox(b.glow, w, -0.56, w.len + 0.56, d0 + 0.54, d0 + 0.62, H - 0.17, H - 0.13, 0xffd596, 0xffd596);

    // Large-format zinc & bronze rainscreen cassettes with crisp horizontal shadow reveals + ultra-thin bronze micro-fins
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      pushLocalBox(b.obsidian, w, sa + 0.02, sb - 0.02, d0 + 0.02, d0 + 0.09, 0.22, H * 0.5 - 0.02, zinc, zincTop);
      pushLocalBox(b.bronze, w, sa + 0.02, sb - 0.02, d0 + 0.02, d0 + 0.09, H * 0.5 + 0.02, H - 0.32, slateBronze, 0x62564b);
      const count = Math.max(1, Math.floor(span / 1.8));
      for (let i = 1; i <= count; i++) {
        const sc = sa + (span * i) / (count + 1);
        // Ultra-slim edge-on bronze blade fin (0.04m wide — ZERO bulky classical column!)
        pushLocalBox(b.bronze, w, sc - 0.02, sc + 0.02, d0 + 0.09, d0 + 0.22, 0.22, H - 0.18, bronzeFin, bronzeTop);
      }
    }

    // Recessed bronze panoramic surrounds + frameless dark-glass Juliet balustrades across panoramic executive windows
    for (const op of w.openings) {
      pushLocalBox(b.bronze, w, op.s0 - 0.05, op.s0 + 0.02, d0, d0 + 0.22, op.sill, op.top + 0.05, slateBronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s1 - 0.02, op.s1 + 0.05, d0, d0 + 0.22, op.sill, op.top + 0.05, slateBronze, bronzeTop);
      if (op.type === "window" && op.s1 - op.s0 >= 1.5) {
        // Juliet laminated smoked-glass guard + brushed bronze handrail
        pushLocalBox(b.smokedGlass, w, op.s0 + 0.04, op.s1 - 0.04, d0 + 0.16, d0 + 0.19, op.sill + 0.06, Math.min(op.top - 0.4, op.sill + 0.88), 0x4b6a82, 0x6e92ad);
        pushLocalBox(b.bronze, w, op.s0 + 0.02, op.s1 - 0.02, d0 + 0.15, d0 + 0.2, Math.min(op.top - 0.36, op.sill + 0.88), Math.min(op.top - 0.32, op.sill + 0.92), bronzeFin, bronzeTop);
      }
    }
  }

  // Physical 3D Extruded Brushed-Bronze LAW FIRM Signs on East Atrium & West Executive Cornice
  const eastAtrium = sp.find(isEastAtriumBay);
  if (eastAtrium) {
    const [sx, sz] = pointOnSpan(eastAtrium, -0.5, eastAtrium.dOut + 0.7);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "LAW FIRM",
      center: [sx, H - 0.26, sz],
      ax: signReadAxis(eastAtrium.out),
      out: eastAtrium.out,
      letterH: 0.38,
      depth: 0.075,
      letterColor: bronzeTop,
      letterTopColor: 0xf2d9aa,
      haloColor: 0xffd99c,
      backingColor: zinc,
    });
  }
  const westAtrium = sp.find(isWestAtriumBay);
  if (westAtrium) {
    const [sx, sz] = pointOnSpan(westAtrium, -0.5, westAtrium.dOut + 0.7);
    pushExtrudedTenantSign(b.bronze, b.obsidian, b.glow, {
      text: "LAW FIRM",
      center: [sx, H - 0.26, sz],
      ax: signReadAxis(westAtrium.out),
      out: westAtrium.out,
      letterH: 0.36,
      depth: 0.07,
      letterColor: bronzeTop,
      letterTopColor: 0xf2d9aa,
      haloColor: 0xffd99c,
      backingColor: zinc,
    });
  }
}

function buildLevel5RooftopResort(sp: ExteriorSpan[], b: EnvelopeBuffers, floor: Floor): void {
  const cedar = 0xb97d48;
  const cedarTop = 0xd2945a;
  const titanium = 0x2c3442;
  const bronzeAccent = 0xcfa96e;
  const stone = 0xded6c8;
  const leaf = 0x457446;

  // 1. Sky Pavilion sleek anodized frames & overhanging brow
  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    pushLocalBox(b.obsidian, w, -0.08, w.len + 0.08, d0, d0 + 0.34, floor.height - 0.2, floor.height + 0.1, titanium, 0x414a58);
    pushLocalBox(b.bronze, w, -0.1, w.len + 0.1, d0 + 0.3, d0 + 0.37, floor.height - 0.16, floor.height + 0.08, bronzeAccent, 0xe3c48e);
    pushLocalBox(b.timber, w, -0.04, w.len + 0.04, d0 + 0.02, d0 + 0.28, floor.height - 0.26, floor.height - 0.2, cedar, cedarTop);
    for (const op of w.openings) {
      pushLocalBox(b.obsidian, w, op.s0 - 0.04, op.s0 + 0.025, d0, d0 + 0.2, op.sill, op.top + 0.04, titanium, 0x414a58);
      pushLocalBox(b.obsidian, w, op.s1 - 0.025, op.s1 + 0.04, d0, d0 + 0.2, op.sill, op.top + 0.04, titanium, 0x414a58);
      pushLocalBox(b.smokedGlass, w, op.s0 + 0.02, op.s1 - 0.02, d0 + 0.01, d0 + 0.03, op.sill + 0.01, op.top, 0x4c6e8a, 0x6c90ad);
    }
  }

  // 2. Acoustic HVAC Louver Screen Enclosure around chillers roof_ac_1..4
  const [hx0, hx1, hz0, hz1, hTop] = [-12.52, -10.48, 2.48, 10.62, 1.68];
  pushWorldBox(b.stone, hx0 - 0.08, hz0 - 0.08, hx1 + 0.08, hz1 + 0.08, -0.02, 0.08, stone, 0xeae3d8);
  for (const px of [hx0, hx1]) {
    for (const pz of [hz0, (hz0 + hz1) / 2, hz1]) pushWorldBox(b.obsidian, px - 0.06, pz - 0.06, px + 0.06, pz + 0.06, 0.08, hTop, titanium, 0x414a58);
  }
  pushWorldBox(b.obsidian, hx0 - 0.06, hz0 - 0.06, hx1 + 0.06, hz1 + 0.06, hTop - 0.08, hTop, titanium, bronzeAccent);
  for (let ly = 0.24; ly < hTop - 0.14; ly += 0.19) {
    pushWorldBox(b.timber, hx0, hz0 + 0.06, hx0 + 0.05, hz1 - 0.06, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx1 - 0.05, hz0 + 0.06, hx1, hz1 - 0.06, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx0 + 0.06, hz0, hx1 - 0.06, hz0 + 0.05, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx0 + 0.06, hz1 - 0.05, hx1 - 0.06, hz1, ly, ly + 0.09, cedar, cedarTop);
  }
  for (let lz = hz0 + 0.25; lz <= hz1 - 0.25; lz += 0.42) {
    pushWorldBox(b.timber, hx0 + 0.05, lz, hx1 - 0.05, lz + 0.08, hTop - 0.04, hTop + 0.06, cedar, cedarTop);
  }

  // 3. Elevated North & South Resort Pergolas + Fire Lantern
  for (const [px0, pz0, px1, pz1, ph] of [[-7.25, -23.55, -0.35, -14.45, 2.75], [-7.25, 14.95, -0.35, 24.55, 2.75]]) {
    for (const cx of [px0 + 0.08, px1 - 0.08]) {
      for (const cz of [pz0 + 0.08, pz1 - 0.08]) pushWorldBox(b.bronze, cx - 0.12, cz - 0.12, cx + 0.12, cz + 0.12, 0.0, 0.2, bronzeAccent, 0xe0c088);
    }
    pushWorldBox(b.obsidian, px0 - 0.14, pz0 - 0.14, px1 + 0.14, pz0 + 0.04, ph - 0.08, ph + 0.16, titanium, 0x3b4452);
    pushWorldBox(b.obsidian, px0 - 0.14, pz1 - 0.04, px1 + 0.14, pz1 + 0.14, ph - 0.08, ph + 0.16, titanium, 0x3b4452);
    pushWorldBox(b.obsidian, px0 - 0.14, pz0, px0 + 0.04, pz1, ph - 0.08, ph + 0.16, titanium, 0x3b4452);
    pushWorldBox(b.obsidian, px1 - 0.04, pz0, px1 + 0.14, pz1, ph - 0.08, ph + 0.16, titanium, 0x3b4452);
    for (let z = pz0 + 0.35; z <= pz1 - 0.35; z += 0.55) pushWorldBox(b.timber, px0 + 0.05, z, px1 - 0.05, z + 0.08, ph - 0.04, ph + 0.12, cedar, cedarTop);
    pushWorldBox(b.glow, px0 + 0.08, pz0 + 0.08, px1 - 0.08, pz0 + 0.13, ph - 0.1, ph - 0.04, 0xffd796, 0xffd796);
    pushWorldBox(b.glow, px0 + 0.08, pz1 - 0.13, px1 - 0.08, pz1 - 0.08, ph - 0.1, ph - 0.04, 0xffd796, 0xffd796);
  }
  pushWorldBox(b.bronze, -4.02, -19.02, -3.58, -18.58, 0.42, 0.54, titanium, bronzeAccent);
  pushWorldBox(b.glow, -3.92, -18.92, -3.68, -18.68, 0.54, 0.68, 0xffb347, 0xffd480);

  // 4. Unified Full-Perimeter Frameless Glass Balustrades, Brushed Base Shoes, Handrails & Dark Metallic Parapet Coping
  const rails: [number, number, number, number][] = [
    [0.44, -26.25, 0.48, -3.1], // East North
    [0.44, 4.1, 0.48, 29.25], // East South
    [-7.65, -26.28, 0.48, -26.24], // North terrace coping & glass
    [-7.65, 29.24, 0.48, 29.28], // South terrace coping & glass
    [-14.88, 10.75, -14.84, 20.5], // West terrace edge
  ];
  for (const [rx0, rz0, rx1, rz1] of rails) {
    // Anodized parapet coping & brushed base shoe channel
    pushWorldBox(b.obsidian, rx0 - 0.08, rz0 - 0.08, rx1 + 0.08, rz1 + 0.08, -0.06, 0.12, titanium, 0x3b4452);
    // Frameless laminated tinted balustrade glass
    pushWorldBox(b.smokedGlass, rx0, rz0, rx1, rz1, 0.12, 1.04, 0x6a91b0, 0x8db4d2);
    // Crisp champagne-bronze top cap rail
    pushWorldBox(b.bronze, rx0 - 0.02, rz0 - 0.02, rx1 + 0.02, rz1 + 0.02, 1.04, 1.08, bronzeAccent, 0xe5c58e);
  }

  for (const pz of [-25.5, -7.8, 12.6, 28.4]) {
    pushWorldBox(b.stone, -14.2, pz - 0.24, -8.4, pz + 0.24, 0.02, 0.44, stone, 0xede7dc);
    pushWorldBox(b.foliage, -14.05, pz - 0.16, -8.55, pz + 0.16, 0.44, 0.88, leaf, 0x5c8b59);
  }
}

export function buildFloorFacadeEnvelope(
  building: Building,
  floor: Floor,
  rank: number,
  walls: readonly Wall[],
  wallBuckets: readonly number[],
  openings: readonly OpeningInfo[],
  targetGroup: Group,
  registry: PresentationMaterialRegistry,
): FacadeEnvelopeResult {
  const empty: FacadeEnvelopeResult = { glowMaterials: [], extraTextures: [], extraMaterials: [] };
  if (!building.settings.presentation_tier && !building.settings.landmark_site && !floor.archetype) return empty;
  const archetype = resolveFloorArchetype(floor, rank);
  if (!archetype) return empty;

  const sp = extractExteriorSpans(walls, wallBuckets, openings);
  const bufs: EnvelopeBuffers = {
    stone: new GeoBuffer(true),
    timber: new GeoBuffer(true),
    metal: new GeoBuffer(true),
    obsidian: new GeoBuffer(true),
    bronze: new GeoBuffer(true),
    terracotta: new GeoBuffer(true),
    foliage: new GeoBuffer(true),
    frostedGlass: new GeoBuffer(true),
    smokedGlass: new GeoBuffer(true),
    glow: new GeoBuffer(true),
  };

  switch (archetype) {
    case "clinic_travertine":
      buildLevel1DentalClinic(sp, bufs, floor.height);
      break;
    case "studio_timber_steel":
      buildLevel2Studio(sp, bufs, floor.height);
      break;
    case "domolux_monolith":
      buildLevel3Domolux(sp, bufs, floor.height);
      break;
    case "law_colonnade":
      buildLevel4Law(sp, bufs, floor.height);
      break;
    case "rooftop_sky_resort":
      buildLevel5RooftopResort(sp, bufs, floor);
      break;
  }

  const glowMat = new MeshBasicMaterial({ name: `env_glow_${floor.id}`, vertexColors: true, color: new Color(0xffffff) });
  empty.glowMaterials.push(glowMat);
  empty.extraMaterials.push(glowMat);

  const frostedMat = new MeshPhysicalMaterial({
    name: `env_frosted_glass_${floor.id}`,
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.5,
    transparent: true,
    opacity: 0.56,
    side: DoubleSide,
  });
  empty.extraMaterials.push(frostedMat);

  const smokedMat = new MeshPhysicalMaterial({
    name: `env_smoked_glass_${floor.id}`,
    vertexColors: true,
    roughness: 0.06,
    metalness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.3,
    side: DoubleSide,
  });
  empty.extraMaterials.push(smokedMat);

  const layerDefs: { key: string; buf: GeoBuffer; mat: Material; renderOrder?: number; castShadow?: boolean }[] = [
    { key: "stone", buf: bufs.stone, mat: registry.getArchitecturalVertexMaterial({ key: "env_stone", roughness: 0.58, metalness: 0.08 }) },
    { key: "timber", buf: bufs.timber, mat: registry.getArchitecturalVertexMaterial({ key: "env_timber", roughness: 0.52, metalness: 0.02 }) },
    { key: "metal", buf: bufs.metal, mat: registry.getArchitecturalVertexMaterial({ key: "env_metal", roughness: 0.34, metalness: 0.28 }) },
    { key: "obsidian", buf: bufs.obsidian, mat: registry.getArchitecturalVertexMaterial({ key: "env_obsidian", roughness: 0.38, metalness: 0.24 }) },
    { key: "bronze", buf: bufs.bronze, mat: registry.getArchitecturalVertexMaterial({ key: "env_bronze", roughness: 0.28, metalness: 0.34, emissiveHex: 0x3b2c14, emissiveIntensity: 0.14 }) },
    { key: "terracotta", buf: bufs.terracotta, mat: registry.getArchitecturalVertexMaterial({ key: "env_terracotta", roughness: 0.7, metalness: 0.04 }) },
    { key: "foliage", buf: bufs.foliage, mat: registry.getArchitecturalVertexMaterial({ key: "env_foliage", roughness: 0.82, metalness: 0.0 }) },
    { key: "frosted", buf: bufs.frostedGlass, mat: frostedMat, renderOrder: 4, castShadow: false },
    { key: "smoked", buf: bufs.smokedGlass, mat: smokedMat, renderOrder: 4, castShadow: false },
    { key: "glow", buf: bufs.glow, mat: glowMat, castShadow: false },
  ];

  for (const def of layerDefs) {
    if (def.buf.count === 0) continue;
    const mesh = new Mesh(def.buf.geometry(), def.mat);
    mesh.name = `facade-${archetype}-${def.key}`;
    mesh.castShadow = def.castShadow ?? true;
    mesh.receiveShadow = true;
    if (def.renderOrder !== undefined) mesh.renderOrder = def.renderOrder;
    targetGroup.add(mesh);
  }

  return empty;
}

export function clearSignageUnusedHelper(): number {
  return estimateSignWidth("DOMOLUX", 0.5);
}
