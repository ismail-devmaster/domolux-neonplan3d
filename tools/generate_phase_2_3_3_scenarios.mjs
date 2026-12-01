// Generates reproducible building models for Phase 2.3.3 scalability stress testing

export function generateTier(tier) {
  const configs = {
    0: { roomsX: 1, roomsZ: 1, furnPerRoom: 1, doorsPerRoom: 1, id: "tier0_minimal" },
    1: { roomsX: 1, roomsZ: 1, furnPerRoom: 8, doorsPerRoom: 4, id: "tier1_small_room" },
    2: { roomsX: 3, roomsZ: 1, furnPerRoom: 10, doorsPerRoom: 4, id: "tier2_typical_floor" },
    3: { roomsX: 3, roomsZ: 2, furnPerRoom: 11, doorsPerRoom: 3, id: "tier3_large_residential" },
    4: { roomsX: 5, roomsZ: 2, furnPerRoom: 14, doorsPerRoom: 3, id: "tier4_high_density_commercial" },
    5: { roomsX: 4, roomsZ: 4, furnPerRoom: 16, doorsPerRoom: 4, id: "tier5_extreme_stress" },
  };

  const cfg = configs[tier] ?? configs[0];
  const roomWidth = 6.0;
  const roomDepth = 5.0;

  const floor = {
    id: `fl_${cfg.id}`,
    name: `Level 01 — Stress ${cfg.id}`,
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms: [],
    openings: [],
    furniture: [],
    placements: [],
    background: null,
  };

  const floorMaterials = ["oak_smoked", "marble_calacatta", "walnut_american"];
  let furnIdx = 0;
  let openingIdx = 0;

  for (let rx = 0; rx < cfg.roomsX; rx++) {
    for (let rz = 0; rz < cfg.roomsZ; rz++) {
      const roomId = `room_${rx}_${rz}`;
      const x0 = rx * roomWidth;
      const z0 = rz * roomDepth;
      const x1 = x0 + roomWidth;
      const z1 = z0 + roomDepth;

      floor.rooms.push({
        id: roomId,
        name: `Room ${rx + 1}-${rz + 1}`,
        area_id: `area_${rx}_${rz}`,
        floor_material: floorMaterials[(rx + rz) % floorMaterials.length],
        points: [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ],
      });

      // Add architectural openings (doors)
      for (let d = 0; d < cfg.doorsPerRoom; d++) {
        const isPivot = (openingIdx % 2 === 0);
        const edge = (d % 4);
        const offset = 1.0 + (d * 1.2) % (roomWidth - 2.0);

        floor.openings.push({
          id: `door_${cfg.id}_${openingIdx++}`,
          room_id: roomId,
          edge,
          offset,
          width: isPivot ? 1.4 : 1.0,
          height: isPivot ? 2.8 : 2.4,
          sill: 0.0,
          type: "door",
          hinge: "left",
          leaves: 1,
          swing: isPivot ? "out" : "in",
          pack: isPivot
            ? "pack:domolux.architectural_doors:door_grand_pivot"
            : "pack:domolux.architectural_doors:door_flush_concealed",
          contact2: null,
          cover: null,
          contact: null,
          tilt: null,
        });
      }

      // Add furniture instances (DOMOLUX Executive Partner Desk & standard items)
      for (let f = 0; f < cfg.furnPerRoom; f++) {
        const isDomoluxDesk = (f % 2 === 0);
        const fx = x0 + 1.2 + ((f % 3) * 1.6);
        const fz = z0 + 1.0 + (Math.floor(f / 3) * 1.3);

        if (isDomoluxDesk) {
          floor.furniture.push({
            id: `furn_${cfg.id}_${furnIdx++}`,
            type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
            x: fx,
            z: fz,
            w: 2.2,
            d: 1.1,
            h: 0.76,
            rotation: (f % 4) * 90,
          });
        } else {
          // Alternative procedural furniture instance
          floor.furniture.push({
            id: `furn_${cfg.id}_${furnIdx++}`,
            type: "table",
            x: fx,
            z: fz,
            w: 1.6,
            d: 0.9,
            h: 0.74,
            rotation: 0,
          });
        }
      }
    }
  }

  return {
    version: 1,
    settings: {
      presentation_tier: true,
      wall_exterior: 0.28,
      wall_interior: 0.15,
      grid: 0.05,
    },
    floors: [floor],
    meta: {
      tier,
      id: cfg.id,
      roomsCount: floor.rooms.length,
      furnitureCount: floor.furniture.length,
      openingsCount: floor.openings.length,
      totalAssetsCount: floor.furniture.length + floor.openings.length,
    },
  };
}

