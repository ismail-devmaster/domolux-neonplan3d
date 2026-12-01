# DOMOLUX PHASE 2.4.2 — PACKAGE FREEZE MANIFEST
## Immutable Archive Record, Canonical Payload Digests & Security State

- **Authority:** Independent Principal Graphics & Release Integrity Auditor
- **Program:** DOMOLUX Architectural Asset Ecosystem (NeonPlan 3D)
- **Freeze Date:** November 28, 2026
- **Branch:** `feature/domolux-phase-2-4-2-contract-evidence-closure`
- **Source Baseline Commit:** `fb099c26c7b0fdf64b5fff2134595d2a0406c191`

---

## 1. ARCHIVE IMMUTABILITY & CHECKSUMS

The DOMOLUX Signature Architectural Asset Ecosystem package has been frozen without modification. Its binary contents are preserved byte-for-byte from the Phase 2.4.1 qualification baseline:

- **Package Filename:** `domolux_signature_assets_phase_2_4.fp3dpack`
- **Relative Path:** `domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack`
- **Absolute Path:** `/home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack`
- **Archive File Size:** **228,192 bytes**
- **Archive SHA-256 Checksum:**
  `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7`
- **Archive Format:** UTF-8 JSON Envelope (DOMOLUX Portable Package v1)

---

## 2. CANONICAL PAYLOAD DIGEST (SIGNING TARGET)

In accordance with `custom_components/neonplan3d/packs.py` (line 256), the cryptographic Ed25519 signature covers the canonical JSON serialization of `data["payload"]`:
$$\text{canonical\_bytes} = \text{json.dumps}(payload, \text{sort\_keys}=\text{True}, \text{separators}=(",", ":"), \text{ensure\_ascii}=\text{False}).\text{encode}("utf-8")$$

- **Canonical Payload Size:** **51,525 bytes**
- **Canonical Payload SHA-256 Digest:**
  `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`

---

## 3. ASSET INVENTORY INCLUSION

The package contains exactly **20 architectural assets** (zero additions, zero deletions, zero modifications):

1. `arch_column_cladding`
2. `arch_cove_ceiling`
3. `arch_fluted_wall_panel`
4. `arch_glass_balustrade`
5. `arch_slatted_divider`
6. `arch_wall_niche`
7. `bio_architectural_partition`
8. `bio_indoor_tree_planter`
9. `bio_moss_acoustic_hex`
10. `bio_planter_bench`
11. `builtin_double_vanity`
12. `builtin_entry_console`
13. `builtin_media_wall`
14. `builtin_pantry_cabinet`
15. `builtin_wardrobe_bay`
16. `builtin_waterfall_island`
17. `light_linear_channel`
18. `light_magnetic_track`
19. `light_pendant_cluster`
20. `light_wall_washer_sconce`

- **Total Procedural Parts:** 358 parts
- **Total Unclipped Base Triangles:** 8,960 triangles

---

## 4. CURRENT SECURITY & DISTRIBUTION STANDING

```json
"signature": {
  "key": "d08c59237e4f",
  "sig": "UNSIGNED_LOCAL_DEVELOPMENT_BUILD",
  "status": "BLOCKED_PENDING_EXTERNAL_AUTHORITY",
  "note": "Offline private key protection enforced; zero keys stored in repo."
}
```

- **Registered Public Key:** `DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=` (`custom_components/neonplan3d/packs.py:36`)
- **Key Identifier:** `d08c59237e4f` (Verified SHA-256 prefix of raw public key)
- **Local Preview Status:** **ACCEPTED** (for staging, testing, and UI authoring)
- **Production Hub Status:** **BLOCKED_PENDING_EXTERNAL_AUTHORITY** (Strictly rejected with `bad_signature` by production backend)
