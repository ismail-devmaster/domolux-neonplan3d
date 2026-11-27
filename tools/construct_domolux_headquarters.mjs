// DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — MASTER CONSTRUCTION SCRIPT
// Plan ID: p26e3877b1c
// Preserves Level 03 DOMOLUX (Rev 2620) 100% identically
// Constructs Level 01 (Dental Clinic & Grand Lobby), Level 02 (Design Studio),
// Level 04 (Law Office), and Roof (Building Services & Parapets)

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';

const PLAN_ID = 'p26e3877b1c';

// Master Color Palette
const PALETTE = {
  WARM_IVORY: '#E9E1D5',
  SOFT_CREAM: '#F2EBDF',
  WARM_GREIGE: '#B7AC9C',
  NATURAL_WALNUT: '#967458',
  DARK_WALNUT: '#49372D',
  SAGE_GREEN: '#78836A',
  OLIVE_GREEN: '#73784C',
  MUTED_TERRACOTTA: '#B66E52',
  DUSTY_BLUE: '#8296A5',
  MUTED_TEAL: '#527D7A',
  BRUSHED_BRASS: '#B69A61',
  SOFT_BRONZE: '#86694B',
  GRAPHITE: '#1C1C1F',
  MARBLE_WHITE: '#FAF8F5',
  MEDICAL_WHITE: '#F8FAFC',
  MEDICAL_TEAL: '#4A8B88',
  LIGHT_OAK: '#C8A97E'
};

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

