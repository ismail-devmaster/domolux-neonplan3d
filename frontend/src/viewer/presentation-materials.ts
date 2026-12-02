import {
  Color,
  Material,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
} from "three";
import { loadPbrTexture } from "./texture-loader.ts";

export interface PresentationMaterialDef {
  id: string;
  name: string;
  create: () => Material;
}

/** Registry of active presentation tier materials. */
export class PresentationMaterialRegistry {
  private materials = new Map<string, Material>();

  /**
   * Resolves or creates a PBR presentation material for a given material ID.
   */
  getMaterial(id: string): Material {
    const existing = this.materials.get(id);
    if (existing) return existing;

    const material = this.createMaterial(id);
    this.materials.set(id, material);
    return material;
  }

  /**
   * Given a list of material IDs used across a floor's rooms, returns the array
   * of materials and a mapping from material ID to material array index.
   * Index 0 is always reserved for the default/slab material.
   */
  resolveFloorMaterials(roomMaterials: (string | undefined)[]): {
    materials: Material[];
    indexMap: Map<string, number>;
  } {
    const defaultMat = this.getMaterial("default_slab");
    const materials: Material[] = [defaultMat];
    const indexMap = new Map<string, number>();

    for (const rawId of roomMaterials) {
      const id = rawId || "wood";
      if (!indexMap.has(id)) {
        const mat = this.getMaterial(id);
        const idx = materials.length;
        materials.push(mat);
        indexMap.set(id, idx);
      }
    }

    return { materials, indexMap };
  }

  /**
   * Given a list of material IDs used across batched assets, returns the array
   * of materials and a mapping from material ID to material array index.
   * Index 0 is always reserved for the fallback/default material.
   */
  resolveBatchedMaterials(
    usedMaterialIds: (string | undefined)[],
    fallbackMaterial?: Material
  ): {
    materials: Material[];
    indexMap: Map<string, number>;
  } {
    const defaultMat = fallbackMaterial ?? this.getMaterial("default_slab");
    const materials: Material[] = [defaultMat];
    const indexMap = new Map<string, number>();
    indexMap.set("default", 0);

    for (const rawId of usedMaterialIds) {
      if (!rawId) continue;
      if (!indexMap.has(rawId)) {
        const mat = this.getMaterial(rawId);
        const idx = materials.length;
        materials.push(mat);
        indexMap.set(rawId, idx);
      }
    }

    return { materials, indexMap };
  }

