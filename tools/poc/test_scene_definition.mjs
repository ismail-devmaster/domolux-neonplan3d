/**
 * DOMOLUX PROOF-OF-CAPABILITY: Architectural Test Scene Definition
 * Standardized test scene matching luxury DOMOLUX architectural dimensions:
 * - Room: 7.0m x 5.5m x 3.0m ceiling
 * - Luxury Entrance: 2.2m x 2.7m double-door opening
 * - Calacatta Gold Marble Flooring
 * - American Dark Walnut Acoustic Wall Cladding
 * - Architectural Acoustic Glass Partition
 * - Brushed Brass Metal Detailing
 * - Directional Daylight + 3000K Warm Interior Architectural Downlights
 */

export const POC_TEST_SCENE = {
  name: "DOMOLUX Architectural Suite — PoC Test Environment",
  version: "1.0.0",
  dimensions: {
    roomWidth: 7.0,
    roomDepth: 5.5,
    roomHeight: 3.0,
    wallThickness: 0.25,
  },
  camera: {
    fov: 48,
    position: { x: 3.8, y: 1.85, z: 4.8 },
    target: { x: 0.0, y: 1.35, z: -0.8 },
    near: 0.1,
    far: 50.0,
  },
  entrance: {
    width: 2.2,
    height: 2.7,
    position: { x: 0.0, y: 0.0, z: -2.75 },
    jambDepth: 0.25,
    casingWidth: 0.09,
    casingReveal: 0.015,
    leaves: 2,
    leafThickness: 0.055,
    glassPaneInset: 0.12,
    hardware: {
      pullHandleHeight: 1.2,
      pullHandleDiameter: 0.032,
      pullHandleOffset: 0.065,
      pullHandleMaterial: "brushed_brass",
      pivotHinges: true,
      flushThreshold: true,
    },
  },
  materials: {
    floor: {
      type: "marble_calacatta",
      tileWidth: 1.2,
      tileDepth: 1.2,
      groutWidth: 0.002,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    },
    accentWall: {
      type: "american_dark_walnut",
      roughness: 0.55,
      metalness: 0.0,
      slatWidth: 0.045,
      slatGap: 0.015,
      slatDepth: 0.02,
    },
    partitions: {
      type: "architectural_glass",
      roughness: 0.04,
      transmission: 0.92,
      ior: 1.52,
      thickness: 0.018,
    },
    metalHardware: {
      type: "brushed_brass",
      roughness: 0.28,
      metalness: 0.95,
      color: "#d4af37",
    },
    plasterWalls: {
      type: "fine_architectural_plaster",
      roughness: 0.88,
      metalness: 0.0,
      color: "#f5f3ef",
    },
  },
  microDetails: {
    negativeRevealBaseboard: {
      enabled: true,
      revealHeight: 0.015,
      revealDepth: 0.012,
      color: "#1a1a1a",
    },
    ceilingCove: {
      enabled: true,
      coveDrop: 0.12,
      coveRecess: 0.18,
      ledColor: "#ffe1b3",
      ledIntensity: 2.8,
      colorTemperature: 3000,
    },
    brassTransitionStrips: {
      enabled: true,
      width: 0.015,
      depth: 0.004,
    },
  },
  humanFigure: {
    enabled: true,
    height: 1.78,
    position: { x: 1.35, y: 0.0, z: -0.7 },
    rotationY: -0.4,
    attire: "business_contemporary",
  },
  lighting: {
    daylight: {
      elevation: 42,
      azimuth: 140,
      intensity: 3.5,
      color: "#fff8f0",
      softShadows: true,
    },
    interiorAccents: [
      { id: "downlight_entrance_1", position: [-0.6, 2.95, -2.2], intensity: 2.2, color: "#ffe6cc", angle: 0.65 },
      { id: "downlight_entrance_2", position: [0.6, 2.95, -2.2], intensity: 2.2, color: "#ffe6cc", angle: 0.65 },
      { id: "wall_washer_walnut", position: [-2.2, 2.95, 0.0], intensity: 2.8, color: "#ffe0b8", angle: 0.85 },
    ],
  },
};
