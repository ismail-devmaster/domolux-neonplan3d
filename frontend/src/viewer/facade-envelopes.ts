/**
 * Five-World Architectural Facade Envelopes, Ceiling Soffits & Rooftop Resort Builder.
 * Strictly preserves all validated room geometry, openings, staircases, furniture, and rooftop zones
 * while articulating distinct 3D exterior depth, materials, louvers, exoskeletons, and lighting per level.
 */

import { CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, type Material } from "three";
import type { Building, Floor, FloorArchetype, Vec2 } from "../model.ts";
import { ALWAYS, GeoBuffer, pushPrism } from "./geo.ts";
import type { OpeningInfo } from "./build.ts";
import type { Wall } from "../geometry/walls.ts";
import type { PresentationMaterialRegistry } from "./presentation-materials.ts";
import { createSignageTexture } from "./landmark-site.ts";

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

/** Projects wall-local frame `(s, dFromCenter, y)` into world/floor `(x, y, z)`. */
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
  // ax x out = (ax.x * (-ax.x) - ax.z * ax.z) = -1 -> reverse winding vs CCW so out faces outwards cleanly
  const poly: Vec2[] = [pt(s0, d0), pt(s0, d1), pt(s1, d1), pt(s1, d0)];
  pushPrism(buf, poly, y0, y1, side, top, { aoFrom: y0, bottom, fold });
}

function pushWorldBox(buf: GeoBuffer, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, side: number, top = side, bottom = true): void {
  if (x1 <= x0 + 1e-4 || z1 <= z0 + 1e-4 || y1 <= y0 + 1e-4) return;
  pushPrism(buf, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, side, top, { aoFrom: y0, bottom });
}

/** Rotated fin in wall local coordinates `(sCenter, dCenter, wAlong, depthOut, rotRad)`. */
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

