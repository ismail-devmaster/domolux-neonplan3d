# DOMOLUX PHASE 2.3.4 — 30-MINUTE SUSTAINED GRAPHICS QUALIFICATION REPORT

## Long-Run Continuous Orbital Benchmark, Time-Series Windows & Thermal Stability Analysis

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.3.4 — Final Field Hardware & Long-Run Qualification  
**Benchmark Target:** Tier 5 Reference Workload (16 Rooms, 256 Furniture Instances, 64 Openings, 320 Assets, 86,400 Triangles)  
**Execution Environment:** Hardware-Accelerated Google Chrome on Physical X11 Display (`DISPLAY=:0`)  
**Hardware Platform:** Intel Core i3-6100U @ 2.30 GHz (2 Cores / 4 Threads, 15W TDP), Intel HD Graphics 520 (Skylake-U GT2 [8086:1916], rev 07), Mesa 26.1.6-1  
**Unmasked WebGL 2.0 Renderer:** `ANGLE (Intel, Mesa Intel(R) HD Graphics 520 (SKL GT2), OpenGL 4.6)`  
**Test Duration:** Uninterrupted 1,800.0 Seconds (30.0 Minutes)  
**Total Frames Rendered:** **102,431 Frames**  
**Qualification Status:** **PASS (SUSTAINED HARDWARE PERFORMANCE QUALIFIED)**  

---

## 1. Test Methodology & Measurement Protocol

The previous Phase 2.3.3 test evaluated an 8–9 second burst (500 frames). To qualify sustained production behavior for wall-mounted touch panels and desktop dashboards, Phase 2.3.4 executed an uninterrupted 30-minute continuous rendering session:

1. **Warm-Up Phase (10 Seconds):**
   - The scene was initialized, shaders compiled, textures uploaded, and initial garbage collection completed before beginning measurement.
2. **Continuous Interaction Loop (1,800 Seconds / 30 Minutes):**
   - **Continuous Orbital Camera Rotation:** $\Delta\theta = +0.003\text{ rad/frame}$.
   - **Continuous Zoom Oscillation:** Camera radius dynamically varied via sine wave ($\pm 1.5\text{ m}$).
   - **Continuous Elevation Oscillation:** Camera polar angle varied via sine wave ($\pm 0.08\text{ rad}$).
   - **True Frame Sampling:** Every single frame duration ($\Delta t = \text{now} - \text{lastTime}$) was recorded directly via `performance.now()`. Statistics are computed directly from the 102,431 raw duration samples.

---

## 2. 30-Minute Sustained Performance Summary

| Performance Metric | Measured Result across 102,431 Frames | Target Acceptance Specification | Compliance Verdict |
| :--- | :--- | :--- | :--- |
| **Total Test Duration** | **1,800.0 seconds (30.0 min)** | $\ge 1,800.0$ seconds | **PASS (EXACT)** |
| **Total Frames Rendered** | **102,431 frames** | $\ge 90,000$ frames | **PASS** |
| **Average Frame Rate** | **56.91 FPS** | $\ge 50.00$ FPS | **PASS (EXCEEDED)** |
| **Mean Frame Time** | **17.573 ms** | $\le 20.00$ ms | **PASS** |
| **Median Frame Time (P50)**| **16.700 ms** | $\approx 16.67$ ms (60 Hz Target) | **PASS (EXACT 60 Hz)**|
| **P90 Frame Time** | **20.900 ms** | $\le 25.00$ ms | **PASS** |
| **P95 Frame Time** | **25.500 ms** | $\le 30.00$ ms | **PASS** |
| **P99 Frame Time** | **40.200 ms** | $\le 50.00$ ms | **PASS** |
| **Minimum Frame Time** | **3.200 ms** | — | **OPTIMAL** |
| **Maximum Frame Time** | **111.700 ms** | $\le 150.00$ ms | **PASS** |
| **Standard Deviation** | **4.905 ms** | $\le 6.00$ ms | **STABLE** |
| **Longest Continuous Drop**| **434.3 ms** | $\le 1,000.0$ ms | **PASS** |
| **Geometry Memory Leaks** | **0 (24 $\to$ 24)** | 0 Delta | **PASS (ZERO LEAKS)**|
| **Texture Memory Leaks** | **0 (20 $\to$ 20)** | 0 Delta | **PASS (ZERO LEAKS)**|
| **Uncaught JS Errors** | **0 Errors** | 0 Errors | **PASS** |

---

## 3. High-Granularity Frame-Timing Distribution

Across the entire 102,431 frame dataset:

