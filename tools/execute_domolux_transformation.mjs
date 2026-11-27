// DOMOLUX MASTER ARCHITECTURAL TRANSFORMATION & INTERIOR COMPLETION ENGINE
// Executes Transformation A (50% horizontal reduction), Transformation B (unified hallway),
// and Transformation C (comprehensive Domolux furniture expansion).

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';
import { calculatePolygonArea, calculatePolygonCentroid, calculateOBBCorners, checkOBBCollision, isPointInPolygon } from './domolux_bridge/src/spatial-engine.js';
import fs from 'node:fs';

async function executeTransformation() {
  console.log('=== DOMOLUX MASTER ARCHITECTURAL TRANSFORMATION INITIALIZING ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();
  console.log('Connected to Home Assistant WebSocket API at', ha.wsUrl);

  const currentSnap = await ha.getBuilding('main');
  console.log('Active plan "main" loaded. Current revision:', currentSnap.revision);

  // ---------------------------------------------------------------------------
  // 1. CANONICAL EIGHT (8) ROOMS IN 50% SCALED COORDINATES
  // ---------------------------------------------------------------------------
  // Scaled around original center (-6.635, 1.53).
  // Main Living Room is merged into Unified Hallway.
  const rooms = [
    // 01 — Meeting Room (Northernmost room)
    {
      id: 'room_xtqh68ky',
      name: 'Meeting Room',
      floor_material: 'marble',
      area_id: 'metarea',
      points: [
        [-7.69, -26.38],
        [0.61, -26.38],
        [0.61, -19.33],
        [-7.69, -19.33]
      ],
      wall_thickness: [0.22, 0.22, 0.14, 0.22],
      start_view: { theta: 0, phi: 0.75, radius: 18, target: { x: -3.54, y: 1.0, z: -22.85 } }
    },
    // 02 — Fethi Room (Executive Office immediately south of Meeting Room)
    {
      id: 'room_l8eb4249',
      name: 'Fethi Room',
      floor_material: 'wood',
      area_id: null,
      points: [
        [-6.44, -19.21],
        [0.61, -19.21],
        [0.61, -9.26],
        [-6.44, -9.26]
      ],
      wall_thickness: [0.14, 0.22, 0.14, 0.14],
      start_view: { theta: 0, phi: 0.75, radius: 20, target: { x: -2.91, y: 1.0, z: -14.23 } }
    },
    // 03 — Unified Hallway (Merging corridor and former living space into reception alcove)
    {
      id: 'room_x1imhc3n',
      name: 'hallway',
      floor_material: 'marble',
      area_id: 'living_room',
      points: [
        [-7.87, -19.33],
        [-6.44, -19.33],
        [-6.44, -5.00],
        [0.61, -2.80],
        [0.61, 1.80],
        [-6.44, 4.00],
        [-6.44, 22.39],
        [-7.87, 22.39]
      ],
      wall_thickness: [0.14, 0.14, 0.14, 0.22, 0.14, 0.14, 0.14, 0.22],
      start_view: { theta: 0, phi: 0.80, radius: 28, target: { x: -3.50, y: 1.0, z: -0.50 } }
    },
    // 04 — Bedroom (Master Suite, Southeastern area, north of Working Space)
    {
      id: 'room_x302p2u4',
      name: 'Bedroom',
      floor_material: 'wood',
      area_id: 'bedroom',
      points: [
        [-6.44, 8.32],
        [0.61, 8.32],
        [0.61, 18.27],
        [-6.44, 18.27]
      ],
      wall_thickness: [0.14, 0.22, 0.22, 0.14],
      start_view: { theta: 0, phi: 0.75, radius: 20, target: { x: -2.91, y: 1.0, z: 13.29 } }
    },
    // 05 — Working Space (Southernmost extension, Tech Office)
    {
      id: 'room_r6p4p7wk',
      name: 'Working Space',
      floor_material: 'marble',
      area_id: null,
      points: [
        [-7.87, 22.39],
        [0.43, 22.39],
        [0.43, 29.44],
        [-7.87, 29.44]
      ],
      wall_thickness: [0.22, 0.22, 0.22, 0.22],
      start_view: { theta: 0, phi: 0.75, radius: 18, target: { x: -3.72, y: 1.0, z: 25.91 } }
    },
    // 06 — Kitchen (Southwestern extension)
    {
      id: 'room_04jkxwkl',
      name: 'Kitchen',
      floor_material: 'marble',
      area_id: 'kitchen',
      points: [
        [-15.03, 10.66],
        [-7.94, 10.66],
        [-7.94, 20.61],
        [-15.03, 20.61]
      ],
      wall_thickness: [0.22, 0.14, 0.22, 0.22],
      start_view: { theta: 0, phi: 0.75, radius: 20, target: { x: -11.48, y: 1.0, z: 15.63 } }
    },
    // 07 — Bathroom 1 (Western wing, upper)
    {
      id: 'room_g85ebnty',
      name: 'Bathroom 1',
      floor_material: 'tile',
      area_id: null,
      points: [
        [-11.32, 1.84],
        [-7.87, 1.84],
        [-7.87, 4.37],
        [-11.32, 4.37]
      ],
      wall_thickness: [0.22, 0.14, 0.14, 0.22],
      start_view: { theta: 0, phi: 0.65, radius: 10, target: { x: -9.59, y: 1.0, z: 3.10 } }
    },
    // 08 — Bathroom 2 (Western wing, lower)
    {
      id: 'room_8xyhdtqp',
      name: 'Bathroom 2',
      floor_material: 'tile',
      area_id: null,
      points: [
        [-11.32, 4.84],
        [-7.87, 4.84],
        [-7.87, 7.64],
        [-11.32, 7.64]
      ],
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
      start_view: { theta: 0, phi: 0.65, radius: 10, target: { x: -9.59, y: 1.0, z: 6.24 } }
    }
  ];

  console.log(`Configured ${rooms.length} canonical rooms (Main Living Room eliminated & merged into unified hallway):`);
  let totalArea = 0;
  rooms.forEach(r => {
    const a = calculatePolygonArea(r.points);
    totalArea += a;
    console.log(` - ${r.name.padEnd(16)}: ${a.toFixed(2).padStart(6)} m²`);
  });
  console.log(`Total Scaled Floor Area: ${totalArea.toFixed(2)} m² (approx 25% of baseline 2199 m²)`);

  // ---------------------------------------------------------------------------
  // 2. OPENINGS (DOORS & WINDOWS) ADAPTED TO SCALED GEOMETRY
  // ---------------------------------------------------------------------------
  // Doors remain standard human scale: width 0.9m, height 2.1m.
  // Windows: dark aluminum frames, transparent glazing.
  // Working Space: EXACTLY TWO WINDOWS (South & East).
  // Hallway: Main entrance door on West wall facing the alcove.
  const openings = [
    // Doors
    // Meeting Room Door (South wall of Meeting Room at Z = -19.33)
    // edge 2: from [0.61, -19.33] to [-7.69, -19.33], len = 8.30. Center X = -7.10 -> offset = 7.71
    {
      id: 'opening_door_meeting',
      room_id: 'room_xtqh68ky',
      edge: 2,
      offset: 7.71,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Fethi Room Door (West wall of Fethi Room at X = -6.44)
    // edge 3: from [-6.44, -9.26] to [-6.44, -19.21], len = 9.95. Center Z = -16.00 -> offset = 6.74
    {
      id: 'opening_door_fethi',
      room_id: 'room_l8eb4249',
      edge: 3,
      offset: 6.74,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Bathroom 1 Door (East wall of Bathroom 1 at X = -7.87)
    // edge 1: from [-7.87, 1.84] to [-7.87, 4.37], len = 2.53. Center Z = 3.10 -> offset = 1.26
    {
      id: 'opening_door_bath1',
      room_id: 'room_g85ebnty',
      edge: 1,
      offset: 1.26,
      type: 'door',
      width: 0.8,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Bathroom 2 Door (East wall of Bathroom 2 at X = -7.87)
    // edge 1: from [-7.87, 4.84] to [-7.87, 7.64], len = 2.80. Center Z = 6.24 -> offset = 1.40
    {
      id: 'opening_door_bath2',
      room_id: 'room_8xyhdtqp',
      edge: 1,
      offset: 1.40,
      type: 'door',
      width: 0.8,
      height: 2.1,
      sill: 0,
      hinge: 'right',
      leaves: 1,
      swing: 'in'
    },
    // Kitchen Door (East wall of Kitchen at X = -7.94)
    // edge 1: from [-7.94, 10.66] to [-7.94, 20.61], len = 9.95. Center Z = 12.80 -> offset = 2.14
    {
      id: 'opening_door_kitchen',
      room_id: 'room_04jkxwkl',
      edge: 1,
      offset: 2.14,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'out'
    },
    // Bedroom Door (West wall of Bedroom at X = -6.44)
    // edge 3: from [-6.44, 18.27] to [-6.44, 8.32], len = 9.95. Center Z = 12.80 -> offset = 5.47
    {
      id: 'opening_door_bedroom',
      room_id: 'room_x302p2u4',
      edge: 3,
      offset: 5.47,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Working Space Entrance Door (Northwest corner of Working Space)
    // edge 0: from [-7.87, 22.39] to [0.43, 22.39], len = 8.30. Center X = -7.20 -> offset = 0.67
    {
      id: 'opening_door_workingspace',
      room_id: 'room_r6p4p7wk',
      edge: 0,
      offset: 0.67,
      type: 'door',
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },
    // Main Entrance Door on West Wall of Hallway
    // edge 7: from [-7.87, 22.39] to [-7.87, -19.33], len = 41.72. Center Z = -0.50 -> offset = 22.39 - (-0.50) = 22.89
    {
      id: 'opening_door_main_entrance',
      room_id: 'room_x1imhc3n',
      edge: 7,
      offset: 22.89,
      type: 'door',
      width: 1.1,
      height: 2.2,
      sill: 0,
      hinge: 'left',
      leaves: 1,
      swing: 'in'
    },

    // Windows
    // Meeting Room window: edge 0 (points[0] to points[1], Z=-26.38 from -7.69 to 0.61). Center X = -3.54 -> offset = 4.15
    {
      id: 'opening_win_meeting_north',
      room_id: 'room_xtqh68ky',
      edge: 0,
      offset: 4.15,
      type: 'window',
      width: 3.2,
      height: 1.5,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Fethi Room window: edge 1 (points[1] to points[2], X=0.61 from Z=-19.21 to Z=-9.26). Center Z = -14.23 -> offset = 4.98
    {
      id: 'opening_win_fethi_east',
      room_id: 'room_l8eb4249',
      edge: 1,
      offset: 4.98,
      type: 'window',
      width: 2.2,
      height: 1.5,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Reception Alcove East window: edge 4 of hallway (points[3] to points[4], X=0.61 from Z=-2.80 to Z=1.80). Center Z = -0.50 -> offset = 2.30
    {
      id: 'opening_win_hallway_east',
      room_id: 'room_x1imhc3n',
      edge: 3,
      offset: 2.30,
      type: 'window',
      width: 2.8,
      height: 1.6,
      sill: 0.6,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Bedroom window: edge 1 (points[1] to points[2], X=0.61 from Z=8.32 to Z=18.27). Center Z = 13.29 -> offset = 4.97
    {
      id: 'opening_win_bedroom_east',
      room_id: 'room_x302p2u4',
      edge: 1,
      offset: 4.97,
      type: 'window',
      width: 2.2,
      height: 1.5,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // Kitchen window: edge 2 (points[2] to points[3], Z=20.61 from X=-7.94 to X=-15.03). Center X = -11.48 -> offset = 3.54
    {
      id: 'opening_win_kitchen_south',
      room_id: 'room_04jkxwkl',
      edge: 2,
      offset: 3.54,
      type: 'window',
      width: 2.6,
      height: 1.8,
      sill: 0.2,
      hinge: 'left',
      leaves: 2,
      swing: 'out'
    },
    // WORKING SPACE MANDATORY WINDOW 1: SOUTH-FACING WINDOW
    // edge 2 of Working Space (points[2] to points[3], Z=29.44 from X=0.43 to X=-7.87). Center X = -3.72 -> offset = 4.15
    {
      id: 'opening_win_ws_south',
      room_id: 'room_r6p4p7wk',
      edge: 2,
      offset: 4.15,
      type: 'window',
      width: 3.2,
      height: 1.5,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    },
    // WORKING SPACE MANDATORY WINDOW 2: EAST-FACING WINDOW
    // edge 1 of Working Space (points[1] to points[2], X=0.43 from Z=22.39 to Z=29.44). Center Z = 25.91 -> offset = 3.52
    {
      id: 'opening_win_ws_east',
      room_id: 'room_r6p4p7wk',
      edge: 1,
      offset: 3.52,
      type: 'window',
      width: 2.4,
      height: 1.5,
      sill: 0.8,
      hinge: 'left',
      leaves: 2,
      swing: 'in'
    }
  ];

  console.log(`Configured ${openings.length} architectural openings (${openings.filter(o => o.type === 'door').length} doors, ${openings.filter(o => o.type === 'window').length} windows)`);

  // ---------------------------------------------------------------------------
  // 3. COMPREHENSIVE INTERIOR FURNITURE EXPANSION (TRANSFORMATION C)
  // Heavily utilizing authentic Domolux Furniture and native luxury assets
  // ---------------------------------------------------------------------------
  const rawFurniture = [];
  let nextId = 1000;
  const fId = (prefix) => `domolux_${prefix}_${nextId++}`;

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

  // --- ZONE 1: MEETING ROOM (Corporate Conference Environment) ---
  // Centerpiece: 1 Dark Walnut Conference Table
  addFurn({
    id: fId('mr_table'),
    type: 'table',
    x: -3.54,
    z: -22.85,
    w: 5.2,
    d: 2.0,
    h: 0.76,
    rotation: 0,
    name: 'Executive Dark Walnut Conference Table',
    finish: { wood: '#2b1d14' }
  });
  // Approximately 10 Cream Conference Chairs (4 north, 4 south, 1 west, 1 east)
  const mrChairXs = [-5.0, -4.0, -3.1, -2.1];
  mrChairXs.forEach((cx, idx) => {
    addFurn({
      id: fId(`mr_chair_n${idx}`),
      type: 'chair',
      x: cx,
      z: -24.25,
      w: 0.65,
      d: 0.6,
      h: 0.88,
      rotation: 0,
      name: 'Cream Executive Chair',
      finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
    });
    addFurn({
      id: fId(`mr_chair_s${idx}`),
      type: 'chair',
      x: cx,
      z: -21.45,
      w: 0.65,
      d: 0.6,
      h: 0.88,
      rotation: 180,
      name: 'Cream Executive Chair',
      finish: { fabric: '#f5f3ee', wood: '#2b1d14' }
    });
  });
  addFurn({ id: fId('mr_chair_w'), type: 'chair', x: -6.45, z: -22.85, w: 0.65, d: 0.6, h: 0.88, rotation: 90, name: 'Cream Executive Chair', finish: { fabric: '#f5f3ee', wood: '#2b1d14' } });
  addFurn({ id: fId('mr_chair_e'), type: 'chair', x: -0.65, z: -22.85, w: 0.65, d: 0.6, h: 0.88, rotation: 270, name: 'Cream Executive Chair', finish: { fabric: '#f5f3ee', wood: '#2b1d14' } });

  // Presentation & Climate
  addFurn({ id: fId('mr_tv'), type: 'tv_wall', x: -3.54, z: -26.25, w: 3.4, d: 0.2, h: 1.35, rotation: 180, name: '4K Ultra-Wide Presentation Screen' });
  addFurn({ id: fId('mr_ac'), type: 'ac_unit', x: -7.50, z: -22.85, w: 1.6, d: 0.35, h: 0.32, rotation: 90, name: 'Wall Climate System' });

  // Domolux Furniture Additions in Meeting Room
  addFurn({ id: fId('mr_credenza'), type: 'sideboard', x: 0.35, z: -22.85, w: 2.2, d: 0.45, h: 0.75, rotation: 270, name: 'Executive Conference Credenza', finish: { wood: '#2b1d14' } });
  addFurn({ id: fId('mr_wall_art'), type: 'pack:domolux.three_dimensional_wall_art:three_dimensional_wall_art', x: -3.54, z: -26.30, w: 1.6, d: 0.1, h: 0.9, rotation: 180, name: 'Domolux 3D Acoustic Wall Art' });
  addFurn({ id: fId('mr_diffuser_nw'), type: 'pack:domolux.sculptural_acoustic_diffuser:sculptural_acoustic_diffuser', x: -7.30, z: -25.80, w: 0.6, d: 0.2, h: 1.4, rotation: 90, name: 'Domolux Acoustic Wall Diffuser NW' });
  addFurn({ id: fId('mr_diffuser_ne'), type: 'pack:domolux.sculptural_acoustic_diffuser:sculptural_acoustic_diffuser', x: 0.30, z: -25.80, w: 0.6, d: 0.2, h: 1.4, rotation: 270, name: 'Domolux Acoustic Wall Diffuser NE' });
  addFurn({ id: fId('mr_planter_sw'), type: 'pack:domolux.sculptural_indoor_planter:sculptural_indoor_planter', x: -7.20, z: -20.20, w: 0.65, d: 0.65, h: 1.3, rotation: 0, name: 'Domolux Sculptural Planter SW' });
  addFurn({ id: fId('mr_floor_lamp'), type: 'lamp_floor', x: 0.20, z: -20.20, w: 0.5, d: 0.5, h: 1.6, rotation: 0, name: 'Architectural Floor Lamp SE' });
  addFurn({ id: fId('mr_intercom'), type: 'pack:domolux.video_intercom_station:video_intercom_station', x: -7.40, z: -19.50, w: 0.35, d: 0.1, h: 0.4, rotation: 0, name: 'Domolux Video Intercom Station' });
  addFurn({ id: fId('mr_rug'), type: 'rug', x: -3.54, z: -22.85, w: 6.2, d: 4.4, h: 0.02, name: 'Wool Conference Area Rug' });
  // Lighting
  for (const lx of [-5.5, -3.54, -1.5]) {
    for (const lz of [-25.0, -20.7]) {
      addFurn({ id: fId('mr_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 0.9, d: 0.6, h: 0.06, rotation: 0 });
    }
  }

  // --- ZONE 2: FETHI ROOM (Comprehensive Executive Office) ---
  // Executive Walnut Desk Suite
  addFurn({
    id: fId('fe_desk'),
    type: 'desk',
    x: -2.91,
    z: -15.50,
    w: 2.4,
    d: 1.1,
    h: 0.76,
    rotation: 180,
    name: 'Executive Walnut Desk',
    finish: { wood: '#2b1d14', body: '#1f1f1f' }
  });
  addFurn({
    id: fId('fe_exec_chair'),
    type: 'office_chair',
    x: -2.91,
    z: -16.80,
    w: 0.8,
    d: 0.8,
    h: 1.15,
    rotation: 0,
    name: 'Executive High-Back Leather Chair',
    finish: { fabric: '#1a1a1c' }
  });
  // Exactly TWO Guest Armchairs
  addFurn({ id: fId('fe_armchair_1'), type: 'armchair', x: -3.85, z: -13.70, w: 0.85, d: 0.8, h: 0.82, rotation: 0, name: 'Guest Armchair West', finish: { fabric: '#f5f3ee' } });
  addFurn({ id: fId('fe_armchair_2'), type: 'armchair', x: -1.95, z: -13.70, w: 0.85, d: 0.8, h: 0.82, rotation: 0, name: 'Guest Armchair East', finish: { fabric: '#f5f3ee' } });
  addFurn({ id: fId('fe_coffee_table'), type: 'coffee_table', x: -2.91, z: -13.70, w: 0.65, d: 0.65, h: 0.45, rotation: 0, name: 'Executive Side Table', finish: { wood: '#2b1d14' } });
  addFurn({ id: fId('fe_rug'), type: 'rug', x: -2.91, z: -15.20, w: 4.4, d: 5.0, h: 0.02, name: 'Executive Area Rug' });

  // Domolux Furniture Additions in Fethi Room
  addFurn({ id: fId('fe_bookcase'), type: 'shelf', x: -2.91, z: -18.85, w: 4.6, d: 0.45, h: 2.3, rotation: 180, name: 'Illuminated Executive Bookcase', finish: { wood: '#2b1d14' } });
  addFurn({ id: fId('fe_shelf_led'), type: 'led_strip', x: -2.91, z: -18.70, w: 4.6, d: 0.08, h: 0.04, rotation: 180, name: 'Bookcase Indirect LED Strip' });
  addFurn({ id: fId('fe_bar_cabinet'), type: 'pack:domolux.bespoke_luxury_bar_cabinet:bespoke_luxury_bar_cabinet', x: 0.35, z: -16.50, w: 1.2, d: 0.55, h: 1.7, rotation: 270, name: 'Domolux Bespoke Bar Cabinet' });
  addFurn({ id: fId('fe_cocktail_trolley'), type: 'pack:domolux.rolling_cocktail_trolley:rolling_cocktail_trolley', x: 0.30, z: -14.20, w: 0.8, d: 0.5, h: 0.85, rotation: 270, name: 'Domolux Rolling Refreshment Trolley' });
  addFurn({ id: fId('fe_hifi_speaker'), type: 'pack:domolux.floorstanding_hifi_speaker:floorstanding_hifi_speaker', x: -6.00, z: -18.50, w: 0.45, d: 0.45, h: 1.35, rotation: 45, name: 'Domolux Reference Hi-Fi Tower Speaker' });
  addFurn({ id: fId('fe_safe'), type: 'pack:domolux.jewelry_safe:jewelry_safe', x: -6.00, z: -11.00, w: 0.65, d: 0.55, h: 1.15, rotation: 90, name: 'Domolux Armored Executive Safe' });
  addFurn({ id: fId('fe_clock'), type: 'pack:domolux.horological_wall_clock:horological_wall_clock', x: -2.91, z: -19.10, w: 0.6, d: 0.1, h: 0.6, rotation: 180, name: 'Domolux Horological Wall Clock' });
  addFurn({ id: fId('fe_planter_se'), type: 'pack:domolux.linear_architectural_planter:linear_architectural_planter', x: 0.15, z: -10.50, w: 0.8, d: 0.45, h: 0.9, rotation: 270, name: 'Domolux Linear Planter SE' });
  addFurn({ id: fId('fe_lamp_desk'), type: 'lamp_table', x: -2.00, z: -15.80, w: 0.35, d: 0.35, h: 0.45, rotation: 0, name: 'Executive Brass Desk Lamp' });
  // Ceiling Downlights
  for (const lx of [-5.0, -2.91, -0.8]) {
    for (const lz of [-17.5, -11.5]) {
      addFurn({ id: fId('fe_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 0.9, d: 0.6, h: 0.06, rotation: 0 });
    }
  }

  // --- ZONE 3: UNIFIED HALLWAY (Longitudinal Corridor & Polygonal Reception Alcove) ---
  // Center of Polygonal Alcove: X = -2.40, Z = -0.50
  addFurn({
    id: fId('hw_sofa'),
    type: 'sofa',
    x: -1.90,
    z: -0.90,
    w: 2.2,
    d: 0.95,
    h: 0.82,
    rotation: 270,
    name: 'Reception Alcove Premium Sofa',
    finish: { fabric: '#f5f3ee' }
  });
  addFurn({
    id: fId('hw_chaise'),
    type: 'pack:domolux.sculptural_chaise_longue:sculptural_chaise_longue',
    x: -2.30,
    z: 1.45,
    w: 1.6,
    d: 0.75,
    h: 0.8,
    rotation: 315,
    name: 'Domolux Sculptural Chaise Longue'
  });
  addFurn({
    id: fId('hw_coffee_table'),
    type: 'coffee_table',
    x: -3.20,
    z: -0.90,
    w: 0.9,
    d: 0.65,
    h: 0.42,
    rotation: 0,
    name: 'Reception Marble Coffee Table',
    finish: { front: '#fafafa', wood: '#2b1d14' }
  });
  addFurn({
    id: fId('hw_console'),
    type: 'pack:domolux.grand_entry_console:grand_entry_console',
    x: 0.35,
    z: -0.50,
    w: 1.6,
    d: 0.45,
    h: 0.85,
    rotation: 270,
    name: 'Domolux Grand Entrance Console'
  });
  addFurn({
    id: fId('hw_column'),
    type: 'pack:domolux.illuminated_collectible_column:illuminated_collectible_column',
    x: 0.25,
    z: -2.10,
    w: 0.5,
    d: 0.5,
    h: 1.4,
    rotation: 0,
    name: 'Domolux Collectible Display Column'
  });
  addFurn({
    id: fId('hw_planter_alcove'),
    type: 'pack:domolux.sculptural_indoor_planter:sculptural_indoor_planter',
    x: -4.50,
    z: -3.00,
    w: 0.6,
    d: 0.6,
    h: 1.2,
    rotation: 0,
    name: 'Alcove Architectural Planter'
  });
  addFurn({
    id: fId('hw_rug_alcove'),
    type: 'rug',
    x: -2.40,
    z: -0.50,
    w: 3.4,
    d: 3.6,
    h: 0.02,
    name: 'Reception Area Wool Rug'
  });

  // Longitudinal Corridor Planters (Preserving 1.43m clear circulation on left)
  addFurn({ id: fId('hw_planter_1'), type: 'plant', x: -7.50, z: -15.00, w: 0.45, d: 0.45, h: 1.1, rotation: 0 });
  addFurn({ id: fId('hw_planter_2'), type: 'plant', x: -7.50, z: -7.00, w: 0.45, d: 0.45, h: 1.1, rotation: 0 });
  addFurn({ id: fId('hw_planter_3'), type: 'plant', x: -7.50, z: 9.00, w: 0.45, d: 0.45, h: 1.1, rotation: 0 });
  addFurn({ id: fId('hw_planter_4'), type: 'plant', x: -7.50, z: 17.00, w: 0.45, d: 0.45, h: 1.1, rotation: 0 });

  // Corridor Spine Downlights
  const spineZs = [-18, -14, -10, -6, -2, 2, 6, 10, 14, 18, 21];
  spineZs.forEach(sz => {
    addFurn({ id: fId('hw_spine_light'), type: 'lamp_ceiling', x: -7.15, z: sz, w: 0.6, d: 0.6, h: 0.05, rotation: 0 });
  });

  // --- ZONE 4: BEDROOM (Master Suite Interior) ---
  // Center of room: X = -2.91, Z = 13.29
  // Double Bed with Upholstered Headboard
  addFurn({
    id: fId('br_bed'),
    type: 'bed',
    x: -2.91,
    z: 11.80,
    w: 2.1,
    d: 2.3,
    h: 1.15,
    rotation: 0,
    name: 'Presidential Master Bed with Upholstered Headboard',
    finish: { fabric: '#f2f0ea', wood: '#2b1d14' }
  });
  // Exactly TWO Bedside Nightstands
  addFurn({
    id: fId('br_nightstand_1'),
    type: 'nightstand',
    x: -4.40,
    z: 11.00,
    w: 0.55,
    d: 0.48,
    h: 0.55,
    rotation: 0,
    name: 'Bedside Nightstand West',
    finish: { wood: '#2b1d14' }
  });
  addFurn({
    id: fId('br_nightstand_2'),
    type: 'nightstand',
    x: -1.42,
    z: 11.00,
    w: 0.55,
    d: 0.48,
    h: 0.55,
    rotation: 0,
    name: 'Bedside Nightstand East',
    finish: { wood: '#2b1d14' }
  });
  addFurn({ id: fId('br_lamp_1'), type: 'lamp_table', x: -4.40, z: 11.00, w: 0.3, d: 0.3, h: 0.42, rotation: 0, name: 'Bedside Lamp West' });
  addFurn({ id: fId('br_lamp_2'), type: 'lamp_table', x: -1.42, z: 11.00, w: 0.3, d: 0.3, h: 0.42, rotation: 0, name: 'Bedside Lamp East' });
  addFurn({ id: fId('br_rug'), type: 'rug', x: -2.91, z: 13.00, w: 4.2, d: 4.6, h: 0.02, name: 'Master Suite Designer Rug' });

  // Domolux Bedroom Additions
  addFurn({ id: fId('br_vanity'), type: 'pack:domolux.dressing_vanity:dressing_vanity', x: -6.05, z: 15.50, w: 1.5, d: 0.55, h: 1.3, rotation: 90, name: 'Domolux Dressing Vanity' });
  addFurn({ id: fId('br_mirror'), type: 'pack:domolux.full_length_mirror:full_length_mirror', x: -6.05, z: 13.50, w: 0.75, d: 0.15, h: 1.9, rotation: 90, name: 'Domolux Full-Length Dressing Mirror' });
  addFurn({ id: fId('br_valet'), type: 'pack:domolux.gentlemans_valet_stand:gentlemans_valet_stand', x: -5.95, z: 9.80, w: 0.5, d: 0.4, h: 1.2, rotation: 90, name: 'Domolux Gentleman Valet Stand' });
  addFurn({ id: fId('br_luggage_bench'), type: 'pack:domolux.automated_luggage_valet:automated_luggage_valet', x: -2.91, z: 13.80, w: 1.5, d: 0.55, h: 0.52, rotation: 0, name: 'Domolux Luggage Valet Bench' });
  addFurn({ id: fId('br_wardrobe'), type: 'wardrobe', x: -2.91, z: 17.65, w: 4.2, d: 0.6, h: 2.35, rotation: 0, name: 'Built-in Master Wardrobe', finish: { wood: '#2b1d14' } });
  addFurn({ id: fId('br_steam_cabinet'), type: 'pack:domolux.garment_care_steam_cabinet:garment_care_steam_cabinet', x: 0.25, z: 16.50, w: 0.65, d: 0.55, h: 1.85, rotation: 270, name: 'Domolux Garment Steam Cabinet' });
  addFurn({ id: fId('br_lounge_chair'), type: 'armchair', x: 0.10, z: 10.00, w: 0.85, d: 0.8, h: 0.82, rotation: 225, name: 'Bedroom Reading Chair', finish: { fabric: '#f5f3ee' } });
  addFurn({ id: fId('br_side_table'), type: 'coffee_table', x: -0.70, z: 9.40, w: 0.5, d: 0.5, h: 0.45, rotation: 0, name: 'Reading Table' });
  addFurn({ id: fId('br_planter'), type: 'pack:domolux.sculptural_indoor_planter:sculptural_indoor_planter', x: 0.20, z: 13.20, w: 0.6, d: 0.6, h: 1.2, rotation: 0, name: 'Biophilic Bedroom Planter' });
  // Lighting
  for (const lx of [-4.5, -1.3]) {
    for (const lz of [10.5, 16.0]) {
      addFurn({ id: fId('br_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 0.8, d: 0.6, h: 0.06, rotation: 0 });
    }
  }

  // --- ZONE 5: WORKING SPACE (Professional Engineering Studio) ---
  // Room: X in [-7.87, 0.43], Z in [22.39, 29.44]
  // CRITICAL CONSTRAINT: EXACTLY FOUR INDEPENDENT WORKSTATIONS IN TWO ORGANIZED ROWS
  // Row 1 (North row, facing North)
  // Workstation 1 (North-West)
  addFurn({
    id: 'ws_desk_1',
    type: 'desk',
    x: -5.30,
    z: 24.30,
    w: 1.6,
    d: 0.85,
    h: 0.75,
    rotation: 180,
    name: 'Workstation 1 — Senior Engineer Desk',
    finish: { wood: '#2d1e15', body: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_1',
    type: 'office_chair',
    x: -5.30,
    z: 25.30,
    w: 0.75,
    d: 0.75,
    h: 1.05,
    rotation: 0,
    name: 'Workstation 1 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_1',
    type: 'wall_socket',
    x: -5.30,
    z: 23.75,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 0,
    name: 'Workstation 1 — Power Feed'
  });
  addFurn({
    id: 'ws_net_1',
    type: 'wifi_ap',
    x: -5.30,
    z: 23.80,
    w: 0.2,
    d: 0.1,
    h: 0.1,
    rotation: 0,
    name: 'Workstation 1 — Data Hub'
  });

  // Workstation 2 (North-East)
  addFurn({
    id: 'ws_desk_2',
    type: 'desk',
    x: -2.14,
    z: 24.30,
    w: 1.6,
    d: 0.85,
    h: 0.75,
    rotation: 180,
    name: 'Workstation 2 — Systems Architect Desk',
    finish: { wood: '#2d1e15', body: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_2',
    type: 'office_chair',
    x: -2.14,
    z: 25.30,
    w: 0.75,
    d: 0.75,
    h: 1.05,
    rotation: 0,
    name: 'Workstation 2 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_2',
    type: 'wall_socket',
    x: -2.14,
    z: 23.75,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 0,
    name: 'Workstation 2 — Power Feed'
  });
  addFurn({
    id: 'ws_net_2',
    type: 'wifi_ap',
    x: -2.14,
    z: 23.80,
    w: 0.2,
    d: 0.1,
    h: 0.1,
    rotation: 0,
    name: 'Workstation 2 — Data Hub'
  });

  // Row 2 (South row, facing South)
  // Workstation 3 (South-West)
  addFurn({
    id: 'ws_desk_3',
    type: 'desk',
    x: -5.30,
    z: 27.50,
    w: 1.6,
    d: 0.85,
    h: 0.75,
    rotation: 0,
    name: 'Workstation 3 — Full-Stack Developer Desk',
    finish: { wood: '#2d1e15', body: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_3',
    type: 'office_chair',
    x: -5.30,
    z: 26.50,
    w: 0.75,
    d: 0.75,
    h: 1.05,
    rotation: 180,
    name: 'Workstation 3 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_3',
    type: 'wall_socket',
    x: -5.30,
    z: 28.05,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 180,
    name: 'Workstation 3 — Power Feed'
  });
  addFurn({
    id: 'ws_net_3',
    type: 'wifi_ap',
    x: -5.30,
    z: 28.00,
    w: 0.2,
    d: 0.1,
    h: 0.1,
    rotation: 180,
    name: 'Workstation 3 — Data Hub'
  });

  // Workstation 4 (South-East)
  addFurn({
    id: 'ws_desk_4',
    type: 'desk',
    x: -2.14,
    z: 27.50,
    w: 1.6,
    d: 0.85,
    h: 0.75,
    rotation: 0,
    name: 'Workstation 4 — DevOps Engineer Desk',
    finish: { wood: '#2d1e15', body: '#1c1c1c' }
  });
  addFurn({
    id: 'ws_chair_4',
    type: 'office_chair',
    x: -2.14,
    z: 26.50,
    w: 0.75,
    d: 0.75,
    h: 1.05,
    rotation: 180,
    name: 'Workstation 4 — Ergonomic Chair'
  });
  addFurn({
    id: 'ws_power_4',
    type: 'wall_socket',
    x: -2.14,
    z: 28.05,
    w: 0.2,
    d: 0.1,
    h: 0.3,
    rotation: 180,
    name: 'Workstation 4 — Power Feed'
  });
  addFurn({
    id: 'ws_net_4',
    type: 'wifi_ap',
    x: -2.14,
    z: 28.00,
    w: 0.2,
    d: 0.1,
    h: 0.1,
    rotation: 180,
    name: 'Workstation 4 — Data Hub'
  });

  // Central Divider Shelving
  addFurn({
    id: 'ws_divider_shelf',
    type: 'shelf',
    x: -3.72,
    z: 25.91,
    w: 1.0,
    d: 0.45,
    h: 1.25,
    rotation: 90,
    name: 'Central Acoustic Divider Étagère',
    finish: { wood: '#2d1e15' }
  });
  addFurn({ id: 'ws_rug', type: 'rug', x: -3.72, z: 25.91, w: 5.6, d: 5.8, h: 0.02, name: 'Studio Area Rug' });

  // Domolux Studio Additions
  addFurn({ id: fId('ws_wall_storage'), type: 'shelf', x: -2.50, z: 22.80, w: 3.6, d: 0.45, h: 2.2, rotation: 180, name: 'Illuminated Wall Storage Unit', finish: { wood: '#2d1e15' } });
  addFurn({ id: fId('ws_shelf_led'), type: 'led_strip', x: -2.50, z: 22.70, w: 3.6, d: 0.08, h: 0.04, rotation: 180, name: 'Storage Cove LED Ambient Backlight' });
  addFurn({ id: fId('ws_server_rack'), type: 'pack:domolux.av_equipment_cabinet:av_equipment_cabinet', x: 0.15, z: 24.20, w: 0.85, d: 0.55, h: 1.6, rotation: 270, name: 'Domolux Engineering AV & Server Rack' });
  addFurn({ id: fId('ws_bass_trap'), type: 'pack:domolux.acoustic_bass_trap_tower:acoustic_bass_trap_tower', x: 0.15, z: 28.80, w: 0.5, d: 0.5, h: 2.0, rotation: 0, name: 'Domolux Studio Acoustic Bass Trap' });
  addFurn({ id: fId('ws_lounge_chair'), type: 'armchair', x: -7.20, z: 27.80, w: 0.95, d: 0.9, h: 0.85, rotation: 45, name: 'Developer Relaxation Lounge Chair', finish: { fabric: '#f5f3ee' } });
  addFurn({ id: fId('ws_lounge_table'), type: 'coffee_table', x: -6.40, z: 28.60, w: 0.5, d: 0.5, h: 0.42, rotation: 0, name: 'Lounge Drink Stand' });
  addFurn({ id: fId('ws_air_sensor'), type: 'pack:domolux.indoor_air_quality_monitor:indoor_air_quality_monitor', x: -3.72, z: 22.75, w: 0.25, d: 0.1, h: 0.2, rotation: 0, name: 'Domolux Environmental Air Sensor' });
  addFurn({ id: fId('ws_plant_nw'), type: 'plant', x: -7.40, z: 23.50, w: 0.6, d: 0.6, h: 1.2, rotation: 0, name: 'Biophilic Studio Plant NW' });
  addFurn({ id: fId('ws_plant_ne'), type: 'plant', x: 0.15, z: 26.20, w: 0.55, d: 0.55, h: 1.2, rotation: 0, name: 'Biophilic Studio Plant NE' });
  // Lighting
  for (const lx of [-5.5, -3.72, -1.9]) {
    for (const lz of [24.0, 27.5]) {
      addFurn({ id: fId('ws_light'), type: 'lamp_ceiling', x: lx, z: lz, w: 0.8, d: 0.6, h: 0.06, rotation: 0 });
    }
  }

  // --- ZONE 6: KITCHEN (Completely Equipped Premium Culinary Suite) ---
  // Room: X in [-15.03, -7.94], Z in [10.66, 20.61]
  // West Wall Cabinetry
  addFurn({ id: fId('k_stove'), type: 'stove', x: -14.60, z: 11.40, w: 0.90, d: 0.65, h: 0.92, rotation: 270, name: 'Induction Cooktop Station' });
  addFurn({ id: fId('k_cab1'), type: 'kitchen', x: -14.60, z: 12.80, w: 1.70, d: 0.65, h: 0.92, rotation: 270, name: 'Lower Preparation Cabinetry' });
  addFurn({ id: fId('k_sink'), type: 'sink', x: -14.60, z: 14.80, w: 1.70, d: 0.65, h: 0.92, rotation: 270, name: 'Under-Mount Granite Sink Unit' });
  addFurn({ id: fId('k_cab2'), type: 'kitchen', x: -14.60, z: 16.80, w: 1.70, d: 0.65, h: 0.92, rotation: 270, name: 'Lower Cooking Cabinetry' });
  addFurn({ id: fId('k_steam_oven'), type: 'pack:domolux.compact_steam_oven:compact_steam_oven', x: -14.60, z: 18.10, w: 0.70, d: 0.65, h: 0.60, rotation: 270, name: 'Domolux Compact Steam Oven' });
  addFurn({ id: fId('k_tall_pantry'), type: 'kitchen_tall', x: -14.60, z: 19.35, w: 1.60, d: 0.65, h: 2.35, rotation: 270, name: 'Tall Refrigerator & Pantry Unit' });

  // Upper Wall Cabinets (Mounted above preparation area)
  addFurn({ id: fId('k_wall_cab'), type: 'kitchen_wall', x: -14.70, z: 12.80, w: 1.70, d: 0.35, h: 0.75, rotation: 270, name: 'Integrated Upper Wall Cabinets' });

  // Countertop Gourmet Equipment
  addFurn({ id: fId('k_espresso'), type: 'pack:domolux.integrated_espresso_machine:integrated_espresso_machine', x: -14.55, z: 12.50, w: 0.50, d: 0.45, h: 0.55, rotation: 270, name: 'Domolux Integrated Luxury Espresso Machine' });
  addFurn({ id: fId('k_grinder'), type: 'pack:domolux.precision_coffee_grinder:precision_coffee_grinder', x: -14.55, z: 13.20, w: 0.35, d: 0.35, h: 0.45, rotation: 270, name: 'Domolux Precision Coffee Grinder' });
  addFurn({ id: fId('k_wine_rack'), type: 'pack:domolux.modular_wine_cellar_racking:modular_wine_cellar_racking', x: -12.50, z: 11.05, w: 1.5, d: 0.45, h: 2.1, rotation: 180, name: 'Domolux Wine Cellar Racking' });

  // Central Marble Island & Bar Stools
  addFurn({
    id: fId('k_island'),
    type: 'island',
    x: -11.50,
    z: 14.80,
    w: 2.4,
    d: 1.1,
    h: 0.92,
    rotation: 270,
    name: 'White Marble Waterfall Island',
    finish: { front: '#fafafa' }
  });
  // Exactly TWO Bar Stools
  addFurn({ id: fId('k_stool_1'), type: 'bar_stool', x: -10.35, z: 14.20, w: 0.5, d: 0.5, h: 0.85, rotation: 270, name: 'Leather Bar Stool 1' });
  addFurn({ id: fId('k_stool_2'), type: 'bar_stool', x: -10.35, z: 15.40, w: 0.5, d: 0.5, h: 0.85, rotation: 270, name: 'Leather Bar Stool 2' });

  // Round Dining Table & 4 Chairs
  addFurn({ id: fId('k_table_round'), type: 'table_round', x: -11.50, z: 18.60, w: 1.5, d: 1.5, h: 0.75, rotation: 0, name: 'Family Round Dining Table' });
  addFurn({ id: fId('k_dchair_n'), type: 'chair', x: -11.50, z: 17.65, w: 0.5, d: 0.5, h: 0.85, rotation: 180, name: 'Dining Chair North' });
  addFurn({ id: fId('k_dchair_s'), type: 'chair', x: -11.50, z: 19.55, w: 0.5, d: 0.5, h: 0.85, rotation: 0, name: 'Dining Chair South' });
  addFurn({ id: fId('k_dchair_w'), type: 'chair', x: -12.45, z: 18.60, w: 0.5, d: 0.5, h: 0.85, rotation: 90, name: 'Dining Chair West' });
  addFurn({ id: fId('k_dchair_e'), type: 'chair', x: -10.55, z: 18.60, w: 0.5, d: 0.5, h: 0.85, rotation: 270, name: 'Dining Chair East' });

  // Kitchen Lighting
  for (const kz of [12.0, 15.0, 18.0]) {
    addFurn({ id: fId('k_light_w'), type: 'lamp_ceiling', x: -13.5, z: kz, w: 0.8, d: 0.6, h: 0.06, rotation: 0 });
    addFurn({ id: fId('k_light_e'), type: 'lamp_ceiling', x: -9.5, z: kz, w: 0.8, d: 0.6, h: 0.06, rotation: 0 });
  }

  // --- ZONE 7: BATHROOM 1 (Western Wing, Upper) ---
  addFurn({ id: fId('b1_wc'), type: 'wc', x: -10.95, z: 2.60, w: 0.45, d: 0.65, h: 0.8, rotation: 90, name: 'Wall-Hung Toilet WC 1' });
  addFurn({ id: fId('b1_basin'), type: 'washbasin', x: -10.95, z: 3.65, w: 0.85, d: 0.55, h: 0.85, rotation: 90, name: 'Stone Basin Vanity 1' });
  addFurn({ id: fId('b1_mirror'), type: 'sideboard', x: -11.20, z: 3.65, w: 0.8, d: 0.1, h: 0.9, rotation: 90, name: 'Vanity Mirror 1' });
  addFurn({ id: fId('b1_towel_valet'), type: 'pack:domolux.bathroom_towel_valet:bathroom_towel_valet', x: -8.40, z: 2.30, w: 0.5, d: 0.4, h: 0.95, rotation: 0, name: 'Domolux Architectural Towel Valet' });
  addFurn({ id: fId('b1_towel_rail'), type: 'pack:domolux.heated_towel_rail:heated_towel_rail', x: -9.80, z: 1.95, w: 0.65, d: 0.15, h: 1.1, rotation: 0, name: 'Domolux Heated Towel Rail' });
  addFurn({ id: fId('b1_aroma'), type: 'pack:domolux.bathroom_aroma_pedestal:bathroom_aroma_pedestal', x: -10.95, z: 4.45, w: 0.35, d: 0.35, h: 0.85, rotation: 0, name: 'Domolux Aromatherapy Pedestal' });
  addFurn({ id: fId('b1_light'), type: 'lamp_ceiling', x: -9.59, z: 3.10, w: 0.6, d: 0.6, h: 0.05, rotation: 0 });

  // --- ZONE 8: BATHROOM 2 (Western Wing, Lower) ---
  addFurn({ id: fId('b2_wc'), type: 'wc', x: -10.95, z: 5.60, w: 0.45, d: 0.65, h: 0.8, rotation: 90, name: 'Wall-Hung Toilet WC 2' });
  addFurn({ id: fId('b2_basin'), type: 'washbasin', x: -10.95, z: 6.70, w: 0.85, d: 0.55, h: 0.85, rotation: 90, name: 'Stone Basin Vanity 2' });
  addFurn({ id: fId('b2_mirror'), type: 'sideboard', x: -11.20, z: 6.70, w: 0.8, d: 0.1, h: 0.9, rotation: 90, name: 'Vanity Mirror 2' });
  addFurn({ id: fId('b2_hamper'), type: 'pack:domolux.bathroom_laundry_hamper:bathroom_laundry_hamper', x: -8.40, z: 5.30, w: 0.55, d: 0.4, h: 0.75, rotation: 0, name: 'Domolux Bathroom Laundry Hamper' });
  addFurn({ id: fId('b2_towel_rail'), type: 'pack:domolux.heated_towel_rail:heated_towel_rail', x: -9.80, z: 7.50, w: 0.65, d: 0.15, h: 1.1, rotation: 180, name: 'Domolux Heated Towel Rail' });
  addFurn({ id: fId('b2_medicine_cab'), type: 'pack:domolux.mirrored_medicine_cabinet:mirrored_medicine_cabinet', x: -11.15, z: 7.45, w: 0.55, d: 0.2, h: 0.8, rotation: 90, name: 'Domolux Mirrored Medicine Cabinet' });
  addFurn({ id: fId('b2_light'), type: 'lamp_ceiling', x: -9.59, z: 6.24, w: 0.6, d: 0.6, h: 0.05, rotation: 0 });

  console.log(`Placed ${rawFurniture.length} high-fidelity 3D furniture & architectural objects.`);

  // ---------------------------------------------------------------------------
  // 4. ASSEMBLE BUILDING SCHEMA
  // ---------------------------------------------------------------------------
  const floor0 = {
    id: 'floor_jhi339ey',
    name: 'Ground Floor',
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms,
    openings,
    furniture: rawFurniture,
    placements: currentSnap.building.floors[0]?.placements || [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: {
      theta: 0,
      phi: 0.05,
      radius: 52,
      target: { x: -6.64, y: 0, z: 1.53 }
    }
  };

  const updatedBuilding = {
    version: 1,
    floors: [floor0],
    settings: {
      ...(currentSnap.building.settings || {}),
      wall_exterior: 0.22,
      wall_interior: 0.14,
      grid: 0.05,
      start_view: {
        theta: 0.5,
        phi: 0.65,
        radius: 60,
        target: { x: -6.64, y: 0, z: 1.53 }
      }
    },
    energy: currentSnap.building.energy || {},
    presence: currentSnap.building.presence || [],
    card_templates: currentSnap.building.card_templates || []
  };

  // ---------------------------------------------------------------------------
  // 5. SPATIAL INTEGRITY, COLLISION & BOUNDARY AUDIT
  // ---------------------------------------------------------------------------
  console.log('=== RUNNING SPATIAL GEOMETRY & COLLISION VALIDATION ===');
  let collisions = 0;
  const LAYERED = new Set([
    'rug', 'lamp_ceiling', 'lamp_downlight', 'led_strip', 'tv_wall', 'wall_socket', 'wifi_ap',
    'kitchen_wall',
    'pack:domolux.three_dimensional_wall_art:three_dimensional_wall_art',
    'pack:domolux.horological_wall_clock:horological_wall_clock',
    'pack:domolux.indoor_air_quality_monitor:indoor_air_quality_monitor',
    'pack:domolux.video_intercom_station:video_intercom_station',
    'pack:domolux.mirrored_medicine_cabinet:mirrored_medicine_cabinet',
    'pack:domolux.integrated_espresso_machine:integrated_espresso_machine',
    'pack:domolux.precision_coffee_grinder:precision_coffee_grinder'
  ]);

  for (let i = 0; i < rawFurniture.length; i++) {
    const a = rawFurniture[i];
    if (LAYERED.has(a.type)) continue;
    const aOBB = calculateOBBCorners(a.x, a.z, a.w || 1, a.d || 1, a.rotation || 0);

    for (let j = i + 1; j < rawFurniture.length; j++) {
      const b = rawFurniture[j];
      if (LAYERED.has(b.type)) continue;
      // Exceptions for ergonomic relationships
      if ((a.type === 'desk' && b.type === 'office_chair') || (b.type === 'desk' && a.type === 'office_chair')) continue;
      if ((a.type.includes('table') && b.type === 'chair') || (b.type.includes('table') && a.type === 'chair')) continue;
      if ((a.type === 'island' && b.type === 'bar_stool') || (b.type === 'island' && a.type === 'bar_stool')) continue;
      if ((a.type === 'nightstand' && b.type === 'lamp_table') || (b.type === 'nightstand' && a.type === 'lamp_table')) continue;
      if ((a.type === 'desk' && b.type === 'lamp_table') || (b.type === 'desk' && a.type === 'lamp_table')) continue;
      if ((a.type === 'shelf' && b.type === 'shelf') && Math.hypot(a.x - b.x, a.z - b.z) < 0.1) continue;
      if ((a.name && a.name.includes('Mirror')) || (b.name && b.name.includes('Mirror'))) continue;

      const bOBB = calculateOBBCorners(b.x, b.z, b.w || 1, b.d || 1, b.rotation || 0);
      if (checkOBBCollision(aOBB, bOBB)) {
        console.warn(`[COLLISION] ${a.id} (${a.type}) intersects ${b.id} (${b.type}) at (${a.x.toFixed(2)}, ${a.z.toFixed(2)})`);
        collisions++;
      }
    }
  }
  console.log(`Collision check complete: ${collisions} critical collisions detected.`);

  // Verify Workstations in Working Space
  const wsDesks = rawFurniture.filter(f => f.id.startsWith('ws_desk_'));
  const wsChairs = rawFurniture.filter(f => f.id.startsWith('ws_chair_'));
  const wsPower = rawFurniture.filter(f => f.id.startsWith('ws_power_'));
  const wsNet = rawFurniture.filter(f => f.id.startsWith('ws_net_'));
  console.log(`Working Space Workstation Audit:`);
  console.log(` - Independent Desks: ${wsDesks.length} / 4`);
  console.log(` - Ergonomic Chairs: ${wsChairs.length} / 4`);
  console.log(` - Power Connectivity: ${wsPower.length} / 4`);
  console.log(` - Network Connectivity: ${wsNet.length} / 4`);
  if (wsDesks.length !== 4) throw new Error('Workstation verification failed!');

  // Verify Domolux Furniture Usage
  const domoluxPacks = rawFurniture.filter(f => f.type.startsWith('pack:domolux.'));
  console.log(`Domolux Furniture Library Integration: ${domoluxPacks.length} authentic Domolux items placed.`);

  // ---------------------------------------------------------------------------
  // 6. SAVE TO HOME ASSISTANT PRODUCTION PLAN "main"
  // ---------------------------------------------------------------------------
  console.log(`Saving transformed building to plan "main" (base_revision: ${currentSnap.revision})...`);
  const saveRes = await ha.saveBuilding('main', updatedBuilding, currentSnap.revision);
  console.log('SUCCESS! Plan "main" saved with NEW REVISION:', saveRes.revision);

  // ---------------------------------------------------------------------------
  // 7. VERIFY PERSISTENCE INDEPENDENTLY
  // ---------------------------------------------------------------------------
  console.log('Re-fetching plan "main" from Home Assistant to verify persistence...');
  const verifySnap = await ha.getBuilding('main');
  console.log('Verified persisted plan revision:', verifySnap.revision);
  console.log('Persisted rooms count:', verifySnap.building.floors[0].rooms.length);
  console.log('Persisted openings count:', verifySnap.building.floors[0].openings.length);
  console.log('Persisted furniture count:', verifySnap.building.floors[0].furniture.length);

  ha.close();
  console.log('=== DOMOLUX MASTER ARCHITECTURAL TRANSFORMATION COMPLETED SUCCESSFULLY ===');
}

executeTransformation().catch(err => {
  console.error('Fatal transformation error:', err);
  process.exit(1);
});
