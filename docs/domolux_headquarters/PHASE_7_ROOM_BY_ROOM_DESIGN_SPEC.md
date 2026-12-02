# DOMOLUX Phase 7 — Room-by-Room Level 3 Interior Design Specification

**Scope:** Exclusively Level 3 (`floor_level_03_domolux`, `"DOMOLUX"`, `elevation: 7.6 m`, `height: 3.4 m`, `cut_height: 3.35 m`, `8` rooms)  
**Target Staging Plan:** `p519ad6c344` (`revision: 3`, cloned from Phase 6 `pd5670f5a05`) at `http://127.0.0.1:8125`  
**Phase 6 Structural Baseline:** `artifacts/domolux_headquarters/phase6/staging_pd5670f5a05_full_export.json`  
**Phase 7 Export & Metrics:** `artifacts/domolux_headquarters/phase7/staging_p519ad6c344_full_export.json`, `artifacts/domolux_headquarters/phase7/phase7_audit_metrics.json`

---

## 1. Floor-Wide Architectural Diversity & Material Strategy

Phase 6 produced near-identical warm off-white walls (`#EAE7E0`–`#F2EFE8`) with no `wall_colors` accents, sparse developer/kitchen/utility furnishings, and `null` finishes across Level 3 pack & procedural items. Phase 7 transforms all 8 rooms independently so that:

- Every room uses a **unique primary `wall_color`** paired with **per-wall `wall_colors` architectural accent finishes** — zero neighboring rooms share a primary wall tone.
- Every Level 3 item (`162` total, up from `86`) declares explicit warm walnut, brushed brass, sage, terracotta, cognac, cream bouclé, or matte charcoal `finish` roles.
- **Room `room_8xyhdtqp`** (formerly duplicate `Executive Washroom Suite 2`) is converted to **`Private Rest & Recharge Suite`** with Nordic oak flooring (`floor_material: "oak"`), daybed, fluted headboard, nightstand, lamp, wardrobe, pouf, mirror, artwork, rug, and indoor greenery.
- **`floors[0]`**, **`floors[1]`**, **`floors[3]`**, **`floors[4]`**, **`building.settings`**, **`building.energy`**, and **`building.presence`** remain **100% unchanged** (`SHA-256` verified against Phase 6 baseline).

---

## 2. Room-by-Room Inventory & Quantitative Matrix

| # | Room ID | Room Name | Primary `wall_color` | Accent `wall_colors` | `floor_material` | Items (Before → After) | Distinct Types |
|---|---|---|---|---|---|---:|---:|
| 1 | `room_xtqh68ky` | DOMOLUX Flagship Boardroom | `#ECE6DC` (Warm Alabaster Cream) | `["#ECE6DC", "#ECE6DC", "#2B323D", "#2B323D"]` (Graphite S/W feature walls) | `marble_calacatta` | 16 → 23 | 14 |
| 2 | `room_x302p2u4` | Executive Office & Client Lounge | `#ECE5D9` (Warm Oatmeal Linen) | `["#284B52", "#ECE5D9", "#D7CEC0", "#ECE5D9"]` (Deep Forest-Teal North backdrop) | `walnut_american` | 12 → 20 | 18 |
| 3 | `room_r6p4p7wk` | Smart-Home Tech & Automation Lab | `#DDE5EC` (Cool Studio Blueprint Ice-Mist) | `["#4D6B82", "#DDE5EC", "#DDE5EC", "#374454"]` (Aegean Slate N + Charcoal W) | `stone` | 10 → 26 | 19 |
| 4 | `room_l8eb4249` | Smart-Home Experience Showroom | `#D9E2DA` (Botanical Mist Sage) | `["#C6D4C8", "#D9E2DA", "#394D43", "#C6D4C8"]` (Deep Moss-Pine South display wall) | `oak_smoked` | 13 → 21 | 18 |
| 5 | `room_04jkxwkl` | DOMOLUX Hospitality & Tasting Bar | `#F2E8DC` (Warm Creamy Plaster) | `["#C6835D", "#F2E8DC", "#F2E8DC", "#3D554B"]` (Terracotta N + Botanical Sage W) | `marble_calacatta` | 12 → 24 | 17 |
| 6 | `room_x1imhc3n` | Executive Reception & Gallery Spine | `#EFE9DF` (Gallery Limestone Cream) | 8-wall slate atrium `#383F4B` + limestone spine | `marble_calacatta` | 17 → 28 | 21 |
| 7 | `room_8xyhdtqp` | Private Rest & Recharge Suite | `#E8DED5` (Warm Blush Clay) | `["#5B7566", "#E8DED5", "#E8DED5", "#43594D"]` (Botanical Eucalyptus N/W) | `oak` | 3 → 11 | 11 |
| 8 | `room_g85ebnty` | Executive Washroom & Server Utility | `#EEF1F2` (Crisp Spa Mist Grey) | `["#55747B", "#EEF1F2", "#DCE2E4", "#323A44"]` (Spa Teal N + Obsidian Rack Alcove W) | `tiles` | 3 → 9 | 9 |
| **Total** | **8 Rooms** | **Level 3 (`floor_level_03_domolux`)** | **8 Unique Primary Tones** | **Per-edge Accent Feature Walls** | **5 Materials** | **86 → 162** | **9–21 / room** |

