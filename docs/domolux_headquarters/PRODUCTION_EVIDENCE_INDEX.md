# DOMOLUX — PRODUCTION EVIDENCE INDEX

## 1. Signed Asset Pack & Promotion Artifacts (`Stage 5`)

- **Signed Production Pack (`20` Signature Assets):** [domolux_signature_assets_phase_2_4.signed.fp3dpack](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.signed.fp3dpack) (`SHA-256`: `f6f50d9ae3b3c5711b40c74d446a47a59be5edba42d4a2b240d9b35f78f82b45`, Ed25519 key `d08c59237e4f`)
- **Live Production Promotion Result:** [production_promotion_result.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_promotion_result.json) (`backup_id: "aaee7690"`, `imported_pack: "domolux.signature_assets_phase_2_4"`, `created_plan.plan_id: "pb644b45f7d"`, protected baselines verified unchanged)
- **Live Production Viewer Telemetry & Captures:**
  - [production_viewer_validation.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/production_viewer_validation.json)
  - [01_prod_whole_building.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/01_prod_whole_building.png)
  - [02_prod_level1_clinic.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/02_prod_level1_clinic.png)
  - [03_prod_level2_startup.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/03_prod_level2_startup.png)
  - [04_prod_level3_domolux_hq.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/04_prod_level3_domolux_hq.png)
  - [05_prod_level4_law_firm.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/05_prod_level4_law_firm.png)
  - [06_prod_roof_pavilion.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/production_captures/06_prod_roof_pavilion.png)

## 2. Release Engineering & Compatibility Artifacts (`4.0.3`)

- **Clean Production Release Archive:** [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`96` files, `9,680,228` bytes, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`)
- **Per-File Release Manifest:** [release_manifest_4.0.3.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/release_manifest_4.0.3.json)
- **Compatibility Regression Tests:**
  - [test_domolux_release_compat.py](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/test_domolux_release_compat.py)
  - [phase_3_1_release_compatibility.test.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_3_1_release_compatibility.test.ts)
  - [verify_production_promotion_package.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/verify_production_promotion_package.mjs)

## 3. Isolated Staging `4.0.3` Qualification Evidence (`domolux-ha-test`)

- **Qualification Script:** [qualify_release_4_0_3_staging.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/qualify_release_4_0_3_staging.mjs)
- **Machine-Readable Telemetry:** [staging_4_0_3_qualification.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/staging_4_0_3_qualification.json)
- **Live Staging Chromium Reopen Capture:** [staging_4_0_3_reopened.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/staging_4_0_3_reopened.png)

## 4. Migration Package & Canonical Source Baseline

- **Migration Manifest:** [migration_manifest.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/migration_manifest.json)
- **Canonical Signing Payload (`51,525` bytes):** [domolux_signature_assets_phase_2_4.canonical.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json) (`SHA-256`: `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`)
- **Authoritative Building & Backup Sources:**
  - [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json) (`SHA-256`: `982d3e3aaf3593f30a065b833c470ec5f9d9dbb17e38bbfd64c9e554369550a6`)
  - [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json) (`SHA-256`: `3e663099e4f24d981dbf701cc373ec1f02b13c1d175b9f545c692880fa344159`)

## 5. Documentation Deliverables (`docs/domolux_headquarters/`)

- [PRODUCTION_PROMOTION_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_PROMOTION_REPORT.md)
- [FINAL_RELEASE_ENGINEERING_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/FINAL_RELEASE_ENGINEERING_REPORT.md)
- [PRODUCTION_SOURCE_TO_TARGET_MANIFEST.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_SOURCE_TO_TARGET_MANIFEST.md)
- [PRODUCTION_BACKUP_AND_ROLLBACK_PLAN.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_BACKUP_AND_ROLLBACK_PLAN.md)
- [PRODUCTION_SIGNING_AND_DEPLOYMENT_HANDOFF.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_SIGNING_AND_DEPLOYMENT_HANDOFF.md)
- [PRODUCTION_ACCEPTANCE_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_ACCEPTANCE_REPORT.md)
- [PRODUCTION_EVIDENCE_INDEX.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_EVIDENCE_INDEX.md)
