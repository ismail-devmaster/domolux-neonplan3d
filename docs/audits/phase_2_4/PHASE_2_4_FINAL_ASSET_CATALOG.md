# DOMOLUX PHASE 2.4 — SIGNATURE ARCHITECTURAL ASSET CATALOG
## 20 Premium Procedural Assets — Full Multilingual Specifications, Material Mappings & Architectural Design Notes

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.4 — Signature Architectural Asset Ecosystem  
**Package ID:** `domolux.signature_assets_phase_2_4`  
**Distribution Bundle:** [domolux_signature_assets_phase_2_4.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack)  
**Machine-Readable Inventory:** [phase_2_4_assets.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/audits/phase_2_4/phase_2_4_assets.json)  
**Date:** November 28, 2026  

---

## 1. Catalog Architecture & Taxonomy Overview

The DOMOLUX Signature Architectural Asset Ecosystem introduces 20 bespoke procedural assets created specifically for ultra-luxury residential and high-end commercial digital twins. Every asset is engineered using strictly bounded parametric geometry, integrates seamlessly with the Three.js Presentation Tier PBR pipeline, conforms to semantic finish roles, and is fully translated across English, German, and Arabic.

```
+-------------------------------------------------------------------------------------------------------------+
|                                  DOMOLUX SIGNATURE ASSET TAXONOMY (20 ASSETS)                               |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| #  | Identifier                     | English Title                        | Parts | Dims (m)  | Mounting   |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| CATEGORY I: ARCHITECTURAL SYSTEMS                                                                           |
| 1  | arch_glass_balustrade          | Structural Glass Balustrade Assembly | 13    | 2.4x.12x1.| floor      |
| 2  | arch_fluted_wall_panel         | Sculpted Fluted Boiserie Wall Panel  | 23    | 2.4x.08x2.| wall       |
| 3  | arch_cove_ceiling              | Concealed Cove Ceiling Assembly      | 17    | 3.0x3.0x.2| ceiling    |
| 4  | arch_wall_niche                | Architectural Recessed Wall Niche    | 19    | 1.2x.28x2.| wall       |
| 5  | arch_column_cladding           | Sculptural Fluted Column Cladding    | 19    | .65x.65x2.| floor      |
| 6  | arch_slatted_divider           | Architectural Acoustic Timber Divider| 34    | 2.2x.18x2.| floor      |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| CATEGORY II: BUILT-IN LUXURY INTERIORS                                                                      |
| 7  | builtin_waterfall_island        | Monolithic Waterfall Marble Island   | 16    | 2.8x1.1x.9| floor      |
| 8  | builtin_pantry_cabinet         | Floor-to-Ceiling Fluted Pantry Tower | 14    | 1.2x.65x2.| floor      |
| 9  | builtin_double_vanity          | Floating Double Vessel Vanity Suite  | 22    | 1.8x.55x.8| wall       |
| 10 | builtin_wardrobe_bay           | Full-Height Walk-In Wardrobe Bay     | 25    | 2.0x.60x2.| floor      |
| 11 | builtin_media_wall             | Integrated Slatted Media Wall Unit   | 22    | 3.2x.45x2.| floor      |
| 12 | builtin_entry_console          | Floating Monolithic Entry Console    | 11    | 1.4x.35x.2| wall       |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| CATEGORY III: ARCHITECTURAL LIGHTING SYSTEMS                                                                |
| 13 | light_linear_channel           | Recessed Trimless Linear Light       | 7     | 2.4x.08x.0| ceiling    |
| 14 | light_magnetic_track           | Surface Magnetic Low-Voltage Track   | 19    | 2.0x.06x.1| ceiling    |
| 15 | light_pendant_cluster          | Cascading Geometric Pendant Cluster  | 21    | 1.1x1.1x1.| ceiling    |
| 16 | light_wall_washer_sconce       | Minimalist Bi-Directional Wall Washer| 8     | .15x.12x.4| wall       |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| CATEGORY IV: SIGNATURE BIOPHILIC ARCHITECTURAL ELEMENTS                                                     |
| 17 | bio_planter_bench              | Integrated Architectural Planter Bench| 19   | 2.2x.70x.9| floor      |
| 18 | bio_moss_acoustic_hex          | Preserved Moss Hexagonal Relief      | 18    | 2.0x.15x1.| wall       |
| 19 | bio_indoor_tree_planter        | Sculptural Indoor Tree Planter       | 13    | 1.2x1.2x2.| floor      |
| 20 | bio_architectural_partition    | Biophilic Tiered Spatial Partition   | 18    | 2.4x.40x2.| floor      |
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
| TOTALS: 20 ASSETS                   | 358 PROCEDURAL PARTS                 | 6,552 TRIANGLES   | 228 KB PACK|
+----+--------------------------------+--------------------------------------+-------+-----------+------------+
```

