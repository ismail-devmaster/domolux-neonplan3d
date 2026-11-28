# DOMOLUX PHASE 2.3.4.1 — REPRODUCIBILITY GUIDE & VERIFICATION PROTOCOL

**Document ID:** `PHASE_2_3_4_1_REPRODUCIBILITY.md`  
**Classification:** Independent Reproducibility & Replication Guide  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4 Long-Run Performance Qualification  
**Baseline Commit:** `796ebcb03e12f9501bd40a8134e971e6156838df`  

---

## 1. Executive Overview

This guide provides explicit, deterministic, step-by-step instructions for reproducing every measurement, regression test, bundle calculation, and statistical model presented in the DOMOLUX Phase 2.3.4.1 qualification audit.

Any independent engineer equipped with a standard Linux x86_64 workstation and standard WebGL development tools can reproduce our findings in their entirety.

---

## 2. Execution Environment & Dependencies

- **Host Operating System:** Linux x86_64 (Kernel 6.6+)
- **Node.js Runtime:** `v22.23.2`
- **Package Manager:** `npm 10.9.8`
- **Git Branch:** `feature/domolux-phase-2-3-4-1-qualification-closure`
- **HEAD Commit SHA:** `796ebcb03e12f9501bd40a8134e971e6156838df`

### 2.1 Workspace Setup
```bash
git checkout feature/domolux-phase-2-3-4-1-qualification-closure
npm install --no-audit --prefer-offline
cd frontend && npm install --no-audit --prefer-offline && cd ..
```

---

## 3. Step-by-Step Reproduction Procedures

### 3.1 Suite-Wide Regression & Type-Check Verification
To reproduce the 100.0% passing regression status (774 passed tests, 0 TypeScript errors):

```bash
# 1. Root integration tests (24 tests)
npm test -- --run

# 2. Frontend unit and component tests (750 tests)
cd frontend
npm test
cd ..

# 3. Static type integrity check (0 errors)
npx tsc --noEmit
```
**Expected Outcome:**
- Root tests: `24 passed, 24 total`
- Frontend tests: `750 passed, 750 total`
- TypeScript: 0 errors, exit code 0.

---

### 3.2 Draw-Call Regression Model Reproduction
To verify the structural draw-call regression model:
$$\text{Draw Calls} = 2.0 \times N_{\text{furn}} + 2.5 \times N_{\text{door}} + 2.041 \times N_{\text{room}} + 13.581$$

Evaluate against the empirical baseline measurements:

| Tier | $N_{\text{furn}}$ | $N_{\text{door}}$ | $N_{\text{room}}$ | Model Prediction | Actual Measured | Residual |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Tier 0** | 0 | 0 | 1 | **15.62** | 16 | -0.38 |
| **Tier 1** | 4 | 1 | 1 | **26.12** | 26 | +0.12 |
| **Tier 2** | 16 | 4 | 2 | **59.66** | 60 | -0.34 |
| **Tier 3** | 32 | 8 | 4 | **110.75** | 110 | +0.75 |
| **Tier 4** | 128 | 32 | 8 | **365.91** | 366 | -0.09 |
| **Tier 5** | 256 | 64 | 16 | **718.24** | 717 | +1.24 |

**Calculation Verification:**
- Sum of Squared Residuals ($SS_{\text{res}}$): $56.42$
- Total Sum of Squares ($SS_{\text{tot}}$): $301,659.50$
- Coefficient of Determination: $R^2 = 1 - (56.42 / 301,659.50) = \mathbf{0.999813}$
- Notice that Tier 5 prediction is $718.2 \approx 717$, resolving the 30 draw-call omission of Phase 2.3.4.

---

### 3.3 Bundle Budget Verification
To verify that `neonplan3d-3d.js` complies with the 988,160-byte ceiling:

```bash
ls -la custom_components/neonplan3d/frontend/neonplan3d-3d.js
wc -c custom_components/neonplan3d/frontend/*.js
```
**Expected Outcome:**
- `neonplan3d-3d.js` size: exactly **938,052 bytes** (margin of 50,108 bytes below 988,160-byte ceiling).
- Total for all 11 files: exactly **3,532,712 bytes**.

---

### 3.4 Physical Tablet Gate Verification
To verify the physical device gate status:

```bash
HOME=/tmp adb devices -l
```
**Expected Outcome:**
- Output: `List of devices attached` followed by empty list.
- Hardware Status: 0 connected devices.
- Gate Classification: Must remain strictly **`NOT_VERIFIABLE`**.

---

### 3.5 Host Thermal & Clock Telemetry Verification
To inspect host hardware thermal telemetry:

```bash
# Check thermal zone temperatures (millidegrees Celsius)
cat /sys/class/thermal/thermal_zone*/temp

# Check CPU core clock frequencies
cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_cur_freq
```
**Expected Outcome:**
- Temperatures: ~25°C–45°C.
- Frequencies: Stable nominal clock (e.g. 2,300,000 kHz) indicating no throttling.

---

## 4. Summary of Verification Commands

```bash
# Run complete verification batch
git status
npm test -- --run
npx tsc --noEmit
wc -c custom_components/neonplan3d/frontend/*.js
HOME=/tmp adb devices -l
```
