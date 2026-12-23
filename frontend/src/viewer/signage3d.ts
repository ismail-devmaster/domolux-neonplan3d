/**
 * Procedural Extruded 3D Architectural Channel-Letter Signage & Multi-Tenant Wayfinding Hardware.
 * Synthesizes sharp Swiss geometric 3D typography with standoffs, spandrel mounting blades,
 * and halo LED illumination directly into batched GeoBuffers (zero external font assets required).
 */

import type { Vec2 } from "../model.ts";
import { ALWAYS, GeoBuffer, pushPrism } from "./geo.ts";

/** 4x6 grid coordinates normalized 0..4 (X) x 0..6 (Y): pairs [x0, y0, x1, y1] representing centerlines of extruded strokes. */
const GLYPHS: Record<string, number[]> = {
  A: [0, 0, 2, 6, 4, 0, 2, 6, 0.8, 2.2, 3.2, 2.2],
  B: [0, 0, 0, 6, 0, 6, 3.2, 6, 0, 3.1, 3, 3.1, 0, 0, 3.2, 0, 3.2, 3.1, 3.2, 6, 3.4, 0, 3.4, 3.1],
  C: [0, 0, 0, 6, 0, 6, 4, 6, 0, 0, 4, 0],
  D: [0, 0, 0, 6, 0, 6, 2.8, 6, 0, 0, 2.8, 0, 2.8, 6, 4, 4.6, 4, 1.4, 4, 4.6, 2.8, 0, 4, 1.4],
  E: [0, 0, 0, 6, 0, 6, 3.8, 6, 0, 3, 3, 3, 0, 0, 3.8, 0],
  F: [0, 0, 0, 6, 0, 6, 3.8, 6, 0, 3, 3, 3],
  G: [0, 0, 0, 6, 0, 6, 4, 6, 0, 0, 4, 0, 4, 0, 4, 3, 2.2, 3, 4, 3],
  H: [0, 0, 0, 6, 4, 0, 4, 6, 0, 3, 4, 3],
  I: [2, 0, 2, 6, 0.7, 6, 3.3, 6, 0.7, 0, 3.3, 0],
  J: [3.6, 0, 3.6, 6, 0.4, 0, 3.6, 0, 0.4, 0, 0.4, 2],
  K: [0, 0, 0, 6, 0, 3, 3.8, 6, 1.2, 3.2, 4, 0],
  L: [0, 0, 0, 6, 0, 0, 3.8, 0],
  M: [0, 0, 0, 6, 4, 0, 4, 6, 0, 6, 2, 2.2, 4, 6, 2, 2.2],
  N: [0, 0, 0, 6, 4, 0, 4, 6, 0, 6, 4, 0],
  O: [0, 0, 0, 6, 4, 0, 4, 6, 0, 6, 4, 6, 0, 0, 4, 0],
  P: [0, 0, 0, 6, 0, 6, 3.8, 6, 3.8, 3.1, 3.8, 6, 0, 3.1, 3.8, 3.1],
  Q: [0, 0, 0, 6, 4, 0, 4, 6, 0, 6, 4, 6, 0, 0, 4, 0, 2.4, 1.6, 4.3, -0.4],
  R: [0, 0, 0, 6, 0, 6, 3.6, 6, 3.6, 3.2, 3.6, 6, 0, 3.2, 3.6, 3.2, 1.8, 3.2, 4, 0],
  S: [0, 6, 4, 6, 0, 3.1, 0, 6, 0, 3.1, 4, 3.1, 4, 0, 4, 3.1, 0, 0, 4, 0],
  T: [2, 0, 2, 6, 0, 6, 4, 6],
  U: [0, 0, 0, 6, 4, 0, 4, 6, 0, 0, 4, 0],
  V: [0, 6, 2, 0, 4, 6, 2, 0],
  W: [0, 6, 1, 0, 1, 0, 2, 3.8, 2, 3.8, 3, 0, 3, 0, 4, 6],
  X: [0, 0, 4, 6, 0, 6, 4, 0],
  Y: [0, 6, 2, 3, 4, 6, 2, 3, 2, 0, 2, 3],
  Z: [0, 6, 4, 6, 0, 0, 4, 6, 0, 0, 4, 0],
  "0": [0, 0, 0, 6, 4, 0, 4, 6, 0, 6, 4, 6, 0, 0, 4, 0],
  "1": [2.2, 0, 2.2, 6, 0.8, 5, 2.2, 6, 0.8, 0, 3.4, 0],
  "2": [0, 6, 4, 6, 4, 3.1, 4, 6, 0, 3.1, 4, 3.1, 0, 0, 0, 3.1, 0, 0, 4, 0],
  "3": [0, 6, 4, 6, 4, 0, 4, 6, 0.8, 3.1, 4, 3.1, 0, 0, 4, 0],
  "4": [0, 3, 0, 6, 0, 3, 4, 3, 3.4, 0, 3.4, 6],
  "-": [0.8, 3, 3.2, 3],
  ".": [1.8, 0, 2.2, 0.6],
};

