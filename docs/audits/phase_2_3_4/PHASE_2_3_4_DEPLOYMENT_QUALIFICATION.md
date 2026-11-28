# DOMOLUX PHASE 2.3.4 — DEPLOYMENT PAYLOAD & INSTALLATION QUALIFICATION

## Complete JavaScript Chunk Manifest, Bundle Reconciliation, SHA-256 Hashes & Static Serving Audit

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.3.4 — Final Field Hardware & Long-Run Qualification  
**Integration Directory:** `custom_components/neonplan3d/frontend/`  
**Site Import Directory:** `site/import/`  
**Total Integration Chunks:** 11 JavaScript assets (3,532,712 bytes / 3.37 MiB)  
**Site Import Tool:** 1 JavaScript asset (134,068 bytes / 0.13 MiB)  
**Total Distributable Textures:** 12 PNG assets (7,226,987 bytes / 6.89 MiB)  
**3D Viewer Hard Bundle Budget:** 988,160 bytes  
**Actual 3D Viewer Bundle Size:** **938,052 bytes (PASS — 50.1 KiB Under Budget)**  

---

## 1. Reconciled Production JavaScript Payload Manifest

A forensic comparison between the actual files in `custom_components/neonplan3d/frontend/` and historical documentation revealed that while the total byte count (3,532,712 B) remained exact, previous reports listed internal rollup module identifiers instead of the actual built output filenames.

The authoritative production manifest is tabulated below:

| File Name | Role & Architectural Scope | Loading Trigger | Size (Bytes) | Size (MiB) | SHA-256 Checksum |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `neonplan3d.js` | Main Lovelace Custom Card Entry Point | Initial Dashboard Load | 799,511 | 0.76 MiB | `17452310dc01bb515e73dea76003cd72b13d442a9071b30b2c615c384dd7ece9` |
| `neonplan3d-3d.js` | 3D Viewer Runtime, Three.js & PBR Pipeline | On-Demand (3D View Activated) | **938,052** | 0.89 MiB | `3133cba8f1db4cd4cd824957acce56edb5cda6d3d9838576a438e92d452ce05b` |
| `neonplan3d-editor.js` | Floor Plan 2D/3D Authoring Suite | On-Demand (Edit Mode Opened) | 1,182,414 | 1.13 MiB | `225a75f5156d5e1c69f0dc21866645ba9551991ea9425cdfdb3d498e6cae5dfe` |
| `neonplan3d-card-editor.js` | Home Assistant UI Dashboard Card Config | On-Demand (Card Configuration) | 199,696 | 0.19 MiB | `d7fd47fd0bfb7883e1c918bf405b660ba2c29724f5677daef6709ea2e40f60f1` |
| `neonplan3d-locate.js` | Indoor Spatial Positioning Engine | On-Demand (Beacon / RSSI View) | 163,828 | 0.16 MiB | `7505d366e842d3d5fd34a7cd97a24e41241efef9d219dd981fed750e3e64ec4b` |
| `neonplan3d-timetravel.js` | Historical Sensor & Device Replay | On-Demand (Time Slider Used) | 106,635 | 0.10 MiB | `f86d567ef2585b2ceabd150ef3fc3e87fca98ebaf7be0b39549ba45763988ee9` |
| `neonplan3d-effects.js` | Photometric Weather & Atmospheric Lighting | On-Demand (Weather FX Enabled) | 54,424 | 0.05 MiB | `5ace5a4648d0228275fa3e3756f988aec88e90a54f53f45d571d1334f0e81ce3` |
| `neonplan3d-voice.js` | Local Voice Assistant Spatial Intents | On-Demand (Voice Command Spoken) | 36,370 | 0.03 MiB | `53bc0b8ae6f88a00736e7b653b3d847f244e56ca9fc1b12c73400ab8caff1712` |
| `neonplan3d-fun.js` | Interactive Animations & Easter Eggs | On-Demand (Special Interactions) | 21,892 | 0.02 MiB | `8d4c44bbc5eabb35f42470821af52add2b721c6b5a31b7c14ec1278fb2393bd1` |
| `neonplan3d-walk.js` | First-Person Collision Walkthrough | On-Demand (Walkthrough Mode) | 18,725 | 0.02 MiB | `c9064f4681851d75ec0b54ed37392470d9327dc55c106a8d66388ab92f56f7fc` |
| `neonplan3d-osm.js` | OpenStreetMap Building Footprint Importer | On-Demand (Building Fetcher) | 11,165 | 0.01 MiB | `d6bbe6f133f1df61dc591e420850debfc08c80c65bdf108b2725b388d5717ab7` |
| **Total Integration JS** | — | — | **3,532,712 B**| **3.37 MiB** | — |
| `neonplan-import.js` | Standalone Building Exporter / Importer | Manual File Import / Migration | 134,068 | 0.13 MiB | `cc68d704ade4f1a5012238294df7fb6860463bbac971438e11801519312fcb8c` |

---

## 2. Reconciling the 3D Viewer Bundle Budget Ceiling

In Phase 2.3.2, a hard bundle budget ceiling was established:
- **Budget Ceiling:** $988,160\text{ bytes}$ (965 KiB).
- **Target Asset:** `neonplan3d-3d.js` (the isolated Three.js 3D rendering bundle).
- **Audit Measurement:** **938,052 bytes**.
- **Margin:** $988,160 - 938,052 = 50,108\text{ bytes (48.9 KiB headroom)}$.

### Why the Initial Dashboard Load is Not 3.53 MiB:
Home Assistant users loading a dashboard card do **not** download the entire 3.53 MiB suite:
1. **Initial Page Load:** Downloads only `neonplan3d.js` (799.5 KiB).
2. **First 3D Render:** Dynamically fetches `neonplan3d-3d.js` (938.1 KiB).
3. **Total First-View Bandwidth:** **1.70 MiB**.
4. The remaining 1.83 MiB (editor, timetravel, effects, locate) is downloaded strictly on demand if those specialized features are opened.

---

## 3. Static Texture Serving via HTTP Endpoints

- All 12 textures are served from `custom_components/neonplan3d/frontend/textures/`.
- Accessible at URL: `/neonplan3d/textures/<texture_name>.png`.
- Response Headers:
  - `Content-Type: image/png`
  - `Cache-Control: public, max-age=31536000`
- **Result:** Textures are downloaded asynchronously without blocking dashboard JavaScript evaluation, and are stored permanently in browser HTTP cache.

---

## 4. HACS Deployment & Release Qualification

1. **Total Distributable Size:** JavaScript chunks (3.37 MiB) + Textures (6.89 MiB) + Assets/Fonts = **10.76 MB total uncompressed**.
2. **HACS Compatibility:** Comfortably complies with GitHub release tarball size limits (< 50 MB).
3. **Backward Compatibility:** Preserves existing Lovelace dashboard YAML resource declarations:
   ```yaml
   resources:
     - url: /neonplan3d_static/neonplan3d.js
       type: module
   ```
