#version 300 es
precision highp float;
precision highp int;

out vec4 fragColor;
in vec2 v_uv;

uniform vec2  u_resolution;
uniform float u_time;
uniform float u_timeScale;
uniform vec2  u_mouse;
uniform int   u_dimCount;
uniform int   u_raySteps;
uniform int   u_projection;
uniform int   u_palette;
uniform float u_fold;
uniform float u_strain;
uniform float u_density;
uniform float u_exposure;
uniform float u_videoMix;
uniform sampler2D u_video;
uniform float u_videoReady;

#define MAX_DIM 59
#define PI 3.141592653589793
#define TAU 6.283185307179586

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float hash11(float n) {
  return fract(sin(n) * 43758.5453123);
}

float hash31(vec3 p) {
  return fract(sin(dot(p, vec3(17.13, 71.71, 113.17))) * 43758.5453123);
}

float softAbs(float x, float k) {
  return sqrt(x * x + k);
}

vec3 paletteAurora(float x) {
  return 0.55 + 0.45 * cos(TAU * (vec3(0.08, 0.38, 0.68) + x + vec3(0.0, 0.11, 0.22)));
}

vec3 paletteBlackbody(float x) {
  vec3 a = vec3(0.08, 0.03, 0.02);
  vec3 b = vec3(1.30, 0.58, 0.18);
  vec3 c = vec3(0.70, 0.88, 1.25);
  return clamp(mix(a, b, smoothstep(0.05, 0.58, x)) + c * pow(max(x - 0.50, 0.0), 2.0), 0.0, 2.0);
}

vec3 paletteSpectra(float x) {
  return 0.50 + 0.50 * cos(TAU * (vec3(0.00, 0.33, 0.67) + x * 0.85 + vec3(0.07, 0.00, -0.06)));
}

vec3 paletteIceRhone(float x) {
  vec3 glacier = vec3(0.55, 0.82, 1.15);
  vec3 river = vec3(0.05, 0.38, 0.72);
  vec3 salt = vec3(0.95, 0.97, 0.90);
  return mix(mix(river, glacier, smoothstep(0.10, 0.70, x)), salt, smoothstep(0.72, 1.0, x));
}

vec3 paletteAfroCypher(float x) {
  vec3 deep = vec3(0.025, 0.015, 0.055);
  vec3 gold = vec3(1.10, 0.66, 0.12);
  vec3 mag = vec3(0.92, 0.16, 1.25);
  vec3 cyan = vec3(0.05, 0.90, 1.20);
  return deep + gold * smoothstep(0.15, 0.45, x) + mag * pow(abs(sin(TAU*x)), 3.0) * 0.45 + cyan * smoothstep(0.58, 1.0, x) * 0.55;
}

vec3 applyPalette(float x) {
  x = clamp(x, 0.0, 1.0);
  if (u_palette == 1) return paletteBlackbody(x);
  if (u_palette == 2) return paletteSpectra(x);
  if (u_palette == 3) return paletteIceRhone(x);
  if (u_palette == 4) return paletteAfroCypher(x);
  return paletteAurora(x);
}

// Lift a 3D sample point into one synthetic dimension.
// Each dimension has its own irrational frequency, phase, and pairwise rotation.
float hyperLift(vec3 p, int i, float t) {
  float fi = float(i) + 1.0;
  float phi = 1.61803398875;
  vec3 q = p;

  q.xy *= rot(0.031 * fi + t * (0.018 + 0.0007 * fi));
  q.yz *= rot(0.019 * fi - t * (0.014 + 0.0005 * fi));
  q.zx *= rot(0.013 * fi + u_mouse.x * 0.0018 * fi);

  float f1 = 0.45 + fract(fi * 0.137 + phi) * 2.4;
  float f2 = 0.55 + fract(fi * 0.233 + 0.37) * 3.6;
  float phase = t * (0.11 + fi * 0.0027) + hash11(fi) * TAU;

  float a = sin(dot(q, vec3(phi, 2.2360679, PI) * f1) + phase);
  float b = cos(length(q + 0.07 * sin(fi)) * (f2 + u_fold) - phase * 1.37);
  float c = sin(q.x * q.y * (0.21 * fi) + q.z * (0.93 + 0.011 * fi) + phase * 0.7);
  return (a + b + c) * 0.3333333;
}

