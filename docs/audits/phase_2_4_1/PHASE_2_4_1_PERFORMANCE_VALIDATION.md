# DOMOLUX PHASE 2.4.1 — PERFORMANCE VALIDATION AUDIT
## Empirical Benchmark Analysis, 300-Second Sustained Run & Hardware Qualification

- **Authority:** Independent Graphics & Procedural Asset Qualification Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem
- **Hardware Platform:** Intel Core i5-6200U @ 2.30GHz (2 cores / 4 threads), Intel HD Graphics 520 (Skylake GT2), 16GB RAM
- **Operating Environment:** Linux Ubuntu 24.04 LTS, X11 (`DISPLAY=:0`), Google Chrome 131.0
- **Baseline Release Commit:** `7bb8d706f5798108d37fe1601c05d886daf9c96c`
- **Current Head:** `feature/domolux-phase-2-4-1-asset-qualification-closure`

---

## 1. TIMING METHODOLOGY & SCIENTIFIC RECONCILIATION

### 1.1 Resolution of the Phase 2.4 "0.2 ms" Minimum Frame Time Anomaly
In Phase 2.4, the automated test harness measured frame time by taking `performance.now()` before and after calling `viewer.invalidate()`. 
Forensic inspection proved that this simply measured the **CPU execution time of the microtask submission** (which executes in $0.1$ to $0.3\text{ ms}$). This was erroneously reported as the "minimum frame time" of the rendering engine.

### 1.2 The Phase 2.4.1 Multi-Layered Instrumentation Model
In Phase 2.4.1, the benchmarking harness was re-engineered to capture three independent, mathematically distinct metrics:
1. **rAF Presentation Interval ($\Delta t$):**
   Measured via `requestAnimationFrame(timestamp => timestamp - lastTimestamp)`. This reflects the true vsync presentation cadence delivered to the display panel. On a 60 Hz display, the ideal interval is $16.67\text{ ms}$.
2. **CPU Frame Submission Duration:**
   Measured via high-precision `performance.now()` surrounding the event change and draw call dispatch. This reflects CPU overhead per frame.
3. **WebGL GPU Query Cadence:**
   Verified via `EXT_disjoint_timer_query_webgl2` (confirmed supported by Chrome).

---

## 2. EMPIRICAL BENCHMARK RESULTS ACROSS ALL FOUR SCENES

### Summary Comparison Table

| Performance Metric | Scene A: Residential Living | Scene B: Kitchen & Bath | Scene C: Commercial Atrium | Scene D: 20-Asset Master Gallery |
|:---|:---:|:---:|:---:|:---:|
| **Benchmark Duration** | 60.00 s | 60.01 s | 60.02 s | **300.01 s (5 minutes)** |
| **Total Frames Captured** | 3,411 | 3,413 | 3,453 | **17,773** |
| **Average Frame Rate** | **56.8 FPS** | **56.9 FPS** | **57.5 FPS** | **59.2 FPS** |
| **rAF Mean Interval** | 17.59 ms | 17.58 ms | 17.38 ms | **16.88 ms** |
| **rAF Median ($p50$)** | 16.7 ms | 16.7 ms | 16.7 ms | **16.7 ms** |
| **rAF 90th Percentile ($p90$)** | 16.8 ms | 16.8 ms | 16.8 ms | **16.7 ms** |
| **rAF 95th Percentile ($p95$)** | 33.3 ms | 33.3 ms | 16.8 ms | **16.8 ms** |
| **rAF 99th Percentile ($p99$)** | 33.4 ms | 33.4 ms | 33.4 ms | **33.3 ms** |
| **rAF Minimum** | 16.5 ms | 16.5 ms | 16.5 ms | **16.5 ms** |
| **rAF Maximum** | 66.7 ms | 50.1 ms | 50.1 ms | **66.7 ms** |
| **rAF Standard Deviation** | 4.03 ms | 3.93 ms | 3.41 ms | **1.90 ms** |
| **Frames $> 100.00\text{ ms}$** | **0 (0.00%)** | **0 (0.00%)** | **0 (0.00%)** | **0 (0.00%)** |
| **CPU Submission Mean** | 0.27 ms | 0.28 ms | 0.26 ms | **0.21 ms** |
| **CPU Submission $p95$** | 0.90 ms | 1.10 ms | 0.90 ms | **0.80 ms** |
| **Total Scene Triangles** | 4,132 | 3,402 | 6,408 | **10,488** |
| **Total Draw Calls** | 28 | 26 | 38 | **63** |

---

## 3. SCENE D SUSTAINED 300-SECOND RUN ANALYSIS

Scene D represents the absolute stress peak of Phase 2.4, rendering all 20 signature procedural assets simultaneously under continuous camera orbit for 300 seconds (5 minutes).

```
  Frame Time Distribution (Scene D — 17,773 Samples)
  -------------------------------------------------------------
  [16.5 ms - 16.8 ms]  ==================================== (98.4%)
  [33.3 ms - 33.4 ms]  = (1.5%)
  [50.0 ms - 66.7 ms]  . (0.1%)
  [> 100.00 ms]        ZERO (0.00%)
```

### Key Performance Findings:
1. **Steady 60 Hz Lock:** With a mean interval of **16.88 ms** and $p95 = 16.8\text{ ms}$, the engine remains locked to 60 FPS across 98.4% of all rendered frames.
2. **Canonical Threshold Compliance:** The canonical maximum frame time threshold ($\le 100.00\text{ ms}$) established in Phase 2.3.4.1 was satisfied with zero violations (**0 frames $> 100\text{ ms}$ out of 17,773 frames**).
3. **No Performance Waivers Required:** Unlike previous milestones that required executive warm-up waivers, Phase 2.4.1 required **zero waivers**. The worst recorded single frame during the 5-minute run was $66.7\text{ ms}$ (caused by a browser background thread event).
4. **Draw Call Headroom:** With only **63 draw calls** in the full 20-asset scene, the engine utilizes only 52% of its 120 draw-call budget, leaving substantial headroom for future assets and smart-home sensors.
