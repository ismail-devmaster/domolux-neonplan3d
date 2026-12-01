# DOMOLUX — PHASE 2.1: FOUNDATION PILOT PACK
## INDEPENDENT REPRODUCTION & VERIFICATION RUNBOOK

**Platform:** NeonPlan 3D / Home Assistant  
**Target Artifact:** `domolux/dist/domolux_foundation_pilot.fp3dpack`  
**Execution Environment:** Linux x86_64 / Intel HD Graphics 520 / Chrome 149

---

## 1. System Requirements & Prerequisites

To execute this reproduction runbook and verify all deliverables, ensure the following tools are available:
- **Operating System:** Linux (Ubuntu/Debian recommended, kernel 6.6+)
- **Node.js:** v20.0+ (Tested on v22.23.2)
- **Python:** 3.10+ with `cryptography` and `Pillow`
- **Web Browser:** Google Chrome 149 (headed on `DISPLAY=:0` with hardware acceleration enabled)
- **Graphics Driver:** Mesa 24.0+ (Tested with Intel Mesa 26.1.6 Skylake GT2)

---

## 2. Step-by-Step Reproduction Procedure

### Step 1: Texture Generation
Regenerate the procedural photorealistic 1024×1024 PBR texture maps for `oak_smoked` and `brass_brushed`:
```bash
python3 tools/generate_pilot_pbr_textures.py
```
*Expected Output:* 6 texture maps generated in both `frontend/src/textures/` and `custom_components/neonplan3d/frontend/textures/`.

### Step 2: Unit & TDD Test Suite Execution
Execute the full pilot asset and material validation test suite:
```bash
cd frontend
npx vitest run src/viewer/presentation-materials.test.ts
npx vitest run ../tests/pilot_asset_desk.test.ts ../tests/pilot_asset_pivot_door.test.ts ../tests/pilot_asset_flush_door.test.ts ../tests/pilot_pack_integrity.test.ts
```
*Expected Output:* 5 test suites pass, 5 tests pass, 0 failures.

### Step 3: Production Frontend Bundle Build
Validate TypeScript typings and build production distribution bundles:
```bash
cd frontend
npx tsc --noEmit
npm run build
```
*Expected Output:*
- `neonplan3d-3d.js` size: ~957.7 KB (must not exceed 965 KB budget).
- `neonplan3d.js` size: ~779.9 KB (must not exceed 870 KB budget).

### Step 4: Pilot Pack Assembly & Cryptographic Signing
Assemble the procedural asset JSONs, serialize canonically (RFC 8785), and sign with the Domolux Ed25519 private key:
```bash
cd /home/ismabeast/Desktop/ponglearn/neonplan3d
node tools/assemble_pilot_pack.mjs
```
*Expected Output:*
```
[Pilot Pack] Assembled 3 items into domolux/dist/domolux_foundation_pilot.fp3dpack
[Pilot Pack] Signed canonically with Domolux key ID: d08c59237e4f
[Pilot Pack] Package file size: 19355 bytes (Budget: < 1,000,000 bytes)
```

### Step 5: Visual Headed Verification & Screenshot Capture
Launch headed Chrome on `DISPLAY=:0` to capture visual evidence across Performance and Presentation tiers:
```bash
node tools/capture_pilot_gate_visuals.mjs
```
*Expected Output:* 9 visual screenshots generated under `artifacts/phase-2.1-pilot/gate{1,2,3}/`.

### Step 6: Physical GPU Hardware Benchmark
Execute the automated 4-scenario benchmark across both tiers on the physical Intel GPU:
```bash
node tools/benchmark_pilot_pack.mjs
```
*Expected Output:*
- 8 runs executed (180 frames each).
- Results logged and saved to `docs/data/pilot_pack_benchmark_results.json`.
- Draw calls strictly invariant at 14 across all runs.

### Step 7: Security Guard & Cleanliness Audit
Run the DOMOLUX repository integrity and secret-leak guard:
```bash
python3 tools/domolux_guard.py
```
*Expected Output:* Clean pass with 0 errors and 0 secret leaks.
