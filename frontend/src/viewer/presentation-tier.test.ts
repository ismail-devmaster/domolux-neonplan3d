import test from "node:test";
import assert from "node:assert/strict";
import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoToneMapping,
} from "three";
import { FLOOR_MATERIALS, type Building, type Floor, type Room } from "../model.ts";
import { buildFloorGeometry, FLOOR_LOOK } from "./build.ts";
import { PresentationMaterialRegistry } from "./presentation-materials.ts";
import { FloorplanViewer } from "./viewer3d.ts";

// Setup mock DOM environment for Node.js test runner
if (typeof (globalThis as any).document === "undefined") {
  const gradientMock = { addColorStop() {} };
  const mockContext2D = new Proxy({
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    createRadialGradient: () => gradientMock,
    createLinearGradient: () => gradientMock,
    measureText: () => ({ width: 10 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    canvas: { width: 800, height: 600 },
  } as any, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return () => ({});
    }
  });

  const mockWebGLContext = new Proxy({
    VERSION: 7938,
    SHADING_LANGUAGE_VERSION: 35724,
    VENDOR: 7936,
    RENDERER: 7937,
    VERTEX_SHADER: 35633,
    FRAGMENT_SHADER: 35632,
    HIGH_FLOAT: 36338,
    MEDIUM_FLOAT: 36337,
    LOW_FLOAT: 36336,
    HIGH_INT: 36341,
    MEDIUM_INT: 36340,
    LOW_INT: 36339,
    RGBA: 6408,
    UNSIGNED_BYTE: 5121,
    TEXTURE_2D: 3553,
    TEXTURE_CUBE_MAP: 34067,
    UNPACK_FLIP_Y_WEBGL: 37440,
    UNPACK_PREMULTIPLY_ALPHA_WEBGL: 37441,
    COLOR_BUFFER_BIT: 16384,
    DEPTH_BUFFER_BIT: 256,
    STENCIL_BUFFER_BIT: 1024,
    getExtension: () => null,
    getSupportedExtensions: () => [],
    getShaderPrecisionFormat: () => ({ rangeMin: 127, rangeMax: 127, precision: 23 }),
    getParameter: (p: number) => {
      if (!p || p === 7938) return "WebGL 2.0 (OpenGL ES 3.0 Chromium)";
      if (p === 35724) return "WebGL GLSL ES 3.00 (OpenGL ES GLSL ES 3.0 Chromium)";
      if (p === 7937) return "WebKit";
      if (p === 7936) return "WebKit";
      if (p === 34930) return 16; // MAX_TEXTURE_IMAGE_UNITS
      if (p === 35661) return 32; // MAX_COMBINED_TEXTURE_IMAGE_UNITS
      if (p === 34076) return 16384; // MAX_CUBE_MAP_TEXTURE_SIZE
      if (p === 3379) return 16384; // MAX_TEXTURE_SIZE
      if (p === 34921) return 16; // MAX_VERTEX_ATTRIBS
      if (p === 36349) return 1024; // MAX_FRAGMENT_UNIFORM_VECTORS
      if (p === 36347) return 1024; // MAX_VERTEX_UNIFORM_VECTORS
      if (p === 36348) return 32; // MAX_VARYING_VECTORS
      return 16;
    },
    createShader: () => ({}),
    createProgram: () => ({}),
    createBuffer: () => ({}),
    createTexture: () => ({}),
    createFramebuffer: () => ({}),
    createRenderbuffer: () => ({}),
    getProgramInfoLog: () => "",
    getShaderInfoLog: () => "",
    getShaderParameter: () => true,
    getProgramParameter: () => true,
  } as any, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return () => ({});
    }
  });

  const createMockElement = (tag = "div") => ({
    append() {},
    prepend() {},
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll: () => [],
    querySelector: () => null,
    setAttribute() {},
    getAttribute() { return null; },
    style: {},
    dataset: {},
    className: "",
    classList: {
      add() {},
      remove() {},
      contains: () => false,
      toggle() {},
    },
    children: [],
    tagName: tag.toUpperCase(),
    width: 800,
    height: 600,
    getBoundingClientRect: () => ({ width: 800, height: 600, top: 0, left: 0, bottom: 600, right: 800 }),
    getContext: (type: string) => {
      if (type === "2d") return mockContext2D;
      return mockWebGLContext;
    },
  });

  (globalThis as any).document = {
    hidden: false,
    createElement: (tag: string) => createMockElement(tag),
    createElementNS: (_ns: string, tag: string) => createMockElement(tag),
    addEventListener() {},
    removeEventListener() {},
  };
  (globalThis as any).window = {
    devicePixelRatio: 1,
    addEventListener() {},
    removeEventListener() {},
  };
  (globalThis as any).requestAnimationFrame = (_fn: any) => 0;
  (globalThis as any).cancelAnimationFrame = (_id: any) => {};
  (globalThis as any).ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
}