export function extractExteriorSpans(
  walls: readonly Wall[],
  wallBuckets: readonly number[],
  openings: readonly OpeningInfo[],
): ExteriorSpan[] {
  const spans: ExteriorSpan[] = [];
  for (let wi = 0; wi < walls.length; wi++) {
    const w = walls[wi];
    if (!w.exterior || w.free) continue;
    const dx = w.b[0] - w.a[0];
    const dz = w.b[1] - w.a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.2) continue;
    const ax: Vec2 = [dx / len, dz / len];
    // Room lies on LEFT of a->b -> outward normal is RIGHT: [ax[1], -ax[0]]
    const out: Vec2 = [ax[1], -ax[0]];
    const dOut = w.right;

    const wallOpenings: ExteriorSpan["openings"] = [];
    for (const op of openings) {
      if (!op.exterior) continue;
      // Check colinearity & wall proximity
      const dotAx = Math.abs(op.axis[0] * ax[0] + op.axis[1] * ax[1]);
      if (dotAx < 0.98) continue;
      const distLine = Math.abs((op.start[0] - w.a[0]) * out[0] + (op.start[1] - w.a[1]) * out[1]);
      if (distLine > 0.25) continue;
      const midProj = (op.start[0] - w.a[0]) * ax[0] + (op.start[1] - w.a[1]) * ax[1] + (op.axis[0] * ax[0] + op.axis[1] * ax[1]) * (op.width / 2);
      if (midProj < -0.1 || midProj > len + 0.1) continue;
      const p0 = (op.start[0] - w.a[0]) * ax[0] + (op.start[1] - w.a[1]) * ax[1];
      const p1 = p0 + (op.axis[0] * ax[0] + op.axis[1] * ax[1]) * op.width;
      const s0 = Math.max(0, Math.min(p0, p1));
      const s1 = Math.min(len, Math.max(p0, p1));
      if (s1 - s0 > 0.05) {
        wallOpenings.push({ s0, s1, sill: op.sill, top: op.top, type: op.opening.type, style: op.opening.style ?? null });
      }
    }
    wallOpenings.sort((x, y) => x.s0 - y.s0);

    // Subtract padded opening intervals cleanly from [0, len]
    const solids: [number, number][] = [];
    let cursor = 0;
    for (const op of wallOpenings) {
      const p0 = Math.max(0, op.s0 - 0.06);
      const p1 = Math.min(len, op.s1 + 0.06);
      if (p0 - cursor > 0.18) solids.push([cursor, p0]);
      cursor = Math.max(cursor, p1);
    }
    if (len - cursor > 0.18) solids.push([cursor, len]);

    spans.push({
      wall: w,
      bucket: wallBuckets[wi] ?? 0,
      a: w.a,
      b: w.b,
      ax,
      out,
      len,
      dOut,
      openings: wallOpenings,
      solidSegments: solids,
    });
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

function buildLevel1Clinic(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  const travertine = 0xeae1d2;
  const travTop = 0xf4ede0;
  const champagne = 0xcbbba0;
  const planterSoil = 0x4c3b2c;
  const leaf = 0x497349;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    // Continuous honed travertine base apron & ivory cornice brow
    pushLocalBox(b.stone, w, -0.05, w.len + 0.05, d0, d0 + 0.18, -0.18, 0.36, travertine, travTop);
    pushLocalBox(b.stone, w, -0.08, w.len + 0.08, d0, d0 + 0.3, H - 0.34, H + 0.04, travTop, 0xf8f4ec);

    // Sculpted pale travertine pilaster fins spaced carefully outside openings
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      const count = Math.max(1, Math.floor(span / 2.2));
      for (let i = 0; i <= count; i++) {
        const sc = sa + 0.14 + (count > 0 ? ((span - 0.28) * i) / count : 0);
        if (sc - 0.1 < sa || sc + 0.1 > sb) continue;
        // Double-step fluted stone pier relief
        pushLocalBox(b.stone, w, sc - 0.11, sc + 0.11, d0, d0 + 0.22, 0.36, H - 0.34, travertine, travTop);
        pushLocalBox(b.stone, w, sc - 0.05, sc + 0.05, d0 + 0.22, d0 + 0.29, 0.36, H - 0.34, 0xf1e9db, travTop);
      }
      // Stone-coped clinical perimeter planter troughs on spacious solid street bays (not inside courtyard entry [-8.2..-7.5])
      if (span >= 2.1 && !(Math.abs(w.a[0] + 7.87) < 0.25 && w.out[0] < -0.5)) {
        pushLocalBox(b.stone, w, sa + 0.22, sb - 0.22, d0 + 0.18, d0 + 0.66, -0.02, 0.44, 0xdcd4c6, travTop);
        pushLocalBox(b.foliage, w, sa + 0.3, sb - 0.3, d0 + 0.26, d0 + 0.58, 0.44, 0.5, planterSoil, planterSoil);
        pushLocalBox(b.foliage, w, sa + 0.36, sb - 0.36, d0 + 0.3, d0 + 0.54, 0.5, 0.92, leaf, 0x5c8b59);
      }
    }

    // Champagne-silver slimline deep window/door reveals + frosted clinical lower privacy band
    for (const op of w.openings) {
      pushLocalBox(b.metal, w, op.s0 - 0.06, op.s1 + 0.06, d0, d0 + 0.2, op.top, op.top + 0.1, champagne, 0xdfd3be);
      pushLocalBox(b.metal, w, op.s0 - 0.05, op.s0 + 0.03, d0, d0 + 0.16, op.sill, op.top, champagne, champagne);
      pushLocalBox(b.metal, w, op.s1 - 0.03, op.s1 + 0.05, d0, d0 + 0.16, op.sill, op.top, champagne, champagne);
      if (op.type === "window") {
        pushLocalBox(b.stone, w, op.s0 - 0.07, op.s1 + 0.07, d0, d0 + 0.24, Math.max(0.05, op.sill - 0.08), op.sill + 0.01, travTop, travTop);
        // Frosted medical privacy band across lower 0.68m of glazing
        pushLocalBox(b.frostedGlass, w, op.s0 + 0.04, op.s1 - 0.04, d0 + 0.01, d0 + 0.04, op.sill + 0.02, Math.min(op.top - 0.25, op.sill + 0.72), 0xd8eaef, 0xe8f3f7);
      } else if (op.style === "front_glass") {
        // Warm recessed clinic vestibule glow header
        pushLocalBox(b.glow, w, op.s0, op.s1, d0 + 0.04, d0 + 0.16, op.top + 0.1, op.top + 0.16, 0xffe4b3, 0xffe4b3);
      }
    }
  }
  // Crisp ivory perimeter ceiling cove soffit trim (leaves center ceiling clear for interior views)
  pushWorldBox(b.stone, -7.8, -26.3, 0.54, -25.85, H - 0.28, H - 0.08, 0xf6f3ec, 0xffffff);
  pushWorldBox(b.glow, -7.75, -25.85, 0.5, -25.78, H - 0.24, H - 0.16, 0xfff3dd, 0xfff3dd);
}

