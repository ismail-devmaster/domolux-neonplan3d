/**
 * Phase 9 Zero-Blur Architectural Signage Builder.
 * Combines beveled ExtrudeGeometry metallic cassettes, brushed-silver 3D extruded cross emblem,
 * AdditiveBlending rear LED halo planes, and high-DPI 4096x1024 / 2048x512 anisotropic CanvasTextures
 * so every tenant name (DENTAL CLINIC, POSITIVE AGENCY, DOMOLUX, LAW FIRM) is razor-sharp at any distance.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";

export interface TenantSignSpec {
  name: string;
  text: string;
  width: number;
  height: number;
  letterColor: string;
  emissiveColor: number;
  haloColor: string;
  frameMat: Material;
  trimMat: Material;
  hiRes?: boolean;
  anisotropy?: number;
}

export interface SignageResourceTracker {
  geos: BufferGeometry[];
  mats: Material[];
  texs: Texture[];
  emissiveMats: MeshStandardMaterial[];
}

function makeRoundedRectShape(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rr = Math.min(r, hw * 0.4, hh * 0.4);
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  return s;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  fontPx: number,
  trackingFactor: number,
): void {
  ctx.font = `800 ${fontPx}px 'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  const chars = text.split("");
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const gap = fontPx * trackingFactor;
  let total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, chars.length - 1);
  const scale = total > maxWidth ? maxWidth / total : 1;
  total *= scale;

  let cursor = cx - total / 2;
  for (let i = 0; i < chars.length; i++) {
    const w = widths[i] * scale;
    const x = cursor + w / 2;
    // Crisp dark architectural bevel rim shadow for 3D legibility against bright sunlit haze
    ctx.lineWidth = Math.max(4, fontPx * 0.055);
    ctx.strokeStyle = "rgba(18, 20, 26, 0.78)";
    ctx.strokeText(chars[i], x + fontPx * 0.02, cy + fontPx * 0.025);
    ctx.fillText(chars[i], x, cy);
    cursor += w + gap * scale;
  }
}

function createCrispLetterTexture(
  text: string,
  letterColor: string,
  hiRes: boolean,
  aniso: number,
  tracker: SignageResourceTracker,
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const w = hiRes ? 4096 : 2048;
  const h = hiRes ? 1024 : 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = letterColor;
  drawSpacedText(ctx, text.toUpperCase(), w / 2, h / 2, w * 0.88, Math.round(h * 0.64), 0.18);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(16, aniso));
  tex.needsUpdate = true;
  tracker.texs.push(tex);
  return tex;
}

function createHaloTexture(haloColor: string, tracker: SignageResourceTracker): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 512, 128);
  const grad = ctx.createRadialGradient(256, 64, 12, 256, 64, 118);
  grad.addColorStop(0.0, haloColor);
  grad.addColorStop(0.42, haloColor);
  grad.addColorStop(0.95, "rgba(0,0,0,0)");
  grad.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.44;
  ctx.fillRect(0, 0, 512, 128);
  ctx.globalAlpha = 1;

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  tracker.texs.push(tex);
  return tex;
}

/**
 * Builds an outward-facing (+Z) backlit architectural signage assembly with beveled metal backing
 * cassette, AdditiveBlending rear glow, and high-DPI legible typography plate.
 */
