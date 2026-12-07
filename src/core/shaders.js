export const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p * 0.5;
  gl_Position = vec4(p - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uBend;
uniform float uDispersion;
uniform float uSaturation;
uniform float uLight;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform float uOpacity;
vec3 saturateColor(vec3 c, float s) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(l), c, s);
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  float radius = length(p);
  vec2 normal = normalize(p + vec2(0.00001));
  float lens = 1.0 - smoothstep(0.08, 0.72, radius);
  vec2 bend = normal * lens * uBend * 0.018;
  vec2 pointerDelta = vUv - uPointer;
  float pointerFalloff = exp(-dot(pointerDelta, pointerDelta) * 18.0);
  bend += pointerDelta * pointerFalloff * uPointerStrength * 0.035;
  vec2 uv = clamp(vUv + bend, 0.001, 0.999);
  vec2 split = normal * uDispersion * 0.0018 * lens;
  float r = texture(uTexture, clamp(uv + split, 0.001, 0.999)).r;
  float g = texture(uTexture, uv).g;
  float b = texture(uTexture, clamp(uv - split, 0.001, 0.999)).b;
  vec3 color = saturateColor(vec3(r, g, b), uSaturation);
  float highlight = pow(max(0.0, 1.0 - abs(vUv.y - 0.16) * 5.0), 8.0) * uLight;
  float rim = pow(smoothstep(0.35, 0.78, radius), 3.0) * 0.12;
  color += vec3(highlight * 0.15 + rim);
  color += vec3(0.16, 0.38, 0.65) * lens * 0.025;
  outColor = vec4(color, uOpacity);
}`;