function buildLevel2Studio(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  const charcoal = 0x222731;
  const cedar = 0xb97a44;
  const cedarTop = 0xd09058;
  const terracotta = 0xb6593a;
  const leaf = 0x578349;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    // Dynamic offset slab band + alternating terracotta studio accent ribs
    pushLocalBox(b.obsidian, w, -0.06, w.len + 0.06, d0, d0 + 0.22, -0.16, 0.18, charcoal, 0x2f3644);
    pushLocalBox(b.obsidian, w, -0.1, w.len + 0.1, d0, d0 + 0.36, H - 0.26, H + 0.06, charcoal, 0x323947);

    // Rhythmic angled cedar brise-soleil louver blades along solid wall bays (never blocking windows!)
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      if (span >= 0.7) {
        // Terracotta accent spandrel pocket on wide solid studio bays
        pushLocalBox(b.terracotta, w, sa + 0.14, sb - 0.14, d0, d0 + 0.08, 0.18, 0.85, terracotta, 0xc86a4b);
      }
      for (let s = sa + 0.28; s < sb - 0.24; s += 0.58) {
        pushAngledFin(b.timber, w, s, d0 + 0.18, 0.08, 0.38, 0.4, 0.18, H - 0.26, cedar, cedarTop);
      }
      // Cantilevered mid-height planter box on creative bays facing North/East/South
      if (span >= 2.2) {
        pushLocalBox(b.obsidian, w, sa + 0.3, Math.min(sb - 0.3, sa + 2.4), d0 + 0.22, d0 + 0.62, 0.18, 0.56, charcoal, 0x2f3644);
        pushLocalBox(b.foliage, w, sa + 0.38, Math.min(sb - 0.38, sa + 2.32), d0 + 0.28, d0 + 0.56, 0.56, 1.05, leaf, 0x6b9a58);
      }
    }

    // Projecting asymmetrical matte-charcoal steel picture-frame loggias + cantilevered sun-shade blades around openings
    for (let oi = 0; oi < w.openings.length; oi++) {
      const op = w.openings[oi];
      const pad = 0.08;
      const proj = oi % 2 === 0 ? 0.48 : 0.34; // asymmetrical kinetic depth rhythm!
      // Deep charcoal frame jambs + sill + projecting overhead sun blade
      pushLocalBox(b.obsidian, w, op.s0 - pad, op.s0 + 0.03, d0, d0 + proj, op.sill - 0.04, op.top + 0.06, charcoal, 0x353c4a);
      pushLocalBox(b.obsidian, w, op.s1 - 0.03, op.s1 + pad, d0, d0 + proj, op.sill - 0.04, op.top + 0.06, charcoal, 0x353c4a);
      pushLocalBox(b.obsidian, w, op.s0 - pad, op.s1 + pad, d0, d0 + proj, op.sill - 0.06, op.sill + 0.02, charcoal, 0x353c4a);
      pushLocalBox(b.obsidian, w, op.s0 - pad - 0.12, op.s1 + pad + 0.12, d0, d0 + proj + 0.16, op.top, op.top + 0.12, charcoal, 0x353c4a);
      // Warm timber soffit slats under each projecting window brow
      for (let ls = op.s0; ls <= op.s1; ls += 0.36) {
        pushLocalBox(b.timber, w, ls, ls + 0.1, d0 + 0.06, d0 + proj + 0.08, op.top - 0.05, op.top, cedar, cedarTop);
      }
      // Studio asymmetric vertical mullion divider inside wide windows
      if (op.type === "window" && op.s1 - op.s0 > 2.0) {
        const mx = op.s0 + (op.s1 - op.s0) * 0.36;
        pushLocalBox(b.obsidian, w, mx - 0.025, mx + 0.025, d0 + 0.02, d0 + 0.14, op.sill, op.top, charcoal, charcoal);
      }
    }
  }
  // Visible warm slatted timber soffit ribs along perimeter studio gallery zone
  for (let z = -18.5; z <= 21.5; z += 1.6) {
    pushWorldBox(b.timber, -7.8, z, -5.8, z + 0.12, H - 0.24, H - 0.08, cedar, cedarTop);
  }
}

