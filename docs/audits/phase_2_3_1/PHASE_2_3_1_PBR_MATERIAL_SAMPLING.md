# DOMOLUX PHASE 2.3.1 — PBR MATERIAL SAMPLING AUDIT
## Forensic Shader Execution, Texture Loading & Physical Property Verification

**Audit Milestone:** Phase 2.3.1  
**Target:** PBR Material Shading Pipeline in NeonPlan 3D  
**Files Inspected:**
- `frontend/src/viewer/presentation-materials.ts`
- `frontend/src/viewer/texture-loader.ts`
- `custom_components/neonplan3d/frontend/textures/`
- `frontend/src/viewer/viewer3d.ts`

---

### 1. PBR Material Definitions & Three.js Classes

In `frontend/src/viewer/presentation-materials.ts`, `PresentationMaterialRegistry` defines physical materials using standard Three.js PBR classes:

| Material ID | Three.js Class | Base Color | Roughness | Metalness | Normal Scale | Texture Files Referenced |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `oak_smoked` | `MeshStandardMaterial` | `#ffffff` | 0.58 | 0.02 | (0.45, 0.45) | `oak_smoked_diffuse.png`, `oak_smoked_roughness.png`, `oak_smoked_normal.png` |
| `brass_brushed` | `MeshStandardMaterial` | `#ffffff` | 0.32 | 0.92 | (0.35, 0.35) | `brass_brushed_diffuse.png`, `brass_brushed_roughness.png`, `brass_brushed_normal.png` |
| `walnut_american` | `MeshStandardMaterial` | `#ffffff` | 0.52 | 0.02 | (0.50, 0.50) | `walnut_diffuse.png`, `walnut_roughness.png`, `walnut_normal.png` |
| `marble_calacatta` | `MeshPhysicalMaterial` | `#ffffff` | 0.20 | 0.00 | (0.40, 0.40) | `calacatta_diffuse.png`, `calacatta_roughness.png`, `calacatta_normal.png` (Clearcoat: 0.85) |
| `default_slab` | `MeshStandardMaterial` | `#c9c3b9` | 0.85 | 0.00 | - | None (Fallback untextured) |

---

### 2. Forensic Discovery: The Texture Loading Disconnect

#### 2.1 File System Inspection
All 12 texture map files exist on disk in:
- `custom_components/neonplan3d/frontend/textures/`
- `frontend/src/textures/`

All are valid 1024×1024 8-bit PNG images.

#### 2.2 The HTTP Routing Defect
In `texture-loader.ts`:
```typescript
let textureBasePath = "textures/";
export function setTextureBasePath(path: string): void { ... }
```
`setTextureBasePath` is **never called anywhere in the codebase**.
When running under `http://127.0.0.1:<port>/preview/index.html`:
The browser fetches `http://127.0.0.1:<port>/preview/textures/oak_smoked_diffuse.png`.
In `tools/verify_phase_2_3_viewer.mjs`, the static server mapped requests directly to `join(root, pathname)`.
Because `preview/textures/` does not exist in the root directory, the HTTP server returned **404 Not Found**.

#### 2.3 The WebGL Shader Impact in Phase 2.3
When Three.js `TextureLoader` encounters a 404:
1. It logs a warning to the browser console.
2. It leaves `texture.image` undefined.
3. Three.js `WebGLTextures` skips uploading image data to the GPU.
4. `renderer.info.memory.textures` does not increment.
5. In Phase 2.3, `activeTextures` was reported as **11** across all scenes (the baseline texture count).
6. The materials rendered using flat scalar parameters (`color: 0xffffff, roughness: 0.58, metalness: 0.02`), but **without texture maps**.

#### 2.4 Independent Proof of Texture Sampling (Phase 2.3.1)
In Phase 2.3.1, `tools/audit_phase_2_3_1_investigation.mjs` added explicit alias routing:
Any request containing `textures/<name>` was routed to `custom_components/neonplan3d/frontend/textures/<name>`.
**Result:**
- HTTP status 200 OK for all maps.
- `activeTextures` increased from 11 to **20** (+9 active textures).
- Textures were uploaded to GPU memory and sampled by WebGL shaders.

---

### 3. Per-Material Verification Matrix

| Material | Map | Exists on Disk | HTTP Loaded (2.3) | HTTP Loaded (2.3.1) | Shader Sampled | Visual Effect |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `oak_smoked` | Diffuse | YES | NO (404) | YES (200 OK) | YES | Natural wood grain |
| `oak_smoked` | Roughness | YES | NO (404) | YES (200 OK) | YES | Non-uniform specular variation |
| `oak_smoked` | Normal | YES | NO (404) | YES (200 OK) | YES | Tactile wood grain relief |
| `brass_brushed`| Diffuse | YES | NO (404) | YES (200 OK) | YES | Satin champagne base tone |
| `brass_brushed`| Roughness | YES | NO (404) | YES (200 OK) | YES | Anisotropic micro-roughness |
| `brass_brushed`| Normal | YES | NO (404) | YES (200 OK) | YES | Micro-groove brushing relief |

---

### 4. Color-Space & Physical Property Compliance

- **sRGB Handling:** `texture-loader.ts` properly passes `sRGB: true` for diffuse maps, assigning `SRGBColorSpace`. Normal and roughness maps receive `NoColorSpace` (linear). This matches Three.js r160+ color management standards.
- **Metallic Physicality:** `brass_brushed` declares `metalness: 0.92` and `roughness: 0.32`. In the real viewer, lighting is supplied by hemisphere and ambient lights. In the absence of an HDR environment map (`envMap`), metallic reflections sample diffuse spherical harmonics rather than high-frequency specular reflections. While physically based, reflections appear satin rather than mirror chrome.
- **Finish Separation Contract:** `PackPart.material` is confirmed strictly independent from `PackPart.finish`. No invalid finish values (e.g. `finish: "metal"`) exist in any source or pack file.
