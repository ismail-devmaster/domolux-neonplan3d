# NEONPLAN 3D — PHASE 2.0 ASSET GAP AND PRIORITY MATRIX
## Comprehensive Evaluation of Architectural, Commercial & Rendering Additions

**Document ID:** `NP3D-DOC-2.0-GAP-MATRIX`  
**Phase:** Phase 2.0 — Asset Ecosystem Architecture & Engineering Specification  
**Baseline Catalog:** 329 Discovered Canonical Assets (92 Native, 232 Domolux, 5 Demo)  
**Candidate Source:** DOMOLUX Headquarters Creative Gap Analysis Backlog (52 Candidates) + Professional Tenant Programs  

---

## 1. Executive Summary

This document evaluates the 52 candidate enhancements identified in the architectural discovery phase against the actual capabilities of the NeonPlan 3D platform.

### Crucial Engineering Distinction:
Each candidate is rigorously classified into one of three implementation layers:
1. **Asset Ecosystem Addition (`ASSET_PACK`):** Can be built immediately as a standard `.fp3dpack` asset using existing procedural CSG primitives (`box`, `cyl`, `loft`), palette roles, and mount rules.
2. **Material Architecture Addition (`PBR_MATERIAL`):** Requires definition in `presentation-materials.ts` with texture maps and shader properties.
3. **Engine / Schema Enhancement (`ENGINE_FEATURE`):** Cannot be satisfied by adding an asset alone; requires modifications to `schema.py`, `walls.ts`, `geo.ts`, or the Three.js rendering pipeline.

---

## 2. Master Asset Gap and Priority Evaluation Table

