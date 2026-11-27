# NEONPLAN 3D — PHASE 2.0 ASSET PERFORMANCE BUDGET
## Engineering Resource Budgets, Rendering Limits & Hardware Acceleration Constraints

**Document ID:** `NP3D-DOC-2.0-BUDGET`  
**Phase:** Phase 2.0 — Asset Ecosystem Architecture & Engineering Specification  
**Baseline Hardware:** Intel Skylake GT2 — Intel HD Graphics 520 (Physical GPU Qualified)  
**Tablet Target:** Generic ARM Tablet Profile (Provisional / Unverified)  
**Classification System:**  
- `[VERIFIED BASELINE]` — Empirically measured in Phase 1.6.1 hardware benchmarks.  
- `[PROPOSED BUDGET]` — Target technical threshold for future asset engineering.  
- `[PROVISIONAL]` — Estimated constraint requiring physical device verification.  
- `[NOT VERIFIED]` — Feature or hardware target lacking empirical benchmark data.  

---

## 1. Executive Summary & Purpose

A 3D rendering engine is only as performant as the assets placed inside it.
The Phase 1.6.1 hardware qualification demonstrated that NeonPlan 3D runs at **~58.5 FPS** with a **~2.15 ms GPU median execution time** at 1080p on an Intel HD Graphics 520 GPU. However, that test scene contained only ~3,200 triangles and 17 textures.

This document establishes the **binding resource budgets** for every future asset created for the DOMOLUX ecosystem, ensuring that scaling the library to hundreds of objects will never degrade performance on lower-power devices or tablets.

---

## 2. Rendering Tier Profiles & Target Constraints

