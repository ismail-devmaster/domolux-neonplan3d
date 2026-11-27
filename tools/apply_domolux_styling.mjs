// DOMOLUX PREMIUM INTERIOR COLOR, STYLING & VISUAL IDENTITY ENHANCEMENT
// NeonPlan 3D | Production Revision Update
// Applies the Master Color System: Warm Contemporary Luxury + Biophilic Design

import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';

// -----------------------------------------------------------------------------
// 1. MASTER COLOR SYSTEM
// -----------------------------------------------------------------------------
const PALETTE = {
  // Primary Foundations
  WARM_IVORY: '#E9E1D5',
  SOFT_CREAM: '#F2EBDF',
  WARM_GREIGE: '#B7AC9C',
  NATURAL_WALNUT: '#967458',
  DARK_WALNUT: '#49372D',

  // Secondary Accents
  SAGE_GREEN: '#78836A',
  OLIVE_GREEN: '#73784C',
  MUTED_TERRACOTTA: '#B66E52',
  DUSTY_BLUE: '#8296A5',
  MUTED_TEAL: '#527D7A',

  // Metallic Accents
  BRUSHED_BRASS: '#B69A61',
  SOFT_BRONZE: '#86694B',

  // Technical & Structural
  GRAPHITE: '#1C1C1F',
  MARBLE_WHITE: '#FAF8F5',
  WARM_LIGHT: '#FFF6E5'
};

