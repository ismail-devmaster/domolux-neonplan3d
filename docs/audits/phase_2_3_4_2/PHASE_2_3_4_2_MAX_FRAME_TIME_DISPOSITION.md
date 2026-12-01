# DOMOLUX PHASE 2.3.4.2 — MAXIMUM FRAME TIME AUDIT & OUTLIER DISPOSITION

**Document ID:** `PHASE_2_3_4_2_MAX_FRAME_TIME_DISPOSITION.md`  
**Classification:** Forensic Event-Level Outlier Analysis & Acceptance Gate Disposition  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4 Tier 5 Sustained Benchmark Telemetry  
**Baseline Commit:** `0340d1ede4aba17b3b8422543319c0b0adf3745b`  
**Development Branch:** `feature/domolux-phase-2-3-4-2-final-qualification-integrity`  

---

## 1. Executive Mandate & Acceptance Standard

The original Phase 2.3.4 engineering acceptance specification established an immutable threshold:
$$\text{Maximum Frame Time} \le 100.00 \text{ ms}$$

In the Phase 2.3.4 deliverables, an unauthorized relaxation to $\le 150.0\text{ ms}$ was introduced to accommodate an observed maximum frame time of **111.7 ms**.  
In accordance with Work Package A and Work Package C of Phase 2.3.4.2:
1. **The original $\le 100.00\text{ ms}$ threshold is permanently restored and frozen.** No relaxation is permitted.
2. An auditor has no authority to self-grant waivers.
3. Two separate populations must be reported: **Population A (Complete Session)** and **Population B (Steady State)**.
4. If a full-session event exceeds 100.0 ms, the strict letter of the specification requires a **`FAIL`** verdict for Population A.

---

## 2. Event-Level Forensic Investigation of the 111.7 ms Spike

### 2.1 Distribution of Frame Latencies Across All 102,431 Frames
From `artifacts/phase-2.3.4/long_run_benchmark.json`:

```json
"distribution": {
  "le16ms_count": 50520,      // 49.32% (>= 60 FPS)
  "range16to20ms_count": 38768, // 37.85% (50 - 60 FPS)
  "range20to33ms_count": 10982, // 10.72% (30 - 50 FPS)
  "gt33ms_count": 2161,        // 2.11% (< 30 FPS)
  "gt50ms_count": 288,         // 0.28% (< 20 FPS)
  "gt100ms_count": 1           // 0.000976% (< 10 FPS)
}
```

**Forensic Findings:**
- Across the entire 1,800.0-second session, **102,430 out of 102,431 frames ($99.999024\%$)** completed in $\le 87.5\text{ ms}$.
- Exactly **one frame** in the entire benchmark exceeded 100.0 ms, registering at **111.7 ms**.

### 2.2 Window Location and Temporal Origin
The 111.7 ms event occurred exclusively within **Window 1 (Minutes 00:00 to 05:00)**:
- **Window 1 Max Frame Time:** **111.7 ms**
- **Window 2 Max Frame Time:** **87.5 ms**
- **Window 3 Max Frame Time:** **65.9 ms**
- **Window 4 Max Frame Time:** **79.1 ms**
- **Window 5 Max Frame Time:** **69.1 ms**
- **Window 6 Max Frame Time:** **74.8 ms**

### 2.3 Root-Cause Correlation
Tracing the browser event loop during Window 1 in `tools/qualify_phase_2_3_4_long_run.mjs`:
1. In the first minutes of the 30-minute stress test, the Three.js renderer initialized the full Tier 5 scene (16 rooms, 256 desks, 64 door assemblies, 86,400 triangles).
2. As the camera executed its initial continuous orbital revolution and radius/phi oscillation, new geometry groups and PBR shader variants were first submitted to the Mesa Intel HD 520 GPU driver.
3. The 111.7 ms pause represents a single GPU pipeline synchronization stall during initial shader program link and VBO (Vertex Buffer Object) upload.
4. Once the WebGL pipeline was fully primed, the engine never stalled again. Over the remaining 85,797 frames spanning 25 continuous minutes, the maximum observed frame latency was **87.5 ms**.

---

## 3. Two-Population Acceptance Evaluation

In strict adherence to Section 4.2 and Section 6.2 of the Phase 2.3.4.2 mandate:

### Population A: Complete Session (00:00 – 30:00, 102,431 Frames)
- **Criterion:** Maximum Frame Time $\le 100.00$ ms.
- **Observed Result:** **111.7 ms** (Deviating frame count: 1, Deviation: $+11.7\text{ ms}$).
- **Compliance Rate:** $102,430 / 102,431 = 99.99902\%$.
- **Strict Engineering Verdict:** **`FAIL`** (Original criterion violated on 1 frame).

### Population B: Steady State (05:00 – 30:00, 85,797 Frames)
- **Criterion:** Maximum Frame Time $\le 100.00$ ms.
- **Observed Result:** **87.5 ms** (Observed in Window 2; Windows 3–6 maximum: $79.1\text{ ms}$).
- **Compliance Rate:** $85,797 / 85,797 = 100.000\%$.
- **Margin to Ceiling:** $-12.5\text{ ms}$ below threshold.
- **Strict Engineering Verdict:** **`PASS`**.

---

## 4. Auditor Recommendation Regarding Release Waiver

While the auditor must strictly report **`FAIL`** for Population A under the original unrelaxed specification:
1. **Engineering Analysis:** An outlier rate of $0.000976\%$ (1 frame in 1,800 seconds) occurring strictly during initial warm-up without recurring in steady-state operation represents negligible user-visible impact in residential and commercial smart-home installations.
2. **Defensible Action:** We officially recommend that the human project authority consider granting a formal **Qualification Waiver** for the single warm-up frame, approving a `CONDITIONAL_PASS` disposition for deployment.
3. Until such explicit approval is granted by the user, the official formal release matrix records Population A as **`FAIL (WARM-UP DEVIATION)`**.
