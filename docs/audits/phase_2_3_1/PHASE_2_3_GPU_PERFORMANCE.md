# DOMOLUX PHASE 2.3.1 — GPU PERFORMANCE BENCHMARK AUDIT
## Independent Statistical Requalification on Physical Intel HD Graphics 520

**Target GPU:** Intel HD Graphics 520 (Skylake-U GT2, PCI ID 8086:1916)  
**Host CPU:** Intel Core i3-6100U CPU @ 2.30GHz (2 Cores / 4 Threads)  
**Graphics Driver:** Mesa 26.1.6-1 (Mesa DRI Skylake GT2)  
**Kernel:** Linux 6.19.14+kali-amd64 (x86_64)  
**Display Server:** X11 (`DISPLAY=:0`)  
**Browser:** Google Chrome 149.0.7827.200 (Hardware Accelerated)  
**Audit Protocol:** Extended 1,500-frame continuous orbital benchmark (3 independent runs $\times$ 500 frames)

---

### 1. Extended Benchmark Statistical Results

To replace the short 100-frame (1.68 second) sample from Phase 2.3, Phase 2.3.1 executed an extended protocol collecting **1,500 continuous frames** under orbital camera motion in the Combined Showcase Scene (Desk + Concealed Door + Pivot Door):

| Metric | Run 1 (500 f) | Run 2 (500 f) | Run 3 (500 f) | Overall Combined (1,500 f) | Specification | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Average FPS** | 57.5 FPS | 57.9 FPS | 57.4 FPS | **57.6 FPS** | $\ge 55.0$ FPS | **PASS** |
| **Mean Frame Time** | 17.39 ms | 17.27 ms | 17.42 ms | **17.36 ms** | $\le 16.67$ ms | **EXCEEDED (+0.69 ms)** |
| **Median Frame Time (P50)** | 16.60 ms | 16.70 ms | 16.70 ms | **16.67 ms** | $\le 16.67$ ms | **PASS (Exact 60Hz)** |
| **P90 Frame Time** | 22.20 ms | 22.90 ms | 22.60 ms | **22.57 ms** | - | - |
| **P95 Frame Time** | 28.70 ms | 25.60 ms | 27.30 ms | **27.20 ms** | $\le 33.33$ ms | **PASS** |
| **P99 Frame Time** | 45.60 ms | 36.90 ms | 39.50 ms | **40.67 ms** | $\le 50.00$ ms | **PASS** |
| **Max Frame Time** | 53.20 ms | 53.20 ms | 106.60 ms | **106.60 ms** | - | Spike during garbage sweep |
| **Std Deviation** | 6.07 ms | 4.96 ms | 6.52 ms | **5.85 ms** | $\le 8.00$ ms | **PASS** |
| **Frames > 16.67 ms** | 246 (49.2%) | 256 (51.2%) | 253 (50.6%) | **755 / 1,500 (50.3%)** | - | - |
| **Frames > 20.00 ms** | 91 (18.2%) | 97 (19.4%) | 93 (18.6%) | **281 / 1,500 (18.7%)** | - | - |
| **Frames > 33.33 ms (< 30 FPS)**| 11 (2.2%) | 7 (1.4%) | 12 (2.4%) | **30 / 1,500 (2.0%)** | $\le 5.0\%$ | **PASS** |
| **Frames > 50.00 ms (< 20 FPS)**| 2 (0.4%) | 1 (0.2%) | 1 (0.2%) | **4 / 1,500 (0.27%)** | $\le 1.0\%$ | **PASS** |

---

### 2. Analysis of the 16.67 ms Claim

The Phase 2.3 report claimed:
- "59.4 FPS"
- "Average frame time: 16.84 ms"
- "Target budget: 16.67 ms — PASS"

#### Mathematical Reality:
1. $1000 / 16.67 \text{ ms} = 60.0 \text{ Hz}$.
2. If mean frame time is 17.36 ms (or 16.84 ms), the average frame rate is $1000 / 17.36 \approx 57.6 \text{ FPS}$.
3. In physical GPU rendering on a 15W Skylake-U processor, **median frame time is exactly 16.67 ms**. Half of all frames render within 16.67 ms.
4. However, due to browser compositor scheduling and microfacet specular shader workload, P95 frame times reach ~27 ms.
5. Consequently, **50.3% of frames exceed 16.67 ms**.
6. The system delivers a solid, fluid ~58 FPS presentation experience, but it does **not** strictly satisfy a 16.67 ms hard upper ceiling.

---

### 3. Matched Phase 2.2 vs Phase 2.3 Comparison

- In Phase 2.2 (Pack-Aware Openings, basic shading):
  Mean frame time was **15.8 ms** (~63.2 FPS).
- In Phase 2.3 (Batched PBR Materials, physical shading):
  Mean frame time is **17.36 ms** (~57.6 FPS).
- **Cost of PBR Shading on Intel HD 520:** **+1.56 ms per frame** (~5.6 FPS reduction).
- This performance delta is remarkably modest for full physical material rendering and demonstrates the efficiency of multi-material geometry batching.
