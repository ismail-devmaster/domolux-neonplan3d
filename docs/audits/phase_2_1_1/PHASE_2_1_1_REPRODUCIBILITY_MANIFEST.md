# DOMOLUX — PHASE 2.1.1
## INDEPENDENT AUDIT REPRODUCIBILITY MANIFEST

**Platform:** NeonPlan 3D / DOMOLUX Ecosystem  
**Audit Target:** Phase 2.1 Foundation Pilot Pack  
**Verification Date:** 2026-11-27

---

## 1. System Execution Environment

- **Operating System:** Linux x86_64 (Kernel 6.6+)
- **Node.js Runtime:** v22.23.2
- **Python Runtime:** Python 3.10+
- **Graphics Hardware:** Intel Skylake GT2 — Intel HD Graphics 520 (Mesa 26.1.6)
- **Web Browser:** Google Chrome 149 (headed on `DISPLAY=:0`)
- **Display Server:** X11 Server

---

## 2. Command Execution Log

Every command required to independently reproduce and verify this audit:

### 2.1 Repository Baseline Verification
```bash
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
git branch --show-current
git rev-parse HEAD
python3 tools/domolux_guard.py
```

### 2.2 Unit & Integration Test Suites
```bash
# Full repository test suite (748 tests)
cd /home/ismabeast/Desktop/ponglearn/neonplan3d/frontend
npm test

# Presentation materials test
node --test src/viewer/presentation-materials.test.ts

# Pilot asset and cryptographic integrity tests
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
node --test tests/pilot_asset_desk.test.ts tests/pilot_asset_pivot_door.test.ts tests/pilot_asset_flush_door.test.ts tests/pilot_pack_integrity.test.ts
```

### 2.3 Bundle Size Verification
```bash
stat -c "%n: %s bytes" custom_components/neonplan3d/frontend/neonplan3d-3d.js custom_components/neonplan3d/frontend/neonplan3d.js
```

### 2.4 GPU Hardware Benchmark Reproduction
```bash
# Requires active X11 display on DISPLAY=:0
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
node tools/benchmark_pilot_pack.mjs
```

### 2.5 Visual Capture Reproduction
```bash
# Requires active X11 display on DISPLAY=:0
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
node tools/capture_pilot_gate_visuals.mjs
```

---

## 3. Cryptographic Checksum Registry (SHA-256)

| Category | Artifact Path | SHA-256 Checksum |
| :--- | :--- | :--- |
| **Package** | `domolux/dist/domolux_foundation_pilot.fp3dpack` | `310be68075d76734aa8c06098d68a008d972b407750e0201cfb40ddd616cc3e2` |
| **Benchmark** | `docs/data/pilot_pack_benchmark_results.json` | `e1366752a4c9af8a65bb9f54d4e5950c67ebcc0f05327d1744bee7861d3ee9d3` |
| **Source Desk** | `domolux/source/pilot/fur_exec_partner_desk.json` | `41c716e5d55f368897790fbe01c19a8aebac90714da914b955bec78efe5e51d1` |
| **Source Pivot**| `domolux/source/pilot/door_grand_pivot.json` | `5ffe7f6d54caf37e763e95c4c68c78686b3e45fd3205b65e438cd83f78dbc15e` |
| **Source Flush**| `domolux/source/pilot/door_flush_concealed.json` | `5bc13678a7f6de7a171bb8730464c8d9985af2cfbaf4361a5fe48eabc812fe1f` |
| **Gate 1 Perf** | `artifacts/phase-2.1-pilot/gate1/gate1_desk_performance_tier.png` | `bf165fa9e3bf5fe75f4c2c985e936fd86bc0923fd0cc629d01c62bf2113562ec` |
| **Gate 1 Pres** | `artifacts/phase-2.1-pilot/gate1/gate1_desk_presentation_tier.png` | `eb4064b8319522cab8ec371da6cbb56336337b435fec943fc1f7f092c56a9aa7` |
| **Gate 1 Zoom** | `artifacts/phase-2.1-pilot/gate1/gate1_desk_closeup_zoom.png` | `459ca0f4e6f34c2c4db452df06bf9f0cb7e813000554d8e05e684cbe6617fad5` |
| **Gate 2 Perf** | `artifacts/phase-2.1-pilot/gate2/gate2_pivot_door_performance_tier.png` | `7ddd01b55603ac608e0c4fb53a1a7c7222b9b67374707457044310e878494195` |
| **Gate 2 Pres** | `artifacts/phase-2.1-pilot/gate2/gate2_pivot_door_presentation_tier.png` | `7d0cb776edde3eadc236421b5e469c264bb67b04cd266b4d339e9a8ed90fa932` |
| **Gate 2 Zoom** | `artifacts/phase-2.1-pilot/gate2/gate2_pivot_door_closeup_zoom.png` | `54af0945278bae7ef8889c6e6d9c5f332082f2058f6703962b7f66a49b5424b9` |
| **Gate 3 Perf** | `artifacts/phase-2.1-pilot/gate3/gate3_flush_door_performance_tier.png` | `0157d0c03dd83839bd4fd3559d33c1e14e57e8c5191af1f6edbc241fb39a876f` |
| **Gate 3 Pres** | `artifacts/phase-2.1-pilot/gate3/gate3_flush_door_presentation_tier.png` | `e6832d62137ec0b8c73f03d1b6ef4850a35100fe8d4553fc0c4bfdea0991e7c3` |
| **Gate 3 Zoom** | `artifacts/phase-2.1-pilot/gate3/gate3_flush_door_closeup_zoom.png` | `6880182518d5118071cf1e0d9a8a30afa4554d8e081f3d6c9a400b8a84c92dd5` |