---

## 2. Category I: Architectural Systems

Architectural systems define the tectonic boundaries of modern high-end environments, establishing scale, acoustic zoning, and subtle depth transitions.

### 1. `arch_glass_balustrade` — Structural Glass Balustrade Assembly
- **Source:** [arch_glass_balustrade.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_glass_balustrade.json)
- **Names:**
  - **EN:** Domolux Structural Glass Balustrade Assembly
  - **DE:** Domolux Ganzglasgeländer-Baugruppe mit Bodenprofil
  - **AR:** درابزين زجاجي إنشائي دومولوكس
- **Dimensions:** $2.40\text{ m (W)} \times 0.12\text{ m (D)} \times 1.05\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["hall", "living", "balcony", "terrace"]`
- **Parts Count:** 13 parts
- **Physical Materials:** `brass_brushed` (recessed shoe base channel, alignment spigots, slim architectural top cap), default transparent glass panels.
- **Architectural Notes:** Features 3 structural laminated tempered glass panels separated by precision 15 mm expansion joints, seated within a brushed brass U-channel base profile.

### 2. `arch_fluted_wall_panel` — Sculpted Fluted Boiserie Wall Panel Assembly
- **Source:** [arch_fluted_wall_panel.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_fluted_wall_panel.json)
- **Names:**
  - **EN:** Domolux Sculpted Fluted Boiserie Wall Panel Assembly
  - **DE:** Domolux Kannelierte Wandpaneel-Baugruppe
  - **AR:** لوحة جدارية مخددة منحوتة دومولوكس
- **Dimensions:** $2.40\text{ m (W)} \times 0.08\text{ m (D)} \times 2.70\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["living", "dining", "hall", "office"]`
- **Parts Count:** 23 parts
- **Physical Materials:** `oak_smoked` (backing board, fluted half-round pilasters), `brass_brushed` (top/bottom reveal trims and horizontal dividing belt).
- **Architectural Notes:** 16 continuous vertical fluted acoustic pilasters running between a recessed shadow plinth and a brass-accented frieze.

### 3. `arch_cove_ceiling` — Concealed Cove Ceiling Assembly with Perimeter Glow
- **Source:** [arch_cove_ceiling.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_cove_ceiling.json)
- **Names:**
  - **EN:** Domolux Concealed Architectural Cove Ceiling Assembly
  - **DE:** Domolux Abgehängte Voutendecke mit Indirektlicht
  - **AR:** سقف مستعار بإضاءة مخفية دومولوكس
- **Dimensions:** $3.00\text{ m (W)} \times 3.00\text{ m (D)} \times 0.25\text{ m (H)}$
- **Mounting:** Ceiling (`mount: "ceiling"`)
- **Rooms:** `["living", "dining", "bedroom", "office"]`
- **Parts Count:** 17 parts
- **Physical Materials:** `oak_smoked` (central timber coffer tray), `brass_brushed` (interior trim frame), emissive indirect light strips.
- **Architectural Notes:** Suspended stepped architectural ceiling coffer creating a 100 mm recessed shadow perimeter recess with integrated 2700K indirect cove lighting.

### 4. `arch_wall_niche` — Architectural Recessed Display Wall Niche
- **Source:** [arch_wall_niche.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_wall_niche.json)
- **Names:**
  - **EN:** Domolux Architectural Recessed Display Wall Niche
  - **DE:** Domolux Architektonische Beleuchtete Wandnische
  - **AR:** تجويف جداري معماري مضاء دومولوكس
