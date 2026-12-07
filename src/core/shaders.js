export const VERTEX_SHADER = \`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}\`;

export const FRAGMENT_SHADER = \`#version 300 es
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
vec3 sat(vec3 c, float s) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(l), c, s);
}
vec2 coverUv(vec2 uv) {
  float a = uResolution.x / max(uResolution.y, 1.0);
  float t = uTextureResolution.x / max(uTextureResolution.y, 1.0);
  vec2 s = a > t ? vec2(1.0, t / a) : vec2(a / t, 1.0);
  return (uv - 0.5) * s + 0.5;
}
vec3 softSample(vec2 uv) {
  vec2 px = 1.0 / max(uTextureResolution, vec2(1.0));
  float b = clamp(uBlur / 40.0, 0.0, 0.75);
  vec3 c = texture(uTexture, uv).rgb * 0.4;
  c += texture(uTexture, clamp(uv + vec2(px.x,0.0)*b*5.0,0.001,0.999)).rgb * 0.15;
  c += texture(uTexture, clamp(uv - vec2(px.x,0.0)*b*5.0,0.001,0.999)).rgb * 0.15;
  c += texture(uTexture, clamp(uv + vec2(0.0,px.y)*b*5.0,0.001,0.999)).rgb * 0.15;
  c += texture(uTexture, clamp(uv - vec2(0.0,px.y)*b*5.0,0.001,0.999)).rgb * 0.15;
  return mix(texture(uTexture, uv).rgb, c, b);
}
void main() {
  vec2 uv = coverUv(vUv);
  vec2 p = (vUv - 0.5) * vec2(uResolution.x / max(uResolution.y,1.0), 1.0);
  float r = length(p);
  vec2 radial = p / max(r,0.0001);
  float center = 1.0 - smoothstep(0.0,0.68,r);
  float rimLens = exp(-pow((r-0.48)*5.0,2.0));
  float lens = center*0.72 + rimLens*uEdgeRefraction;
  float iorFactor = clamp((uIor-1.0)/0.33,0.15,2.5);
  vec2 bend = radial * lens * uBend * 0.0018 * iorFactor;
  vec2 pd = vUv-uPointer;
  bend += pd * exp(-dot(pd,pd)*24.0) * uPointerStrength * 0.055;
  vec2 refracted = clamp(uv+bend,0.001,0.999);
  vec2 chroma = radial * uDispersion * 0.0009 * (0.25+lens) * iorFactor;
  vec3 color = vec3(
    softSample(clamp(refracted+chroma,0.001,0.999)).r,
    softSample(refracted).g,
    softSample(clamp(refracted-chroma,0.001,0.999)).b
  );
  color = sat(color,uSaturation);
  float edge = smoothstep(0.18,0.55,r)*(1.0-smoothstep(0.55,0.78,r));
  float top = exp(-pow((vUv.y-0.08)*8.0,2.0));
  float sides = exp(-pow((vUv.x-0.03)*18.0,2.0))+exp(-pow((vUv.x-0.97)*18.0,2.0));
  color += vec3(1.0)*(top*0.12+sides*0.045)*uLight;
  color += vec3(0.55,0.78,1.0)*edge*0.12*uLight;
  color += vec3(0.18,0.42,0.72)*lens*0.035;
  outColor = vec4(color,uOpacity);
}\`;