| Candidate Element | Existing Equivalent | Classification | Required Work | Visual Impact | Reuse Across Projects | Implementation Complexity | Performance Risk | Recommended Priority |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **01. Flush Reveal Baseboard** | None | `ENGINE_FEATURE` | Parametric room wall extrusion in `walls.ts` | High | Universal (100%) | High (Engine) | Low | **P2 (Engine Phase)** |
| **02. Ceiling Cove Light Trough** | Flat box substitute | `ENGINE_FEATURE` | Extruded ceiling pocket in `ROOM_SCHEMA` | High | Universal (100%) | Medium (Engine) | Low | **P2 (Engine Phase)** |
| **03. Commercial Revolving Door** | Double swing door | `ASSET_PACK` | Composite 3D model with curved glass lofts | Very High | High (Commercial) | Medium | Medium | **P1 (High Priority)** |
| **04. Optical Speedgate Turnstiles** | None | `ASSET_PACK` | Modular 3D model with LED edge glow | High | High (Commercial) | Low | Low | **P1 (High Priority)** |
| **05. Spider Glass Curtain Wall** | Standard window | `ASSET_PACK` | Glass pane assembly with steel spider fittings | High | High (Commercial) | Medium | Low | **P2 (Medium Priority)** |
| **06. Monumental Pivot Door** | Standard door | `ASSET_PACK` | Tall wood/bronze door with off-center pivot | High | High (Universal) | Low | Low | **P1 (High Priority)** |
| **07. Fluted Wall Panels** | Flat wall color | `PBR_MATERIAL` | Normal map with linear repeating flutes | Very High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **08. Linear Acoustic Baffle Ceiling** | None | `ASSET_PACK` | Modular ceiling suspended timber baffles | High | High (Offices) | Low | Low | **P2 (Medium Priority)** |
| **09. Flush Concealed Door** | Framed door | `ASSET_PACK` | Frameless flush door matching wall finish | Medium | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **10. Dental Patient Chair Unit** | None | `ASSET_PACK` | Articulated medical chair with light & tray | Very High | High (Clinical) | Medium | Medium | **P1 (Commercial Core)** |
| **11. Dental CBCT 3D X-Ray** | None | `ASSET_PACK` | Overhead rotating gantry & patient column | High | Specialized | Medium | Low | **P2 (Commercial)** |
| **12. Medical Autoclave Sterilizer** | Generic box | `ASSET_PACK` | Stainless countertop sterilization unit | Medium | High (Clinical) | Low | Low | **P2 (Commercial)** |
| **13. Mobile Dental Cart** | None | `ASSET_PACK` | Compact wheeled cabinet with tray arms | Medium | High (Clinical) | Low | Low | **P2 (Commercial)** |
| **14. Ergonomic Doctor Stool** | Office chair | `ASSET_PACK` | Saddle stool with polished aluminum base | Medium | High (Clinical) | Low | Low | **P2 (Commercial)** |
| **15. Large-Format Plotter** | Generic printer | `ASSET_PACK` | Standalone wide-format roll plotter | High | High (Studio/Office) | Low | Low | **P1 (Commercial Core)** |
| **16. Multi-Material 3D Printer** | None | `ASSET_PACK` | Enclosed glass chamber with print bed | High | High (Studio) | Low | Low | **P1 (Commercial Core)** |
| **17. Workshop Model Bench** | Worktop | `ASSET_PACK` | Heavy butcher-block bench with pegboard | Medium | High (Studio/Hobby) | Low | Low | **P2 (Commercial)** |
| **18. Material Sample Display Board** | None | `ASSET_PACK` | Wall panel with swatches of stone/wood | High | High (Studio/Retail) | Low | Low | **P1 (Commercial Core)** |
| **19. Partner Executive Desk** | `desk_executive` | `ASSET_PACK` | Luxury wood desk with leather insert | High | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **20. Heavy Timber Legal Bookcase** | Generic shelf | `ASSET_PACK` | Floor-to-ceiling modular library shelf | High | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **21. Mobile Evidence Display Screen** | Native TV | `ASSET_PACK` | Wheeled rolling TV cart with media slot | High | High (Commercial) | Low | Low | **P1 (Commercial Core)** |
| **22. Heavy Steel Archive Cabinet** | Storage box | `ASSET_PACK` | High-density locking file archive | Medium | High (Commercial) | Low | Low | **P2 (Commercial)** |
| **23. Automation Test Rack (19")** | `server_rack` | `ASSET_PACK` | Glass door rack with illuminated DIN rails | Very High | High (Smart Home) | Medium | Low | **P1 (Commercial Core)** |
| **24. Smart Panel Interactive Kiosk** | None | `ASSET_PACK` | Angled touch console on bronze pedestal | High | High (Showroom) | Low | Low | **P1 (Commercial Core)** |
| **25. Commercial Server Rack (42U)** | `server_rack` | `ASSET_PACK` | Full-height perforated steel telecom rack | High | High (Enterprise) | Low | Low | **P1 (Commercial Core)** |
| **26. KNX / Zigbee Demo Table** | Generic table | `ASSET_PACK` | Interactive table with mounted keypads | High | High (Showroom) | Low | Low | **P2 (Commercial)** |
| **27. Architectural Scale Figure (Neutral)**| `human_asset` PoC | `ASSET_PACK` | Clean architectural silhouette proxy figure | Very High | Universal (100%) | Low | Very Low | **P1 (High Priority)** |
| **28. Clinical Doctor Scale Figure** | None | `ASSET_PACK` | Scaled figure in clinical attire | Medium | High (Clinical) | Medium | Very Low | **P3 (Future Phase)** |
| **29. Architect / Designer Scale Figure** | None | `ASSET_PACK` | Scaled figure reviewing blueprint | Medium | High (Studio) | Medium | Very Low | **P3 (Future Phase)** |
| **30. Executive Lawyer Scale Figure** | None | `ASSET_PACK` | Scaled figure in formal suit | Medium | High (Law Office) | Medium | Very Low | **P3 (Future Phase)** |
| **31. Carrara / Statuario Marble** | `marble_calacatta` | `PBR_MATERIAL` | White marble with fine grey veining maps | High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **32. Brushed Brass / Bronze** | Palette `metal` | `PBR_MATERIAL` | Directional brushed metal PBR shader | Very High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **33. Fluted / Reeded Glass** | Palette `glass` | `PBR_MATERIAL` | Linear ribbed refraction normal map | Very High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **34. Microcement / Venetian Plaster** | Palette `white` | `PBR_MATERIAL` | Subtle troweled plaster normal/roughness | High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **35. European Smoked Oak** | `walnut_american` | `PBR_MATERIAL` | Deep brown weathered timber PBR maps | High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **36. Bouclé Textile** | Palette `fabric` | `PBR_MATERIAL` | Knotted nubby yarn normal/roughness maps | High | Universal (100%) | Low | Low | **P1 (Pilot Material)** |
| **37. Recessed Trimless Downlight** | `lamp_spot` | `ASSET_PACK` | Deep regressed micro-aperture spot fixture | Medium | Universal (100%) | Low | Very Low | **P1 (High Priority)** |
| **38. Magnetic Track Lighting System** | None | `ASSET_PACK` | Surface track with snap-in micro-spots | High | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **39. Linear Cove LED Profile** | None | `ASSET_PACK` | Slim extruded aluminum channel with diffuser | Medium | Universal (100%) | Low | Very Low | **P2 (Medium Priority)** |
| **40. Sculptural Brass Chandelier** | `lamp_ceiling` | `ASSET_PACK` | Geometric multi-arm architectural pendant | Very High | High (Luxury) | Medium | Low | **P1 (High Priority)** |
| **41. Architectural Grazing Spotlight**| `lamp_garden` | `ASSET_PACK` | Ground-recessed narrow-beam wall grazing | Medium | High (Outdoor) | Low | Low | **P2 (Medium Priority)** |
| **42. Ficus Lyrata in Bronze Planter** | `plant` | `ASSET_PACK` | Broad-leaf fiddle tree in fluted cylinder | High | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **43. Sculptural Olive Tree in Terrazzo**| `plant` | `ASSET_PACK` | Twisted trunk gnarled olive tree | Very High | Universal (100%) | Medium | Low | **P1 (High Priority)** |
| **44. Biophilic Preserved Moss Wall** | None | `ASSET_PACK` | Framed vertical moss feature panel | High | High (Commercial) | Low | Low | **P2 (Medium Priority)** |
| **45. Modern Bronze Abstract Sculpture**| None | `ASSET_PACK` | Geometric cast bronze art on marble pedestal| High | High (Luxury) | Low | Low | **P2 (Medium Priority)** |
| **46. Gallery Framed Fine Art Canvas** | None | `ASSET_PACK` | Large canvas art in floating wood shadow box| High | Universal (100%) | Low | Low | **P1 (High Priority)** |
| **47. Espresso Machine & Ceramic Mugs** | None | `ASSET_PACK` | Precision espresso group with cups on tray | Medium | Universal (100%) | Low | Very Low | **P1 (High Priority)** |
| **48. Open Laptop & Docking Station** | None | `ASSET_PACK` | Aluminum slim laptop with external screen | High | Universal (100%) | Low | Very Low | **P1 (High Priority)** |
| **49. Architectural Blueprint Roll & Desk**| None | `ASSET_PACK` | Curled architectural drawings and rulers | Medium | High (Studio/Office) | Low | Very Low | **P2 (Medium Priority)** |
| **50. Legal File Folders & Wax Seal** | None | `ASSET_PACK` | Stacked leather legal dossiers | Medium | High (Law Office) | Low | Very Low | **P2 (Medium Priority)** |
| **51. Dental Instrument Cassette Tray**| None | `ASSET_PACK` | Stainless surgical tray with instruments | Medium | High (Clinical) | Low | Very Low | **P2 (Commercial)** |
| **52. Rooftop Chiller / HVAC Unit** | None | `ASSET_PACK` | Commercial rooftop chiller with dual fans | High | High (Commercial) | Low | Low | **P1 (Commercial Core)** |

---

## 3. Analysis by Priority Tier & Implementation Horizon

### Tier 1: Priority 1 (P1 — Immediate Production Candidates, 24 Assets & Materials)
These candidates deliver maximum visual and functional value, utilize the established `.fp3dpack` and PBR material pipelines, require zero engine modifications, and have universal cross-project utility:
1. **Core Materials (6):** Brushed Brass, European Smoked Oak, Microcement, Fluted Glass, Bouclé Fabric, Carrara Marble.
2. **Universal Commercial Furniture & Doors (8):** Grand Pivot Door, Flush Concealed Door, Commercial Revolving Door, Optical Turnstiles, Partner Executive Desk, Heavy Timber Bookcase, Framed Fine Art, Scale Proxy Figure.
3. **Specialized Commercial Anchors (6):** Dental Patient Chair, Large-Format Plotter, Multi-Material 3D Printer, Automation Test Rack, Commercial Server Rack, Rooftop Chiller HVAC.
4. **Lighting & Greenery (4):** Recessed Trimless Downlight, Magnetic Track Light, Sculptural Chandelier, Ficus Lyrata Tree.

### Tier 2: Priority 2 (P2 — Secondary Expansion Candidates, 22 Assets)
Valuable for interior storytelling and specific tenant programs, scheduled for post-pilot rollout:
* Dental imaging, autoclave, sample boards, archive storage, mobile evidence screen, moss walls, espresso sets, blueprints, legal files, grazing spots.

### Tier 3: Priority 3 (P3 — Future Platform Horizons, 6 Assets & Engine Features)
Items requiring new engine infrastructure or schema expansions:
* Parametric flush reveal baseboards, ceiling cove pockets, articulated rigged animated characters, multi-leaf sliding doors.

---

## 4. Summary Conclusion

Of the 52 evaluated candidates:
* **44 items (84.6%)** can be implemented immediately as compliant `.fp3dpack` packages or PBR materials without touching product code.
* **6 items (11.5%)** require future schema or rendering engine enhancements (e.g. room wall extrusions).
* **2 items (3.8%)** are character animation horizons.
The priority roadmap establishes a focused, achievable path forward for Phase 2.1.