  private createMaterial(id: string): Material {
    switch (id) {
      case "marble_calacatta": {
        const diffuse = loadPbrTexture("calacatta_diffuse.png", { sRGB: true, repeat: [0.25, 0.25] });
        const roughness = loadPbrTexture("calacatta_roughness.png", { repeat: [0.25, 0.25] });
        const normal = loadPbrTexture("calacatta_normal.png", { repeat: [0.25, 0.25] });

        return new MeshPhysicalMaterial({
          name: "pbr_calacatta_marble",
          color: new Color(0xffffff),
          map: diffuse,
          roughnessMap: roughness,
          roughness: 0.20,
          metalness: 0.0,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
          normalMap: normal,
          normalScale: new Vector2(0.4, 0.4),
        });
      }

      case "walnut_american": {
        const diffuse = loadPbrTexture("walnut_diffuse.png", { sRGB: true, repeat: [0.35, 0.35] });
        const roughness = loadPbrTexture("walnut_roughness.png", { repeat: [0.35, 0.35] });
        const normal = loadPbrTexture("walnut_normal.png", { repeat: [0.35, 0.35] });

        return new MeshStandardMaterial({
          name: "pbr_american_walnut",
          color: new Color(0xffffff),
          map: diffuse,
          roughnessMap: roughness,
          roughness: 0.52,
          metalness: 0.02,
          normalMap: normal,
          normalScale: new Vector2(0.5, 0.5),
        });
      }

      case "oak_smoked": {
        const diffuse = loadPbrTexture("oak_smoked_diffuse.png", { sRGB: true, repeat: [0.30, 0.30] });
        const roughness = loadPbrTexture("oak_smoked_roughness.png", { repeat: [0.30, 0.30] });
        const normal = loadPbrTexture("oak_smoked_normal.png", { repeat: [0.30, 0.30] });

        return new MeshStandardMaterial({
          name: "pbr_smoked_oak",
          color: new Color(0xffffff),
          map: diffuse,
          roughnessMap: roughness,
          roughness: 0.58,
          metalness: 0.02,
          normalMap: normal,
          normalScale: new Vector2(0.45, 0.45),
        });
      }

      case "brass_brushed": {
        const diffuse = loadPbrTexture("brass_brushed_diffuse.png", { sRGB: true, repeat: [0.5, 0.5] });
        const roughness = loadPbrTexture("brass_brushed_roughness.png", { repeat: [0.5, 0.5] });
        const normal = loadPbrTexture("brass_brushed_normal.png", { repeat: [0.5, 0.5] });

        return new MeshStandardMaterial({
          name: "pbr_brushed_brass",
          color: new Color(0xffffff),
          map: diffuse,
          roughnessMap: roughness,
          roughness: 0.32,
          metalness: 0.92,
          normalMap: normal,
          normalScale: new Vector2(0.35, 0.35),
        });
      }

      case "oak": {
        const diffuse = loadPbrTexture("oak_smoked_diffuse.png", { sRGB: true, repeat: [0.35, 0.35] });
        const roughness = loadPbrTexture("oak_smoked_roughness.png", { repeat: [0.35, 0.35] });
        const normal = loadPbrTexture("oak_smoked_normal.png", { repeat: [0.35, 0.35] });

        return new MeshStandardMaterial({
          name: "pbr_natural_oak",
          color: new Color(0xecd8bd),
          map: diffuse,
          roughnessMap: roughness,
          roughness: 0.56,
          metalness: 0.02,
          normalMap: normal,
          normalScale: new Vector2(0.4, 0.4),
        });
      }

      case "tiles":
        return new MeshPhysicalMaterial({
          name: "pbr_honed_porcelain",
          color: new Color(0xf3f1ec),
          roughness: 0.32,
          metalness: 0.0,
          clearcoat: 0.35,
          clearcoatRoughness: 0.2,
        });

      case "stone":
        return new MeshStandardMaterial({
          name: "pbr_honed_travertine",
          color: new Color(0xe7dfd1),
          roughness: 0.68,
          metalness: 0.02,
        });

      case "concrete":
        return new MeshStandardMaterial({
          name: "pbr_architectural_concrete",
          color: new Color(0xadb2ba),
          roughness: 0.78,
          metalness: 0.04,
        });

      case "default_slab":
        return new MeshStandardMaterial({
          name: "pbr_slab_default",
          color: new Color(0xc9c3b9),
          roughness: 0.85,
          metalness: 0.0,
        });

      default:
        // Elegant architectural neutral floor for legacy IDs in presentation mode
        return new MeshStandardMaterial({
          name: `pbr_standard_${id}`,
          color: new Color(0xdedbd5),
          roughness: 0.70,
          metalness: 0.0,
        });
    }
  }

  /** Creates a reusable vertex-colored standard material calibrated for sculpted site and facade geometry. */
  getArchitecturalVertexMaterial(opts: {
    key: string;
    roughness?: number;
    metalness?: number;
    emissiveHex?: number;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    side?: number;
  }): MeshStandardMaterial {
    const existing = this.materials.get(opts.key);
    if (existing && existing instanceof MeshStandardMaterial) return existing;
    const mat = new MeshStandardMaterial({
      name: opts.key,
      vertexColors: true,
      roughness: opts.roughness ?? 0.62,
      metalness: opts.metalness ?? 0.08,
      emissive: opts.emissiveHex !== undefined ? new Color(opts.emissiveHex) : new Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
    });
    if (opts.side !== undefined) mat.side = opts.side as MeshStandardMaterial["side"];
    this.materials.set(opts.key, mat);
    return mat;
  }

  /** Disposes all instantiated materials. */
  dispose(): void {
    for (const mat of this.materials.values()) {
      mat.dispose();
    }
    this.materials.clear();
  }
}
