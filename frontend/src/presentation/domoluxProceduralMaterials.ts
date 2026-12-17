/**
 * Phase 9 Procedural PBR Material Engine for DOMOLUX ArchViz Exterior Shell.
 * Generates deterministic high-resolution CanvasTexture albedo, roughness, bump, and
 * warm interior depth maps natively in Three.js with zero external textures or assets.
 */
import {
  CanvasTexture,
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  type Material,
  type Texture,
} from "three";

export interface DomoluxMaterialSet {
  limestone: MeshStandardMaterial;
  cedar: MeshStandardMaterial;
  smokedOak: MeshStandardMaterial;
  obsidianAlum: MeshStandardMaterial;
  champagneBronze: MeshStandardMaterial;
  silverAlum: MeshStandardMaterial;
  darkZinc: MeshStandardMaterial;
  planterMetal: MeshStandardMaterial;
  planterSoil: MeshStandardMaterial;
  foliageDark: MeshStandardMaterial;
  foliageLight: MeshStandardMaterial;
  curtainGlass: MeshPhysicalMaterial;
  fritGlass: MeshPhysicalMaterial;
  balustradeGlass: MeshPhysicalMaterial;
  ledWarmBlade: MeshStandardMaterial;
  interiorDepth: MeshStandardMaterial;
  setTwilightFactor: (twilight: number) => void;
  dispose: () => void;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return { canvas, ctx };
}

function makeTex(
  canvas: HTMLCanvasElement,
  srgb: boolean,
  repX: number,
  repY: number,
  anisotropy: number,
  tracked: Texture[],
): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  tracked.push(tex);
  return tex;
}

function buildLimestoneMaps(aniso: number, tracked: Texture[]): { map?: Texture; bumpMap?: Texture; roughnessMap?: Texture } {
  const alb = makeCanvas(512, 512);
  const bmh = makeCanvas(512, 512);
  const rgh = makeCanvas(512, 512);
  if (!alb || !bmh || !rgh) return {};
  const rng = makeRng(101);

  alb.ctx.fillStyle = "#f2eee6";
  alb.ctx.fillRect(0, 0, 512, 512);
  bmh.ctx.fillStyle = "#d8d8d8";
  bmh.ctx.fillRect(0, 0, 512, 512);
  rgh.ctx.fillStyle = "#a6a6a6";
  rgh.ctx.fillRect(0, 0, 512, 512);

  // Delicate mineral speckle & honed limestone tonal clouding
  for (let i = 0; i < 4800; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const w = 2 + rng() * 10;
    const h = 1 + rng() * 4;
    const shade = 225 + Math.floor(rng() * 24);
    alb.ctx.fillStyle = `rgba(${shade},${shade - 3},${shade - 9},0.22)`;
    alb.ctx.fillRect(x, y, w, h);
    const rv = 148 + Math.floor(rng() * 44);
    rgh.ctx.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
    rgh.ctx.fillRect(x, y, w, h);
  }

  // Architectural Alucobond / limestone shadow-gap joints (0.02m recessed reveals)
  for (const pos of [0, 128, 256, 384]) {
    alb.ctx.fillStyle = "#c4beb3";
    alb.ctx.fillRect(0, pos, 512, 4);
    alb.ctx.fillRect(pos, 0, 4, 512);
    bmh.ctx.fillStyle = "#484848";
    bmh.ctx.fillRect(0, pos, 512, 5);
    bmh.ctx.fillRect(pos, 0, 5, 512);
    rgh.ctx.fillStyle = "#d8d8d8";
    rgh.ctx.fillRect(0, pos, 512, 5);
  }

  return {
    map: makeTex(alb.canvas, true, 1.5, 1.5, aniso, tracked),
    bumpMap: makeTex(bmh.canvas, false, 1.5, 1.5, aniso, tracked),
    roughnessMap: makeTex(rgh.canvas, false, 1.5, 1.5, aniso, tracked),
  };
}

