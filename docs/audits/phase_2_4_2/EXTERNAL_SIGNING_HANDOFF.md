# DOMOLUX PHASE 2.4.2 — EXTERNAL ED25519 SIGNING HANDOFF
## Security Procedure & Cryptographic Protocol for Authorized Private-Key Custodian

- **Target Audience:** Authorized Private-Key Custodian for Domolux Studio (`d08c59237e4f`)
- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Handoff Date:** November 28, 2026
- **Current Status:** `BLOCKED_PENDING_EXTERNAL_AUTHORITY`

---

## 1. RECIPIENT & PUBLIC KEY IDENTITY

The signed package will be authenticated against the public key permanently registered in the production Home Assistant integration backend:

- **Verifier Code Location:** `custom_components/neonplan3d/packs.py` (lines 35–37 and 349–351)
- **Key Identifier:** `d08c59237e4f`
- **Registered Public Key (Base64):**
  `DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`
- **Algorithm:** Pure Ed25519 (RFC 8032 / Edwards-curve Digital Signature Algorithm)
- **Key Type:** Asymmetric 256-bit Ed25519 keypair

---

## 2. ARTIFACT TO BE SIGNED

The external custodian must sign the exact canonical payload of the frozen Phase 2.4.2 package:

- **Package File:** `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack`
- **Package Archive SHA-256:**
  `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7`
- **Archive Size:** 228,192 bytes
- **Canonical Payload Definition:**
  ```python
  canonical_bytes = json.dumps(pack["payload"], sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
  ```
- **Canonical Payload Size:** Exactly **51,525 bytes**
- **Canonical Payload SHA-256 Digest:**
  `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`

---

## 3. SIGNING INSTRUCTIONS FOR CUSTODIAN

The custodian should execute the following offline signing routine using their secure cold-storage environment:

```python
import base64
import hashlib
import json
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

# 1. Load the frozen package
with open("domolux_signature_assets_phase_2_4.fp3dpack", "r", encoding="utf-8") as f:
    pack = json.load(f)

# 2. Extract and canonicalize payload
payload = pack["payload"]
canonical_bytes = json.dumps(
    payload,
    sort_keys=True,
    separators=(",", ":"),
    ensure_ascii=False
).encode("utf-8")

# 3. Verify SHA-256 digest before signing
digest = hashlib.sha256(canonical_bytes).hexdigest()
assert digest == "23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2", "Payload mismatch!"

# 4. Sign using the private key for d08c59237e4f
# (private_key must correspond to public key DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=)
signature_bytes = private_key.sign(canonical_bytes)
signature_base64 = base64.b64encode(signature_bytes).decode("ascii")

print("Generated Signature Token:")
print(signature_base64)
```

---

## 4. WHAT MUST BE RETURNED

The custodian must return the **base64-encoded 64-byte Ed25519 signature string**:
`signature_base64` (88 characters ending in `=`).

Upon receiving this token, the package signature block in `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack` will be updated from:
```json
"signature": {
  "key": "d08c59237e4f",
  "sig": "UNSIGNED_LOCAL_DEVELOPMENT_BUILD",
  "status": "BLOCKED_PENDING_EXTERNAL_AUTHORITY"
}
```
to:
```json
"signature": {
  "key": "d08c59237e4f",
  "sig": "<RETURNED_BASE64_SIGNATURE_STRING>",
  "status": "SIGNED_BY_AUTHORITY"
}
```

---

## 5. POST-SIGNING VERIFICATION PROCEDURE

Before the signed package is promoted to production release:
1. Verify that the canonical payload digest remains `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`.
2. Run `verify_pack(text)` in Python using the production verifier in `custom_components/neonplan3d/packs.py`.
3. Confirm that `verify_pack()` returns the clean payload with zero exceptions.
4. Confirm that altering any byte in `payload` immediately raises `PackError("bad_signature")`.
5. Only upon successful cryptographic verification will the distribution gate be transitioned from `BLOCKED_PENDING_EXTERNAL_AUTHORITY` to `PRODUCTION_AUTHORIZED`.
