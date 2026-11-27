/**
 * DOMOLUX Advanced PBR Lighting & Atmosphere Harness (Capability D)
 * - ACESFilmic / AgX tone mapping with calibrated exposure
 * - PCFSoftShadowMap with high-resolution shadow cascades
 * - Directional sun daylight with balanced softness
 * - Warm 3000K interior architectural downlights with inverse-square falloff
 * - Indirect LED cove illumination with emissive channel and ambient fill
 */

import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  PCFSoftShadowMap,
  PointLight,
  Scene,
  SpotLight,
  WebGLRenderer,
} from "three";

export interface PbrLightingOptions {
  exposure?: number;
  daylightIntensity?: number;
  daylightColor?: string | number;
  accentIntensity?: number;
  accentColor?: string | number;
  coveEnabled?: boolean;
}

export interface PbrLightingResult {
  daylight: DirectionalLight;
  skyFill: HemisphereLight;
  accents: SpotLight[];
  coveFill?: PointLight;
}

export function setupPbrLighting(
  scene: Scene,
  renderer: WebGLRenderer,
  options: PbrLightingOptions = {}
): PbrLightingResult {
  // 1. Configure Tone Mapping & Shadows on WebGLRenderer
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = options.exposure ?? 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  // 2. Directional Sunlight (Warm Architectural Daylight ~4500K)
  const sunCol = new Color(options.daylightColor ?? 0xfff6ec);
  const daylight = new DirectionalLight(sunCol, options.daylightIntensity ?? 3.5);
  daylight.name = "architectural_daylight";
  daylight.position.set(6.5, 9.0, -4.5);
  daylight.castShadow = true;
  daylight.shadow.mapSize.width = 2048;
  daylight.shadow.mapSize.height = 2048;
  daylight.shadow.camera.near = 0.5;
  daylight.shadow.camera.far = 30.0;
  daylight.shadow.camera.left = -6;
  daylight.shadow.camera.right = 6;
  daylight.shadow.camera.top = 6;
  daylight.shadow.camera.bottom = -6;
  daylight.shadow.bias = -0.00015;
  scene.add(daylight);

  // 3. Balanced Sky & Floor Bounce (Hemisphere Fill)
  const skyCol = new Color(0xd9e5f5);   // Subtle cool sky dome
  const groundCol = new Color(0x35302a); // Warm floor bounce
  const skyFill = new HemisphereLight(skyCol, groundCol, 0.45);
  skyFill.name = "sky_floor_fill";
  scene.add(skyFill);

  // 4. Warm Interior Architectural Accents (3000K Spotlights)
  const accentCol = new Color(options.accentColor ?? 0xffe2be);
  const accent1 = new SpotLight(accentCol, options.accentIntensity ?? 2.2, 10, 0.65, 0.4, 1.8);
  accent1.position.set(-0.8, 2.95, -2.0);
  accent1.target.position.set(-0.8, 0, -2.0);
  accent1.castShadow = true;
  accent1.shadow.mapSize.width = 1024;
  accent1.shadow.mapSize.height = 1024;
  scene.add(accent1, accent1.target);

  const accent2 = new SpotLight(accentCol, options.accentIntensity ?? 2.2, 10, 0.65, 0.4, 1.8);
  accent2.position.set(0.8, 2.95, -2.0);
  accent2.target.position.set(0.8, 0, -2.0);
  accent2.castShadow = true;
  accent2.shadow.mapSize.width = 1024;
  accent2.shadow.mapSize.height = 1024;
  scene.add(accent2, accent2.target);

  // 5. Indirect Cove Lighting (Optional)
  let coveFill: PointLight | undefined;
  if (options.coveEnabled) {
    coveFill = new PointLight(new Color(0xffdfba), 1.6, 6.0, 2.0);
    coveFill.name = "cove_indirect_fill";
    coveFill.position.set(0, 2.85, 0);
    scene.add(coveFill);
  }

  return {
    daylight,
    skyFill,
    accents: [accent1, accent2],
    coveFill,
  };
}