export function buildArchitecturalSign(spec: TenantSignSpec, tracker: SignageResourceTracker): Group {
  const grp = new Group();
  grp.name = spec.name;

  // 1. Extruded & beveled dark architectural backing fascia blade (local z: 0..0.04m)
  const plateGeo = new ExtrudeGeometry(makeRoundedRectShape(spec.width + 0.56, spec.height + 0.28, 0.04), {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  tracker.geos.push(plateGeo);
  const plate = new Mesh(plateGeo, spec.frameMat);
  plate.castShadow = true;
  plate.receiveShadow = true;
  grp.add(plate);

  // Subtle horizontal metallic brow & sill lip framing the signboard (+Z depth 0.085m)
  const lipGeo = new BoxGeometry(spec.width + 0.62, 0.032, 0.085);
  tracker.geos.push(lipGeo);
  const topLip = new Mesh(lipGeo, spec.trimMat);
  topLip.position.set(0, spec.height / 2 + 0.14, 0.045);
  topLip.castShadow = true;
  grp.add(topLip);
  const botLip = new Mesh(lipGeo, spec.trimMat);
  botLip.position.set(0, -(spec.height / 2 + 0.14), 0.045);
  grp.add(botLip);

  // 2. Soft warm halo glow plane (minimum 0.025m clear of plate front to prevent Z-fighting)
  const haloTex = createHaloTexture(spec.haloColor, tracker);
  if (haloTex) {
    const haloGeo = new PlaneGeometry(spec.width + 0.36, spec.height + 0.24);
    const haloMat = new MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    });
    tracker.geos.push(haloGeo);
    tracker.mats.push(haloMat);
    const halo = new Mesh(haloGeo, haloMat);
    halo.position.z = 0.064;
    grp.add(halo);
  }

  // 3. Razor-sharp backlit letter face (+Z = 0.088m proud of backplate)
  const letterTex = createCrispLetterTexture(
    spec.text,
    spec.letterColor,
    !!spec.hiRes,
    spec.anisotropy ?? 8,
    tracker,
  );
  const faceGeo = new PlaneGeometry(spec.width, spec.height);
  tracker.geos.push(faceGeo);
  const faceMat = new MeshStandardMaterial({
    name: `${spec.name}_face`,
    color: new Color(0xffffff),
    ...(letterTex ? { map: letterTex, emissiveMap: letterTex } : {}),
    emissive: new Color(spec.emissiveColor),
    emissiveIntensity: spec.hiRes ? 2.15 : 1.85,
    roughness: 0.22,
    metalness: 0.2,
    transparent: true,
    alphaTest: 0.12,
    side: DoubleSide,
  });
  tracker.mats.push(faceMat);
  tracker.emissiveMats.push(faceMat);
  const face = new Mesh(faceGeo, faceMat);
  face.position.z = 0.088;
  face.renderOrder = 3;
  grp.add(face);

  return grp;
}

/**
 * Builds a real 1.0m x 1.0m beveled 3D extruded brushed-silver medical/dental cross emblem
 * facing +Z locally.
 */
export function buildDentalCrossEmblem(silverMat: Material, tracker: SignageResourceTracker): Group {
  const grp = new Group();
  grp.name = "L1_DentalCrossEmblem";

  const a = 0.5;
  const b = 0.175;
  const s = new Shape();
  s.moveTo(-b, -a);
  s.lineTo(b, -a);
  s.lineTo(b, -b);
  s.lineTo(a, -b);
  s.lineTo(a, b);
  s.lineTo(b, b);
  s.lineTo(b, a);
  s.lineTo(-b, a);
  s.lineTo(-b, b);
  s.lineTo(-a, b);
  s.lineTo(-a, -b);
  s.lineTo(-b, -b);
  s.closePath();

  const crossGeo = new ExtrudeGeometry(s, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  tracker.geos.push(crossGeo);
  const mesh = new Mesh(crossGeo, silverMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  grp.add(mesh);

  const haloTex = createHaloTexture("#bfefff", tracker);
  if (haloTex) {
    const haloGeo = new PlaneGeometry(1.36, 1.36);
    const haloMat = new MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    });
    tracker.geos.push(haloGeo);
    tracker.mats.push(haloMat);
    const halo = new Mesh(haloGeo, haloMat);
    halo.position.z = 0.01;
    grp.add(halo);
  }

  return grp;
}

