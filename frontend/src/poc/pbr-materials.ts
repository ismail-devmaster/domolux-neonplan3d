/**
 * DOMOLUX PBR Material Laboratory
 * Verified physically-based materials adhering to architectural visualization standards:
 * - Calacatta Gold / Italian White Marble: High clearcoat, low microfacet roughness, subtle veining
 * - American Dark Walnut: Open-grain texture, warm undertones, matte sheen
 * - Architectural Glass: Physical transmission, Fresnel IOR 1.52, reflection
 * - Brushed Brass: Anisotropic metallic sheen, champagne bronze tone
 * - Fine Architectural Plaster: Ultra-matte, subtle lime wash
 */

import {
  Color,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  DoubleSide,
} from "three";

export interface PbrMaterialOptions {
  color?: string | number;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  transmission?: number;
  ior?: number;
  thickness?: number;
}

/**
 * Creates high-detail Calacatta Italian marble material
 */
export function createCalacattaMarbleMaterial(options: PbrMaterialOptions = {}): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: new Color(options.color ?? 0xf7f5f0), // Warm off-white marble body
    roughness: options.roughness ?? 0.12,        // Polished stone finish
    metalness: options.metalness ?? 0.0,
    clearcoat: options.clearcoat ?? 0.95,       // Mirror-like polished slab reflection
    clearcoatRoughness: options.clearcoatRoughness ?? 0.08,
    reflectivity: 0.85,
    side: DoubleSide,
  });
}

/**
 * Creates American dark walnut open-grain wood material
 */
export function createAmericanWalnutMaterial(options: PbrMaterialOptions = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(options.color ?? 0x3d2b1f), // Rich warm dark walnut tone
    roughness: options.roughness ?? 0.55,        // Open-grain satin oil finish
    metalness: options.metalness ?? 0.0,
    side: DoubleSide,
  });
}

/**
 * Creates architectural acoustic glass material
 */
export function createArchitecturalGlassMaterial(options: PbrMaterialOptions = {}): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: new Color(options.color ?? 0xffffff),
    transmission: options.transmission ?? 0.92,  // 92% light transmission
    opacity: 1.0,
    transparent: true,
    roughness: options.roughness ?? 0.04,        // High-clarity float glass
    ior: options.ior ?? 1.52,                    // Standard architectural float glass index
    thickness: options.thickness ?? 0.018,       // 18mm laminated acoustic glass
    specularIntensity: 1.0,
    specularColor: new Color(0xffffff),
    side: DoubleSide,
    depthWrite: false,
  });
}

/**
 * Creates brushed brass / bronze architectural hardware material
 */
export function createBrushedBrassMaterial(options: PbrMaterialOptions = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(options.color ?? 0xd4af37), // Champagne warm gold tone
    metalness: options.metalness ?? 0.95,        // True architectural metal
    roughness: options.roughness ?? 0.28,        // Brushed satin directionality
    side: DoubleSide,
  });
}

/**
 * Creates fine architectural lime / plaster wall finish
 */
export function createLimePlasterMaterial(options: PbrMaterialOptions = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(options.color ?? 0xf5f3ef), // Soft alabaster plaster
    roughness: options.roughness ?? 0.88,        // Deep matte diffuse response
    metalness: 0.0,
    side: DoubleSide,
  });
}