function createTestBuilding(presentationTier = false): Building {
  const room1: Room = {
    id: "r1",
    name: "Luxury Foyer",
    area_id: null,
    points: [
      [0, 0],
      [8, 0],
      [8, 6],
      [0, 6],
    ],
    floor_material: "marble_calacatta",
  };
  const room2: Room = {
    id: "r2",
    name: "Executive Suite",
    area_id: null,
    points: [
      [8, 0],
      [16, 0],
      [16, 6],
      [8, 6],
    ],
    floor_material: "walnut_american",
  };
  const room3: Room = {
    id: "r3",
    name: "Legacy Office",
    area_id: null,
    points: [
      [0, 6],
      [8, 6],
      [8, 12],
      [0, 12],
    ],
    floor_material: "wood",
  };

  const floor: Floor = {
    id: "f0",
    name: "Ground Floor",
    elevation: 0,
    height: 2.8,
    cut_height: 1.15,
    rooms: [room1, room2, room3],
    walls: [],
    furniture: [],
    openings: [],
    placements: [],
    background: null,
    outdoor: [],
    ha_floor: null,
  };

  return {
    version: 1,
    floors: [floor],
    settings: {
      wall_exterior: 0.24,
      wall_interior: 0.12,
      grid: 0.05,
      north: 0,
      roof: { type: "none", pitch: 35, overhang: 0.4 },
      presentation_tier: presentationTier,
    },
    energy: {
      meter: null,
      grid: null,
      grid_invert: false,
      solar: null,
      battery: null,
      battery_invert: false,
      battery_soc: null,
      consumption: null,
      tariff: null,
    },
    presence: [],
  };
}

test("FLOOR_MATERIALS includes architectural luxury materials", () => {
  assert.ok(FLOOR_MATERIALS.includes("marble_calacatta" as any));
  assert.ok(FLOOR_MATERIALS.includes("walnut_american" as any));
});

test("FLOOR_LOOK provides fallback palette colors and pattern coordinates", () => {
  assert.ok(FLOOR_LOOK.marble_calacatta, "Calacatta marble defined in FLOOR_LOOK");
  assert.ok(FLOOR_LOOK.walnut_american, "American walnut defined in FLOOR_LOOK");
  assert.equal(typeof FLOOR_LOOK.marble_calacatta.color, "number");
  assert.equal(typeof FLOOR_LOOK.walnut_american.color, "number");
});

test("buildFloorGeometry populates roomTris with material assignments", () => {
  const building = createTestBuilding();
  const floor = building.floors[0];
  const geo = buildFloorGeometry(
    floor,
    building.settings.wall_exterior,
    building.settings.wall_interior,
    [],
    [], // solar array
    undefined,
    null
  );

  assert.equal(geo.roomTris.length, 3);
  assert.equal(geo.roomTris[0].material, "marble_calacatta");
  assert.equal(geo.roomTris[1].material, "walnut_american");
  assert.equal(geo.roomTris[2].material, "wood");

  // Verify non-zero geometry
  assert.ok(geo.floor.attributes.position.count > 0);
  assert.ok(geo.floor.attributes.uv, "UV attribute exists on floor geometry");
});

test("PresentationMaterialRegistry instantiates PBR materials with physical properties", () => {
  const registry = new PresentationMaterialRegistry();

  const marble = registry.getMaterial("marble_calacatta") as MeshPhysicalMaterial;
  assert.ok(marble instanceof MeshPhysicalMaterial);
  assert.equal(marble.name, "pbr_calacatta_marble");
  assert.equal(marble.clearcoat, 0.85);
  assert.equal(marble.roughness, 0.20);
  assert.ok(marble.map, "Marble has diffuse map");
  assert.ok(marble.normalMap, "Marble has normal map");
  assert.ok(marble.roughnessMap, "Marble has roughness map");

  const walnut = registry.getMaterial("walnut_american") as MeshStandardMaterial;
  assert.ok(walnut instanceof MeshStandardMaterial);
  assert.equal(walnut.name, "pbr_american_walnut");
  assert.equal(walnut.roughness, 0.52);
  assert.ok(walnut.map, "Walnut has diffuse map");
  assert.ok(walnut.normalMap, "Walnut has normal map");

  const { materials, indexMap } = registry.resolveFloorMaterials([
    "marble_calacatta",
    "walnut_american",
    "wood",
  ]);

  // Index 0 is default slab
  assert.equal(materials.length, 4);
  assert.equal(indexMap.get("marble_calacatta"), 1);
  assert.equal(indexMap.get("walnut_american"), 2);
  assert.equal(indexMap.get("wood"), 3);

  registry.dispose();
});