function createDirectoryBoardTexture(aniso: number, tracker: SignageResourceTracker): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#141820";
  ctx.fillRect(0, 0, 1024, 2048);

  ctx.strokeStyle = "#d5b074";
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 976, 2000);

  // Header brand
  ctx.fillStyle = "#f4efe4";
  ctx.font = "800 88px 'Inter', 'Montserrat', Arial, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("DOMOLUX", 72, 165);

  ctx.fillStyle = "#d5b074";
  ctx.font = "600 32px 'Inter', 'Montserrat', Arial, sans-serif";
  ctx.fillText("COMMERCIAL HEADQUARTERS", 74, 248);
  ctx.fillRect(72, 310, 880, 6);

  const rows: { level: string; tenant: string; sub: string; accent: string; highlight?: boolean }[] = [
    { level: "L4", tenant: "LAW FIRM", sub: "Corporate & IP Practice", accent: "#d4ae72" },
    { level: "L3", tenant: "DOMOLUX", sub: "Smart-Home & Tech HQ", accent: "#f0c97e", highlight: true },
    { level: "L2", tenant: "POSITIVE AGENCY", sub: "Architecture & Creative Studio", accent: "#d4845a" },
    { level: "L1", tenant: "DENTAL CLINIC", sub: "Precision Esthetic Dentistry", accent: "#8fd8ee" },
  ];

  rows.forEach((r, idx) => {
    const y0 = 420 + idx * 375;
    ctx.fillStyle = r.highlight ? "rgba(214, 174, 108, 0.16)" : "rgba(255,255,255,0.04)";
    ctx.fillRect(68, y0, 888, 290);
    ctx.fillStyle = r.accent;
    ctx.fillRect(68, y0, 22, 290);

    ctx.font = "800 58px 'Inter', 'Montserrat', Arial, sans-serif";
    ctx.fillText(r.level, 130, y0 + 115);

    ctx.fillStyle = r.highlight ? "#fff1d2" : "#f4f0e8";
    ctx.font = "800 66px 'Inter', 'Montserrat', Arial, sans-serif";
    ctx.fillText(r.tenant, 260, y0 + 112);

    ctx.fillStyle = "#9da7b8";
    ctx.font = "500 36px 'Inter', 'Montserrat', Arial, sans-serif";
    ctx.fillText(r.sub, 260, y0 + 195);
  });

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(16, aniso));
  tex.needsUpdate = true;
  tracker.texs.push(tex);
  return tex;
}

/**
 * Builds the 2.55m-tall dark-stone & brushed-metal 4-Tenant Ground Plaza Directory Totem
 * displaying L4 LAW FIRM, L3 DOMOLUX, L2 POSITIVE AGENCY, and L1 DENTAL CLINIC cleanly on both sides.
 */
export function buildGroundDirectoryTotem(
  stoneMat: Material,
  obsidianMat: Material,
  bronzeMat: Material,
  aniso: number,
  tracker: SignageResourceTracker,
): Group {
  const grp = new Group();
  grp.name = "Plaza_DirectoryTotem";

  // Chamfered plinth
  const baseGeo = new BoxGeometry(0.95, 0.24, 1.85);
  tracker.geos.push(baseGeo);
  const base = new Mesh(baseGeo, stoneMat);
  base.position.set(0, 0.12, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  grp.add(base);

  // Monument obsidian body (total height 2.55m)
  const bodyGeo = new BoxGeometry(0.48, 2.31, 1.48);
  tracker.geos.push(bodyGeo);
  const body = new Mesh(bodyGeo, obsidianMat);
  body.position.set(0, 0.24 + 1.155, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  // Brushed bronze vertical reveal frames & crown cap
  const sideCollarGeo = new BoxGeometry(0.52, 2.33, 0.07);
  tracker.geos.push(sideCollarGeo);
  for (const z of [-0.74, 0.74]) {
    const col = new Mesh(sideCollarGeo, bronzeMat);
    col.position.set(0, 1.405, z);
    grp.add(col);
  }
  const crownGeo = new BoxGeometry(0.54, 0.08, 1.56);
  tracker.geos.push(crownGeo);
  const crown = new Mesh(crownGeo, bronzeMat);
  crown.position.set(0, 2.57, 0);
  grp.add(crown);

  const dirTex = createDirectoryBoardTexture(aniso, tracker);
  const faceGeo = new PlaneGeometry(1.24, 2.08);
  tracker.geos.push(faceGeo);
  const faceMat = new MeshStandardMaterial({
    name: "domolux_directory_board",
    color: new Color(0xffffff),
    ...(dirTex ? { map: dirTex, emissiveMap: dirTex } : {}),
    emissive: new Color(0x9a8560),
    emissiveIntensity: 0.78,
    roughness: 0.28,
    metalness: 0.15,
  });
  tracker.mats.push(faceMat);
  tracker.emissiveMats.push(faceMat);

  const faceW = new Mesh(faceGeo, faceMat);
  faceW.name = "totem_dir_west";
  faceW.position.set(-0.26, 1.38, 0);
  faceW.rotation.y = -Math.PI / 2;
  grp.add(faceW);

  const faceE = new Mesh(faceGeo, faceMat);
  faceE.name = "totem_dir_east";
  faceE.position.set(0.26, 1.38, 0);
  faceE.rotation.y = Math.PI / 2;
  grp.add(faceE);

  return grp;
}