function buildLevel3Domolux(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number, group: Group, registry: PresentationMaterialRegistry, extraMaterials: Material[], extraTextures: CanvasTexture[]): void {
  const obsidian = 0x141820;
  const obsTop = 0x232936;
  const bronze = 0xc39c62;
  const bronzeTop = 0xd9b67e;
  const oak = 0x523726;
  const leaf = 0x3d6941;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    const cant = 0.84; // Projecting landmark cantilever framing the entire 3rd floor!

    // Lower projecting obsidian mega-slab brow (-0.24..0.06) + warm smoked-oak soffit underside + hairline warm/cyan LED reveal
    pushLocalBox(b.obsidian, w, -0.84, w.len + 0.84, d0, d0 + cant, -0.1, 0.08, obsidian, obsTop);
    pushLocalBox(b.timber, w, -0.78, w.len + 0.78, d0 + 0.04, d0 + cant - 0.06, -0.18, -0.1, oak, oak);
    pushLocalBox(b.obsidian, w, -0.84, w.len + 0.84, d0 + cant - 0.06, d0 + cant + 0.02, -0.22, 0.08, bronze, bronzeTop);
    pushLocalBox(b.glow, w, -0.8, w.len + 0.8, d0 + cant - 0.08, d0 + cant - 0.01, -0.24, -0.19, 0xffe0a3, 0xffe0a3);

    // Upper projecting obsidian mega-cornice (H - 0.30 .. H + 0.14) + smoked oak soffit + hairline cyan/gold architectural LED band
    pushLocalBox(b.obsidian, w, -0.86, w.len + 0.86, d0, d0 + cant + 0.04, H - 0.22, H + 0.14, obsidian, obsTop);
    pushLocalBox(b.timber, w, -0.8, w.len + 0.8, d0 + 0.04, d0 + cant - 0.04, H - 0.3, H - 0.22, oak, oak);
    pushLocalBox(b.bronze, w, -0.88, w.len + 0.88, d0 + cant - 0.02, d0 + cant + 0.06, H - 0.04, H + 0.1, bronze, bronzeTop);
    pushLocalBox(b.glow, w, -0.84, w.len + 0.84, d0 + cant, d0 + cant + 0.07, H - 0.14, H - 0.08, 0x5be4ff, 0x80ecff);

    // Corner exoskeleton buttresses + structural diagrid/rib piers between openings
    pushLocalBox(b.obsidian, w, -0.16, 0.14, d0, d0 + cant, 0.08, H - 0.22, obsidian, obsTop);
    pushLocalBox(b.bronze, w, -0.05, 0.05, d0 + cant - 0.05, d0 + cant + 0.03, 0.08, H - 0.22, bronze, bronzeTop);
    pushLocalBox(b.obsidian, w, w.len - 0.14, w.len + 0.16, d0, d0 + cant, 0.08, H - 0.22, obsidian, obsTop);
    pushLocalBox(b.bronze, w, w.len - 0.05, w.len + 0.05, d0 + cant - 0.05, d0 + cant + 0.03, 0.08, H - 0.22, bronze, bronzeTop);

    // Smoked glass corner blades + structural bronze exoskeleton fins on solid segments
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      const step = Math.max(1, Math.floor(span / 2.6));
      for (let i = 1; i <= step; i++) {
        const sc = sa + (span * i) / (step + 1);
        pushLocalBox(b.obsidian, w, sc - 0.09, sc + 0.09, d0, d0 + cant - 0.08, 0.08, H - 0.22, obsidian, obsTop);
        pushLocalBox(b.bronze, w, sc - 0.035, sc + 0.035, d0 + cant - 0.08, d0 + cant, 0.08, H - 0.22, bronze, bronzeTop);
      }
      // Smoked-glass architectural fins & recessed cantilevered sky-planter pockets on broad cantilevered terraces
      if (span >= 1.8) {
        pushLocalBox(b.smokedGlass, w, sa + 0.15, sa + 0.22, d0 + 0.14, d0 + cant - 0.14, 0.1, H - 0.3, 0x263244, 0x324258);
        pushLocalBox(b.obsidian, w, sa + 0.28, sb - 0.28, d0 + 0.26, d0 + cant - 0.12, 0.08, 0.44, obsidian, obsTop);
        pushLocalBox(b.foliage, w, sa + 0.36, sb - 0.36, d0 + 0.34, d0 + cant - 0.2, 0.44, 0.92, leaf, 0x4f8352);
      }
    }

    // Showcase DOMOLUX glazing portals with brushed champagne-bronze outer chamfer & fine mullions
    for (const op of w.openings) {
      pushLocalBox(b.bronze, w, op.s0 - 0.06, op.s0 + 0.02, d0, d0 + 0.28, op.sill - 0.04, op.top + 0.06, bronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s1 - 0.02, op.s1 + 0.06, d0, d0 + 0.28, op.sill - 0.04, op.top + 0.06, bronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s0 - 0.06, op.s1 + 0.06, d0, d0 + 0.3, op.top, op.top + 0.06, bronze, bronzeTop);
      pushLocalBox(b.bronze, w, op.s0 - 0.06, op.s1 + 0.06, d0, d0 + 0.28, op.sill - 0.05, op.sill + 0.02, bronze, bronzeTop);
    }
  }

  // Dramatic backlit DOMOLUX Flagship Fascia Signage Crest on East Showcase (+X) & Arrival West (-X)
  void registry;
  const crestTex = createSignageTexture("DOMOLUX", "SIGNATURE HEADQUARTERS · LEVEL 03", "#dfc088");
  if (crestTex) {
    extraTextures.push(crestTex);
    const crestMat = new MeshStandardMaterial({
      map: crestTex,
      roughness: 0.25,
      metalness: 0.35,
      emissive: new Color(0x7c6544),
      emissiveMap: crestTex,
      emissiveIntensity: 0.96,
      side: DoubleSide,
    });
    extraMaterials.push(crestMat);
    const signGeo = new PlaneGeometry(3.8, 0.68);

    // East Showcase Exoskeleton Band (x = 1.77m outer face, proudly visible in hero & close-ups)
    const signE = new Mesh(signGeo, crestMat);
    signE.name = "facade-domolux-sign-e";
    signE.position.set(1.78, H - 0.08, -0.5);
    signE.rotation.y = Math.PI / 2;
    group.add(signE);

    // West Courtyard Arrival Exoskeleton Band (x = -9.04m outer face, facing canopy arrival!)
    const signW = new Mesh(signGeo, crestMat);
    signW.name = "facade-domolux-sign-w";
    signW.position.set(-9.04, H - 0.08, -0.5);
    signW.rotation.y = -Math.PI / 2;
    group.add(signW);
  }

  // L3 obsidian & bronze coffered gallery ceiling soffit + warm perimeter cove light
  pushWorldBox(b.obsidian, -7.8, -26.3, 0.54, -25.6, H - 0.28, H - 0.06, obsidian, obsTop);
  pushWorldBox(b.glow, -7.7, -25.6, 0.5, -25.52, H - 0.24, H - 0.16, 0xffd796, 0xffd796);
}

