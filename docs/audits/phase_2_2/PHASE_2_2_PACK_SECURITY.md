# DOMOLUX PHASE 2.2 — PACKAGE INTEGRITY & SECURITY AUDIT
## Cryptographic Authentication, Ed25519 Publisher Signatures, Key Management & Path Traversal Immunity

**Project:** DOMOLUX — NeonPlan 3D  
**Phase:** 2.2 — Pack-Aware Architectural Openings System  
**Document ID:** `PHASE_2_2_PACK_SECURITY`  
**Classification:** Information Security & Cryptographic Audit  
**Date:** 2026-11-27  

---

## 1. Package Identity & Cryptographic Audit

The Phase 2.2 architectural openings package has been generated and signed strictly conforming to NeonPlan 3D's package security architecture (`custom_components/neonplan3d/packs.py`).

### 1.1 Master Package Ledger

| Property | Value | Verification |
| :--- | :--- | :--- |
| **Package File** | `domolux/dist/domolux_architectural_doors_2_2.fp3dpack` | Local filesystem |
| **File Size** | **30,134 bytes** (30.13 KB, 3.01% of 1MB limit) | Exact bytestream check |
| **SHA-256 Checksum** | `3c66fa273130de075b79c1e5704efa65ac4deaf8fd9841077d423926fc19aa51` | Direct sha256sum |
| **Format & Version** | `fp3dpack` / Version 1 | Conforming |
| **Package ID** | `domolux.architectural_doors` | Validated namespace |
| **Publisher** | `Domolux Studio` | Registered publisher |
| **Signing Key ID** | `d08c59237e4f` | Matches `PACK_PUBLIC_KEYS` |
| **Signature Algorithm** | `Ed25519` (RFC 8032) | Cryptographically verified |
| **Signature Status** | **`VALID`** | Verified via Node.js crypto & Home Assistant |

---

## 2. Key Security & Secret Leakage Prevention

- **Private Key Hygiene:**
  The private signing key is stored strictly at `~/.neonplan3d/keys/domolux-signing-key.pem` with mode `0600`. It is located entirely outside of the git repository.
- **Automated Guardrail Scan:**
  `python3 tools/domolux_guard.py` ran against the entire workspace and confirmed:
  - 0 private keys or secret materials present in repository.
  - 4 official public keys verified in `custom_components/neonplan3d/packs.py`.
  - Domolux Studio key `d08c59237e4f` (`DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`) verified intact.

---

## 3. Package Structure & Defenses

1. **Path Traversal Resistance:**
   Pack references follow strictly `pack:<pack_id>:<item_id>`. File system path segments (`../`, `\`, `/`) are rejected by schema validators.
2. **Tamper Resistance:**
   Any mutation to the canonical JSON payload invalidates the Ed25519 signature. The signature covers the canonical byte serialization of the payload.
3. **Finish Contract Parity:**
   Zero `"finish": "metal"` tags are present in the package payload. All 17 parts of the concealed door and 29 parts of the pivot door conform to `["wood", "fabric", "front", "body"]` or omit `finish` and use authentic hex color strings.