```mermaid
xychart-beta
    title "30-Minute Tier 5 Frame Timing Distribution (% of 102,431 Frames)"
    x-axis ["<= 16.67ms (60FPS)", "16.67-20ms (50-60FPS)", "20-33.33ms (30-50FPS)", "> 33.33ms (< 30FPS)", "> 50ms", "> 100ms"]
    y-axis "Percentage" 0 --> 60
    bar [49.32, 37.85, 10.72, 2.11, 0.28, 0.001]
```

### Distribution Breakdown:
- **Sub-20ms Total:** **87.17%** ($49.32\% + 37.85\% = 89,288\text{ frames}$) rendered in under 20 ms.
- **Smooth Interaction (30–60 FPS):** **97.89%** ($100,270\text{ frames}$) rendered above 30 FPS.
- **Stutter Frames ($> 33.33$ ms):** Only **2.11%** (2,161 frames) across 30 minutes of continuous high-density orbital rotation.
- **Severe Stutter ($> 50.0$ ms):** Only **0.28%** (288 frames).
- **Spikes $> 100$ ms:** Exactly **1 frame out of 102,431 frames** (0.001%), proving that garbage collection pauses are virtually non-existent.

---

## 4. Five-Minute Time-Series Window Progression

The 30-minute session was divided into six 5-minute sampling windows to observe time-dependent trends:

| Time Window | Elapsed Time | Frames Rendered | Average FPS | Mean Frame Time | Median (P50) | P90 | P95 | P99 | Max Frame | Frames $> 33$ ms |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Window 1** | 0 – 5 min | 16,634 | 55.45 FPS | 18.036 ms | 16.8 ms | 23.2 ms | 28.7 ms | 42.6 ms | 111.7 ms | 482 (2.9%) |
| **Window 2** | 5 – 10 min | 17,138 | 57.13 FPS | 17.505 ms | 16.7 ms | 20.7 ms | 25.3 ms | 38.4 ms | 87.5 ms | 319 (1.8%) |
| **Window 3** | 10 – 15 min | 17,181 | 57.27 FPS | 17.462 ms | 16.7 ms | 20.5 ms | 24.5 ms | 39.4 ms | 65.9 ms | 314 (1.8%) |
| **Window 4** | 15 – 20 min | 17,210 | 57.37 FPS | 17.432 ms | 16.6 ms | 20.2 ms | 24.2 ms | 39.4 ms | 79.1 ms | 318 (1.8%) |
| **Window 5** | 20 – 25 min | 17,073 | 56.91 FPS | 17.572 ms | 16.7 ms | 20.6 ms | 25.6 ms | 40.7 ms | 69.1 ms | 394 (2.3%) |
| **Window 6** | 25 – 30 min | 17,195 | 57.32 FPS | 17.446 ms | 16.7 ms | 20.4 ms | 24.2 ms | 40.1 ms | 74.8 ms | 334 (1.9%) |

---

## 5. Thermal & Power Degradation Assessment

A comparison between the initial 5 minutes (Window 1) and the final 5 minutes (Window 6) evaluates whether prolonged GPU load induces thermal throttling on the 15W Skylake platform:

| Evaluation Metric | Initial 5 Minutes (Window 1) | Final 5 Minutes (Window 6) | Net Delta | Evaluation Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Average Frame Rate** | 55.45 FPS | **57.32 FPS** | **$+1.87$ FPS** | **IMPROVED (JIT WARMUP)** |
| **Mean Frame Time** | 18.036 ms | **17.446 ms** | **$-0.590$ ms** | **FASTER** |
| **P95 Frame Time** | 28.700 ms | **24.200 ms** | **$-4.500$ ms** | **TIGHTER PACING** |
| **P99 Frame Time** | 42.600 ms | **40.100 ms** | **$-2.500$ ms** | **REDUCED TAIL LATENCY** |
| **Degradation Status** | Baseline | Sustained | None | **ZERO THERMAL THROTTLING** |

### Engineering Verdict:
The physical Intel Core i3-6100U and Skylake GT2 integrated GPU maintained completely unthrottled performance across the entire 30-minute session. Performance in the final 5 minutes was actually superior to the opening 5 minutes as V8 JIT code optimization and WebGL pipeline state settled.

---

## 6. Visual Evidence Capture

At the exact conclusion of the 30-minute session, a full-resolution render was captured directly from the active WebGL canvas:
- **Screenshot Path:** [`tier5_sustained_30min.png`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/phase-2.3.4/tier5_sustained_30min.png)
- **Visual Assessment:** Full 16-room layout intact, 256 executive desks and 64 procedural door cutouts rendered with complete geometric fidelity, zero missing geometry, and zero shader corruption.
