// DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — SCENE ENRICHMENT & ART DIRECTION
// Plan ID: p26e3877b1c
// Enriches Levels 01, 02, 04, and Roof with deep architectural micro-detailing,
// human-scale storytelling, and biophilic elements, while PRESERVING Level 03 100% identically!

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';

const PLAN_ID = 'p26e3877b1c';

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
  LIGHT_OAK: '#C8A97E',
  WARM_AMBER: '#D4AF37'
};

function fItem(item) {
  const fin = {};
  if (item.finish) {
    if (item.finish.wood) fin.wood = item.finish.wood;
    if (item.finish.fabric) fin.fabric = item.finish.fabric;
    if (item.finish.front) fin.front = item.finish.front;
    if (item.finish.body) fin.body = item.finish.body;
  }
  return {
    ...item,
    variant: null,
    rotation: item.rotation || 0,
    w: item.w || 1.0,
    d: item.d || 1.0,
    h: item.h || 0.8,
    finish: fin
  };
}

async function enrichHeadquarters() {
  console.log('=== ENRICHING DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();

  const snap = await ha.getBuilding(PLAN_ID);
  console.log(`Loaded plan ${PLAN_ID}, revision: ${snap.revision}`);

  const floors = snap.building.floors;

  // --- PRESERVE LEVEL 03 EXACTLY ---
  const level03Floor = floors[2];
  console.log(`Level 03 DOMOLUX Baseline: rooms=${level03Floor.rooms.length}, openings=${level03Floor.openings.length}, furniture=${level03Floor.furniture.length}`);
  if (level03Floor.rooms.length !== 8 || level03Floor.furniture.length !== 160) {
    throw new Error('Level 03 DOMOLUX integrity check failed!');
  }

  // --- 1. ENRICH LEVEL 01: DENTAL CLINIC & GRAND LOBBY ---
  console.log('Enriching Level 01 — Flagship Dental Clinic & Grand Lobby...');
  const l1 = floors[0];
  const l1_furn = [...l1.furniture];

  // Storytelling & Micro-detailing additions in Lobby & Dental Clinic:
  l1_furn.push(
    // Lobby Centerpiece & Floral Art
    fItem({ id: 'l1_lobby_sculpture', type: 'pack:domolux.sculptural_indoor_planter:sculptural_indoor_planter', x: -10.5, z: 2.8, w: 0.9, d: 0.9, h: 1.4, rotation: 0, name: 'Lobby Biophilic Sculptural Planter', finish: { body: PALETTE.BRUSHED_BRASS, front: PALETTE.OLIVE_GREEN } }),
    fItem({ id: 'l1_lobby_kiosk', type: 'shelf', x: -7.5, z: -3.85, w: 0.8, d: 0.35, h: 1.5, rotation: 180, name: 'Digital Interactive Visitor Kiosk', finish: { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS } }),
    fItem({ id: 'l1_lobby_magazine_table', type: 'coffee_table', x: -10.5, z: 2.1, w: 0.6, d: 0.6, h: 0.45, rotation: 0, name: 'Architectural Monograph Display Table', finish: { wood: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l1_lobby_wall_art', type: 'pack:domolux.three_dimensional_wall_art:three_dimensional_wall_art', x: -2.1, z: 0.0, w: 2.2, d: 0.1, h: 1.6, rotation: 90, name: 'Lobby Grand Brass Bas-Relief Art', finish: { body: PALETTE.BRUSHED_BRASS } }),

    // Dental Reception & Patient Lounge Details
    fItem({ id: 'l1_clinic_refreshment', type: 'sideboard', x: -0.2, z: 2.8, w: 1.2, d: 0.5, h: 0.95, rotation: 270, name: 'Patient Refreshment & Mineral Water Bar', finish: { front: PALETTE.WARM_IVORY, wood: PALETTE.LIGHT_OAK } }),
    fItem({ id: 'l1_clinic_plant_corner', type: 'plant', x: -0.2, z: -3.5, w: 0.7, d: 0.7, h: 1.6, rotation: 0, name: 'Sansevieria Air-Purifying Planter', finish: { body: PALETTE.MUTED_TERRACOTTA, front: PALETTE.SAGE_GREEN } }),
    fItem({ id: 'l1_clinic_aroma', type: 'pack:domolux.bathroom_aroma_pedestal:bathroom_aroma_pedestal', x: -4.8, z: -1.0, w: 0.35, d: 0.35, h: 0.85, rotation: 0, name: 'Essential Oil Aromatherapy Column', finish: { body: PALETTE.BRUSHED_BRASS } }),

    // Dental Operatory 1 (Master Dental Suite) Micro-details
    fItem({ id: 'l1_op1_intraoral_cart', type: 'sideboard', x: -2.0, z: -18.0, w: 0.65, d: 0.55, h: 0.9, rotation: 270, name: '3Shape TRIOS Intraoral Scanner Cart', finish: { body: PALETTE.GRAPHITE, front: PALETTE.MEDICAL_WHITE } }),
    fItem({ id: 'l1_op1_display_arm', type: 'shelf', x: -3.6, z: -18.5, w: 0.8, d: 0.15, h: 0.55, rotation: 0, name: 'Surgical Treatment Monitor on Articulated Arm', finish: { body: PALETTE.GRAPHITE } }),
    fItem({ id: 'l1_op1_mobile_cabinet', type: 'sideboard', x: -5.8, z: -18.0, w: 0.6, d: 0.5, h: 0.82, rotation: 90, name: 'Sterile Instrument Mobile Cart', finish: { front: PALETTE.MEDICAL_WHITE, body: PALETTE.BRUSHED_BRASS } }),

    // Dental Operatory 2 Micro-details
    fItem({ id: 'l1_op2_light_overhead', type: 'shelf', x: -3.6, z: -23.5, w: 0.5, d: 0.5, h: 0.2, rotation: 0, name: 'Surgical LED Shadowless Operating Light', finish: { body: PALETTE.GRAPHITE } }),
    fItem({ id: 'l1_op2_scanner', type: 'sideboard', x: -2.0, z: -24.5, w: 0.6, d: 0.5, h: 0.85, rotation: 270, name: 'Digital Orthodontic Diagnostics Cart', finish: { front: PALETTE.MEDICAL_WHITE } })
  );
  l1.furniture = l1_furn;

  // --- 2. ENRICH LEVEL 02: CONTEMPORARY DESIGN STUDIO ---
  console.log('Enriching Level 02 — Contemporary Design & Innovation Studio...');
  const l2 = floors[1];
  const l2_furn = [...l2.furniture];

  l2_furn.push(
    // Foyer & Inspiration Gallery
    fItem({ id: 'l2_gallery_bench', type: 'sofa', x: -1.5, z: 0.0, w: 1.8, d: 0.7, h: 0.48, rotation: 270, name: 'Architectural Gallery Leather Bench', finish: { fabric: PALETTE.MUTED_TERRACOTTA, wood: PALETTE.NATURAL_WALNUT } }),
    fItem({ id: 'l2_gallery_sculpture', type: 'pack:domolux.kinetic_desktop_mobile:kinetic_desktop_mobile', x: -5.5, z: 0.0, w: 0.5, d: 0.5, h: 0.6, rotation: 0, name: 'Studio Kinetic Mobile Sculpture', finish: { body: PALETTE.BRUSHED_BRASS } }),

    // Open-Plan Creative Workstations Storytelling
    fItem({ id: 'l2_pinboard_divider', type: 'shelf', x: -3.75, z: 10.5, w: 0.15, d: 4.5, h: 1.8, rotation: 0, name: 'Acoustic Fabric Moodboard & Pinboard Wall', finish: { fabric: PALETTE.MUTED_TEAL, wood: PALETTE.NATURAL_WALNUT } }),
    fItem({ id: 'l2_ws_plant_center', type: 'plant', x: -3.75, z: 14.5, w: 0.6, d: 0.6, h: 1.3, rotation: 0, name: 'Biophilic Studio Ficus', finish: { body: PALETTE.MUTED_TERRACOTTA, front: PALETTE.SAGE_GREEN } }),

    // Collaboration Lab Storytelling
    fItem({ id: 'l2_collab_whiteboard', type: 'shelf', x: -7.5, z: -8.5, w: 2.2, d: 0.15, h: 1.8, rotation: 90, name: 'Rollable Magnetic Idea Whiteboard', finish: { body: PALETTE.GRAPHITE, front: PALETTE.WARM_IVORY } }),
    fItem({ id: 'l2_collab_coffee_stand', type: 'coffee_table', x: -1.0, z: -8.5, w: 0.6, d: 0.6, h: 0.75, rotation: 0, name: 'Collaboration Beverage Stand', finish: { wood: PALETTE.NATURAL_WALNUT } }),

    // Material & CMF Library
    fItem({ id: 'l2_cmf_counter', type: 'table', x: -3.6, z: -18.0, w: 3.2, d: 1.2, h: 0.9, rotation: 0, name: 'CMF Swatch Inspection Table', finish: { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS } }),
    fItem({ id: 'l2_cmf_shelving_w', type: 'shelf', x: -7.5, z: -18.0, w: 4.5, d: 0.5, h: 2.4, rotation: 90, name: 'Textile & Leather Swatch Stacks', finish: { wood: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l2_cmf_shelving_e', type: 'shelf', x: 0.35, z: -18.0, w: 4.5, d: 0.5, h: 2.4, rotation: 270, name: 'Stone & Metal Finish Display Cases', finish: { wood: PALETTE.DARK_WALNUT, front: PALETTE.BRUSHED_BRASS } }),

    // Prototyping Workshop
    fItem({ id: 'l2_proto_workbench', type: 'table', x: -3.6, z: -24.2, w: 2.8, d: 1.1, h: 0.95, rotation: 0, name: 'Model Maker Workbench', finish: { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.GRAPHITE } }),
    fItem({ id: 'l2_proto_printer_cabinet', type: 'shelf', x: -6.5, z: -24.2, w: 1.5, d: 0.65, h: 1.6, rotation: 90, name: 'Bambu Lab 3D Printing Enclosure Station', finish: { body: PALETTE.GRAPHITE } })
  );
  l2.furniture = l2_furn;

  // --- 3. ENRICH LEVEL 04: PRESTIGIOUS LAW OFFICE ---
  console.log('Enriching Level 04 — Prestigious Commercial Law Office...');
  const l4 = floors[3];
  const l4_furn = [...l4.furniture];

  l4_furn.push(
    // Formal Reception Storytelling
    fItem({ id: 'l4_rec_credenza', type: 'sideboard', x: -3.6, z: -2.8, w: 2.4, d: 0.5, h: 0.9, rotation: 0, name: 'Reception Walnut Credenza with Bronze Lamp', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.SOFT_BRONZE } }),
    fItem({ id: 'l4_rec_plant', type: 'plant', x: -0.2, z: -2.5, w: 0.7, d: 0.7, h: 1.7, rotation: 0, name: 'Executive Reception Biophilic Specimen', finish: { body: PALETTE.SOFT_BRONZE, front: PALETTE.OLIVE_GREEN } }),

    // Senior Partner Office Rich Detailing
    fItem({ id: 'l4_p1_conf_table', type: 'table_round', x: -6.0, z: 23.5, w: 1.3, d: 1.3, h: 0.75, rotation: 0, name: 'Private Client Briefing Table', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS } }),
    fItem({ id: 'l4_p1_conf_chair_1', type: 'chair', x: -6.0, z: 22.7, w: 0.5, d: 0.5, h: 0.85, rotation: 180, name: 'Briefing Chair North', finish: { fabric: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l4_p1_conf_chair_2', type: 'chair', x: -6.0, z: 24.3, w: 0.5, d: 0.5, h: 0.85, rotation: 0, name: 'Briefing Chair South', finish: { fabric: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l4_p1_bronze_statue', type: 'pack:domolux.sculptural_indoor_planter:sculptural_indoor_planter', x: -0.2, z: 25.5, w: 0.6, d: 0.6, h: 1.4, rotation: 0, name: 'Executive Office Bronze Sculpture', finish: { body: PALETTE.SOFT_BRONZE } }),

    // Boardroom Telepresence & Hospitality
    fItem({ id: 'l4_board_credenza', type: 'sideboard', x: -3.6, z: -13.5, w: 3.2, d: 0.5, h: 0.9, rotation: 180, name: 'Boardroom Presentation Buffet Credenza', finish: { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY } }),
    fItem({ id: 'l4_board_screen', type: 'shelf', x: -3.6, z: -13.7, w: 2.2, d: 0.15, h: 1.25, rotation: 180, name: 'Global Deposition Telepresence Display 85"', finish: { body: PALETTE.GRAPHITE } }),
    fItem({ id: 'l4_board_rug', type: 'rug', x: -3.6, z: -8.5, w: 5.6, d: 3.2, h: 0.02, name: 'Boardroom Hand-Knotted Wool Rug', finish: { fabric: PALETTE.WARM_GREIGE, front: PALETTE.OLIVE_GREEN } }),

    // Law Library Study Accessories
    fItem({ id: 'l4_lib_study_chair_1', type: 'chair', x: -3.6, z: -17.2, w: 0.5, d: 0.5, h: 0.85, rotation: 180, name: 'Legal Scholar Chair North', finish: { fabric: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l4_lib_study_chair_2', type: 'chair', x: -3.6, z: -18.8, w: 0.5, d: 0.5, h: 0.85, rotation: 0, name: 'Legal Scholar Chair South', finish: { fabric: PALETTE.DARK_WALNUT } }),
    fItem({ id: 'l4_lib_banker_lamp', type: 'sideboard', x: -3.6, z: -18.0, w: 0.4, d: 0.25, h: 0.45, rotation: 0, name: 'Brass Banker Desk Lamp with Emerald Glass', finish: { body: PALETTE.BRUSHED_BRASS, front: PALETTE.OLIVE_GREEN } })
  );
  l4.furniture = l4_furn;

  // --- 4. ENRICH ROOF: BUILDING SERVICES & TECHNICAL SYSTEMS ---
  console.log('Enriching Roof — Building Services & Sustainable Systems...');
  const rf = floors[4];
  const rf_furn = [...rf.furniture];

  rf_furn.push(
    // Photovoltaic Solar Panels & Technical Inverters
    fItem({ id: 'rf_solar_bank_1', type: 'table', x: -10.0, z: -7.0, w: 4.5, d: 2.4, h: 0.6, rotation: 15, name: 'Photovoltaic Solar Array Bank 1', finish: { body: PALETTE.GRAPHITE, front: PALETTE.DUSTY_BLUE } }),
    fItem({ id: 'rf_solar_bank_2', type: 'table', x: -5.0, z: -7.0, w: 4.5, d: 2.4, h: 0.6, rotation: 15, name: 'Photovoltaic Solar Array Bank 2', finish: { body: PALETTE.GRAPHITE, front: PALETTE.DUSTY_BLUE } }),
    fItem({ id: 'rf_solar_bank_3', type: 'table', x: -10.0, z: 7.0, w: 4.5, d: 2.4, h: 0.6, rotation: 15, name: 'Photovoltaic Solar Array Bank 3', finish: { body: PALETTE.GRAPHITE, front: PALETTE.DUSTY_BLUE } }),
    fItem({ id: 'rf_solar_bank_4', type: 'table', x: -5.0, z: 7.0, w: 4.5, d: 2.4, h: 0.6, rotation: 15, name: 'Photovoltaic Solar Array Bank 4', finish: { body: PALETTE.GRAPHITE, front: PALETTE.DUSTY_BLUE } }),
    // Rooftop Sedum Green Trays
    fItem({ id: 'rf_sedum_tray_north', type: 'rug', x: -7.2, z: -21.0, w: 12.0, d: 6.0, h: 0.12, name: 'Extensive Sedum Green Roof Tray North', finish: { front: PALETTE.OLIVE_GREEN, fabric: PALETTE.SAGE_GREEN } }),
    fItem({ id: 'rf_sedum_tray_south', type: 'rug', x: -7.2, z: 23.0, w: 12.0, d: 6.0, h: 0.12, name: 'Extensive Sedum Green Roof Tray South', finish: { front: PALETTE.OLIVE_GREEN, fabric: PALETTE.SAGE_GREEN } })
  );
  rf.furniture = rf_furn;

  // Save the enriched building
  const updatedBuilding = {
    ...snap.building,
    floors: [l1, l2, level03Floor, l4, rf]
  };

  console.log(`Saving enriched scene to plan "${PLAN_ID}" (base_revision: ${snap.revision})...`);
  const saveRes = await ha.saveBuilding(PLAN_ID, updatedBuilding, snap.revision, true);
  console.log(`SUCCESS! Plan "${PLAN_ID}" enriched with NEW REVISION: ${saveRes.revision}`);

  // Re-verify persistence and DOMOLUX preservation
  const verifiedSnap = await ha.getBuilding(PLAN_ID);
  console.log(`Verified persisted plan "${PLAN_ID}":`);
  console.log(` - Revision: ${verifiedSnap.revision}`);
  console.log(` - Total Floors: ${verifiedSnap.building.floors.length}`);
  verifiedSnap.building.floors.forEach((f, idx) => {
    console.log(`   [Floor ${idx}] ID: ${f.id}, Name: ${f.name}, Elevation: ${f.elevation}m, Height: ${f.height}m, Rooms: ${f.rooms.length}, Furniture: ${f.furniture.length}`);
  });

  ha.close();
  console.log('=== DOMOLUX COMMERCIAL HEADQUARTERS ENRICHMENT COMPLETED SUCCESSFULLY ===');
}

enrichHeadquarters().catch(err => {
  console.error('Enrichment error:', err);
  process.exit(1);
});
