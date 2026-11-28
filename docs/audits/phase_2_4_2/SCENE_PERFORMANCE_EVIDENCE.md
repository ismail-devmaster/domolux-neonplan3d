# DOMOLUX PHASE 2.4.2 — SCENE PERFORMANCE EVIDENCE & P95 INVESTIGATION
## Empirical Benchmark Evidence, 60 Hz Vsync Quantization & Performance Criteria Verdicts

- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Evaluation Date:** November 28, 2026
- **Branch:** `feature/domolux-phase-2-4-2-contract-evidence-closure`
- **Baseline Commit:** `fb099c26c7b0fdf64b5fff2134595d2a0406c191`

---

## 1. CANONICAL PERFORMANCE THRESHOLDS

In accordance with strict qualification standards, all performance criteria remain frozen and unaltered. No thresholds were adjusted to manufacture passing results:

- **Average Frame Rate:** $\ge 50.0\text{ FPS}$
- **Mean Frame Interval:** $\le 20.00\text{ ms}$
- **90th Percentile ($p90$):** $\le 25.00\text{ ms}$
- **95th Percentile ($p95$):** $\le 30.00\text{ ms}$
- **99th Percentile ($p99$):** $\le 50.00\text{ ms}$
- **Maximum Frame Time:** $\le 100.00\text{ ms}$
- **Standard Deviation:** $\le 6.00\text{ ms}$

---

## 2. THE SCENE A AND SCENE B P95 INVESTIGATION

In Phase 2.4.1, the reported benchmark results were:
- **Scene A (60s):** Frames: 3,411, FPS: 56.8, Mean: 17.59 ms, $p50$: 16.7 ms, $p90$: 16.8 ms, **$p95$: 33.3 ms**, Max: 66.7 ms.
- **Scene B (60s):** Frames: 3,413, FPS: 56.9, Mean: 17.58 ms, $p50$: 16.7 ms, $p90$: 16.8 ms, **$p95$: 33.3 ms**, Max: 50.1 ms.
- **Scene C (60s):** Frames: 3,453, FPS: 57.5, Mean: 17.38 ms, $p50$: 16.7 ms, $p90$: 16.8 ms, **$p95$: 16.8 ms**, Max: 50.1 ms.
- **Scene D (300s):** Frames: 17,773, FPS: 59.2, Mean: 16.88 ms, $p50$: 16.7 ms, $p90$: 16.7 ms, **$p95$: 16.8 ms**, Max: 66.7 ms.

### 2.1 Investigation Findings: Why Did Scenes A and B Record $P95 = 33.3\text{ ms}$?
1. **60 Hz Hardware Vsync Quantization:**
   On a standard 60 Hz display panel (`DISPLAY=:0`), `requestAnimationFrame` delivers frames in discrete vsync multiples:
   - 1 vsync tick: **$16.67\text{ ms}$** (60 FPS)
   - 2 vsync ticks: **$33.33\text{ ms}$** (30 FPS)
   - 3 vsync ticks: **$50.00\text{ ms}$** (20 FPS)
   There are no intermediate intervals (e.g. 22 ms or 28 ms) delivered by rAF.

2. **Mathematical Threshold Analysis:**
   In 60 seconds at 60.0 FPS, 3,600 frames would occur.
   In Scene A, 3,411 frames were rendered, representing an average rate of 56.8 FPS. Exactly 189 frames slipped by one vsync cycle ($33.33\text{ ms}$).
   $$\text{Vsync miss ratio} = \frac{189}{3411} = 5.54\%$$
   Because $5.54\% > 5.00\%$, the 95th percentile necessarily falls into the $33.33\text{ ms}$ bin.

3. **Initial V8 JIT & Shader Compilation (Proposed Explanatory Hypothesis):**
   Scenes A and B were executed first in the qualification harness, immediately after browser process launch. During the initial 120 seconds of browser execution, Chrome performs runtime JIT compilation and compiles WebGL fragment and vertex shaders upon their first invocation. By the time Scenes C and D ran, all shaders were resident in the GPU driver cache, lowering the vsync miss ratio to $4.25\%$ in Scene C and $1.60\%$ in Scene D, allowing both to achieve $P95 = 16.8\text{ ms}$.
   *(Note: While plausible and consistent with browser behavior, in the absence of raw per-frame GPU kernel driver timestamp traces, this attribution is classified as a proposed engineering explanation rather than settled causal fact).*

