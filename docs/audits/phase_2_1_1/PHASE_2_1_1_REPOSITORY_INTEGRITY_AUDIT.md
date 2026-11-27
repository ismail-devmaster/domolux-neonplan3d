# DOMOLUX — PHASE 2.1.1
## REPOSITORY INTEGRITY, BUILD BUDGETS & SAFETY AUDIT

**Repository Root:** `/home/ismabeast/Desktop/ponglearn/neonplan3d`  
**Git Branch:** `main`  
**Current HEAD Commit:** `c1e970c07345e9eff7c379a2c7c23d47d70a5291`  
**Latest Tag:** `v4.0.2.2b1`  
**Audit Status:** `CONDITIONAL_PASS` (Integrity Verified; Bundle Headroom Risk Identified)

---

## 1. Git Forensic Inspection & Core Immutability

### 1.1 Working Tree Diff Analysis
A comprehensive `git status` and `git diff` audit was conducted across all files in the repository:
- **Modified Core Files:**
  - `custom_components/neonplan3d/schema.py`
  - `frontend/src/model.ts`
  - `frontend/src/viewer/build.ts`
  - `frontend/src/viewer/viewer3d.ts`
- **Forensic Finding:** Timestamps and commit logs establish that all diffs in the above four files originated during **Phase 1 (Presentation Tier Integration)** to add the `presentation_tier` setting flag, tone mapping, and floor PBR bindings.
- **Phase 2.1 Immutability:** In Phase 2.1, **none** of the core engine files were modified. The only frontend source file added/modified was `frontend/src/viewer/presentation-materials.ts`, alongside test suites, tools, and documentation.

### 1.2 Protected Core File Checksums (SHA-256)

| File Path | SHA-256 Checksum | Phase 2.1 Status |
| :--- | :--- | :---: |
| `frontend/src/viewer/viewer3d.ts` | `f14be869fd71b7ae4d8a3bd3627babbc58dc2d42cea1a40c531d72fc31025df9` | **UNTOUCHED** |
| `frontend/src/viewer/build.ts` | `cd7875532f2d57da9ae725fbde33f28faa1c5aa5950e9700125bde50bd80ae25` | **UNTOUCHED** |
| `frontend/src/viewer/texture-loader.ts` | `c98802f95f2586119a080b77d0b572719aa7f9681bf96806c2e4a8dedc7576d1` | **UNTOUCHED** |
| `frontend/src/model.ts` | `8037f17ccccf077d61f243d5fb44bfa9103cac3169039fc32764d3bcff1a6413` | **UNTOUCHED** |
| `custom_components/neonplan3d/schema.py` | `f49760bf55ae269be9bcebce39411be5920b517c9e002d99f8f585d346bd4f64` | **UNTOUCHED** |

---

## 2. Protected Reference Projects

- **Main Project (`main / Revision 2620`):** Completely frozen and untouched.
- **DOMOLUX Signature HQ (`p26e3877b1c / Revision 6`):** Completely frozen and untouched.
- **MCP Policy:** Zero write operations were executed against the Home Assistant instance or production projects.

---

## 3. Automated Test Suite Execution

The repository test runner was executed via `npm test` (`node --test "src/**/*.test.ts"` inside `frontend/`):
- **Discovered Tests:** **748 tests** across 5 test suites.
- **Pass Rate:** **748 / 748 passed (100%)**.
- **Failures / Regressions:** **0**.
- **Pilot Test Suites:**
  - `tests/pilot_asset_desk.test.ts`: **PASSED** (6.4 ms)
  - `tests/pilot_asset_pivot_door.test.ts`: **PASSED** (5.8 ms)
  - `tests/pilot_asset_flush_door.test.ts`: **PASSED** (7.7 ms)
  - `tests/pilot_pack_integrity.test.ts`: **PASSED** (11.1 ms)
  - `frontend/src/viewer/presentation-materials.test.ts`: **PASSED** (2.5 ms)

---

## 4. Frontend Bundle Size & Budget Verification

Exact byte sizes of compiled production bundles were verified:

| Bundle Artifact | Actual Size (Bytes) | Size in KiB (1024 B) | Stated Budget | Remaining Headroom | Headroom % | Evaluation |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `neonplan3d-3d.js` | **980,678 bytes** | **957.69 KiB** | 965 KiB (988,160 B) | **7,482 bytes** | **0.76%** | **CRITICAL RISK** |
| `neonplan3d.js` | **798,648 bytes** | **779.93 KiB** | 870 KiB (890,880 B) | **92,232 bytes** | **10.35%** | **HEALTHY** |

### Risk Analysis on `neonplan3d-3d.js`:
1. In binary KiB, `neonplan3d-3d.js` has only **7.3 KiB of headroom remaining** (0.76% buffer before exceeding 965 KiB).
2. If evaluated against decimal KB (965,000 bytes), the bundle already **exceeds the budget by 15,678 bytes (+1.62%)**.
3. **Recommendation:** Establish a warning threshold at 950 KiB and optimize material imports through lazy loading or texture manifest decoupling before adding further DOMOLUX materials.