async function constructHeadquarters() {
  console.log('=== CONSTRUCTING DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();

  const snap = await ha.getBuilding(PLAN_ID);
  console.log(`Loaded plan ${PLAN_ID}, revision: ${snap.revision}`);

  // Retrieve preserved DOMOLUX Level 03 from current floor 0
  const preservedLevel03 = JSON.parse(JSON.stringify(snap.building.floors[0]));
  preservedLevel03.id = 'floor_level_03_domolux';
  preservedLevel03.name = 'Level 03 — DOMOLUX Smart Home Headquarters';
  preservedLevel03.elevation = 7.2;
  preservedLevel03.height = 3.0;
  preservedLevel03.cut_height = 1.5;

  console.log('Preserved Level 03 DOMOLUX Audit:');
  console.log(` - Rooms: ${preservedLevel03.rooms.length} (Must remain exactly 8)`);
  console.log(` - Openings: ${preservedLevel03.openings.length} (Must remain exactly 15)`);
  console.log(` - Furniture: ${preservedLevel03.furniture.length} (Must remain exactly 160)`);

  // ---------------------------------------------------------------------------
  // 1. CONSTRUCT LEVEL 01 — DENTAL CLINIC & GRAND MAIN LOBBY
  // ---------------------------------------------------------------------------
  console.log('Constructing Level 01 — Flagship Dental Clinic & Grand Lobby...');
  const l1_rooms = [
    {
      id: 'l1_room_lobby',
      name: 'Grand Commercial Entrance Lobby',
      floor_material: 'marble',
      area_id: null,
      points: [[-13.0, -4.0], [-2.0, -4.0], [-2.0, 3.5], [-13.0, 3.5]],
      wall_thickness: [0.25, 0.20, 0.20, 0.25]
    },
    {
      id: 'l1_room_clinic_reception',
      name: 'Dental Clinic Reception & Lounge',
      floor_material: 'marble',
      area_id: null,
      points: [[-7.87, -4.0], [0.61, -4.0], [0.61, 3.5], [-7.87, 3.5]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l1_room_consultation',
      name: 'Dental Consultation & Diagnostics',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, -12.0], [0.61, -12.0], [0.61, -4.0], [-7.87, -4.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l1_room_operatory_1',
      name: 'Dental Operatory 1 — Master Suite',
      floor_material: 'tile',
      area_id: null,
      points: [[-7.87, -21.0], [0.61, -21.0], [0.61, -12.0], [-7.87, -12.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l1_room_operatory_2',
      name: 'Dental Operatory 2 — Orthodontics',
      floor_material: 'tile',
      area_id: null,
      points: [[-7.87, -26.38], [0.61, -26.38], [0.61, -21.0], [-7.87, -21.0]],
      wall_thickness: [0.25, 0.25, 0.20, 0.20]
    },
    {
      id: 'l1_room_sterilization',
      name: 'Central Sterilization Lab',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, 3.5], [-7.87, 3.5], [-7.87, 10.5], [-15.03, 10.5]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    },
    {
      id: 'l1_room_records_storage',
      name: 'Medical Records & Consumables',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, 10.5], [-7.87, 10.5], [-7.87, 16.0], [-15.03, 16.0]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    },
    {
      id: 'l1_room_staff_lounge',
      name: 'Staff Lounge & Clinical Restroom',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, 16.0], [-7.87, 16.0], [-7.87, 22.0], [-15.03, 22.0]],
      wall_thickness: [0.20, 0.20, 0.25, 0.25]
    },
    {
      id: 'l1_room_patient_wc',
      name: 'Patient Restroom Suite',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, -10.0], [-7.87, -10.0], [-7.87, -4.0], [-15.03, -4.0]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    }
  ];

  const l1_openings = [
    // Grand Lobby Entrance Door
    { id: 'l1_door_main_entrance', room_id: 'l1_room_lobby', edge: 3, offset: 3.75, type: 'door', width: 2.2, height: 2.8, sill: 0, hinge: 'left', leaves: 2, swing: 'in' },
    // Lobby to Clinic Reception Door
    { id: 'l1_door_lobby_clinic', room_id: 'l1_room_lobby', edge: 1, offset: 3.75, type: 'door', width: 1.6, height: 2.4, sill: 0, hinge: 'left', leaves: 2, swing: 'in' },
    // Reception to Consultation
    { id: 'l1_door_reception_consult', room_id: 'l1_room_consultation', edge: 2, offset: 4.24, type: 'door', width: 1.0, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    // Consultation to Operatory 1
    { id: 'l1_door_consult_op1', room_id: 'l1_room_operatory_1', edge: 2, offset: 4.24, type: 'door', width: 1.0, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    // Operatory 1 to Operatory 2
    { id: 'l1_door_op1_op2', room_id: 'l1_room_operatory_2', edge: 2, offset: 4.24, type: 'door', width: 1.0, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    // Windows for Natural Daylight
    { id: 'l1_win_consult_east', room_id: 'l1_room_consultation', edge: 1, offset: 4.0, type: 'window', width: 3.0, height: 2.2, sill: 0.8, leaves: 2 },
    { id: 'l1_win_op1_east', room_id: 'l1_room_operatory_1', edge: 1, offset: 4.5, type: 'window', width: 3.2, height: 2.2, sill: 0.8, leaves: 2 },
    { id: 'l1_win_op2_north', room_id: 'l1_room_operatory_2', edge: 0, offset: 4.24, type: 'window', width: 3.5, height: 2.2, sill: 0.8, leaves: 2 }
  ];

  const l1_furniture = [];
  function addL1(item) {
    l1_furniture.push({
      ...item,
      variant: null,
      rotation: item.rotation || 0,
      w: item.w || 1.0,
      d: item.d || 1.0,
      h: item.h || 0.8
    });
  }

  // --- LOBBY FURNITURE ---
  addL1({ id: 'l1_lobby_desk', type: 'desk', x: -6.0, z: -1.0, w: 2.6, d: 0.9, h: 1.05, rotation: 180, name: 'Grand Lobby Reception Desk', finish: { front: PALETTE.WARM_IVORY, wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });
  addL1({ id: 'l1_lobby_chair', type: 'office_chair', x: -6.0, z: -0.2, w: 0.7, d: 0.7, h: 1.0, rotation: 0, name: 'Concierge Ergonomic Chair', finish: { fabric: PALETTE.DARK_WALNUT } });
  addL1({ id: 'l1_lobby_sofa', type: 'sofa', x: -10.5, z: 1.0, w: 2.8, d: 0.95, h: 0.82, rotation: 0, name: 'Lobby Luxury Visitor Sofa', finish: { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT } });
  addL1({ id: 'l1_lobby_table', type: 'coffee_table', x: -10.5, z: -0.2, w: 1.2, d: 0.7, h: 0.42, rotation: 0, name: 'Lobby Marble Coffee Table', finish: { front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS } });
  addL1({ id: 'l1_lobby_plant', type: 'plant', x: -12.2, z: 2.8, w: 0.8, d: 0.8, h: 1.8, rotation: 0, name: 'Lobby Biophilic Architectural Palm', finish: { body: PALETTE.SOFT_BRONZE, front: PALETTE.OLIVE_GREEN } });
  addL1({ id: 'l1_lobby_directory', type: 'shelf', x: -3.0, z: -3.85, w: 1.8, d: 0.25, h: 2.4, rotation: 180, name: 'Architectural Tenant Directory Board', finish: { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS } });

  // --- DENTAL CLINIC FURNITURE ---
  addL1({ id: 'l1_clinic_desk', type: 'desk', x: -3.6, z: -1.0, w: 2.2, d: 0.85, h: 1.0, rotation: 180, name: 'Dental Reception Counter', finish: { front: PALETTE.MEDICAL_WHITE, wood: PALETTE.LIGHT_OAK, body: PALETTE.BRUSHED_BRASS } });
  addL1({ id: 'l1_clinic_waiting_armchair_1', type: 'armchair', x: -1.2, z: 1.5, w: 0.85, d: 0.8, h: 0.82, rotation: 270, name: 'Patient Waiting Armchair 1', finish: { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.LIGHT_OAK } });
  addL1({ id: 'l1_clinic_waiting_armchair_2', type: 'armchair', x: -1.2, z: 0.2, w: 0.85, d: 0.8, h: 0.82, rotation: 270, name: 'Patient Waiting Armchair 2', finish: { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.LIGHT_OAK } });
  addL1({ id: 'l1_clinic_waiting_table', type: 'coffee_table', x: -2.5, z: 0.8, w: 0.6, d: 0.6, h: 0.45, rotation: 0, name: 'Waiting Area Table', finish: { wood: PALETTE.LIGHT_OAK } });

  // Consultation Office
  addL1({ id: 'l1_consult_desk', type: 'desk', x: -3.6, z: -8.0, w: 1.8, d: 0.9, h: 0.76, rotation: 0, name: 'Dentist Consultation Desk', finish: { wood: PALETTE.LIGHT_OAK, body: PALETTE.BRUSHED_BRASS } });
  addL1({ id: 'l1_consult_chair', type: 'office_chair', x: -3.6, z: -9.0, w: 0.7, d: 0.7, h: 1.0, rotation: 180, name: 'Doctor Consultation Chair', finish: { fabric: PALETTE.MEDICAL_TEAL } });
  addL1({ id: 'l1_consult_patient_chair', type: 'armchair', x: -3.6, z: -6.8, w: 0.8, d: 0.75, h: 0.82, rotation: 0, name: 'Consultation Patient Chair', finish: { fabric: PALETTE.SOFT_CREAM } });
  addL1({ id: 'l1_consult_xray_display', type: 'shelf', x: -0.2, z: -8.0, w: 1.2, d: 0.15, h: 1.0, rotation: 270, name: 'Digital 3D CBCT Diagnostics Display', finish: { body: PALETTE.GRAPHITE } });

  // Operatory 1 (Master Dental Suite)
  addL1({ id: 'l1_op1_chair', type: 'bed', x: -3.6, z: -16.5, w: 1.2, d: 2.1, h: 0.95, rotation: 0, name: 'Sirona Flagship Dental Treatment Chair', finish: { fabric: PALETTE.MEDICAL_TEAL, body: PALETTE.GRAPHITE, wood: PALETTE.LIGHT_OAK } });
  addL1({ id: 'l1_op1_doctor_stool', type: 'office_chair', x: -4.8, z: -16.5, w: 0.6, d: 0.6, h: 0.85, rotation: 90, name: 'Dentist Ergonomic Saddle Stool', finish: { fabric: PALETTE.GRAPHITE } });
  addL1({ id: 'l1_op1_assistant_stool', type: 'office_chair', x: -2.4, z: -16.5, w: 0.6, d: 0.6, h: 0.85, rotation: 270, name: 'Dental Assistant Stool', finish: { fabric: PALETTE.GRAPHITE } });
  addL1({ id: 'l1_op1_counter', type: 'kitchen', x: -3.6, z: -12.5, w: 2.8, d: 0.65, h: 0.92, rotation: 0, name: 'Sterile Quartz Preparation Counter', finish: { front: PALETTE.MEDICAL_WHITE, wood: PALETTE.LIGHT_OAK, body: PALETTE.BRUSHED_BRASS } });
  addL1({ id: 'l1_op1_sink', type: 'sink', x: -5.6, z: -12.5, w: 0.9, d: 0.65, h: 0.92, rotation: 0, name: 'Touchless Surgical Scrub Sink', finish: { body: PALETTE.GRAPHITE } });

  // Operatory 2
  addL1({ id: 'l1_op2_chair', type: 'bed', x: -3.6, z: -23.5, w: 1.2, d: 2.1, h: 0.95, rotation: 0, name: 'Orthodontic Dental Chair Suite', finish: { fabric: PALETTE.SAGE_GREEN, body: PALETTE.GRAPHITE, wood: PALETTE.LIGHT_OAK } });
  addL1({ id: 'l1_op2_stool', type: 'office_chair', x: -4.8, z: -23.5, w: 0.6, d: 0.6, h: 0.85, rotation: 90, name: 'Orthodontist Stool', finish: { fabric: PALETTE.GRAPHITE } });
  addL1({ id: 'l1_op2_counter', type: 'kitchen', x: -3.6, z: -25.8, w: 2.4, d: 0.65, h: 0.92, rotation: 180, name: 'Operatory 2 Workstation Counter', finish: { front: PALETTE.MEDICAL_WHITE, wood: PALETTE.LIGHT_OAK } });

  // Sterilization & Staff
  addL1({ id: 'l1_steril_autoclave', type: 'kitchen', x: -11.5, z: 6.5, w: 2.6, d: 0.65, h: 0.92, rotation: 270, name: 'Melag Autoclave & Ultrasonic Sterilization Station', finish: { front: PALETTE.MEDICAL_WHITE, body: PALETTE.GRAPHITE } });
  addL1({ id: 'l1_staff_table', type: 'table', x: -11.5, z: 19.0, w: 1.8, d: 1.0, h: 0.75, rotation: 0, name: 'Staff Lounge Dining Table', finish: { wood: PALETTE.LIGHT_OAK } });
  addL1({ id: 'l1_staff_chair_1', type: 'chair', x: -11.5, z: 18.0, w: 0.5, d: 0.5, h: 0.85, rotation: 180, name: 'Staff Chair 1', finish: { fabric: PALETTE.SOFT_CREAM } });
  addL1({ id: 'l1_staff_chair_2', type: 'chair', x: -11.5, z: 20.0, w: 0.5, d: 0.5, h: 0.85, rotation: 0, name: 'Staff Chair 2', finish: { fabric: PALETTE.SOFT_CREAM } });

  const floor_level_01 = {
    id: 'floor_level_01_dental',
    name: 'Level 01 — Flagship Dental Clinic & Grand Lobby',
    elevation: 0.0,
    height: 3.8,
    cut_height: 1.5,
    rooms: l1_rooms,
    openings: l1_openings,
    furniture: l1_furniture,
    placements: [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null
  };

  // ---------------------------------------------------------------------------
  // 2. CONSTRUCT LEVEL 02 — CONTEMPORARY DESIGN & INNOVATION STUDIO
  // ---------------------------------------------------------------------------
  console.log('Constructing Level 02 — Contemporary Design & Innovation Studio...');
  const l2_rooms = [
    {
      id: 'l2_room_reception',
      name: 'Design Studio Foyer & Gallery',
      floor_material: 'marble',
      area_id: null,
      points: [[-7.87, -3.5], [0.61, -3.5], [0.61, 3.5], [-7.87, 3.5]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l2_room_workstations',
      name: 'Open-Plan Creative Workstation Hub',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, 3.5], [0.61, 3.5], [0.61, 18.0], [-7.87, 18.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l2_room_director_office',
      name: 'Creative Director Executive Office',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, 18.0], [0.61, 18.0], [0.61, 26.5], [-7.87, 26.5]],
      wall_thickness: [0.20, 0.25, 0.25, 0.20]
    },
    {
      id: 'l2_room_collab_lab',
      name: 'Collaboration & Brainstorming Lab',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, -14.0], [0.61, -14.0], [0.61, -3.5], [-7.87, -3.5]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l2_room_cmf_library',
      name: 'Material & CMF Sample Library',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, -22.0], [0.61, -22.0], [0.61, -14.0], [-7.87, -14.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l2_room_proto_workshop',
      name: 'Rapid Prototyping Workshop',
      floor_material: 'tile',
      area_id: null,
      points: [[-7.87, -26.38], [0.61, -26.38], [0.61, -22.0], [-7.87, -22.0]],
      wall_thickness: [0.25, 0.25, 0.20, 0.20]
    },
    {
      id: 'l2_room_lounge',
      name: 'Creative Lounge & Espresso Bar',
      floor_material: 'wood',
      area_id: null,
      points: [[-15.03, 10.5], [-7.87, 10.5], [-7.87, 20.6], [-15.03, 20.6]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    },
    {
      id: 'l2_room_wc',
      name: 'Studio Restroom Suite',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, 2.15], [-7.87, 2.15], [-7.87, 7.95], [-15.03, 7.95]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    }
  ];

  const l2_openings = [
    { id: 'l2_door_entrance', room_id: 'l2_room_reception', edge: 3, offset: 3.5, type: 'door', width: 1.4, height: 2.3, sill: 0, hinge: 'left', leaves: 2, swing: 'in' },
    { id: 'l2_door_reception_collab', room_id: 'l2_room_collab_lab', edge: 2, offset: 4.24, type: 'door', width: 1.2, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    { id: 'l2_door_reception_work', room_id: 'l2_room_workstations', edge: 0, offset: 4.24, type: 'door', width: 1.4, height: 2.2, sill: 0, hinge: 'left', leaves: 2, swing: 'in' },
    { id: 'l2_win_collab_east', room_id: 'l2_room_collab_lab', edge: 1, offset: 5.25, type: 'window', width: 4.0, height: 2.2, sill: 0.8, leaves: 2 },
    { id: 'l2_win_work_east', room_id: 'l2_room_workstations', edge: 1, offset: 7.25, type: 'window', width: 5.0, height: 2.2, sill: 0.8, leaves: 2 },
    { id: 'l2_win_director_east', room_id: 'l2_room_director_office', edge: 1, offset: 4.25, type: 'window', width: 3.2, height: 2.2, sill: 0.8, leaves: 2 }
  ];

  const l2_furniture = [];
  function addL2(item) {
    l2_furniture.push({
      ...item,
      variant: null,
      rotation: item.rotation || 0,
      w: item.w || 1.0,
      d: item.d || 1.0,
      h: item.h || 0.8
    });
  }

  // Reception
  addL2({ id: 'l2_rec_desk', type: 'desk', x: -3.6, z: 0.0, w: 2.4, d: 0.85, h: 1.0, rotation: 180, name: 'Design Studio Monolith Reception', finish: { front: PALETTE.MUTED_TEAL, wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });
  addL2({ id: 'l2_rec_chair', type: 'office_chair', x: -3.6, z: 0.8, w: 0.7, d: 0.7, h: 1.0, rotation: 0, name: 'Reception Chair', finish: { fabric: PALETTE.GRAPHITE } });

  // Open-Plan Creative Workstations (6 Desks)
  const wsPositions = [
    { x: -5.5, z: 6.5, rot: 180, name: 'Lead UI/UX Designer' },
    { x: -2.0, z: 6.5, rot: 180, name: 'Senior Industrial Designer' },
    { x: -5.5, z: 10.5, rot: 0, name: 'Design Systems Architect' },
    { x: -2.0, z: 10.5, rot: 0, name: '3D Visualization Artist' },
    { x: -5.5, z: 14.5, rot: 180, name: 'Brand Identity Designer' },
    { x: -2.0, z: 14.5, rot: 180, name: 'Computational Geometry Engineer' }
  ];
  wsPositions.forEach((pos, idx) => {
    addL2({ id: `l2_desk_${idx + 1}`, type: 'desk', x: pos.x, z: pos.z, w: 1.6, d: 0.85, h: 0.75, rotation: pos.rot, name: `${pos.name} Workstation`, finish: { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.GRAPHITE, front: PALETTE.MUTED_TEAL } });
    addL2({ id: `l2_chair_${idx + 1}`, type: 'office_chair', x: pos.x, z: pos.rot === 180 ? pos.z + 0.9 : pos.z - 0.9, w: 0.7, d: 0.7, h: 1.05, rotation: pos.rot === 180 ? 0 : 180, name: `Ergonomic Task Chair ${idx + 1}`, finish: { fabric: PALETTE.GRAPHITE, front: PALETTE.MUTED_TEAL } });
  });

  // Collaboration Lab
  addL2({ id: 'l2_collab_table', type: 'table', x: -3.6, z: -8.5, w: 4.4, d: 1.6, h: 0.76, rotation: 0, name: 'Master Innovation Collaboration Table', finish: { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS } });
  for (let ci = 0; ci < 6; ci++) {
    const cx = -5.0 + ci * 0.6;
    addL2({ id: `l2_collab_chair_n_${ci}`, type: 'chair', x: cx, z: -9.5, w: 0.5, d: 0.5, h: 0.85, rotation: 180, name: 'Collaborative Chair North', finish: { fabric: PALETTE.MUTED_TERRACOTTA } });
    addL2({ id: `l2_collab_chair_s_${ci}`, type: 'chair', x: cx, z: -7.5, w: 0.5, d: 0.5, h: 0.85, rotation: 0, name: 'Collaborative Chair South', finish: { fabric: PALETTE.MUTED_TEAL } });
  }
  addL2({ id: 'l2_collab_display', type: 'shelf', x: 0.45, z: -8.5, w: 2.2, d: 0.2, h: 1.4, rotation: 270, name: 'Interactive 85" Presentation Display', finish: { body: PALETTE.GRAPHITE } });

  // Creative Director Office
  addL2({ id: 'l2_director_desk', type: 'desk', x: -3.6, z: 22.0, w: 2.2, d: 1.0, h: 0.76, rotation: 0, name: 'Creative Director Executive Desk', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });
  addL2({ id: 'l2_director_chair', type: 'office_chair', x: -3.6, z: 21.0, w: 0.75, d: 0.75, h: 1.05, rotation: 180, name: 'Director Executive Chair', finish: { fabric: PALETTE.DARK_WALNUT } });
  addL2({ id: 'l2_director_lounge', type: 'sofa', x: -6.5, z: 22.0, w: 2.0, d: 0.85, h: 0.8, rotation: 90, name: 'Director Studio Sofa', finish: { fabric: PALETTE.MUTED_TERRACOTTA } });

  const floor_level_02 = {
    id: 'floor_level_02_design',
    name: 'Level 02 — Contemporary Design & Innovation Studio',
    elevation: 3.8,
    height: 3.4,
    cut_height: 1.5,
    rooms: l2_rooms,
    openings: l2_openings,
    furniture: l2_furniture,
    placements: [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null
  };

  // ---------------------------------------------------------------------------
  // 3. CONSTRUCT LEVEL 04 — PRESTIGIOUS LAW OFFICE
  // ---------------------------------------------------------------------------
  console.log('Constructing Level 04 — Prestigious Commercial Law Office...');
  const l4_rooms = [
    {
      id: 'l4_room_reception',
      name: 'Formal Legal Reception & Foyer',
      floor_material: 'marble',
      area_id: null,
      points: [[-7.87, -3.5], [0.61, -3.5], [0.61, 3.5], [-7.87, 3.5]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_partner_1',
      name: 'Senior Managing Partner Office',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, 18.0], [0.61, 18.0], [0.61, 26.5], [-7.87, 26.5]],
      wall_thickness: [0.20, 0.25, 0.25, 0.20]
    },
    {
      id: 'l4_room_partner_2',
      name: 'Partner Executive Office 2',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, 9.0], [0.61, 9.0], [0.61, 18.0], [-7.87, 18.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_associates',
      name: 'Legal Associate & Paralegal Bullpen',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, 3.5], [0.61, 3.5], [0.61, 9.0], [-7.87, 9.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_boardroom',
      name: 'Grand Legal Boardroom & Depositions',
      floor_material: 'marble',
      area_id: null,
      points: [[-7.87, -14.0], [0.61, -14.0], [0.61, -3.5], [-7.87, -3.5]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_library',
      name: 'Law Library & Jurisprudence Archive',
      floor_material: 'wood',
      area_id: null,
      points: [[-7.87, -22.0], [0.61, -22.0], [0.61, -14.0], [-7.87, -14.0]],
      wall_thickness: [0.20, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_vault',
      name: 'Secure Document Vault & Archives',
      floor_material: 'tile',
      area_id: null,
      points: [[-7.87, -26.38], [0.61, -26.38], [0.61, -22.0], [-7.87, -22.0]],
      wall_thickness: [0.25, 0.25, 0.20, 0.20]
    },
    {
      id: 'l4_room_consultation',
      name: 'Private Client Consultation Suite',
      floor_material: 'wood',
      area_id: null,
      points: [[-15.03, 10.5], [-7.87, 10.5], [-7.87, 20.6], [-15.03, 20.6]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    },
    {
      id: 'l4_room_wc',
      name: 'Law Firm Restroom Suite',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, 2.15], [-7.87, 2.15], [-7.87, 7.95], [-15.03, 7.95]],
      wall_thickness: [0.20, 0.20, 0.20, 0.25]
    }
  ];

  const l4_openings = [
    { id: 'l4_door_entrance', room_id: 'l4_room_reception', edge: 3, offset: 3.5, type: 'door', width: 1.4, height: 2.3, sill: 0, hinge: 'left', leaves: 2, swing: 'in' },
    { id: 'l4_door_boardroom', room_id: 'l4_room_boardroom', edge: 2, offset: 4.24, type: 'door', width: 1.2, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    { id: 'l4_door_partner_1', room_id: 'l4_room_partner_1', edge: 0, offset: 4.24, type: 'door', width: 1.0, height: 2.2, sill: 0, hinge: 'left', leaves: 1, swing: 'in' },
    { id: 'l4_win_boardroom_east', room_id: 'l4_room_boardroom', edge: 1, offset: 5.25, type: 'window', width: 4.0, height: 2.2, sill: 0.8, leaves: 2 },
    { id: 'l4_win_partner_east', room_id: 'l4_room_partner_1', edge: 1, offset: 4.25, type: 'window', width: 3.5, height: 2.2, sill: 0.8, leaves: 2 }
  ];

  const l4_furniture = [];
  function addL4(item) {
    l4_furniture.push({
      ...item,
      variant: null,
      rotation: item.rotation || 0,
      w: item.w || 1.0,
      d: item.d || 1.0,
      h: item.h || 0.8
    });
  }

  // Legal Reception
  addL4({ id: 'l4_rec_desk', type: 'desk', x: -3.6, z: 0.0, w: 2.4, d: 0.9, h: 1.05, rotation: 180, name: 'Prestigious Walnut Reception Desk', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY } });
  addL4({ id: 'l4_rec_chair', type: 'office_chair', x: -3.6, z: 0.8, w: 0.7, d: 0.7, h: 1.0, rotation: 0, name: 'Legal Receptionist Chair', finish: { fabric: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_rec_chesterfield', type: 'sofa', x: -6.5, z: 0.0, w: 2.2, d: 0.95, h: 0.85, rotation: 90, name: 'Chesterfield Leather Client Sofa', finish: { fabric: PALETTE.DARK_WALNUT, wood: PALETTE.DARK_WALNUT } });

  // Senior Managing Partner
  addL4({ id: 'l4_p1_desk', type: 'desk', x: -3.6, z: 22.5, w: 2.6, d: 1.2, h: 0.78, rotation: 0, name: 'Senior Partner Executive Desk', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.SOFT_BRONZE, front: PALETTE.WARM_IVORY } });
  addL4({ id: 'l4_p1_chair', type: 'office_chair', x: -3.6, z: 21.2, w: 0.8, d: 0.8, h: 1.15, rotation: 180, name: 'High-Back Executive Leather Chair', finish: { fabric: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_p1_guest_1', type: 'armchair', x: -4.6, z: 23.8, w: 0.85, d: 0.8, h: 0.82, rotation: 0, name: 'Client Leather Armchair West', finish: { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_p1_guest_2', type: 'armchair', x: -2.6, z: 23.8, w: 0.85, d: 0.8, h: 0.82, rotation: 0, name: 'Client Leather Armchair East', finish: { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_p1_credenza', type: 'shelf', x: -3.6, z: 26.2, w: 3.2, d: 0.5, h: 2.2, rotation: 180, name: 'Partner Bookcase & Credenza', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });

  // Boardroom
  addL4({ id: 'l4_board_table', type: 'table', x: -3.6, z: -8.5, w: 4.8, d: 1.7, h: 0.76, rotation: 0, name: 'Grand Mahogany Deposition Table', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });
  for (let bi = 0; bi < 8; bi++) {
    const bx = -5.1 + bi * 0.45;
    addL4({ id: `l4_board_chair_n_${bi}`, type: 'chair', x: bx, z: -9.6, w: 0.55, d: 0.55, h: 0.95, rotation: 180, name: 'Boardroom Leather Chair North', finish: { fabric: PALETTE.DARK_WALNUT, wood: PALETTE.DARK_WALNUT } });
    addL4({ id: `l4_board_chair_s_${bi}`, type: 'chair', x: bx, z: -7.4, w: 0.55, d: 0.55, h: 0.95, rotation: 0, name: 'Boardroom Leather Chair South', finish: { fabric: PALETTE.DARK_WALNUT, wood: PALETTE.DARK_WALNUT } });
  }

  // Law Library
  addL4({ id: 'l4_lib_shelf_w', type: 'shelf', x: -7.6, z: -18.0, w: 5.0, d: 0.45, h: 2.4, rotation: 90, name: 'Jurisprudence Library Stacks West', finish: { wood: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_lib_shelf_e', type: 'shelf', x: 0.35, z: -18.0, w: 5.0, d: 0.45, h: 2.4, rotation: 270, name: 'Case Law Library Stacks East', finish: { wood: PALETTE.DARK_WALNUT } });
  addL4({ id: 'l4_lib_table', type: 'table', x: -3.6, z: -18.0, w: 2.4, d: 1.1, h: 0.75, rotation: 0, name: 'Legal Scholar Research Table', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } });

  const floor_level_04 = {
    id: 'floor_level_04_law',
    name: 'Level 04 — Prestigious Commercial Law Office',
    elevation: 10.2,
    height: 3.4,
    cut_height: 1.5,
    rooms: l4_rooms,
    openings: l4_openings,
    furniture: l4_furniture,
    placements: [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null
  };

  // ---------------------------------------------------------------------------
  // 4. CONSTRUCT ROOF — BUILDING ROOF & SERVICES
  // ---------------------------------------------------------------------------
  console.log('Constructing Roof — Building Services & Parapets...');
  const roof_rooms = [
    {
      id: 'roof_room_services',
      name: 'Rooftop Services & Mechanical Enclosure',
      floor_material: 'tile',
      area_id: null,
      points: [[-15.03, -26.38], [0.61, -26.38], [0.61, 29.44], [-15.03, 29.44]],
      wall_thickness: [0.30, 0.30, 0.30, 0.30]
    }
  ];

  const roof_furniture = [];
  function addRoof(item) {
    roof_furniture.push({
      ...item,
      variant: null,
      rotation: item.rotation || 0,
      w: item.w || 1.0,
      d: item.d || 1.0,
      h: item.h || 0.8
    });
  }

  // 4 Commercial HVAC Chillers & AHU
  addRoof({ id: 'rf_chiller_1', type: 'ac_unit', x: -10.0, z: -15.0, w: 2.8, d: 1.6, h: 1.8, rotation: 0, name: 'Central Commercial Chiller Unit 1', finish: { body: PALETTE.GRAPHITE } });
  addRoof({ id: 'rf_chiller_2', type: 'ac_unit', x: -5.0, z: -15.0, w: 2.8, d: 1.6, h: 1.8, rotation: 0, name: 'Central Commercial Chiller Unit 2', finish: { body: PALETTE.GRAPHITE } });
  addRoof({ id: 'rf_chiller_3', type: 'ac_unit', x: -10.0, z: 15.0, w: 2.8, d: 1.6, h: 1.8, rotation: 0, name: 'Commercial Chiller Unit 3', finish: { body: PALETTE.GRAPHITE } });
  addRoof({ id: 'rf_chiller_4', type: 'ac_unit', x: -5.0, z: 15.0, w: 2.8, d: 1.6, h: 1.8, rotation: 0, name: 'Commercial Chiller Unit 4', finish: { body: PALETTE.GRAPHITE } });
  addRoof({ id: 'rf_elevator_penthouse', type: 'shelf', x: -10.5, z: -1.0, w: 3.5, d: 3.5, h: 2.6, rotation: 0, name: 'Elevator Machine Room & Penthouse Enclosure', finish: { body: PALETTE.GRAPHITE } });

  const floor_roof = {
    id: 'floor_roof_services',
    name: 'Roof — Building Services & Parapets',
    elevation: 13.6,
    height: 1.2,
    cut_height: 1.5,
    rooms: roof_rooms,
    openings: [],
    furniture: roof_furniture,
    placements: [],
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null
  };

  // ---------------------------------------------------------------------------
  // 5. ASSEMBLE 4 OCCUPIED FLOORS + ROOF
  // ---------------------------------------------------------------------------
  const headquartersBuilding = {
    version: 1,
    floors: [
      floor_level_01,
      floor_level_02,
      preservedLevel03,
      floor_level_04,
      floor_roof
    ],
    settings: {
      ...(snap.building.settings || {}),
      wall_exterior: 0.25,
      wall_interior: 0.15,
      grid: 0.05,
      start_view: {
        theta: 0.65,
        phi: 0.60,
        radius: 75,
        target: { x: -7.2, y: 6.8, z: 1.53 }
      }
    },
    energy: snap.building.energy || {},
    presence: snap.building.presence || [],
    card_templates: snap.building.card_templates || []
  };

  console.log(`Saving DOMOLUX Signature Commercial Headquarters to plan "${PLAN_ID}" (base_revision: ${snap.revision})...`);
  const saveRes = await ha.saveBuilding(PLAN_ID, headquartersBuilding, snap.revision, true);
  console.log(`SUCCESS! Plan "${PLAN_ID}" saved with NEW REVISION: ${saveRes.revision}`);

  // Re-verify persistence
  const verifiedSnap = await ha.getBuilding(PLAN_ID);
  console.log(`Verified persisted plan "${PLAN_ID}":`);
  console.log(` - Revision: ${verifiedSnap.revision}`);
  console.log(` - Total Floors: ${verifiedSnap.building.floors.length}`);
  verifiedSnap.building.floors.forEach((f, idx) => {
    console.log(`   [Floor ${idx}] ID: ${f.id}, Name: ${f.name}, Elevation: ${f.elevation}m, Height: ${f.height}m, Rooms: ${f.rooms.length}, Furniture: ${f.furniture.length}`);
  });

  ha.close();
  console.log('=== DOMOLUX COMMERCIAL HEADQUARTERS CONSTRUCTION COMPLETE ===');
}

constructHeadquarters().catch(err => {
  console.error('Construction error:', err);
  process.exit(1);
});
