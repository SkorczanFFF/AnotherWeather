import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  type ShaderMaterial,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";

/** An offscreen full-screen pass: one clip-space quad in its own scene. */
export function fullscreenPass(material: ShaderMaterial) {
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad);
  const camera = new OrthographicCamera();
  return {
    material,
    scene,
    camera,
    /**
     * Links the program in the background (KHR_parallel_shader_compile) instead of on the first draw, which holds the
     * main thread until it is done. With the target set: a program drawing offscreen differs from one for the screen.
     */
    compile(gl: WebGLRenderer, target: WebGLRenderTarget): Promise<unknown> {
      const previous = gl.getRenderTarget();
      gl.setRenderTarget(target);
      const linked = gl.compileAsync(scene, camera);
      gl.setRenderTarget(previous);
      return linked;
    },
    dispose() {
      material.dispose();
      quad.geometry.dispose();
    },
  };
}

export type FullscreenPass = ReturnType<typeof fullscreenPass>;