async function applyStyling() {
  console.log('=== DOMOLUX MASTER INTERIOR STYLING & COLOR ENHANCEMENT INITIALIZING ===');
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();

  const currentSnap = await ha.getBuilding('main');
  console.log(`Connected to Home Assistant. Active plan "main", Base Revision: ${currentSnap.revision}`);

  const floor0 = currentSnap.building.floors[0];
  const rooms = floor0.rooms;
  const openings = floor0.openings;
  const furniture = floor0.furniture;

  console.log(`Verifying baseline scene integrity:`);
  console.log(` - Rooms count: ${rooms.length} (Must remain exactly 8)`);
  console.log(` - Openings count: ${openings.length} (Must remain exactly 15)`);
  console.log(` - Furniture count: ${furniture.length} (Must remain exactly 160)`);

  if (rooms.length !== 8) throw new Error(`Invalid room count: ${rooms.length}`);
  if (openings.length !== 15) throw new Error(`Invalid openings count: ${openings.length}`);
  if (furniture.length !== 160) throw new Error(`Invalid furniture count: ${furniture.length}`);

  // Map and enhance furniture finishes
  const enhancedFurniture = furniture.map(f => {
    const item = { ...f };
    const id = item.id;
    const type = item.type;

    // Default sanitized finish
    let finish = { ...(item.finish || {}) };

    // --- ZONE 1: MEETING ROOM ---
    if (id.includes('mr_table')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('mr_chair')) {
      finish = { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT, front: PALETTE.OLIVE_GREEN, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('mr_rug')) {
      finish = { fabric: PALETTE.WARM_GREIGE, front: PALETTE.OLIVE_GREEN };
    } else if (id.includes('mr_sideboard')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('mr_tv')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.GRAPHITE };
    } else if (id.includes('mr_plant')) {
      finish = { body: PALETTE.MUTED_TERRACOTTA, front: PALETTE.SAGE_GREEN };
    } else if (id.includes('mr_art')) {
      finish = { body: PALETTE.BRUSHED_BRASS, front: PALETTE.OLIVE_GREEN };
    } else if (id.includes('mr_telepresence')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS };
    }

    // --- ZONE 2: FETHI ROOM (EXECUTIVE OFFICE) ---
    else if (id.includes('fe_desk')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.SOFT_BRONZE, front: PALETTE.WARM_IVORY };
    } else if (id.includes('fe_exec_chair')) {
      finish = { fabric: PALETTE.DARK_WALNUT, body: PALETTE.SOFT_BRONZE };
    } else if (id.includes('fe_armchair')) {
      finish = { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT, front: PALETTE.OLIVE_GREEN };
    } else if (id.includes('fe_coffee_table')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('fe_rug')) {
      finish = { fabric: PALETTE.WARM_GREIGE, front: PALETTE.DARK_WALNUT };
    } else if (id.includes('fe_bookcase')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.WARM_IVORY, body: PALETTE.SOFT_BRONZE };
    } else if (id.includes('fe_bar_cabinet')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.OLIVE_GREEN, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('fe_cocktail_trolley')) {
      finish = { body: PALETTE.BRUSHED_BRASS, wood: PALETTE.DARK_WALNUT };
    } else if (id.includes('fe_hifi_speaker')) {
      finish = { body: PALETTE.GRAPHITE, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('fe_safe')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.SOFT_BRONZE };
    } else if (id.includes('fe_clock')) {
      finish = { body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    } else if (id.includes('fe_planter')) {
      finish = { body: PALETTE.SOFT_BRONZE, front: PALETTE.OLIVE_GREEN };
    } else if (id.includes('fe_lamp_desk')) {
      finish = { body: PALETTE.BRUSHED_BRASS };
    }

    // --- ZONE 3: UNIFIED HALLWAY & RECEPTION ALCOVE ---
    else if (id.includes('hw_sofa')) {
      finish = { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT, front: PALETTE.MUTED_TERRACOTTA };
    } else if (id.includes('hw_chaise')) {
      finish = { fabric: PALETTE.MUTED_TERRACOTTA, body: PALETTE.BRUSHED_BRASS, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('hw_coffee_table')) {
      finish = { front: PALETTE.WARM_IVORY, wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('hw_rug')) {
      finish = { fabric: PALETTE.WARM_GREIGE, front: PALETTE.MUTED_TERRACOTTA };
    } else if (id.includes('hw_console')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    } else if (id.includes('hw_column')) {
      finish = { body: PALETTE.SOFT_BRONZE, front: PALETTE.WARM_IVORY };
    } else if (id.includes('hw_sculpture')) {
      finish = { body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('hw_perfume')) {
      finish = { body: PALETTE.BRUSHED_BRASS, front: PALETTE.MUTED_TERRACOTTA };
    } else if (id.includes('hw_intercom')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('hw_plant')) {
      finish = { body: PALETTE.MUTED_TERRACOTTA, front: PALETTE.SAGE_GREEN };
    } else if (id.includes('hw_planter')) {
      finish = { body: PALETTE.SOFT_BRONZE, front: PALETTE.OLIVE_GREEN };
    }

    // --- ZONE 4: BEDROOM (MASTER SUITE) ---
    else if (id.includes('br_bed')) {
      finish = { fabric: PALETTE.SOFT_CREAM, wood: PALETTE.DARK_WALNUT, front: PALETTE.DUSTY_BLUE };
    } else if (id.includes('br_nightstand')) {
      finish = { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    } else if (id.includes('br_lamp')) {
      finish = { body: PALETTE.BRUSHED_BRASS, fabric: PALETTE.SOFT_CREAM };
    } else if (id.includes('br_rug')) {
      finish = { fabric: PALETTE.WARM_GREIGE, front: PALETTE.DUSTY_BLUE };
    } else if (id.includes('br_vanity')) {
      finish = { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    } else if (id.includes('br_mirror')) {
      finish = { body: PALETTE.BRUSHED_BRASS, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('br_valet')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('br_luggage_bench')) {
      finish = { fabric: PALETTE.MUTED_TERRACOTTA, wood: PALETTE.DARK_WALNUT };
    } else if (id.includes('br_wardrobe')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('br_steam_cabinet')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.WARM_GREIGE };
    } else if (id.includes('br_lounge_chair')) {
      finish = { fabric: PALETTE.SAGE_GREEN, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('br_side_table')) {
      finish = { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('br_planter')) {
      finish = { body: PALETTE.WARM_GREIGE, front: PALETTE.SAGE_GREEN };
    }

    // --- ZONE 5: WORKING SPACE ---
    else if (id.startsWith('ws_desk')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.GRAPHITE, front: PALETTE.MUTED_TEAL };
    } else if (id.startsWith('ws_chair')) {
      finish = { fabric: PALETTE.GRAPHITE, body: PALETTE.GRAPHITE, front: PALETTE.MUTED_TEAL };
    } else if (id.startsWith('ws_power') || id.startsWith('ws_net')) {
      finish = { body: PALETTE.GRAPHITE };
    } else if (id.includes('ws_divider_shelf')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.SAGE_GREEN, body: PALETTE.GRAPHITE };
    } else if (id.includes('ws_rug')) {
      finish = { fabric: PALETTE.WARM_GREIGE, front: PALETTE.MUTED_TEAL };
    } else if (id.includes('ws_wall_storage')) {
      finish = { wood: PALETTE.DARK_WALNUT, front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('ws_server_rack')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.MUTED_TEAL };
    } else if (id.includes('ws_bass_trap')) {
      finish = { fabric: PALETTE.WARM_GREIGE, body: PALETTE.GRAPHITE };
    } else if (id.includes('ws_lounge_chair')) {
      finish = { fabric: PALETTE.SOFT_CREAM, front: PALETTE.MUTED_TEAL, wood: PALETTE.DARK_WALNUT };
    } else if (id.includes('ws_lounge_table')) {
      finish = { wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('ws_air_sensor')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('ws_plant')) {
      finish = { body: PALETTE.MUTED_TERRACOTTA, front: PALETTE.SAGE_GREEN };
    }

    // --- ZONE 6: KITCHEN ---
    else if (id.includes('k_stove') || id.includes('k_sink')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.SAGE_GREEN };
    } else if (id.includes('k_cab')) {
      finish = { front: PALETTE.SAGE_GREEN, wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_wall_cab')) {
      finish = { front: PALETTE.WARM_IVORY, wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_tall_pantry')) {
      finish = { front: PALETTE.SAGE_GREEN, wood: PALETTE.DARK_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_island')) {
      finish = { front: PALETTE.MARBLE_WHITE, wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_stool')) {
      finish = { fabric: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_table_round')) {
      finish = { wood: PALETTE.NATURAL_WALNUT, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('k_dchair')) {
      finish = { fabric: PALETTE.SOFT_CREAM, front: PALETTE.SAGE_GREEN, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('k_espresso') || id.includes('k_grinder') || id.includes('k_steam_oven') || id.includes('k_wine_rack')) {
      finish = { body: PALETTE.GRAPHITE, front: PALETTE.BRUSHED_BRASS, wood: PALETTE.DARK_WALNUT };
    }

    // --- ZONE 7 & 8: BATHROOMS 1 & 2 ---
    else if (id.includes('b1_wc') || id.includes('b2_wc')) {
      finish = { body: PALETTE.SOFT_CREAM, front: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('b1_basin') || id.includes('b2_basin')) {
      finish = { wood: PALETTE.NATURAL_WALNUT, front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('b1_mirror') || id.includes('b2_mirror')) {
      finish = { body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    } else if (id.includes('b1_towel') || id.includes('b2_towel')) {
      finish = { body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('b1_aroma')) {
      finish = { front: PALETTE.WARM_IVORY, body: PALETTE.BRUSHED_BRASS };
    } else if (id.includes('b2_hamper')) {
      finish = { fabric: PALETTE.WARM_GREIGE, wood: PALETTE.NATURAL_WALNUT };
    } else if (id.includes('b2_medicine_cab')) {
      finish = { body: PALETTE.BRUSHED_BRASS, front: PALETTE.WARM_IVORY };
    }

    // --- LIGHTING ---
    else if (type.includes('lamp') || type.includes('led_strip')) {
      finish = { body: PALETTE.WARM_IVORY, front: PALETTE.WARM_LIGHT };
    }

    // Sanitize finish object: ONLY keep wood, fabric, front, body
    const sanitizedFinish = {};
    if (finish.wood) sanitizedFinish.wood = finish.wood;
    if (finish.fabric) sanitizedFinish.fabric = finish.fabric;
    if (finish.front) sanitizedFinish.front = finish.front;
    if (finish.body) sanitizedFinish.body = finish.body;

    item.finish = sanitizedFinish;
    item.variant = null;
    if (item.rotation === undefined || item.rotation === null) item.rotation = 0;
    if (item.w === undefined || item.w === null) item.w = 1.0;
    if (item.d === undefined || item.d === null) item.d = 1.0;
    if (item.h === undefined || item.h === null) item.h = 1.0;

    return item;
  });

  // Verify Workstations in Working Space
  const wsDesks = enhancedFurniture.filter(f => f.id.startsWith('ws_desk_'));
  const wsChairs = enhancedFurniture.filter(f => f.id.startsWith('ws_chair_'));
  console.log(`Working Space Workstation Audit:`);
  console.log(` - Independent Desks: ${wsDesks.length} / 4`);
  console.log(` - Ergonomic Chairs: ${wsChairs.length} / 4`);
  if (wsDesks.length !== 4 || wsChairs.length !== 4) {
    throw new Error('Working Space workstation integrity compromised!');
  }

  // Construct updated building structure preserving floor & building settings
  const updatedFloor = {
    ...floor0,
    furniture: enhancedFurniture
  };

  const updatedBuilding = {
    ...currentSnap.building,
    floors: [updatedFloor]
  };

  console.log(`Saving styled building to plan "main" (base_revision: ${currentSnap.revision})...`);
  const saveRes = await ha.saveBuilding('main', updatedBuilding, currentSnap.revision, true);
  console.log(`SUCCESS! Plan "main" updated with NEW REVISION: ${saveRes.revision}`);

  // Re-fetch to verify persistence
  const verifiedSnap = await ha.getBuilding('main');
  console.log(`Verified persisted plan revision: ${verifiedSnap.revision}`);
  console.log(`Persisted rooms count: ${verifiedSnap.building.floors[0].rooms.length}`);
  console.log(`Persisted openings count: ${verifiedSnap.building.floors[0].openings.length}`);
  console.log(`Persisted furniture count: ${verifiedSnap.building.floors[0].furniture.length}`);

  ha.close();
  console.log('=== DOMOLUX MASTER INTERIOR STYLING COMPLETED SUCCESSFULLY ===');
}

applyStyling().catch(err => {
  console.error('Styling error:', err);
  process.exit(1);
});
