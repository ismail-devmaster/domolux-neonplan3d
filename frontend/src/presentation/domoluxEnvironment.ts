/**
 * Phase 9 Real-Time Image-Based Lighting (IBL) via Three.js PMREMGenerator.
 * Synthesizes an outdoor Golden-Hour sky & warm-bounce horizon equirectangular environment
 * map so architectural curtain-wall glazing and brushed bronze/aluminum fascias reflect sky and sun.
 */
import {
  CanvasTexture,
  EquirectangularReflectionMapping,
  PMREMGenerator,
  SRGBColorSpace,
  type Texture,
  type WebGLRenderer,
} from "three";

export interface GoldenHourEnvResult {
  envMap: Texture;
  dispose: () => void;
}

export function createGoldenHourEnvironment(renderer: WebGLRenderer): GoldenHourEnvResult | null {
  if (typeof document === "undefined") return null;
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Sky zenith -> mid cerulean -> golden peach horizon -> warm bounce ground
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0.0, "#2f64ad");
  skyGrad.addColorStop(0.24, "#5f98d6");
  skyGrad.addColorStop(0.41, "#f2c18a");
  skyGrad.addColorStop(0.49, "#ffaa5e");
  skyGrad.addColorStop(0.51, "#826b54");
  skyGrad.addColorStop(0.68, "#4b4642");
  skyGrad.addColorStop(1.0, "#22262e");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal cloud streaks catching late-afternoon warmth
  const streaks: [number, number, number, number, string][] = [
    [120, 188, 280, 14, "rgba(255, 224, 184, 0.32)"],
    [540, 174, 340, 16, "rgba(255, 210, 165, 0.28)"],
    [320, 212, 410, 12, "rgba(255, 232, 198, 0.35)"],
    [760, 200, 220, 10, "rgba(255, 218, 178, 0.25)"],
  ];
  for (const [sx, sy, sw, sh, col] of streaks) {
    const cg = ctx.createRadialGradient(sx, sy, 4, sx, sy, sw / 2);
    cg.addColorStop(0, col);
    cg.addColorStop(1, "rgba(255,210,160,0)");
    ctx.fillStyle = cg;
    ctx.fillRect(sx - sw / 2, sy - sh, sw, sh * 2);
  }

  // Luminous Golden-Hour sun glow & core around East-South-East horizon (+u = East-ish azimuth)
  const sunX = w * 0.64;
  const sunY = h * 0.43;
  const corona = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 150);
  corona.addColorStop(0.0, "rgba(255, 250, 234, 1.0)");
  corona.addColorStop(0.14, "rgba(255, 224, 168, 0.9)");
  corona.addColorStop(0.45, "rgba(255, 178, 102, 0.4)");
  corona.addColorStop(1.0, "rgba(255, 160, 90, 0)");
  ctx.fillStyle = corona;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);

  const eqTex = new CanvasTexture(canvas);
  eqTex.mapping = EquirectangularReflectionMapping;
  eqTex.colorSpace = SRGBColorSpace;
  eqTex.needsUpdate = true;

  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();

  return {
    envMap: rt.texture,
    dispose() {
      rt.dispose();
    },
  };
}
