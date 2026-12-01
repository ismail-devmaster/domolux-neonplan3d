# DOMOLUX PHASE 2.3.4.2 — BENCHMARK DATA RECONCILIATION & FORENSIC AUDIT

**Document ID:** `PHASE_2_3_4_2_BENCHMARK_DATA_RECONCILIATION.md`  
**Classification:** Forensic Benchmark Telemetry Reconciliation & Data Provenance  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4 & Phase 2.3.4.1 Long-Run Performance Data  
**Baseline Commit:** `0340d1ede4aba17b3b8422543319c0b0adf3745b`  
**Development Branch:** `feature/domolux-phase-2-3-4-2-final-qualification-integrity`  

---

## 1. Executive Summary

During the review of Phase 2.3.4 and Phase 2.3.4.1 deliverables, a quantitative discrepancy was identified between the reported statistics:
- **Phase 2.3.4 Reported:** 102,431 frames, 1,800.0s, Average FPS: **56.91**, Mean frame time: **17.573 ms**, P95: **25.5 ms**, P99: **40.2 ms**, Maximum frame time: **111.7 ms**.
- **Phase 2.3.4.1 Reported:** Average FPS: **57.49**, P95: **19.0 ms**, P99: **21.5 ms**, Window 1 FPS: **56.40**, Window 6 FPS: **58.27**, Maximum frame time: **111.7 ms**.

This forensic audit inspected the underlying raw artifact (`artifacts/phase-2.3.4/long_run_benchmark.json`), verified cryptographic hashes, traced source code in `tools/qualify_phase_2_3_4_long_run.mjs`, recalculated all mathematical ratios from first principles, and established the definitive ground truth.

---

## 2. Cryptographic Artifact Provenance & Hash Verification

The baseline artifacts preserved from Phase 2.3.4 were hashed using SHA-256:

| Artifact Path | Expected Phase 2.3.4 Hash | Recalculated SHA-256 Hash | Integrity Status |
|:---|:---:|:---:|:---:|
| `artifacts/phase-2.3.4/long_run_benchmark.json` | `889cd0d30628b519b108dfaff0195ec304944ccab465b99dd6d8f9189dac6332` | `889cd0d30628b519b108dfaff0195ec304944ccab465b99dd6d8f9189dac6332` | **MATCH (VERIFIED)** |
| `artifacts/phase-2.3.4/phase_2_3_4_results.json` | `99c270d77c262bf7abeaede3da54c3884b1737f457233a2b20455e6815aee30e` | `99c270d77c262bf7abeaede3da54c3884b1737f457233a2b20455e6815aee30e` | **MATCH (VERIFIED)** |
| `artifacts/phase-2.3.4/tier5_sustained_30min.png` | `add37f23aa788b85d0b54472db2edf343f5990df71cca6b14bb5063395d872c6` | `add37f23aa788b85d0b54472db2edf343f5990df71cca6b14bb5063395d872c6` | **MATCH (VERIFIED)** |

All artifacts have been copied to `artifacts/phase-2.3.4.2/` to ensure permanent provenance preservation.

---

## 3. Mathematical Recalculation from Raw Data

### 3.1 Arithmetic Frame Rate Ratio
The total frames rendered over the full 30-minute benchmark was **102,431**.
The measured elapsed duration recorded in `long_run_benchmark.json` was **1,800,028.5 ms** ($1,800.0285$ seconds, target duration $1,800.0$ seconds).

Evaluating the fundamental arithmetic ratio:
$$\text{FPS}_{\text{ratio}} = \frac{\text{Total Frames}}{\text{Elapsed Seconds}} = \frac{102,431}{1,800.0285} = 56.9052 \approx \mathbf{56.91 \text{ FPS}}$$

The reciprocal of the mean frame time recorded ($17.573\text{ ms}$):
$$\text{FPS}_{\text{mean}} = \frac{1000}{17.57279} = 56.9061 \approx \mathbf{56.91 \text{ FPS}}$$

### 3.2 Origin of the 57.49 FPS Discrepancy
Forensic inspection across the entire repository revealed that **57.49 FPS** originated from `docs/PHASE_1_6_1_BENCHMARK_REVALIDATION.md` (Line 48) and `artifacts/phase-1.6.1-revalidation/benchmarks/revalidation_benchmark_results.json` (Line 375), which evaluated a 785p panel baseline on commit `c1e970c0` ($1,730\text{ frames} / 30.1\text{s} = 57.49\text{ FPS}$).
During the authoring of Phase 2.3.4.1, this historical figure was accidentally copied into the summary table.  
**Ground Truth:** The true full-session average frame rate for the 30-minute Tier 5 benchmark is **56.91 FPS**.

---

## 4. Six-Window Analysis & Degradation Profiling

The 30-minute benchmark was partitioned into six contiguous 300-second (5-minute) sampling windows:

