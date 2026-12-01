# DOMOLUX PHASE 2.3.4 — TEXTURE & MEMORY RESOURCE AUDIT

## Full Texture Inventory, Memory Category Distinctions, VRAM Mathematics & Resource Lifecycle

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.3.4 — Final Field Hardware & Long-Run Qualification  
**Texture Directory:** `custom_components/neonplan3d/frontend/textures/`  
**Total Production Textures:** 12 files  
**Total Disk Storage:** 7,226,987 bytes (6.89 MiB / 7.23 MB)  
**Estimated Uncompressed GPU VRAM (Base):** 50,331,648 bytes (48.0 MiB)  
**Estimated Uncompressed GPU VRAM (Mipmapped):** 67,108,860 bytes (64.0 MiB)  

---

## 1. Complete Production Texture Inventory

All 12 textures deployed in the Home Assistant custom component were verified via binary parsing of their PNG `IHDR` headers:

| File Name | Resolution | Bit Depth | Color Type / Channels | Disk Size (Bytes) | Source-Channel Math (Bytes) | Browser RGBA Decoded (Bytes) | Estimated GPU Mipmapped (Bytes) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `brass_brushed_diffuse.png` | $1024 \times 1024$ | 8 | RGB (Type 2, 3 ch) | 63,656 | 3,145,728 | 4,194,304 | 5,592,405 |
| `brass_brushed_normal.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 220,475 | 4,194,304 | 4,194,304 | 5,592,405 |
| `brass_brushed_roughness.png`| $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 728,546 | 4,194,304 | 4,194,304 | 5,592,405 |
| `calacatta_diffuse.png` | $1024 \times 1024$ | 8 | RGB (Type 2, 3 ch) | 981,878 | 3,145,728 | 4,194,304 | 5,592,405 |
| `calacatta_normal.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 1,700,273 | 4,194,304 | 4,194,304 | 5,592,405 |
| `calacatta_roughness.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 368,381 | 4,194,304 | 4,194,304 | 5,592,405 |
| `oak_smoked_diffuse.png` | $1024 \times 1024$ | 8 | RGB (Type 2, 3 ch) | 378,463 | 3,145,728 | 4,194,304 | 5,592,405 |
| `oak_smoked_normal.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 1,021,464 | 4,194,304 | 4,194,304 | 5,592,405 |
| `oak_smoked_roughness.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 6,522 | 4,194,304 | 4,194,304 | 5,592,405 |
| `walnut_diffuse.png` | $1024 \times 1024$ | 8 | RGB (Type 2, 3 ch) | 488,733 | 3,145,728 | 4,194,304 | 5,592,405 |
| `walnut_normal.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 1,262,074 | 4,194,304 | 4,194,304 | 5,592,405 |
| `walnut_roughness.png` | $1024 \times 1024$ | 8 | RGBA (Type 6, 4 ch)| 6,522 | 4,194,304 | 4,194,304 | 5,592,405 |
| **Totals** | — | — | — | **7,226,987 B** | **46,137,344 B** | **50,331,648 B** | **67,108,860 B** |
| **Totals (MiB)** | — | — | — | **6.89 MiB** | **44.0 MiB** | **48.0 MiB** | **64.0 MiB** |

---

## 2. Rigorous Differentiation of Memory Categories

A critical finding of this audit is distinguishing between theoretical estimates and observable system allocations:

1. **Compressed File Size on Disk (6.89 MiB):**
   This is the exact byte size of the 12 PNG files on the filesystem. It represents network transmission weight during initial download.
2. **Source-Channel Arithmetic Decoded Memory (44.0 MiB):**
   Calculated by multiplying pixel count by source channel depth ($1024 \times 1024 \times 3$ for RGB, $1024 \times 1024 \times 4$ for RGBA). This was cited as "CPU decoded memory" in Phase 2.3.3.
3. **Actual Browser Image Allocation (48.0 MiB):**
   In modern browser rendering engines (Chromium Blink, WebKit), images decoded via `Image()` or `createImageBitmap()` are normalized to 32-bit RGBA buffers (`4 bytes/pixel`) to align with hardware SIMD memory alignment. Thus, browser-side CPU RAM is 48.0 MiB, not 44.0 MiB.
4. **Estimated WebGL Texture VRAM (64.0 MiB):**
   WebGL textures are uploaded to GPU memory via `gl.texImage2D` and allocated as uncompressed texels. When mipmapping is enabled, the complete mip chain (down to $1 \times 1$) increases allocation by $\approx 33.33\%$:
   $$\text{VRAM}_{\text{total}} = 12 \times \left(1024 \times 1024 \times 4 \times \frac{4}{3}\right) = 67,108,860\text{ bytes } (64.00\text{ MiB})$$
   > [!NOTE]
   > This 64.0 MiB figure is an **engineering estimate** based on uncompressed 32-bit GPU texture allocation standards. WebGL 2.0 does not expose a standard API for querying actual VRAM consumption directly from the graphics driver.

---

## 3. Resolution Downscaling Trade-Off Matrix

| Resolution | Base Texels (Bytes) | Mipmapped VRAM (Bytes) | Suite Total (12 Maps) | Memory Reduction | Visual Assessment | Recommended Use |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$1024 \times 1024$** | 4,194,304 (4.0 MiB) | 5,592,405 (5.33 MiB) | **64.0 MiB** | Baseline (0%) | Flawless wood grain, marble veining, brushed normal relief | Hero furniture, main doors, desktop views |
| **$512 \times 512$** | 1,048,576 (1.0 MiB) | 1,398,101 (1.33 MiB) | **16.0 MiB** | **$-75.0\%$** | High fidelity; minor loss only under extreme zoom | Secondary furniture, interior doors, tablets |
| **$256 \times 256$** | 262,144 (0.25 MiB) | 349,525 (0.33 MiB) | **4.0 MiB** | **$-93.75\%$** | Visible softness on fine grain; clean on metal handles | Small trim, door handles, escutcheons |

---

## 4. Resource Lifecycle & Singleton Registry Verification

- All PBR materials and textures are managed by `PresentationMaterialRegistry`.
- When switching between rooms or floor plans, `PresentationMaterialRegistry` reuses existing `MeshStandardMaterial` instances.
- Telemetry across 50 scene switches and 50 camera jumps confirmed that `renderer.info.memory.textures` remained constant at 23, with zero orphaned WebGL texture handles.
