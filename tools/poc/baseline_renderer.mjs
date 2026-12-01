#!/usr/bin/env node
/**
 * Mode 1: Baseline Architecture Renderer
 * Replicates the current NeonPlan 3D production rendering pipeline:
 * - WebGLRenderer with NoToneMapping
 * - MeshBasicMaterial with flat vertex/palette colors
 * - Unarticulated box door openings (no casing reveals, no hardware, no bevels)
 * - Raw 90-degree wall-to-floor junctions (no baseboards or coves)
 * - Flat unshaded lighting / fake additive spills
 */

import { Scene, PerspectiveCamera, Vector3, Matrix4, Box3, BufferGeometry, Float32BufferAttribute, Color } from "three";
import { POC_TEST_SCENE } from "./test_scene_definition.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { performance } from "node:perf_hooks";

const OUT_DIR = resolve("tools/poc/output");
mkdirSync(OUT_DIR, { recursive: true });

console.log("=== Mode 1: Baseline NeonPlan 3D Architecture Evaluation ===");

const startTime = performance.now();

// 1. Build Scene Graph replicating baseline viewer
const scene = new Scene();
let totalTriangles = 0;
let totalDrawCalls = 0;
let totalGeometryBytes = 0;

const triangles = [];

function addQuad(p0, p1, p2, p3, colorHex, layer = "geometry") {
  const c = new Color(colorHex);
  const rgb = [c.r, c.g, c.b];
  triangles.push({ p0, p1, p2, color: rgb, layer });
  triangles.push({ p0, p2: p3, p1: p2, color: rgb, layer });
  totalTriangles += 2;
  totalGeometryBytes += 2 * 3 * 3 * 4; // 2 tris * 3 verts * 3 floats * 4 bytes
}

function addBox(minX, maxX, minY, maxY, minZ, maxZ, colorHex, layer = "geometry") {
  // Front & Back
  addQuad([minX, minY, maxZ], [maxX, minY, maxZ], [maxX, maxY, maxZ], [minX, maxY, maxZ], colorHex, layer);
  addQuad([maxX, minY, minZ], [minX, minY, minZ], [minX, maxY, minZ], [maxX, maxY, minZ], colorHex, layer);
  // Left & Right
  addQuad([minX, minY, minZ], [minX, minY, maxZ], [minX, maxY, maxZ], [minX, maxY, minZ], colorHex, layer);
  addQuad([maxX, minY, maxZ], [maxX, minY, minZ], [maxX, maxY, minZ], [maxX, maxY, maxZ], colorHex, layer);
  // Top & Bottom
  addQuad([minX, maxY, maxZ], [maxX, maxY, maxZ], [maxX, maxY, minZ], [minX, maxY, minZ], colorHex, layer);
  addQuad([minX, minY, minZ], [maxX, minY, minZ], [maxX, minY, maxZ], [minX, minY, maxZ], colorHex, layer);
}

// Floor (Uniform flat beige - MeshBasicMaterial style)
const R = POC_TEST_SCENE.dimensions;
addQuad(
  [-R.roomWidth / 2, 0, R.roomDepth / 2],
  [R.roomWidth / 2, 0, R.roomDepth / 2],
  [R.roomWidth / 2, 0, -R.roomDepth / 2],
  [-R.roomWidth / 2, 0, -R.roomDepth / 2],
  0xe8e3db,
  "floor"
);
totalDrawCalls++;

// Walls (MeshBasicMaterial flat grey-white)
// Back wall with door cutout
const E = POC_TEST_SCENE.entrance;
const backZ = -R.roomDepth / 2;
// Left wall portion
addBox(-R.roomWidth / 2, -E.width / 2, 0, R.roomHeight, backZ - 0.25, backZ, 0xf0eee9, "wall");
// Right wall portion
addBox(E.width / 2, R.roomWidth / 2, 0, R.roomHeight, backZ - 0.25, backZ, 0xf0eee9, "wall");
// Top lintel above door
addBox(-E.width / 2, E.width / 2, E.height, R.roomHeight, backZ - 0.25, backZ, 0xf0eee9, "wall");

// Left Wall (Acoustic Walnut Feature in baseline is just flat brown box)
addBox(-R.roomWidth / 2 - 0.25, -R.roomWidth / 2, 0, R.roomHeight, -R.roomDepth / 2, R.roomDepth / 2, 0x8a623f, "wall");

// Right Wall
addBox(R.roomWidth / 2, R.roomWidth / 2 + 0.25, 0, R.roomHeight, -R.roomDepth / 2, R.roomDepth / 2, 0xf0eee9, "wall");
totalDrawCalls++;

// Baseline Door (openings.ts splitBox style: 3 flat outer boxes + 2 flat leaf boxes, no casing bevels, no handles)
const frameColor = 0x222222;
const leafColor = 0x2b2b2b;
const leafThick = 0.04;
// Jamb left, right, top
addBox(-E.width / 2, -E.width / 2 + 0.045, 0, E.height, backZ - 0.25, backZ + 0.012, frameColor, "door");
addBox(E.width / 2 - 0.045, E.width / 2, 0, E.height, backZ - 0.25, backZ + 0.012, frameColor, "door");
addBox(-E.width / 2, E.width / 2, E.height - 0.045, E.height, backZ - 0.25, backZ + 0.012, frameColor, "door");

// Baseline leaves (completely flat, no reveals, no glass cutouts, no handles)
const leafW = (E.width - 0.09) / 2;
addBox(-E.width / 2 + 0.045, 0, 0.01, E.height - 0.045, backZ - leafThick, backZ, leafColor, "door");
addBox(0, E.width / 2 - 0.045, 0.01, E.height - 0.045, backZ - leafThick, backZ, leafColor, "door");
totalDrawCalls++;

// Baseline Glass Partition (MeshBasicMaterial with Additive blending, flat cyan)
const glassZ = 0.5;
addQuad([-1.5, 0, glassZ], [1.5, 0, glassZ], [1.5, 2.7, glassZ], [-1.5, 2.7, glassZ], 0x1c3a52, "glass");
totalDrawCalls++;

// Raw 90 degree junction: no baseboard, no cove.
const elapsedMs = performance.now() - startTime;

console.log(`Baseline Triangles: ${totalTriangles}`);
console.log(`Baseline Draw Calls: ${totalDrawCalls}`);
console.log(`Baseline Geometry Bytes: ${totalGeometryBytes} bytes`);
console.log(`Baseline Setup Time: ${elapsedMs.toFixed(2)} ms`);

// Export baseline scene data for visualization rasterizer
const payload = {
  mode: "Mode 1: Baseline (NeonPlan 3D Current Production)",
  triangles: totalTriangles,
  drawCalls: totalDrawCalls,
  geometryBytes: totalGeometryBytes,
  renderTimeMs: elapsedMs,
  camera: POC_TEST_SCENE.camera,
  meshData: triangles,
};

writeFileSync(resolve(OUT_DIR, "baseline_metrics.json"), JSON.stringify(payload, null, 2));
console.log("Baseline metrics exported to tools/poc/output/baseline_metrics.json");
