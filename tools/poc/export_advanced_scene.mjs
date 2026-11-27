#!/usr/bin/env node
/**
 * Advanced PoC Scene Exporter
 * Extracts full geometry, materials, and lighting for:
 * 1. Mode 3: Full Advanced Architectural Suite
 * 2. Material Lab Showcase
 * 3. Human Scale Figure Focus
 * 4. Micro-Details Baseboard Reveal & Cove Focus
 */

import { Scene, BoxGeometry, CylinderGeometry, BufferGeometry, Color } from "three";
import { POC_TEST_SCENE } from "./test_scene_definition.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const OUT_DIR = resolve("tools/poc/output");
mkdirSync(OUT_DIR, { recursive: true });

function createTrianglesFromObject(object) {
  const triangles = [];
  object.updateMatrixWorld(true);

  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry.clone();
      geo.applyMatrix4(child.matrixWorld);
      const pos = geo.getAttribute("position");
      const normal = geo.getAttribute("normal");
      const index = geo.getIndex();
      
      const mat = child.material;
      const baseColor = mat && mat.color ? [mat.color.r, mat.color.g, mat.color.b] : [0.8, 0.8, 0.8];
      const matProps = {
        roughness: mat?.roughness ?? 0.5,
        metalness: mat?.metalness ?? 0.0,
        clearcoat: mat?.clearcoat ?? 0.0,
        clearcoatRoughness: mat?.clearcoatRoughness ?? 0.1,
        transmission: mat?.transmission ?? 0.0,
        ior: mat?.ior ?? 1.5,
      };

      const getVert = (i) => [pos.getX(i), pos.getY(i), pos.getZ(i)];

      if (index) {
        for (let i = 0; i < index.count; i += 3) {
          const a = index.getX(i);
          const b = index.getX(i + 1);
          const c = index.getX(i + 2);
          triangles.push({
            p0: getVert(a),
            p1: getVert(b),
            p2: getVert(c),
            color: baseColor,
            layer: child.name || "geometry",
            material: matProps,
          });
        }
      } else if (pos) {
        for (let i = 0; i < pos.count; i += 3) {
          triangles.push({
            p0: getVert(i),
            p1: getVert(i + 1),
            p2: getVert(i + 2),
            color: baseColor,
            layer: child.name || "geometry",
            material: matProps,
          });
        }
      }
    }
  });

  return triangles;
}

// ---------------------------------------------------------------------
// 1. Full Mode 3 Advanced Scene
// ---------------------------------------------------------------------
import { buildArchitecturalEntrance } from "../../frontend/src/poc/architectural-entrance.ts";
import { buildMicroArchitecturalDetails } from "../../frontend/src/poc/micro-details.ts";
import { createHumanScaleFigure } from "../../frontend/src/poc/human-asset.ts";
import {
  createCalacattaMarbleMaterial,
  createAmericanWalnutMaterial,
  createLimePlasterMaterial,
  createArchitecturalGlassMaterial,
  createBrushedBrassMaterial,
} from "../../frontend/src/poc/pbr-materials.ts";
import { Mesh } from "three";

const scene3 = new Scene();

// Floor: Calacatta Gold Marble Slab
const floorGeo = new BoxGeometry(POC_TEST_SCENE.dimensions.roomWidth, 0.05, POC_TEST_SCENE.dimensions.roomDepth);
const floorMesh = new Mesh(floorGeo, createCalacattaMarbleMaterial());
floorMesh.position.set(0, -0.025, 0);
floorMesh.name = "marble_floor";
scene3.add(floorMesh);

// Back Wall with Double Door Cutout
const backZ = -POC_TEST_SCENE.dimensions.roomDepth / 2;
const E = POC_TEST_SCENE.entrance;
const plasterMat = createLimePlasterMaterial();
const wallH = POC_TEST_SCENE.dimensions.roomHeight;
const wallW = POC_TEST_SCENE.dimensions.roomWidth;