export function generateResidentialProject() {
  const floor = {
    id: "fl_residential_showcase",
    name: "Ground Floor — DOMOLUX Luxury Residence",
    elevation: 0,
    height: 3.0,
    cut_height: 1.5,
    rooms: [
      {
        id: "room_foyer",
        name: "Grand Foyer",
        area_id: "foyer",
        floor_material: "marble_calacatta",
        points: [[0, 0], [5, 0], [5, 4], [0, 4]],
      },
      {
        id: "room_living",
        name: "Great Living Room",
        area_id: "living",
        floor_material: "walnut_american",
        points: [[5, 0], [13, 0], [13, 7], [5, 7]],
      },
      {
        id: "room_study",
        name: "Executive Study",
        area_id: "study",
        floor_material: "oak_smoked",
        points: [[0, 4], [5, 4], [5, 10], [0, 10]],
      },
      {
        id: "room_master_suite",
        name: "Master Suite",
        area_id: "bedroom",
        floor_material: "walnut_american",
        points: [[5, 7], [13, 7], [13, 12], [5, 12]],
      },
    ],
    openings: [
      {
        id: "door_main_entrance",
        room_id: "room_foyer",
        edge: 0,
        offset: 2.5,
        width: 1.4,
        height: 2.8,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "out",
        pack: "pack:domolux.architectural_doors:door_grand_pivot",
      },
      {
        id: "door_foyer_to_living",
        room_id: "room_foyer",
        edge: 1,
        offset: 2.0,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
      },
      {
        id: "door_foyer_to_study",
        room_id: "room_study",
        edge: 0,
        offset: 2.5,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
      },
      {
        id: "door_living_to_master",
        room_id: "room_master_suite",
        edge: 0,
        offset: 4.0,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
      },
    ],
    furniture: [
      {
        id: "furn_res_desk_01",
        type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
        x: 2.5,
        z: 7.0,
        w: 2.2,
        d: 1.1,
        h: 0.76,
        rotation: 90,
      },
      {
        id: "furn_res_table_01",
        type: "table",
        x: 9.0,
        z: 3.5,
        w: 2.4,
        d: 1.0,
        h: 0.75,
        rotation: 0,
      },
      {
        id: "furn_res_sofa_01",
        type: "sofa",
        x: 9.0,
        z: 5.5,
        w: 2.8,
        d: 1.1,
        h: 0.82,
        rotation: 180,
      },
      {
        id: "furn_res_bed_01",
        type: "bed",
        x: 9.0,
        z: 9.5,
        w: 2.0,
        d: 2.1,
        h: 0.65,
        rotation: 0,
      },
    ],
  };

  return {
    version: 1,
    settings: {
      presentation_tier: true,
      wall_exterior: 0.32,
      wall_interior: 0.18,
      grid: 0.05,
    },
    floors: [floor],
  };
}

export function generateCommercialProject() {
  const floor = {
    id: "fl_commercial_showcase",
    name: "Level 14 — DOMOLUX Executive Corporate Suite",
    elevation: 0,
    height: 3.4,
    cut_height: 1.6,
    rooms: [
      {
        id: "comm_reception",
        name: "Executive Gallery & Reception",
        area_id: "reception",
        floor_material: "marble_calacatta",
        points: [[0, 0], [8, 0], [8, 6], [0, 6]],
      },
      {
        id: "comm_boardroom",
        name: "Presidential Boardroom",
        area_id: "boardroom",
        floor_material: "walnut_american",
        points: [[8, 0], [18, 0], [18, 8], [8, 8]],
      },
      {
        id: "comm_partner_office_1",
        name: "Senior Partner Suite A",
        area_id: "office_a",
        floor_material: "oak_smoked",
        points: [[0, 6], [8, 6], [8, 12], [0, 12]],
      },
      {
        id: "comm_partner_office_2",
        name: "Senior Partner Suite B",
        area_id: "office_b",
        floor_material: "oak_smoked",
        points: [[8, 8], [18, 8], [18, 14], [8, 14]],
      },
    ],
    openings: [
      {
        id: "door_comm_main",
        room_id: "comm_reception",
        edge: 0,
        offset: 4.0,
        width: 1.4,
        height: 2.8,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "out",
        pack: "pack:domolux.architectural_doors:door_grand_pivot",
      },
      {
        id: "door_comm_boardroom",
        room_id: "comm_boardroom",
        edge: 3,
        offset: 3.0,
        width: 1.4,
        height: 2.8,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_grand_pivot",
      },
      {
        id: "door_comm_partner_a",
        room_id: "comm_partner_office_1",
        edge: 0,
        offset: 4.0,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
      },
      {
        id: "door_comm_partner_b",
        room_id: "comm_partner_office_2",
        edge: 3,
        offset: 3.0,
        width: 1.0,
        height: 2.4,
        sill: 0.0,
        type: "door",
        hinge: "left",
        leaves: 1,
        swing: "in",
        pack: "pack:domolux.architectural_doors:door_flush_concealed",
      },
    ],
    furniture: [
      {
        id: "furn_comm_desk_a",
        type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
        x: 4.0,
        z: 9.0,
        w: 2.2,
        d: 1.1,
        h: 0.76,
        rotation: 0,
      },
      {
        id: "furn_comm_desk_b",
        type: "pack:domolux.foundation_desk_pilot:fur_exec_partner_desk",
        x: 13.0,
        z: 11.0,
        w: 2.2,
        d: 1.1,
        h: 0.76,
        rotation: 0,
      },
      {
        id: "furn_comm_conf_table",
        type: "table",
        x: 13.0,
        z: 4.0,
        w: 4.2,
        d: 1.4,
        h: 0.75,
        rotation: 0,
      },
    ],
  };

  return {
    version: 1,
    settings: {
      presentation_tier: true,
      wall_exterior: 0.35,
      wall_interior: 0.20,
      grid: 0.05,
    },
    floors: [floor],
  };
}
