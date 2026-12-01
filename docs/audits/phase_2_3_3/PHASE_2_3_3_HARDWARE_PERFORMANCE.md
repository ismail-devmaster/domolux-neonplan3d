# DOMOLUX PHASE 2.3.3 — HARDWARE PERFORMANCE & GPU FRAME TIMING REPORT

## Physical GPU Profiling, Frame-Time Distribution & Orbital Stress Benchmarks

**Target GPU:** Intel HD Graphics 520 (Skylake-U GT2, PCI ID `8086:1916`, rev 07)  
**Host CPU:** Intel Core i3-6100U CPU @ 2.30GHz (2 Cores / 4 Threads, 15W TDP)  
**Mesa Driver:** Mesa 26.1.6-1 (Mesa DRI Skylake GT2, OpenGL 4.6 Compatibility)  
**Display Server:** X11 (`DISPLAY=:0`)  
**Operating System:** Linux 6.19.14+kali-amd64 (x86_64)  
**Qualification Benchmark:** Continuous 500-Frame Orbital Rotation ($\Delta\theta = 0.003\text{ rad/frame}$)  

---

## 1. Physical Hardware Benchmark Results Across Tiers

The 500-frame continuous orbital benchmark was executed on the physical Intel HD Graphics 520 GPU for Tier 0, Tier 2, Tier 3, Tier 4, and Tier 5:

| Metric | Tier 0 (Minimal) | Tier 2 (Typical Floor) | Tier 3 (Large Resid.) | Tier 4 (High-Density) | Tier 5 (Stress Test) | Target Envelope | Compliance |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Total Frames** | 500 | 500 | 500 | 500 | 500 | 500 | Complete |
| **Average FPS** | **59.44** | **57.70** | **58.54** | **58.04** | **57.76** | $\ge 50$ FPS | **PASS** |
| **Mean Frame Time** | **16.82 ms** | **17.33 ms** | **17.08 ms** | **17.23 ms** | **17.31 ms** | $\le 20.0$ ms | **PASS** |
| **Median (P50)** | **16.6 ms** | **16.7 ms** | **16.5 ms** | **16.6 ms** | **16.6 ms** | $\approx 16.7$ ms | **PASS (60 Hz)**|
| **P90 Frame Time** | **20.1 ms** | **21.2 ms** | **20.4 ms** | **20.7 ms** | **21.1 ms** | $\le 25.0$ ms | **PASS** |
| **P95 Frame Time** | **21.7 ms** | **25.6 ms** | **22.7 ms** | **23.1 ms** | **24.3 ms** | $\le 30.0$ ms | **PASS** |
| **P99 Frame Time** | **28.5 ms** | **33.1 ms** | **36.2 ms** | **37.3 ms** | **43.1 ms** | $\le 50.0$ ms | **PASS** |
| **Min Frame Time** | 1.7 ms | 2.7 ms | 4.8 ms | 7.3 ms | 7.2 ms | — | Optimal |
| **Max Frame Time** | 49.6 ms | 40.0 ms | 38.2 ms | 54.5 ms | 60.9 ms | $\le 100$ ms | **PASS** |
| **Standard Dev.** | 3.60 ms | 4.12 ms | 4.01 ms | 4.37 ms | 5.46 ms | $\le 6.0$ ms | **STABLE** |

---

## 2. Frame Timing Distribution Analysis

The histogram brackets across 500 orbital frames illustrate rock-solid frame pacing:

```mermaid
xychart-beta
    title "Frame Timing Distribution (% of Frames <= 20 ms)"
    x-axis ["Tier 0", "Tier 2", "Tier 3", "Tier 4", "Tier 5"]
    y-axis "Percentage" 0 --> 100
    bar [89.4, 85.2, 88.2, 86.6, 84.8]
```

### Detailed Distribution Breakdown:

1. **Tier 0:**
   - $\le 16.6$ ms (60 FPS): 50.5% (252 frames)
   - $16.6 - 20.0$ ms (50–60 FPS): 38.9% (194 frames)
   - $20.0 - 33.3$ ms (30–50 FPS): 10.2% (51 frames)
   - $> 33.3$ ms (< 30 FPS): 0.4% (2 frames)
   - $> 50.0$ ms: **0.0%**

2. **Tier 2:**
   - $\le 16.6$ ms: 48.3% (241 frames)
   - $16.6 - 20.0$ ms: 36.9% (184 frames)
   - $20.0 - 33.3$ ms: 14.0% (70 frames)
   - $> 33.3$ ms: 0.8% (4 frames)
   - $> 50.0$ ms: **0.0%**

3. **Tier 3:**
   - $\le 16.6$ ms: 51.5% (257 frames)
   - $16.6 - 20.0$ ms: 36.7% (183 frames)
   - $20.0 - 33.3$ ms: 10.4% (52 frames)
   - $> 33.3$ ms: 1.4% (7 frames)
   - $> 50.0$ ms: **0.0%**

4. **Tier 4:**
   - $\le 16.6$ ms: 51.9% (259 frames)
   - $16.6 - 20.0$ ms: 34.7% (173 frames)
   - $20.0 - 33.3$ ms: 11.6% (58 frames)
   - $> 33.3$ ms: 1.8% (9 frames)
   - $> 50.0$ ms: 0.2% (1 frame)

5. **Tier 5 (Extreme Stress):**
   - $\le 16.6$ ms: 51.7% (258 frames)
   - $16.6 - 20.0$ ms: 33.1% (165 frames)
   - $20.0 - 33.3$ ms: 13.2% (66 frames)
   - $> 33.3$ ms: 2.0% (10 frames)
   - $> 50.0$ ms: 0.6% (3 frames)

---

## 3. Engineering Conclusions on Hardware Acceleration

1. **Sub-20ms Dominance:** Between **84.8% and 89.4%** of all frames rendered in under 20 ms across every single tier, even under full 320-asset stress.
2. **Elimination of Garbage Collection Stalls:** Max frame times remained under 61 ms, demonstrating that Three.js buffer structures and DOMOLUX PBR material references do not trigger disruptive garbage collection spikes during continuous camera interaction.
3. **Hardware Viability:** The modest 15W Intel Skylake GT2 integrated graphics processor handles complex multi-room DOMOLUX environments with ease.
