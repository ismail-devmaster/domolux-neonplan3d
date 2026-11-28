// Secondary visual effects and enhancements bundle (loaded on demand).
// Contains non-core rendering enhancements: sun arc & shadows, sky background canvas,
// camera projections, pool water shaders, live solar overlays, winter snow & lights, earth cuts, fireworks.

export { SunFx } from "./sun-fx.ts";
export { SkyLayer } from "./sky.ts";
export { CameraProjections, PROJECTION_LAYER, type ProjectionSurface, type ProjectorPose } from "./projection.ts";
export { buildEarth } from "./earth.ts";
export { buildPools, disposePools, type PoolPiece } from "./pool-water.ts";
export { buildSolarLive, solarLiveMaterial, writeSolarLevels, type SolarLive } from "./solar-live.ts";
export { dotTexture, roofLightPoints, roofSnowGeometry } from "./snow.ts";
export { Firework } from "./firework.ts";
