# DOMOLUX PHASE 2.3.1 — DELIVERABLE F
# BUNDLE SIZE, CHUNK ARCHITECTURE & DEPLOYMENT AUDIT

**Audit Target:** `neonplan3d-3d.js` and Frontend Distribution Chunks  
**Commit:** `8cd9570a054e6f4a832fa40a353612100b2b6fe8`  
**Distribution Directory:** [custom_components/neonplan3d/frontend/](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/custom_components/neonplan3d/frontend/)  
**Audit Classification:** Critical Acceptance Verification  

---

## 1. Executive Summary

A forensic byte-level analysis of the compiled distribution bundle was conducted to verify compliance with the Phase 2.3 bundle ceiling constraint ($\le 988,160$ bytes / 965.00 KiB) and to evaluate deployment risks for Home Assistant / HACS environments.

The audit establishes:
1. **Ceiling Compliance:** The primary 3D rendering chunk, `neonplan3d-3d.js`, measures exactly **985,690 bytes** (962.59 KiB). This falls within the Phase 2.3 hard ceiling of 988,160 bytes.
2. **Headroom Status (CRITICAL RISK):** The remaining headroom is exactly **2,470 bytes** (**0.25%**).
3. **Safe Reference Deficit:** Against the standard 5% architectural safety margin (938,752 bytes / 916.75 KiB), the current build exceeds the safe threshold by **46,938 bytes** (+5.00%).
4. **Chunk Ecosystem:** Total frontend JavaScript footprint across all 9 distribution chunks is **3,506,204 bytes** (3.34 MiB).

---

## 2. Chunk Footprint Forensic Inventory

All files in `custom_components/neonplan3d/frontend/` were inspected and hashed:

| Chunk Filename | Byte Size | Size (KiB) | Role in Architecture |
| :--- | :--- | :--- | :--- |
| `neonplan3d-editor.js` | 1,182,280 | 1,154.57 | 2D CAD Plan Editor & UI Panels |
| **`neonplan3d-3d.js`** | **985,690** | **962.59** | **Three.js Engine, Batched PBR Registry, Opening Pipeline** |
| `neonplan3d.js` | 798,648 | 779.93 | Main Home Assistant Lovelace Card Entry Point |
| `neonplan3d-card-editor.js` | 199,696 | 195.02 | Lovelace Card Configuration GUI |
| `neonplan3d-locate.js` | 163,828 | 160.00 | Device Geolocation & Floor Pinning |
| `neonplan3d-timetravel.js` | 106,635 | 104.14 | Historical State Playback / Time-lapse |
| `neonplan3d-voice.js` | 36,370 | 35.52 | HA Assist / Voice Command Integration |
| `neonplan3d-fun.js` | 21,892 | 21.38 | Easter Eggs & Interactive Physics |
| `neonplan3d-osm.js` | 11,165 | 10.90 | OpenStreetMap Building Footprint Importer |
| **Total Distribution JS** | **3,506,204** | **3,424.03** | **Full Shipped Production Bundle (9 chunks)** |

---

## 3. Ceiling & Headroom Compliance Analysis

```
[========================================================================|.] 99.75% Used
0 bytes                                                           985,690 B  988,160 B
                                                                  (Current)  (Ceiling)
Headroom: 2,470 bytes (0.25%)
```

- **Hard Ceiling:** 988,160 bytes ($965 \times 1024$)
- **Measured Size:** 985,690 bytes
- **Absolute Remaining Headroom:** $+2,470$ bytes
- **Percentage of Ceiling Utilized:** $99.75\%$
- **5% Safety Threshold (95% of ceiling):** 938,752 bytes
- **Safety Variance:** $+46,938$ bytes above the safe expansion margin.

### Assessment:
While `neonplan3d-3d.js` strictly respects the nominal ceiling, a headroom of 2,470 bytes represents severe technical fragility. A single patch adding error handling, type guards, or texture path correction could easily breach 988,160 bytes, causing automated pipeline failures.

---

## 4. Deployment Behavior in Home Assistant & HACS

### 4.1 Loading Mechanics
1. **Lovelace Registration:** Home Assistant loads `neonplan3d.js` as an ES module card resource.
2. **Dynamic 3D Lazy Loading:** `neonplan3d-3d.js` is not loaded on initial card initialization. It is imported dynamically via `import('./neonplan3d-3d.js')` only when the user toggles into the 3D viewport or opens the 3D floorplan view.
3. **HTTP Caching & Service Workers:** The Lovelace frontend caches JavaScript chunks based on version query parameters (e.g. `neonplan3d.js?v=2.3.0`). In multi-chunk setups, browser caching ensures that `neonplan3d-3d.js` is fetched once per release.

### 4.2 Asset & Texture Serving Path
During testing, an important deployment path nuance was identified:
- When hosted in Home Assistant, static resources reside under `/local/` or custom component static routes `/neonplan3d_static/`.
- In `texture-loader.ts`, `textureBasePath` defaults to `"textures/"`. Unless the hosting application explicitly calls `setTextureBasePath("/neonplan3d_static/textures/")` before loading materials, texture asset requests resolve relative to the current URL path (e.g. `/lovelace/textures/...`), yielding HTTP 404.
- This does not prevent JavaScript bundle execution, but silently forces `MeshStandardMaterial` to render with uniform untextured albedos.

---

## 5. Bundle Recovery Recommendations for Phase 2.3.2

To restore a healthy 5% safety buffer ($\ge 50$ KB free), the following optimizations should be scheduled for Phase 2.3.2:
1. **Tree-shake Unused Three.js Math Utilities:** Several unused curve, interpolation, and matrix helpers in the bundled Three.js core can be excluded.
2. **Shader Chunk Optimization:** Strip embedded GLSL comments and whitespace from custom shader chunks.
3. **Consolidate Duplicate Procedural Geometry Helpers:** Deduplicate vertex buffer allocation routines between `procedural-doors.ts` and `viewer3d.ts`.
4. **Estimated Budget Recovery:** 45,000 to 70,000 bytes.