struct HyperState {
  float density;
  float phase;
  float strain;
  float shell;
  float lagrangian;
  vec3  projector;
};

HyperState field59(vec3 p, float t) {
  HyperState h;
  h.density = 0.0;
  h.phase = 0.0;
  h.strain = 0.0;
  h.shell = 0.0;
  h.lagrangian = 0.0;
  h.projector = vec3(0.0);

  float prev = 0.0;
  float kinetic = 0.0;
  float potential = 0.0;
  int dim = max(u_dimCount, 1);

  vec3 pp = p;
  float radius = length(pp);
  float shellBase = sin(9.0 * radius - t * 0.38 + u_fold * 2.0);

  for (int i = 0; i < MAX_DIM; i++) {
    if (i >= dim) break;
    float fi = float(i) + 1.0;
    float v = hyperLift(pp, i, t);
    float w = 0.52 + 0.48 * sin(fi * 1.71 + t * 0.067);
    float dv = abs(v - prev);

    kinetic += v * v * (0.20 + 0.012 * fi);
    potential += cos(v * PI + fi * 0.07 + radius) * (0.55 + 0.45 * hash11(fi * 3.1));
    h.phase += atan(v, 0.42 + 0.01 * fi);
    h.strain += dv;
    h.shell += sin(shellBase + v * (2.0 + 0.04 * fi) + fi * 0.19) * w;

    // Deterministic projection basis: collapse 59D state into RGB/normal-like vector.
    vec3 basis = normalize(vec3(
      sin(fi * 0.73 + 0.3),
      cos(fi * 1.13 + 0.7),
      sin(fi * 1.91 + 1.1)
    ));
    h.projector += basis * v * w;
    prev = v;
  }

  float invDim = 1.0 / float(dim);
  h.phase *= invDim;
  h.strain *= invDim;
  h.shell *= invDim;
  h.projector *= invDim;
  h.lagrangian = kinetic * invDim - potential * invDim;

  float shell = 0.5 + 0.5 * h.shell;
  float strainGate = exp(-u_strain * h.strain * 1.15);
  float core = 0.5 + 0.5 * sin(h.phase * 2.7 + h.lagrangian * 0.35);
  float foldRings = 0.5 + 0.5 * sin(12.0 * softAbs(radius - 0.75, 0.006) + h.phase * 5.0);

  if (u_projection == 1) { // toroidal
    float tor = abs(length(pp.xz) - (0.62 + 0.12 * sin(h.phase))) + abs(pp.y) * 0.75;
    h.density = exp(-3.4 * tor) * (0.55 + 0.45 * shell) + 0.18 * core;
  } else if (u_projection == 2) { // lattice
    vec3 cell = abs(fract(pp * (2.2 + u_fold) + h.projector * 0.45) - 0.5);
    float lattice = exp(-7.5 * min(min(cell.x, cell.y), cell.z));
    h.density = lattice * (0.45 + 0.55 * shell) + 0.16 * core;
  } else if (u_projection == 3) { // lagrangian
    h.density = smoothstep(-0.2, 1.25, h.lagrangian * 0.3 + shell * strainGate + core * 0.65);
  } else if (u_projection == 4) { // FLOWMUX: extra fluid/video-friendly ribbons
    float ribbon = sin((pp.x + pp.y + pp.z) * (4.0 + u_fold * 2.0) + h.phase * 8.0 + t * 0.6);
    float vortex = sin(atan(pp.y, pp.x) * 5.0 + length(pp.xz) * 10.0 - t + h.phase * 4.0);
    h.density = smoothstep(-0.15, 1.0, 0.46 * shell + 0.33 * core + 0.28 * ribbon * vortex) * (0.65 + 0.35 * strainGate);
  } else { // spherical
    float sphere = exp(-2.8 * abs(radius - (0.68 + 0.12 * sin(h.phase * 2.0))));
    h.density = sphere * (0.50 + 0.50 * shell) + 0.15 * foldRings + 0.15 * core;
  }

  h.density *= u_density;
  return h;
}

