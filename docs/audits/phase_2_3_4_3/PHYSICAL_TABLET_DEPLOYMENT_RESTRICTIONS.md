# DOMOLUX PHASE 2.3.4.3 — PHYSICAL TABLET DEPLOYMENT RESTRICTIONS & OPERATING GUIDANCE

**Document ID:** `PHYSICAL_TABLET_DEPLOYMENT_RESTRICTIONS.md`  
**Classification:** Hardware Deployment Policy & Operational Restrictions  
**Author:** Antigravity (Independent Engineering Auditor)  
**Date:** 2026-11-28  
**Parent Target:** Phase 2.3.4.3 Field Hardware Gate Closure  
**Baseline Commit:** `7bb8d706f5798108d37fe1601c05d886daf9c96c`  
**Development Branch:** `feature/domolux-phase-2-3-4-3-final-release-authorization`  

---

## 1. Executive Summary & Hardware Reality

In accordance with Work Package D of the Phase 2.3.4.3 mandate, a final check of connected physical mobile hardware was conducted:

```bash
$ HOME=/tmp adb devices -l
List of devices attached
[empty]
```

With zero physical Android or iOS tablets connected to the test harness:
1. **Honest Gate Preservation:** Gate **`HW-01` remains strictly classified as `NOT_VERIFIABLE`**.
2. **No Emulation Shortcuts:** Desktop browser CPU throttling, CDP emulation, or viewport resizing were not accepted as substitutes for physical ARM device qualification.
3. **No Process Stall:** The absence of attached physical devices does not require opening a new engineering phase. Instead, clear, binding operational restrictions are established for production deployment.

---

## 2. Binding Hardware Deployment Restrictions

Until on-device physical validation is performed on dedicated hardware, the following deployment policies are mandatory for all DOMOLUX NeonPlan 3D installations:

### 2.1 Restriction 1: Desktop / Workstation Qualification Boundary
- **Status:** **`CONDITIONALLY QUALIFIED — TESTED INTEL HD 520 DESKTOP PROFILE`** (Pending Executive Performance Waiver).
- **Directly Qualified Configuration:** Intel Core i3-6100U @ 2.30 GHz with Intel Skylake GT2 (HD Graphics 520, PCI ID `8086:1916`), Mesa 26.1.6-1, Linux x86_64, Chrome 149.0.7827.200, and hardware-accelerated WebGL 2.0 under the documented Tier 5 workload.
- **Untested Desktop GPUs:** Other desktop/laptop GPU configurations are not directly verified against the 30-minute Tier 5 stress test; expected compatible under standard WebGL 2.0 conformance.
- **Tiers Authorized:** Both **Performance Tier** and **Presentation Tier (Batched PBR)** are approved for production use on the directly qualified desktop configuration.

### 2.2 Restriction 2: Low-Power Wall-Mounted Tablets (ARM Architecture)
- **Status:** **`CONDITIONALLY RESTRICTED — PERFORMANCE TIER ONLY`**.
- **Policy:** For all wall-mounted touch panels (e.g., Raspberry Pi displays, low-power Amazon Fire tablets, budget Android wall panels with $\le 3\text{ GB RAM}$):
  - **Mandatory Default:** The system must default strictly to **Performance Tier** (`quality: "performance"` or `lowQuality: true`).
  - **Rationale:** Performance Tier utilizes batched basic shading without real-time PBR normal/roughness map evaluation, reducing GPU fill-rate demands and mitigating thermal accumulation in unventilated wall cavities.
  - **Presentation Tier Prohibition:** Presentation Tier must **NOT** be advertised, marketed, or configured as certified on low-power wall tablets.

### 2.3 Restriction 3: High-End Tablets (iPad Pro / Samsung Galaxy Tab S Series)
- **Status:** **`PROVISIONAL / UNVERIFIED IN THE FIELD`**.
- **Policy:** While Apple Silicon (M-series / A-series) and Qualcomm Snapdragon 8-series possess raw GPU capability exceeding Intel HD 520, physical touch responsiveness, thermal throttling inside commercial enclosures, and Safari/WebKit WebGL memory limits remain unverified in this harness. Installations on these devices must be designated as *Provisional Customer Previews* until field telemetry is gathered.

---

## 3. Field Hardware Qualification Protocol

To formally close gate `HW-01` for specific tablet models in future customer deployments:
1. Attach the target physical tablet via USB debugging (`adb devices`).
2. Execute the automated test suite and capture 15-minute thermal and touch-latency telemetry using `tools/qualify_phase_2_3_4_long_run.mjs`.
3. Verify that maximum frame time remains $\le 100.0\text{ ms}$ and touch responsiveness remains under $50\text{ ms}$.

**Conclusion:** This restriction isolates device-specific deployment risks without blocking desktop release authorization.
