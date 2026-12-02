# DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
## Source-to-Target Migration & Asset Contract Manifest

---

## 1. Source & Target Identity

| Field | Authoritative Source (Staging / Master) | Deployed Destination (Live Production) |
|---|---|---|
| Environment | `domolux-ha-test` (`http://127.0.0.1:8125`) | `Domolux` (`http://192.168.100.92:8123`) |
| Project Name | `DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS` | `DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS` |
| Plan ID | `padd70d65e8` (Staging) | **`pb644b45f7d`** (`revision: 1`, canonical SHA-256 `0d669b17d7c6bcbdc9c4be75958fb216f66d0079fa99ce25dd3cc48fdc544e27`) |
| Active Plans in Prod | N/A | `23` (`22 -> 23`) out of `MAX_PLANS = 50` |
| Protected Plans Preserved | N/A | `main` (`rev 2647`), `p26e3877b1c` (`DOMOLUX — SIGNATURE COMMERCIAL HEADQUARTERS`, `rev 41`), `locate_plan: "p26e3877b1c"` |
| Branch / Release | `feature/domolux-phase-3-0-headquarters-construction` (`82d3fd3a`) | `feature/domolux-phase-3-1-production-release` (`neonplan3d` `v4.0.3` live on `01M86J0QAPN9D1BVJ9N16EF1XV`) |

---

## 2. Cryptographic Checksums of Authoritative Artifacts

| Artifact | Size (bytes) | SHA-256 |
|---|---:|---|
| [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json) | `535,150` | `982d3e3aaf3593f30a065b833c470ec5f9d9dbb17e38bbfd64c9e554369550a6` |
| [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json) | `656,728` | `3e663099e4f24d981dbf701cc373ec1f02b13c1d175b9f545c692880fa344159` |
| [domolux_signature_assets_phase_2_4.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/domolux/dist/domolux_signature_assets_phase_2_4.fp3dpack) (frozen source) | `228,192` | `bef07c1694025bb054773c1613183021847f449d28e3e07ed3a7145d1dbd47c7` |
| [domolux_signature_assets_phase_2_4.canonical.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json) | `51,525` | `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2` |
| [domolux_signature_assets_phase_2_4.signed.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack) (key `d08c59237e4f`) | — | `f6f50d9ae3b3c5711b40c74d446a47a59be5edba42d4a2b240d9b35f78f82b45` |
| Deployed `pb644b45f7d` building on Prod (canonical JSON) | — | `0d669b17d7c6bcbdc9c4be75958fb216f66d0079fa99ce25dd3cc48fdc544e27` |
| Protected `main` building on Prod (`4.0.3`, rev `2647`) | — | `92f7887e111f7f650afb9400461c05a042331390dea3249921240549a48a319a` |
| Protected `p26e3877b1c` building on Prod (`4.0.3`, rev `41`) | — | `4613847e721ce7f506fb50c919da2a951cfd096dac547ae21b73f34fa896d5fd` |

---

## 3. Level-by-Level Architectural Mapping (`pb644b45f7d` Readback Verified)

Verified building footprint: `X = [-15.03, +0.61]` (`15.64 m`), `Z = [-26.38, +29.44]` (`55.82 m`).

| Level | Floor ID | Name | Elev (m) | Rooms | Openings | Furniture (`+` Placements in Viewer) | Outdoor |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | `floor_level_01_clinic` | Level 01 — Premium Medical Clinic | `0.0` | `9` | `16` | `48` (`53` in UI) | `0` |
| 2 | `floor_level_02_design` | Level 02 — Contemporary Design Startup | `4.0` | `9` | `16` | `52` (`58` in UI) | `0` |
| 3 | `floor_level_03_domolux` | Level 03 — DOMOLUX Headquarters | `7.6` | `8` | `15` | `80` (`86` in UI) | `0` |
| 4 | `floor_level_04_law` | Level 04 — Premium Law Firm | `11.2` | `9` | `15` | `50` (`56` in UI) | `0` |
| 5 | `floor_level_05_rooftop` | Roof — Landscaped Terrace & Sky Pavilion | `14.8` | `2` | `4` | `30` (`33` in UI) | `11` |
| **Total** | **5 levels** | — | — | **`37`** | **`66`** | **`260` (`286` in UI)** | **`11`** |

---

## 4. Reconciled Canonical 20-Asset Signature Catalog & 117 Placements

All **20 unique assets** (`358` procedural parts) in signed pack `domolux.signature_assets_phase_2_4` are imported on production (`105` total installed packs) and all **117** placements resolve in `pb644b45f7d` (`unresolvedSigAssets: []`):

| # | Asset ID (`pack:domolux.signature_assets_phase_2_4:<id>`) | HQ Placements |
|---:|---|---:|
| 1 | `arch_column_cladding` | `5` |
| 2 | `arch_cove_ceiling` | `4` |
| 3 | `arch_fluted_wall_panel` | `6` |
| 4 | `arch_glass_balustrade` | `8` |
| 5 | `arch_slatted_divider` | `6` |
| 6 | `arch_wall_niche` | `5` |
| 7 | `bio_architectural_partition` | `4` |
| 8 | `bio_indoor_tree_planter` | `10` |
| 9 | `bio_moss_acoustic_hex` | `6` |
| 10 | `bio_planter_bench` | `6` |
| 11 | `builtin_double_vanity` | `5` |
| 12 | `builtin_entry_console` | `4` |
| 13 | `builtin_media_wall` | `3` |
| 14 | `builtin_pantry_cabinet` | `6` |
| 15 | `builtin_wardrobe_bay` | `4` |
| 16 | `builtin_waterfall_island` | `3` |
| 17 | `light_linear_channel` | `8` |
| 18 | `light_magnetic_track` | `6` |
| 19 | `light_pendant_cluster` | `9` |
| 20 | `light_wall_washer_sconce` | `9` |
| **Total** | **20 unique assets** | **`117`** |

---

## 5. Semantic Finish Roles, PBR Materials & 12 Texture Dependencies

- **Semantic Finish Roles:** Strictly `wood`, `fabric`, `front`, `body` (`0` unsupported roles).
- **Physical PBR Materials:** `marble_calacatta`, `walnut_american`, `oak_smoked`, `brass_brushed` (`12/12` PNGs served HTTP `200` on `http://192.168.100.92:8123/neonplan3d_static/textures/*.png`).
