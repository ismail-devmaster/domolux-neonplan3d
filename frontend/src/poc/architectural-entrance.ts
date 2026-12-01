/**
 * DOMOLUX High-Detail Architectural Entrance (Capability A)
 * Luxury double-door entrance matching architectural visualization standards:
 * - Articulated beveled frame casing with 15mm negative reveal
 * - Solid core leaves with perimeter stiles, rails, and laminated glass vision panels
 * - 1200mm vertical cylindrical pull handles with offset standoff mounts
 * - Concealed pivot hinge hardware
 * - Flush brushed brass architectural threshold transition
 */

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
} from "three";
import {
  createAmericanWalnutMaterial,
  createArchitecturalGlassMaterial,
  createBrushedBrassMaterial,
} from "./pbr-materials.ts";

export interface ArchitecturalEntranceOptions {
  width?: number;
  height?: number;
  jambDepth?: number;
  casingWidth?: number;
  casingReveal?: number;
  leaves?: number;
  leafThickness?: number;
  pullHandleHeight?: number;
  pullHandleDiameter?: number;
}

export function buildArchitecturalEntrance(options: ArchitecturalEntranceOptions = {}): Group {
  const W = options.width ?? 2.2;
  const H = options.height ?? 2.7;
  const D = options.jambDepth ?? 0.25;
  const CW = options.casingWidth ?? 0.09;
  const CR = options.casingReveal ?? 0.015;
  const thick = options.leafThickness ?? 0.055;
  const handleH = options.pullHandleHeight ?? 1.2;
  const handleR = (options.pullHandleDiameter ?? 0.032) / 2;

  const entrance = new Group();
  entrance.name = "architectural_entrance";

  const walnutMat = createAmericanWalnutMaterial();
  const glassMat = createArchitecturalGlassMaterial();
  const brassMat = createBrushedBrassMaterial();

  // 1. Articulated Casing & Frame (with 15mm reveal)
  const casingGroup = new Group();
  casingGroup.name = "casing";

  // Left & Right Jamb Casings
  const jambGeo = new BoxGeometry(CW, H + CW, D + CR * 2);
  const leftJamb = new Mesh(jambGeo, walnutMat);
  leftJamb.position.set(-W / 2 - CW / 2 + CR, (H + CW) / 2, 0);
  leftJamb.castShadow = true;
  leftJamb.receiveShadow = true;

  const rightJamb = new Mesh(jambGeo, walnutMat);
  rightJamb.position.set(W / 2 + CW / 2 - CR, (H + CW) / 2, 0);
  rightJamb.castShadow = true;
  rightJamb.receiveShadow = true;

  // Head Casing (lintel)
  const headGeo = new BoxGeometry(W + CW * 2 - CR * 2, CW, D + CR * 2);
  const headCasing = new Mesh(headGeo, walnutMat);
  headCasing.position.set(0, H + CW / 2, 0);
  headCasing.castShadow = true;
  headCasing.receiveShadow = true;

  casingGroup.add(leftJamb, rightJamb, headCasing);
  entrance.add(casingGroup);

  // 2. Door Leaves (Double Leaf with Stiles, Rails, and Vision Glass Panels)
  const leavesGroup = new Group();
  leavesGroup.name = "leaves";

  const leafW = (W - CR * 2) / 2 - 0.003;
  const stileW = 0.14; // 140mm luxury stiles
  const railH = 0.16;  // 160mm luxury rails

  for (let i = 0; i < 2; i++) {
    const leaf = new Group();
    leaf.name = `leaf_${i === 0 ? "left" : "right"}`;
    const sign = i === 0 ? -1 : 1;
    const leafCenterX = sign * (leafW / 2 + 0.002);

    // Outer stile
    const stileOuterGeo = new BoxGeometry(stileW, H, thick);
    const stileOuter = new Mesh(stileOuterGeo, walnutMat);
    stileOuter.position.set(sign * (leafW / 2 - stileW / 2), H / 2, 0);
    stileOuter.castShadow = true;

    // Meeting stile (inner)
    const stileInnerGeo = new BoxGeometry(stileW, H, thick);
    const stileInner = new Mesh(stileInnerGeo, walnutMat);
    stileInner.position.set(-sign * (leafW / 2 - stileW / 2), H / 2, 0);
    stileInner.castShadow = true;

    // Bottom rail
    const glassW = leafW - stileW * 2;
    const railBottomGeo = new BoxGeometry(glassW, railH * 1.5, thick);
    const railBottom = new Mesh(railBottomGeo, walnutMat);
    railBottom.position.set(0, (railH * 1.5) / 2, 0);
    railBottom.castShadow = true;

    // Top rail
    const railTopGeo = new BoxGeometry(glassW, railH, thick);
    const railTop = new Mesh(railTopGeo, walnutMat);
    railTop.position.set(0, H - railH / 2, 0);
    railTop.castShadow = true;

    // Acoustic Glass Vision Panel
    const glassH = H - railH * 2.5;
    const glassGeo = new BoxGeometry(glassW, glassH, 0.018);
    const glassPane = new Mesh(glassGeo, glassMat);
    glassPane.position.set(0, railH * 1.5 + glassH / 2, 0);
    glassPane.castShadow = true;

    leaf.add(stileOuter, stileInner, railBottom, railTop, glassPane);
    leaf.position.set(leafCenterX, 0, 0);
    leavesGroup.add(leaf);
  }
  entrance.add(leavesGroup);

  // 3. Architectural Pull Handles (1200mm Brushed Brass / Bronze)
  const handlesGroup = new Group();
  handlesGroup.name = "pull_handles";

  const barGeo = new CylinderGeometry(handleR, handleR, handleH, 24);
  const standoffGeo = new CylinderGeometry(handleR * 0.7, handleR * 0.7, 0.065, 16);
  standoffGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? -1 : 1;
    // Meeting stile edge pull position
    const handleX = sign * (0.002 + stileW * 0.65);
    const handleY = 1.05; // Center height ~1050mm above finished floor

    // Front bar (+Z)
    const frontBar = new Mesh(barGeo, brassMat);
    frontBar.position.set(handleX, handleY, thick / 2 + 0.065);
    frontBar.castShadow = true;

    // Front standoffs
    const standoffTop = new Mesh(standoffGeo, brassMat);
    standoffTop.position.set(handleX, handleY + handleH * 0.4, thick / 2 + 0.032);
    const standoffBtm = new Mesh(standoffGeo, brassMat);
    standoffBtm.position.set(handleX, handleY - handleH * 0.4, thick / 2 + 0.032);

    // Rear bar (-Z)
    const rearBar = new Mesh(barGeo, brassMat);
    rearBar.position.set(handleX, handleY, -thick / 2 - 0.065);
    rearBar.castShadow = true;

    const standoffRearTop = new Mesh(standoffGeo, brassMat);
    standoffRearTop.position.set(handleX, handleY + handleH * 0.4, -thick / 2 - 0.032);
    const standoffRearBtm = new Mesh(standoffGeo, brassMat);
    standoffRearBtm.position.set(handleX, handleY - handleH * 0.4, -thick / 2 - 0.032);

    handlesGroup.add(frontBar, standoffTop, standoffBtm, rearBar, standoffRearTop, standoffRearBtm);
  }
  entrance.add(handlesGroup);

  // 4. Flush Brushed Brass Threshold Transition
  const thresholdGeo = new BoxGeometry(W, 0.004, D + 0.04);
  const thresholdMesh = new Mesh(thresholdGeo, brassMat);
  thresholdMesh.name = "threshold";
  thresholdMesh.position.set(0, 0.002, 0);
  thresholdMesh.receiveShadow = true;
  entrance.add(thresholdMesh);

  // 5. Concealed Pivot Hinges
  const pivotGroup = new Group();
  pivotGroup.name = "pivot_hardware";
  const pivotGeo = new BoxGeometry(0.04, 0.015, thick * 0.8);
  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? -1 : 1;
    const px = sign * (W / 2 - 0.06);
    // Bottom pivot
    const pBtm = new Mesh(pivotGeo, brassMat);
    pBtm.position.set(px, 0.008, 0);
    // Top pivot
    const pTop = new Mesh(pivotGeo, brassMat);
    pTop.position.set(px, H - 0.008, 0);
    pivotGroup.add(pBtm, pTop);
  }
  entrance.add(pivotGroup);

  return entrance;
}