function quadPrism(buf: GeoBuffer, pt: (s: number, d: number) => Vec2, sa: number, sb: number, d0: number, d1: number, y0: number, y1: number, side: number, top = side): void {
  const poly: Vec2[] = [pt(sa, d0), pt(sa, d1), pt(sb, d1), pt(sb, d0)];
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % 4];
    area += p[0] * q[1] - q[0] * p[1];
  }
  pushPrism(buf, area >= 0 ? poly : [poly[0], poly[3], poly[2], poly[1]], y0, y1, side, top, { aoFrom: y0, bottom: true, fold: ALWAYS });
}

function pushStroke3D(
  buf: GeoBuffer,
  origin: [number, number, number],
  ax: Vec2,
  out: Vec2,
  s0: number,
  v0: number,
  s1: number,
  v1: number,
  d0: number,
  d1: number,
  halfW: number,
  colSide: number,
  colTop = colSide,
): void {
  const ds = s1 - s0;
  const dv = v1 - v0;
  const len = Math.hypot(ds, dv);
  if (len < 1e-4) return;
  const ux = ds / len;
  const uv = dv / len;
  const ns = -uv * halfW;
  const nv = ux * halfW;
  const es = ux * halfW * 0.72;
  const ev = uv * halfW * 0.72;

  const corners2d: [number, number][] = [
    [s0 - es - ns, v0 - ev - nv],
    [s1 + es - ns, v1 + ev - nv],
    [s1 + es + ns, v1 + ev + nv],
    [s0 - es + ns, v0 - ev + nv],
  ];

  const pt = (s: number, d: number): Vec2 => [
    origin[0] + ax[0] * s + out[0] * d,
    origin[2] + ax[1] * s + out[1] * d,
  ];
  const loY = origin[1] + Math.min(...corners2d.map((c) => c[1]));
  const hiY = origin[1] + Math.max(...corners2d.map((c) => c[1]));

  if (Math.abs(ds) >= Math.abs(dv) * 3.5 || Math.abs(dv) < 1e-3) {
    const a = Math.min(...corners2d.map((c) => c[0]));
    const b = Math.max(...corners2d.map((c) => c[0]));
    quadPrism(buf, pt, a, b, d0, d1, loY, hiY, colSide, colTop);
    return;
  }

  const steps = Math.abs(ds) < 1e-3 ? 1 : 6;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const ys0 = origin[1] + v0 + dv * t0 - (steps === 1 ? halfW * 0.65 : 0);
    const ys1 = origin[1] + v0 + dv * t1 + (steps === 1 ? halfW * 0.65 : 0);
    const cs0 = s0 + ds * t0;
    const cs1 = s0 + ds * t1;
    const sa = Math.min(cs0, cs1) - halfW;
    const sb = Math.max(cs0, cs1) + halfW;
    quadPrism(buf, pt, sa, sb, d0, d1, ys0, ys1, colSide, colTop);
  }
}

