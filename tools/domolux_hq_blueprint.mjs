// Master Architectural Blueprint Builder for:
// "DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS — MASTER ARCHITECTURAL BUILD"
// Footprint: 15.64 m x 55.82 m (x: [-15.03, +0.61], z: [-26.38, +29.44])
// Levels: L1 Medical Clinic (0.0m), L2 Design Startup (4.0m),
//         L3 DOMOLUX Flagship HQ (7.6m), L4 Law Firm (11.2m), Roof Sky Terrace (14.8m)

const PACK_ID = "domolux.signature_assets_phase_2_4";
const sig = (id) => `pack:${PACK_ID}:${id}`;

// Semantic finishes (strictly limited to wood, fabric, front, body with 6-digit hex)
const F = {
  SMOKED_OAK: "#3B2B22",
  AM_WALNUT: "#5A3B28",
  WARM_OAK: "#B88C62",
  IVORY_STONE: "#ECE6DC",
  CALACATTA: "#F4F1EA",
  CHARCOAL: "#22252D",
  BRASS: "#B99A5B",
  TEAL_CLINIC: "#487E7B",
  SAGE: "#6F8168",
  CREAM_FABRIC: "#E6DFD3",
  SLATE_FABRIC: "#454D5C",
  COGNAC: "#8C5230",
};

function furn(id, type, x, z, w, d, h, rotation = 0, extra = {}) {
  return {
    id,
    type,
    x: Number(x.toFixed(3)),
    z: Number(z.toFixed(3)),
    w: Number(w.toFixed(3)),
    d: Number(d.toFixed(3)),
    h: Number(h.toFixed(3)),
    rotation,
    variant: extra.variant ?? null,
    name: extra.name ?? null,
    show_name: false,
    finish: extra.finish ?? null,
    ...(extra.mount_y !== undefined ? { mount_y: extra.mount_y } : {}),
    ...(extra.entity ? { entity: extra.entity } : {}),
    ...(extra.glow_color ? { glow_color: extra.glow_color } : {}),
    ...(extra.glow_scale ? { glow_scale: extra.glow_scale } : {}),
    ...(extra.sign_text ? { sign_text: extra.sign_text, sign_color: extra.sign_color ?? "#37e0ff" } : {}),
  };
}

function open(id, room_id, edge, offset, type, width, height, sill = 0, extra = {}) {
  return {
    id,
    room_id,
    edge,
    offset: Number(offset.toFixed(3)),
    type,
    width: Number(width.toFixed(3)),
    height: Number(height.toFixed(3)),
    sill: Number(sill.toFixed(3)),
    hinge: extra.hinge ?? "left",
    leaves: extra.leaves ?? (type === "window" ? 2 : 1),
    swing: extra.swing ?? "in",
    style: extra.style ?? null,
    shut: extra.shut ?? false,
  };
}

function room(id, name, points, floor_material, extra = {}) {
  return {
    id,
    name,
    area_id: null,
    points,
    floor_material,
    wall_color: extra.wall_color ?? "#F0ECE4",
    wall_colors: extra.wall_colors ?? null,
    wall_thickness: extra.wall_thickness ?? null,
    ...(extra.wall_heights ? { wall_heights: extra.wall_heights } : {}),
  };
}

// Shared diamond central spine room generator for coherent vertical stacking across L1, L2, L3, L4
function makeCentralSpine(id, name, floorMat, wallColor) {
  return room(
    id,
    name,
    [
      [-7.87, -19.33],
      [-6.44, -19.33],
      [-6.44, -5.0],
      [0.61, -2.8],
      [0.61, 1.8],
      [-6.44, 4.0],
      [-6.44, 22.39],
      [-7.87, 22.39],
    ],
    floorMat,
    {
      wall_color: wallColor,
      wall_thickness: [0.14, 0.14, 0.14, 0.22, 0.14, 0.14, 0.14, 0.22],
    }
  );
}

