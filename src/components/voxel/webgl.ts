// WebGL2 capability probe. three.js r163+ requires WebGL2, so a WebGL1-only
// browser is treated the same as one with no WebGL at all.

let cached: boolean | null = null;

export function isWebGL2Available(): boolean {
  if (cached !== null) return cached;
  if (typeof window === 'undefined') return false;

  let supported = false;
  try {
    if (typeof window.WebGL2RenderingContext !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const gl = canvas.getContext('webgl2');
      if (gl) {
        supported = true;
        // Release the probe context immediately: browsers cap live contexts
        // (~16), and the oldest one gets evicted, which could be the scene's.
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }
  } catch {
    // getContext() can throw (sandboxed iframes, privacy extensions, etc.).
    supported = false;
  }

  cached = supported;
  return supported;
}