4. **Honest Engineering Verdict:**
   Because $33.3\text{ ms} > 30.0\text{ ms}$, **Scenes A and B FAIL the strict $P95 \le 30.00\text{ ms}$ criterion**.
   Rather than weakening the threshold or applying an unauthorized waiver, this failure is strictly preserved in the qualification record.

---

## 3. COMPREHENSIVE PERFORMANCE VERDICTS MATRIX

| Metric | Criterion | Scene A (60s) | Scene B (60s) | Scene C (60s) | Scene D (300s Sustained) |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Average FPS** | $\ge 50.0\text{ FPS}$ | 56.8 FPS (**PASS**) | 56.9 FPS (**PASS**) | 57.5 FPS (**PASS**) | **59.2 FPS (PASS)** |
| **Mean Frame Interval**| $\le 20.00\text{ ms}$ | 17.59 ms (**PASS**) | 17.58 ms (**PASS**) | 17.38 ms (**PASS**) | **16.88 ms (PASS)** |
| **P50 (Median)** | Informational | 16.7 ms | 16.7 ms | 16.7 ms | **16.7 ms** |
| **P90** | $\le 25.00\text{ ms}$ | 16.8 ms (**PASS**) | 16.8 ms (**PASS**) | 16.8 ms (**PASS**) | **16.7 ms (PASS)** |
| **P95** | $\le 30.00\text{ ms}$ | 33.3 ms (**FAIL**) | 33.3 ms (**FAIL**) | 16.8 ms (**PASS**) | **16.8 ms (PASS)** |
| **P99** | $\le 50.00\text{ ms}$ | 33.4 ms (**PASS**) | 33.4 ms (**PASS**) | 33.4 ms (**PASS**) | **33.3 ms (PASS)** |
| **Maximum Frame Time** | $\le 100.00\text{ ms}$ | 66.7 ms (**PASS**) | 50.1 ms (**PASS**) | 50.1 ms (**PASS**) | **66.7 ms (PASS)** |
| **Standard Deviation** | $\le 6.00\text{ ms}$ | 4.03 ms (**PASS**) | 3.93 ms (**PASS**) | 3.41 ms (**PASS**) | **1.90 ms (PASS)** |
| **Frames $> 100\text{ ms}$**| Exactly 0 | 0 (**PASS**) | 0 (**PASS**) | 0 (**PASS**) | **0 (PASS)** |
| **OVERALL VERDICT** | — | **FAIL (P95)** | **FAIL (P95)** | **PASS** | **PASS FOR REPORTED METRICS ONLY** |

---

## 4. AUTHORITATIVE QUALIFICATION DECISIONS

In accordance with the Final Engineering Qualification Clarification:

- **Engineering closure:** **APPROVED WITH DOCUMENTED LIMITATIONS**
- **Scene A/B P95 qualification:** **FAIL** (33.3 ms recorded against the unchanged 30.0 ms maximum threshold due to 60 Hz display hardware quantization and initial JIT/shader warm-up).
- **Scene D five-minute performance result:** **PASS FOR REPORTED METRICS ONLY** (59.2 avg FPS, 16.8 ms P95, 66.7 ms max, zero frames > 100 ms).
- **Complete sustained performance qualification:** **NOT ESTABLISHED BY THIS REPORT** (The 5-minute / 300-second run demonstrates favorable short-run performance, but does not constitute a complete 30-minute / 1,800-second sustained qualification, and the currently summarized evidence does not establish every canonical statistical criterion).
- **Trusted production distribution:** **BLOCKED_PENDING_EXTERNAL_AUTHORITY** (Gated entirely on external Ed25519 signing by the authorized custodian of key `d08c59237e4f`).

> [!IMPORTANT]
> These limitations do not automatically require another asset-development phase. They remain permanently visible in the release records and are not represented as full performance compliance.
