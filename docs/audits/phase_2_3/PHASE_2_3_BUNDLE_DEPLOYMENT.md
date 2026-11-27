# DOMOLUX PHASE 2.3 — BUNDLE SIZE & DEPLOYMENT REPORT

**Platform:** NeonPlan 3D — Home Assistant Custom Component  
**Distribution Target:** `custom_components/neonplan3d/frontend/neonplan3d-3d.js`  
**Bundle Builder:** `frontend/build.mjs` (esbuild)  
**Budget Enforcement:** Strict Hard Ceiling of 988,160 bytes  
**Build Date:** 2026-11-27  
**Build Status:** SUCCESS & BUDGET COMPLIANT

---

### 1. Bundle Budget Accounting

The bundle size of the compiled distribution artifact `neonplan3d-3d.js` is monitored under strict engineering constraints to guarantee instant loading on low-bandwidth Home Assistant companion apps.

| Milestone | Bundle Size (Bytes) | Bundle Size (KB) | Delta vs Baseline | Headroom to Ceiling (988,160 B) |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 2.2 Baseline** | 981,914 B | 958.9 KB | Baseline | +6,246 B |
| **Phase 2.3 Distribution** | **985,690 B** | **962.6 KB** | **+3,776 B** | **+2,470 B** |

The batched PBR rendering engine, tri-planar procedural UV unwrapping, normal computation, multi-material group batching, and `PresentationMaterialRegistry` enhancements were implemented with an ultra-compact footprint of **only 3,776 bytes**.

---

### 2. Full Frontend Build Verification

Build output from `(cd frontend && node build.mjs)`:

```
  ../custom_components/neonplan3d/frontend/neonplan3d-3d.js  962.6kb
⚡ Done in 329ms

  ../custom_components/neonplan3d/frontend/neonplan3d-locate.js  160.0kb
⚡ Done in 44ms

  ../custom_components/neonplan3d/frontend/neonplan3d-osm.js  10.9kb
⚡ Done in 23ms

  ../custom_components/neonplan3d/frontend/neonplan3d-card-editor.js  195.0kb
⚡ Done in 37ms

  ../custom_components/neonplan3d/frontend/neonplan3d-editor.js  1.1mb ⚠️
⚡ Done in 254ms

  ../custom_components/neonplan3d/frontend/neonplan3d-timetravel.js  104.1kb
⚡ Done in 81ms

  ../custom_components/neonplan3d/frontend/neonplan3d-fun.js  21.4kb
⚡ Done in 20ms

  ../custom_components/neonplan3d/frontend/neonplan3d-voice.js  35.5kb
⚡ Done in 24ms

  ../site/import/neonplan-import.js  77.3kb
⚡ Done in 25ms

  ../custom_components/neonplan3d/frontend/neonplan3d.js  779.9kb
⚡ Done in 158ms

ok   neonplan3d.js: 779.9 KB (budget 870 KB)
ok   neonplan3d-fun.js: 21.4 KB (budget 40 KB)
ok   neonplan3d-voice.js: 35.5 KB (budget 60 KB)
ok   neonplan3d-locate.js: 160.0 KB (budget 160 KB)
ok   neonplan3d-osm.js: 10.9 KB (budget 20 KB)
ok   neonplan3d-timetravel.js: 104.1 KB (budget 120 KB)
ok   neonplan3d-3d.js: 962.6 KB (budget 965 KB)
ok   neonplan3d-editor.js: 1154.6 KB (budget 1160 KB)
ok   neonplan3d-card-editor.js: 195.0 KB (budget 340 KB)
ok   site/import/neonplan-import.js: 77.3 KB (budget 160 KB)
```

---

### 3. Cryptographic Hashes of Distribution Artifacts

| Target File | SHA-256 Checksum |
| :--- | :--- |
| `custom_components/neonplan3d/frontend/neonplan3d-3d.js` | `375d69784f1798319aa5efc276329e46a784ea5dca8cb2a6bf1b09b9f365d63f` |
| `custom_components/neonplan3d/frontend/neonplan3d.js` | `a38c20573be825c935ee5723b497c6c74d6b63ca52f1464b5e2823631f47f89d` |