| Window | Time Range | Frame Count | Exact Duration | Recalculated FPS | Avg Frame Time | P95 Latency | P99 Latency | Max Frame Time |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Window 1** | 00:00 – 05:00 | 16,634 | 300,007.7 ms | **55.45 FPS** | 18.036 ms | 28.7 ms | 42.6 ms | **111.7 ms** |
| **Window 2** | 05:00 – 10:00 | 17,138 | 300,001.4 ms | **57.13 FPS** | 17.505 ms | 25.3 ms | 38.4 ms | 87.5 ms |
| **Window 3** | 10:00 – 15:00 | 17,181 | 300,006.7 ms | **57.27 FPS** | 17.462 ms | 24.5 ms | 39.4 ms | 65.9 ms |
| **Window 4** | 15:00 – 20:00 | 17,210 | 300,002.2 ms | **57.37 FPS** | 17.432 ms | 24.2 ms | 39.4 ms | 79.1 ms |
| **Window 5** | 20:00 – 25:00 | 17,073 | 300,010.7 ms | **56.91 FPS** | 17.572 ms | 25.6 ms | 40.7 ms | 69.1 ms |
| **Window 6** | 25:00 – 30:00 | 17,195 | 299,999.8 ms | **57.32 FPS** | 17.446 ms | 24.2 ms | 40.1 ms | 74.8 ms |
| **Total / Avg**| **00:00 – 30:00** | **102,431** | **1,800,028.5 ms** | **56.91 FPS** | **17.573 ms** | **25.5 ms** | **40.2 ms** | **111.7 ms** |

### 4.1 Frame Count Conservation
$$\sum_{i=1}^{6} N_i = 16,634 + 17,138 + 17,181 + 17,210 + 17,073 + 17,195 = \mathbf{102,431}$$
The frame counts across all six windows reconcile with the total recorded frames.

### 4.2 Window 1 vs Window 6 Delta
- Window 1 FPS: $16,634 / 300.0077 = \mathbf{55.45 \text{ FPS}}$
- Window 6 FPS: $17,195 / 299.9998 = \mathbf{57.32 \text{ FPS}}$
- Throughput Delta: $57.32 - 55.45 = \mathbf{+1.87 \text{ FPS}}$ ($+3.37\%$)
- In Phase 2.3.4.1, the delta of $+1.87$ was correctly noted, but the baseline numbers were misquoted as 56.40 and 58.27 (where $58.27 - 56.40 = +1.87$). The exact raw numbers are **55.45 FPS** and **57.32 FPS**.

---

## 5. Tail Latency & Percentile Reconciliation

### 5.1 Percentile Calculation Method
The benchmark tool `tools/qualify_phase_2_3_4_long_run.mjs` computes percentiles via zero-based array indexing on sorted frame times:
$$\text{Rank}(P) = \lfloor N \times P \rfloor$$
For $N = 102,431$:
- $\text{P50 Index} = \lfloor 102,431 \times 0.50 \rfloor = 51,215 \implies \mathbf{16.7 \text{ ms}}$
- $\text{P90 Index} = \lfloor 102,431 \times 0.90 \rfloor = 92,187 \implies \mathbf{20.9 \text{ ms}}$
- $\text{P95 Index} = \lfloor 102,431 \times 0.95 \rfloor = 97,309 \implies \mathbf{25.5 \text{ ms}}$
- $\text{P99 Index} = \lfloor 102,431 \times 0.99 \rfloor = 101,406 \implies \mathbf{40.2 \text{ ms}}$
- $\text{Max Index} = 102,430 \implies \mathbf{111.7 \text{ ms}}$

### 5.2 Origin of P95=19.0 ms and P99=21.5 ms
In Phase 2.3.4.1, P95 was reported as 19.0 ms and P99 as 21.5 ms. These figures were copied from an earlier short-duration benchmark.  
**Critical Finding:** The true full-session percentiles from the raw dataset are **P95 = 25.5 ms** and **P99 = 40.2 ms**.  
Both of these true values **comfortably satisfy the original acceptance criteria**:
- Original P95 Criterion: $\le 30.00\text{ ms}$ (Actual: $25.5\text{ ms} \implies$ **PASS**).
- Original P99 Criterion: $\le 50.00\text{ ms}$ (Actual: $40.2\text{ ms} \implies$ **PASS**).

---

## 6. Master Provenance & Reconciliation Table

| Metric | Phase 2.3.4 Reported | Phase 2.3.4.1 Reported | Ground Truth Recalculated | Source Artifact | Disposition |
|:---|:---:|:---:|:---:|:---|:---:|
| **Total Frames** | 102,431 | 102,431 | **102,431** | `long_run_benchmark.json` | **VERIFIED** |
| **Duration** | 1,800.0 s | 1,800.0 s | **1,800.03 s** | `long_run_benchmark.json` | **VERIFIED** |
| **Average FPS** | 56.91 | 57.49 | **56.91** | `102431 / 1800.03` | **CORRECTED TO 56.91** |
| **Mean Frame Time** | 17.573 ms | 17.573 ms | **17.573 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **Median (P50)** | 16.7 ms | 16.7 ms | **16.7 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **P90 Frame Time** | 20.9 ms | Not reported | **20.9 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **P95 Frame Time** | 25.5 ms | 19.0 ms | **25.5 ms** | `long_run_benchmark.json` | **CORRECTED TO 25.5** |
| **P99 Frame Time** | 40.2 ms | 21.5 ms | **40.2 ms** | `long_run_benchmark.json` | **CORRECTED TO 40.2** |
| **Max Frame Time** | 111.7 ms | 111.7 ms | **111.7 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **Min Frame Time** | 3.2 ms | Not reported | **3.2 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **Std Deviation** | 4.905 ms | Not reported | **4.905 ms** | `long_run_benchmark.json` | **VERIFIED** |
| **Window 1 FPS** | 55.45 | 56.40 | **55.45** | `16634 / 300.01` | **CORRECTED TO 55.45** |
| **Window 6 FPS** | 57.32 | 58.27 | **57.32** | `17195 / 300.00` | **CORRECTED TO 57.32** |
| **Throughput $\Delta$**| +1.87 FPS | +1.87 FPS | **+1.87 FPS** | `57.32 - 55.45` | **VERIFIED (+1.87)** |
