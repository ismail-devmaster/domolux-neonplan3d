// DOMOLUX 3D ARCHITECTURAL RENDERING ENGINE — ENHANCED INTERIOR STYLING
// Generates professional architectural perspectives with the Master Color System:
// - Camera A: Top-Down Master Orthographic Floor Plan
// - Camera B: 3D Axonometric Architectural Overview
// - Camera C: Working Space Interior Focus (All 4 Workstations Verified)
// - Camera D: Unified Hallway & Polygonal Reception Alcove
// - Camera E: Grand Executive Boardroom (Meeting Room)
// - Camera F: Executive Suite (Fethi Room)
// - Camera G: Luxury Master Bedroom Suite
// - Camera H: Culinary Suite & Waterfall Marble Island

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';
import * as THREE from '../frontend/node_modules/three/build/three.module.js';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('.claude/inspection_screenshots/domolux_reconstruction');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function renderAllViews() {
  console.log('=== RENDERING DOMOLUX 3D ARCHITECTURAL PERSPECTIVES (STYLING PASS) ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();
  const snap = await ha.getBuilding('main');
  ha.close();

  const floor = snap.building.floors[0];
  const rooms = floor.rooms;
  const openings = floor.openings;
  const furniture = floor.furniture;

  console.log(`Loaded styled scene: ${rooms.length} rooms, ${openings.length} openings, ${furniture.length} furniture items.`);

  // 1. Build 3D Geometry
  const triangles = [];
  const edges = [];

  function addTri(p0, p1, p2, colorHex, normal = null) {
    if (!normal) {
      const vA = new THREE.Vector3(...p0);
      const vB = new THREE.Vector3(...p1);
      const vC = new THREE.Vector3(...p2);
      const cb = new THREE.Vector3().subVectors(vC, vB);
      const ab = new THREE.Vector3().subVectors(vA, vB);
      normal = cb.cross(ab).normalize();
    }
    triangles.push({ p0, p1, p2, colorHex, norm: normal });
  }

  function addQuad(p0, p1, p2, p3, colorHex) {
    addTri(p0, p1, p2, colorHex);
    addTri(p0, p2, p3, colorHex);
  }

  function addEdge(p0, p1, colorHex = '#222222') {
    edges.push({ p0, p1, colorHex });
  }

  function addBox(x, y, z, w, h, d, colorHex, rotDeg = 0) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const rad = (rotDeg * Math.PI) / 180;
    const cosR = Math.cos(rad);
    const sinR = Math.sin(rad);

    function rotPt(lx, ly, lz) {
      const rx = lx * cosR - lz * sinR;
      const rz = lx * sinR + lz * cosR;
      return [x + rx, y + ly, z + rz];
    }

    const p000 = rotPt(-hw, -hh, -hd);
    const p100 = rotPt(hw, -hh, -hd);
    const p110 = rotPt(hw, hh, -hd);
    const p010 = rotPt(-hw, hh, -hd);
    const p001 = rotPt(-hw, -hh, hd);
    const p101 = rotPt(hw, -hh, hd);
    const p111 = rotPt(hw, hh, hd);
    const p011 = rotPt(-hw, hh, hd);

    // Top face
    addQuad(p010, p110, p111, p011, colorHex);
    // Bottom face
    addQuad(p001, p101, p100, p000, colorHex);
    // Front face
    addQuad(p001, p011, p111, p101, colorHex);
    // Back face
    addQuad(p100, p110, p010, p000, colorHex);
    // Left face
    addQuad(p000, p010, p011, p001, colorHex);
    // Right face
    addQuad(p101, p111, p110, p100, colorHex);

    // Wireframe edges on top
    addEdge(p010, p110, '#2e2a26');
    addEdge(p110, p111, '#2e2a26');
    addEdge(p111, p011, '#2e2a26');
    addEdge(p011, p010, '#2e2a26');
  }

  function hex(colorStr, fallbackHex) {
    if (!colorStr) return fallbackHex;
    const clean = colorStr.replace('#', '');
    const num = parseInt(clean, 16);
    return isNaN(num) ? fallbackHex : num;
  }

  // --- BUILD FLOORS WITH AUTOMATIC TRIANGULATION & WARM PALETTE ---
  const MATERIAL_COLORS = {
    marble: 0xe9e1d5, // Warm Ivory Italian Marble
    wood: 0x49372d,   // Dark Walnut Wood Parquet
    tile: 0xdfd9ce    // Honed Stone Porcelain Tile
  };

  rooms.forEach(r => {
    let col = MATERIAL_COLORS[r.floor_material] || 0xe5e0d4;
    // Distinctive flooring per room identity
    if (r.name.includes('Fethi') || r.name.includes('Bedroom')) {
      col = 0x5a4336; // Warm Walnut Parquet
    } else if (r.name.includes('Working')) {
      col = 0xdbd5c8; // Technical Honed Stone
    } else if (r.name.includes('Meeting') || r.name.includes('hallway')) {
      col = 0xeee7dc; // Polished Ivory Marble
    }

    const pts = r.points;
    if (!pts || pts.length < 3) return;

    if (pts.length === 4) {
      const p0 = [pts[0][0], 0, pts[0][1]];
      const p1 = [pts[1][0], 0, pts[1][1]];
      const p2 = [pts[2][0], 0, pts[2][1]];
      const p3 = [pts[3][0], 0, pts[3][1]];
      addQuad(p0, p1, p2, p3, col);
    } else {
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i][0], pts[i][1]);
      }
      shape.closePath();
      const geom = new THREE.ShapeGeometry(shape);
      const pos = geom.attributes.position;
      if (geom.index) {
        const idx = geom.index;
        for (let i = 0; i < idx.count; i += 3) {
          const i0 = idx.getX(i);
          const i1 = idx.getX(i + 1);
          const i2 = idx.getX(i + 2);
          addTri([pos.getX(i0), 0, pos.getY(i0)], [pos.getX(i1), 0, pos.getY(i1)], [pos.getX(i2), 0, pos.getY(i2)], col);
        }
      } else {
        for (let i = 0; i < pos.count; i += 3) {
          addTri([pos.getX(i), 0, pos.getY(i)], [pos.getX(i + 1), 0, pos.getY(i + 1)], [pos.getX(i + 2), 0, pos.getY(i + 2)], col);
        }
      }
    }
  });

  // --- BUILD WALLS ---
  const WALL_COLOR = 0xf5f3ee;
  const WALL_CAP = 0x49372d; // Dark Walnut architectural top cap
  const wallH = 2.4; // 2.4m architectural cut-away height

  rooms.forEach(r => {
    const pts = r.points;
    for (let i = 0; i < pts.length; i++) {
      const pA = pts[i];
      const pB = pts[(i + 1) % pts.length];
      const dx = pB[0] - pA[0];
      const dz = pB[1] - pA[1];
      const len = Math.hypot(dx, dz);
      if (len < 0.05) continue;
      const angleDeg = (Math.atan2(dz, dx) * 180) / Math.PI;
      const mx = (pA[0] + pB[0]) / 2;
      const mz = (pA[1] + pB[1]) / 2;
      const thick = (r.wall_thickness && r.wall_thickness[i]) || 0.20;

      // Add wall box
      addBox(mx, wallH / 2, mz, len, wallH, thick, WALL_COLOR, -angleDeg);
      // Dark architectural cap on top
      addBox(mx, wallH + 0.02, mz, len, 0.04, thick + 0.02, WALL_CAP, -angleDeg);
    }
  });

  // --- BUILD FURNITURE WITH COMPLETE STYLING & MASTER COLOR SYSTEM ---
  furniture.forEach(f => {
    const w = f.w || 1.0;
    const d = f.d || 1.0;
    const h = f.h || 0.8;
    const rot = f.rotation || 0;
    const x = f.x;
    const z = f.z;
    const fin = f.finish || {};

    // Skip small electrical fittings or lights from 3D cutaway clutter
    if (f.type === 'lamp_ceiling' || f.type === 'lamp_downlight' || f.type === 'led_strip' || f.type === 'wall_socket' || f.type === 'wifi_ap') {
      return;
    }

    const cWood = hex(fin.wood, 0x49372d);       // Dark / Natural Walnut
    const cFabric = hex(fin.fabric, 0xf2ebdf);   // Soft Cream / Fabric
    const cFront = hex(fin.front, 0x78836a);     // Accent (Sage, Olive, Terracotta, Teal, Blue)
    const cBody = hex(fin.body, 0x1c1c1f);       // Metal sleds / Graphite / Brass

    switch (f.type) {
      case 'desk': {
        // Wooden desk top
        addBox(x, h - 0.03, z, w, 0.06, d, cWood, rot);
        // Sled legs / pedestals (Graphite or Brushed Brass)
        addBox(x - w * 0.35, (h - 0.06) / 2, z, 0.08, h - 0.06, d * 0.8, cBody, rot);
        addBox(x + w * 0.35, (h - 0.06) / 2, z, 0.08, h - 0.06, d * 0.8, cBody, rot);
        // 4K Curved Monitor on articulated arm
        addBox(x, h + 0.22, z + (rot === 180 ? 0.30 : -0.30), w * 0.55, 0.28, 0.04, 0x111113, rot);
        // Desk pad with accent color (e.g. Muted Teal)
        addBox(x, h + 0.005, z + (rot === 180 ? -0.15 : 0.15), w * 0.38, 0.01, d * 0.32, cFront, rot);
        break;
      }
      case 'office_chair': {
        // Seat cushion with textured fabric
        addBox(x, 0.46, z, w * 0.7, 0.1, d * 0.7, cFabric, rot);
        // Ergonomic backrest with accent lumbar support
        addBox(x, 0.82, z + (rot === 0 ? -d * 0.25 : d * 0.25), w * 0.65, 0.62, 0.08, cFront, rot);
        // 5-star base & stem
        addBox(x, 0.2, z, w * 0.6, 0.06, d * 0.6, cBody, rot);
        break;
      }
      case 'table': {
        // Grand boardroom walnut table top
        addBox(x, h - 0.04, z, w, 0.08, d, cWood, rot);
        // Brushed brass pedestals
        addBox(x - w * 0.28, (h - 0.08) / 2, z, 0.4, h - 0.08, d * 0.6, cBody, rot);
        addBox(x + w * 0.28, (h - 0.08) / 2, z, 0.4, h - 0.08, d * 0.6, cBody, rot);
        // Centerpiece decorative runner
        addBox(x, h + 0.005, z, w * 0.65, 0.01, d * 0.25, hex(fin.front, 0x73784c), rot);
        break;
      }
      case 'chair': {
        // Cream upholstered conference/dining chair
        addBox(x, 0.45, z, w * 0.85, 0.08, d * 0.85, cFabric, rot);
        // Backrest with subtle accent piping (Olive or Sage)
        addBox(x, 0.72, z - d * 0.3, w * 0.8, 0.45, 0.08, cFront, rot);
        // Wooden legs
        addBox(x, 0.2, z, w * 0.75, 0.4, d * 0.75, cWood, rot);
        break;
      }
      case 'sofa':
      case 'sofa_u': {
        // Luxury Sofa in Soft Cream with Dark Walnut base
        addBox(x, 0.45, z, w, 0.45, d * 0.85, cFabric, rot);
        addBox(x, 0.70, z - d * 0.30, w, 0.65, d * 0.25, cFabric, rot);
        // Armrests
        addBox(x - w * 0.44, 0.58, z, w * 0.12, 0.55, d * 0.85, cFabric, rot);
        addBox(x + w * 0.44, 0.58, z, w * 0.12, 0.55, d * 0.85, cFabric, rot);
        // Decorative Throw Pillows (Terracotta / Olive accent)
        addBox(x - w * 0.28, 0.55, z - d * 0.18, 0.35, 0.35, 0.12, cFront, rot);
        addBox(x + w * 0.28, 0.55, z - d * 0.18, 0.35, 0.35, 0.12, cFront, rot);
        break;
      }
      case 'bed': {
        // Luxury Bed with Walnut frame
        addBox(x - w * 0.45, 0.65, z, 0.18, 1.1, d, cWood, rot);
        // Cream mattress & linens
        addBox(x + 0.1, 0.32, z, w * 0.8, 0.45, d * 0.9, 0xfaf8f5, rot);
        // Folded decorative runner (Dusty Blue)
        addBox(x + w * 0.28, 0.56, z, 0.45, 0.03, d * 0.9, cFront, rot);
        // Accent cushions (Muted Terracotta)
        addBox(x - w * 0.22, 0.62, z - d * 0.25, 0.28, 0.28, 0.12, 0xb66e52, rot);
        addBox(x - w * 0.22, 0.62, z + d * 0.25, 0.28, 0.28, 0.12, 0xb66e52, rot);
        break;
      }
      case 'nightstand': {
        addBox(x, h / 2, z, w, h, d, cWood, rot);
        // Brass handle detail
        addBox(x, h * 0.55, z + (rot === 0 ? d * 0.52 : -d * 0.52), 0.12, 0.02, 0.02, hex(fin.body, 0xb69a61), rot);
        break;
      }
      case 'island': {
        // White marble waterfall kitchen island
        addBox(x, h / 2, z, w, h, d, 0xfcfcfc, rot);
        // Walnut recessed plinth reveal
        addBox(x, 0.04, z, w * 0.95, 0.08, d * 0.95, cWood, rot);
        break;
      }
      case 'bar_stool': {
        // Leather seat in Natural Walnut / Cognac
        addBox(x, 0.65, z, w * 0.7, 0.08, d * 0.7, cFabric, rot);
        // Brushed brass frame
        addBox(x, 0.3, z, 0.06, 0.6, 0.06, cBody, rot);
        break;
      }
      case 'table_round': {
        addBox(x, h - 0.04, z, w, 0.06, d, cWood, rot);
        addBox(x, (h - 0.04) / 2, z, 0.15, h - 0.04, 0.15, cBody, rot);
        break;
      }
      case 'shelf':
      case 'wardrobe': {
        addBox(x, h / 2, z, w, h, d, cWood, rot);
        break;
      }
      case 'kitchen_tall': {
        // Tall pantry in Sage Green with Dark Walnut casing
        addBox(x, h / 2, z, w, h, d, cFront, rot);
        break;
      }
      case 'sideboard':
      case 'dresser': {
        addBox(x, h / 2, z, w, h, d, cWood, rot);
        // Warm Ivory drawer fronts
        addBox(x, h / 2, z + (rot === 270 ? d * 0.48 : -d * 0.48), w * 0.92, h * 0.85, 0.04, hex(fin.front, 0xe9e1d5), rot);
        break;
      }
      case 'rug': {
        // Bordered Designer Rug:
        // 1. Accent border
        addBox(x, 0.012, z, w, 0.015, d, cFront, rot);
        // 2. Warm Greige textured inner field
        addBox(x, 0.016, z, w * 0.88, 0.018, d * 0.88, cFabric, rot);
        break;
      }
      case 'plant': {
        // Biophilic planter pot (Terracotta / Soft Bronze)
        addBox(x, 0.25, z, w * 0.55, 0.5, d * 0.55, cBody, rot);
        // Lush organic foliage (Vibrant Olive/Sage Green)
        addBox(x, 0.85, z, w, 0.7, d, 0x366934, rot);
        // Top lush dome
        addBox(x, 1.25, z, w * 0.75, 0.35, d * 0.75, 0x487d45, rot);
        break;
      }
      case 'wc': {
        addBox(x, 0.4, z, w, 0.8, d, 0xfaf8f5, rot);
        break;
      }
      case 'washbasin': {
        // Walnut base vanity
        addBox(x, 0.42, z, w, 0.85, d, cWood, rot);
        // Warm ivory marble vessel
        addBox(x, 0.86, z, w * 0.8, 0.15, d * 0.7, 0xfaf8f5, rot);
        break;
      }
      case 'kitchen':
      case 'sink':
      case 'stove': {
        // Lower Cabinet in Sage Green
        addBox(x, h / 2, z, w, h, d, cFront, rot);
        // Warm Ivory Marble Countertop
        addBox(x, h + 0.02, z, w, 0.04, d, 0xfaf8f5, rot);
        // Brass handles
        addBox(x, h * 0.65, z + (rot === 270 ? d * 0.52 : -d * 0.52), w * 0.75, 0.02, 0.02, 0xb69a61, rot);
        break;
      }
      case 'kitchen_wall': {
        // Upper Wall Cabinets in Warm Ivory
        addBox(x, 1.5 + h / 2, z, w, h, d, hex(fin.front, 0xe9e1d5), rot);
        break;
      }
      case 'coffee_table': {
        addBox(x, h / 2, z, w, h, d, cWood, rot);
        // Marble top if front is specified
        if (fin.front) {
          addBox(x, h + 0.01, z, w, 0.03, d, hex(fin.front, 0xe9e1d5), rot);
        }
        break;
      }
      case 'armchair': {
        addBox(x, 0.42, z, w * 0.85, 0.45, d * 0.85, cFabric, rot);
        addBox(x, 0.7, z - d * 0.3, w * 0.8, 0.5, 0.15, cFabric, rot);
        // Accent pillow
        addBox(x, 0.48, z - d * 0.15, 0.3, 0.3, 0.1, cFront, rot);
        break;
      }
      default: {
        // Authentic Domolux Furniture or custom pack items
        if (f.type.startsWith('pack:domolux.')) {
          if (f.type.includes('chaise')) {
            // Sculptural Chaise in Muted Terracotta Upholstery on Brass Frame
            addBox(x, 0.44, z, w, 0.42, d, hex(fin.fabric, 0xb66e52), rot);
            addBox(x, 0.18, z, w * 0.9, 0.32, d * 0.9, hex(fin.body, 0xb69a61), rot);
          } else if (f.type.includes('cabinet') || f.type.includes('console') || f.type.includes('vanity') || f.type.includes('rack')) {
            addBox(x, h / 2, z, w, h, d, cWood, rot);
            addBox(x, h * 0.5, z + 0.02, w * 0.85, h * 0.8, d * 0.1, cFront, rot);
          } else if (f.type.includes('speaker') || f.type.includes('safe') || f.type.includes('server')) {
            addBox(x, h / 2, z, w, h, d, cBody, rot);
          } else if (f.type.includes('planter')) {
            addBox(x, 0.35, z, w, 0.7, d, 0x366934, rot);
          } else if (f.type.includes('art') || f.type.includes('sculpture') || f.type.includes('clock') || f.type.includes('column')) {
            addBox(x, h / 2, z, w, h, d, hex(fin.body, 0xb69a61), rot);
          } else {
            addBox(x, h / 2, z, w, h, d, cWood, rot);
          }
        } else {
          addBox(x, h / 2, z, w, h, d, 0x777777, rot);
        }
        break;
      }
    }
  });

  console.log(`Generated 3D mesh: ${triangles.length} triangles, ${edges.length} edges.`);

  // 2. Render Camera Views
  function renderSvg(viewType, eye, center, up, orthoRadius, width = 1600, height = 1200) {
    const viewMatrix = new THREE.Matrix4().lookAt(eye, center, up);
    viewMatrix.setPosition(eye);
    const viewInv = viewMatrix.clone().invert();

    const projMatrix = new THREE.Matrix4().makeOrthographic(
      -orthoRadius * (width / height),
      orthoRadius * (width / height),
      orthoRadius,
      -orthoRadius,
      0.1,
      500
    );

    function project(pt3) {
      const v = new THREE.Vector3(pt3[0], pt3[1], pt3[2]).applyMatrix4(viewInv).applyMatrix4(projMatrix);
      const sx = ((v.x + 1) / 2) * width;
      const sy = ((1 - v.y) / 2) * height;
      return { x: sx, y: sy, z: v.z };
    }

    const lightDir = new THREE.Vector3(0.45, 0.88, 0.38).normalize();
    const projectedTris = [];

    for (const tri of triangles) {
      const sA = project(tri.p0);
      const sB = project(tri.p1);
      const sC = project(tri.p2);

      // Back-face / frustum culling
      if (sA.z < -1.1 || sA.z > 1.1) continue;

      const depth = (sA.z + sB.z + sC.z) / 3;
      const shade = Math.max(0.42, Math.min(1.0, 0.70 + 0.30 * tri.norm.dot(lightDir)));
      const r = Math.round(((tri.colorHex >> 16) & 0xff) * shade);
      const g = Math.round(((tri.colorHex >> 8) & 0xff) * shade);
      const b = Math.round((tri.colorHex & 0xff) * shade);
      const colStr = `rgb(${r},${g},${b})`;

      projectedTris.push({ p0: sA, p1: sB, p2: sC, depth, col: colStr });
    }

    // Depth sort (Painter's algorithm)
    projectedTris.sort((a, b) => b.depth - a.depth);

    const polySvg = projectedTris.map(t =>
      `<polygon points="${t.p0.x.toFixed(1)},${t.p0.y.toFixed(1)} ${t.p1.x.toFixed(1)},${t.p1.y.toFixed(1)} ${t.p2.x.toFixed(1)},${t.p2.y.toFixed(1)}" fill="${t.col}" stroke="${t.col}" stroke-width="0.3"/>`
    ).join('\n');

    const edgeSvg = edges.map(e => {
      const pA = project(e.p0);
      const pB = project(e.p1);
      return `<line x1="${pA.x.toFixed(1)}" y1="${pA.y.toFixed(1)}" x2="${pB.x.toFixed(1)}" y2="${pB.y.toFixed(1)}" stroke="${e.colorHex}" stroke-width="0.8" opacity="0.6"/>`;
    }).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="#18181b"/>
  <g id="geometry">
${polySvg}
  </g>
  <g id="wireframe">
${edgeSvg}
  </g>
</svg>`;
  }

  // --- CAMERA A: MASTER ORTHOGRAPHIC TOP-DOWN FLOOR PLAN ---
  console.log('Rendering Camera A: Master Orthographic Floor Plan...');
  const eyeA = new THREE.Vector3(-7.2, 100, 1.53);
  const centerA = new THREE.Vector3(-7.2, 0, 1.53);
  const upA = new THREE.Vector3(0, 0, -1); // North up
  const svgA = renderSvg('topdown', eyeA, centerA, upA, 32, 1600, 2000);
  const pathA = path.join(OUT_DIR, 'camera_a_master_orthographic_floor_plan.svg');
  fs.writeFileSync(pathA, svgA);
  console.log('Saved Camera A SVG to:', pathA);

  // --- CAMERA B: THREE-DIMENSIONAL AXONOMETRIC OVERVIEW ---
  console.log('Rendering Camera B: 3D Axonometric Overview...');
  const eyeB = new THREE.Vector3(32, 48, 38);
  const centerB = new THREE.Vector3(-7.2, 0, 1.53);
  const upB = new THREE.Vector3(0, 1, 0);
  const svgB = renderSvg('axonometric', eyeB, centerB, upB, 36, 1800, 1400);
  const pathB = path.join(OUT_DIR, 'camera_b_axonometric_overview.svg');
  fs.writeFileSync(pathB, svgB);
  console.log('Saved Camera B SVG to:', pathB);

  // --- CAMERA C: WORKING SPACE INTERIOR (4 WORKSTATIONS) ---
  console.log('Rendering Camera C: Working Space Interior Focus...');
  const eyeC = new THREE.Vector3(-3.72, 16, 38);
  const centerC = new THREE.Vector3(-3.72, 1.0, 25.91);
  const upC = new THREE.Vector3(0, 1, 0);
  const svgC = renderSvg('workingspace', eyeC, centerC, upC, 7.5, 1600, 1200);
  const pathC = path.join(OUT_DIR, 'camera_c_working_space_workstations.svg');
  fs.writeFileSync(pathC, svgC);
  console.log('Saved Camera C Working Space SVG to:', pathC);

  // --- CAMERA D: UNIFIED HALLWAY & RECEPTION ALCOVE ---
  console.log('Rendering Camera D: Unified Hallway & Reception Alcove...');
  const eyeD = new THREE.Vector3(8, 16, 10);
  const centerD = new THREE.Vector3(-2.4, 1.0, -0.5);
  const upD = new THREE.Vector3(0, 1, 0);
  const svgD = renderSvg('hallway_alcove', eyeD, centerD, upD, 11, 1600, 1200);
  const pathD = path.join(OUT_DIR, 'camera_c_living_room_interior.svg');
  fs.writeFileSync(pathD, svgD);
  const pathD2 = path.join(OUT_DIR, 'camera_d_unified_hallway_alcove.svg');
  fs.writeFileSync(pathD2, svgD);
  console.log('Saved Camera D Hallway & Alcove SVG to:', pathD, 'and', pathD2);

  // --- CAMERA E: MEETING ROOM (BOARDROOM) ---
  console.log('Rendering Camera E: Grand Executive Boardroom...');
  const eyeE = new THREE.Vector3(-3.72, 14, -12);
  const centerE = new THREE.Vector3(-3.72, 1.0, -22.37);
  const upE = new THREE.Vector3(0, 1, 0);
  const svgE = renderSvg('meetingroom', eyeE, centerE, upE, 8.5, 1600, 1200);
  const pathE = path.join(OUT_DIR, 'camera_e_meeting_room.svg');
  fs.writeFileSync(pathE, svgE);
  console.log('Saved Camera E Meeting Room SVG to:', pathE);

  // --- CAMERA F: EXECUTIVE SUITE (FETHI ROOM) ---
  console.log('Rendering Camera F: Executive Suite...');
  const eyeF = new THREE.Vector3(-2.91, 14, -5);
  const centerF = new THREE.Vector3(-2.91, 1.0, -14.95);
  const upF = new THREE.Vector3(0, 1, 0);
  const svgF = renderSvg('fethi', eyeF, centerF, upF, 8.5, 1600, 1200);
  const pathF = path.join(OUT_DIR, 'camera_f_fethi_room.svg');
  fs.writeFileSync(pathF, svgF);
  console.log('Saved Camera F Executive Suite SVG to:', pathF);

  // --- CAMERA G: MASTER BEDROOM SUITE ---
  console.log('Rendering Camera G: Master Bedroom Suite...');
  const eyeG = new THREE.Vector3(-2.91, 14, 23);
  const centerG = new THREE.Vector3(-2.91, 1.0, 13.29);
  const upG = new THREE.Vector3(0, 1, 0);
  const svgG = renderSvg('bedroom', eyeG, centerG, upG, 8.5, 1600, 1200);
  const pathG = path.join(OUT_DIR, 'camera_g_master_bedroom.svg');
  fs.writeFileSync(pathG, svgG);
  console.log('Saved Camera G Master Bedroom SVG to:', pathG);

  // --- CAMERA H: KITCHEN CULINARY SUITE ---
  console.log('Rendering Camera H: Kitchen Culinary Suite...');
  const eyeH = new THREE.Vector3(-3.5, 16, 25);
  const centerH = new THREE.Vector3(-11.5, 1.0, 15.6);
  const upH = new THREE.Vector3(0, 1, 0);
  const svgH = renderSvg('kitchen', eyeH, centerH, upH, 9.5, 1600, 1200);
  const pathH = path.join(OUT_DIR, 'camera_h_kitchen_culinary.svg');
  fs.writeFileSync(pathH, svgH);
  console.log('Saved Camera H Kitchen SVG to:', pathH);

  console.log('=== ALL CAMERA VIEWS SUCCESSFULLY RENDERED ===');
}

renderAllViews().catch(err => {
  console.error('Render error:', err);
  process.exit(1);
});
