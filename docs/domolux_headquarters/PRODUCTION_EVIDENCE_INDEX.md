# DOMOLUX — PRODUCTION EVIDENCE INDEX

## 1. Release Engineering & Compatibility Artifacts (`4.0.3`)

- **Clean Production Release Archive:** [neonplan3d-4.0.3.zip](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/neonplan3d-4.0.3.zip) (`96` files, `9,680,228` bytes, SHA-256 `2a8013382bfeac51d42f6989ffcdd3284ff95dd97fa9ce47156b46c3ca969370`)
- **Per-File Release Manifest:** [release_manifest_4.0.3.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/release_manifest_4.0.3.json)
- **Compatibility Regression Tests:**
  - [test_domolux_release_compat.py](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/test_domolux_release_compat.py)
  - [phase_3_1_release_compatibility.test.ts](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tests/phase_3_1_release_compatibility.test.ts)
  - [verify_production_promotion_package.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/verify_production_promotion_package.mjs)

## 2. Isolated Staging `4.0.3` Qualification Evidence (`domolux-ha-test`)

- **Qualification Script:** [qualify_release_4_0_3_staging.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/qualify_release_4_0_3_staging.mjs)
- **Machine-Readable Telemetry:** [staging_4_0_3_qualification.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/staging_4_0_3_qualification.json) (`backend_version: "4.0.3"`, `frontendVersion: "4.0.3"`, `versionGap: null`, `textures_http_200: 12`, `0` console/page/HA errors)
- **Live Staging Chromium Reopen Capture:** [staging_4_0_3_reopened.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/release/staging_4_0_3_reopened.png)

## 3. Migration Package & External Signing Handoff

- **Migration Manifest:** [migration_manifest.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/migration_manifest.json)
- **Canonical Signing Payload (`51,525` bytes):** [domolux_signature_assets_phase_2_4.canonical.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/promotion_package/domolux_signature_assets_phase_2_4.canonical.json) (`SHA-256`: `23efd3d7cac5be42b6cf5e9bf70ce91fcd80321e480ba1fb444518ba5bd6bfc2`)
- **Authoritative Building & Backup Sources:**
  - [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json) (`SHA-256`: `982d3e3aaf3593f30a065b833c470ec5f9d9dbb17e38bbfd64c9e554369550a6`)
  - [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json) (`SHA-256`: `3e663099e4f24d981dbf701cc373ec1f02b13c1d175b9f545c692880fa344159`)

## 4. Documentation Deliverables (`docs/domolux_headquarters/`)

- [PRODUCTION_PROMOTION_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_PROMOTION_REPORT.md)
- [FINAL_RELEASE_ENGINEERING_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/FINAL_RELEASE_ENGINEERING_REPORT.md)
- [PRODUCTION_SOURCE_TO_TARGET_MANIFEST.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_SOURCE_TO_TARGET_MANIFEST.md)
- [PRODUCTION_BACKUP_AND_ROLLBACK_PLAN.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_BACKUP_AND_ROLLBACK_PLAN.md)
- [PRODUCTION_SIGNING_AND_DEPLOYMENT_HANDOFF.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_SIGNING_AND_DEPLOYMENT_HANDOFF.md)
- [PRODUCTION_ACCEPTANCE_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_ACCEPTANCE_REPORT.md)
- [PRODUCTION_EVIDENCE_INDEX.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/PRODUCTION_EVIDENCE_INDEX.md)