vec3 cameraRay(vec2 uv, vec3 ro, vec3 ta, float zoom) {
  vec3 f = normalize(ta - ro);
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f));
  vec3 u = cross(f, r);
  return normalize(f * zoom + uv.x * r + uv.y * u);
}

vec3 tonemap(vec3 c) {
  c *= u_exposure;
  c = 1.0 - exp(-c);
  return pow(max(c, 0.0), vec3(0.454545));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / max(u_resolution.y, 1.0);
  float t = u_time * u_timeScale;

  vec2 m = (u_mouse / max(u_resolution, vec2(1.0))) * 2.0 - 1.0;
  float yaw = 0.28 * t + m.x * 0.65;
  float pitch = 0.22 + m.y * 0.35;

  vec3 ro = vec3(0.0, 0.0, 3.05);
  ro.xz *= rot(yaw);
  ro.yz *= rot(pitch * 0.45);
  vec3 ta = vec3(0.0);
  vec3 rd = cameraRay(uv, ro, ta, 1.65);

  vec3 acc = vec3(0.0);
  float alpha = 0.0;
  float depth = 0.0;
  int steps = clamp(u_raySteps, 8, 160);

  for (int i = 0; i < 160; i++) {
    if (i >= steps) break;
    float fi = float(i) / float(steps);
    float z = mix(0.0, 5.6, fi);
    vec3 p = ro + rd * z;
    p *= 0.82;

    // Mild kaleidoscopic fold in true 3D before 59D lifting.
    p.xy *= rot(0.12 * sin(t * 0.21) + u_fold * 0.08);
    p = mix(p, abs(fract(p + 0.5) - 0.5) * 2.0 - 0.55, clamp(u_fold * 0.18, 0.0, 0.55));

    HyperState h = field59(p, t);
    float d = clamp(h.density, 0.0, 1.5);
    float shade = clamp(0.38 + 0.48 * d + 0.20 * sin(h.phase + h.lagrangian), 0.0, 1.0);
    vec3 col = applyPalette(fract(shade + 0.08 * h.phase + 0.05 * length(h.projector)));
    col += 0.20 * normalize(abs(h.projector) + 0.001) * d;

    if (u_videoReady > 0.5 && u_videoMix > 0.001) {
      vec2 tuv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
      tuv += 0.035 * h.projector.xy + 0.012 * vec2(sin(h.phase * 2.0), cos(h.phase * 2.3));
      vec3 vid = texture(u_video, fract(tuv)).rgb;
      col = mix(col, col * (0.55 + 1.35 * vid) + 0.25 * vid, u_videoMix);
    }

    float a = (1.0 - alpha) * d * (0.018 + 0.045 * fi);
    acc += col * a;
    alpha += a;
    depth += z * a;
    if (alpha > 0.985) break;
  }

  vec3 bg = applyPalette(0.06 + 0.04 * sin(t * 0.1 + uv.x * 2.0)) * (0.025 + 0.035 * length(uv));
  vec3 color = mix(bg, acc, clamp(alpha, 0.0, 1.0));

  // Star/cosmic grain after accumulation.
  float star = smoothstep(0.997, 1.0, hash31(vec3(floor(gl_FragCoord.xy * 0.55), floor(t * 0.15)))) * (1.0 - clamp(alpha, 0.0, 1.0));
  color += star * vec3(0.7, 0.85, 1.0);
  color += 0.015 * sin(vec3(0.0, 2.0, 4.0) + hash31(vec3(gl_FragCoord.xy, t)) * TAU);

  fragColor = vec4(tonemap(color), 1.0);
}