// Build Level 01: Premium Medical Clinic & Grand Arrival Lobby (elev 0.0, h 3.8)
function buildLevel01() {
  const rooms = [
    room("l1_north_treatment", "Diagnostic & Treatment Suite 1", [[-7.69, -26.38], [0.61, -26.38], [0.61, -19.33], [-7.69, -19.33]], "marble_calacatta", {
      wall_color: "#F5F6F7",
      wall_thickness: [0.22, 0.22, 0.14, 0.22],
    }),
    room("l1_consult_1", "Private Medical Consultation 1", [[-6.44, -19.21], [0.61, -19.21], [0.61, -9.26], [-6.44, -9.26]], "oak", {
      wall_color: "#F4F1EB",
      wall_thickness: [0.14, 0.22, 0.14, 0.14],
    }),
    makeCentralSpine("l1_grand_lobby", "Grand Arrival Lobby & Clinic Reception", "marble_calacatta", "#F2EFE9"),
    room("l1_exam_suite_2", "Examination & Recovery Suite 2", [[-6.44, 8.32], [0.61, 8.32], [0.61, 18.27], [-6.44, 18.27]], "tiles", {
      wall_color: "#F4F6F7",
      wall_thickness: [0.14, 0.22, 0.22, 0.14],
    }),
    room("l1_patient_waiting", "VIP Patient Waiting Sanctuary", [[-7.87, 22.39], [0.43, 22.39], [0.43, 29.44], [-7.87, 29.44]], "oak_smoked", {
      wall_color: "#EFECE4",
      wall_thickness: [0.22, 0.22, 0.22, 0.22],
    }),
    room("l1_sterile_lab", "Clinical Prep & Sterile Lab", [[-15.03, 10.66], [-7.94, 10.66], [-7.94, 20.61], [-15.03, 20.61]], "tiles", {
      wall_color: "#F5F7F8",
      wall_thickness: [0.22, 0.14, 0.22, 0.22],
    }),
    room("l1_records_storage", "Medical Records & Archive Suite", [[-15.03, 20.61], [-7.94, 20.61], [-7.94, 29.44], [-15.03, 29.44]], "stone", {
      wall_color: "#EFECE5",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
    room("l1_patient_wc_1", "Patient Accessible Restroom", [[-11.32, 1.84], [-7.87, 1.84], [-7.87, 4.37], [-11.32, 4.37]], "marble_calacatta", {
      wall_color: "#F4F2EE",
      wall_thickness: [0.22, 0.14, 0.14, 0.22],
    }),
    room("l1_patient_wc_2", "Staff Clinical Restroom", [[-11.32, 4.84], [-7.87, 4.84], [-7.87, 7.64], [-11.32, 7.64]], "tiles", {
      wall_color: "#F4F2EE",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
  ];

  const openings = [
    open("l1_main_entrance", "l1_grand_lobby", 7, 22.89, "door", 2.2, 2.8, 0, { leaves: 2, style: "front_glass" }),
    open("l1_door_treat1", "l1_north_treatment", 2, 7.2, "door", 1.1, 2.2),
    open("l1_door_consult1", "l1_consult_1", 3, 6.74, "door", 1.0, 2.2),
    open("l1_door_exam2", "l1_exam_suite_2", 3, 5.47, "door", 1.0, 2.2),
    open("l1_door_waiting", "l1_patient_waiting", 0, 0.72, "door", 1.2, 2.4, 0, { leaves: 2, style: "glass" }),
    open("l1_door_sterile", "l1_sterile_lab", 1, 2.14, "door", 1.0, 2.2),
    open("l1_door_records", "l1_records_storage", 0, 3.5, "door", 0.9, 2.1),
    open("l1_door_wc1", "l1_patient_wc_1", 1, 1.26, "door", 0.9, 2.1),
    open("l1_door_wc2", "l1_patient_wc_2", 1, 1.4, "door", 0.9, 2.1),
    open("l1_win_lobby_e", "l1_grand_lobby", 3, 2.3, "window", 3.2, 2.4, 0.4, { style: "glass_wall" }),
    open("l1_win_treat1_n", "l1_north_treatment", 0, 4.15, "window", 3.6, 2.2, 0.7),
    open("l1_win_consult1_e", "l1_consult_1", 1, 4.98, "window", 2.8, 2.0, 0.7),
    open("l1_win_exam2_e", "l1_exam_suite_2", 1, 4.97, "window", 2.8, 2.0, 0.7),
    open("l1_win_waiting_s", "l1_patient_waiting", 2, 4.15, "window", 4.2, 2.4, 0.5),
    open("l1_win_waiting_e", "l1_patient_waiting", 1, 3.52, "window", 2.6, 2.2, 0.6),
    open("l1_win_sterile_s", "l1_sterile_lab", 2, 3.54, "window", 2.6, 1.8, 0.8),
  ];

  const furniture = [
    // Core staircase L1 -> L2
    furn("l1_stairs_core", "stairs_u", -4.9, -2.2, 2.4, 2.6, 4.0, 90, {
      name: "Main Architectural Staircase L1-L2",
      finish: { wood: F.WARM_OAK, body: F.CALACATTA },
    }),
    // Grand Arrival Lobby & Reception
    furn("l1_col_n", sig("arch_column_cladding"), -5.9, -4.4, 0.65, 0.65, 2.8, 0, { name: "Lobby Column Cladding North" }),
    furn("l1_col_s", sig("arch_column_cladding"), -5.9, 3.4, 0.65, 0.65, 2.8, 0, { name: "Lobby Column Cladding South" }),
    furn("l1_reception_desk", "desk", -2.3, 0.4, 2.6, 0.9, 1.02, 90, {
      name: "Clinic Concierge Desk",
      finish: { wood: F.WARM_OAK, front: F.CALACATTA, body: F.CALACATTA },
    }),
    furn("l1_reception_chair", "office_chair", -1.4, 0.4, 0.68, 0.68, 1.0, 90, { finish: { fabric: F.TEAL_CLINIC } }),
    furn("l1_lobby_console", sig("builtin_entry_console"), -7.15, 7.2, 1.4, 0.35, 0.28, 270, { name: "Clinic Arrival Console" }),
    furn("l1_lobby_bench", sig("bio_planter_bench"), -2.2, 2.3, 2.2, 0.7, 0.95, 180, { name: "Lobby Biophilic Seating Bench" }),
    furn("l1_lobby_tree", sig("bio_indoor_tree_planter"), -0.3, -2.1, 1.1, 1.1, 2.4, 0, { name: "Lobby Sculptural Tree Planter" }),
    furn("l1_lobby_pendant", sig("light_pendant_cluster"), -2.2, 0.4, 1.1, 1.1, 1.4, 0, { entity: "light.l1_lobby", glow_color: "#fff1dc" }),
    furn("l1_spine_chan_1", sig("light_linear_channel"), -7.15, -10.5, 2.4, 0.08, 0.08, 90, { entity: "light.l1_lobby", glow_color: "#f8f4ee" }),
    furn("l1_spine_chan_2", sig("light_linear_channel"), -7.15, 13.5, 2.4, 0.08, 0.08, 90, { entity: "light.l1_lobby", glow_color: "#f8f4ee" }),
    // VIP Waiting Sanctuary
    furn("l1_wait_divider", sig("arch_slatted_divider"), -5.4, 23.8, 2.2, 0.18, 2.7, 0, { name: "Waiting Acoustic Slat Screen" }),
    furn("l1_wait_moss", sig("bio_moss_acoustic_hex"), -7.68, 26.2, 2.0, 0.15, 1.8, 270, { name: "Waiting Wellness Moss Panel" }),
    furn("l1_wait_niche", sig("arch_wall_niche"), -3.6, 22.62, 1.2, 0.28, 2.1, 0, { name: "Wellness Display Niche" }),
    furn("l1_wait_sofa", "sofa", -3.4, 27.9, 2.8, 0.95, 0.82, 180, { finish: { fabric: F.CREAM_FABRIC, wood: F.WARM_OAK } }),
    furn("l1_wait_arm_1", "armchair", -1.1, 26.2, 0.85, 0.85, 0.82, 90, { finish: { fabric: F.TEAL_CLINIC, wood: F.WARM_OAK } }),
    furn("l1_wait_arm_2", "armchair", -5.7, 26.2, 0.85, 0.85, 0.82, 270, { finish: { fabric: F.TEAL_CLINIC, wood: F.WARM_OAK } }),
    furn("l1_wait_table", "coffee_table", -3.4, 26.2, 1.3, 0.8, 0.42, 0, { finish: { wood: F.WARM_OAK, body: F.CALACATTA } }),
    furn("l1_wait_part", sig("bio_architectural_partition"), -0.8, 23.6, 2.0, 0.4, 2.4, 90, { name: "Waiting Planter Screen" }),
    furn("l1_wait_pendant", sig("light_pendant_cluster"), -3.4, 26.2, 1.1, 1.1, 1.4, 0, { entity: "light.l1_waiting", glow_color: "#ffecd4" }),
    // Treatment Suite 1 (North)
    furn("l1_t1_cove", sig("arch_cove_ceiling"), -3.4, -22.8, 3.0, 3.0, 0.25, 0, { entity: "light.l1_clinic", glow_color: "#f4f8ff" }),
    furn("l1_t1_couch", "bed", -3.4, -22.8, 1.05, 2.1, 0.88, 0, { name: "Clinical Examination Couch", finish: { fabric: F.TEAL_CLINIC, body: F.CALACATTA } }),
    furn("l1_t1_cabinet", "kitchen", -5.8, -25.9, 3.0, 0.65, 0.92, 0, { name: "Sterile Instrumentation Counter", finish: { front: F.CALACATTA, body: F.IVORY_STONE } }),
    furn("l1_t1_sink", "sink", -2.2, -25.9, 0.9, 0.65, 0.92, 0, { finish: { body: F.CALACATTA } }),
    furn("l1_t1_pantry", sig("builtin_pantry_cabinet"), -7.1, -21.2, 1.2, 0.65, 2.4, 270, { name: "Sterile Supply Tower" }),
    // Private Consultation 1
    furn("l1_c1_panel", sig("arch_fluted_wall_panel"), -2.9, -19.05, 2.4, 0.08, 2.7, 0, { name: "Consultation Acoustic Boiserie" }),
    furn("l1_c1_desk", "desk", -2.9, -14.8, 2.0, 0.9, 0.76, 0, { finish: { wood: F.WARM_OAK, body: F.CALACATTA } }),
    furn("l1_c1_doc_chair", "office_chair", -2.9, -15.8, 0.7, 0.7, 1.0, 0, { finish: { fabric: F.TEAL_CLINIC } }),
    furn("l1_c1_pat_1", "armchair", -3.6, -13.4, 0.78, 0.78, 0.82, 180, { finish: { fabric: F.CREAM_FABRIC } }),
    furn("l1_c1_pat_2", "armchair", -2.2, -13.4, 0.78, 0.78, 0.82, 180, { finish: { fabric: F.CREAM_FABRIC } }),
    furn("l1_c1_track", sig("light_magnetic_track"), -2.9, -14.5, 2.0, 0.06, 0.18, 0, { entity: "light.l1_clinic", glow_color: "#fff7ec" }),
    // Examination Suite 2
    furn("l1_e2_couch", "bed", -2.8, 13.3, 1.05, 2.1, 0.88, 90, { name: "Patient Treatment Bed 2", finish: { fabric: F.SAGE, body: F.CALACATTA } }),
    furn("l1_e2_desk", "desk", -5.1, 9.2, 1.6, 0.75, 0.76, 0, { finish: { wood: F.WARM_OAK } }),
    furn("l1_e2_chair", "office_chair", -5.1, 10.1, 0.65, 0.65, 0.98, 180, { finish: { fabric: F.SAGE } }),
    furn("l1_e2_sink", "sink", -2.8, 17.8, 1.0, 0.65, 0.92, 180),
    furn("l1_e2_moss", sig("bio_moss_acoustic_hex"), -0.1, 13.3, 2.0, 0.15, 1.8, 90),
    // Sterile Prep & Archive
    furn("l1_lab_counter", "kitchen", -11.5, 11.2, 3.6, 0.65, 0.92, 0, { finish: { front: F.CALACATTA, body: F.IVORY_STONE } }),
    furn("l1_lab_sink", "sink", -14.0, 11.2, 0.9, 0.65, 0.92, 0),
    furn("l1_lab_fridge", "fridge", -14.4, 15.6, 0.75, 0.7, 1.9, 270, { name: "Medical Cold Storage" }),
    furn("l1_lab_wardrobe", sig("builtin_wardrobe_bay"), -11.5, 19.9, 2.0, 0.6, 2.4, 180, { name: "Clinical Scrubs & PPE Bay" }),
    furn("l1_arc_shelf_1", "shelf", -14.4, 24.5, 2.2, 0.45, 2.2, 270, { finish: { wood: F.WARM_OAK } }),
    furn("l1_arc_shelf_2", "shelf", -14.4, 27.2, 2.2, 0.45, 2.2, 270, { finish: { wood: F.WARM_OAK } }),
    furn("l1_arc_desk", "desk", -10.5, 25.0, 1.8, 0.8, 0.76, 90),
    // Restrooms
    furn("l1_wc1_vanity", sig("builtin_double_vanity"), -10.0, 2.25, 1.8, 0.55, 0.85, 0),
    furn("l1_wc1_wc", "wc", -10.6, 3.85, 0.48, 0.68, 0.78, 0),
    furn("l1_wc1_sconce", sig("light_wall_washer_sconce"), -8.9, 1.98, 0.15, 0.12, 0.45, 0, { entity: "light.l1_clinic" }),
    furn("l1_wc2_sink", "washbasin", -10.5, 5.2, 0.8, 0.5, 0.85, 0),
    furn("l1_wc2_wc", "wc", -10.5, 7.1, 0.48, 0.68, 0.78, 180),
  ];

  const placements = [
    { entity_id: "light.l1_lobby", x: -2.5, z: 0.0, y: 3.6, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l1_clinic", x: -2.9, z: -14.5, y: 3.6, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l1_waiting", x: -3.4, z: 26.0, y: 3.6, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l1_clinic", x: -3.0, z: 13.3, y: 3.6, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l1_clinic", x: -11.5, z: 15.6, y: 3.6, mount: "ceiling", rotation: 0, glow_scale: 1.2 },
  ];

  return {
    id: "floor_level_01_clinic",
    name: "Level 01 — Premium Medical Clinic",
    elevation: 0.0,
    height: 3.8,
    cut_height: 3.75,
    rooms,
    openings,
    furniture,
    placements,
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: { theta: 0.65, phi: 0.9, radius: 34, target: { x: -7.2, y: 1.2, z: 1.5 } },
  };
}

// Build Level 02: Contemporary Design Startup (elev 4.0, h 3.4)
function buildLevel02() {
  const rooms = [
    room("l2_presentation", "Client Critique & Pitch Theater", [[-7.69, -26.38], [0.61, -26.38], [0.61, -19.33], [-7.69, -19.33]], "marble_calacatta", {
      wall_color: "#EDEAE3",
      wall_thickness: [0.22, 0.22, 0.14, 0.22],
    }),
    room("l2_open_studio", "Collaborative Product & UI Studio", [[-6.44, -19.21], [0.61, -19.21], [0.61, -9.26], [-6.44, -9.26]], "walnut_american", {
      wall_color: "#EFECE6",
      wall_thickness: [0.14, 0.22, 0.14, 0.14],
    }),
    makeCentralSpine("l2_studio_foyer", "Design Studio Foyer & Innovation Gallery", "oak_smoked", "#EEEBE4"),
    room("l2_focus_pods", "Quiet Focus Suites & Sketch Lounge", [[-6.44, 8.32], [0.61, 8.32], [0.61, 18.27], [-6.44, 18.27]], "oak", {
      wall_color: "#EFECE6",
      wall_thickness: [0.14, 0.22, 0.22, 0.14],
    }),
    room("l2_cmf_workshop", "CMF Material & Industrial Prototyping Lab", [[-7.87, 22.39], [0.43, 22.39], [0.43, 29.44], [-7.87, 29.44]], "concrete", {
      wall_color: "#EAE7E1",
      wall_thickness: [0.22, 0.22, 0.22, 0.22],
    }),
    room("l2_espresso_lounge", "Espresso Bar & Team Pantry", [[-15.03, 10.66], [-7.94, 10.66], [-7.94, 20.61], [-15.03, 20.61]], "oak_smoked", {
      wall_color: "#EEEBE4",
      wall_thickness: [0.22, 0.14, 0.22, 0.22],
    }),
    room("l2_archive_print", "Studio Plotter & Model Storage", [[-15.03, 20.61], [-7.94, 20.61], [-7.94, 29.44], [-15.03, 29.44]], "concrete", {
      wall_color: "#EAE7E1",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
    room("l2_wc_1", "Studio Restroom 1", [[-11.32, 1.84], [-7.87, 1.84], [-7.87, 4.37], [-11.32, 4.37]], "tiles", {
      wall_color: "#ECE9E2",
      wall_thickness: [0.22, 0.14, 0.14, 0.22],
    }),
    room("l2_wc_2", "Studio Restroom 2", [[-11.32, 4.84], [-7.87, 4.84], [-7.87, 7.64], [-11.32, 7.64]], "tiles", {
      wall_color: "#ECE9E2",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
  ];

  const openings = [
    open("l2_door_core_w", "l2_studio_foyer", 7, 22.89, "door", 1.2, 2.3, 0, { style: "glass" }),
    open("l2_door_pitch", "l2_presentation", 2, 7.2, "door", 1.2, 2.2),
    open("l2_door_studio", "l2_open_studio", 3, 6.74, "door", 1.2, 2.2, 0, { style: "glass" }),
    open("l2_door_focus", "l2_focus_pods", 3, 5.47, "door", 1.0, 2.2, 0, { style: "glass" }),
    open("l2_door_cmf", "l2_cmf_workshop", 0, 0.72, "door", 1.2, 2.2),
    open("l2_door_espresso", "l2_espresso_lounge", 1, 2.14, "door", 1.1, 2.2),
    open("l2_door_print", "l2_archive_print", 0, 3.5, "door", 0.9, 2.1),
    open("l2_door_wc1", "l2_wc_1", 1, 1.26, "door", 0.85, 2.1),
    open("l2_door_wc2", "l2_wc_2", 1, 1.4, "door", 0.85, 2.1),
    open("l2_win_foyer_e", "l2_studio_foyer", 3, 2.3, "window", 3.2, 2.0, 0.5),
    open("l2_win_pitch_n", "l2_presentation", 0, 4.15, "window", 3.6, 1.9, 0.6),
    open("l2_win_studio_e", "l2_open_studio", 1, 4.98, "window", 2.8, 1.9, 0.6),
    open("l2_win_focus_e", "l2_focus_pods", 1, 4.97, "window", 2.8, 1.9, 0.6),
    open("l2_win_cmf_s", "l2_cmf_workshop", 2, 4.15, "window", 4.2, 2.0, 0.5),
    open("l2_win_cmf_e", "l2_cmf_workshop", 1, 3.52, "window", 2.6, 1.9, 0.6),
    open("l2_win_espresso_s", "l2_espresso_lounge", 2, 3.54, "window", 2.6, 1.8, 0.6),
  ];

  const furniture = [
    // Vertical Core Stair L2 -> L3 + Glass Balustrade around floor cutout
    furn("l2_stairs_core", "stairs_u", -4.9, -2.2, 2.4, 2.6, 3.6, 90, {
      name: "Studio Staircase L2-L3",
      finish: { wood: F.AM_WALNUT, body: F.CHARCOAL },
    }),
    furn("l2_bal_e", sig("arch_glass_balustrade"), -3.55, -2.2, 2.5, 0.12, 1.05, 90, { name: "L2 Atrium Balustrade East" }),
    furn("l2_bal_s", sig("arch_glass_balustrade"), -4.9, -0.82, 2.4, 0.12, 1.05, 0, { name: "L2 Atrium Balustrade South" }),
    furn("l2_foyer_console", sig("builtin_entry_console"), -2.2, 1.5, 1.4, 0.35, 0.28, 180),
    furn("l2_foyer_bench", sig("bio_planter_bench"), -2.0, 2.6, 2.2, 0.7, 0.95, 180),
    furn("l2_foyer_tree", sig("bio_indoor_tree_planter"), -0.4, -1.8, 1.1, 1.1, 2.4, 0),
    furn("l2_foyer_pendant", sig("light_pendant_cluster"), -1.8, 0.0, 1.1, 1.1, 1.4, 0, { entity: "light.l2_studio", glow_color: "#ffe4be" }),
    // Pitch Theater (North)
    furn("l2_pitch_media", sig("builtin_media_wall"), -7.32, -22.8, 3.2, 0.45, 2.4, 270, { name: "Design Pitch Presentation Wall" }),
    furn("l2_pitch_moss", sig("bio_moss_acoustic_hex"), -2.5, -26.22, 2.0, 0.15, 1.8, 0),
    furn("l2_pitch_table", "table", -2.5, -22.8, 3.8, 1.35, 0.76, 0, { finish: { wood: F.AM_WALNUT, body: F.CHARCOAL } }),
    furn("l2_pitch_c1", "chair", -3.8, -21.8, 0.52, 0.52, 0.85, 180),
    furn("l2_pitch_c2", "chair", -2.5, -21.8, 0.52, 0.52, 0.85, 180),
    furn("l2_pitch_c3", "chair", -1.2, -21.8, 0.52, 0.52, 0.85, 180),
    furn("l2_pitch_c4", "chair", -3.8, -23.8, 0.52, 0.52, 0.85, 0),
    furn("l2_pitch_c5", "chair", -2.5, -23.8, 0.52, 0.52, 0.85, 0),
    furn("l2_pitch_c6", "chair", -1.2, -23.8, 0.52, 0.52, 0.85, 0),
    furn("l2_pitch_cove", sig("arch_cove_ceiling"), -2.5, -22.8, 3.0, 3.0, 0.25, 0, { entity: "light.l2_studio" }),
    // Open Collaborative Studio (Varied clusters, not identical rows!)
    furn("l2_stu_slat", sig("arch_slatted_divider"), -4.4, -14.2, 2.2, 0.18, 2.7, 90),
    furn("l2_stu_bench", "table", -1.8, -16.2, 3.2, 1.3, 0.76, 0, { name: "UX Team Workbench", finish: { wood: F.AM_WALNUT } }),
    furn("l2_stu_oc1", "office_chair", -2.6, -17.1, 0.65, 0.65, 0.98, 0, { finish: { fabric: F.COGNAC } }),
    furn("l2_stu_oc2", "office_chair", -1.0, -17.1, 0.65, 0.65, 0.98, 0, { finish: { fabric: F.COGNAC } }),
    furn("l2_stu_oc3", "office_chair", -2.6, -15.3, 0.65, 0.65, 0.98, 180, { finish: { fabric: F.COGNAC } }),
    furn("l2_stu_oc4", "office_chair", -1.0, -15.3, 0.65, 0.65, 0.98, 180, { finish: { fabric: F.COGNAC } }),
    furn("l2_stu_huddle_tbl", "table_round", -2.0, -11.5, 1.6, 1.6, 0.75, 0, { name: "Brand Sprint Pod Table", finish: { wood: F.WARM_OAK } }),
    furn("l2_stu_hc1", "armchair", -3.2, -11.5, 0.75, 0.75, 0.82, 270, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l2_stu_hc2", "armchair", -0.8, -11.5, 0.75, 0.75, 0.82, 90, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l2_stu_track_1", sig("light_magnetic_track"), -1.8, -16.2, 2.0, 0.06, 0.18, 0, { entity: "light.l2_studio" }),
    furn("l2_stu_track_2", sig("light_magnetic_track"), -2.0, -11.5, 2.0, 0.06, 0.18, 90, { entity: "light.l2_studio" }),
    // Focus Pods & Sketch Lounge
    furn("l2_foc_bio", sig("bio_architectural_partition"), -3.0, 13.2, 2.4, 0.4, 2.4, 0, { name: "Studio Focus Biophilic Screen" }),
    furn("l2_foc_desk_1", "desk", -4.4, 10.2, 1.8, 0.85, 0.76, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l2_foc_ch_1", "office_chair", -4.4, 11.2, 0.65, 0.65, 0.98, 180),
    furn("l2_foc_desk_2", "desk", -1.4, 10.2, 1.8, 0.85, 0.76, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l2_foc_ch_2", "office_chair", -1.4, 11.2, 0.65, 0.65, 0.98, 180),
    furn("l2_foc_sofa", "sofa", -3.0, 16.8, 2.4, 0.95, 0.82, 180, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l2_foc_ct", "coffee_table", -3.0, 15.2, 1.1, 0.7, 0.42, 0),
    furn("l2_foc_chan", sig("light_linear_channel"), -2.9, 10.2, 2.4, 0.08, 0.08, 0, { entity: "light.l2_studio" }),
    // CMF Workshop (South Wing)
    furn("l2_cmf_island", sig("builtin_waterfall_island"), -3.5, 25.8, 2.8, 1.1, 0.92, 0, { name: "CMF Material Sample Island" }),
    furn("l2_cmf_panel", sig("arch_fluted_wall_panel"), -7.68, 26.0, 2.4, 0.08, 2.7, 270),
    furn("l2_cmf_shelf", "shelf", -0.2, 26.0, 2.8, 0.45, 2.2, 90, { name: "Industrial Model Shelving" }),
    furn("l2_cmf_niche", sig("arch_wall_niche"), -3.5, 22.65, 1.2, 0.28, 2.1, 0),
    // Espresso Bar & Lounge
    furn("l2_esp_pantry", sig("builtin_pantry_cabinet"), -14.5, 12.8, 1.2, 0.65, 2.4, 270),
    furn("l2_esp_island", "island", -12.2, 13.0, 2.4, 0.9, 0.92, 90, { finish: { wood: F.SMOKED_OAK, front: F.CALACATTA } }),
    furn("l2_esp_bs1", "bar_stool", -11.2, 12.2, 0.45, 0.45, 0.75, 90),
    furn("l2_esp_bs2", "bar_stool", -11.2, 13.6, 0.45, 0.45, 0.75, 90),
    furn("l2_esp_sofa", "sofa_l", -11.5, 18.2, 2.6, 1.8, 0.82, 180, { finish: { fabric: F.COGNAC } }),
    furn("l2_esp_pendant", sig("light_pendant_cluster"), -12.2, 13.0, 1.1, 1.1, 1.4, 0, { entity: "light.l2_studio" }),
    // Plotter / Model Room
    furn("l2_prt_tbl", "table", -11.5, 24.8, 2.4, 1.1, 0.85, 0, { name: "3D Print & Large Format Table" }),
    furn("l2_prt_ward", sig("builtin_wardrobe_bay"), -14.5, 26.8, 2.0, 0.6, 2.4, 270),
    // Restrooms
    furn("l2_wc1_v", sig("builtin_double_vanity"), -10.0, 2.25, 1.8, 0.55, 0.85, 0),
    furn("l2_wc1_w", "wc", -10.6, 3.85, 0.48, 0.68, 0.78, 0),
    furn("l2_wc2_v", "washbasin", -10.5, 5.2, 0.8, 0.5, 0.85, 0),
    furn("l2_wc2_w", "wc", -10.5, 7.1, 0.48, 0.68, 0.78, 180),
  ];

  const placements = [
    { entity_id: "light.l2_studio", x: -2.2, z: 0.0, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l2_studio", x: -2.5, z: -22.8, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l2_studio", x: -2.4, z: -14.0, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l2_studio", x: -3.0, z: 13.3, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l2_studio", x: -3.5, z: 25.8, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l2_studio", x: -11.5, z: 15.6, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
  ];

  return {
    id: "floor_level_02_design",
    name: "Level 02 — Contemporary Design Startup",
    elevation: 4.0,
    height: 3.4,
    cut_height: 3.35,
    rooms,
    openings,
    furniture,
    placements,
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: { theta: 0.65, phi: 0.9, radius: 34, target: { x: -7.2, y: 1.2, z: 1.5 } },
  };
}

// Build Level 03: DOMOLUX SIGNATURE HEADQUARTERS (elev 7.6, h 3.4)
// Preserves the EXACT 8 rooms and 15 openings of canonical main / p26e3877b1c Level 03!
function buildLevel03() {
  const rooms = [
    room("room_xtqh68ky", "DOMOLUX Flagship Boardroom", [[-7.69, -26.38], [0.61, -26.38], [0.61, -19.33], [-7.69, -19.33]], "marble_calacatta", {
      wall_color: "#EFECE4",
      wall_thickness: [0.22, 0.22, 0.14, 0.22],
    }),
    room("room_l8eb4249", "Smart-Home Experience Showroom", [[-6.44, -19.21], [0.61, -19.21], [0.61, -9.26], [-6.44, -9.26]], "oak_smoked", {
      wall_color: "#EDE9E0",
      wall_thickness: [0.14, 0.22, 0.14, 0.14],
    }),
    makeCentralSpine("room_x1imhc3n", "Executive Reception & Gallery Spine", "marble_calacatta", "#F2EEE6"),
    room("room_x302p2u4", "Executive Office & Client Lounge", [[-6.44, 8.32], [0.61, 8.32], [0.61, 18.27], [-6.44, 18.27]], "walnut_american", {
      wall_color: "#EDE8DF",
      wall_thickness: [0.14, 0.22, 0.22, 0.14],
    }),
    room("room_r6p4p7wk", "Smart-Home Tech & Automation Lab", [[-7.87, 22.39], [0.43, 22.39], [0.43, 29.44], [-7.87, 29.44]], "stone", {
      wall_color: "#EAE7E0",
      wall_thickness: [0.22, 0.22, 0.22, 0.22],
    }),
    room("room_04jkxwkl", "DOMOLUX Hospitality & Tasting Bar", [[-15.03, 10.66], [-7.94, 10.66], [-7.94, 20.61], [-15.03, 20.61]], "marble_calacatta", {
      wall_color: "#F0ECE4",
      wall_thickness: [0.22, 0.14, 0.22, 0.22],
    }),
    room("room_g85ebnty", "Executive Washroom Suite 1", [[-11.32, 1.84], [-7.87, 1.84], [-7.87, 4.37], [-11.32, 4.37]], "marble_calacatta", {
      wall_color: "#F2EFE8",
      wall_thickness: [0.22, 0.14, 0.14, 0.22],
    }),
    room("room_8xyhdtqp", "Executive Washroom Suite 2", [[-11.32, 4.84], [-7.87, 4.84], [-7.87, 7.64], [-11.32, 7.64]], "marble_calacatta", {
      wall_color: "#F2EFE8",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
  ];

  // Exact 15 canonical openings matching main / p26e3877b1c Level 03!
  const openings = [
    open("opening_door_meeting", "room_xtqh68ky", 2, 7.71, "door", 0.9, 2.1),
    open("opening_door_fethi", "room_l8eb4249", 3, 6.74, "door", 0.9, 2.1),
    open("opening_door_bath1", "room_g85ebnty", 1, 1.26, "door", 0.8, 2.1),
    open("opening_door_bath2", "room_8xyhdtqp", 1, 1.4, "door", 0.8, 2.1),
    open("opening_door_kitchen", "room_04jkxwkl", 1, 2.14, "door", 0.9, 2.1),
    open("opening_door_bedroom", "room_x302p2u4", 3, 5.47, "door", 0.9, 2.1),
    open("opening_door_workingspace", "room_r6p4p7wk", 0, 0.67, "door", 0.9, 2.1),
    open("opening_door_main_entrance", "room_x1imhc3n", 7, 22.89, "door", 1.1, 2.2),
    open("opening_win_meeting_north", "room_xtqh68ky", 0, 4.15, "window", 3.2, 1.5, 0.8),
    open("opening_win_fethi_east", "room_l8eb4249", 1, 4.98, "window", 2.2, 1.5, 0.8),
    open("opening_win_hallway_east", "room_x1imhc3n", 3, 2.3, "window", 2.8, 1.6, 0.6),
    open("opening_win_bedroom_east", "room_x302p2u4", 1, 4.97, "window", 2.2, 1.5, 0.8),
    open("opening_win_kitchen_south", "room_04jkxwkl", 2, 3.54, "window", 2.6, 1.8, 0.2),
    open("opening_win_ws_south", "room_r6p4p7wk", 2, 4.15, "window", 3.2, 1.5, 0.8),
    open("opening_win_ws_east", "room_r6p4p7wk", 1, 3.52, "window", 2.4, 1.5, 0.8),
  ];

  const furniture = [
    // ---- ZONE A: EXECUTIVE RECEPTION & ARCHITECTURAL SPINE ----
    furn("l3_stairs_core", "stairs_u", -4.9, -2.2, 2.4, 2.6, 3.6, 90, {
      name: "Flagship Atrium Staircase L3-L4",
      finish: { wood: F.AM_WALNUT, body: F.CALACATTA },
    }),
    furn("l3_bal_e", sig("arch_glass_balustrade"), -3.55, -2.2, 2.5, 0.12, 1.05, 90, { name: "L3 Atrium Glass Balustrade East" }),
    furn("l3_bal_s", sig("arch_glass_balustrade"), -4.9, -0.82, 2.4, 0.12, 1.05, 0, { name: "L3 Atrium Glass Balustrade South" }),
    furn("l3_rec_desk", "desk", -2.2, 0.4, 2.4, 0.9, 1.04, 90, {
      name: "DOMOLUX Flagship Reception Monolith",
      finish: { wood: F.AM_WALNUT, front: F.CALACATTA, body: F.CALACATTA },
    }),
    furn("l3_rec_chair", "office_chair", -1.3, 0.4, 0.68, 0.68, 1.0, 90, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l3_rec_console", sig("builtin_entry_console"), -6.66, -7.2, 1.4, 0.35, 0.28, 90, { name: "Gallery Entry Floating Console" }),
    furn("l3_rec_col_n", sig("arch_column_cladding"), -3.4, -3.8, 0.65, 0.65, 2.8, 0, { name: "Fluted Oak Arrival Column North" }),
    furn("l3_rec_col_s", sig("arch_column_cladding"), -5.95, 3.3, 0.65, 0.65, 2.8, 0, { name: "Fluted Oak Arrival Column South" }),
    furn("l3_rec_niche", sig("arch_wall_niche"), -6.58, 14.5, 1.2, 0.28, 2.1, 90, { name: "Gallery Illuminated Calacatta Niche" }),
    furn("l3_rec_tree", sig("bio_indoor_tree_planter"), -0.3, -2.0, 1.1, 1.1, 2.4, 0, { name: "Atrium Hero Sculptural Tree" }),
    furn("l3_rec_bench", sig("bio_planter_bench"), -2.2, 2.4, 2.2, 0.7, 0.95, 180, { name: "Executive Reception Planter Bench" }),
    furn("l3_rec_pendant", sig("light_pendant_cluster"), -2.2, 0.4, 1.1, 1.1, 1.4, 0, { entity: "light.l3_reception", glow_color: "#ffecd0" }),
    furn("l3_spine_lin_n", sig("light_linear_channel"), -7.15, -12.5, 2.4, 0.08, 0.08, 90, { entity: "light.l3_reception", glow_color: "#fff8f0" }),
    furn("l3_spine_lin_s", sig("light_linear_channel"), -7.15, 12.5, 2.4, 0.08, 0.08, 90, { entity: "light.l3_reception", glow_color: "#fff8f0" }),
    furn("l3_spine_sconce_1", sig("light_wall_washer_sconce"), -7.73, 5.2, 0.15, 0.12, 0.45, 270, { entity: "light.l3_reception", glow_color: "#ffe2bc" }),
    furn("l3_spine_sconce_2", sig("light_wall_washer_sconce"), -7.73, 14.5, 0.15, 0.12, 0.45, 270, { entity: "light.l3_reception", glow_color: "#ffe2bc" }),

    // ---- ZONE B: SMART-HOME EXPERIENCE SHOWROOM (room_l8eb4249) ----
    furn("l3_sh_media", sig("builtin_media_wall"), -2.9, -18.78, 3.2, 0.45, 2.4, 0, { name: "DOMOLUX Smart-Home Hero Media Wall" }),
    furn("l3_sh_fluted_l", sig("arch_fluted_wall_panel"), -2.9, -9.45, 2.4, 0.08, 2.7, 180, { name: "Showroom Acoustic Walnut Fluted Feature" }),
    furn("l3_sh_sconce_1", sig("light_wall_washer_sconce"), -0.9, -19.05, 0.15, 0.12, 0.45, 0, { entity: "light.l3_showroom", glow_color: "#ffdfba" }),
    furn("l3_sh_sconce_2", sig("light_wall_washer_sconce"), -4.9, -19.05, 0.15, 0.12, 0.45, 0, { entity: "light.l3_showroom", glow_color: "#ffdfba" }),
    furn("l3_sh_track", sig("light_magnetic_track"), -2.9, -11.2, 2.0, 0.06, 0.18, 0, { entity: "light.l3_showroom", glow_color: "#fff4e4" }),
    furn("l3_sh_divider", sig("arch_slatted_divider"), -4.8, -14.5, 2.2, 0.18, 2.7, 90, { name: "Showroom Threshold Slat Divider" }),
    furn("l3_sh_biopart", sig("bio_architectural_partition"), -0.3, -11.2, 2.4, 0.4, 2.4, 90, { name: "Showroom Biophilic Control Screen" }),
    furn("l3_sh_sofa", "sofa_l", -2.2, -14.5, 2.9, 1.9, 0.82, 180, { name: "Living Scenario Sofa Suite", finish: { fabric: F.CREAM_FABRIC, wood: F.AM_WALNUT } }),
    furn("l3_sh_ct", "coffee_table", -2.4, -16.4, 1.2, 0.75, 0.42, 0, { finish: { wood: F.AM_WALNUT, body: F.CALACATTA } }),
    furn("l3_sh_rug", "rug", -2.3, -15.4, 3.6, 3.2, 0.02, 0),
    furn("l3_sh_ctrl_panel", "wall_switch", -6.28, -16.0, 0.24, 0.05, 0.24, 270, { name: "DOMOLUX Tactile Scene Interface" }),
    furn("l3_sh_smart_disp", "tv_wall", -6.22, -12.0, 1.4, 0.08, 0.85, 270, { name: "Smart Home Telemetry Matrix Display" }),

    // ---- ZONE D: DOMOLUX EXECUTIVE BOARDROOM (room_xtqh68ky) ----
    furn("l3_brd_media", sig("builtin_media_wall"), -7.25, -22.8, 3.2, 0.45, 2.4, 270, { name: "Boardroom 8K Architecture Display Wall" }),
    furn("l3_brd_moss", sig("bio_moss_acoustic_hex"), -1.4, -26.22, 2.0, 0.15, 1.8, 0, { name: "Boardroom Moss Acoustic Relief" }),
    furn("l3_brd_col_ne", sig("arch_column_cladding"), 0.15, -25.9, 0.65, 0.65, 2.8, 0),
    furn("l3_brd_table", "table", -3.0, -22.8, 4.4, 1.5, 0.76, 0, { name: "DOMOLUX Boardroom Conference Table", finish: { wood: F.AM_WALNUT, body: F.CHARCOAL } }),
    furn("l3_brd_c1", "chair", -4.6, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c2", "chair", -3.5, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c3", "chair", -2.4, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c4", "chair", -1.3, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c5", "chair", -4.6, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c6", "chair", -3.5, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c7", "chair", -2.4, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_c8", "chair", -1.3, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.COGNAC } }),
    furn("l3_brd_tree", sig("bio_indoor_tree_planter"), -0.1, -20.1, 1.1, 1.1, 2.4, 0),
    furn("l3_brd_cove", sig("arch_cove_ceiling"), -3.0, -22.8, 3.0, 3.0, 0.25, 0, { entity: "light.l3_boardroom", glow_color: "#fff3df" }),
    furn("l3_brd_chan", sig("light_linear_channel"), -3.0, -22.8, 2.4, 0.08, 0.08, 0, { entity: "light.l3_boardroom", glow_color: "#ffffff" }),

    // ---- ZONE C & E: CEO EXECUTIVE OFFICE & COLLABORATION LOUNGE (room_x302p2u4) ----
    furn("l3_ceo_fluted", sig("arch_fluted_wall_panel"), -2.9, 8.48, 2.4, 0.08, 2.7, 0, { name: "CEO Walnut Fluted Feature Wall" }),
    furn("l3_ceo_niche", sig("arch_wall_niche"), -6.2, 10.6, 1.2, 0.28, 2.1, 270, { name: "CEO Sculptural Object Niche" }),
    furn("l3_ceo_wardrobe", sig("builtin_wardrobe_bay"), -5.2, 17.85, 2.0, 0.6, 2.4, 180, { name: "CEO Executive Coat & Storage Bay" }),
    furn("l3_ceo_desk", "desk", -2.9, 10.6, 2.2, 0.95, 0.76, 0, { name: "CEO Architectural Executive Desk", finish: { wood: F.AM_WALNUT, body: F.CHARCOAL } }),
    furn("l3_ceo_chair", "office_chair", -2.9, 9.5, 0.72, 0.72, 1.05, 0, { finish: { fabric: F.COGNAC } }),
    furn("l3_ceo_slat", sig("arch_slatted_divider"), -4.4, 13.8, 2.2, 0.18, 2.7, 0, { name: "Executive Study / Lounge Screen" }),
    furn("l3_ceo_sofa", "sofa", -2.2, 16.9, 2.5, 0.92, 0.82, 180, { name: "Client Collaboration Lounge Sofa", finish: { fabric: F.CREAM_FABRIC, wood: F.AM_WALNUT } }),
    furn("l3_ceo_arm", "armchair", -0.5, 15.2, 0.85, 0.85, 0.82, 90, { finish: { fabric: F.COGNAC } }),
    furn("l3_ceo_ct", "coffee_table", -2.2, 15.3, 1.1, 0.7, 0.42, 0, { finish: { wood: F.CALACATTA } }),
    furn("l3_ceo_tree", sig("bio_indoor_tree_planter"), -0.2, 9.0, 1.1, 1.1, 2.4, 0),
    furn("l3_ceo_pendant", sig("light_pendant_cluster"), -2.2, 15.5, 1.1, 1.1, 1.4, 0, { entity: "light.l3_exec", glow_color: "#ffebd0" }),

    // ---- ZONE F: SMART-HOME TECH LAB & R&D BENCH (room_r6p4p7wk) ----
    furn("l3_lab_bench", "table", -3.4, 26.2, 3.6, 1.3, 0.86, 0, { name: "Smart-Home Hardware Test Bench", finish: { wood: F.CHARCOAL, body: F.BRASS } }),
    furn("l3_lab_oc1", "office_chair", -4.4, 25.2, 0.65, 0.65, 0.98, 0),
    furn("l3_lab_oc2", "office_chair", -2.4, 25.2, 0.65, 0.65, 0.98, 0),
    furn("l3_lab_pantry", sig("builtin_pantry_cabinet"), -7.35, 27.0, 1.2, 0.65, 2.4, 270, { name: "Lab Instrumentation & Rack Tower" }),
    furn("l3_lab_slat", sig("arch_slatted_divider"), -5.4, 24.4, 2.2, 0.18, 2.7, 90),
    furn("l3_lab_moss", sig("bio_moss_acoustic_hex"), -3.4, 22.55, 2.0, 0.15, 1.8, 0),
    furn("l3_lab_track_1", sig("light_magnetic_track"), -3.4, 26.2, 2.0, 0.06, 0.18, 0, { entity: "light.l3_lab", glow_color: "#f2f6ff" }),
    furn("l3_lab_sock", "wall_socket", -7.75, 25.0, 0.16, 0.05, 0.16, 270),
    furn("l3_lab_ap", "wifi_ap", -3.4, 29.0, 0.25, 0.25, 0.08, 180),

    // ---- ZONE G1: HOSPITALITY BAR & CLIENT TASTING KITCHEN (room_04jkxwkl) ----
    furn("l3_kit_island", sig("builtin_waterfall_island"), -11.4, 14.5, 2.8, 1.1, 0.92, 0, { name: "DOMOLUX Bookmatched Calacatta Tasting Island" }),
    furn("l3_kit_bs1", "bar_stool", -12.3, 13.4, 0.44, 0.44, 0.74, 0),
    furn("l3_kit_bs2", "bar_stool", -11.4, 13.4, 0.44, 0.44, 0.74, 0),
    furn("l3_kit_bs3", "bar_stool", -10.5, 13.4, 0.44, 0.44, 0.74, 0),
    furn("l3_kit_pantry_1", sig("builtin_pantry_cabinet"), -14.5, 12.2, 1.2, 0.65, 2.4, 270, { name: "Hospitality Espresso Tower" }),
    furn("l3_kit_pantry_2", sig("builtin_pantry_cabinet"), -14.5, 13.6, 1.2, 0.65, 2.4, 270, { name: "Hospitality Wine & Beverage Tower" }),
    furn("l3_kit_bench", sig("bio_planter_bench"), -9.2, 18.2, 2.2, 0.7, 0.95, 90, { name: "Tasting Lounge Planter Bench" }),
    furn("l3_kit_round", "table_round", -12.2, 18.2, 1.3, 1.3, 0.75, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l3_kit_c1", "chair", -13.1, 18.2, 0.5, 0.5, 0.84, 270),
    furn("l3_kit_c2", "chair", -11.3, 18.2, 0.5, 0.5, 0.84, 90),
    furn("l3_kit_pendant", sig("light_pendant_cluster"), -11.4, 14.5, 1.1, 1.1, 1.4, 0, { entity: "light.l3_hospitality", glow_color: "#ffebd0" }),

    // ---- ZONE G2 & G3: EXECUTIVE WASHROOMS (room_g85ebnty & room_8xyhdtqp) ----
    furn("l3_b1_vanity", sig("builtin_double_vanity"), -10.0, 2.25, 1.8, 0.55, 0.85, 0, { name: "Executive Bath 1 Dual Vanity" }),
    furn("l3_b1_wc", "wc", -10.6, 3.85, 0.48, 0.68, 0.78, 0),
    furn("l3_b1_sconce", sig("light_wall_washer_sconce"), -8.9, 1.98, 0.15, 0.12, 0.45, 0, { entity: "light.l3_reception" }),
    furn("l3_b2_vanity", sig("builtin_double_vanity"), -10.0, 5.25, 1.8, 0.55, 0.85, 0, { name: "Executive Bath 2 Dual Vanity" }),
    furn("l3_b2_wc", "wc", -10.6, 7.1, 0.48, 0.68, 0.78, 180),
    furn("l3_b2_sconce", sig("light_wall_washer_sconce"), -8.9, 4.98, 0.15, 0.12, 0.45, 0, { entity: "light.l3_reception" }),
  ];

  const placements = [
    { entity_id: "light.l3_reception", x: -2.2, z: 0.4, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l3_showroom", x: -2.9, z: -14.2, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l3_boardroom", x: -3.0, z: -22.8, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l3_exec", x: -2.9, z: 13.3, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l3_lab", x: -3.4, z: 26.2, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l3_hospitality", x: -11.4, z: 15.6, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
  ];

  return {
    id: "floor_level_03_domolux",
    name: "Level 03 — DOMOLUX Headquarters",
    elevation: 7.6,
    height: 3.4,
    cut_height: 3.35,
    rooms,
    openings,
    furniture,
    placements,
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: { theta: 0.65, phi: 0.9, radius: 34, target: { x: -7.2, y: 1.2, z: 1.5 } },
  };
}

// Build Level 04: Premium Law Firm (elev 11.2, h 3.4)
function buildLevel04() {
  const rooms = [
    room("l4_boardroom", "Grand Legal Boardroom & Arbitrations", [[-7.69, -26.38], [0.61, -26.38], [0.61, -19.33], [-7.69, -19.33]], "walnut_american", {
      wall_color: "#EAE6DD",
      wall_thickness: [0.22, 0.22, 0.14, 0.22],
    }),
    room("l4_law_library", "Law Library & Jurisprudence Archive", [[-6.44, -19.21], [0.61, -19.21], [0.61, -9.26], [-6.44, -9.26]], "walnut_american", {
      wall_color: "#EAE6DD",
      wall_thickness: [0.14, 0.22, 0.14, 0.14],
    }),
    makeCentralSpine("l4_legal_reception", "Formal Legal Reception & Lobby Spine", "marble_calacatta", "#EFEBE3"),
    room("l4_managing_partner", "Senior Managing Partner Chambers", [[-6.44, 8.32], [0.61, 8.32], [0.61, 18.27], [-6.44, 18.27]], "walnut_american", {
      wall_color: "#ECE8DF",
      wall_thickness: [0.14, 0.22, 0.22, 0.14],
    }),
    room("l4_associates", "Associate Chambers & Legal Bullpen", [[-7.87, 22.39], [0.43, 22.39], [0.43, 29.44], [-7.87, 29.44]], "oak_smoked", {
      wall_color: "#ECE8E0",
      wall_thickness: [0.22, 0.22, 0.22, 0.22],
    }),
    room("l4_client_counsel", "Confidential Client Counsel Suite", [[-15.03, 10.66], [-7.94, 10.66], [-7.94, 20.61], [-15.03, 20.61]], "oak_smoked", {
      wall_color: "#ECE8E0",
      wall_thickness: [0.22, 0.14, 0.22, 0.22],
    }),
    room("l4_document_vault", "Secure Legal Evidence & Case Vault", [[-15.03, 20.61], [-7.94, 20.61], [-7.94, 29.44], [-15.03, 29.44]], "stone", {
      wall_color: "#E8E4DC",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
    room("l4_wc_1", "Partner Restroom 1", [[-11.32, 1.84], [-7.87, 1.84], [-7.87, 4.37], [-11.32, 4.37]], "marble_calacatta", {
      wall_color: "#EFECE6",
      wall_thickness: [0.22, 0.14, 0.14, 0.22],
    }),
    room("l4_wc_2", "Client Restroom 2", [[-11.32, 4.84], [-7.87, 4.84], [-7.87, 7.64], [-11.32, 7.64]], "marble_calacatta", {
      wall_color: "#EFECE6",
      wall_thickness: [0.14, 0.14, 0.22, 0.22],
    }),
  ];

  const openings = [
    open("l4_door_board", "l4_boardroom", 2, 7.2, "door", 1.2, 2.2),
    open("l4_door_lib", "l4_law_library", 3, 6.74, "door", 1.0, 2.2),
    open("l4_door_partner", "l4_managing_partner", 3, 5.47, "door", 1.0, 2.2),
    open("l4_door_assoc", "l4_associates", 0, 0.72, "door", 1.2, 2.2),
    open("l4_door_counsel", "l4_client_counsel", 1, 2.14, "door", 1.0, 2.2),
    open("l4_door_vault", "l4_document_vault", 0, 3.5, "door", 0.9, 2.1),
    open("l4_door_wc1", "l4_wc_1", 1, 1.26, "door", 0.85, 2.1),
    open("l4_door_wc2", "l4_wc_2", 1, 1.4, "door", 0.85, 2.1),
    open("l4_win_foyer_e", "l4_legal_reception", 3, 2.3, "window", 3.2, 2.0, 0.5),
    open("l4_win_board_n", "l4_boardroom", 0, 4.15, "window", 3.6, 1.9, 0.6),
    open("l4_win_lib_e", "l4_law_library", 1, 4.98, "window", 2.8, 1.9, 0.6),
    open("l4_win_part_e", "l4_managing_partner", 1, 4.97, "window", 2.8, 1.9, 0.6),
    open("l4_win_assoc_s", "l4_associates", 2, 4.15, "window", 4.2, 2.0, 0.5),
    open("l4_win_assoc_e", "l4_associates", 1, 3.52, "window", 2.6, 1.9, 0.6),
    open("l4_win_counsel_s", "l4_client_counsel", 2, 3.54, "window", 2.6, 1.8, 0.6),
  ];

  const furniture = [
    // Staircase L4 -> Roof + Glass Balustrade
    furn("l4_stairs_core", "stairs_u", -4.9, -2.2, 2.4, 2.6, 3.6, 90, {
      name: "Penthouse Staircase L4-Roof",
      finish: { wood: F.AM_WALNUT, body: F.CALACATTA },
    }),
    furn("l4_bal_e", sig("arch_glass_balustrade"), -3.55, -2.2, 2.5, 0.12, 1.05, 90),
    furn("l4_bal_s", sig("arch_glass_balustrade"), -4.9, -0.82, 2.4, 0.12, 1.05, 0),
    // Reception
    furn("l4_rec_desk", "desk", -2.2, 0.4, 2.4, 0.9, 1.02, 90, { finish: { wood: F.AM_WALNUT, front: F.CALACATTA } }),
    furn("l4_rec_chair", "office_chair", -1.3, 0.4, 0.68, 0.68, 1.0, 90, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_rec_console", sig("builtin_entry_console"), -7.15, -6.5, 1.4, 0.35, 0.28, 270),
    furn("l4_rec_sofa", "sofa", -2.2, 2.4, 2.4, 0.92, 0.82, 180, { finish: { fabric: F.SLATE_FABRIC, wood: F.AM_WALNUT } }),
    furn("l4_rec_tree", sig("bio_indoor_tree_planter"), -0.3, -1.9, 1.1, 1.1, 2.4, 0),
    furn("l4_rec_pendant", sig("light_pendant_cluster"), -2.2, 0.4, 1.1, 1.1, 1.4, 0, { entity: "light.l4_law", glow_color: "#ffecd4" }),
    // Grand Legal Boardroom
    furn("l4_brd_fluted", sig("arch_fluted_wall_panel"), -7.52, -22.8, 2.4, 0.08, 2.7, 270),
    furn("l4_brd_moss", sig("bio_moss_acoustic_hex"), -1.5, -26.22, 2.0, 0.15, 1.8, 0),
    furn("l4_brd_table", "table", -3.2, -22.8, 4.4, 1.5, 0.76, 0, { finish: { wood: F.AM_WALNUT, body: F.CHARCOAL } }),
    furn("l4_brd_c1", "chair", -4.6, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_c2", "chair", -3.2, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_c3", "chair", -1.8, -21.7, 0.52, 0.52, 0.86, 180, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_c4", "chair", -4.6, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_c5", "chair", -3.2, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_c6", "chair", -1.8, -23.9, 0.52, 0.52, 0.86, 0, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_brd_chan", sig("light_linear_channel"), -3.2, -22.8, 2.4, 0.08, 0.08, 0, { entity: "light.l4_law" }),
    // Law Library
    furn("l4_lib_sh1", "shelf", -3.5, -18.8, 3.6, 0.45, 2.3, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l4_lib_sh2", "shelf", -3.5, -9.7, 3.6, 0.45, 2.3, 180, { finish: { wood: F.AM_WALNUT } }),
    furn("l4_lib_slat", sig("arch_slatted_divider"), -4.4, -14.2, 2.2, 0.18, 2.7, 90),
    furn("l4_lib_tbl", "table", -1.8, -14.2, 2.4, 1.1, 0.76, 90, { finish: { wood: F.AM_WALNUT } }),
    furn("l4_lib_c1", "chair", -2.6, -14.2, 0.5, 0.5, 0.84, 270),
    furn("l4_lib_c2", "chair", -1.0, -14.2, 0.5, 0.5, 0.84, 90),
    furn("l4_lib_track", sig("light_magnetic_track"), -1.8, -14.2, 2.0, 0.06, 0.18, 90, { entity: "light.l4_law" }),
    // Senior Managing Partner Chambers
    furn("l4_part_fluted", sig("arch_fluted_wall_panel"), -2.9, 8.48, 2.4, 0.08, 2.7, 0),
    furn("l4_part_niche", sig("arch_wall_niche"), -6.2, 10.6, 1.2, 0.28, 2.1, 270),
    furn("l4_part_desk", "desk", -2.9, 10.6, 2.2, 0.95, 0.76, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l4_part_chair", "office_chair", -2.9, 9.5, 0.72, 0.72, 1.04, 0, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_part_ward", sig("builtin_wardrobe_bay"), -5.2, 17.85, 2.0, 0.6, 2.4, 180),
    furn("l4_part_sofa", "sofa", -2.2, 16.9, 2.4, 0.92, 0.82, 180, { finish: { fabric: F.COGNAC } }),
    furn("l4_part_cove", sig("arch_cove_ceiling"), -2.9, 13.3, 3.0, 3.0, 0.25, 0, { entity: "light.l4_law" }),
    // Associate Bullpen
    furn("l4_ass_d1", "desk", -5.2, 24.5, 1.8, 0.85, 0.76, 0, { finish: { wood: F.SMOKED_OAK } }),
    furn("l4_ass_o1", "office_chair", -5.2, 25.5, 0.65, 0.65, 0.98, 180),
    furn("l4_ass_d2", "desk", -2.0, 24.5, 1.8, 0.85, 0.76, 0, { finish: { wood: F.SMOKED_OAK } }),
    furn("l4_ass_o2", "office_chair", -2.0, 25.5, 0.65, 0.65, 0.98, 180),
    furn("l4_ass_d3", "desk", -3.6, 28.0, 2.0, 0.85, 0.76, 180, { finish: { wood: F.SMOKED_OAK } }),
    furn("l4_ass_o3", "office_chair", -3.6, 27.0, 0.65, 0.65, 0.98, 0),
    furn("l4_ass_chan", sig("light_linear_channel"), -3.6, 26.0, 2.4, 0.08, 0.08, 0, { entity: "light.l4_law" }),
    // Client Counsel & Vault
    furn("l4_cns_tbl", "table_round", -11.5, 15.6, 1.8, 1.8, 0.76, 0, { finish: { wood: F.AM_WALNUT } }),
    furn("l4_cns_a1", "armchair", -12.9, 15.6, 0.8, 0.8, 0.84, 270, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_cns_a2", "armchair", -10.1, 15.6, 0.8, 0.8, 0.84, 90, { finish: { fabric: F.SLATE_FABRIC } }),
    furn("l4_cns_bio", sig("bio_architectural_partition"), -11.5, 12.2, 2.4, 0.4, 2.4, 0),
    furn("l4_vlt_sh1", "shelf", -14.4, 24.5, 2.2, 0.45, 2.2, 270),
    furn("l4_vlt_sh2", "shelf", -14.4, 27.2, 2.2, 0.45, 2.2, 270),
    // Restrooms
    furn("l4_wc1_v", sig("builtin_double_vanity"), -10.0, 2.25, 1.8, 0.55, 0.85, 0),
    furn("l4_wc1_w", "wc", -10.6, 3.85, 0.48, 0.68, 0.78, 0),
    furn("l4_wc2_v", "washbasin", -10.5, 5.2, 0.8, 0.5, 0.85, 0),
    furn("l4_wc2_w", "wc", -10.5, 7.1, 0.48, 0.68, 0.78, 180),
  ];

  const placements = [
    { entity_id: "light.l4_law", x: -2.2, z: 0.4, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l4_law", x: -3.2, z: -22.8, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l4_law", x: -2.9, z: -14.2, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l4_law", x: -2.9, z: 13.3, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l4_law", x: -3.6, z: 26.0, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l4_law", x: -11.5, z: 15.6, y: 3.2, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
  ];

  return {
    id: "floor_level_04_law",
    name: "Level 04 — Premium Law Firm",
    elevation: 11.2,
    height: 3.4,
    cut_height: 3.35,
    rooms,
    openings,
    furniture,
    placements,
    background: null,
    outdoor: [],
    walls: [],
    ha_floor: null,
    start_view: { theta: 0.65, phi: 0.9, radius: 34, target: { x: -7.2, y: 1.2, z: 1.5 } },
  };
}

// Build Level 05 (Roof): Luxury Landscaped Rooftop Terrace & Sky Pavilion (elev 14.8, h 3.0)
function buildRooftop() {
  const rooms = [
    room(
      "roof_sky_pavilion",
      "Rooftop Sky Arrival Pavilion",
      [
        [-7.87, -5.0],
        [0.61, -2.8],
        [0.61, 4.0],
        [-7.87, 4.0],
      ],
      "marble_calacatta",
      {
        wall_color: "#F2EEE6",
        wall_thickness: [0.20, 0.20, 0.20, 0.20],
      }
    ),
    room(
      "roof_mech_bay",
      "Screened Rooftop MEP & Chillers",
      [
        [-15.03, 1.84],
        [-7.87, 1.84],
        [-7.87, 10.66],
        [-15.03, 10.66],
      ],
      "concrete",
      {
        wall_color: "#D8D4CC",
        wall_thickness: [0.22, 0.18, 0.22, 0.22],
        wall_heights: [2.2, 2.2, 2.2, 2.2],
      }
    ),
  ];

  const openings = [
    open("roof_door_north", "roof_sky_pavilion", 0, 4.2, "door", 2.4, 2.4, 0, { leaves: 2, style: "glass" }),
    open("roof_door_south", "roof_sky_pavilion", 2, 4.2, "door", 2.4, 2.4, 0, { leaves: 2, style: "glass" }),
    open("roof_win_east", "roof_sky_pavilion", 1, 3.4, "window", 3.4, 2.2, 0.4, { style: "glass_wall" }),
    open("roof_door_mech", "roof_mech_bay", 1, 4.4, "door", 1.1, 2.0),
  ];

  const outdoor = [
    // Perimeter architectural balustrade / safety fence around entire 15.64m x 55.82m deck
    {
      id: "roof_perimeter_rail",
      type: "fence",
      height: 1.15,
      outline: true,
      points: [
        [-14.95, -26.3],
        [0.53, -26.3],
        [0.53, 29.36],
        [-14.95, 29.36],
      ],
    },
    // North Sky Deck Terrace (Architectural stone paving over North wing)
    {
      id: "roof_north_terrace",
      type: "terrace",
      name: "North Executive Sky Deck",
      points: [
        [-14.8, -26.1],
        [0.38, -26.1],
        [0.38, -5.2],
        [-14.8, -5.2],
      ],
    },
    // West Link Promenade Terrace
    {
      id: "roof_west_promenade",
      type: "terrace",
      name: "West Sky Promenade",
      points: [
        [-14.8, -5.2],
        [-8.0, -5.2],
        [-8.0, 1.7],
        [-14.8, 1.7],
      ],
    },
    // South Sunset Executive Garden Terrace
    {
      id: "roof_south_terrace",
      type: "terrace",
      name: "South Sunset Reception Terrace",
      points: [
        [-14.8, 10.8],
        [0.38, 10.8],
        [0.38, 29.2],
        [-14.8, 29.2],
      ],
    },
    // South East extension around pavilion
    {
      id: "roof_se_terrace",
      type: "terrace",
      points: [
        [-7.75, 4.1],
        [0.38, 4.1],
        [0.38, 10.8],
        [-7.75, 10.8],
      ],
    },
    // Landscaped Lawn Zones on Roof
    {
      id: "roof_north_lawn",
      type: "lawn",
      name: "North Rooftop Garden Lawn",
      points: [
        [-14.2, -25.0],
        [-8.4, -25.0],
        [-8.4, -8.0],
        [-14.2, -8.0],
      ],
    },
    {
      id: "roof_south_lawn",
      type: "lawn",
      name: "South Botanical Lawn",
      points: [
        [-14.2, 13.0],
        [-8.4, 13.0],
        [-8.4, 28.0],
        [-14.2, 28.0],
      ],
    },
    // Architectural Pergolas framing outdoor dining & lounge
    {
      id: "roof_north_pergola",
      type: "pergola",
      name: "North Pergola Lounge",
      height: 2.75,
      bracing: true,
      points: [
        [-7.2, -23.5],
        [-0.4, -23.5],
        [-0.4, -14.5],
        [-7.2, -14.5],
      ],
    },
    {
      id: "roof_south_pergola",
      type: "pergola",
      name: "South Sunset Dining Pergola",
      height: 2.75,
      bracing: true,
      points: [
        [-7.2, 15.0],
        [-0.4, 15.0],
        [-0.4, 24.5],
        [-7.2, 24.5],
      ],
    },
    // Perimeter Landscaped Planter Hedges
    {
      id: "roof_hedge_nw",
      type: "hedge",
      height: 0.9,
      points: [
        [-14.5, -25.4],
        [-13.8, -25.4],
        [-13.8, -7.2],
        [-14.5, -7.2],
      ],
    },
    {
      id: "roof_hedge_sw",
      type: "hedge",
      height: 0.9,
      points: [
        [-14.5, 12.2],
        [-13.8, 12.2],
        [-13.8, 28.4],
        [-14.5, 28.4],
      ],
    },
  ];

  const furniture = [
    // Sky Pavilion Core Arrivals & Hospitality Bar
    furn("roof_bal_e", sig("arch_glass_balustrade"), -3.55, -2.2, 2.5, 0.12, 1.05, 90),
    furn("roof_bal_s", sig("arch_glass_balustrade"), -4.9, -0.82, 2.4, 0.12, 1.05, 0),
    furn("roof_pav_bar", sig("builtin_waterfall_island"), -1.8, 0.8, 2.6, 1.05, 0.92, 90, { name: "Rooftop Sky Lounge Bar" }),
    furn("roof_pav_bs1", "bar_stool", -2.8, 0.0, 0.44, 0.44, 0.74, 90),
    furn("roof_pav_bs2", "bar_stool", -2.8, 1.6, 0.44, 0.44, 0.74, 90),
    furn("roof_pav_pantry", sig("builtin_pantry_cabinet"), -0.1, 2.6, 1.2, 0.65, 2.4, 90),
    furn("roof_pav_pendant", sig("light_pendant_cluster"), -1.8, 0.8, 1.1, 1.1, 1.4, 0, { entity: "light.l5_roof", glow_color: "#ffebd0" }),
    // Outdoor North Pergola Lounge (Sits cleanly on roof_north_terrace!)
    furn("roof_n_sofa", "sofa_l", -3.8, -21.2, 3.2, 2.1, 0.82, 0, { finish: { fabric: F.CREAM_FABRIC, wood: F.WARM_OAK } }),
    furn("roof_n_ct", "coffee_table", -3.8, -18.8, 1.4, 0.85, 0.42, 0, { finish: { wood: F.CALACATTA } }),
    furn("roof_n_arm1", "armchair", -1.4, -18.8, 0.88, 0.88, 0.82, 90, { finish: { fabric: F.SAGE } }),
    furn("roof_n_arm2", "armchair", -6.2, -18.8, 0.88, 0.88, 0.82, 270, { finish: { fabric: F.SAGE } }),
    furn("roof_n_bench", sig("bio_planter_bench"), -3.8, -10.5, 2.2, 0.7, 0.95, 0, { name: "North Sky Garden Planter Bench" }),
    furn("roof_n_tree1", sig("bio_indoor_tree_planter"), -1.0, -7.2, 1.2, 1.2, 2.4, 0),
    furn("roof_n_tree2", sig("bio_indoor_tree_planter"), -7.2, -7.2, 1.2, 1.2, 2.4, 0),
    // Outdoor South Sunset Dining Pergola
    furn("roof_s_table", "table", -3.8, 19.5, 3.8, 1.4, 0.76, 90, { name: "Rooftop Sunset Dining Table", finish: { wood: F.WARM_OAK, body: F.CHARCOAL } }),
    furn("roof_s_c1", "chair", -5.0, 18.4, 0.52, 0.52, 0.84, 270),
    furn("roof_s_c2", "chair", -5.0, 19.5, 0.52, 0.52, 0.84, 270),
    furn("roof_s_c3", "chair", -5.0, 20.6, 0.52, 0.52, 0.84, 270),
    furn("roof_s_c4", "chair", -2.6, 18.4, 0.52, 0.52, 0.84, 90),
    furn("roof_s_c5", "chair", -2.6, 19.5, 0.52, 0.52, 0.84, 90),
    furn("roof_s_c6", "chair", -2.6, 20.6, 0.52, 0.52, 0.84, 90),
    furn("roof_s_bench", sig("bio_planter_bench"), -3.8, 27.0, 2.2, 0.7, 0.95, 180),
    furn("roof_s_tree1", sig("bio_indoor_tree_planter"), -1.0, 27.2, 1.2, 1.2, 2.4, 0),
    furn("roof_s_tree2", sig("bio_indoor_tree_planter"), -7.0, 27.2, 1.2, 1.2, 2.4, 0),
    furn("roof_s_sconce_n", sig("light_wall_washer_sconce"), -3.6, -5.12, 0.15, 0.12, 0.45, 180, { entity: "light.l5_roof" }),
    furn("roof_s_sconce_s", sig("light_wall_washer_sconce"), -3.6, 4.12, 0.15, 0.12, 0.45, 0, { entity: "light.l5_roof" }),
    // Screened Mechanical Chillers
    furn("roof_ac_1", "ac_unit", -11.5, 3.5, 1.2, 0.9, 1.3, 0, { name: "Commercial HVAC Chiller 1" }),
    furn("roof_ac_2", "ac_unit", -11.5, 5.5, 1.2, 0.9, 1.3, 0, { name: "Commercial HVAC Chiller 2" }),
    furn("roof_ac_3", "ac_unit", -11.5, 7.5, 1.2, 0.9, 1.3, 0, { name: "Commercial HVAC Heat Recovery 1" }),
    furn("roof_ac_4", "ac_unit", -11.5, 9.5, 1.2, 0.9, 1.3, 0, { name: "Commercial HVAC Heat Recovery 2" }),
  ];

  const placements = [
    { entity_id: "light.l5_roof", x: -2.2, z: 0.4, y: 2.8, mount: "ceiling", rotation: 0, glow_scale: 1.4 },
    { entity_id: "light.l5_roof", x: -3.8, z: -19.0, y: 2.6, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
    { entity_id: "light.l5_roof", x: -3.8, z: 19.5, y: 2.6, mount: "ceiling", rotation: 0, glow_scale: 1.3 },
  ];

  return {
    id: "floor_level_05_rooftop",
    name: "Roof — Landscaped Terrace & Sky Pavilion",
    elevation: 14.8,
    height: 3.0,
    cut_height: 2.95,
    rooms,
    openings,
    furniture,
    placements,
    background: null,
    outdoor,
    walls: [],
    ha_floor: null,
    start_view: { theta: 0.65, phi: 0.82, radius: 36, target: { x: -7.2, y: 1.2, z: 1.5 } },
  };
}

export function buildDomoluxMasterHQ() {
  const floors = [
    buildLevel01(),
    buildLevel02(),
    buildLevel03(),
    buildLevel04(),
    buildRooftop(),
  ];

  // Collect placed signature asset IDs for verification
  const placedSigIds = new Set();
  const prefix = `pack:${PACK_ID}:`;
  for (const fl of floors) {
    for (const f of fl.furniture) {
      if (f.type.startsWith(prefix)) placedSigIds.add(f.type.slice(prefix.length));
    }
  }

  return {
    building: {
      version: 1,
      floors,
      settings: {
        presentation_tier: true,
        wall_exterior: 0.22,
        wall_interior: 0.14,
        grid: 0.05,
        north: 0,
        roof: {
          type: "custom",
          pitch: 12,
          overhang: 0.35,
          sections: [
            // Architectural parapet cap over Sky Pavilion Core (y=17.8)
            {
              id: "roof_pavilion_parapet",
              x0: -7.87,
              z0: -5.0,
              x1: 0.61,
              z1: 4.0,
              shape: "parapet",
              axis: "x",
              eave_a: 17.8,
              eave_b: 17.8,
              pitch_a: 0,
              pitch_b: 0,
              base: 14.8,
              overhang: 0,
              open: false,
            },
            // Architectural cantilevered glass canopy extending over East pavilion balcony
            {
              id: "roof_pavilion_canopy_n",
              x0: -7.87,
              z0: -7.5,
              x1: 0.61,
              z1: -5.0,
              shape: "pent",
              axis: "x",
              flip: false,
              eave_a: 17.6,
              eave_b: 17.9,
              pitch_a: 6,
              pitch_b: 6,
              base: 14.8,
              overhang: 0.3,
              open: true,
            },
          ],
          solar: [
            {
              id: "roof_solar_pavilion",
              face: "roof_pavilion_parapet:flat",
              u: 0.6,
              v: 0.6,
              rows: 2,
              cols: 4,
              portrait: true,
              tilt: 12,
              look: "black",
              name: "DOMOLUX Building Solar Array",
            },
          ],
          strings: [],
          windows: [],
          hologram: null,
          cables: [],
          ridge: null,
        },
        sun_patches: true,
        sun_shadow: true,
        window_glow: true,
        sky: true,
        start_view: {
          theta: 0.68,
          phi: 0.92,
          radius: 56,
          target: { x: -7.2, y: 7.4, z: 1.5 },
        },
      },
      energy: {},
      presence: [],
    },
    placedSignatureAssetCount: placedSigIds.size,
    placedSignatureAssets: [...placedSigIds].sort(),
  };
}
