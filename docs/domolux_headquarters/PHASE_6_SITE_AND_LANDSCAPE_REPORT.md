# DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
## Phase 6 — Landmark Site, Reflecting Plaza & Landscape Architecture Report

- **Module:** [landmark-site.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/landmark-site.ts)
- **Estate Footprint Envelope:** `X ∈ [-37.53, +30.11]` × `Z ∈ [-40.88, +43.94]` around building core `X ∈ [-15.03, +0.61]`, `Z ∈ [-26.38, +29.44]`

---

## 1. Grounded Architectural Podium & Reflecting Water Choreography

1. **Stepped Stone Plinth / Podium:**
   - Multi-tier plinth (`-0.38 m` to `-0.015 m`) combining a dark basalt lower footing (`0x262a33`), a recessed `-0.18 m` shadow-reveal groove with warm linear perimeter LED strips, and an upper honed limestone terrace deck (`0xdfd8cc`) cleanly cut around the reflecting basins (`pushPrism(..., { holes })`) for zero Z-fighting and zero floating gaps.
   - Brushed stone inlay divider bands trace the East Promenade (`+X`), while granite steps with illuminated stair risers bridge the West Arrival Apron into the plaza.
2. **Dual Signature Reflecting Pools:**
   - **West Arrival Reflecting Pool (`X ∈ [-19.8, -9.8], Z ∈ [-22.2, -7.4]`):** Sunken dark slate basin (`-0.20 m`) framed by honed limestone coping (`+0.03 m`), submerged perimeter cyan-teal LED strips, three monolithic stepping-stone pads (`Z = -15.6..-13.8`), and translucent `MeshPhysicalMaterial` water (`opacity: 0.82`, `clearcoat: 1.0`).
   - **East Hero Terrace Water Channel (`X ∈ [+2.8, +5.5], Z ∈ [-18.0, +14.5]`):** Linear architectural water channel along the 55.82 m main frontage bridged by three granite crossing pads at `Z = -13.5, -0.5, +10.0`.

---

## 2. Grand Arrival Sequence, Skylight Canopy & Monolith Entry Totem

1. **Sculptural Cantilevered Main Entrance Canopy (`X ∈ [-15.48, -8.12], Z ∈ [-5.08, +1.84]`):**
   - Aligned directly over `l1_main_entrance` (`(-7.87, -0.50)`) while staying strictly clear (`Z <= 1.84`) of `l1_patient_wc_1`.
   - Open obsidian & brushed-bronze structural fascia enclosing a smoked-glass skylight roof traversed by warm cedar soffit fins, concealed linear warm LED channels (`3.57..3.63 m`), illuminated threshold light strip, and angled diagonal bronze V-struts landed on stone plinth pads.
   - Paired with a sleek East Showcase Canopy Brow (`X ∈ [0.85, 3.20], Z ∈ [-3.24, +2.24]`) over `l1_win_lobby_e`.
2. **DOMOLUX Monolith Entry Totem (`X = -21.4, Z = -5.55`, `4.24 m` tall):**
   - Dark basalt monolith shaft collared in chamfered brushed bronze with vertical backlit edge reveals and dual high-contrast `CanvasTexture` signage plaques facing both arrival driveway and plaza.

---

## 3. Executive Parking, EV Infrastructure & Biophilic Landscape Artistry

1. **Functional Commercial Circulation & Executive/EV Parking:**
   - **East Guest & EV Court:** 8 structured parking stalls (`4` EV charging bays equipped with graphite-and-bronze EV pedestals and emerald status bars + `1` accessible VIP stall + white crosswalk & granite kerbs).
   - **West Arrival Loop & Executive Lot:** VIP porte-cochère drop-off lane cleanly aligned with the main plaza crosswalk + 9 executive stalls + bicycle rack hoops (`X = -18.2..-17.1`) + louvered cedar/obsidian exterior service & waste enclosure tucked at SW rear (`X = -19.8..-16.3, Z = 24.4..29.4`).
   - **8 Sculpted Low-Poly Luxury Vehicles:** Aerodynamic tapered chassis and `pushLoft` fastback/SUV cabins with wheel rims, headlights/taillights, and flush asphalt contact shadow quads.
2. **Layered Botanicals & Exterior Lighting:**
   - **24 Non-Repeating Trees:** Alternating multi-lobe tapered `pushLoft`-style organic shade trees (with forked secondary timber limbs) and slender Mediterranean cypress spires across five varied green tones (`0x315435` .. `0x6a8d57`), accented by uplight collars, clipped planter hedges, soil beds, 6 timber-and-stone plaza benches, and 14 architectural light bollards.
