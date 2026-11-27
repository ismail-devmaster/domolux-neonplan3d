// DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — 3D RENDERING ENGINE
// Renders the complete 12-camera architectural visualization suite:
// - Camera A: Exterior Architectural Hero (3/4 Perspective)
// - Camera B: Frontal Architectural Elevation
// - Camera C: Exploded Four-Storey Axonometric (Vertically Separated Floors with Labels)
// - Camera D: Full Building Longitudinal/Transverse Section
// - Camera E: Signature Main Lobby & Tenant Directory
// - Camera F: Level 01 — Flagship Dental Clinic & Operatory
// - Camera G: Level 02 — Contemporary Design Studio & Collaboration Hub
// - Camera H: Level 03 — Preserved DOMOLUX Smart Home Signature Floor
// - Camera I: Level 04 — Prestigious Commercial Law Office & Boardroom
// - Camera J: Roof — Building Services, HVAC Chillers & Parapets
// - Camera K: Nighttime Exterior Architectural Illumination
// - Camera L: DOMOLUX Level 03 Location Context (Highlighted Signature Floor)

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';
import * as THREE from '../frontend/node_modules/three/build/three.module.js';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('.claude/inspection_screenshots/domolux_reconstruction');
const ARTIFACT_DIR = path.resolve('/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const PLAN_ID = 'p26e3877b1c';

// Palette definitions
const C_STONE = 0xe9e1d5;        // Warm Ivory Travertine
const C_STONE_DARK = 0xb7ac9c;   // Warm Greige Stone
const C_GRAPHITE = 0x1c1c1f;     // Dark Graphite Panels
const C_WALNUT = 0x49372d;       // Dark Walnut
const C_LIGHT_OAK = 0xc8a97e;    // Light Oak
const C_BRASS = 0xb69a61;        // Brushed Brass
const C_BRONZE = 0x86694b;       // Soft Bronze
const C_GLASS = 0x7a9fa8;        // Architectural Glazing
const C_GLASS_LIT = 0xfffaea;    // Lit Interior Glazing
const C_TEAL = 0x527d7a;         // Muted Teal
const C_SAGE = 0x78836a;         // Sage Green
const C_OLIVE = 0x73784c;        // Olive Green
const C_TERRACOTTA = 0xb66e52;   // Muted Terracotta
const C_GOLD_HIGHLIGHT = 0xd4af37;// Gold Location Context Highlight

async function renderHeadquarters() {
  console.log('=== RENDERING DOMOLUX COMMERCIAL HEADQUARTERS 12-CAMERA SUITE ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();
  const snap = await ha.getBuilding(PLAN_ID);
  ha.close();

  const floors = snap.building.floors;
  console.log(`Loaded ${floors.length} building floors from ${PLAN_ID}.`);

  // Helper geometry builder
  function createSceneMesh(exploded = false, sectionCut = false, night = false, highlightL3 = false, filterFloorIdx = null) {
    const triangles = [];
    const edges = [];
    const textOverlays = [];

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
      // If section cut is active, cut away front half (z > 2.0)
      if (sectionCut && z > 2.0 && x > -8.0) return;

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

      addQuad(p010, p110, p111, p011, colorHex); // Top
      addQuad(p001, p101, p100, p000, colorHex); // Bottom
      addQuad(p001, p011, p111, p101, colorHex); // Front
      addQuad(p100, p110, p010, p000, colorHex); // Back
      addQuad(p000, p010, p011, p001, colorHex); // Left
      addQuad(p101, p111, p110, p100, colorHex); // Right

      addEdge(p010, p110, '#2e2a26');
      addEdge(p110, p111, '#2e2a26');
      addEdge(p111, p011, '#2e2a26');
      addEdge(p011, p010, '#2e2a26');
    }

    // Exploded vertical offsets
    const floorYOffsets = [
      0.0,   // Level 01: y = 0
      exploded ? 5.0 : 0.0,   // Level 02: +5m
      exploded ? 11.0 : 0.0,  // Level 03: +11m
      exploded ? 17.0 : 0.0,  // Level 04: +17m
      exploded ? 23.0 : 0.0   // Roof: +23m
    ];

    // 1. SITE & LANDSCAPE (Ground level)
    if (filterFloorIdx === null || filterFloorIdx === 0) {
      // Granite pedestrian plaza
      addBox(-7.2, -0.15, 1.5, 28.0, 0.3, 68.0, night ? 0x242428 : 0xd6d1c7);
      // Entrance plaza dark granite border
      addBox(-14.5, -0.05, -0.5, 8.0, 0.1, 12.0, night ? 0x18181c : 0x4a4742);

      // Architectural planters with lush trees & ornamental grasses
      const planterLocs = [
        [-17.0, -14.0], [-17.0, 14.0], [-17.0, 26.0], [3.5, -18.0], [3.5, 18.0]
      ];
      planterLocs.forEach(([px, pz]) => {
        addBox(px, 0.35, pz, 1.8, 0.7, 3.6, C_STONE_DARK);
        addBox(px, 1.2, pz, 1.4, 1.0, 3.0, 0x326130); // Lush tree foliage
        addBox(px, 2.0, pz, 1.0, 0.8, 2.2, 0x437a40);
      });
    }

    // 2. BUILD FLOORS
    floors.forEach((f, fIdx) => {
      if (filterFloorIdx !== null && filterFloorIdx !== fIdx) return;

      const baseElevation = f.elevation + floorYOffsets[fIdx];
      const floorH = f.height;
      const isLevel03 = (fIdx === 2);
      const isRoof = (fIdx === 4);

      // Floor slab
      addBox(-7.21, baseElevation - 0.12, 1.53, 15.64, 0.24, 55.82, isLevel03 && highlightL3 ? C_GOLD_HIGHLIGHT : C_STONE_DARK);

      // Floor labeling in exploded mode
      if (exploded) {
        textOverlays.push({
          x: -18.0,
          y: baseElevation + 1.8,
          z: -0.5,
          text: f.name.toUpperCase(),
          color: isLevel03 ? '#d4af37' : '#ffffff'
        });
      }

      // Rooms floor tiles
      f.rooms.forEach(r => {
        const pts = r.points;
        if (!pts || pts.length < 3) return;

        let col = C_STONE;
        if (r.floor_material === 'wood') col = 0x5a4336;
        else if (r.floor_material === 'tile') col = 0xdad3c5;
        if (isLevel03 && highlightL3) col = 0xd4af37;

        if (pts.length === 4) {
          const p0 = [pts[0][0], baseElevation + 0.01, pts[0][1]];
          const p1 = [pts[1][0], baseElevation + 0.01, pts[1][1]];
          const p2 = [pts[2][0], baseElevation + 0.01, pts[2][1]];
          const p3 = [pts[3][0], baseElevation + 0.01, pts[3][1]];
          addQuad(p0, p1, p2, p3, col);
        } else {
          const shape = new THREE.Shape();
          shape.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
          shape.closePath();
          const geom = new THREE.ShapeGeometry(shape);
          const pos = geom.attributes.position;
          if (geom.index) {
            const idx = geom.index;
            for (let i = 0; i < idx.count; i += 3) {
              const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
              addTri([pos.getX(i0), baseElevation + 0.01, pos.getY(i0)], [pos.getX(i1), baseElevation + 0.01, pos.getY(i1)], [pos.getX(i2), baseElevation + 0.01, pos.getY(i2)], col);
            }
          }
        }

        // Room Walls
        const wallH = isRoof ? 1.0 : Math.min(2.4, floorH - 0.2);
        for (let i = 0; i < pts.length; i++) {
          const pA = pts[i];
          const pB = pts[(i + 1) % pts.length];
          const dx = pB[0] - pA[0], dz = pB[1] - pA[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.05) continue;
          const angleDeg = (Math.atan2(dz, dx) * 180) / Math.PI;
          const mx = (pA[0] + pB[0]) / 2, mz = (pA[1] + pB[1]) / 2;
          const thick = (r.wall_thickness && r.wall_thickness[i]) || 0.20;

          const wallCol = (isLevel03 && highlightL3) ? 0x6e5a2d : (night ? 0x2b2b30 : 0xf5f3ee);
          addBox(mx, baseElevation + wallH / 2, mz, len, wallH, thick, wallCol, -angleDeg);
          // Dark coping
          addBox(mx, baseElevation + wallH + 0.02, mz, len, 0.04, thick + 0.02, C_GRAPHITE, -angleDeg);
        }
      });

      // Furniture
      f.furniture.forEach(item => {
        const ix = item.x;
        const iz = item.z;
        const iw = item.w || 1.0;
        const id = item.d || 1.0;
        const ih = item.h || 0.8;
        const irot = item.rotation || 0;
        const iy = baseElevation + ih / 2;

        let fCol = C_WALNUT;
        if (item.type.includes('chair') || item.type.includes('sofa') || item.type.includes('bed')) {
          fCol = isLevel03 ? 0xf2ebdf : (fIdx === 0 ? 0x4a8b88 : (fIdx === 1 ? C_TERRACOTTA : C_WALNUT));
        } else if (item.type.includes('desk') || item.type.includes('table')) {
          fCol = (fIdx === 1) ? C_LIGHT_OAK : C_WALNUT;
        } else if (item.type.includes('kitchen') || item.type.includes('counter') || item.type.includes('island')) {
          fCol = (fIdx === 0) ? 0xf8fafc : (fIdx === 2 ? C_SAGE : C_GRAPHITE);
        } else if (item.type.includes('ac_unit') || item.type.includes('chiller')) {
          fCol = C_GRAPHITE;
        }

        addBox(ix, iy, iz, iw, ih, id, fCol, irot);
      });
    });

    // 3. SHARED VERTICAL CIRCULATION CORE (Continuous Elevator & Staircase)
    if (filterFloorIdx === null) {
      const topY = floors[3].elevation + floors[3].height + 1.2;
      // Elevator glass & graphite tower (X: [-10.2, -8.2], Z: [-3.2, -1.2])
      addBox(-9.2, topY / 2, -2.2, 2.2, topY, 2.2, night ? 0x121215 : C_GRAPHITE);
      // Elevator glass cabin view
      addBox(-9.2, 7.2 + 1.2, -2.2, 1.8, 2.4, 1.8, night ? C_GLASS_LIT : C_GLASS);
      // Continuous staircase flight tower (X: [-12.8, -10.4], Z: [-3.2, 1.2])
      addBox(-11.6, topY / 2, -1.0, 2.6, topY, 4.6, night ? 0x1e1e24 : C_STONE);
    }

    // 4. EXTERIOR FAÇADE (Curtain Wall, Architectural Fins, Spandrels & Tenant Signs)
    if (filterFloorIdx === null && !exploded && !sectionCut) {
      const totalH = 13.6;

      // Spandrel floor division horizontal bands
      const floorBandsY = [3.8, 7.2, 10.2, 13.6];
      floorBandsY.forEach(by => {
        addBox(-7.2, by, -26.5, 16.0, 0.45, 0.35, C_GRAPHITE); // North
        addBox(-7.2, by, 29.55, 16.0, 0.45, 0.35, C_GRAPHITE); // South
        addBox(0.72, by, 1.5, 0.35, 0.45, 56.2, C_GRAPHITE);   // East
      });

      // East Glass Curtain Wall & Champagne Bronze Fins
      for (let fz = -25.0; fz <= 28.0; fz += 2.8) {
        addBox(0.68, totalH / 2, fz, 0.08, totalH, 0.15, C_BRASS);
        addBox(0.64, totalH / 2, fz + 1.4, 0.04, totalH, 2.6, night ? C_GLASS_LIT : C_GLASS);
      }

      // Grand Entrance Canopy on Level 01
      addBox(-15.5, 3.8, -0.5, 5.0, 0.35, 7.0, C_GRAPHITE);
      addBox(-15.5, 3.75, -0.5, 4.8, 0.05, 6.8, night ? 0xfff6dd : C_BRASS); // Illuminated soffit
      // Canopy structural columns
      addBox(-17.8, 1.85, -3.5, 0.25, 3.7, 0.25, C_GRAPHITE);
      addBox(-17.8, 1.85, 2.5, 0.25, 3.7, 0.25, C_GRAPHITE);

      // Four Illuminated Tenant Signs
      // Level 01: DENTAL CLINIC
      addBox(-15.2, 4.2, -0.5, 0.15, 0.6, 4.5, night ? 0x4dd0e1 : C_GRAPHITE);
      // Level 02: DESIGN STUDIO
      addBox(0.85, 5.5, 10.0, 0.15, 0.6, 5.0, night ? 0xffb74d : C_GRAPHITE);
      // Level 03: DOMOLUX SMART HOME (Prominent Signature Signage)
      addBox(0.90, 8.7, 0.0, 0.25, 0.85, 7.5, night ? 0xffd54f : C_BRASS);
      // Level 04: LAW OFFICE
      addBox(0.85, 11.9, -10.0, 0.15, 0.6, 4.5, night ? 0x81c784 : C_GRAPHITE);

      // Roof screen & parapet
      addBox(-7.2, 14.1, 1.5, 15.8, 1.0, 56.0, C_GRAPHITE);
    }

    return { triangles, edges, textOverlays };
  }

  // Projection renderer
  function renderViewToSvg(mesh, eye, center, up, orthoRadius, width, height, isNight = false) {
    const viewMatrix = new THREE.Matrix4().lookAt(eye, center, up);
    viewMatrix.setPosition(eye);
    const viewInv = viewMatrix.clone().invert();

    const projMatrix = new THREE.Matrix4().makeOrthographic(
      -orthoRadius * (width / height),
      orthoRadius * (width / height),
      orthoRadius,
      -orthoRadius,
      0.1,
      600
    );

    function project(pt3) {
      const v = new THREE.Vector3(pt3[0], pt3[1], pt3[2]).applyMatrix4(viewInv).applyMatrix4(projMatrix);
      const sx = ((v.x + 1) / 2) * width;
      const sy = ((1 - v.y) / 2) * height;
      return { x: sx, y: sy, z: v.z };
    }

    const lightDir = isNight ? new THREE.Vector3(0.2, 0.4, 0.2).normalize() : new THREE.Vector3(0.48, 0.86, 0.38).normalize();
    const projectedTris = [];

    for (const tri of mesh.triangles) {
      const sA = project(tri.p0);
      const sB = project(tri.p1);
      const sC = project(tri.p2);

      if (sA.z < -1.2 || sA.z > 1.2) continue;

      const depth = (sA.z + sB.z + sC.z) / 3;
      const baseShade = isNight ? 0.35 : 0.70;
      const shade = Math.max(0.25, Math.min(1.0, baseShade + 0.30 * tri.norm.dot(lightDir)));
      const r = Math.round(((tri.colorHex >> 16) & 0xff) * shade);
      const g = Math.round(((tri.colorHex >> 8) & 0xff) * shade);
      const b = Math.round((tri.colorHex & 0xff) * shade);
      const colStr = `rgb(${r},${g},${b})`;

      projectedTris.push({ p0: sA, p1: sB, p2: sC, depth, col: colStr });
    }

    projectedTris.sort((a, b) => b.depth - a.depth);

    const polySvg = projectedTris.map(t =>
      `<polygon points="${t.p0.x.toFixed(1)},${t.p0.y.toFixed(1)} ${t.p1.x.toFixed(1)},${t.p1.y.toFixed(1)} ${t.p2.x.toFixed(1)},${t.p2.y.toFixed(1)}" fill="${t.col}" stroke="${t.col}" stroke-width="0.3"/>`
    ).join('\n');

    const edgeSvg = mesh.edges.map(e => {
      const pA = project(e.p0);
      const pB = project(e.p1);
      return `<line x1="${pA.x.toFixed(1)}" y1="${pA.y.toFixed(1)}" x2="${pB.x.toFixed(1)}" y2="${pB.y.toFixed(1)}" stroke="${e.colorHex}" stroke-width="0.7" opacity="0.5"/>`;
    }).join('\n');

    const textSvg = mesh.textOverlays.map(t => {
      const pt = project([t.x, t.y, t.z]);
      const safeText = t.text.replace(/&/g, '&amp;');
      return `<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" fill="${t.color}" font-family="sans-serif" font-weight="bold" font-size="22" letter-spacing="2">${safeText}</text>`;
    }).join('\n');

    const bgCol = isNight ? '#0b0c10' : '#18181b';

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${bgCol}"/>
  <g id="geometry">
${polySvg}
  </g>
  <g id="wireframe">
${edgeSvg}
  </g>
  <g id="text_labels">
${textSvg}
  </g>
</svg>`;
  }

  // ---------------------------------------------------------------------------
  // RENDER ALL 12 MANDATORY CAMERAS
  // ---------------------------------------------------------------------------
  const cameraDefs = [
    // CAMERA A: EXTERIOR ARCHITECTURAL HERO
    {
      id: 'camera_a_exterior_hero',
      mesh: createSceneMesh(false, false, false, false, null),
      eye: new THREE.Vector3(38, 32, 48),
      center: new THREE.Vector3(-7.2, 7.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 46,
      w: 1800, h: 1400,
      night: false
    },
    // CAMERA B: FRONTAL ARCHITECTURAL ELEVATION
    {
      id: 'camera_b_frontal_elevation',
      mesh: createSceneMesh(false, false, false, false, null),
      eye: new THREE.Vector3(45, 7.5, 1.5),
      center: new THREE.Vector3(-7.2, 7.5, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 36,
      w: 1800, h: 1200,
      night: false
    },
    // CAMERA C: EXPLODED FOUR-STOREY AXONOMETRIC
    {
      id: 'camera_c_exploded_axonometric',
      mesh: createSceneMesh(true, false, false, false, null),
      eye: new THREE.Vector3(48, 45, 52),
      center: new THREE.Vector3(-7.2, 18.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 64,
      w: 1800, h: 1800,
      night: false
    },
    // CAMERA D: FULL BUILDING SECTION
    {
      id: 'camera_d_full_building_section',
      mesh: createSceneMesh(false, true, false, false, null),
      eye: new THREE.Vector3(-7.2, 8.0, 55.0),
      center: new THREE.Vector3(-7.2, 8.0, 0.0),
      up: new THREE.Vector3(0, 1, 0),
      radius: 34,
      w: 1800, h: 1300,
      night: false
    },
    // CAMERA E: SIGNATURE MAIN LOBBY
    {
      id: 'camera_e_main_lobby',
      mesh: createSceneMesh(false, false, false, false, 0),
      eye: new THREE.Vector3(-2.5, 8.0, 10.0),
      center: new THREE.Vector3(-8.5, 1.0, 0.0),
      up: new THREE.Vector3(0, 1, 0),
      radius: 11,
      w: 1600, h: 1200,
      night: false
    },
    // CAMERA F: DENTAL CLINIC
    {
      id: 'camera_f_dental_clinic',
      mesh: createSceneMesh(false, false, false, false, 0),
      eye: new THREE.Vector3(4.0, 10.0, -10.0),
      center: new THREE.Vector3(-3.6, 1.0, -18.0),
      up: new THREE.Vector3(0, 1, 0),
      radius: 13,
      w: 1600, h: 1200,
      night: false
    },
    // CAMERA G: DESIGN STUDIO
    {
      id: 'camera_g_design_studio',
      mesh: createSceneMesh(false, false, false, false, 1),
      eye: new THREE.Vector3(6.0, 12.0, 12.0),
      center: new THREE.Vector3(-3.6, 5.0, 8.0),
      up: new THREE.Vector3(0, 1, 0),
      radius: 14,
      w: 1600, h: 1200,
      night: false
    },
    // CAMERA H: DOMOLUX THIRD FLOOR
    {
      id: 'camera_h_domolux_level3',
      mesh: createSceneMesh(false, false, false, false, 2),
      eye: new THREE.Vector3(12.0, 22.0, 15.0),
      center: new THREE.Vector3(-3.6, 8.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 30,
      w: 1800, h: 1400,
      night: false
    },
    // CAMERA I: LAW OFFICE
    {
      id: 'camera_i_law_office',
      mesh: createSceneMesh(false, false, false, false, 3),
      eye: new THREE.Vector3(6.0, 18.0, -6.0),
      center: new THREE.Vector3(-3.6, 11.5, -12.0),
      up: new THREE.Vector3(0, 1, 0),
      radius: 14,
      w: 1600, h: 1200,
      night: false
    },
    // CAMERA J: ROOF
    {
      id: 'camera_j_roof_services',
      mesh: createSceneMesh(false, false, false, false, 4),
      eye: new THREE.Vector3(18.0, 26.0, 22.0),
      center: new THREE.Vector3(-7.2, 14.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 32,
      w: 1600, h: 1200,
      night: false
    },
    // CAMERA K: NIGHTTIME EXTERIOR
    {
      id: 'camera_k_nighttime_exterior',
      mesh: createSceneMesh(false, false, true, false, null),
      eye: new THREE.Vector3(38, 30, 46),
      center: new THREE.Vector3(-7.2, 7.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 46,
      w: 1800, h: 1400,
      night: true
    },
    // CAMERA L: DOMOLUX LEVEL 03 LOCATION CONTEXT
    {
      id: 'camera_l_domolux_location_context',
      mesh: createSceneMesh(false, false, false, true, null),
      eye: new THREE.Vector3(38, 28, 44),
      center: new THREE.Vector3(-7.2, 7.0, 1.5),
      up: new THREE.Vector3(0, 1, 0),
      radius: 46,
      w: 1800, h: 1400,
      night: false
    }
  ];

  for (const c of cameraDefs) {
    console.log(`Rendering ${c.id}...`);
    const svgStr = renderViewToSvg(c.mesh, c.eye, c.center, c.up, c.radius, c.w, c.h, c.night);
    const svgPath = path.join(OUT_DIR, `${c.id}.svg`);
    fs.writeFileSync(svgPath, svgStr);
    console.log(`Saved SVG: ${svgPath}`);
  }

  console.log('=== ALL 12 MANDATORY CAMERAS SUCCESSFULLY RENDERED ===');
}

renderHeadquarters().catch(err => {
  console.error('Render error:', err);
  process.exit(1);
});
