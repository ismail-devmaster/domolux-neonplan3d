# DOMOLUX — Phase 2.1 Asset Ecosystem Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement, package, sign, and verify the first pilot release of the DOMOLUX Architectural Asset Ecosystem (Phase 2.1) according to the specifications established in Phase 2.0, adding foundational PBR materials, universal commercial joinery, anchor equipment, and scale proxy assets without modifying product code or violating performance budgets.

**Architecture:** Procedural CSG `.fp3dpack` format signed with Domolux Studio Ed25519 key (`d08c59237e4f`), batched into NeonPlan's unified floor geometry buffers, and integrated with the Presentation Tier PBR registry.

---

### Task 1: Foundational PBR Material Pilot Expansion (Domain 01 — MAT)
- [ ] Prepare 1024x1024 diffuse, roughness, and normal texture maps for 6 core architectural materials:
  - `brass_brushed` (Directional metallic reflection).
  - `oak_smoked` (Deep weathered timber).
  - `microcement_warm_grey` (Subtle troweled matte plaster).
  - `glass_fluted` (Ribbed refraction normal map).
  - `boucle_wool_ivory` (Knotted tactile yarn texture).
  - `marble_carrara` (Fine grey veins on pure white ground).
- [ ] Register new materials in `frontend/src/viewer/presentation-materials.ts` with appropriate `MeshPhysicalMaterial` / `MeshStandardMaterial` settings.
- [ ] Verify maximum texture memory overhead ($\le 32\text{ MB}$ uncompressed VRAM across all 6 materials with mipmaps).
- [ ] Test headless rendering in both Performance Tier and Presentation Tier.

### Task 2: Architectural Entrance & Universal Commercial Doors (Domain 02 — ARC)
- [ ] Author source JSON for `domolux.architectural_doors.json`:
  - `door_grand_pivot`: Monumental 2.8m pivot entrance door with dark timber slats and brushed bronze pull bar.
  - `door_flush_concealed`: Frameless concealed interior door matching wall finish with shadow reveal.
  - `door_commercial_revolving`: 3.6m commercial revolving glass door with bronze canopy and central rotor.
  - `speedgate_optical_turnstile`: Glass and stainless steel access turnstile with glowing LED edge indicators.
- [ ] Configure `fix: "wdh"` scaling rules to preserve frame thicknesses and hardware proportions.
- [ ] Assign semantic finish roles (`finish: "wood"`, `finish: "front"`, `color: "metal"`).
- [ ] Validate schema compliance against `custom_components/neonplan3d/packs.py`.

### Task 3: Executive Office & Legal Library Systems (Domain 03 & 06 — FUR/COM)
- [ ] Author source JSON for `domolux.executive_commercial.json`:
  - `desk_partner_executive`: 2.2m luxury executive desk with leather blotter inset and brushed brass modesty reveal.
  - `bookcase_timber_legal`: Modular floor-to-ceiling legal library bookcase with integrated vertical reveals.
  - `screen_mobile_evidence_cart`: Wheeled presentation display screen with media slot and dark anodized frame.
  - `cabinet_high_density_archive`: Steel commercial legal archive storage unit with recessed finger pulls.
- [ ] Verify all items satisfy the Major Furniture budget ($\le 35$ parts, $\le 1,000$ triangles).
- [ ] Include multilingual names (`en`, `de`, `ar`) and 2D floorplan symbols (`symbol`).

### Task 4: Commercial Tenant Specialization Anchors (Domain 06 — COM)
- [ ] Author source JSON for `domolux.commercial_anchors.json`:
  - `clinical_dental_patient_chair`: Articulated medical patient chair with overhead lamp, instrument tray, and foot control.
  - `studio_large_format_plotter`: Standalone wide-format roll plotter with paper catch tray.
  - `studio_3d_printer_enclosed`: Enclosed multi-material prototype 3D printer with glass chamber and internal LED illumination.
  - `tech_automation_test_rack_19`: 19-inch equipment rack with visible DIN-rail automation modules and glass door.
  - `tech_server_rack_42u`: Full-height perforated steel datacenter rack with cable management rails.
  - `hvac_rooftop_chiller_commercial`: Modular exterior rooftop chiller unit with dual cooling fans.
- [ ] Verify Hero Asset budget compliance ($\le 60$ parts, $\le 1,800$ triangles).

### Task 5: Architectural Lighting & Biophilic Greenery (Domain 04 & 07 — LGT/ENV)
- [ ] Author source JSON for `domolux.lighting_biophilic.json`:
  - `downlight_trimless_regressed`: Deep architectural ceiling downlight with micro-beveled aperture.
  - `lighting_magnetic_track_system`: 2.0m surface track profile with snap-in micro-spots.
  - `chandelier_sculptural_brass`: Geometric multi-arm horizontal pendant fixture in brushed brass.
  - `plant_ficus_lyrata_large`: Fiddle-leaf fig tree with broad sculpted leaves in fluted bronze planter.
  - `plant_sculptural_olive_tree`: Gnarled architectural olive tree in square Venetian terrazzo vessel.
  - `art_gallery_canvas_framed`: Large-format floating shadow-box framed abstract canvas.
- [ ] Configure `light: "ceiling"` and `glow: true` for lighting fixtures.

### Task 6: Architectural Scale Proxy Human Asset (Domain 08 — HUM)
- [ ] Author source JSON for `domolux.scale_proxies.json`:
  - `proxy_figure_standing_neutral`: 1.80m neutral architectural silhouette proxy figure.
  - `proxy_figure_seated_discussion`: 1.35m seated scale figure designed for meeting tables and lounge seating.
- [ ] Constrain geometry to $\le 18$ parts and $\le 300$ triangles using stylized faceted CSG primitives.
- [ ] Assign monochrome palette role `color: "body"` ensuring zero distraction from architectural geometry.

### Task 7: Cryptographic Signing & Package Assembly
- [ ] Compile all source JSON files into canonical byte streams using `tools/fp3dpack.py canonical`.
- [ ] Sign packages using the authorized Domolux Studio private key (`d08c59237e4f`):
  - `domolux/dist/domolux_architectural_doors.fp3dpack`
  - `domolux/dist/domolux_executive_commercial.fp3dpack`
  - `domolux/dist/domolux_commercial_anchors.fp3dpack`
  - `domolux/dist/domolux_lighting_biophilic.fp3dpack`
  - `domolux/dist/domolux_scale_proxies.fp3dpack`
- [ ] Verify Ed25519 signatures with `tools/fp3dpack.py verify`.

### Task 8: Automated Regression Testing & Hardware Qualification
- [ ] Run full test suite: `cd frontend && npm test && npm run typecheck && npm run build`.
- [ ] Verify bundle sizes remain strictly within budgets (`neonplan3d-3d.js` $\le 965\text{ KB}$, `neonplan3d.js` $\le 870\text{ KB}$).
- [ ] Execute 30-second hardware qualification benchmark on Intel HD Graphics 520 GPU.
- [ ] Verify performance thresholds:
  - Average FPS $\ge 58.0$ FPS at 1080p.
  - GPU median execution time $\le 2.50\text{ ms}$.
  - Texture VRAM $\le 45.0\text{ MB}$.
  - Zero WebGL context loss (`isContextLost === false`).
- [ ] Confirm baseline immutability: verify zero modifications to protected projects `main / 2620` and `p26e3877b1c / 6`.
