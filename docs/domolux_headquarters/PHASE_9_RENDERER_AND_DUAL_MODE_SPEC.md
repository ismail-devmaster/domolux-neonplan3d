# Phase 9 Three.js Renderer, IBL & Dual-Mode Showcase Specification

## 1. WebGL Color Management, Tone Mapping & Shadows ([viewer3d.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/viewer3d.ts))

- `renderer.outputColorSpace`: `SRGBColorSpace`
- `renderer.toneMapping`: `ACESFilmicToneMapping` (`4`)
- `renderer.toneMappingExposure`: `1.15 - eve * 0.30` (calibrates crisp Golden-Hour luminance without blowing highlights and retains `presentation-tier.test.ts` exact `1.15` baseline parity)
- `renderer.shadowMap`: `PCFSoftShadowMap` with `2048×2048` directional shadow map (`bias = -0.0005`, `normalBias = 0.025`)

## 2. Procedural PMREM Golden-Hour Environment & Lighting ([domoluxEnvironment.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/presentation/domoluxEnvironment.ts))

- `createGoldenHourEnvironment(renderer)` synthesizes a `1024×512` `EquirectangularReflectionMapping` sky dome (cobalt zenith -> cerulean -> golden peach -> warm horizon + solar corona + warm travertine/slate ground bounce) and compiles an HDR environment cubemap via `PMREMGenerator.fromEquirectangular(...)`.
- Bound to `scene.environment` whenever `presentationTier && building.settings?.landmark_site` is active and cleanly disposed on viewer teardown (`dispose()`).
- Showcase lighting defaults when opening a `landmark_site` plan without a live HA solar override (`this.sun === null`):
  - Solar state `{ elevation: 18.5, azimuth: 128 }`
  - Warm key `DirectionalLight(0xffd9a8, 1.85)` at `(36, 26, 26)` casting cantilevered raking shadows across East & South elevations
  - Cool sky fill `DirectionalLight(0x9ec5fe, 0.65)` at `(-28, 24, -24)` and `HemisphereLight(0xa9cfff, 0x524438, 0.88)` preventing crushed dark shadow recesses.
  - Solar twilight (`nightFactor() > 0`) scales signage emissive (`1.85..2.15 -> +0.90`), L3 LED rim blades (`1.90 -> 3.30`), and interior depth glow (`0.92 -> 1.87`).

## 3. Dual-Mode Exterior Showcase <-> Interactive Interior State Machine

Controlled by `FloorplanViewer.isExteriorShellShown()`:

```ts
!!this.exteriorShellHandle &&
this.exteriorShellEnabled &&
this.floorId === null &&
!this.explode &&
!this.walkingActive &&
!this.furnish
```

| Viewer State | Exterior Shell (`domolux-exterior-shell`) | Site Context (`landmark-site-root`) | Interior Floor Slices (`fv.group`) |
|---|---|---|---|
| **All floors + Stacked + Shell ON** | **VISIBLE** (Closed 4-floor + rooftop shell) | **VISIBLE** (`site-arrival-furnishings` hidden to prevent duplicate canopy/totem) | `F1..F4` hidden; `F0` shows only `siteGroup` (0 protrusion) |
| **All floors + Manual `Exterior Shell` OFF** | **HIDDEN** | **VISIBLE** (Full `site-arrival-furnishings` restored) | All floors visible seamlessly via `applyFloor` |
| **All floors + `Floors apart` (`explode = true`)** | **HIDDEN** | **VISIBLE** | All 5 floor trays exploded cleanly |
| **Single Floor Selected (`DOMOLUX`, etc.)** | **HIDDEN** (Auto-hide) | **VISIBLE** | Selected floor 100% interactive with all Phase 7 interiors |
| **Walk Mode / Editor Mode (`furnish`)** | **HIDDEN** (Auto-hide) | **VISIBLE** | Full interactive interior editing / first-person navigation |
