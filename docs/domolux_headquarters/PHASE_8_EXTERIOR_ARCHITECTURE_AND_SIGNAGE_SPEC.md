# Phase 8 Exterior Architecture & 3D Signage Specification

## 1. Floor-by-Floor Contemporary Architectural Worlds

| Floor | ID & Name | Archetype | Key Exterior Massing & Craft Elements | 3D Extruded Signage Placement |
|---|---|---|---|---|
| **Level 1** | `floor_level_01_clinic` — `"Dental Clinic"` (`elev=0.0, H=3.8m`) | `clinic_travertine` | Smooth white Alucobond rainscreen cassettes, slim silver curtain-wall mullions, ceramic-frit frosted lower clinical privacy glass band + double white horizon stripes, 4000K recessed soffit downlights, perimeter linear planters. Zero classical columns. | `+DENTAL CLINIC` white/silver extruded 3D lettering + dental cross emblem on West Main Entrance Canopy fascia (`x=-15.5, y=3.83, z=-1.62`) and East Showcase Canopy outer brow (`x=3.23, y=3.69, z=-0.5`). |
| **Level 2** | `floor_level_02_design` — `"Positive Agency"` (`elev=4.0, H=3.4m`) | `studio_timber_steel` | Angled kinetic western red cedar vertical louver fins inside matte steel frames, terracotta accent band, alternating asymmetrical projecting dark steel bay windows with overhead cedar brise-soleil, 3200K warm louver base glow, sky planters. | `POSITIVE AGENCY` warm white/amber halo 3D lettering mounted on cedar fascia blades (East Atrium `z=-0.5` & West courtyard `z=-10.5`). |
| **Level 3** | `floor_level_03_domolux` — `"DOMOLUX"` (`elev=7.6, H=3.4m`) | `domolux_monolith` | Sculpted cantilevered champagne-bronze & satin anodized titanium horizon wings (`0.96 m` sides / `1.12 m` north-south end projections), smoked oak cantilevered soffits, slim continuous champagne LED shadow-blades, `0.045 m` brushed-bronze vertical knife-fins, laminated glass sky-loggia balustrades & linear planters. Zero black cage box. | Flagship `DOMOLUX` + stepped geometric emblem in gleaming satin-champagne gold with backlit amber-gold LED halos across East Atrium (`letterH=0.56`), West Atrium (`letterH=0.52`), North Wing Crown (`letterH=0.44`), and South Wing Crown (`letterH=0.44`). |
| **Level 4** | `floor_level_04_law` — `"Law Firm"` (`elev=11.2, H=3.4m`) | `law_colonnade` | **100% Anti-Colonnade** slate-zinc & antique-bronze two-tone rainscreen cassettes with horizontal shadow reveals, cantilevered executive roofline cornice (`0.64 m` overhang + 2700K wash), `0.04 m` edge-on bronze blade micro-fins, and frameless smoked-glass Juliet panoramic window guards with brushed bronze handrails. | `LAW FIRM` champagne-bronze 3D lettering with warm gold halo glow anchored along East Atrium & West Executive Cornice. |
| **Level 5** | `floor_level_05_rooftop` — `"Terrace"` (`elev=14.8, H=3.0m`) | `rooftop_sky_resort` | Full-perimeter frameless laminated glass balustrades (`y=0.12..1.04 m`) set in dark anodized coping base shoes with champagne-bronze cap rails, elevated North/South timber pergolas, fire lantern, architectural planters — all original rooftop furniture preserved. | Integrated into Building Directory Totem (`L4..L1` commercial suite directory + rooftop hospitality access). |

## 2. Atrium Spine, Spandrel Sealing & Arrival Infrastructure

1. **Sealed Slab Spandrel System (`buildUnifiedCurtainAndAtrium`):**
   - Spandrel smoked glass covers `y ∈ [-0.22, 0.22]` and `y ∈ [H - 0.32, H + 0.20]` around every exterior wall segment, overlapped by anodized flashing caps (`y = -0.03..0.03`, `H - 0.33..H - 0.27`, `H + 0.16..H + 0.21`), eliminating the `0.20 m` horizontal slab air gaps across stacked floors.
   - Structural mullions and upper-third transoms subdivide every opening cleanly while preserving glass transparency into interior rooms.
2. **Continuous Vertical Atrium Spine:**
   - Projecting champagne-bronze vertical spine blades (`0.42 m` East flare/bevels, `0.36 m` West arrival framing at `z = -4.95` and `z = +1.70`) run `y ∈ [-0.24, H + 0.22]` with continuous `2700K` LED accent ribs across Levels 1–4.
3. **Entrance Canopy, Tension Tie-Rods & Glazed Vestibule (`landmark-site.ts`):**
   - Main West Canopy (`x ∈ [-15.48, -8.12], z ∈ [-5.08, 1.84], y = 3.68..3.98`) retains slatted cedar soffit ribs & smoked-glass skylight roof, upgraded with diagonal stainless structural tension tie-rods linking canopy leading corners to Level 2 spandrel (`y = 4.02 -> 4.56`) and a double-depth frameless glazed vestibule (`x ∈ [-9.85, -7.95], z ∈ [-2.08, 1.06]`) shielding `l1_main_entrance`.
4. **4-Tenant Monolith Directory Totem (`x = -21.45, z = -5.55`):**
   - Houses dual backlit `createDirectoryTexture` plaques (`L4 LAW FIRM`, `L3 DOMOLUX`, `L2 POSITIVE AGENCY`, `L1 DENTAL CLINIC`) topped by bilateral 3D extruded bronze `DOMOLUX` letters at `y = 4.22 m`.

## 3. Procedural 3D Signage Geometry (`signage3d.ts`)

- All channel-letter strokes build outward along `out` (`gap = 0.03 m`, glowing halo `gap * 0.35..0.95`, extruded metal face `depth = 0.04..0.10 m`), anchored by standoff pins into a recessed cassette backing plate.
- Reading orientation is strictly invariant across East (`[0, -1]`), West (`[0, 1]`), South (`[1, 0]`), and North (`[-1, 0]`) normals via `signReadAxis(out) = [out[1] || 0, -out[0] || 0]`, with canonical `quadPrism` CCW winding (`ringArea >= 0`) preventing flipped normals or mirrored text.
