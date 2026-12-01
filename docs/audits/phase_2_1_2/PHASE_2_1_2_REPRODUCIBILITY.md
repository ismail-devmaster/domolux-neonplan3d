# DOMOLUX — PHASE 2.1.2
## INDEPENDENT REPRODUCIBILITY & VERIFICATION GUIDE

**Branch:** `feature/domolux-phase-2-1-2-compatibility`  
**Candidate Artifact:** `domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`  
**Target Platform:** Linux x86_64 / Node.js 22+ / Google Chrome 149

---

## 1. System Requirements & Environment

Ensure the following tools are available:
- **Operating System:** Linux x86_64 (Kernel 6.6+)
- **Node.js:** v22.23.2+
- **Python:** 3.10+
- **Web Browser:** Google Chrome 149 (headed on `DISPLAY=:0`)
- **Graphics Acceleration:** Mesa 24.0+ (Mesa 26.1.6 Skylake GT2 tested)
- **Key Location:** Domolux private key at `/home/ismabeast/.neonplan3d/keys/domolux-signing-key.pem`

---

## 2. Step-by-Step Reproduction Procedure

### Step 1: Branch & Baseline Verification
Verify that you are on the dedicated compatibility remediation branch:
```bash
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
git branch --show-current
# Expected output: feature/domolux-phase-2-1-2-compatibility
```

### Step 2: Contract Parity & TDD Test Suite Execution
Execute the automated contract parity and source validation tests:
```bash
node --test tests/phase_2_1_2_contract_parity.test.ts
# Expected: 3 tests pass, 0 fail.
```

### Step 3: Backend Acceptance Verification
Execute the complete `verify_pack()` backend schema and cryptographic verification test:
```bash
node --test tests/phase_2_1_2_backend_acceptance.test.ts
# Expected: 1 test passes (schema valid, tamper rejected, rogue key rejected).
```

### Step 4: Desk Candidate Assembly & Cryptographic Signing
Assemble the remediated desk JSON into the single-asset candidate package and sign with Ed25519:
```bash
node tools/assemble_desk_candidate_pack.mjs
# Expected output:
# Loaded authorized asset: fur_exec_partner_desk (28 parts, dimensions: 2,0.9,0.76)
# Authorized Publisher Key Confirmed: d08c59237e4f (Domolux Studio)
# Written signed candidate pack to: domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack (7678 bytes)
# [PASS] Signature verified under key d08c59237e4f
```

### Step 5: Real Viewer Acceptance Verification
Launch headed Chrome on `DISPLAY=:0` to test websocket import and capture the candidate desk render:
```bash
node tools/verify_desk_candidate_viewer.mjs
# Expected: Desk renders in executive suite with 12 draw calls, 0 JS errors, screenshot saved.
```

### Step 6: Security CI Guardrail & Secret Scan
Run the repository secret-leak and public key guardrail:
```bash
python3 tools/domolux_guard.py
# Expected: PASS: Public keys verified, Secret scanning clean.
```

### Step 7: Full Repository Regression Test Suite
Execute the complete frontend test suite:
```bash
cd /home/ismabeast/Desktop/ponglearn/neonplan3d/frontend
npm test
# Expected: 748 tests passed, 0 failures.
```

### Step 8: Bundle Size & Headroom Check
Verify production bundle sizes:
```bash
stat -c "%n: %s bytes" custom_components/neonplan3d/frontend/neonplan3d-3d.js custom_components/neonplan3d/frontend/neonplan3d.js
# Expected: neonplan3d-3d.js is 980,678 bytes (within 988,160 byte ceiling).
```
