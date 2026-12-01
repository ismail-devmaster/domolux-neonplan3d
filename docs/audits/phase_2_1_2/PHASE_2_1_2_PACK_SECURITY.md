# DOMOLUX — PHASE 2.1.2
## PACKAGE SECURITY, CRYPTOGRAPHIC AUTHENTICITY & INTEGRITY REPORT

**Candidate Package:** `domolux/dist/domolux_foundation_desk_pilot_2_1_2_rc1.fp3dpack`  
**Package Size:** 7,678 bytes (Budget: < 1,000,000 bytes — 0.77% utilized)  
**Package SHA-256:** `ba56f6be3469793f4e5c5b67793d4db902c7446d66f046ecfc2eb97962898b0b`  
**Security Standard:** Ed25519 Cryptographic Verification (RFC 8032 / RFC 8785)  
**Publisher:** DOMOLUX Studio (`domolux`)  
**Key ID:** `d08c59237e4f`  
**Verification Result:** `PASS` (Fully Authenticated & Tamper-Resistant)

---

## 1. Package Manifest & Content Audit

The release candidate package was assembled and signed using [`tools/assemble_desk_candidate_pack.mjs`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/assemble_desk_candidate_pack.mjs):
```json
{
  "payload": {
    "format": "fp3dpack",
    "version": 1,
    "id": "domolux.foundation_desk_pilot",
    "name": "DOMOLUX Foundation Desk Pilot RC1",
    "publisher": "Domolux Studio",
    "description": "Remediated desk-only foundation pilot release candidate featuring the Executive Partner Desk in smoked oak and brushed brass, fully compliant with Home Assistant backend validation.",
    "release": 1,
    "licensee": null,
    "instance": null,
    "items": [
      {
        "id": "fur_exec_partner_desk",
        "name": {
          "en": "Executive Partner Desk",
          "de": "Partner-Chefbüroschreibtisch",
          "ar": "مكتب شركاء تنفيذي فاخر"
        },
        "size": [2.0, 0.9, 0.76],
        "mount": "floor",
        "surface": true,
        "group": "office",
        "room": ["office", "living"],
        "tags": ["desk", "executive", "partner", "oak", "brass", "leather", "office", "domolux"],
        "parts": [...]
      }
    ]
  },
  "signature": {
    "key": "d08c59237e4f",
    "sig": "..."
  }
}
```

### 1.1 Scope Isolation Verification
- **Included Assets:** Exactly 1 authorized asset (`fur_exec_partner_desk`).
- **Excluded Prototypes:** Neither `door_grand_pivot` nor `door_flush_concealed` is present.
- **Part Count:** Exactly 28 procedural CSG components.
- **Finish Metadata:** Zero invalid `"finish": "metal"` declarations.

---

## 2. Cryptographic Digital Signing

### 2.1 Authorized Publisher Key Provenance
- Private key securely loaded from `/home/ismabeast/.neonplan3d/keys/domolux-signing-key.pem` (mode `0600`).
- Public key verified: `DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=`.
- Key ID verified: `d08c59237e4f` (registered in `custom_components/neonplan3d/packs.py`).

### 2.2 Canonicalization (RFC 8785 JCS)
To ensure that key ordering, whitespace, and Unicode formatting do not introduce signature mismatches:
- The `payload` dictionary was canonically serialized with recursive lexicographical key sorting.
- Formatting whitespace was completely eliminated.
- The UTF-8 canonical byte stream was signed using Node.js `node:crypto.sign(null, canonBytes, privKey)`.

### 2.3 Independent Signature Verification
Independent verification was executed in [`tests/phase_2_1_2_backend_acceptance.test.ts`](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_2_1_2_backend_acceptance.test.ts):
```typescript
const isValid = crypto.verify(null, canonBytes, pubKey, sigBytes);
assert.equal(isValid, true);
```
**Result: PASSED.**

---

## 3. Adversarial Tamper-Resistance Testing

Automated tests confirmed that the signature strictly protects the package against unauthorized alterations:
1. Mutating desk width (`2.0` to `2.5`) causes `crypto.verify()` to return `false`.
2. Mutating a description string causes immediate signature rejection.
3. Substituting the publisher key with an unknown Ed25519 key causes immediate rejection.

---

## 4. Key Security & Secret Protection

- **Private Key Confidentiality:** The private key remains outside the git repository on the host filesystem.
- **CI Guardrail Audit:** Execution of `python3 tools/domolux_guard.py` confirmed clean secret scanning with zero private key leaks across all repository files.
- **Distinction:** Digital signatures guarantee authenticity and tamper-detection; they do not encrypt the package payload.