export interface Sign3DSpec {
  text: string;
  /** World base-center `(x, y_bottom, z)` of the backing blade. */
  center: [number, number, number];
  /** Horizontal unit tangent reading left-to-right when viewing from outside. */
  ax: Vec2;
  /** Outward unit normal pointing toward the viewer. */
  out: Vec2;
  letterH: number;
  depth?: number;
  letterColor: number;
  letterTopColor?: number;
  haloColor: number;
  backingColor?: number;
  /** Offset distance from wall plane out to backplate front. */
  wallGap?: number;
  /** Optional glowing minimalist geometric emblem prefixed before letters. */
  emblem?: "dental" | "domolux" | null;
}

/**
 * Synthesizes an illuminated 3D extruded channel-letter tenant sign with recessed architectural
 * shadow backing plate, standoff mounts, LED halo strips behind strokes, and solid brushed-metal fronts.
 */
export function pushExtrudedTenantSign(
  metalBuf: GeoBuffer,
  backingBuf: GeoBuffer,
  glowBuf: GeoBuffer,
  spec: Sign3DSpec,
): void {
  const up = spec.text.toUpperCase();
  const unit = spec.letterH / 6.0;
  const charW = 4.0 * unit;
  const tracking = 1.45 * unit;
  const strokeHalf = Math.max(0.018, 0.36 * unit);
  const extrudeD = spec.depth ?? 0.065;
  const gap = spec.wallGap ?? 0.03;

  // Calculate total letter run width
  let textW = 0;
  for (let i = 0; i < up.length; i++) {
    const ch = up[i];
    textW += ch === " " ? charW * 0.55 : ch === "I" || ch === "." ? charW * 0.55 : charW;
    if (i < up.length - 1) textW += tracking;
  }
  const emblemW = spec.emblem ? spec.letterH * 1.15 : 0;
  const totalW = textW + emblemW;
  const platePadX = Math.max(0.28, spec.letterH * 0.55);
  const platePadY = Math.max(0.12, spec.letterH * 0.24);
  const plateHalfW = totalW / 2 + platePadX;
  const plateH = spec.letterH + platePadY * 2;
  const plateD = 0.032;

  const pt = (s: number, d: number): Vec2 => [
    spec.center[0] + spec.ax[0] * s + spec.out[0] * d,
    spec.center[2] + spec.ax[1] * s + spec.out[1] * d,
  ];

  // Architectural backing cassette + top/bottom trim reveal
  if (spec.backingColor !== undefined) {
    quadPrism(backingBuf, pt, -plateHalfW, plateHalfW, 0, plateD, spec.center[1], spec.center[1] + plateH, spec.backingColor, spec.backingColor);
    quadPrism(glowBuf, pt, -plateHalfW + 0.04, plateHalfW - 0.04, plateD, plateD + 0.012, spec.center[1] + plateH - 0.018, spec.center[1] + plateH, spec.haloColor, spec.haloColor);
    quadPrism(glowBuf, pt, -plateHalfW + 0.04, plateHalfW - 0.04, plateD, plateD + 0.012, spec.center[1], spec.center[1] + 0.016, spec.haloColor, spec.haloColor);
  }

  const baseY = spec.center[1] + platePadY;
  const dHalo0 = plateD + gap * 0.35;
  const dHalo1 = plateD + gap * 0.95;
  const dLetter0 = dHalo1;
  const dLetter1 = dLetter0 + extrudeD;
  let cursor = -totalW / 2;

  // Optional architectural geometric emblem (precision cross-spark or diamond prism)
  if (spec.emblem === "dental") {
    const ec = cursor + spec.letterH * 0.42;
    const arm = spec.letterH * 0.38;
    pushStroke3D(glowBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec - arm, spec.letterH * 0.5, ec + arm, spec.letterH * 0.5, dHalo0, dHalo1, strokeHalf * 1.45, spec.haloColor);
    pushStroke3D(glowBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec, spec.letterH * 0.12, ec, spec.letterH * 0.88, dHalo0, dHalo1, strokeHalf * 1.45, spec.haloColor);
    pushStroke3D(metalBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec - arm, spec.letterH * 0.5, ec + arm, spec.letterH * 0.5, dLetter0, dLetter1, strokeHalf * 1.05, spec.letterColor, spec.letterTopColor ?? spec.letterColor);
    pushStroke3D(metalBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec, spec.letterH * 0.12, ec, spec.letterH * 0.88, dLetter0, dLetter1, strokeHalf * 1.05, spec.letterColor, spec.letterTopColor ?? spec.letterColor);
    cursor += emblemW;
  } else if (spec.emblem === "domolux") {
    const ec = cursor + spec.letterH * 0.42;
    const r = spec.letterH * 0.36;
    pushStroke3D(glowBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec - r, spec.letterH * 0.5, ec, spec.letterH * 0.88, dHalo0, dHalo1, strokeHalf * 1.35, spec.haloColor);
    pushStroke3D(glowBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec, spec.letterH * 0.88, ec + r, spec.letterH * 0.5, dHalo0, dHalo1, strokeHalf * 1.35, spec.haloColor);
    pushStroke3D(metalBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec - r, spec.letterH * 0.5, ec, spec.letterH * 0.88, dLetter0, dLetter1, strokeHalf, spec.letterColor);
    pushStroke3D(metalBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, ec, spec.letterH * 0.88, ec + r, spec.letterH * 0.5, dLetter0, dLetter1, strokeHalf, spec.letterColor);
    cursor += emblemW;
  }

  for (let i = 0; i < up.length; i++) {
    const ch = up[i];
    if (ch === " ") {
      cursor += charW * 0.55 + tracking;
      continue;
    }
    const narrow = ch === "I" || ch === ".";
    const segs = GLYPHS[ch];
    if (segs) {
      for (let k = 0; k < segs.length; k += 4) {
        const x0 = cursor + (segs[k] - (narrow ? 1.0 : 0)) * unit;
        const y0 = segs[k + 1] * unit;
        const x1 = cursor + (segs[k + 2] - (narrow ? 1.0 : 0)) * unit;
        const y1 = segs[k + 3] * unit;
        // Backlit LED halo slightly wider than letter stroke
        pushStroke3D(glowBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, x0, y0, x1, y1, dHalo0, dHalo1, strokeHalf * 1.45, spec.haloColor, spec.haloColor);
        // Solid extruded brushed-metal / bronze letter face
        pushStroke3D(metalBuf, [spec.center[0], baseY, spec.center[2]], spec.ax, spec.out, x0, y0, x1, y1, dLetter0, dLetter1, strokeHalf, spec.letterColor, spec.letterTopColor ?? spec.letterColor);
      }
      // Architectural standoff pin near center of letter linking backplate to letter back
      const midX = cursor + (narrow ? charW * 0.25 : charW * 0.5);
      quadPrism(metalBuf, pt, midX - 0.015, midX + 0.015, plateD, dLetter0, baseY + spec.letterH * 0.45, baseY + spec.letterH * 0.52, spec.letterColor, spec.letterColor);
    }
    cursor += (narrow ? charW * 0.55 : charW) + tracking;
  }
}

export function signReadAxis(out: Vec2): Vec2 {
  return [out[1] || 0, -out[0] || 0];
}

export function estimateSignWidth(text: string, letterH: number, hasEmblem = false): number {
  const unit = letterH / 6.0;
  const charW = 4.0 * unit;
  const tracking = 1.45 * unit;
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i].toUpperCase();
    w += ch === " " ? charW * 0.55 : ch === "I" || ch === "." ? charW * 0.55 : charW;
    if (i < text.length - 1) w += tracking;
  }
  return w + (hasEmblem ? letterH * 1.15 : 0);
}
