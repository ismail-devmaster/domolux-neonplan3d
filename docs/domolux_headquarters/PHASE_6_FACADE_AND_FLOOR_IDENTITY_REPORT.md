# DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
## Phase 6 — Five-World Facade Articulation & Rooftop Resort Report

- **Module:** [facade-envelopes.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/facade-envelopes.ts)
- **Exact Clearance Algorithm:** `extractExteriorSpans(walls2d, wallBuckets, openings)` extracts exterior outward normals (`wall.right`) and subtracts all 66 opening spans `[s0 - 0.06, s1 + 0.06]` so zero fins or piers obstruct doors or windows (`0` overlaps asserted in unit tests).

---

## 1. Five Distinct Architectural Worlds

| Floor ID / Badge | Archetype | Exterior Massing & Depth | Material & Color Identity | Opening & Ceiling Expression |
|---|---|---|---|---|
| `floor_level_01_clinic` (`Medical Clinic — 9 rooms`) | `clinic_travertine` | Pale honed travertine double-step pilasters (`+0.29 m`), stone base apron & ivory cornice brow (`+0.30 m`), flush ground stone planter troughs | Warm ivory (`0xf4ede0`), honed travertine (`0xeae1d2`), brushed champagne (`0xcbbba0`), sage greenery | Frosted lower clinical privacy glazing bands (`0.68 m`), champagne deep window surrounds, warm clinic vestibule glow, white acoustic cove trim |
| `floor_level_02_design` (`Positive Agency — 9 rooms`) | `studio_timber_steel` | Projecting asymmetrical charcoal steel loggia frames (`+0.34..0.48 m`), rhythmic `24°`-angled cedar brise-soleil louvers, cantilevered studio planters | Honey cedar (`0xb97a44`), matte charcoal (`0x222731`), terracotta spandrel pockets (`0xb6593a`) | Sun-shade canopy blades with cedar soffit slats, asymmetrical vertical mullions, visible interior slatted timber gallery ceiling ribs |
| `floor_level_03_domolux` (`DOMOLUX — 8 rooms`) | `domolux_monolith` | **Commanding `+0.84 m` cantilevered perimeter exoskeleton**, smoked-glass corner fins, structural bronze buttresses & recessed sky-planter pockets | Obsidian graphite (`0x141820`), brushed champagne bronze (`0xc39c62`), smoked oak soffits (`0x523726`) | Brushed bronze glazing portals, cyan & warm-amber hairline slab LED channels, backlit `DOMOLUX · LEVEL 03` facade signage plaques (`±X`), coffered ceiling cove |
| `floor_level_04_law` (`Law Firm — 9 rooms`) | `law_colonnade` | Stately inward setback vs L3 (`+0.43 m`), rhythmic twin-fluted limestone pilasters every `~1.45 m`, triple-step sculpted cornice (`+0.56 m`) | Warm sandstone limestone (`0xe4dac8`, `0xd6cab6`), dark bronze (`0x352b23`) | Deep bronze window surrounds with upper horizontal transoms, sculpted limestone sills, base colonnade warm grazing lights |
| `floor_level_05_rooftop` (`Terrace — 2 rooms`) | `rooftop_sky_resort` | Dual pergola fascia & dense cedar rafters (`+2.75 m`), `1.68 m` acoustic louver chiller screen bay (`roof_ac_1..4`), glass balustrade perimeter | Aged dark bronze (`0x26221e`), warm cedar louvers (`0xb97d48`), translucent balustrade glazing | Screened HVAC chiller bay (`X ∈ [-12.52, -10.48], Z ∈ [2.48, 10.62]`), sky-pavilion bronze mullions, pergola cove LEDs & coffee-table fire lantern |
