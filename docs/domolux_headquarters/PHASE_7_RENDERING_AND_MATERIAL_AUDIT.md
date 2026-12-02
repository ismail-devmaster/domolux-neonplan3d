# DOMOLUX Phase 7 — Rendering, Default Theme & Material Audit Report

## 1. Root-Cause Diagnosis of Prior Monochrome Blue / Dark Rendering

Deep source inspection across [`frontend/src/looks.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/looks.ts), [`frontend/src/panel.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/panel.ts), [`frontend/src/viewer/theme.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/theme.ts), [`frontend/src/viewer/build.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/build.ts), and [`frontend/src/viewer/furniture.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/frontend/src/viewer/furniture.ts) uncovered two compound rendering blockers responsible for the washed-out monochrome dark/blue look on Level 3:

1. **Default Look Fallback (`panel.ts`):** When no user `theme` preference was stored (`prefs.get("theme") === null`), `neonplan3d-panel` initialized its active look to `"neon"` (`natural: undefined`). Because `naturalPalette()` returns `false` unless `style.natural === true` (`"cozy"` or `"evening"`), `wallColors()` returned `undefined` (forcing pitch-navy neon walls) and `finishColors()` returned `null` (forcing cobalt-blue furniture).
2. **Unstyled Items & Non-Variant Repurposing (`furniture.ts`):** Many Level 3 furniture and signature pack items carried `finish: null`, falling back to `BASE` blue defaults when viewed unstyled, while specialist studio types (Kanban whiteboards, IoT pegboards, framed artwork, vanity mirrors, 19" server racks, smart lockers, espresso bars, dual-monitor dev stations, CEO command desks, concierge waterfall desks, service carts, and IoT soldering benches) needed explicit bespoke geometry variants compatible with `FURNITURE_SCHEMA`.

---

## 2. Code Improvements Implemented

### 2.1 Automatic Natural Presentation Default (`frontend/src/panel.ts`)
- Tracked whether an explicit saved theme preference exists (`private _hasThemePref = false`).
- Whenever no preference is stored and the loaded building declares `settings.presentation_tier && settings.landmark_site`, the panel automatically selects `"cozy"` (`id: "cozy"`, `natural: true`, `sun: 0.45`, `ao: 0.45`) instead of `"neon"` without mutating `building.settings` or blocking explicit user theme selection.
- Verified in live Chromium telemetry on `p519ad6c344`: fresh session without pre-seeded look preference opens directly with `"effectiveLook": "cozy"`.

### 2.2 Schema-Compatible Bespoke Startup & Architectural Variants (`frontend/src/viewer/furniture.ts`)
All variants extend `variant` (`vol.Any(None, vol.All(str, vol.Length(max=32)))` in `schema.py`) without altering backend schema or breaking existing floor plans:
- **`desk`:** `"reception"` (marble waterfall counter, toe-kick, concierge screen), `"dev_dual"` (twin-arm dual 27" monitors, sled legs, keyboard/mouse blotter, cantilevered desk lamp), `"ceo_command"` (dual ultrawide displays + docked smart-home control tablet).
- **`table`:** `"boardroom"` (linear metal power/AV spine + central tabletop controller dock), `"service_cart"` (two-tier coffee carafe & mug hospitality trolley), `"iot_bench"` (ESD mat, instrument riser rail, PDU strip, oscilloscope, bench power supply, test bridge, soldering kit).
- **`tall_cabinet`:** `"server_rack"` (matte obsidian 19" rack, ventilated rails, stacked 1U/2U blades, cyan accent LEDs), `"smart_locker"` (warm `C.wood` outer housing + split `C.front` locker doors + keypads).
- **`kitchen`:** `"espresso"` (recessed stone counter, stainless dual-group espresso machine, burr grinder, stacked porcelain cups).
- **`tv_wall`:** `"whiteboard"` (ceramic glass whiteboard using `C.front` so finish front controls board tone, aluminum marker tray, colored Kanban sticky notes), `"pegboard"` (perforated charcoal hardware board, wood top shelf, mounted relays/tools), `"art"` (shadowbox oak gallery frame, cream mat, relief insert), `"mirror"` (brushed-metal frame perimeter vanity/full-length mirror). `screenRectUnmirrored` suppresses TV glow emission whenever `f.variant` is set.
- **`bed`:** `"daybed"` (structural backrest bolster along long edge).
- **`stairs_u`:** Replaced exposed wireframe handrail lines with continuous solid `C.metal` stanchions & brushed metallic balustrade rails.

---

## 3. Material & Lighting Audit Results

- **Zero Blue Monochrome Fallback:** 162/162 Level 3 items carry explicit warm/balanced `finish` definitions (`wood`, `fabric`, `front`, `body`) verified via automated script assertions and unit tests.
- **Shadow & Envelope Integrity:** All Level 3 scenes render crisp contact shadows, cut walls at `3.35 m`, and leave Phase 6 `landmark_site`, 5-story architectural facade envelopes, skylights, sun arc, and exterior landscaping completely intact.
- **Bundle Size Budgets:** All 12 rebuilt production bundles pass budget checks cleanly (`neonplan3d.js`: `781.0 KB` / `870 KB`, `neonplan3d-3d.js`: `951.3 KB` / `965 KB`, `neonplan3d-editor.js`: `1154.7 KB` / `1160 KB`).
