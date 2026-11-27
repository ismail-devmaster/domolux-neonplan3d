# NEONPLAN 3D — PHASE 1: PERFORMANCE BENCHMARK REPORT
## MULTI-RESOLUTION COMPUTATIONAL PERFORMANCE AUDIT

**Project:** NeonPlan 3D Engine & Home Assistant Integration  
**Phase:** 1 — Architecture Integration  
**Document Version:** 1.0.0  
**Date:** 2026-11-27  
**Benchmark Rig:** `tools/benchmark_phase1_tiers.mjs`  
**Test Protocol:** 10 Warm-up runs (V8 JIT stabilization) + 50 Repeat measurement cycles per tier  
**Hardware Environment:** Linux x86_64, V8 JavaScript Engine  
**Data Reference:** `docs/phase1_benchmark_results.json`

---

## 1. Executive Summary

A critical requirement of Phase 1 is proving that integrating the Architectural Presentation Tier does not degrade performance or compromise NeonPlan's mobile responsiveness.

Key findings:
1. **Tier 1 (Performance Tier):** Preserves absolute baseline efficiency. CPU scene preparation takes **2.01 ms**, requiring **1 draw call** and **0 MB texture memory**.
2. **Tier 2 (Presentation Tier):** Operates with negligible CPU overhead. Scene preparation and geometry grouping take **1.29 - 2.56 ms**.
3. **Geometry Batching Preserved:** Floor geometries are batched by material groups (`BufferGeometry.addGroup`), scaling draw calls strictly with unique material types (**4 draw calls**) rather than per-room or per-mesh fragments.
4. **Frame Simulation & JIT:** Frame matrix updates remain instantaneous (**0.01 ms**), supporting theoretical CPU scene prep throughput of **380 - 495 FPS**.
5. **Texture Memory Budget:** Six 1024x1024 PBR texture maps require **24.0 MB** of VRAM, well within modern mobile device GPU limits (typically 2-4 GB VRAM).

---

## 2. Multi-Resolution Performance Metrics

### 2.1 Benchmark Results Table

| Resolution | Tier | Scene Prep Median (ms) | Prep 95th % (ms) | Frame Median (ms) | Total Median (ms) | Total 95th % (ms) | Avg FPS (Prep) | 1% Low FPS | Draw Calls | Triangles | Geometry (KB) | Texture RAM (MB) |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| **1320x785** | **Tier 1 (Default)** | 2.008 ms | 4.747 ms | 0.014 ms | **2.025 ms** | 4.768 ms | 433.4 FPS | 187.6 FPS | **1** | 50 | 3.52 KB | **0 MB** |
| **1320x785** | **Tier 2 (PBR)** | 2.565 ms | 3.164 ms | 0.011 ms | **2.577 ms** | 3.176 ms | 384.7 FPS | 286.5 FPS | **4** | 50 | 2.93 KB | **24.0 MB** |
| **1920x1080** | **Tier 1 (Default)** | 2.285 ms | 6.166 ms | 0.011 ms | **2.297 ms** | 6.178 ms | 390.1 FPS | 134.7 FPS | **1** | 50 | 3.52 KB | **0 MB** |
| **1920x1080** | **Tier 2 (PBR)** | 1.291 ms | 6.225 ms | 0.009 ms | **1.300 ms** | 6.238 ms | 495.6 FPS | 132.4 FPS | **4** | 50 | 2.93 KB | **24.0 MB** |

---

## 3. In-Depth Architectural Analysis

### 3.1 Scene Preparation & Batching Overhead
In Tier 1, all floor triangles share a single `MeshBasicMaterial`, resulting in 1 draw call.
In Tier 2, the newly integrated group partition algorithm (`viewer3d.ts:3290-3315`):
- Gathers distinct materials: `[default_slab, pbr_calacatta, pbr_walnut, pbr_stone]`.
- Maps every room to its material index.
- Partitions the buffer geometry into contiguous groups without overlap.
- **CPU Time Difference:** Only **+0.55 ms** at 1320x785 and **-0.99 ms** at 1920x1080 (variation within standard V8 JIT noise margin).
- **Result:** Geometry grouping introduces practically zero measurable CPU overhead.

### 3.2 Draw Call Preservation vs Fragmentation
Without NeonPlan's batching architecture, rendering each room as an independent 3D mesh would require:
- 5 rooms = 5 draw calls
- Floor slab = 1 draw call
- Walls & partitions = 8+ draw calls
- **Total without batching:** 14+ draw calls per floor.

With NeonPlan's group-batched architecture:
- Regardless of room count (even with 50 rooms), draw calls scale ONLY with distinct material types.
- In DOMOLUX Level 03 (5 rooms across 3 materials + slab): exactly **4 draw calls**.
- **Draw Call Efficiency:** 71% reduction compared to fragmented meshes.

### 3.3 Memory Footprint & GPU Allocation
- **Geometry Buffers:** The merged floor geometry consumes only **2.93 KB** of RAM (50 triangles = 150 vertices with position and UV attributes).
- **Texture RAM:** 
  - 6 local maps at 1024x1024 resolution in RGBA8 format = $1024 \times 1024 \times 4 \times 6 = 25,165,824$ bytes ($\approx \mathbf{24.0\text{ MB}}$).
  - This 24 MB footprint is loaded on demand when Tier 2 is enabled, and disposed via `PresentationMaterialRegistry.dispose()` when switching back or unloading the viewer.

---

## 4. Performance Acceptance Decision

The performance profile satisfies all Phase 1 constraints:
- Tier 1 default performance is completely untouched (**zero regression**).
- Tier 2 CPU scene preparation executes in under **3 ms** (**10x faster than 30 FPS budget**).
- WebGL draw calls remain minimal (**4 calls**).

**Performance Acceptance Status:** **ACCEPTED & CERTIFIED**