function buildLevel4Law(sp: ExteriorSpan[], b: EnvelopeBuffers, H: number): void {
  const limestone = 0xe4dac8;
  const limTop = 0xf0e8d9;
  const limShade = 0xd6cab6;
  const darkBronze = 0x352b23;

  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    // Lower classical molded limestone water-table sill & upper triple-step cornice entablature
    pushLocalBox(b.stone, w, -0.1, w.len + 0.1, d0, d0 + 0.34, -0.16, 0.28, limestone, limTop);
    pushLocalBox(b.stone, w, -0.18, w.len + 0.18, d0, d0 + 0.44, H - 0.36, H - 0.12, limestone, limTop);
    pushLocalBox(b.stone, w, -0.24, w.len + 0.24, d0, d0 + 0.56, H - 0.12, H + 0.12, limShade, limTop);
    pushLocalBox(b.bronze, w, -0.25, w.len + 0.25, d0 + 0.52, d0 + 0.58, H - 0.1, H + 0.04, darkBronze, 0x524234);

    // Stately fluted limestone colonnade pilasters (0.28m wide x 0.42m deep) spaced cleanly outside openings
    for (const [sa, sb] of w.solidSegments) {
      const span = sb - sa;
      const count = Math.max(1, Math.floor(span / 1.45));
      for (let i = 0; i <= count; i++) {
        const sc = sa + 0.18 + (count > 0 ? ((span - 0.36) * i) / count : 0);
        if (sc - 0.14 < sa || sc + 0.14 > sb) continue;
        // Main limestone fin column
        pushLocalBox(b.stone, w, sc - 0.13, sc + 0.13, d0, d0 + 0.34, 0.28, H - 0.36, limestone, limTop);
        // Sculpted twin vertical outer flutes casting vertical shadow lines
        pushLocalBox(b.stone, w, sc - 0.11, sc - 0.03, d0 + 0.34, d0 + 0.43, 0.28, H - 0.36, limShade, limTop);
        pushLocalBox(b.stone, w, sc + 0.03, sc + 0.11, d0 + 0.34, d0 + 0.43, 0.28, H - 0.36, limShade, limTop);
        // Subtle warm architectural up/down grazing glow spot at colonnade base
        pushLocalBox(b.glow, w, sc - 0.04, sc + 0.04, d0 + 0.35, d0 + 0.42, 0.29, 0.35, 0xffd28e, 0xffd28e);
      }
    }

    // Deep-set dark-bronze classical window surrounds & central transom bars
    for (const op of w.openings) {
      pushLocalBox(b.bronze, w, op.s0 - 0.08, op.s0 + 0.04, d0, d0 + 0.28, op.sill - 0.04, op.top + 0.08, darkBronze, darkBronze);
      pushLocalBox(b.bronze, w, op.s1 - 0.04, op.s1 + 0.08, d0, d0 + 0.28, op.sill - 0.04, op.top + 0.08, darkBronze, darkBronze);
      pushLocalBox(b.bronze, w, op.s0 - 0.08, op.s1 + 0.08, d0, d0 + 0.32, op.top, op.top + 0.1, darkBronze, 0x524234);
      if (op.type === "window") {
        // Horizontal upper transom bar & classical stone sill ledge
        const ty = op.top - (op.top - op.sill) * 0.26;
        pushLocalBox(b.bronze, w, op.s0, op.s1, d0 + 0.04, d0 + 0.18, ty - 0.025, ty + 0.025, darkBronze, darkBronze);
        pushLocalBox(b.stone, w, op.s0 - 0.09, op.s1 + 0.09, d0, d0 + 0.3, Math.max(0.06, op.sill - 0.08), op.sill + 0.01, limTop, limTop);
      }
    }
  }
}

