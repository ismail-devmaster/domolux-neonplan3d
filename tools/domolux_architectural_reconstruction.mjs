// DOMOLUX HIGH-FIDELITY ARCHITECTURAL RECONSTRUCTION & FURNISHING ENGINE
// Reconstructs all 9 physical spaces, doors, windows, and complete luxury furnishing
// Conforms strictly to BUILDING_SCHEMA and NeonPlan 3D specifications.

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';
import { calculatePolygonArea, calculatePolygonCentroid, calculateOBBCorners, checkOBBCollision } from './domolux_bridge/src/spatial-engine.js';
import fs from 'node:fs';
import path from 'node:path';

async function main() {
  console.log('=== DOMOLUX ARCHITECTURAL RECONSTRUCTION INITIALIZING ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();
  console.log('Connected to Home Assistant WebSocket API at', ha.wsUrl);

  // 1. Load active project
  const currentSnap = await ha.getBuilding('main');
  console.log('Active plan "main" loaded. Current revision:', currentSnap.revision);

  // 2. Define the canonical 9 rooms
  // Global coordinate system: +X East, -X West, +Z South, -Z North, +Y Up
  const rooms = [
    // 01 — Meeting Room (Northernmost room)
    {
      id: 'room_xtqh68ky',
      name: 'Meeting Room',
      floor_material: 'marble',
      area_id: 'metarea',
      points: [
        [-8.75, -54.28],
        [7.85, -54.28],
        [7.85, -40.18],
        [-8.75, -40.18]
      ],
      wall_thickness: [0.25, 0.25, 0.15, 0.25],
      start_view: { theta: 0, phi: 0.75, radius: 26, target: { x: -0.45, y: 1.0, z: -47.23 } }
    },
    // 02 — Fethi Room (Executive Office immediately south of Meeting Room)
    {
      id: 'room_l8eb4249',
      name: 'Fethi Room',
      floor_material: 'wood',
      area_id: null,
      points: [
        [-6.25, -39.95],
        [7.85, -39.95],
        [7.85, -20.05],
        [-6.25, -20.05]
      ],
      wall_thickness: [0.15, 0.25, 0.15, 0.15],
      start_view: { theta: 0, phi: 0.75, radius: 28, target: { x: 0.8, y: 1.0, z: -30.0 } }
    },
    // 03 — Main Living Room (Expanded central-eastern area)
    {
      id: 'room_living',
      name: 'Main Living Room',
      floor_material: 'marble',
      area_id: 'living_room',
      points: [
        [-6.25, -20.05],
        [10.35, -20.05],
        [10.35, 15.10],
        [-6.25, 15.10]
      ],
      wall_thickness: [0.15, 0.25, 0.15, 0.15],
      start_view: { theta: 0, phi: 0.80, radius: 36, target: { x: 2.05, y: 1.0, z: -2.5 } }
    },
    // 04 — Bedroom (Southeastern area, immediately north of Working Space)
    {
      id: 'room_x302p2u4',
      name: 'Bedroom',
      floor_material: 'wood',
      area_id: 'bedroom',
      points: [
        [-6.25, 15.10],
        [7.85, 15.10],
        [7.85, 35.00],
        [-6.25, 35.00]
      ],
      wall_thickness: [0.15, 0.25, 0.25, 0.15],
      start_view: { theta: 0, phi: 0.75, radius: 28, target: { x: 0.8, y: 1.0, z: 25.0 } }
    },
    // 05 — Working Space (Southernmost extension, Domolux Professional Programming Office)
    {
      id: 'room_r6p4p7wk',
      name: 'Working Space',
      floor_material: 'marble',
      area_id: null,
      points: [
        [-9.10, 43.24],
        [7.50, 43.24],
        [7.50, 57.34],
        [-9.10, 57.34]
      ],
      wall_thickness: [0.25, 0.25, 0.25, 0.25],
      start_view: { theta: 0, phi: 0.75, radius: 28, target: { x: -0.8, y: 1.0, z: 50.29 } }
    },
    // 06 — Kitchen (Southwestern extension)
    {
      id: 'room_04jkxwkl',
      name: 'Kitchen',
      floor_material: 'marble',
      area_id: 'kitchen',
      points: [
        [-23.42, 19.78],
        [-9.25, 19.78],
        [-9.25, 39.68],
        [-23.42, 39.68]
      ],
      wall_thickness: [0.25, 0.15, 0.25, 0.25],
      start_view: { theta: 0, phi: 0.75, radius: 28, target: { x: -16.33, y: 1.0, z: 29.73 } }
    },
    // 07 — Bathroom 1 (Western wing)
    {
      id: 'room_g85ebnty',
      name: 'Bathroom 1',
      floor_material: 'tile',
      area_id: null,
      points: [
        [-16.00, 2.15],
        [-9.10, 2.15],
        [-9.10, 7.20],
        [-16.00, 7.20]
      ],
      wall_thickness: [0.25, 0.15, 0.15, 0.25],
      start_view: { theta: 0, phi: 0.65, radius: 14, target: { x: -12.55, y: 1.0, z: 4.675 } }
    },
    // 08 — Bathroom 2 (Western wing, adjacent to Bathroom 1)
    {
      id: 'room_8xyhdtqp',
      name: 'Bathroom 2',
      floor_material: 'tile',
      area_id: null,
      points: [
        [-16.00, 8.15],
        [-9.10, 8.15],
        [-9.10, 13.75],
        [-16.00, 13.75]
      ],
      wall_thickness: [0.15, 0.15, 0.25, 0.25],
      start_view: { theta: 0, phi: 0.65, radius: 14, target: { x: -12.55, y: 1.0, z: 10.95 } }
    },
    // 09 — Central Hallway (Longitudinal north-to-south circulation spine)
    {
      id: 'room_x1imhc3n',
      name: 'Central Hallway',
      floor_material: 'marble',
      area_id: null,
      points: [
        [-9.10, -40.18],
        [-6.25, -40.18],
        [-6.25, 43.24],
        [-9.10, 43.24]
      ],
      wall_thickness: [0.15, 0.15, 0.15, 0.15],
      start_view: { theta: 0, phi: 0.85, radius: 55, target: { x: -7.67, y: 1.0, z: 1.5 } }
    }
  ];

  console.log('Constructed 9 canonical room boundaries:');
  rooms.forEach(r => {
    const a = calculatePolygonArea(r.points);
    console.log(` - ${r.name.padEnd(20)}: ${a.toFixed(1)} m²`);
  });

  // 3. Define Openings (Doors & Windows)
  // Internal doors:
  // Meeting room door: edge 2 of Meeting Room (points[2] to points[3], Z=-40.18 from 7.85 to -8.75)
  // Edge vector: (-16.6, 0). Offset to center at X=-7.60: 7.85 - (-7.60) = 15.45.
  // Fethi room door: edge 3 of Fethi Room (points[3] to points[0], X=-6.25 from Z=-20.05 to Z=-39.95). Center at Z=-33.20 -> offset: -20.05 - (-33.20) = 13.15.
  // Living room entrance: open / door
  // Bathroom 1 door: edge 1 of Bathroom 1 (points[1] to points[2], X=-9.10 from Z=2.15 to Z=7.20). Center at Z=4.75 -> offset: 4.75 - 2.15 = 2.60.
  // Bathroom 2 door: edge 1 of Bathroom 2 (points[1] to points[2], X=-9.10 from Z=8.15 to Z=13.75). Center at Z=11.30 -> offset: 11.30 - 8.15 = 3.15.
  // Kitchen door: edge 1 of Kitchen (points[1] to points[2], X=-9.25 from Z=19.78 to Z=39.68). Center at Z=24.00 -> offset: 24.00 - 19.78 = 4.22.
  // Bedroom door: edge 3 of Bedroom (points[3] to points[0], X=-6.25 from Z=35.00 to Z=15.10). Center at Z=23.90 -> offset: 35.00 - 23.90 = 11.10.
  // Working space door: edge 0 of Working Space (points[0] to points[1], Z=43.24 from X=-9.10 to X=7.50). Northwest corner! Center at X=-7.75 -> offset: -7.75 - (-9.10) = 1.35.

  const openings = [
    // Doors
    {
      id: 'opening_door_meeting',
      room_id: 'room_xtqh68ky',
      edge: 2,
      offset: 15.45,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    {
      id: 'opening_door_fethi',
      room_id: 'room_l8eb4249',
      edge: 3,
      offset: 13.15,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    {
      id: 'opening_door_bath1',
      room_id: 'room_g85ebnty',
      edge: 1,
      offset: 2.60,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    {
      id: 'opening_door_bath2',
      room_id: 'room_8xyhdtqp',
      edge: 1,
      offset: 3.15,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'right',
      leaves: 1,
      swing: 'in'
    },
    {
      id: 'opening_door_kitchen',
      room_id: 'room_04jkxwkl',
      edge: 1,
      offset: 4.22,
      type: 'door',
      width: 1.0,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'out'
    },
    {
      id: 'opening_door_bedroom',
      room_id: 'room_x302p2u4',
      edge: 3,
      offset: 11.10,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    {
      id: 'opening_door_workingspace',
      room_id: 'room_r6p4p7wk',
      edge: 0,
      offset: 1.35,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Windows
    // Meeting Room window: edge 0 (points[0] to points[1], Z=-54.28 from -8.75 to 7.85). Center X=0 -> offset = 8.75
    {
      id: 'opening_win_meeting_north',
      room_id: 'room_xtqh68ky',
      edge: 0,
      offset: 8.75,
      type: 'window',
      width: 4.0,
      height: 1.6,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Fethi Room window: edge 1 (points[1] to points[2], X=7.85 from Z=-39.95 to Z=-20.05). Center Z=-30.0 -> offset = 9.95
    {
      id: 'opening_win_fethi_east',
      room_id: 'room_l8eb4249',
      edge: 1,
      offset: 9.95,
      type: 'window',
      width: 2.4,
      height: 1.6,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Living Room window: edge 1 (points[1] to points[2], X=10.35 from Z=-20.05 to Z=15.10). Center Z=-2.5 -> offset = 17.55
    {
      id: 'opening_win_living_east',
      room_id: 'room_living',
      edge: 1,
      offset: 17.55,
      type: 'window',
      width: 4.8,
      height: 1.8,
      sill: 0.6,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Bedroom window: edge 1 (points[1] to points[2], X=7.85 from Z=15.10 to Z=35.00). Center Z=25.0 -> offset = 9.90
    {
      id: 'opening_win_bedroom_east',
      room_id: 'room_x302p2u4',
      edge: 1,
      offset: 9.90,
      type: 'window',
      width: 2.4,
      height: 1.6,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Kitchen window: edge 2 (points[2] to points[3], Z=39.68 from X=-9.25 to X=-23.42). Center X=-16.33 -> offset = 7.08
    {
      id: 'opening_win_kitchen_south',
      room_id: 'room_04jkxwkl',
      edge: 2,
      offset: 7.08,
      type: 'window',
      width: 4.0,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 2,
      swing: 'out'
    },
    // WORKING SPACE MANDATORY WINDOW 1: SOUTH-FACING WINDOW
    // edge 2 of Working Space (points[2] to points[3], Z=57.34 from X=7.50 to X=-9.10). Center X=-0.80 -> offset: 7.50 - (-0.80) = 8.30
    {
      id: 'opening_win_ws_south',
      room_id: 'room_r6p4p7wk',
      edge: 2,
      offset: 8.30,
      type: 'window',
      width: 4.2,
      height: 1.6,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // WORKING SPACE MANDATORY WINDOW 2: EAST-FACING WINDOW
    // edge 1 of Working Space (points[1] to points[2], X=7.50 from Z=43.24 to Z=57.34). Center Z=50.29 -> offset: 50.29 - 43.24 = 7.05
    {
      id: 'opening_win_ws_east',
      room_id: 'room_r6p4p7wk',
      edge: 1,
      offset: 7.05,
      type: 'window',
      width: 3.6,
      height: 1.6,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    }
  ];

  console.log(`Configured ${openings.length} architectural openings (${openings.filter(o => o.type === 'door').length} doors, ${openings.filter(o => o.type === 'window').length} windows)`);

  // 4. Complete Interior Architecture & Furnishing (All 3D Scene Objects)
  const rawFurniture = [];
  let nextId = 100;
  const fId = (prefix) => `furn_${prefix}_${nextId++}`;

  // Helper to ensure all required schema fields exist and strictly conform to schema.py
  const addFurn = (item) => {
    let finish = null;
    if (item.finish) {
      finish = {};
      if (item.finish.wood) finish.wood = item.finish.wood;
      if (item.finish.fabric) finish.fabric = item.finish.fabric;
      if (item.finish.leather) finish.fabric = item.finish.leather;
      if (item.finish.front) finish.front = item.finish.front;
      if (item.finish.stone) finish.front = item.finish.stone;
      if (item.finish.body) finish.body = item.finish.body;
      if (item.finish.metal) finish.body = item.finish.metal;
      if (Object.keys(finish).length === 0) finish = null;
    }
    rawFurniture.push({
      variant: null,
      name: null,
      show_name: false,
      entity: null,
      power: null,
      rotation: 0,
      w: 1.0,
      d: 1.0,
      h: 1.0,
      ...item,
      finish
    });
  };

  // -------------------------------------------------------------
  // ZONE 1: MEETING ROOM
  // -------------------------------------------------------------
  // Conference Table
  addFurn({
    id: fId('mr_table'),
    type: 'table',
    x: -0.45,
    z: -47.23,
    w: 8.8,
    d: 3.4,
    h: 0.76,
    rotation: 0,
    finish: { wood: '#2b1d14' }
  });
  // 10 Cream Conference Chairs
  const chairNorthXs = [-3.3, -1.1, 1.1, 3.3];
  chairNorthXs.forEach(cx => {
    addFurn({
      id: fId('mr_chair_n'),
      type: 'chair',
      x: cx,
      z: -49.45,
      w: 0.8,
      d: 0.65,
      h: 0.9,
      rotation: 0,
      finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
    });
  });
  const chairSouthXs = [-3.3, -1.1, 1.1, 3.3];
  chairSouthXs.forEach(cx => {
    addFurn({
      id: fId('mr_chair_s'),
      type: 'chair',
      x: cx,
      z: -45.0,
      w: 0.8,
      d: 0.65,
      h: 0.9,
      rotation: 180,
      finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
    });
  });
  // End chairs
  addFurn({
    id: fId('mr_chair_w'),
    type: 'chair',
    x: -5.3,
    z: -47.23,
    w: 0.8,
    d: 0.65,
    h: 0.9,
    rotation: 90,
    finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
  });
  addFurn({
    id: fId('mr_chair_e'),
    type: 'chair',
    x: 4.4,
    z: -47.23,
    w: 0.8,
    d: 0.65,
    h: 0.9,
    rotation: 270,
    finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
  });
  // Wall-mounted AC unit
  addFurn({
    id: fId('mr_ac'),
    type: 'ac_unit',
    x: -8.45,
    z: -47.23,
    w: 2.2,
    d: 0.4,
    h: 0.35,
    rotation: 90
  });
  // Presentation screen / TV wall
  addFurn({
    id: fId('mr_tv'),
    type: 'tv_wall',
    x: -0.45,
    z: -54.0,
    w: 4.8,
    d: 0.3,
    h: 1.6,
    rotation: 180
  });
  // Indoor plants
  addFurn({ id: fId('mr_plant_nw'), type: 'plant', x: -7.5, z: -52.8, w: 0.8, d: 0.8, h: 1.4, rotation: 0 });
  addFurn({ id: fId('mr_plant_ne'), type: 'plant', x: 6.6, z: -52.8, w: 0.8, d: 0.8, h: 1.4, rotation: 0 });
  addFurn({ id: fId('mr_plant_se'), type: 'plant', x: 6.6, z: -41.5, w: 0.8, d: 0.8, h: 1.4, rotation: 0 });
  // Ceiling Downlights in grid
  for (const lx of [-4.5, 0, 4.5]) {
    for (const lz of [-51.5, -43.0]) {
      addFurn({ id: fId('mr_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
    }
  }

  // -------------------------------------------------------------
  // ZONE 2: FETHI ROOM (Executive Office)
  // -------------------------------------------------------------
  // Executive Walnut Desk
  addFurn({
    id: fId('fe_desk'),
    type: 'desk',
    x: 0.8,
    z: -32.5,
    w: 3.2,
    d: 1.4,
    h: 0.76,
    rotation: 180,
    finish: { wood: '#2b1d14', metal: '#1f1f1f' }
  });
  // Executive Chair
  addFurn({
    id: fId('fe_chair_exec'),
    type: 'office_chair',
    x: 0.8,
    z: -34.3,
    w: 0.9,
    d: 0.9,
    h: 1.15,
    rotation: 0,
    finish: { leather: '#1a1a1c' }
  });
  // Guest Armchairs (Exactly 2)
  addFurn({
    id: fId('fe_armchair_1'),
    type: 'armchair',
    x: -0.6,
    z: -28.6,
    w: 1.0,
    d: 0.9,
    h: 0.85,
    rotation: 0,
    finish: { fabric: '#f5f3ee' }
  });
  addFurn({
    id: fId('fe_armchair_2'),
    type: 'armchair',
    x: 2.2,
    z: -28.6,
    w: 1.0,
    d: 0.9,
    h: 0.85,
    rotation: 0,
    finish: { fabric: '#f5f3ee' }
  });
  // Side Table between guest armchairs
  addFurn({
    id: fId('fe_side_table'),
    type: 'coffee_table',
    x: 0.8,
    z: -28.6,
    w: 0.8,
    d: 0.8,
    h: 0.45,
    rotation: 0,
    finish: { wood: '#2b1d14' }
  });
  // Large Decorative Rug
  addFurn({
    id: fId('fe_rug'),
    type: 'rug',
    x: 0.8,
    z: -31.5,
    w: 5.6,
    d: 6.8,
    h: 0.02
  });
  // Illuminated Shelving on North Wall
  addFurn({
    id: fId('fe_shelf_n'),
    type: 'shelf',
    x: 0.8,
    z: -39.4,
    w: 6.4,
    d: 0.6,
    h: 2.4,
    rotation: 180,
    finish: { wood: '#2b1d14' }
  });
  addFurn({
    id: fId('fe_shelf_led'),
    type: 'led_strip',
    x: 0.8,
    z: -39.2,
    w: 6.4,
    d: 0.1,
    h: 0.05,
    rotation: 180
  });
  // Display Cabinets on East Wall
  addFurn({
    id: fId('fe_cab_e'),
    type: 'tall_cabinet',
    x: 7.4,
    z: -25.0,
    w: 2.2,
    d: 0.6,
    h: 2.2,
    rotation: 90,
    finish: { wood: '#2b1d14' }
  });
  // Plants
  addFurn({ id: fId('fe_plant_sw'), type: 'plant', x: -4.8, z: -22.0, w: 0.8, d: 0.8, h: 1.3, rotation: 0 });
  addFurn({ id: fId('fe_plant_se'), type: 'plant', x: 6.6, z: -22.0, w: 0.8, d: 0.8, h: 1.3, rotation: 0 });
  // Ceiling spots
  for (const lx of [-4.0, 0.8, 5.5]) {
    for (const lz of [-37.5, -23.0]) {
      addFurn({ id: fId('fe_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
    }
  }

  // -------------------------------------------------------------
  // ZONE 3: BATHROOM 1 & BATHROOM 2
  // -------------------------------------------------------------
  // Bathroom 1: WC, Washbasin, Mirror, Ceiling Lamp
  addFurn({ id: fId('b1_wc'), type: 'wc', x: -15.3, z: 3.6, w: 0.5, d: 0.7, h: 0.8, rotation: 90 });
  addFurn({ id: fId('b1_basin'), type: 'washbasin', x: -15.3, z: 5.7, w: 1.2, d: 0.6, h: 0.85, rotation: 90 });
  addFurn({ id: fId('b1_mirror'), type: 'sideboard', x: -15.8, z: 5.7, w: 1.0, d: 0.1, h: 1.0, rotation: 90 });
  addFurn({ id: fId('b1_light'), type: 'lamp_ceiling', x: -12.5, z: 4.67, w: 0.8, d: 0.8, h: 0.08, rotation: 0 });

  // Bathroom 2: WC, Washbasin, Mirror, Ceiling Lamp
  addFurn({ id: fId('b2_wc'), type: 'wc', x: -15.3, z: 9.6, w: 0.5, d: 0.7, h: 0.8, rotation: 90 });
  addFurn({ id: fId('b2_basin'), type: 'washbasin', x: -15.3, z: 12.2, w: 1.2, d: 0.6, h: 0.85, rotation: 90 });
  addFurn({ id: fId('b2_mirror'), type: 'sideboard', x: -15.8, z: 12.2, w: 1.0, d: 0.1, h: 1.0, rotation: 90 });
  addFurn({ id: fId('b2_light'), type: 'lamp_ceiling', x: -12.5, z: 10.95, w: 0.8, d: 0.8, h: 0.08, rotation: 0 });

  // -------------------------------------------------------------
  // ZONE 4: KITCHEN
  // -------------------------------------------------------------
  // West Wall Lower Cabinets
  addFurn({ id: fId('k_cab1'), type: 'kitchen', x: -22.8, z: 24.5, w: 3.2, d: 0.8, h: 0.92, rotation: 270 });
  addFurn({ id: fId('k_cab2'), type: 'kitchen', x: -22.8, z: 34.0, w: 3.2, d: 0.8, h: 0.92, rotation: 270 });
  // Tall pantry unit
  addFurn({ id: fId('k_tall'), type: 'kitchen_tall', x: -22.7, z: 38.6, w: 1.2, d: 0.8, h: 2.4, rotation: 270 });
  // Sink & Cooktop
  addFurn({ id: fId('k_sink'), type: 'sink', x: -22.8, z: 29.5, w: 2.0, d: 0.8, h: 0.92, rotation: 270 });
  addFurn({ id: fId('k_stove'), type: 'stove', x: -22.8, z: 21.2, w: 0.9, d: 0.8, h: 0.92, rotation: 270 });
  // Central White Marble Island
  addFurn({
    id: fId('k_island'),
    type: 'island',
    x: -16.5,
    z: 28.5,
    w: 3.4,
    d: 1.4,
    h: 0.92,
    rotation: 270,
    finish: { stone: '#fafafa' }
  });
  // Exactly TWO Bar Stools
  addFurn({ id: fId('k_stool1'), type: 'bar_stool', x: -14.8, z: 27.5, w: 0.55, d: 0.55, h: 0.85, rotation: 270 });
  addFurn({ id: fId('k_stool2'), type: 'bar_stool', x: -14.8, z: 29.5, w: 0.55, d: 0.55, h: 0.85, rotation: 270 });
  // Small Round Dining Table
  addFurn({
    id: fId('k_table_round'),
    type: 'table_round',
    x: -16.5,
    z: 36.0,
    w: 2.0,
    d: 2.0,
    h: 0.75,
    rotation: 0
  });
  // 4 Dining Chairs
  addFurn({ id: fId('k_chair_n'), type: 'chair', x: -16.5, z: 34.6, w: 0.55, d: 0.55, h: 0.9, rotation: 180 });
  addFurn({ id: fId('k_chair_s'), type: 'chair', x: -16.5, z: 37.4, w: 0.55, d: 0.55, h: 0.9, rotation: 0 });
  addFurn({ id: fId('k_chair_w'), type: 'chair', x: -17.9, z: 36.0, w: 0.55, d: 0.55, h: 0.9, rotation: 90 });
  addFurn({ id: fId('k_chair_e'), type: 'chair', x: -15.1, z: 36.0, w: 0.55, d: 0.55, h: 0.9, rotation: 270 });
  // Kitchen lighting
  for (const kz of [23.0, 30.0, 37.0]) {
    addFurn({ id: fId('k_light_w'), type: 'lamp_ceiling', x: -21.0, z: kz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
    addFurn({ id: fId('k_light_e'), type: 'lamp_ceiling', x: -12.0, z: kz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
  }

  // -------------------------------------------------------------
  // ZONE 5: MAIN LIVING ROOM (Contemporary Luxury)
  // -------------------------------------------------------------
  // Large Cream U-Shaped Sectional Sofa
  addFurn({
    id: fId('lr_sofa_u'),
    type: 'sofa_u',
    x: 2.5,
    z: -2.5,
    w: 6.2,
    d: 5.4,
    h: 0.85,
    rotation: 270,
    finish: { fabric: '#f6f4ee' }
  });
  // Central Coffee Table with Floral Centerpiece
  addFurn({
    id: fId('lr_coffee_table'),
    type: 'coffee_table',
    x: 2.5,
    z: -2.5,
    w: 1.8,
    d: 1.8,
    h: 0.45,
    rotation: 0,
    finish: { wood: '#332218' }
  });
  // Large Decorative Rug
  addFurn({
    id: fId('lr_rug'),
    type: 'rug',
    x: 2.5,
    z: -2.5,
    w: 7.8,
    d: 7.2,
    h: 0.02
  });
  // Side Tables
  addFurn({ id: fId('lr_side1'), type: 'coffee_table', x: -0.6, z: -5.8, w: 0.7, d: 0.7, h: 0.55, rotation: 0 });
  addFurn({ id: fId('lr_side2'), type: 'coffee_table', x: -0.6, z: 0.8, w: 0.7, d: 0.7, h: 0.55, rotation: 0 });
  // Sideboard / Media console along East wall
  addFurn({
    id: fId('lr_sideboard'),
    type: 'sideboard',
    x: 9.8,
    z: -2.5,
    w: 4.5,
    d: 0.6,
    h: 0.75,
    rotation: 90,
    finish: { wood: '#2b1d14' }
  });
  // Living Room Plants
  addFurn({ id: fId('lr_plant1'), type: 'plant', x: 8.5, z: -17.5, w: 0.9, d: 0.9, h: 1.5, rotation: 0 });
  addFurn({ id: fId('lr_plant2'), type: 'plant', x: 8.5, z: 12.5, w: 0.9, d: 0.9, h: 1.5, rotation: 0 });
  // Perimeter and ceiling spots
  for (const lz of [-15.0, -2.5, 10.0]) {
    addFurn({ id: fId('lr_light_w'), type: 'lamp_ceiling', x: 0.0, z: lz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
    addFurn({ id: fId('lr_light_e'), type: 'lamp_ceiling', x: 6.5, z: lz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
  }

  // -------------------------------------------------------------
  // ZONE 6: BEDROOM (Premium Residential Interior)
  // -------------------------------------------------------------
  // Double Bed with Upholstered Headboard
  addFurn({
    id: fId('br_bed'),
    type: 'bed',
    x: 1.5,
    z: 25.0,
    w: 2.4,
    d: 2.6,
    h: 1.1,
    rotation: 90,
    finish: { fabric: '#f2f0ea', wood: '#2b1d14' }
  });
  // Exactly TWO Bedside Tables
  addFurn({
    id: fId('br_nightstand_1'),
    type: 'nightstand',
    x: 0.2,
    z: 23.0,
    w: 0.7,
    d: 0.6,
    h: 0.55,
    rotation: 90,
    finish: { wood: '#2b1d14' }
  });
  addFurn({
    id: fId('br_nightstand_2'),
    type: 'nightstand',
    x: 0.2,
    z: 27.0,
    w: 0.7,
    d: 0.6,
    h: 0.55,
    rotation: 90,
    finish: { wood: '#2b1d14' }
  });
  // Bedside lamps
  addFurn({ id: fId('br_lamp1'), type: 'lamp_table', x: 0.2, z: 23.0, w: 0.35, d: 0.35, h: 0.45, rotation: 0 });
  addFurn({ id: fId('br_lamp2'), type: 'lamp_table', x: 0.2, z: 27.0, w: 0.35, d: 0.35, h: 0.45, rotation: 0 });
  // Large Decorative Rug
  addFurn({
    id: fId('br_rug'),
    type: 'rug',
    x: 1.8,
    z: 25.0,
    w: 5.2,
    d: 5.6,
    h: 0.02
  });
  // Built-in Wooden Storage along North wall
  addFurn({
    id: fId('br_wardrobe'),
    type: 'wardrobe',
    x: 1.5,
    z: 15.8,
    w: 5.4,
    d: 0.7,
    h: 2.4,
    rotation: 180,
    finish: { wood: '#2b1d14' }
  });
  // Dresser on South wall
  addFurn({
    id: fId('br_dresser'),
    type: 'dresser',
    x: 1.5,
    z: 34.2,
    w: 3.2,
    d: 0.6,
    h: 0.85,
    rotation: 0,
    finish: { wood: '#2b1d14' }
  });
  // Ceiling lights
  addFurn({ id: fId('br_light1'), type: 'lamp_ceiling', x: -1.0, z: 25.0, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
  addFurn({ id: fId('br_light2'), type: 'lamp_ceiling', x: 4.5, z: 25.0, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });

  // -------------------------------------------------------------
  // ZONE 7: WORKING SPACE (Domolux Professional Programming Office)
  // EXACTLY FOUR INDEPENDENT WORKSTATIONS IN TWO ORGANIZED ROWS
  // -------------------------------------------------------------
  // ROW 1: North row (Desks facing North)
  // Workstation 1 (North-West)
  addFurn({
    id: 'ws_desk_1',
    type: 'desk',
    x: -3.2,
    z: 46.8,
    w: 2.2,
    d: 1.1,
    h: 0.75,
    rotation: 180,
    name: 'Workstation 1 — Senior Engineer Desk',
    finish: { wood: '#2d1e15', metal: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_1',
    type: 'office_chair',
    x: -3.2,
    z: 48.0,
    w: 0.85,
    d: 0.85,
    h: 1.1,
    rotation: 0,
    name: 'Workstation 1 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_1',
    type: 'wall_socket',
    x: -3.2,
    z: 46.1,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 0,
    name: 'Workstation 1 — Power Feed'
  });
  addFurn({
    id: 'ws_net_1',
    type: 'wifi_ap',
    x: -3.2,
    z: 46.15,
    w: 0.25,
    d: 0.15,
    h: 0.1,
    rotation: 0,
    name: 'Workstation 1 — High-Speed Data Hub'
  });

  // Workstation 2 (North-East)
  addFurn({
    id: 'ws_desk_2',
    type: 'desk',
    x: 1.6,
    z: 46.8,
    w: 2.2,
    d: 1.1,
    h: 0.75,
    rotation: 180,
    name: 'Workstation 2 — Systems Architect Desk',
    finish: { wood: '#2d1e15', metal: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_2',
    type: 'office_chair',
    x: 1.6,
    z: 48.0,
    w: 0.85,
    d: 0.85,
    h: 1.1,
    rotation: 0,
    name: 'Workstation 2 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_2',
    type: 'wall_socket',
    x: 1.6,
    z: 46.1,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 0,
    name: 'Workstation 2 — Power Feed'
  });
  addFurn({
    id: 'ws_net_2',
    type: 'wifi_ap',
    x: 1.6,
    z: 46.15,
    w: 0.25,
    d: 0.15,
    h: 0.1,
    rotation: 0,
    name: 'Workstation 2 — High-Speed Data Hub'
  });

  // ROW 2: South row (Desks facing South)
  // Workstation 3 (South-West)
  addFurn({
    id: 'ws_desk_3',
    type: 'desk',
    x: -3.2,
    z: 53.8,
    w: 2.2,
    d: 1.1,
    h: 0.75,
    rotation: 0,
    name: 'Workstation 3 — Full-Stack Developer Desk',
    finish: { wood: '#2d1e15', metal: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_3',
    type: 'office_chair',
    x: -3.2,
    z: 52.6,
    w: 0.85,
    d: 0.85,
    h: 1.1,
    rotation: 180,
    name: 'Workstation 3 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_3',
    type: 'wall_socket',
    x: -3.2,
    z: 54.5,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 180,
    name: 'Workstation 3 — Power Feed'
  });
  addFurn({
    id: 'ws_net_3',
    type: 'wifi_ap',
    x: -3.2,
    z: 54.45,
    w: 0.25,
    d: 0.15,
    h: 0.1,
    rotation: 180,
    name: 'Workstation 3 — High-Speed Data Hub'
  });

  // Workstation 4 (South-East)
  addFurn({
    id: 'ws_desk_4',
    type: 'desk',
    x: 1.6,
    z: 53.8,
    w: 2.2,
    d: 1.1,
    h: 0.75,
    rotation: 0,
    name: 'Workstation 4 — DevOps Engineer Desk',
    finish: { wood: '#2d1e15', metal: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_4',
    type: 'office_chair',
    x: 1.6,
    z: 52.6,
    w: 0.85,
    d: 0.85,
    h: 1.1,
    rotation: 180,
    name: 'Workstation 4 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_4',
    type: 'wall_socket',
    x: 1.6,
    z: 54.5,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 180,
    name: 'Workstation 4 — Power Feed'
  });
  addFurn({
    id: 'ws_net_4',
    type: 'wifi_ap',
    x: 1.6,
    z: 54.45,
    w: 0.25,
    d: 0.15,
    h: 0.1,
    rotation: 180,
    name: 'Workstation 4 — High-Speed Data Hub'
  });

  // Central Divider Shelving between the two workstation rows
  addFurn({
    id: 'ws_divider_shelf',
    type: 'shelf',
    x: -0.8,
    z: 50.3,
    w: 1.2,
    d: 0.6,
    h: 1.35,
    rotation: 90,
    name: 'Central Acoustic Divider Étagère',
    finish: { wood: '#2d1e15' }
  });

  // Illuminated Wall-Mounted Storage Unit along North wall
  addFurn({
    id: 'ws_wall_storage',
    type: 'shelf',
    x: -0.8,
    z: 43.8,
    w: 7.2,
    d: 0.6,
    h: 2.4,
    rotation: 180,
    name: 'Illuminated Wall Storage Unit',
    finish: { wood: '#2d1e15' }
  });
  addFurn({
    id: 'ws_shelf_led',
    type: 'led_strip',
    x: -0.8,
    z: 43.6,
    w: 7.2,
    d: 0.1,
    h: 0.05,
    rotation: 180,
    name: 'Storage Cove LED Ambient Backlight'
  });

  // Relaxation Armchair in Southwest corner
  addFurn({
    id: 'ws_lounge_chair',
    type: 'armchair',
    x: -7.2,
    z: 54.2,
    w: 1.1,
    d: 1.0,
    h: 0.88,
    rotation: 45,
    name: 'Engineering Lounge Relaxation Chair',
    finish: { fabric: '#f5f3ee' }
  });
  addFurn({
    id: 'ws_lounge_table',
    type: 'coffee_table',
    x: -6.1,
    z: 55.2,
    w: 0.65,
    d: 0.65,
    h: 0.45,
    rotation: 0,
    name: 'Lounge Drinks Table'
  });

  // Large Designer Rug under workstations
  addFurn({
    id: 'ws_rug',
    type: 'rug',
    x: -0.8,
    z: 50.3,
    w: 8.8,
    d: 10.8,
    h: 0.02,
    name: 'Studio Wool Area Rug'
  });

  // Indoor Plants in corners
  addFurn({ id: 'ws_plant_nw', type: 'plant', x: -7.8, z: 45.2, w: 0.8, d: 0.8, h: 1.4, rotation: 0, name: 'Biophilic Ficus Plant NW' });
  addFurn({ id: 'ws_plant_ne', type: 'plant', x: 6.2, z: 45.2, w: 0.8, d: 0.8, h: 1.4, rotation: 0, name: 'Biophilic Palm Plant NE' });
  addFurn({ id: 'ws_plant_se', type: 'plant', x: 6.2, z: 55.5, w: 0.8, d: 0.8, h: 1.4, rotation: 0, name: 'Biophilic Monstera Plant SE' });

  // Architectural Lighting in Working Space
  for (const lx of [-4.5, -0.8, 4.0]) {
    for (const lz of [46.5, 54.0]) {
      addFurn({ id: fId('ws_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 1.2, d: 0.8, h: 0.08, rotation: 0 });
    }
  }

  // -------------------------------------------------------------
  // ZONE 8: CENTRAL HALLWAY
  // -------------------------------------------------------------
  // Linear Planters along Hallway Wall
  addFurn({ id: fId('hw_plant_1'), type: 'plant', x: -8.4, z: -25.0, w: 0.6, d: 0.6, h: 1.2, rotation: 0 });
  addFurn({ id: fId('hw_plant_2'), type: 'plant', x: -8.4, z: -5.0, w: 0.6, d: 0.6, h: 1.2, rotation: 0 });
  addFurn({ id: fId('hw_plant_3'), type: 'plant', x: -8.4, z: 16.5, w: 0.6, d: 0.6, h: 1.2, rotation: 0 });
  addFurn({ id: fId('hw_plant_4'), type: 'plant', x: -8.4, z: 35.0, w: 0.6, d: 0.6, h: 1.2, rotation: 0 });

  // Recessed Hallway Spine Lighting
  const hallwayZSpine = [-36, -30, -24, -18, -12, -6, 0, 6, 12, 18, 24, 30, 36, 41];
  hallwayZSpine.forEach(hz => {
    addFurn({
      id: fId('hw_light'),
      type: 'lamp_ceiling',
      x: -7.67,
      z: hz,
      w: 1.2,
      d: 0.8,
      h: 0.08,
      rotation: 0
    });
  });

  const furniture = rawFurniture;
  console.log(`Placed ${furniture.length} high-fidelity 3D furniture & architectural objects.`);

  // 5. Assemble Floor & Building Object conforming to BUILDING_SCHEMA
  const floor0 = {
    id: 'floor_jhi339ey',
    name: 'Ground Floor',
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms,
    openings,
    furniture,
    placements: currentSnap.building.floors[0]?.placements || [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: {
      theta: 0,
      phi: 0.05,
      radius: 95,
      target: { x: -2.5, y: 0, z: 0 }
    }
  };

  const updatedBuilding = {
    version: 1,
    floors: [floor0],
    settings: {
      ...(currentSnap.building.settings || {}),
      wall_exterior: 0.25,
      wall_interior: 0.15,
      grid: 0.05,
      start_view: {
        theta: 0.5,
        phi: 0.65,
        radius: 110,
        target: { x: -2.5, y: 0, z: 0 }
      }
    },
    energy: currentSnap.building.energy || {},
    presence: currentSnap.building.presence || [],
    card_templates: currentSnap.building.card_templates || []
  };

  // 6. Perform Spatial Collision & Clearance Audit
  console.log('=== SPATIAL CLEARANCE & COLLISION AUDIT ===');
  let collisions = 0;
  for (let i = 0; i < furniture.length; i++) {
    const fA = furniture[i];
    if (fA.type === 'rug' || fA.type === 'lamp_ceiling' || fA.type === 'led_strip' || fA.type === 'wall_socket' || fA.type === 'wifi_ap' || fA.type === 'tv_wall') continue;
    const obbA = calculateOBBCorners(fA.x, fA.z, fA.w || 1, fA.d || 1, fA.rotation || 0);

    for (let j = i + 1; j < furniture.length; j++) {
      const fB = furniture[j];
      if (fB.type === 'rug' || fB.type === 'lamp_ceiling' || fB.type === 'led_strip' || fB.type === 'wall_socket' || fB.type === 'wifi_ap' || fB.type === 'tv_wall') continue;
      // Allow chair under desk
      if ((fA.type === 'desk' && fB.type === 'office_chair') || (fB.type === 'desk' && fA.type === 'office_chair')) continue;
      // Allow chair under dining table
      if ((fA.type.includes('table') && fB.type === 'chair') || (fB.type.includes('table') && fA.type === 'chair')) continue;
      if ((fA.type === 'island' && fB.type === 'bar_stool') || (fB.type === 'island' && fA.type === 'bar_stool')) continue;
      // Allow coffee table in U-sofa
      if ((fA.type === 'sofa_u' && fB.type === 'coffee_table') || (fB.type === 'sofa_u' && fA.type === 'coffee_table')) continue;
      // Allow table lamp on nightstand
      if ((fA.type === 'nightstand' && fB.type === 'lamp_table') || (fB.type === 'nightstand' && fA.type === 'lamp_table')) continue;

      const obbB = calculateOBBCorners(fB.x, fB.z, fB.w || 1, fB.d || 1, fB.rotation || 0);
      if (checkOBBCollision(obbA, obbB)) {
        console.warn(`[COLLISION] ${fA.id} (${fA.type}) intersects ${fB.id} (${fB.type}) at (${fA.x}, ${fA.z})`);
        collisions++;
      }
    }
  }
  console.log(`Collision check complete: ${collisions} critical collisions detected.`);

  // 7. Verify Working Space Workstations
  const wsDesks = furniture.filter(f => f.id.startsWith('ws_desk_'));
  const wsChairs = furniture.filter(f => f.id.startsWith('ws_chair_'));
  const wsPower = furniture.filter(f => f.id.startsWith('ws_power_'));
  const wsNet = furniture.filter(f => f.id.startsWith('ws_net_'));
  console.log(`Working Space Workstation Audit:`);
  console.log(` - Independent Desks: ${wsDesks.length} / 4`);
  console.log(` - Ergonomic Chairs: ${wsChairs.length} / 4`);
  console.log(` - Power Connectivity: ${wsPower.length} / 4`);
  console.log(` - Network Connectivity: ${wsNet.length} / 4`);
  if (wsDesks.length !== 4) throw new Error('Workstation acceptance failed: must be exactly 4 independent desks!');

  // 8. Save Building to Home Assistant plan "main"
  console.log('Saving reconstructed building to plan "main" (base_revision: ' + currentSnap.revision + ')...');
  const saveRes = await ha.saveBuilding('main', updatedBuilding, currentSnap.revision);
  console.log('SUCCESS! Plan "main" saved with revision:', saveRes.revision);

  // 9. Re-fetch and verify persistence
  console.log('Re-fetching plan "main" from Home Assistant to verify persistence...');
  const verifySnap = await ha.getBuilding('main');
  console.log('Verified persisted plan revision:', verifySnap.revision);
  console.log('Persisted rooms count:', verifySnap.building.floors[0].rooms.length);
  console.log('Persisted openings count:', verifySnap.building.floors[0].openings.length);
  console.log('Persisted furniture count:', verifySnap.building.floors[0].furniture.length);

  ha.close();
  console.log('=== DOMOLUX ARCHITECTURAL RECONSTRUCTION COMPLETED SUCCESSFULLY ===');
}

main().catch(err => {
  console.error('Fatal reconstruction error:', err);
  process.exit(1);
});