// Left wall part
const leftWallGeo = new BoxGeometry((wallW - E.width) / 2, wallH, 0.25);
const leftWall = new Mesh(leftWallGeo, plasterMat);
leftWall.position.set(-wallW / 2 + (wallW - E.width) / 4, wallH / 2, backZ - 0.125);
// Right wall part
const rightWallGeo = new BoxGeometry((wallW - E.width) / 2, wallH, 0.25);
const rightWall = new Mesh(rightWallGeo, plasterMat);
rightWall.position.set(wallW / 2 - (wallW - E.width) / 4, wallH / 2, backZ - 0.125);
// Lintel part
const lintelGeo = new BoxGeometry(E.width, wallH - E.height, 0.25);
const lintel = new Mesh(lintelGeo, plasterMat);
lintel.position.set(0, E.height + (wallH - E.height) / 2, backZ - 0.125);
scene3.add(leftWall, rightWall, lintel);

// Left Acoustic Walnut Feature Wall
const walnutMat = createAmericanWalnutMaterial();
const walnutWallGeo = new BoxGeometry(0.08, wallH, POC_TEST_SCENE.dimensions.roomDepth);
const walnutWall = new Mesh(walnutWallGeo, walnutMat);
walnutWall.position.set(-wallW / 2 + 0.04, wallH / 2, 0);
walnutWall.name = "walnut_feature_wall";
scene3.add(walnutWall);

// Acoustic Glass Partition (Center-Right Room Divider)
const glassMat = createArchitecturalGlassMaterial();
const partitionGeo = new BoxGeometry(2.4, 2.7, 0.018);
const partition = new Mesh(partitionGeo, glassMat);
partition.position.set(1.5, 1.35, 0.2);
partition.name = "glass_partition";
scene3.add(partition);

// Add Entrance, Micro-details, and Human Figure
const entrance = buildArchitecturalEntrance();
entrance.position.set(0, 0, backZ);
scene3.add(entrance);

const microDetails = buildMicroArchitecturalDetails({
  roomWidth: wallW,
  roomDepth: POC_TEST_SCENE.dimensions.roomDepth,
  roomHeight: wallH,
});
scene3.add(microDetails);

const figure = createHumanScaleFigure({ height: 1.78 });
figure.position.set(POC_TEST_SCENE.humanFigure.position.x, 0, POC_TEST_SCENE.humanFigure.position.z);
figure.rotation.y = POC_TEST_SCENE.humanFigure.rotationY;
scene3.add(figure);

const mode3Triangles = createTrianglesFromObject(scene3);

const mode3Payload = {
  mode: "Mode 3: Advanced Visuals (DOMOLUX Signature Architectural PoC)",
  camera: POC_TEST_SCENE.camera,
  meshData: mode3Triangles,
};

writeFileSync(resolve(OUT_DIR, "improved_scene_data.json"), JSON.stringify(mode3Payload, null, 2));
console.log(`Exported Mode 3: ${mode3Triangles.length} triangles to improved_scene_data.json`);

// ---------------------------------------------------------------------
// 2. Material Lab Showcase Scene (5 Spheres/Cylinders demonstrating PBR)
// ---------------------------------------------------------------------
const matScene = new Scene();
const matSpecs = [
  { name: "Calacatta Italian Marble", mat: createCalacattaMarbleMaterial(), x: -2.0 },
  { name: "American Dark Walnut", mat: createAmericanWalnutMaterial(), x: -1.0 },
  { name: "Architectural Glass", mat: createArchitecturalGlassMaterial(), x: 0.0 },
  { name: "Brushed Brass Hardware", mat: createBrushedBrassMaterial(), x: 1.0 },
  { name: "Lime Plaster Wall", mat: createLimePlasterMaterial(), x: 2.0 },
];

const pedestalGeo = new CylinderGeometry(0.35, 0.40, 0.75, 24);
const sphereGeo = new CylinderGeometry(0.28, 0.28, 0.55, 24); // Solid cylinder proxy for high-detail reflection inspection

