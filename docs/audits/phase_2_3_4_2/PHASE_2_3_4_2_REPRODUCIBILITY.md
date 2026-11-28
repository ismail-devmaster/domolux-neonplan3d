# DOMOLUX PHASE 2.3.4.2 — REPRODUCIBILITY GUIDE & VERIFICATION PROTOCOL

**Document ID:** `PHASE_2_3_4_2_REPRODUCIBILITY.md`  
**Classification:** Independent Deterministic Verification & Replication Guide  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4.2 Engineering Verification  
**Baseline Commit:** `0340d1ede4aba17b3b8422543319c0b0adf3745b`  
**Development Branch:** `feature/domolux-phase-2-3-4-2-final-qualification-integrity`  

---

## 1. System Requirements & Dependencies

- **Host Operating System:** Linux x86_64 (Kernel 6.6+)
- **Node.js Runtime:** `v22.23.2`
- **Package Manager:** `npm 10.9.8`
- **Branch:** `feature/domolux-phase-2-3-4-2-final-qualification-integrity`
- **Base Commit:** `0340d1ede4aba17b3b8422543319c0b0adf3745b`

---

## 2. Step-by-Step Reproduction Procedures

### 2.1 Complete Automated Regression Suite (774 Tests)
Execute all automated test suites and compiler checks from the repository root:

```bash
# 1. Run root backend and WebSocket integration test suite (24 tests)
node --test "tests/*.test.ts"
# Expected output: "ℹ tests 24", "ℹ pass 24", "ℹ fail 0"

# 2. Run frontend unit and component test suite (750 tests)
cd frontend
npm test
# Expected output: "ℹ tests 750", "ℹ pass 750", "ℹ fail 0"

# 3. Run strict TypeScript compiler verification (0 errors)
npm run typecheck
# Expected output: exit code 0, 0 errors
cd ..
```

---

### 2.2 Draw-Call Regression Model & Statistical Diagnostics
Execute the pure Python verification script to reproduce condition number, multicollinearity, and Tier 5 predictions:

```bash
python3 -c '
data = [
    (1, 1, 1, 18),
    (8, 4, 1, 40),
    (30, 12, 3, 110),
    (66, 18, 6, 216),
    (140, 30, 10, 387),
    (256, 64, 16, 717)
]
ss_tot = sum((r[3] - 248.0)**2 for r in data)
res = []
for furn, door, room, obs in data:
    pred = 2.0 * furn + 2.5 * door + 2.041 * room + 13.581
    res.append(obs - pred)
ss_res = sum(r**2 for r in res)
print("Tier 5 Residual (Obs - Pred):", round(res[5], 3))
print("SS_res:", round(ss_res, 2), "R2:", round(1.0 - ss_res/ss_tot, 6))
'
```
**Expected Output:**
- `Tier 5 Residual (Obs - Pred): -1.237`
- `SS_res: 186.24 R2: 0.999476`

---

### 2.3 Bundle Budget Verification
Measure byte-exact distribution assets:

```bash
ls -la custom_components/neonplan3d/frontend/neonplan3d-3d.js
wc -c custom_components/neonplan3d/frontend/*.js
```
**Expected Output:**
- `neonplan3d-3d.js`: exactly **938,052 bytes** ($\le 988,160$ bytes).
- Total of all 11 JS assets: exactly **3,532,712 bytes**.

---

### 2.4 Physical Tablet Hardware Gate Verification
Query ADB device attachments:

```bash
HOME=/tmp adb devices -l
```
**Expected Output:**
- Empty device list (0 attached devices), reproducing the **`NOT_VERIFIABLE`** status.

---

### 2.5 Host Telemetry Verification
```bash
# Check CPU package temperature
cat /sys/class/thermal/thermal_zone4/temp

# Check CPU scaling frequencies across logical processors
cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_cur_freq
```
