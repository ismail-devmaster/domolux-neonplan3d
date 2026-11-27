# NEONPLAN 3D — PHASE 2.0 ASSET PACK ARCHITECTURE SPECIFICATION
## The `.fp3dpack` Format, Cryptographic Verification, Shared Dependencies & Distribution Architecture

**Document ID:** `NP3D-DOC-2.0-PACK-ARCH`  
**Phase:** Phase 2.0 — Asset Ecosystem Architecture & Engineering Specification  
**Authority:** Platform Architecture & Asset Security Engineering  
**Underlying Modules:** `custom_components/neonplan3d/packs.py`, `tools/fp3dpack.py`, `frontend/src/packs.ts`  
**Publisher Authority:** Domolux Studio (`d08c59237e4f`)  

---

## 1. Executive Summary

The `.fp3dpack` format is the official, established package specification for extending NeonPlan 3D with new architectural objects, furniture systems, and smart equipment.

### Core Architectural Principles:
1. **Lightweight Procedural Payloads:** Assets are defined as mathematical CSG primitives (`box`, `cyl`, `loft`), keeping package sizes tiny (<100 KB JSON) while allowing infinite geometric scaling without polygon bloat.
2. **Cryptographic Tamper-Proofing:** Every pack is signed with Ed25519 asymmetric cryptography over its canonical byte representation. Any alteration invalidates the signature and blocks installation.
3. **Decoupled Asset Data from Application Code:** Assets are never compiled into the frontend JavaScript bundles (`neonplan3d.js`, `neonplan3d-3d.js`), preserving strict bundle budgets (965 KB / 870 KB).
4. **Offline Autonomy:** Packs carry all geometric definitions locally; zero external network requests are permitted or required.
5. **Shared Material Resolution:** PBR materials and textures are referenced by canonical IDs, avoiding duplication of megabyte-heavy image files across packages.

---

## 2. The `.fp3dpack` Container Format

A `.fp3dpack` file is a UTF-8 JSON document structured into two top-level keys:

```json
{
  "payload": {
    "format": "fp3dpack",
    "version": 1,
    "id": "domolux.executive_collection",
    "name": "DOMOLUX Signature Executive Collection",
    "publisher": "Domolux Studio",
    "description": "Bespoke executive office desks, storage, and architectural joinery.",
    "release": 1,
    "licensee": null,
    "instance": null,
    "features": [],
    "items": [ ... ]
  },
  "signature": {
    "key": "d08c59237e4f",
    "sig": "BASE64_ED25519_SIGNATURE_STRING=="
  }
}
```

### 2.1 File Limits & Constraints
* **Maximum File Size:** `MAX_PACK_SIZE = 1_000_000` characters (~1 MB of JSON text).
* **Maximum Items per Pack:** 200 items (`items.length <= 200`).
* **Maximum Parts per Item:** 60 parts (`parts.length <= 60`).
* **Maximum Symbols per Item:** 40 symbol elements (`symbol.length <= 40`).

---

## 3. Manifest Schemas & Data Contracts

### 3.1 Item Definition Contract (`ITEM_SCHEMA`)

```typescript
export interface PackItem {
  id: string; // [a-z0-9][a-z0-9_.-]{0,39}
  name: Record<string, string>; // Multilingual: {"en": "...", "de": "...", "ar": "..."}
  size: [number, number, number]; // Default dimensions in meters [width, depth, height]
  electric?: boolean; // Links switch/power sensors
  mount?: "floor" | "surface" | "wall" | "ceiling"; // Attachment anchor
  wall_y?: number; // Mounting elevation for wall-mounted items (meters)
  surface?: boolean; // Top face can carry other items (e.g. desks, islands)
  vehicle?: boolean; // Marks vehicles for parking spot assignment
  hole?: boolean; // Cuts floor slab above (for stairs)
  light?: LampLightType; // Directional spread if item is a lamp
  group?: Kind; // Section in library (sofa, office, tech, etc.)
  room?: Room[]; // Recommended rooms
  tags?: string[]; // Search keyword tags
  family?: string; // Folds dimension/finish variants into a single card
  variant?: Record<string, string>; // Variant label on card chip
  slots?: PackSlot[]; // Interactive live slots (3.4)
  parts: PackPart[]; // Procedural geometry primitives (1 to 60)
  symbol?: PackSymbol[]; // 2D plan representation
}
```

### 3.2 Part Definition Contract (`PART_SCHEMA`)

```typescript
export interface PackPart {
  shape: "box" | "cyl" | "loft";
  x: number; // Centre across (-0.5 .. 0.5 of item width, front at +z)
  z: number; // Centre depth (-0.5 .. 0.5 of item depth)
  w: number; // Width fraction (0.001 .. 1.0)
  d: number; // Depth fraction (0.001 .. 1.0)
  y: number; // Bottom elevation fraction (0.0 .. 1.0)
  h: number; // Height fraction (0.001 .. 1.0)
  color: string; // Palette role ("wood", "front", "metal", etc.) or "#rrggbb"
  top?: string; // Color override for top face
  finish?: "wood" | "fabric" | "front" | "body"; // Allows finish material substitution
  edges?: boolean | "glow" | "faint"; // Architectural edge highlights
  glow?: boolean; // Emits illumination matching linked light entity
  screen?: boolean; // Media player display front
  fix?: string; // Fixed non-scaling dimensions ("w", "d", "h", "wdh")
  axis?: "x" | "y" | "z"; // Cylinder orientation (upright or lying)
  rot?: number; // Rotation around vertical axis (-360 .. 360 deg)
  tx?: number; ty?: number; tw?: number; td?: number; // Loft top rectangle offsets
  spin?: "y" | "z"; // Motorized fan blade rotation
  bind?: PartBind; // Live motion binding (open, slide, spin, level, blink, glow)
}
```