- **Dimensions:** $1.20\text{ m (W)} \times 0.28\text{ m (D)} \times 2.10\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["living", "hall", "dining", "bedroom"]`
- **Parts Count:** 19 parts
- **Physical Materials:** `marble_calacatta` (rear acoustic slab & base plinth), `oak_smoked` (floating display shelves), `brass_brushed` (architrave casing).
- **Architectural Notes:** Recessed architectural alcove with stepped Calacatta marble reveal and integrated under-shelf concealed LED accent lighting.

### 5. `arch_column_cladding` — Sculptural Fluted Column Cladding Assembly
- **Source:** [arch_column_cladding.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_column_cladding.json)
- **Names:**
  - **EN:** Domolux Sculptural Fluted Column Cladding Assembly
  - **DE:** Domolux Kannelierte Säulenverkleidung
  - **AR:** كسوة أعمدة مخددة منحوتة دومولوكس
- **Dimensions:** $0.65\text{ m (W)} \times 0.65\text{ m (D)} \times 2.80\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["living", "hall", "office"]`
- **Parts Count:** 19 parts
- **Physical Materials:** `oak_smoked` (core shaft and perimeter flutes), `brass_brushed` (molded base plinth, intermediate collar, capital reveal).
- **Architectural Notes:** Enclosure for structural building columns, wrapping concrete cores in high-precision acoustic fluted timber and jewelry-grade brass banding.

### 6. `arch_slatted_divider` — Architectural Acoustic Timber Slatted Divider
- **Source:** [arch_slatted_divider.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/arch_slatted_divider.json)
- **Names:**
  - **EN:** Domolux Architectural Acoustic Timber Slatted Divider
  - **DE:** Domolux Architektonischer Akustik-Lamellenteiler
  - **AR:** قاطع شرائح خشبية صوتية معمارية دومولوكس
- **Dimensions:** $2.20\text{ m (W)} \times 0.18\text{ m (D)} \times 2.70\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["living", "office", "dining", "hall"]`
- **Parts Count:** 34 parts
- **Physical Materials:** `oak_smoked` (15 vertical acoustic fins), `brass_brushed` (floor shoe channel, ceiling receptor track, mid-height acoustic spacer sleeves).
- **Architectural Notes:** Rhythm of 15 vertical acoustic louvers providing semi-permeable visual screening and sound attenuation between zones.

---

## 3. Category II: Built-In Luxury Interiors

Built-in joinery and custom architectural cabinetry define the ultra-luxury standard of modern residential and executive spaces.

### 7. `builtin_waterfall_island` — Monolithic Waterfall Marble Culinary Island
- **Source:** [builtin_waterfall_island.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_waterfall_island.json)
- **Names:**
  - **EN:** Domolux Monolithic Waterfall Marble Culinary Island
  - **DE:** Domolux Monolithische Marmor-Kücheninsel mit Wasserfall-Wange
  - **AR:** جزيرة مطبخ رخامية متصلة بشلال دومولوكس
- **Dimensions:** $2.80\text{ m (W)} \times 1.10\text{ m (D)} \times 0.92\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["kitchen", "dining"]`
- **Parts Count:** 16 parts
- **Physical Materials:** `marble_calacatta` (countertop slab, dual 45-degree waterfall gable legs), `oak_smoked` (push-to-open drawer bay carcasses), `brass_brushed` (recessed shadow plinth and J-pull channels).
- **Architectural Notes:** Hero culinary island with cantilevered breakfast bar overhang and seamless continuous marble waterfall wraps.

### 8. `builtin_pantry_cabinet` — Floor-to-Ceiling Fluted Architectural Pantry Tower
- **Source:** [builtin_pantry_cabinet.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_pantry_cabinet.json)
- **Names:**
  - **EN:** Domolux Floor-to-Ceiling Fluted Architectural Pantry Tower
  - **DE:** Domolux Kannelierter Raumhoher Vorratsturm
  - **AR:** خزانة مؤن معمارية مخددة كاملة الارتفاع دومولوكس