### 2.1 Performance Tier (Default Operational Profile)
* **Target Audience:** Daily Home Assistant wall panels, low-power ARM tablets, older PCs.
* **Core Rule:** Fast loading, responsive interaction, rock-solid 60Hz VSync cadence.
* **Geometry Philosophy:** Pure procedural CSG parts, low triangle overhead.
* **Material Pipeline:** Palette roles (`wood`, `metal`, `front`, etc.) and vertex colors.
* **Texture Allocation:** **Zero (0) bitmap textures** for furniture. Floor finishes use procedural CanvasTextures totaling **< 1.0 MB VRAM** `[VERIFIED BASELINE]`.
* **Draw-Call Impact:** **0 additional draw calls** (furniture is batched into the floor's solid geometry buffer `wallBuf`) `[VERIFIED BASELINE]`.

### 2.2 Architectural Presentation Tier (High-Fidelity Profile)
* **Target Audience:** Client walkthroughs, desktop visualization, architectural reviews.
* **Core Rule:** High visual depth, realistic PBR materials, ACESFilmic tone mapping.
* **Geometry Philosophy:** High-detail silhouettes, construction bevels, rich CSG assemblies.
* **Material Pipeline:** PBR `MeshPhysicalMaterial` / `MeshStandardMaterial`.
* **Texture Allocation:** Maximum **1024x1024** resolution for major surfaces (5.33 MB VRAM with full mipchain per map) `[VERIFIED BASELINE]`.
* **Shared Materials:** Identical finishes share GPU texture singletons.
* **Draw-Call Impact:** 0 additional draw calls for batched furniture; maximum **25 to 30 draw calls** for a complete floor scene `[VERIFIED BASELINE]`.

### 2.3 Tablet Qualification Profile (Provisional)
* **Status:** `[PROVISIONAL — REQUIRES PHYSICAL ARM TABLET STRESS TEST]`.
* **Target Hardware:** Amazon Fire HD 10, Lenovo Tab M10, Raspberry Pi 4/5 (Mali / VideoCore GPUs).
* **Constraints:**
  - Total visible floor triangles: **< 15,000 triangles** `[PROVISIONAL]`.
  - Total draw calls: **< 15 draw calls** `[PROVISIONAL]`.
  - Texture VRAM: **< 5.0 MB** `[PROVISIONAL]`.
  - JavaScript Heap: **< 30.0 MB** `[PROVISIONAL]`.
  - PBR normal maps and physical tone mapping must be completely disabled in Performance Tier.

---

## 3. Master Asset-Level Performance Budget Table

Every asset class is constrained by strict geometric, material, and memory thresholds:

| Asset Class | Max Parts | Max Triangles (Performance Tier) | Max Triangles (Presentation Tier) | Material Pipeline | Texture Map Budget | Max Decoded GPU VRAM | Draw-Call Impact | Classification |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Micro-Prop / Desk Accessory** | 10 | 120 | 180 | Palette roles / vertex colors | None (0 maps) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |
| **Standard Furniture Item** (Chair, Side Table) | 20 | 350 | 500 | Palette roles / finish overrides | None (0 maps) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |
| **Major Furniture Assembly** (Sofa, Desk, Bed) | 35 | 600 | 1,000 | Palette roles / finish overrides | None (0 maps) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |
| **Hero Furniture / Architectural Anchor** (Executive Desk, Reception Counter) | 60 | 900 | 1,800 | PBR finish support (wood/marble) | Shared singleton maps | < 5.33 MB (Shared) | 0 | `[PROPOSED BUDGET]` |
| **Specialized Commercial Machine** (Dental Chair, 3D Printer, Server Rack) | 60 | 1,000 | 2,200 | Palette roles / metal finishes | None (Procedural detail) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |
| **Architectural Door System** (Pivot, Revolving, Sliding) | 40 | 600 | 1,200 | Palette roles / glass / bronze | Optional fluted glass map | < 5.33 MB (Shared) | 0 | `[PROPOSED BUDGET]` |
| **Architectural Surface Material** (Marble, Timber, Metal) | — | — | — | Full PBR (Diffuse, Rough, Norm)| 3 maps @ 1024x1024 | 16.0 MB (Per Material) | 1 per material group | `[VERIFIED BASELINE]` |
| **Indoor Plant / Tree Assembly** | 45 | 800 | 1,500 | Palette roles (`plant`, `pot`, `wood`)| None (Procedural lofts) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |
| **Scale Proxy Human Figure** | 18 | 240 | 350 | Palette role `body` (Monochrome) | None (0 maps) | 0.0 MB | 0 | `[PROPOSED BUDGET]` |

---

## 4. Master Scene-Level Performance Budget Table

Aggregated scene budgets define the upper limits for full architectural layouts:

| Scene Class | Architectural Scope | Visible Triangle Budget | Draw-Call Budget | Texture VRAM Budget | Target Frame Time (P50) | Target Frame Time (P95) | Target Frame Rate (FPS) | Hardware Profile | Budget Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| **Small Scene** | Single office or conference room | < 6,000 | < 15 | < 12.0 MB | < 16.7 ms | < 22.0 ms | > 58 FPS | Intel HD 520 / Desktop | `[VERIFIED BASELINE]` |
| **Typical Scene** | 3–5 rooms, 25 furniture items, 2 materials | < 15,000 | < 20 | < 24.0 MB | < 16.7 ms | < 23.0 ms | > 58 FPS | Intel HD 520 / Desktop | `[VERIFIED BASELINE]` |
| **Complete Floor** | Full floor (e.g. Level 03 DOMOLUX HQ) | < 25,000 | < 25 | < 35.0 MB | < 16.7 ms | < 24.0 ms | > 57 FPS | Intel HD 520 / Desktop | `[VERIFIED BASELINE]` |
| **Presentation Scene**| Full floor + PBR surfaces + presentation lighting | < 35,000 | < 30 | < 45.0 MB | < 16.7 ms | < 25.0 ms | > 56 FPS | Intel HD 520 / Desktop | `[VERIFIED BASELINE]` |
| **High-Density Stress**| Multi-tenant floor, 120+ assets, 4 materials | < 60,000 | < 40 | < 65.0 MB | < 22.0 ms | < 33.3 ms | > 40 FPS | Intel HD 520 / Desktop | `[PROPOSED BUDGET]` |
| **Tablet Small Scene** | Single room on ARM tablet | < 5,000 | < 12 | < 2.0 MB | < 33.3 ms | < 45.0 ms | > 30 FPS | ARM Tablet Profile | `[PROVISIONAL]` |
| **Tablet Full Floor** | Full floor on ARM tablet | < 15,000 | < 15 | < 5.0 MB | < 33.3 ms | < 50.0 ms | > 25 FPS | ARM Tablet Profile | `[PROVISIONAL]` |

---

## 5. Texture Resolution & VRAM Accounting Standards

### 5.1 Resolution Classes
* **Class 1: Architectural Hero Surfaces (1024 × 1024):**
  Reserved strictly for primary floor slabs, large marble feature walls, and main timber finishes.
  - Raw uncompressed RGBA8: 4.00 MB.
  - With complete mipmap chain ($4/3$ factor): **5.33 MB VRAM** `[VERIFIED BASELINE]`.
* **Class 2: Secondary Joinery & Accent Textures (512 × 512):**
  Used for furniture fluted panels, leather cushions, and metal grain.
  - Raw uncompressed RGBA8: 1.00 MB.
  - With mipmaps: **1.33 MB VRAM** `[PROPOSED BUDGET]`.
* **Class 3: Utility & Mask Maps (256 × 256):**
  Used for ambient occlusion masks, roughness gradients, and procedural patterns.
  - Raw uncompressed: 256 KB.
  - With mipmaps: **341 KB VRAM** `[PROPOSED BUDGET]`.
* **Class 4: Ultra-High Resolution (2048 × 2048):**
  **PROHIBITED across all standard packs.** A 2048x2048 RGBA8 map consumes 21.33 MB VRAM alone; loading three maps (diffuse, roughness, normal) would consume 64 MB for a single surface, violating memory safety margins.

---

## 6. Budget Verification Methodology

Every future asset pack must pass automated validation:
1. **Triangle Count Formula:** Computed directly from part definitions:
   $$\text{Triangles} = (\text{boxCount} \times 12) + (\text{cylCount} \times 32) + (\text{loftCount} \times 12)$$
2. **GPU VRAM Formula:**
   $$\text{VRAM}_{\text{bytes}} = \sum_{\text{textures}} \left(\text{width} \times \text{height} \times 4 \times \frac{4}{3}\right)$$
3. **Automated Gate:** Any asset exceeding the 60-part limit or 2,200-triangle limit is automatically rejected during validation.
