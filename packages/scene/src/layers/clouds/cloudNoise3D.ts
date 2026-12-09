import {
  type Data3DTexture,
  LinearFilter,
  RepeatWrapping,
  ShaderMaterial,
  WebGL3DRenderTarget,
  type WebGLRenderer,
} from "three";
import { CLOUD_NOISE_FRAG } from "../../shaders/cloudNoise.glsl";
import { fullscreenVert } from "../../shaders/fullscreen.glsl";
import { fullscreenPass } from "./fullscreenPass";

// 3D noise: generated once per size on the GPU, slice by slice, then cached
// per renderer for the page's lifetime (the quality tier can come back to it;
// a remount with a new context must not reuse a dead context's texture).
const noiseCache = new WeakMap<WebGLRenderer, Map<number, Promise<Data3DTexture>>>();

/** The noise of a size, its shader linked in the background first. */
export function loadCloudNoise3D(gl: WebGLRenderer, size: number): Promise<Data3DTexture> {
  let bySize = noiseCache.get(gl);
  if (!bySize) {
    bySize = new Map();
    noiseCache.set(gl, bySize);
  }
  const cached = bySize.get(size);
  if (cached) return cached;
  const noise = generate(gl, size);
  bySize.set(size, noise);
  // A failed one isn't kept: the next ask (a tier change) makes it again.
  noise.catch(() => bySize.delete(size));
  return noise;
}

async function generate(gl: WebGLRenderer, size: number): Promise<Data3DTexture> {
  const target = new WebGL3DRenderTarget(size, size, size, {
    depthBuffer: false,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: false,
  });
  target.texture.wrapS = RepeatWrapping;
  target.texture.wrapT = RepeatWrapping;
  target.texture.wrapR = RepeatWrapping;

  const pass = fullscreenPass(
    new ShaderMaterial({
      uniforms: { uSlice: { value: 0 } },
      vertexShader: fullscreenVert(),
      fragmentShader: CLOUD_NOISE_FRAG,
      depthTest: false,
      depthWrite: false,
    }),
  );
  await pass.compile(gl, target);
  const previous = gl.getRenderTarget();
  for (let z = 0; z < size; z++) {
    pass.material.uniforms.uSlice.value = (z + 0.5) / size;
    gl.setRenderTarget(target, z);
    gl.render(pass.scene, pass.camera);
  }
  gl.setRenderTarget(previous);
  pass.dispose();
  return target.texture;
}