- **Dimensions:** $1.20\text{ m (W)} \times 0.65\text{ m (D)} \times 2.40\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["kitchen", "dining"]`
- **Parts Count:** 14 parts
- **Physical Materials:** `oak_smoked` (vertical carcass and fluted lower doors), `brass_brushed` (shadow reveals, full-height vertical handle bars), smoked glass vitrine center.
- **Architectural Notes:** Tall pantry tall-unit integrating lower fluted solid storage, middle vitrine showcase with warm interior LED illumination, and top overhead service storage.

### 9. `builtin_double_vanity` — Floating Double Vessel Vanity Suite
- **Source:** [builtin_double_vanity.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_double_vanity.json)
- **Names:**
  - **EN:** Domolux Floating Architectural Double Basin Vanity Suite
  - **DE:** Domolux Schwebender Doppelwaschtisch mit Marmorplatte
  - **AR:** وحدة حوض مزدوجة معمارية عائمة دومولوكس
- **Dimensions:** $1.80\text{ m (W)} \times 0.55\text{ m (D)} \times 0.85\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["bathroom"]`
- **Parts Count:** 22 parts
- **Physical Materials:** `marble_calacatta` (vanity worktop, carved vessel basins), `walnut_american` (twin drawer cabinets), `brass_brushed` (towel rail, tapware, and plumbing collars).
- **Architectural Notes:** Floating spa-like vanity featuring twin sculptured rectangular vessel basins, under-cabinet floor wash glow, and brushed brass gooseneck wall fixtures.

### 10. `builtin_wardrobe_bay` — Full-Height Architectural Wardrobe Bay
- **Source:** [builtin_wardrobe_bay.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_wardrobe_bay.json)
- **Names:**
  - **EN:** Domolux Full-Height Architectural Wardrobe Bay
  - **DE:** Domolux Raumhohe Luxus-Garderobenbaugruppe
  - **AR:** خزانة ملابس معمارية فاخرة كاملة الارتفاع دومولوكس
- **Dimensions:** $2.00\text{ m (W)} \times 0.60\text{ m (D)} \times 2.40\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["bedroom", "hall"]`
- **Parts Count:** 25 parts
- **Physical Materials:** `oak_smoked` (carcass and slatted acoustic panel doors), `brass_brushed` (hanging rails, vertical pulls, recessed plinth).
- **Architectural Notes:** Modular walk-in wardrobe module with integrated LED lit display niches, brushed brass clothes rails, and soft-close slatted acoustic doors.

### 11. `builtin_media_wall` — Integrated Slatted Boiserie Media Wall Unit
- **Source:** [builtin_media_wall.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_media_wall.json)
- **Names:**
  - **EN:** Domolux Integrated Slatted Boiserie Media Wall Unit
  - **DE:** Domolux Raumhohe Medienwand mit Akustiklamellen und Kaminbank
  - **AR:** وحدة جدار وسائط مدمجة مع شرائح خشبية وموقد دومولوكس
- **Dimensions:** $3.20\text{ m (W)} \times 0.45\text{ m (D)} \times 2.40\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["living"]`
- **Parts Count:** 22 parts
- **Physical Materials:** `walnut_american` (acoustic slatted wall panels, low-profile media console carcass), `marble_calacatta` (cantilevered floating fireplace hearth shelf), `brass_brushed` (hearth trim, display bay frame).
- **Architectural Notes:** Full-height entertainment and fireplace architectural composition with integrated OLED screen recess and electric fireplace hearth.

### 12. `builtin_entry_console` — Floating Monolithic Architectural Entry Console
- **Source:** [builtin_entry_console.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/builtin_entry_console.json)
- **Names:**
  - **EN:** Domolux Floating Monolithic Architectural Entry Console
  - **DE:** Domolux Schwebende Monolithische Eingangskonsole
  - **AR:** طاولة مدخل معمارية عائمة متجانسة دومولوكس