function buildWoodGrainMaps(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  seed: number,
  aniso: number,
  tracked: Texture[],
): { map?: Texture; bumpMap?: Texture; roughnessMap?: Texture } {
  const alb = makeCanvas(512, 512);
  const bmh = makeCanvas(512, 512);
  const rgh = makeCanvas(512, 512);
  if (!alb || !bmh || !rgh) return {};
  const rng = makeRng(seed);

  alb.ctx.fillStyle = baseHex;
  alb.ctx.fillRect(0, 0, 512, 512);
  bmh.ctx.fillStyle = "#c0c0c0";
  bmh.ctx.fillRect(0, 0, 512, 512);
  rgh.ctx.fillStyle = "#8a8a8a";
  rgh.ctx.fillRect(0, 0, 512, 512);

  // Subtle plank bands along Y
  for (let x = 0; x < 512; x += 64) {
    alb.ctx.fillStyle = rng() > 0.5 ? lightHex : darkHex;
    alb.ctx.globalAlpha = 0.08 + rng() * 0.1;
    alb.ctx.fillRect(x, 0, 64, 512);
    alb.ctx.globalAlpha = 1;
    alb.ctx.fillStyle = "rgba(35,20,10,0.22)";
    alb.ctx.fillRect(x, 0, 2, 512);
    bmh.ctx.fillStyle = "#626262";
    bmh.ctx.fillRect(x, 0, 2, 512);
  }

  // Fine organic wood fibers
  for (let i = 0; i < 2400; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const h = 30 + rng() * 140;
    const w = 1 + rng() * 2.2;
    alb.ctx.fillStyle = rng() > 0.45 ? darkHex : lightHex;
    alb.ctx.globalAlpha = 0.12 + rng() * 0.14;
    alb.ctx.fillRect(x, y, w, h);
    const b = 120 + Math.floor(rng() * 80);
    bmh.ctx.fillStyle = `rgb(${b},${b},${b})`;
    bmh.ctx.globalAlpha = 0.25;
    bmh.ctx.fillRect(x, y, w, h);
    const rv = 110 + Math.floor(rng() * 70);
    rgh.ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rgh.ctx.globalAlpha = 0.24;
    rgh.ctx.fillRect(x, y, w, h);
  }
  alb.ctx.globalAlpha = 1;
  bmh.ctx.globalAlpha = 1;
  rgh.ctx.globalAlpha = 1;

  return {
    map: makeTex(alb.canvas, true, 1, 1, aniso, tracked),
    bumpMap: makeTex(bmh.canvas, false, 1, 1, aniso, tracked),
    roughnessMap: makeTex(rgh.canvas, false, 1, 1, aniso, tracked),
  };
}

function buildBrushedMetalMaps(
  baseRgb: [number, number, number],
  seed: number,
  seams: boolean,
  aniso: number,
  tracked: Texture[],
): { map?: Texture; bumpMap?: Texture; roughnessMap?: Texture } {
  const alb = makeCanvas(512, 512);
  const bmh = makeCanvas(512, 512);
  const rgh = makeCanvas(512, 512);
  if (!alb || !bmh || !rgh) return {};
  const rng = makeRng(seed);

  alb.ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  alb.ctx.fillRect(0, 0, 512, 512);
  bmh.ctx.fillStyle = "#b8b8b8";
  bmh.ctx.fillRect(0, 0, 512, 512);
  rgh.ctx.fillStyle = "#767676";
  rgh.ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const len = 35 + rng() * 140;
    const d = Math.floor((rng() - 0.5) * 28);
    const cr = Math.max(0, Math.min(255, baseRgb[0] + d));
    const cg = Math.max(0, Math.min(255, baseRgb[1] + d));
    const cb = Math.max(0, Math.min(255, baseRgb[2] + d));
    alb.ctx.fillStyle = `rgba(${cr},${cg},${cb},0.28)`;
    alb.ctx.fillRect(x, y, len, 1.4);
    const rv = 70 + Math.floor(rng() * 82);
    rgh.ctx.fillStyle = `rgba(${rv},${rv},${rv},0.26)`;
    rgh.ctx.fillRect(x, y, len, 1.4);
  }

  if (seams) {
    for (const p of [0, 170, 340]) {
      alb.ctx.fillStyle = "rgba(8,10,14,0.34)";
      alb.ctx.fillRect(p, 0, 3, 512);
      alb.ctx.fillRect(0, p, 512, 3);
      bmh.ctx.fillStyle = "#363636";
      bmh.ctx.fillRect(p, 0, 3, 512);
      bmh.ctx.fillRect(0, p, 512, 3);
    }
  }

  return {
    map: makeTex(alb.canvas, true, 1.5, 1.5, aniso, tracked),
    bumpMap: makeTex(bmh.canvas, false, 1.5, 1.5, aniso, tracked),
    roughnessMap: makeTex(rgh.canvas, false, 1.5, 1.5, aniso, tracked),
  };
}

