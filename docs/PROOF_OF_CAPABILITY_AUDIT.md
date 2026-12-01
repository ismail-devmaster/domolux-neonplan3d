# Forensic Codebase & Renderer Architecture Audit
## NeonPlan 3D Engine Analysis — DOMOLUX Verification

**Audit Date:** 2026-11-26  
**Auditor:** Principal Architectural Visualization & Platform Engineering Team  
**Subject:** `frontend/src/viewer/` & Rendering Subsystems  
**Target Projects Protected:** `main / Rev 2620` (Immutable), `p26e3877b1c / Rev 6` (Immutable)  

---

### 1. Executive Summary

NeonPlan 3D was purposefully engineered as an ultra-lightweight, zero-draw-call, batch-buffered WebGL renderer optimized for resource-constrained IoT displays, wall-mounted touchscreens, and mobile Home Assistant dashboards.

While this architectural choice delivers exceptional frame rates on low-power ARM tablets, it intentionally omits core Physically Based Rendering (PBR) pipelines, dynamic Three.js shadow maps, micro-surface normal mapping, high-dynamic-range tone mapping, and micro-architectural detailing.

This audit establishes the exact source-code baseline and identifies the engineering gaps required to transition to DOMOLUX next-generation visualization.

---

### 2. Forensic Code Trace & Runtime Findings

#### 2.1 WebGLRenderer Initialization
- **Source Location:** `frontend/src/viewer/viewer3d.ts:2709-2726` (`makeRenderer`)
- **Code:**
  ```typescript
  const renderer = new WebGLRenderer({
    antialias: !low,
    alpha: true,
    powerPreference: low ? "low-power" : "default"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : quality === "high" ? 2.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  ```
- **Findings & Limitations:**
  1. `toneMapping` is unconfigured (`renderer.toneMapping` defaults to `THREE.NoToneMapping`). Any lighting exceeding 1.0 clips into harsh white clamp without rolloff.
  2. `shadowMap.enabled` is `false`. Three.js real-time shadow map passes (`PCFSoftShadowMap` or `VSMShadowMap`) are entirely unused.
  3. No post-processing pass (`EffectComposer`, SSAO, Bloom, or Depth of Field) exists.

#### 2.2 Material Architecture
- **Source Location:** `frontend/src/viewer/viewer3d.ts:3113-3180` (`makeMaterials`)
- **Code:**
  ```typescript
  floor: themed(new MeshBasicMaterial({ vertexColors: true }), this.themeUniform, false, false),
  pattern: patternMaterial(this.patternTexture, this.themeUniform),
  wall: Object.assign(themed(makeFoldable(new MeshBasicMaterial({ vertexColors: true, ... })))),
  glassWall: makeFoldable(new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })),
  shadow: new MeshBasicMaterial({ vertexColors: true, blending: MultiplyBlending, ... }),
  frames: themed(makeFoldable(new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }))),
  glass: makeFoldable(new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending }))
  ```
- **Findings & Limitations:**
  1. Every single architectural surface is rendered using `MeshBasicMaterial`.
  2. Lighting is emulated via vertex colors (`vertexColors: true`) and GLSL snippet injections (`themed()`, `onBeforeCompile()`).
  3. No `MeshStandardMaterial` or `MeshPhysicalMaterial` is utilized in the primary building view.
  4. Glass is rendered as an additive color blend (`AdditiveBlending`), which violates energy conservation (additive surfaces brighten the background rather than transmitting and reflecting light according to Fresnel equations).
  5. Textures are limited to 2D repeating procedural hatch patterns (`this.patternTexture`, `this.blindTexture`). PBR channels (Roughness, Metalness, Normal, Clearcoat, Ambient Occlusion, Transmission) are completely absent.

#### 2.3 Lighting and Shadow Pipeline
- **Source Location:** `frontend/src/viewer/lighting.ts`, `frontend/src/viewer/sun-shadow.ts`
- **Findings & Limitations:**
  1. Sun shadows (`sun-shadow.ts`) are 2D geometric polygons calculated on the CPU by projecting roof and wall vertices along the sun ray onto the ground plane (`y = 0`). Overlaps are flattened into a 2D canvas texture or vertex buffer.
  2. Interior room lighting (`lighting.ts`) uses CPU raycasts (`shadowed()`) against a list of wall blockers. Lights that reach surfaces write brightness values directly into vertex buffers (`glowMesh`), which are rendered with `AdditiveBlending`.
  3. There is no indirect light bounce, contact ambient occlusion, or specular reflection from environmental light probes.

#### 2.4 Openings & Architectural Geometry
- **Source Location:** `frontend/src/viewer/openings.ts:244-350` (`buildOpeningParts`)
- **Findings & Limitations:**
  1. Door frames are generated as 3 planar rectangular boxes (`splitBox`) covering the wall reveal.
  2. Door leaves are flat rectangular prisms without edge bevels, reveals, or stiles/rails.
  3. Hardware is completely omitted: no lever handles, pull bars, lock cylinders, escutcheons, or pivot hinges.
  4. Thresholds are either omitted or rendered as a flat color patch on the floor without physical relief or metal finish.

#### 2.5 Asset Library and Human Scale Figures
- **Source Location:** `frontend/src/viewer/furniture.ts`, `frontend/src/library-index.ts`, `custom_components/neonplan3d/schema.py`
- **Findings & Limitations:**
  1. No character or human figure schema exists in the backend.
  2. Furniture models are procedural low-poly geometry batched into a single mesh buffer (`GeoBuffer`) per floor.
  3. No GLTF/GLB loader is configured in the main viewer pipeline for external realistic assets.

---

### 3. Baseline Metrics Summary

| Pipeline Component | Existing Implementation | Architectural Limitation | Target State for DOMOLUX PoC |
| :--- | :--- | :--- | :--- |
| **Renderer Engine** | WebGLRenderer (No tone mapping, No shadowMap) | Highlight clipping, flat color space | ACESFilmic / AgX tone mapping + PCF soft shadows |
| **Material Model** | MeshBasicMaterial + Vertex Colors | No specular, no roughness, fake lighting | MeshPhysicalMaterial / MeshStandardMaterial PBR |
| **Marble Surfaces** | Uniform beige/cream RGB color | Flat, plastic appearance | Calacatta marble with polished clearcoat & veins |
| **Wood Surfaces** | Uniform brown RGB color | Flat, synthetic appearance | American dark walnut with open grain & warm undertones |
| **Glass Partitions**| Additive blending MeshBasicMaterial | Unphysical brightness blowouts | Physical transmission, IOR 1.52, reflection |
| **Door Geometry** | Simple unarticulated boxes | Primitive, unconvincing | Beveled casing, 15mm reveal, dual stiles, pull hardware |
| **Micro-Details** | 90° raw wall-to-floor joint | Coarse visual junction | Negative reveal flush baseboard, ceiling coves |
| **Human Scale** | None | Spatial scale disorientation | 1.78m realistic human scale figure with PBR clothes |
| **Lighting Model** | CPU analytical vertex-color tint | No soft penumbra, no realistic falloff | Physically correct inverse-square lights + soft shadows |

---

### 4. Verification of Current Test Suite
- Existing test suite (`frontend/src/**/*.test.ts`): **731 passing tests, 0 failures**.
- Test run verified before any changes.