- **Dimensions:** $1.40\text{ m (W)} \times 0.35\text{ m (D)} \times 0.28\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["hall", "living"]`
- **Parts Count:** 11 parts
- **Physical Materials:** `marble_calacatta` (mitred top worktop and fascia), `walnut_american` (mitred underside chassis), `brass_brushed` (interior catchall valet niche).
- **Architectural Notes:** Cantilevered foyer console with concealed wireless charging pad and integrated valet niche in brushed brass.

---

## 4. Category III: Architectural Lighting Systems

Architectural lighting provides volumetric modeling, highlighting materials without visible glare or intrusive luminaires.

### 13. `light_linear_channel` — Recessed Trimless Architectural Linear Light
- **Source:** [light_linear_channel.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/light_linear_channel.json)
- **Names:**
  - **EN:** Domolux Recessed Trimless Architectural Linear Light
  - **DE:** Domolux Randlose Architektonische Lichtlinie
  - **AR:** قناة إضاءة خطية معمارية غائرة بدون إطار دومولوكس
- **Dimensions:** $2.40\text{ m (W)} \times 0.08\text{ m (D)} \times 0.08\text{ m (H)}$
- **Mounting:** Ceiling (`mount: "ceiling"`)
- **Rooms:** `["living", "hall", "kitchen", "office"]`
- **Parts Count:** 7 parts
- **Physical Materials:** `brass_brushed` (longitudinal reflector blades), micro-prismatic diffused opal lens with 3000K warm emission.
- **Architectural Notes:** Flush plaster-in architectural lighting slot delivering continuous shadowless illumination.

### 14. `light_magnetic_track` — Surface Magnetic Low-Voltage Architectural Track System
- **Source:** [light_magnetic_track.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/light_magnetic_track.json)
- **Names:**
  - **EN:** Domolux Surface Magnetic Low-Voltage Architectural Track System
  - **DE:** Domolux Architektonisches Magnet-Stromschienensystem
  - **AR:** مسار إضاءة مغناطيسي معماري منخفض الجهد دومولوكس
- **Dimensions:** $2.00\text{ m (W)} \times 0.06\text{ m (D)} \times 0.18\text{ m (H)}$
- **Mounting:** Ceiling (`mount: "ceiling"`)
- **Rooms:** `["living", "gallery", "kitchen", "office"]`
- **Parts Count:** 19 parts
- **Physical Materials:** Matte black extruded aluminum channel, `brass_brushed` (cylindrical spotlights and flood insert housings).
- **Architectural Notes:** 48V low-voltage magnetic track populated with 3 adjustable brass spot fixtures and 1 linear opal diffuse flood module.

### 15. `light_pendant_cluster` — Cascading Geometric Architectural Pendant Cluster
- **Source:** [light_pendant_cluster.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/light_pendant_cluster.json)
- **Names:**
  - **EN:** Domolux Cascading Geometric Architectural Pendant Cluster
  - **DE:** Domolux Kaskadierende Geometrische Pendelleuchten-Gruppe
  - **AR:** مجموعة ثريات معمارية هندسية متتالية دومولوكس
- **Dimensions:** $1.10\text{ m (W)} \times 1.10\text{ m (D)} \times 1.40\text{ m (H)}$
- **Mounting:** Ceiling (`mount: "ceiling"`)
- **Rooms:** `["living", "dining", "hall"]`
- **Parts Count:** 21 parts
- **Physical Materials:** `brass_brushed` (circular ceiling canopy, stepped cylindrical and conical shade bodies), frosted acrylic diffusers.
- **Architectural Notes:** Trio of staggered cylindrical and conical brass pendants suspended from ultra-thin fabric drop cables over dining or seating areas.

### 16. `light_wall_washer_sconce` — Minimalist Bi-Directional Architectural Wall Washer
- **Source:** [light_wall_washer_sconce.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/light_wall_washer_sconce.json)
- **Names:**
  - **EN:** Domolux Minimalist Bi-Directional Architectural Wall Washer
  - **DE:** Domolux Minimalistische Up/Down-Wandleuchte
  - **AR:** وحدة إضاءة جدارية غاسلة ثنائية الاتجاه دومولوكس
- **Dimensions:** $0.15\text{ m (W)} \times 0.12\text{ m (D)} \times 0.45\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["hall", "living", "bedroom", "terrace"]`
- **Parts Count:** 8 parts
- **Physical Materials:** `brass_brushed` (stepped geometric casing and lateral fins), optical tempered glass lenses.
- **Architectural Notes:** Vertical up/down grazing sconce casting dramatic parabolic grazing light cones along textured masonry and timber surfaces.

---

## 5. Category IV: Signature Biophilic Architectural Elements

Biophilic design connects occupants to nature through integrated living textures, acoustic relief, and sculptural architectural vegetation.