---

## 4. Cryptographic Security & Ed25519 Verification Architecture

### 4.1 Canonical Serialization
Before signing or verification, the payload dictionary is converted into its canonical byte representation via `packs.canonical(payload)`:
* Sorted dictionary keys.
* No whitespace between separators (`","` and `":"`).
* UTF-8 encoding.
* This guarantees deterministic byte output regardless of JSON formatting.

### 4.2 Publisher Key Registry
Packs are strictly accepted only when signed by a recognized key listed in `PACK_PUBLIC_KEYS` within `custom_components/neonplan3d/packs.py`:

```python
PACK_PUBLIC_KEYS: dict[str, str] = {
    "62863e45df5a": "D3sbiEQibaCVm1OWcYUrQc424c2t+pmSQqWg6l6fNSE=",  # Mastershort Master
    "867371cc70e6": "uP74xZzFJ2yysjdIZVq5q9G/yn5hVX4HJ6wHv7pqqwo=",  # Mastershort Shop
    "bdac241ae58b": "+oU/fcdvK7sfvpmz/aq63Y1QIymqK5+pKYGrGksrco8=",  # Studio Key
    "d08c59237e4f": "DotaQnEA7y0HE6vIYmw7Rgn00q72tPfZqhTecf3g7r8=",  # Domolux Studio
}
```

* **Domolux Studio Authority (`d08c59237e4f`):** Possesses full signing authority for the DOMOLUX asset ecosystem.
* **Signature Algorithm:** Pure Ed25519 (`cryptography.hazmat.primitives.asymmetric.ed25519`).
* **Signature Field:** Base64-encoded 64-byte signature stored alongside the 12-character key ID.

---

## 5. Shared Material & Texture Resolution Architecture

A critical challenge in expanding the asset library is avoiding texture file duplication.
If 20 furniture pieces each bundle their own 1024x1024 Calacatta marble maps (16 MB uncompressed VRAM), memory would rapidly exhaust low-power GPUs.

### 5.1 Reusable Material Architecture

```mermaid
flowchart TD
    subgraph PackLayer["Asset Pack Layer (.fp3dpack)"]
        A["Asset: domolux.executive_desk<br>part.finish = 'wood'"]
        B["Asset: domolux.conference_table<br>part.finish = 'wood'"]
        C["Asset: domolux.reception_counter<br>part.finish = 'marble'"]
    end

    subgraph RuntimeRegistry["Presentation Material Registry (presentation-materials.ts)"]
        D["Material ID: 'walnut_american'<br>(PBR: Diffuse, Roughness, Normal)"]
        E["Material ID: 'marble_calacatta'<br>(PBR: Diffuse, Roughness, Normal)"]
    end

    subgraph TextureCache["Local Texture Cache (custom_components/neonplan3d/frontend/textures/)"]
        F["walnut_diffuse.png (1024x1024)"]
        G["calacatta_diffuse.png (1024x1024)"]
    end

    A -->|"finish override"| D
    B -->|"finish override"| D
    C -->|"finish override"| E
    D --> F
    E --> G
```

### 5.2 Resolution Strategy
1. **Packs Specify Semantic Roles:** Pack items declare semantic finish targets: `finish: "wood"`, `finish: "front"`, `finish: "fabric"`.
2. **Project Assigns Material ID:** The room or placed furniture item links to an architectural material ID (e.g. `floor_material: "marble_calacatta"` or `furniture.finish: { wood: "walnut_american" }`).
3. **Singleton Texture Loading:** Three.js `TextureLoader` caches textures by URL. All items referencing `walnut_american` share the exact same GPU texture buffer.
4. **Zero Duplicate Video RAM:** 50 walnut desks in a scene consume only 5.33 MB of texture VRAM total, not 266 MB.

---

## 6. Pack Installation, Lifecycle & Distribution

### 6.1 Installation Lifecycle
1. **User Import / HACS Drop:** The user imports a `.fp3dpack` file through the 3D Editor UI or drops it into `/config/neonplan3d/packs/`.
2. **Backend Validation:** `packs.py` validates the JSON against `PAYLOAD_SCHEMA`.
3. **Cryptographic Check:** The Ed25519 signature is verified against `PACK_PUBLIC_KEYS`. If invalid, `PackError("invalid_signature")` is thrown.
4. **Database Storage:** Valid packs are saved into Home Assistant `.storage/neonplan3d.packs`.
5. **Frontend Synchronization:** When a client opens NeonPlan, `setPacks()` populates the client-side library index.
6. **Release Replacement:** If a pack with the same `id` and a higher integer `release` is imported, it automatically supersedes and replaces the older version while preserving placed scene instances.

### 6.2 Backward Compatibility & Offline Reliability
* If a project references an asset from a pack that is not currently installed, `furniture.ts` falls back to a clean procedural bounding-box proxy (`b.box(...)`) colored in `C.body`, preventing scene crashing or black-screen rendering failures.
* All assets operate 100% offline without contacting external web endpoints.