---

## 3. Room Highlights & Spatial Zoning

1. **DOMOLUX Flagship Boardroom (`room_xtqh68ky`):** Sculptural walnut conference table (`table:boardroom`) with brushed metal AV spine & control dock, `10` terracotta leather executive chairs (`l3_brd_c1`–`c10`), taupe woven area rug, South fluted walnut credenza + brass hospitality service trolley (`table:service_cart`), East glass strategy Kanban whiteboard (`tv_wall:whiteboard`), North acoustic moss hexagon wall, brushed brass floor lamp, indoor tree planter, and slim ceiling light halo (`arch_cove_ceiling`).
2. **Executive Office & Client Lounge (`room_x302p2u4`):** Command zone against the `#284B52` forest-teal slatted wall flanked by dual bookcases (`l3_ceo_bk_1`–`2`), dual-ultrawide executive command desk (`desk:ceo_command`) with saddle-cognac swivel chair and `2` sage guest chairs, walnut credenza East, slatted architectural screen separating the private client lounge (cream bouclé sofa, cognac armchair, stone coffee table, woven rug, brass reading lamp, framed artwork, indoor tree).
3. **Smart-Home Tech & Automation Lab (`room_r6p4p7wk`):** Back-to-back 4-pod software engineering cluster (`4× desk:dev_dual` with twin 27" monitors, mechanical keyboards, mice, desk pads, cantilevered task lamps) on a slate flatweave rug with charcoal, rust-orange, and sage ergonomic seating; West IoT soldering & testing bench (`table:iot_bench` with ESD mat, oscilloscope, bench PSU, Zigbee rig) + overhead sensor pegboard (`tv_wall:pegboard`); North moss panel + glass sprint Kanban whiteboard (`tv_wall:whiteboard`); East 19" perforated server rack (`tall_cabinet:server_rack`) + smart locker bank (`tall_cabinet:smart_locker`); round collaboration table; recycling station; slatted entry screen.
4. **Smart-Home Experience Showroom (`room_l8eb4249`):** Live demonstration lounge on smoked oak with cream L-sofa, terracotta & ochre poufs (`stool`), woven rug, built-in media wall, architectural slatted divider, vertical bio-partition, double hardware showcase shelving (`2× shelf`), smart-home live telemetry dual-screen kiosk (`desk:dev_dual` + sage chair), touch display wall, smart switch plate, brass floor lamp, and potted monstera.
5. **DOMOLUX Hospitality & Tasting Bar (`room_04jkxwkl`):** Full West culinary/espresso bar (`2× builtin_pantry_cabinet`, French-door `fridge_smart`, recessed stone dual-group espresso counter `kitchen:espresso` with burr grinder, integrated `sink`, upper `kitchen_wall` cabinets, waste station); central waterfall island with `4` cognac stools; South-East round café bistro table with `4` sage chairs; South-West terracotta loveseat booth on woven rug with coffee table; East botanical planter bench.
6. **Executive Reception & Gallery Spine (`room_x1imhc3n`):** Sculpted concierge waterfall reception desk (`desk:reception`), U-stair core with continuous brushed-metal stanchion & glass balustrades (`stairs_u`, zero wireframe clutter), glowing DOMOLUX `neon_sign`, waiting cluster (`armchair` pair in sage & cognac, woven terracotta rug, coffee table), visitor coat stand (`coat_rack`), bio-planter bench, tree planter, fluted atrium columns, and long gallery spine lined with framed abstract shadowbox art (`3× tv_wall:art`), award vitrine (`sideboard`), console, and linear lighting.
7. **Private Rest & Recharge Suite (`room_8xyhdtqp`):** Reassigned from Suite 2 washroom onto warm oak flooring with eucalyptus-sage walls: upholstered daybed (`bed:daybed`), fluted walnut acoustic headboard panel (`arch_fluted_wall_panel`), nightstand + table lamp + wall sconce, slim storage wardrobe (`tall_cabinet`), cognac reading pouf, full-length brass mirror (`tv_wall:mirror`), botanical artwork (`tv_wall:art`), woven rug, and corner ceramic plant.
8. **Executive Washroom & Server Utility (`room_g85ebnty`):** Travertine/terrazzo tile floor with spa-teal north feature wall (`#55747B`), `builtin_double_vanity`, brass-framed mirror (`tv_wall:mirror`), sconce, corner greenery, brass waste bin, reoriented South WC (`l3_b1_wc`), heated brass towel rail (`radiator`), full-height linen cabinet partition (`tall_cabinet`) isolating the dry SW 19" server utility alcove (`tall_cabinet:server_rack`).