test("Viewer3D initializes in Performance Tier by default", () => {
  const host = (globalThis as any).document.createElement("div");
  const viewer = new FloorplanViewer(host, { presentationTier: false });
  const building = createTestBuilding(false);

  viewer.setBuilding(building);
  assert.equal(viewer.getPresentationTier(), false);

  // Default renderer has NoToneMapping
  const renderer = (viewer as any).renderer;
  assert.equal(renderer.toneMapping, NoToneMapping);

  // Floor mesh uses single MeshBasicMaterial
  const floors = (viewer as any).floors;
  assert.equal(floors.length, 1);
  const floorMesh: Mesh = floors[0].floorMesh;
  assert.ok(floorMesh.material instanceof MeshBasicMaterial);

  // Pattern overlay is active in Performance Tier
  const patternMesh: Mesh = floors[0].patternMesh;
  assert.equal(patternMesh.visible, true);

  viewer.dispose();
});

test("Viewer3D initializes in Presentation Tier when requested", () => {
  const host = (globalThis as any).document.createElement("div");
  const viewer = new FloorplanViewer(host, { presentationTier: true });
  const building = createTestBuilding(true);

  viewer.setBuilding(building);
  assert.equal(viewer.getPresentationTier(), true);

  // Renderer uses ACES Filmic Tone Mapping with exposure 1.15
  const renderer = (viewer as any).renderer;
  assert.equal(renderer.toneMapping, ACESFilmicToneMapping);
  assert.equal(renderer.toneMappingExposure, 1.15);

  // Floor mesh uses material array and groups
  const floors = (viewer as any).floors;
  assert.equal(floors.length, 1);
  const floorMesh: Mesh = floors[0].floorMesh;
  assert.ok(Array.isArray(floorMesh.material), "Floor mesh uses material array in Tier 2");
  const materials = floorMesh.material as MeshStandardMaterial[];
  assert.ok(materials.length >= 3);

  // Pattern overlay is disabled in Presentation Tier
  const patternMesh: Mesh = floors[0].patternMesh;
  assert.equal(patternMesh.visible, false);

  // Geometry groups cover vertices without overlap
  const groups = floorMesh.geometry.groups;
  assert.ok(groups.length >= 3, "Geometry has multiple groups for rooms and slab");
  for (let i = 0; i < groups.length - 1; i++) {
    assert.equal(
      groups[i].start + groups[i].count,
      groups[i + 1].start,
      `Group ${i} ends where group ${i + 1} begins (no gaps or overlap)`
    );
  }

  // Key and hemisphere lights are active
  const keyLight = (viewer as any).presKeyLight;
  const hemiLight = (viewer as any).presHemiLight;
  assert.ok(keyLight instanceof DirectionalLight);
  assert.ok(hemiLight instanceof HemisphereLight);
  assert.equal(keyLight.visible, true);
  assert.equal(hemiLight.visible, true);

  viewer.dispose();
});

test("Viewer3D switches dynamically between Performance and Presentation tiers", () => {
  const host = (globalThis as any).document.createElement("div");
  const viewer = new FloorplanViewer(host, { presentationTier: false });
  const building = createTestBuilding(false);
  viewer.setBuilding(building);

  // Initial state: Performance Tier
  assert.equal(viewer.getPresentationTier(), false);
  const renderer = (viewer as any).renderer;
  assert.equal(renderer.toneMapping, NoToneMapping);

  // Switch to Presentation Tier
  viewer.setPresentationTier(true);
  assert.equal(viewer.getPresentationTier(), true);
  assert.equal(renderer.toneMapping, ACESFilmicToneMapping);

  const floorMeshTier2: Mesh = (viewer as any).floors[0].floorMesh;
  assert.ok(Array.isArray(floorMeshTier2.material));

  // Switch back to Performance Tier
  viewer.setPresentationTier(false);
  assert.equal(viewer.getPresentationTier(), false);
  assert.equal(renderer.toneMapping, NoToneMapping);

  const floorMeshTier1: Mesh = (viewer as any).floors[0].floorMesh;
  assert.ok(floorMeshTier1.material instanceof MeshBasicMaterial);

  viewer.dispose();
});