### 17. `bio_planter_bench` — Integrated Architectural Planter Bench
- **Source:** [bio_planter_bench.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/bio_planter_bench.json)
- **Names:**
  - **EN:** Domolux Integrated Architectural Planter Bench Assembly
  - **DE:** Domolux Architektonische Pflanzbank mit Polsterauflage
  - **AR:** مقعد حوض نباتي معماري مدمج دومولوكس
- **Dimensions:** $2.20\text{ m (W)} \times 0.70\text{ m (D)} \times 0.95\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["hall", "living", "terrace", "office"]`
- **Parts Count:** 19 parts
- **Physical Materials:** `marble_calacatta` (outer monolithic planter trough), `oak_smoked` (slatted seating plinth), `brass_brushed` (reveal base), tailored fabric upholstery.
- **Architectural Notes:** Combination hospitality bench with integrated Calacatta trough containing manicured snake plants and sansevieria.

### 18. `bio_moss_acoustic_hex` — Preserved Moss Hexagonal Acoustic Relief
- **Source:** [bio_moss_acoustic_hex.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/bio_moss_acoustic_hex.json)
- **Names:**
  - **EN:** Domolux Preserved Moss Hexagonal Acoustic Wall Relief
  - **DE:** Domolux Hexagonales Mooswand-Akustikrelief
  - **AR:** جدارية صوتية سداسية من الطحالب المحفوظة دومولوكس
- **Dimensions:** $2.00\text{ m (W)} \times 0.15\text{ m (D)} \times 1.80\text{ m (H)}$
- **Mounting:** Wall (`mount: "wall"`)
- **Rooms:** `["living", "office", "hall"]`
- **Parts Count:** 18 parts
- **Physical Materials:** `oak_smoked` (interlocking timber frames), preserved reindeer moss pads in dual botanical hues (`#2e5233`, `#3b6641`), `brass_brushed` (framing reveals).
- **Architectural Notes:** 3D honeycomb acoustic installation designed to absorb high-frequency flutter echoes while introducing zero-maintenance biophilic greenery.

### 19. `bio_indoor_tree_planter` — Sculptural Indoor Tree Architectural Planter
- **Source:** [bio_indoor_tree_planter.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/bio_indoor_tree_planter.json)
- **Names:**
  - **EN:** Domolux Sculptural Indoor Tree Architectural Planter
  - **DE:** Domolux Architektonischer Zimmerbaum im Kannelierten Pflanzkübel
  - **AR:** حوض شجرة داخلية معمارية منحوتة دومولوكس
- **Dimensions:** $1.20\text{ m (W)} \times 1.20\text{ m (D)} \times 2.40\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["living", "dining", "hall", "office"]`
- **Parts Count:** 13 parts
- **Physical Materials:** Cast fluted micro-cement trough with `brass_brushed` rings, `oak_smoked` (sculptural gnarled tree trunk & branches), tiered spherical foliage canopies.
- **Architectural Notes:** Mature Japanese Ficus digital twin bringing natural vertical focal scale to double-height living areas and corporate atriums.

### 20. `bio_architectural_partition` — Biophilic Tiered Planter Spatial Partition
- **Source:** [bio_architectural_partition.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/source/phase_2_4/bio_architectural_partition.json)
- **Names:**
  - **EN:** Domolux Biophilic Tiered Planter Spatial Partition
  - **DE:** Domolux Biophiler Raumteiler mit Integrierten Pflanzkuben
  - **AR:** قاطع مساحي حيوي بطوابق أحواض نباتية مدمجة دومولوكس
- **Dimensions:** $2.40\text{ m (W)} \times 0.40\text{ m (D)} \times 2.40\text{ m (H)}$
- **Mounting:** Floor (`mount: "floor"`)
- **Rooms:** `["living", "dining", "office", "hall"]`
- **Parts Count:** 18 parts
- **Physical Materials:** `brass_brushed` (architectural open grid frame), `oak_smoked` (floating horizontal shelves), `marble_calacatta` (3 staggered cubic planter boxes with cascading trailing foliage).
- **Architectural Notes:** Open-plan architectural screening grid featuring staggered marble planter cubes with cascading ivy, establishing visual privacy without blocking sightlines or light.
