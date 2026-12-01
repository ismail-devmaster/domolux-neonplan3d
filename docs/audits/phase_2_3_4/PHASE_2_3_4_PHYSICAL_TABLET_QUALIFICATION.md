# DOMOLUX PHASE 2.3.4 — PHYSICAL TABLET QUALIFICATION AUDIT

## Wall-Mounted Touch Panel Verification Gate, Hardware Enumeration & Simulation Analysis

**Project:** DOMOLUX Smart Home & NeonPlan 3D  
**Phase:** 2.3.4 — Final Field Hardware & Long-Run Qualification  
**Physical Verification Gate Status:** **`NOT_VERIFIABLE`**  
**Host Environment:** Linux 6.19.14+kali-amd64 (x86_64)  
**ADB Toolchain:** Android Debug Bridge version 1.0.41 (Version 34.0.5-debian)  

---

## 1. Forensic Physical Device Enumeration

In strict compliance with Phase 2.3.4 engineering mandates and integrity guidelines:
- The command `HOME=/tmp adb devices -l` was executed on the host system to enumerate all physically attached Android or touch panel target devices.
- **Output:**
  ```text
  * daemon not running; starting now at tcp:5037
  * daemon started successfully
  List of devices attached
  
  ```
- **Attached Physical Devices Count:** **0 Devices Detected**.
- **Qualification Verdict:** Formally classified as **`NOT_VERIFIABLE`**.

### Strict Compliance Disclosure:
Under Phase 2.3.4 absolute safety and evidence rules:
1. No simulated benchmark is permitted to masquerade as a physical tablet qualification.
2. No device family (Apple iPad Pro, Samsung Galaxy Tab S8/S9, Amazon Fire HD, Raspberry Pi Touch Panel) may receive an unconditional certification by extrapolation.
3. Desktop Chrome DevTools Protocol (CDP) CPU throttling constitutes diagnostic profiling only and cannot be used to certify real touch latency, thermal throttling, or mobile GPU driver behavior.

---

## 2. Simulated ARM Profile Recalibration & Diagnostic Reality

The previous Phase 2.3.3 audit reported a 4x CPU-throttled desktop simulation:
- Average FPS: 28.86 FPS
- Mean frame time: 34.64 ms
- P50: 33.7 ms
- P95: 43.1 ms

### Technical Analysis of the Bottleneck:
1. **CPU Driver Overhead:** In Three.js, rendering multi-material geometry groups requires iterating over each group in `geometry.groups` and executing a separate draw call (`gl.drawArrays` or `gl.drawElements`). In Tier 5 (320 assets), there are 717 draw calls per frame.
2. **ARM SoC Single-Thread Constraint:** At 60 FPS, 717 draw calls require $717 \times 60 = 43,020$ draw calls per second. While a desktop Intel Core i3 can process 50,000–100,000 draw calls/sec without saturating the main thread, an entry-level quad-core ARM Cortex-A53/A55 processor (1.5–1.8 GHz) typically bottlenecks above 15,000–20,000 draw calls/sec.
3. **Implication:** The drop to ~29 FPS under 4x CPU throttling is primarily caused by main-thread CPU overhead in the graphics driver submission path, rather than raw GPU fragment shader fill rate.

---

## 3. Presentation Tier vs. Performance Tier on Embedded Touch Panels

| Architectural Feature | Performance Tier (Mandatory for Low-Power Tablets) | Presentation Tier (Restricted to High-End Tablets) |
| :--- | :--- | :--- |
| **Material Type** | Unlit `MeshBasicMaterial` / Vertex Colors | Physically Based `MeshStandardMaterial` |
| **Texture Sampling** | 0 PBR Texture Lookups | Up to 3 Samplers per Material (Diffuse, Roughness, Normal) |
| **Normal Mapping** | Disabled (Flat / Gouraud shading) | Enabled (Perturbed tangent-space normals) |
| **Draw Call Impact** | Batched into single material per mesh | Multi-material groups (up to 717 draw calls in Tier 5) |
| **Target Hardware** | Wall panels ($\le 3$ GB RAM, Cortex-A53/A55) | High-end tablets ($\ge 6$ GB RAM, Apple M-series, Snapdragon 8) |
| **Expected FPS** | Rock-solid 55–60 FPS | 25–30 FPS on mid-range ARM; 45–60 FPS on high-end |
| **Asset Limit** | **30–50 asset instances per floor** | Up to 150–200 assets per floor |

---

## 4. Minimum Requirements for Future Physical Tablet Certification

To close the `NOT_VERIFIABLE` gate in a future operational phase, the following physical test must be executed on real hardware:
1. Physical device attached via USB/ADB with verified hardware serial number and `getprop` output.
2. Real NeonPlan 3D Viewer launched inside the target device's native browser or Home Assistant Companion App WebView.
3. A minimum 15-minute continuous interaction session in both Performance Tier and Presentation Tier.
4. Direct recording of touch input latency, frame drops, and battery/thermal temperature curves.