function buildLevel5RooftopResort(sp: ExteriorSpan[], b: EnvelopeBuffers, floor: Floor): void {
  const cedar = 0xb97d48;
  const cedarTop = 0xd2945a;
  const bronze = 0x26221e;
  const bronzeAccent = 0xc39c62;
  const stone = 0xded6c8;
  const leaf = 0x457446;

  // 1. Central Sky Pavilion bronze mullions & projecting overhanging roof brow (respecting pavilion walls)
  for (const w of sp) {
    const d0 = w.dOut + 0.008;
    pushLocalBox(b.bronze, w, -0.06, w.len + 0.06, d0, d0 + 0.28, floor.height - 0.22, floor.height + 0.08, bronze, 0x3b3530);
    pushLocalBox(b.timber, w, -0.04, w.len + 0.04, d0 + 0.02, d0 + 0.24, floor.height - 0.27, floor.height - 0.22, cedar, cedarTop);
    for (const op of w.openings) {
      pushLocalBox(b.bronze, w, op.s0 - 0.05, op.s0 + 0.03, d0, d0 + 0.22, op.sill, op.top + 0.05, bronze, 0x3b3530);
      pushLocalBox(b.bronze, w, op.s1 - 0.03, op.s1 + 0.05, d0, d0 + 0.22, op.sill, op.top + 0.05, bronze, 0x3b3530);
      pushLocalBox(b.bronze, w, op.s0 - 0.05, op.s1 + 0.05, d0, d0 + 0.24, op.top, op.top + 0.06, bronze, bronzeAccent);
    }
  }

  // 2. Architectural Acoustic Louver Screening Enclosure around the 4 HVAC Chillers (roof_ac_1..4 @ x=-11.5, z=3.5..9.5)
  // Encloses X ∈ [-12.5, -10.5], Z ∈ [2.5, 10.6], Y ∈ [0.0..1.65] cleanly OUTSIDE all 4 chiller units!
  const [hx0, hx1, hz0, hz1, hTop] = [-12.52, -10.48, 2.48, 10.62, 1.68];
  // Concrete acoustic plinth & corner structural bronze posts
  pushWorldBox(b.stone, hx0 - 0.08, hz0 - 0.08, hx1 + 0.08, hz1 + 0.08, -0.02, 0.08, stone, 0xeae3d8);
  for (const px of [hx0, hx1]) {
    for (const pz of [hz0, (hz0 + hz1) / 2, hz1]) {
      pushWorldBox(b.bronze, px - 0.07, pz - 0.07, px + 0.07, pz + 0.07, 0.08, hTop, bronze, 0x453b31);
    }
  }
  pushWorldBox(b.bronze, hx0 - 0.07, hz0 - 0.07, hx1 + 0.07, hz1 + 0.07, hTop - 0.08, hTop, bronze, bronzeAccent);
  // Horizontal warm-cedar acoustic louvers around all 4 sides (spacing 0.19m) + overhead slatted louver screen pergola canopy
  for (let ly = 0.24; ly < hTop - 0.14; ly += 0.19) {
    pushWorldBox(b.timber, hx0, hz0 + 0.06, hx0 + 0.05, hz1 - 0.06, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx1 - 0.05, hz0 + 0.06, hx1, hz1 - 0.06, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx0 + 0.06, hz0, hx1 - 0.06, hz0 + 0.05, ly, ly + 0.09, cedar, cedarTop);
    pushWorldBox(b.timber, hx0 + 0.06, hz1 - 0.05, hx1 - 0.06, hz1, ly, ly + 0.09, cedar, cedarTop);
  }
  for (let lz = hz0 + 0.25; lz <= hz1 - 0.25; lz += 0.42) {
    pushWorldBox(b.timber, hx0 + 0.05, lz, hx1 - 0.05, lz + 0.08, hTop - 0.04, hTop + 0.06, cedar, cedarTop);
  }

  // 3. Elevated North & South Resort Timber Pergolas (adds fine shadow rafters, perimeter fascia, bronze plinth shoes & warm cove glow!)
  const pergolas: [number, number, number, number, number][] = [
    [-7.25, -23.55, -0.35, -14.45, 2.75], // roof_north_pergola
    [-7.25, 14.95, -0.35, 24.55, 2.75], // roof_south_pergola
  ];
  for (const [px0, pz0, px1, pz1, ph] of pergolas) {
    // Bronze post base shoes + overhead fascia ring + concealed warm linear LED string cove
    for (const cx of [px0 + 0.08, px1 - 0.08]) {
      for (const cz of [pz0 + 0.08, pz1 - 0.08]) {
        pushWorldBox(b.bronze, cx - 0.13, cz - 0.13, cx + 0.13, cz + 0.13, 0.0, 0.22, bronze, bronzeAccent);
      }
    }
    pushWorldBox(b.bronze, px0 - 0.14, pz0 - 0.14, px1 + 0.14, pz0 + 0.04, ph - 0.08, ph + 0.16, bronze, 0x3b3530);
    pushWorldBox(b.bronze, px0 - 0.14, pz1 - 0.04, px1 + 0.14, pz1 + 0.14, ph - 0.08, ph + 0.16, bronze, 0x3b3530);
    pushWorldBox(b.bronze, px0 - 0.14, pz0, px0 + 0.04, pz1, ph - 0.08, ph + 0.16, bronze, 0x3b3530);
    pushWorldBox(b.bronze, px1 - 0.04, pz0, px1 + 0.14, pz1, ph - 0.08, ph + 0.16, bronze, 0x3b3530);
    // Dense crisp cedar shadow louvers
    for (let z = pz0 + 0.35; z <= pz1 - 0.35; z += 0.55) {
      pushWorldBox(b.timber, px0 + 0.05, z, px1 - 0.05, z + 0.08, ph - 0.04, ph + 0.12, cedar, cedarTop);
    }
    // Warm perimeter cove strip under fascia
    pushWorldBox(b.glow, px0 + 0.08, pz0 + 0.08, px1 - 0.08, pz0 + 0.13, ph - 0.1, ph - 0.04, 0xffd796, 0xffd796);
    pushWorldBox(b.glow, px0 + 0.08, pz1 - 0.13, px1 - 0.08, pz1 - 0.08, ph - 0.1, ph - 0.04, 0xffd796, 0xffd796);
  }

  // Sculptural warm fire-lantern bowl on North Pergola coffee table (-3.8, -18.8, height ~0.42..0.72)
  pushWorldBox(b.bronze, -4.02, -19.02, -3.58, -18.58, 0.42, 0.54, bronze, bronzeAccent);
  pushWorldBox(b.glow, -3.92, -18.92, -3.68, -18.68, 0.54, 0.68, 0xffb347, 0xffd480);

  // 4. Rooftop Glass Balustrade Perimeter Posts & Copings + Botanical Planter Accents along East Promenade Edge (x=0.38)
  for (let z = -25.8; z <= 28.8; z += 2.6) {
    if (z > -2.8 && z < 4.0) continue; // Keep clear of central Sky Pavilion East bay
    pushWorldBox(b.bronze, 0.32, z - 0.03, 0.42, z + 0.03, 0.02, 1.02, bronze, bronzeAccent);
  }
  pushWorldBox(b.smokedGlass, 0.35, -26.0, 0.39, -3.0, 0.08, 0.98, 0x9ac6dc, 0xbfe2f2);
  pushWorldBox(b.smokedGlass, 0.35, 4.2, 0.39, 29.1, 0.08, 0.98, 0x9ac6dc, 0xbfe2f2);
  pushWorldBox(b.bronze, 0.33, -26.0, 0.41, -3.0, 0.98, 1.04, bronze, bronzeAccent);
  pushWorldBox(b.bronze, 0.33, 4.2, 0.41, 29.1, 0.98, 1.04, bronze, bronzeAccent);

  // Rooftop Planter Accents framing North & South lawns cleanly
  for (const pz of [-25.5, -7.8, 12.6, 28.4]) {
    pushWorldBox(b.stone, -14.2, pz - 0.24, -8.4, pz + 0.24, 0.02, 0.44, stone, 0xede7dc);
    pushWorldBox(b.foliage, -14.05, pz - 0.16, -8.55, pz + 0.16, 0.44, 0.88, leaf, 0x5c8b59);
  }
}

