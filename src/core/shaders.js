export const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uTextureResolution;
uniform float uBend;
uniform float uDispersion;
uniform float uSaturation;
uniform float uLight;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform float uOpacity;
uniform float uEdgeRefraction;
uniform float uIor;
uniform float uBlur;

vec3 adjustSaturation(vec3 c, float s) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(l), c, s);
}
vec2 coverUv(vec2 uv) {
  float boxAspect = uResolution.x / max(uResolution.y, 1.0);
  float texAspect = uTextureResolution.x / max(uTextureResolution.y, 1.0);
  vec2 scale = boxAspect > texAspect
    ? vec2(1.0, texAspect / boxAspect)
    : vec2(boxAspect / texAspect, 1.0);
  return (uv - 0.5) * scale + 0.5;
}
void main() {
  vec2 uv0 = coverUv(vUv);
  vec2 centered = (vUv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  float radius = length(centered);
  vec2 radial = centered / max(radius, 0.0001);
  float edge = smoothstep(0.12, 0.72, radius);
  float centerLens = 1.0 - smoothstep(0.0, 0.68, radius);
  float rimLens = exp(-pow((radius - 0.48) * 5.0, 2.0));
  float lens = centerLens * 0.72 + rimLens * uEdgeRefraction;
  float bendAmount = uBend * 0.0018;
  vec2 bend = radial * lens * bendAmount;

  vec2 pointerDelta = vUv - uPointer;
  float pointerFalloff = exp(-dot(pointerDelta, pointerDelta) * 24.0);
  bend += pointerDelta * pointerFalloff * uPointerStrength * 0.055;
  vec2 refractedUv = clamp(uv0 + bend, vec2(0.001), vec2(0.999));

  float dispersion = uDispersion * 0.0009 * (0.25 + lens);
  vec2 chroma = radial * dispersion;
  float red = texture(uTexture, clamp(refractedUv + chroma, 0.001, 0.999)).r;
  float green = texture(uTexture, refractedUv).g;
  float blue = texture(uTexture, clamp(refractedUv - chroma, 0.001, 0.999)).b;
  vec3 color = adjustSaturation(vec3(red, green, blue), uSaturation);

  float fresnel = pow(clamp(1.0 - abs(dot(normalize(vec3(radial * 0.7, 1.0)), vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 3.0);
  float rim = smoothstep(0.18, 0.55, radius) * (1.0 - smoothstep(0.55, 0.78, radius));
  float topLight = exp(-pow((vUv.y - 0.08) * 8.0, 2.0));
  float sideLight = exp(-pow((vUv.x - 0.03) * 18.0, 2.0)) + exp(-pow((vUv.x - 0.97) * 18.0, 2.0));
  color += vec3(1.0) * (topLight * 0.12 + sideLight * 0.045) * uLight;
  color += vec3(0.55, 0.78, 1.0) * rim * fresnel * 0.12 * uLight;
  color += vec3(0.18, 0.42, 0.72) * lens * 0.035;
  outColor = vec4(color, uOpacity);
}`;
