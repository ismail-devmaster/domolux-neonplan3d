# DOMOLUX — PHASE 2.1.1
## PACKAGE PORTABILITY, CRYPTOGRAPHIC AUTHENTICITY & SECURITY AUDIT

**Package Artifact:** `domolux/dist/domolux_foundation_pilot.fp3dpack`  
**File Size:** 19,423 bytes (Budget: < 1,000,000 bytes — 1.94% utilized)  
**Package SHA-256:** `310be68075d76734aa8c06098d68a008d972b407750e0201cfb40ddd616cc3e2`  
**Signing Standard:** Ed25519 (RFC 8032) / RFC 8785 Canonical JCS  
**Publisher:** DOMOLUX Studio (`domolux`)  
**Key ID:** `d08c59237e4f`

---

## 1. Package Structure & Manifest Inspection

The pilot package is formatted as a single, canonical JSON document following NeonPlan 3D's official `.fp3dpack` standard:
```json
{
  "payload": {
    "format": "fp3dpack",
    "version": 1,
    "id": "domolux.foundation_pilot",
    "name": "DOMOLUX Foundation Pilot Pack",
    "publisher": "Domolux Studio",
    "description": "Premium pilot collection featuring the Executive Partner Desk, Grand Monumental Pivot Door, and Flush Concealed Interior Door.",
    "release": 1,
    "licensee": null,
    "instance": null,
    "items": [
      { "id": "fur_exec_partner_desk", "size": [2.0, 0.9, 0.76], "parts": [...] },
      { "id": "door_grand_pivot", "size": [1.4, 0.25, 2.8], "parts": [...] },
      { "id": "door_flush_concealed", "size": [1.0, 0.15, 2.4], "parts": [...] }
    ]
  },
  "signature": {
    "key": "d08c59237e4f",
    "sig": "XaCTsvYRrylQruA2U0zQOKrxwIaj/5EFP//3pcNnpLc2DudDBBEg03O1SwQVk8gn3MKgR+0cyLkSBMPEVGdjAA=="
  }
}
```

### 1.1 Source-to-Package Consistency
Byte-by-byte comparison between `domolux/dist/domolux_foundation_pilot.fp3dpack` and the source files in `domolux/source/pilot/` confirms complete data parity. All 3 assets, their 74 combined parts, dimensions, and metadata are intact.

---

## 2. Cryptographic Signature Verification

### 2.1 Public Key Provenance
- In `custom_components/neonplan3d/packs.py` (line 36):
  ```python
  PACK_PUBLIC_KEYS: dict[str, str] = {
      ...
      # Domolux Studio (luxury furniture collection publisher)
      "d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=",
  }
  ```
- Public key ID `d08c59237e4f` is officially registered in the production trusted key dictionary.
- Key ID derivation: `hashlib.sha256(base64.b64decode("DotaQnEA...=")).hexdigest()[:12] == "d08c59237e4f"` (Verified).

### 2.2 Signature Authenticity & Canonicalization
- Canonicalization algorithm: RFC 8785 JCS (keys sorted lexicographically at every recursive depth, formatting whitespace removed, UTF-8 encoded).
- Independent verification: Executed via `node --test tests/pilot_pack_integrity.test.ts`.
- **Result:** Cryptographic signature mathematically **VALID**.

### 2.3 Tamper-Resistance Testing
Automated adversarial tests in `tests/pilot_pack_integrity.test.ts` confirmed:
1. Mutating 1 character in the description string invalidates the signature (`crypto.verify() === false`).
2. Mutating geometry dimensions (`width: 2.0` to `2.1`) invalidates the signature.
3. Substituting a rogue Ed25519 public key results in immediate rejection.

### 2.4 Private Key Security Boundary
The private signing key was verified to reside exclusively at `/home/ismabeast/.neonplan3d/keys/domolux-signing-key.pem` with Unix permissions `0600`. Execution of `tools/domolux_guard.py` confirmed 0 private key occurrences within git tracking.

---

## 3. Package Portability & Dependency Audit

### 3.1 Dependency Manifest
An independent examination of dependencies revealed:

| Asset / Resource | Package Location | Runtime Dependency | Portability Status |
| :--- | :--- | :--- | :--- |
| **Desk Geometry** | Embedded in `.fp3dpack` | Native CSG engine (`furniture.ts`) | Fully Portable |
| **Pivot Door Geometry**| Embedded in `.fp3dpack` | Native CSG engine (`furniture.ts`) | Fully Portable |
| **Flush Door Geometry**| Embedded in `.fp3dpack` | Native CSG engine (`furniture.ts`) | Fully Portable |
| **PBR Textures (6 maps)**| **NOT EMBEDDED** | Host `/textures/` directory | Host Dependent |
| **PBR Shader Registration**| **NOT EMBEDDED** | Host `presentation-materials.ts` | Host Dependent |

### 3.2 Portability Classification: `APPLICATION_DEPENDENT`
The package cannot be classified as `SELF_CONTAINED`:
1. `.fp3dpack` format has no binary attachment capability; textures must be pre-installed on the host.
2. In vanilla NeonPlan 3D, the package imports and renders procedural geometry using static fallback colors (`#28201a`, `#c8a038`), but the PBR materials are absent without host code.
3. **Backend Schema Blocker:** The presence of `"finish": "metal"` causes vanilla `verify_pack()` in `packs.py` to raise `PackError("needs_update")`.
