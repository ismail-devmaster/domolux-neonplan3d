/**
 * DOMOLUX Micro-Architectural Details (Capability E)
 * Minimalist luxury architectural detailing matching DOMOLUX standards:
 * - 12-15mm flush negative reveal baseboard (Schattenfuge)
 * - Recessed ceiling cove with hidden indirect LED lighting channel
 * - Flush brushed brass floor transition divider strips
 */

import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import { createBrushedBrassMaterial } from "./pbr-materials.ts";

export interface MicroArchitecturalDetailsOptions {
  roomWidth?: number;
  roomDepth?: number;
  roomHeight?: number;
  revealHeight?: number;
  revealDepth?: number;
  coveDrop?: number;
  coveRecess?: number;
}

export function buildMicroArchitecturalDetails(options: MicroArchitecturalDetailsOptions = {}): Group {
  const W = options.roomWidth ?? 7.0;
  const D = options.roomDepth ?? 5.5;
  const H = options.roomHeight ?? 3.0;
  const RH = options.revealHeight ?? 0.015;
  const RD = options.revealDepth ?? 0.012;
  const coveDrop = options.coveDrop ?? 0.12;
  const coveRecess = options.coveRecess ?? 0.18;

  const root = new Group();
  root.name = "micro_architectural_details";

  // Dark anodized reveal material for baseboard shadow gap
  const revealMat = new MeshStandardMaterial({
    color: new Color(0x18181a),
    roughness: 0.9,
    metalness: 0.1,
  });

  const brassMat = createBrushedBrassMaterial();

  // 1. Negative Reveal Baseboard (along perimeter walls)
  const baseboardGroup = new Group();
  baseboardGroup.name = "negative_reveal_baseboard";

  // Back wall reveal
  const backGeo = new BoxGeometry(W, RH, RD);
  const backReveal = new Mesh(backGeo, revealMat);
  backReveal.position.set(0, RH / 2, -D / 2 + RD / 2);

  // Left wall reveal
  const leftGeo = new BoxGeometry(RD, RH, D);
  const leftReveal = new Mesh(leftGeo, revealMat);
  leftReveal.position.set(-W / 2 + RD / 2, RH / 2, 0);

  // Right wall reveal
  const rightGeo = new BoxGeometry(RD, RH, D);
  const rightReveal = new Mesh(rightGeo, revealMat);
  rightReveal.position.set(W / 2 - RD / 2, RH / 2, 0);

  baseboardGroup.add(backReveal, leftReveal, rightReveal);
  root.add(baseboardGroup);

  // 2. Recessed Ceiling Cove (Floating False Ceiling with Perimeter Pocket)
  const coveGroup = new Group();
  coveGroup.name = "recessed_ceiling_cove";

  const ceilingMat = new MeshStandardMaterial({
    color: new Color(0xf6f5f2),
    roughness: 0.9,
    metalness: 0.0,
  });

  const floatingW = W - coveRecess * 2;
  const floatingD = D - coveRecess * 2;
  const floatingGeo = new BoxGeometry(floatingW, 0.02, floatingD);
  const floatingCeiling = new Mesh(floatingGeo, ceilingMat);
  floatingCeiling.position.set(0, H - coveDrop, 0);
  floatingCeiling.receiveShadow = true;
  coveGroup.add(floatingCeiling);
  root.add(coveGroup);

  // 3. Cove LED Strip Channel (Linear Emissive Ribbon inside the Pocket)
  const ledGroup = new Group();
  ledGroup.name = "cove_led_strip";

  const ledMat = new MeshBasicMaterial({
    color: new Color(0xffdfba), // Warm 3000K LED glow
  });

  const ledRibbonGeo = new BoxGeometry(floatingW, 0.008, 0.015);
  const ledBack = new Mesh(ledRibbonGeo, ledMat);
  ledBack.position.set(0, H - coveDrop + 0.015, -floatingD / 2);

  const ledFront = new Mesh(ledRibbonGeo, ledMat);
  ledFront.position.set(0, H - coveDrop + 0.015, floatingD / 2);

  ledGroup.add(ledBack, ledFront);
  root.add(ledGroup);

  // 4. Brass Floor Transition Divider Strip (between marble slab and walnut wall)
  const stripGroup = new Group();
  stripGroup.name = "brass_transition_strip";

  const stripGeo = new BoxGeometry(0.015, 0.003, D);
  const brassStrip = new Mesh(stripGeo, brassMat);
  brassStrip.position.set(-W / 2 + 0.02, 0.0015, 0);
  brassStrip.receiveShadow = true;
  stripGroup.add(brassStrip);
  root.add(stripGroup);

  return root;
}
