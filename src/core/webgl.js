import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders.js";
function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Shader compilation failed";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}
export function createWebGLRenderer(canvas, source) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL 2 is unavailable.");
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Program link failed");
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  const names = ["uTexture","uResolution","uBend","uDispersion","uSaturation","uLight","uPointer","uPointerStrength","uOpacity"];
  const u = Object.fromEntries(names.map(n => [n, gl.getUniformLocation(program, n)]));
  gl.uniform1i(u.uTexture, 0);
  let disposed = false;
  return {
    render({ width, height, pointer = [0.5, 0.5], props = {} }) {
      if (disposed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, props.maxDpr || 2);
      const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uResolution, w, h);
      gl.uniform1f(u.uBend, props.displacementScale ?? 18);
      gl.uniform1f(u.uDispersion, props.aberrationIntensity ?? 6);
      gl.uniform1f(u.uSaturation, props.saturation ?? 1.25);
      gl.uniform1f(u.uLight, props.lightIntensity ?? 1);
      gl.uniform2f(u.uPointer, pointer[0], pointer[1]);
      gl.uniform1f(u.uPointerStrength, props.interactive === false ? 0 : (props.pointerStrength ?? 0.7));
      gl.uniform1f(u.uOpacity, props.opacity ?? 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    updateSource(next) { gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, next); },
    dispose() {
      if (disposed) return;
      disposed = true;
      gl.deleteTexture(texture); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    }
  };
}