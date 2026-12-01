# DOMOLUX Phase 3.0 — Complete Evidence Index

## 1. Executable Automation Scripts (`tools/`)

- [domolux_hq_blueprint.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/domolux_hq_blueprint.mjs) — Master 5-level procedural architectural generator (`15.64 m × 55.82 m`, `37` rooms, `66` openings, `260` furniture items, `11` outdoor structures, `20/20` signature assets)
- [validate_phase_3_0_assets.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/validate_phase_3_0_assets.mjs) — Live NeonPlan Viewer validation suite for all `20` signature assets
- [deploy_and_persist_hq_staging.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/deploy_and_persist_hq_staging.mjs) — Staging Home Assistant WS plan creation, `BUILDING_SCHEMA` persistence, backup export, container restart check, and HA UI reopening verification
- [render_and_inspect_hq_phase_3_0.mjs](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/tools/render_and_inspect_hq_phase_3_0.mjs) — Headed Chrome WebGL rendering capture suite across all `15` building, floor, and interior perspectives + telemetry export

---

## 2. Persisted Staging Exports & Telemetry (`artifacts/domolux_headquarters/`)

- [domolux_hq_master_building.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_building.json) — Authoritative exported building JSON (`padd70d65e8`, Revision `5`)
- [domolux_hq_master_backup.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/domolux_hq_master_backup.json) — Full Home Assistant `neonplan3d/backup/export` v2 bundle
- [ha_staging_deployment_result.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/ha_staging_deployment_result.json) — Pre/post-restart parity report from `domolux-ha-test`
- [ha_staging_project_reopened.png](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/ha_staging_project_reopened.png) — Live Home Assistant `http://127.0.0.1:8125/neonplan3d` UI screenshot with `padd70d65e8` active
- [asset_validation_results.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/asset_validation/asset_validation_results.json) — Individual 20-asset WebGL telemetry + `12/12` PBR texture checks
- [viewer_validation_telemetry.json](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/artifacts/domolux_headquarters/viewer_captures/viewer_validation_telemetry.json) — Per-view draw call, triangle, and texture telemetry across all `15` HQ captures

---

## 3. Visual Evidence Galleries (`artifacts/domolux_headquarters/`)

- **Individual & Catalog 20-Asset Captures (`asset_validation/`):** `asset_01_*.png` .. `asset_20_*.png`, `catalog_all_20_overview_unclipped.png`, `catalog_all_20_cut140.png`, `pbr_materials_and_lighting_closeup.png` (`23` PNGs total)
- **Full Headquarters Viewer Captures (`viewer_captures/`):** `01_exterior_3_4_perspective.png` .. `15_l3_zone_f_tech_lab_tasting_bar.png` (`15` PNGs total)

---

## 4. Phase 3.0 Documentation Deliverables (`docs/domolux_headquarters/`)

1. [STAGING_ENVIRONMENT_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/STAGING_ENVIRONMENT_REPORT.md)
2. [SIGNATURE_ASSET_TRANSFER_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/SIGNATURE_ASSET_TRANSFER_REPORT.md)
3. [HEADQUARTERS_ARCHITECTURAL_MASTERPLAN.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/HEADQUARTERS_ARCHITECTURAL_MASTERPLAN.md)
4. [FLOOR_BY_FLOOR_IMPLEMENTATION_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/FLOOR_BY_FLOOR_IMPLEMENTATION_REPORT.md)
5. [ASSET_PLACEMENT_INVENTORY.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/ASSET_PLACEMENT_INVENTORY.md)
6. [NEONPLAN_VIEWER_VALIDATION.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/NEONPLAN_VIEWER_VALIDATION.md)
7. [FINAL_BUILD_ACCEPTANCE_REPORT.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/FINAL_BUILD_ACCEPTANCE_REPORT.md)
8. [EVIDENCE_INDEX.md](file:///home/ismabeast/Desktop/ponglearn/neonplan3d/docs/domolux_headquarters/EVIDENCE_INDEX.md)