/** Builds per-floor 3D architectural envelopes cleanly attached to a floor group. */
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
      buildLevel1Clinic(sp, bufs, floor.height);
      break;
    case "studio_timber_steel":
      buildLevel2Studio(sp, bufs, floor.height);
      break;
    case "domolux_monolith":
      buildLevel3Domolux(sp, bufs, floor.height, targetGroup, registry, empty.extraMaterials, empty.extraTextures);
      break;
    case "law_colonnade":
      buildLevel4Law(sp, bufs, floor.height);
      break;
    case "rooftop_sky_resort":
      buildLevel5RooftopResort(sp, bufs, floor);
      break;
  }

  const glowMat = new MeshBasicMaterial({
    name: `env_glow_${floor.id}`,
    vertexColors: true,
    color: new Color(0xffffff),
  });
  empty.glowMaterials.push(glowMat);
  empty.extraMaterials.push(glowMat);

  const frostedMat = new MeshPhysicalMaterial({
    name: `env_frosted_glass_${floor.id}`,
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.45,
    transparent: true,
    opacity: 0.56,
    side: DoubleSide,
  });
  empty.extraMaterials.push(frostedMat);

  const smokedMat = new MeshPhysicalMaterial({
    name: `env_smoked_glass_${floor.id}`,
    vertexColors: true,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.38,
    side: DoubleSide,
  });
  empty.extraMaterials.push(smokedMat);

  const layerDefs: { key: string; buf: GeoBuffer; mat: Material; renderOrder?: number; castShadow?: boolean }[] = [
    { key: "stone", buf: bufs.stone, mat: registry.getArchitecturalVertexMaterial({ key: "env_stone", roughness: 0.66, metalness: 0.04 }) },
    { key: "timber", buf: bufs.timber, mat: registry.getArchitecturalVertexMaterial({ key: "env_timber", roughness: 0.54, metalness: 0.02 }) },
    { key: "metal", buf: bufs.metal, mat: registry.getArchitecturalVertexMaterial({ key: "env_metal", roughness: 0.32, metalness: 0.8 }) },
    { key: "obsidian", buf: bufs.obsidian, mat: registry.getArchitecturalVertexMaterial({ key: "env_obsidian", roughness: 0.34, metalness: 0.72 }) },
    { key: "bronze", buf: bufs.bronze, mat: registry.getArchitecturalVertexMaterial({ key: "env_bronze", roughness: 0.26, metalness: 0.9 }) },
    { key: "terracotta", buf: bufs.terracotta, mat: registry.getArchitecturalVertexMaterial({ key: "env_terracotta", roughness: 0.72, metalness: 0.04 }) },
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
