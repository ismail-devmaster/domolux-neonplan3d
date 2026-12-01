import {
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from "three";

const textureCache = new Map<string, Texture>();

/** Determines the default base path for NeonPlan textures depending on runtime environment. */
function resolveDefaultBasePath(): string {
  if (typeof window !== "undefined" && (window as unknown as { __NEONPLAN3D_TEXTURE_BASE__?: string }).__NEONPLAN3D_TEXTURE_BASE__) {
    const p = (window as unknown as { __NEONPLAN3D_TEXTURE_BASE__: string }).__NEONPLAN3D_TEXTURE_BASE__;
    return p.endsWith("/") ? p : `${p}/`;
  }
  try {
    if (typeof import.meta !== "undefined" && import.meta.url) {
      return new URL("textures/", import.meta.url).href;
    }
  } catch {
    // fallback below
  }
  if (typeof window !== "undefined" && window.location) {
    return "/neonplan3d_static/textures/";
  }
  return "textures/";
}

/** Configured base path for NeonPlan textures in production and dev environments. */
let textureBasePath: string | null = null;

export function setTextureBasePath(path: string): void {
  textureBasePath = path.endsWith("/") ? path : `${path}/`;
}

export function getTextureBasePath(): string {
  if (!textureBasePath) {
    textureBasePath = resolveDefaultBasePath();
  }
  return textureBasePath;
}

/**
 * Loads a texture with automatic caching, repeat wrapping and correct color space.
 * In headless Node.js environments (where Image is not defined), creates a procedural fallback texture.
 */
export function loadPbrTexture(
  filename: string,
  options: {
    sRGB?: boolean;
    repeat?: [number, number];
    anisotropy?: number;
    materialId?: string;
  } = {}
): Texture {
  const { sRGB = false, repeat = [1, 1], anisotropy = 4, materialId } = options;
  const cacheKey = `${filename}_${sRGB}_${repeat[0]}x${repeat[1]}`;
  const cached = textureCache.get(cacheKey);
  if (cached) return cached;

  const basePath = getTextureBasePath();
  const url = `${basePath}${filename}`;

  // Headless / Node.js test environment check
  if (typeof window === "undefined" || typeof Image === "undefined") {
    const dummy = new Texture();
    dummy.name = filename;
    dummy.wrapS = RepeatWrapping;
    dummy.wrapT = RepeatWrapping;
    dummy.repeat.set(repeat[0], repeat[1]);
    dummy.colorSpace = sRGB ? SRGBColorSpace : NoColorSpace;
    textureCache.set(cacheKey, dummy);
    return dummy;
  }

  const loader = new TextureLoader();
  const texture = loader.load(
    url,
    () => {
      texture.needsUpdate = true;
    },
    undefined,
    () => {
      // Diagnostic log for asset debugging in development / staging
      console.warn(`[NeonPlan3D] Texture not found at ${url} (material: ${materialId ?? "pbr"}, map: ${filename}).`);
    }
  );

  texture.name = filename;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.colorSpace = sRGB ? SRGBColorSpace : NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;

  textureCache.set(cacheKey, texture);
  return texture;
}

/** Clears and disposes all cached textures. */
export function disposeTextureCache(): void {
  for (const texture of textureCache.values()) {
    texture.dispose();
  }
  textureCache.clear();
}