matSpecs.forEach((spec) => {
  const pedestal = new Mesh(pedestalGeo, createLimePlasterMaterial({ color: 0x22262d, roughness: 0.85 }));
  pedestal.position.set(spec.x, 0.375, 0);
  const sample = new Mesh(sphereGeo, spec.mat);
  sample.position.set(spec.x, 0.75 + 0.28, 0);
  sample.name = spec.name;
  matScene.add(pedestal, sample);
});

const matTriangles = createTrianglesFromObject(matScene);
const matPayload = {
  mode: "DOMOLUX PBR Material Laboratory",
  camera: {
    fov: 42,
    position: { x: 0.0, y: 1.8, z: 4.2 },
    target: { x: 0.0, y: 0.9, z: 0.0 },
  },
  meshData: matTriangles,
};
writeFileSync(resolve(OUT_DIR, "material_lab_data.json"), JSON.stringify(matPayload, null, 2));
console.log(`Exported Material Lab: ${matTriangles.length} triangles`);

// ---------------------------------------------------------------------
// 3. Human Figure Close-up Scene
// ---------------------------------------------------------------------
const figScene = new Scene();
const figFigure = createHumanScaleFigure({ height: 1.78 });
figFigure.position.set(0, 0, 0);
figFigure.rotation.y = -0.35;
figScene.add(figFigure);
// Marble floor pad under figure
const figFloor = new Mesh(new BoxGeometry(2.0, 0.04, 2.0), createCalacattaMarbleMaterial());
figFloor.position.set(0, -0.02, 0);
figScene.add(figFloor);

const figTriangles = createTrianglesFromObject(figScene);
const figPayload = {
  mode: "DOMOLUX Human Scale Asset",
  camera: {
    fov: 38,
    position: { x: 1.2, y: 1.35, z: 2.6 },
    target: { x: 0.0, y: 1.05, z: 0.0 },
  },
  meshData: figTriangles,
};
writeFileSync(resolve(OUT_DIR, "human_figure_data.json"), JSON.stringify(figPayload, null, 2));
console.log(`Exported Human Figure: ${figTriangles.length} triangles`);

// ---------------------------------------------------------------------
// 4. Micro-Details Focus (Baseboard Reveal & Cove Close-up)
// ---------------------------------------------------------------------
const microScene = new Scene();
const microFloor = new Mesh(new BoxGeometry(3.0, 0.04, 3.0), createCalacattaMarbleMaterial());
microFloor.position.set(0, -0.02, 0);
microScene.add(microFloor);

const microWall = new Mesh(new BoxGeometry(3.0, 2.8, 0.25), createLimePlasterMaterial());
microWall.position.set(0, 1.4, -1.5);
microScene.add(microWall);

const microWalnut = new Mesh(new BoxGeometry(0.12, 2.8, 3.0), createAmericanWalnutMaterial());
microWalnut.position.set(-1.5, 1.4, 0);
microScene.add(microWalnut);

const closeUpDetails = buildMicroArchitecturalDetails({
  roomWidth: 3.0,
  roomDepth: 3.0,
  roomHeight: 2.8,
  revealHeight: 0.015,
  revealDepth: 0.012,
  coveDrop: 0.12,
});
microScene.add(closeUpDetails);

const microTriangles = createTrianglesFromObject(microScene);
const microPayload = {
  mode: "DOMOLUX Micro-Architectural Details",
  camera: {
    fov: 40,
    position: { x: 0.8, y: 0.45, z: 0.8 },
    target: { x: -0.6, y: 0.15, z: -0.6 },
  },
  meshData: microTriangles,
};
writeFileSync(resolve(OUT_DIR, "micro_details_data.json"), JSON.stringify(microPayload, null, 2));
console.log(`Exported Micro Details: ${microTriangles.length} triangles`);