function buildInteriorDepthMap(aniso: number, tracked: Texture[]): { map?: Texture; emissiveMap?: Texture } {
  const c = makeCanvas(1024, 512);
  if (!c) return {};
  const { ctx } = c;
  const rng = makeRng(404);

  // Subtle vertical warm-lit architectural studio gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#fff4d9");
  grad.addColorStop(0.18, "#f0dec0");
  grad.addColorStop(0.55, "#caa982");
  grad.addColorStop(1.0, "#46382c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Continuous recessed linear ceiling light slots & warm architectural soffits
  for (let bx = 36; bx < 1024; bx += 168) {
    // Glowing linear recessed luminaire bar at ceiling
    ctx.fillStyle = "#fff8e8";
    ctx.fillRect(bx + 12, 24, 120, 22);
    // Soft warm downward light wash cone
    const cone = ctx.createRadialGradient(bx + 72, 48, 8, bx + 72, 220, 190);
    cone.addColorStop(0, "rgba(255,244,214,0.55)");
    cone.addColorStop(1, "rgba(255,232,190,0)");
    ctx.fillStyle = cone;
    ctx.fillRect(bx - 40, 20, 240, 320);

    // Subtle interior office partitions, credenzas & dual monitor silhouettes
    ctx.fillStyle = "#2b241e";
    ctx.fillRect(bx + 6, 360, 146, 152);
    ctx.fillStyle = "#5c422c";
    ctx.fillRect(bx + 18, 330, 122, 34);
    ctx.fillStyle = "#1c222d";
    ctx.fillRect(bx + 42, 286, 36, 28);
    ctx.fillRect(bx + 84, 288, 34, 26);

    // Occasional interior divider column shadow
    if (rng() > 0.35) {
      ctx.fillStyle = "rgba(32,28,24,0.65)";
      ctx.fillRect(bx - 12, 0, 22, 512);
    }
  }

  const map = makeTex(c.canvas, true, 0.12, 0.25, aniso, tracked);
  return { map, emissiveMap: map };
}

export function createDomoluxMaterialSet(maxAnisotropy = 8): DomoluxMaterialSet {
  const aniso = Math.max(1, Math.min(16, maxAnisotropy));
  const textures: Texture[] = [];
  const materials: Material[] = [];
  const reg = <T extends Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const limeMaps = buildLimestoneMaps(aniso, textures);
  const limestone = reg(
    new MeshStandardMaterial({
      name: "domolux_l1_limestone",
      color: new Color(0xf4f0e8),
      ...(limeMaps.map ? { map: limeMaps.map } : {}),
      ...(limeMaps.bumpMap ? { bumpMap: limeMaps.bumpMap, bumpScale: 0.015 } : {}),
      ...(limeMaps.roughnessMap ? { roughnessMap: limeMaps.roughnessMap } : {}),
      roughness: 0.68,
      metalness: 0.05,
      envMapIntensity: 0.85,
    }),
  );

  const cedarMaps = buildWoodGrainMaps("#b8753e", "#874e24", "#d69458", 202, aniso, textures);
  const cedar = reg(
    new MeshStandardMaterial({
      name: "domolux_cedar_grain",
      color: new Color(0xffffff),
      ...(cedarMaps.map ? { map: cedarMaps.map } : {}),
      ...(cedarMaps.bumpMap ? { bumpMap: cedarMaps.bumpMap, bumpScale: 0.018 } : {}),
      ...(cedarMaps.roughnessMap ? { roughnessMap: cedarMaps.roughnessMap } : {}),
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.9,
    }),
  );

  const oakMaps = buildWoodGrainMaps("#634128", "#422918", "#7d5536", 303, aniso, textures);
  const smokedOak = reg(
    new MeshStandardMaterial({
      name: "domolux_smoked_oak",
      color: new Color(0xffffff),
      ...(oakMaps.map ? { map: oakMaps.map } : {}),
      ...(oakMaps.bumpMap ? { bumpMap: oakMaps.bumpMap, bumpScale: 0.015 } : {}),
      ...(oakMaps.roughnessMap ? { roughnessMap: oakMaps.roughnessMap } : {}),
      roughness: 0.5,
      metalness: 0.04,
      envMapIntensity: 0.95,
    }),
  );

  const obsMaps = buildBrushedMetalMaps([34, 40, 52], 505, true, aniso, textures);
  const obsidianAlum = reg(
    new MeshStandardMaterial({
      name: "domolux_obsidian_alum",
      color: new Color(0xffffff),
      ...(obsMaps.map ? { map: obsMaps.map } : {}),
      ...(obsMaps.bumpMap ? { bumpMap: obsMaps.bumpMap, bumpScale: 0.012 } : {}),
      ...(obsMaps.roughnessMap ? { roughnessMap: obsMaps.roughnessMap } : {}),
      roughness: 0.32,
      metalness: 0.78,
      envMapIntensity: 1.5,
    }),
  );

  const bronzeMaps = buildBrushedMetalMaps([208, 172, 114], 606, false, aniso, textures);
  const champagneBronze = reg(
    new MeshStandardMaterial({
      name: "domolux_champagne_bronze",
      color: new Color(0xffffff),
      ...(bronzeMaps.map ? { map: bronzeMaps.map } : {}),
      ...(bronzeMaps.bumpMap ? { bumpMap: bronzeMaps.bumpMap, bumpScale: 0.008 } : {}),
      ...(bronzeMaps.roughnessMap ? { roughnessMap: bronzeMaps.roughnessMap } : {}),
      roughness: 0.27,
      metalness: 0.84,
      envMapIntensity: 1.65,
    }),
  );

  const silverMaps = buildBrushedMetalMaps([222, 228, 236], 707, false, aniso, textures);
  const silverAlum = reg(
    new MeshStandardMaterial({
      name: "domolux_silver_alum",
      color: new Color(0xffffff),
      ...(silverMaps.map ? { map: silverMaps.map } : {}),
      ...(silverMaps.roughnessMap ? { roughnessMap: silverMaps.roughnessMap } : {}),
      roughness: 0.25,
      metalness: 0.82,
      envMapIntensity: 1.55,
    }),
  );

  const zincMaps = buildBrushedMetalMaps([52, 56, 66], 808, true, aniso, textures);
  const darkZinc = reg(
    new MeshStandardMaterial({
      name: "domolux_dark_zinc",
      color: new Color(0xffffff),
      ...(zincMaps.map ? { map: zincMaps.map } : {}),
      ...(zincMaps.bumpMap ? { bumpMap: zincMaps.bumpMap, bumpScale: 0.015 } : {}),
      ...(zincMaps.roughnessMap ? { roughnessMap: zincMaps.roughnessMap } : {}),
      roughness: 0.38,
      metalness: 0.66,
      envMapIntensity: 1.38,
    }),
  );

  const planterMetal = reg(
    new MeshStandardMaterial({
      name: "domolux_planter_metal",
      color: new Color(0x252a33),
      roughness: 0.42,
      metalness: 0.55,
      envMapIntensity: 1.1,
    }),
  );

  const planterSoil = reg(
    new MeshStandardMaterial({
      name: "domolux_planter_soil",
      color: new Color(0x3a2b1e),
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const foliageDark = reg(
    new MeshStandardMaterial({
      name: "domolux_foliage_dark",
      color: new Color(0x376638),
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const foliageLight = reg(
    new MeshStandardMaterial({
      name: "domolux_foliage_light",
      color: new Color(0x528848),
      roughness: 0.78,
      metalness: 0.0,
    }),
  );

  const curtainGlass = reg(
    new MeshPhysicalMaterial({
      name: "domolux_curtain_glass",
      color: new Color(0xb2d8ed),
      roughness: 0.07,
      metalness: 0.06,
      ior: 1.52,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.75,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: DoubleSide,
    }),
  );

  const fritGlass = reg(
    new MeshPhysicalMaterial({
      name: "domolux_frit_glass",
      color: new Color(0xe8f3f7),
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.6,
      envMapIntensity: 1.25,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
      side: DoubleSide,
    }),
  );

  const balustradeGlass = reg(
    new MeshPhysicalMaterial({
      name: "domolux_balustrade_glass",
      color: new Color(0xb5d6ea),
      roughness: 0.06,
      metalness: 0.05,
      ior: 1.5,
      reflectivity: 0.9,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.65,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: DoubleSide,
    }),
  );

  const ledWarmBlade = reg(
    new MeshStandardMaterial({
      name: "domolux_led_warm_blade",
      color: new Color(0xfff5e0),
      emissive: new Color(0xffe1a6),
      emissiveIntensity: 1.9,
      roughness: 0.25,
      metalness: 0.1,
    }),
  );

  const depthMaps = buildInteriorDepthMap(aniso, textures);
  const interiorDepth = reg(
    new MeshStandardMaterial({
      name: "domolux_interior_depth",
      color: new Color(0xdacab4),
      ...(depthMaps.map ? { map: depthMaps.map } : {}),
      emissive: new Color(0xffe4b8),
      ...(depthMaps.emissiveMap ? { emissiveMap: depthMaps.emissiveMap } : {}),
      emissiveIntensity: 0.92,
      roughness: 0.65,
      metalness: 0.02,
    }),
  );

  return {
    limestone,
    cedar,
    smokedOak,
    obsidianAlum,
    champagneBronze,
    silverAlum,
    darkZinc,
    planterMetal,
    planterSoil,
    foliageDark,
    foliageLight,
    curtainGlass,
    fritGlass,
    balustradeGlass,
    ledWarmBlade,
    interiorDepth,
    setTwilightFactor(twilight: number) {
      const t = Math.max(0, Math.min(1, twilight));
      ledWarmBlade.emissiveIntensity = 1.9 + t * 1.4;
      interiorDepth.emissiveIntensity = 0.92 + t * 0.95;
    },
    dispose() {
      for (const tex of textures) tex.dispose();
      for (const mat of materials) mat.dispose();
    },
  };
}
