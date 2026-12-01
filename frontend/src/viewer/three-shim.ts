// Provides three.js classes and constants to the secondary effects bundle
// using the Three.js instance already loaded by neonplan3d-3d.js.

const T: Record<string, any> = (globalThis as any).__NEONPLAN3D_THREE__ || {};

export const AdditiveBlending = T.AdditiveBlending;
export const BufferAttribute = T.BufferAttribute || T.Float32BufferAttribute;
export const BufferGeometry = T.BufferGeometry;
export const CanvasTexture = T.CanvasTexture;
export const CircleGeometry = T.CircleGeometry;
export const Color = T.Color;
export const DepthTexture = T.DepthTexture || class DepthTexture {};
export const DoubleSide = T.DoubleSide;
export const Float32BufferAttribute = T.Float32BufferAttribute;
export const Group = T.Group;
export const LineBasicMaterial = T.LineBasicMaterial;
export const LineSegments = T.LineSegments;
export const LinearFilter = T.LinearFilter ?? 1006;
export const Matrix4 = T.Matrix4 || class Matrix4 {
  elements = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  identity() { return this; }
  multiplyMatrices() { return this; }
  invert() { return this; }
  copy() { return this; }
};
export const Mesh = T.Mesh;
export const MeshBasicMaterial = T.MeshBasicMaterial;
export const NoBlending = T.NoBlending ?? 0;
export const NormalBlending = T.NormalBlending ?? 1;
export const OrthographicCamera = T.OrthographicCamera;
export const PerspectiveCamera = T.PerspectiveCamera;
export const PlaneGeometry = T.PlaneGeometry;
export const Points = T.Points;
export const PointsMaterial = T.PointsMaterial;
export const RingGeometry = T.RingGeometry;
export const Scene = T.Scene;
export const ShaderMaterial = T.ShaderMaterial || T.MeshBasicMaterial;
export const ShapeUtils = T.ShapeUtils;

export class SpriteMaterial extends (T.MeshBasicMaterial || Object) {
  constructor(params?: any) {
    super(params);
  }
}

export class Sprite extends (T.Mesh || Object) {
  isSprite = true;
  constructor(material?: any) {
    super(T.PlaneGeometry ? new T.PlaneGeometry(1, 1) : undefined, material);
  }
  onBeforeRender(_renderer: any, _scene: any, camera: any) {
    if (camera?.quaternion) this.quaternion.copy(camera.quaternion);
  }
}

export const SRGBColorSpace = T.SRGBColorSpace;
export const TextureLoader = T.TextureLoader;
export const Vector2 = T.Vector2;
export const Vector3 = T.Vector3;
export const WebGLRenderTarget = T.WebGLRenderTarget;

export default T;
