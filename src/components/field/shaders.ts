/**
 * Shaders for the AgentDaemon field. Positions, colours and opacity of the five forms are blended on the GPU by
 * `uW` (one weight per form). Each form adds its own quiet motion:
 *   horizon  — the terrain breathes;
 *   incident — a pulse runs along the fix branch and through the three sandbox checks;
 *   arbiter  — an evaluation scan sweeps across the projects, leaving read ones lit;
 *   gatehub  — the disc turns slowly and a ripple crosses the years;
 *   stratscope — the globe turns, pulses travel along its arcs and the orbital rings drift.
 * `uStep` lights the part of the current form that the selected step on the page talks about.
 */
export const fieldVertex = /* glsl */ `
uniform float uTime;
uniform float uW[6];
uniform float uSize;
uniform float uPixelRatio;
uniform float uHighlight;
uniform float uStep;
uniform float uIntensity;

attribute vec3 aP0;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute vec3 aP5;
attribute vec2 aScope;
attribute vec4 aTag;
attribute float aPath;
attribute float aGroup;
attribute float aRand;

varying vec3 vColor;
varying float vAlpha;

const vec3 BONE = vec3(0.86, 0.84, 0.80);
const vec3 GOLD = vec3(0.92, 0.74, 0.42);
const vec3 SIGNAL = vec3(1.0, 0.33, 0.20);
const vec3 CRIMSON = vec3(0.90, 0.24, 0.33);
const vec3 EMBER = vec3(1.0, 0.70, 0.46);
const vec3 PARCH = vec3(0.96, 0.89, 0.76);
const vec3 BURGUNDY = vec3(0.80, 0.27, 0.17);
const vec3 STEEL = vec3(0.66, 0.74, 0.84);
const vec3 BRASS = vec3(0.83, 0.69, 0.22);

vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
float near(float a, float b) { return 1.0 - step(0.5, abs(a - b)); }

void main() {
  float t = uTime;
  float stepOn = step(-0.5, uStep);
  float boost = 0.0;

  // ---- 0 horizon
  float ring = aTag.w;
  vec3 p0 = aP0;
  p0.y += (1.0 - step(0.3, ring)) * 0.26 * sin(p0.x * 0.21 + t * 0.45 + p0.z * 0.16);
  vec3 c0 = mix(BONE * 1.05, GOLD, ring);
  float a0 = mix(1.25, 1.1, ring) * (0.55 + 0.45 * sin(t * 0.8 + aRand * 6.28) * ring + 0.45 * (1.0 - ring));

  // ---- 1 ecosystem
  vec3 p1 = aP1;
  p1.y += 0.12 * sin(t * 0.6 + aGroup * 2.1);
  vec3 c1 = BONE;
  c1 = mix(c1, SIGNAL, near(aGroup, 1.0));
  c1 = mix(c1, CRIMSON, near(aGroup, 2.0));
  c1 = mix(c1, GOLD, near(aGroup, 3.0));
  c1 = mix(c1, STEEL, near(aGroup, 4.0));
  float picked = uHighlight > 0.5 ? (near(aGroup, uHighlight) + near(aGroup, 0.0) * 0.5) : 1.0;
  float a1 = (near(aGroup, 0.0) * 0.85 + (1.0 - near(aGroup, 0.0)) * 0.6) * mix(0.18, 1.0, picked);
  float b1 = uHighlight > 0.5 ? near(aGroup, uHighlight) : 0.0;

  // ---- 2 incident
  float role = aTag.x;
  vec3 p2 = aP2;
  float head = fract(t * 0.075);
  float pulse = exp(-pow((aPath - head) * 14.0, 2.0));
  vec3 c2 = BONE * 0.8;
  float a2 = 0.42;
  c2 = mix(c2, SIGNAL, near(role, 1.0));
  a2 = mix(a2, 0.75 + 0.25 * sin(t * 3.0), near(role, 1.0));
  c2 = mix(c2, mix(EMBER, vec3(1.0), pulse), near(role, 2.0));
  a2 = mix(a2, 0.55 + pulse * 0.45, near(role, 2.0));
  float checkLit = exp(-pow((aPath - head) * 9.0, 2.0));
  c2 = mix(c2, mix(GOLD * 0.8, vec3(1.0), checkLit), near(role, 3.0));
  a2 = mix(a2, 0.32 + checkLit * 0.6, near(role, 3.0));
  a2 = mix(a2, 0.10, near(role, 4.0));
  // selected step: 0 push check (main) 1 live error (fault) 2 fix (branch) 3 verify (sandbox) 4 pull request (merge)
  float stepRole = uStep < 3.5 ? uStep : 2.0;
  float inStep = near(role, stepRole) * (uStep > 3.5 ? step(0.78, aPath) : 1.0);
  float b2 = inStep * stepOn;
  a2 *= mix(1.0, mix(0.35, 1.6, inStep), stepOn);

  // ---- 3 arbiter
  float blk = aTag.y;
  vec3 p3 = aP3;
  float scan = mod(t * 2.1, 28.0) - 14.0;
  float read = smoothstep(scan + 0.6, scan - 0.6, p3.x);
  float atScan = exp(-pow((p3.x - scan) * 1.3, 2.0));
  vec3 c3 = mix(BONE * 0.55, CRIMSON, read);
  c3 = mix(c3, EMBER, atScan);
  float a3 = mix(0.26, 0.62, read) + atScan * 0.5;
  float floorA = 1.0 - step(-0.5, blk);
  c3 = mix(c3, CRIMSON * 0.6, floorA);
  a3 = mix(a3, 0.14, floorA);
  // selected stage: 0 ingest (all) 1 execute (scan) 2 evaluate (read) 3 verdict (front row)
  float front = step(4.0, p3.z) * (1.0 - floorA);
  float s3 = uStep < 0.5 ? (1.0 - floorA) : uStep < 1.5 ? atScan : uStep < 2.5 ? read * (1.0 - floorA) : front;
  float b3 = s3 * stepOn;
  c3 = mix(c3, GOLD, front * near(uStep, 3.0));
  a3 *= mix(1.0, mix(0.35, 1.5, s3), stepOn);

  // ---- 4 gatehub
  float d = aTag.z;
  vec3 p4 = rotY(aP4, t * 0.03);
  float isQ = step(-0.1, d);
  vec3 cq = d < 0.25 ? GOLD : d < 0.75 ? PARCH : BURGUNDY;
  float rr = length(aP4.xz);
  float ripple = exp(-pow((rr - (mod(t * 1.3, 11.0) + 1.5)) * 1.4, 2.0));
  vec3 c4 = mix(GOLD * 0.55, cq, isQ);
  c4 = mix(c4, vec3(1.0, 0.95, 0.86), ripple * isQ * 0.7);
  float a4 = mix(near(d, -1.0) * 0.6 + near(d, -0.5) * 0.45, 0.7, isQ) + ripple * 0.25 * isQ;
  // selected stage: 0 learn (structure) 1 practise (one topic sector at a time) 2 test (a handful of questions) 3 review (years)
  float ang = atan(aP4.z, aP4.x);
  float sector = exp(-pow(mod(ang - t * 0.5 + 3.1416, 6.2832) - 3.1416, 2.0) * 9.0);
  float s4 = uStep < 0.5 ? (1.0 - isQ) : uStep < 1.5 ? sector * isQ : uStep < 2.5 ? step(aRand, 0.035) * isQ : ripple * isQ;
  float b4 = s4 * stepOn;
  a4 *= mix(1.0, mix(0.3, 1.6, s4), stepOn);

  // ---- 5 stratscope
  float sr = aScope.x;
  vec3 p5 = rotY(aP5, t * 0.06);
  float isArc = near(sr, 1.0) + near(sr, 2.0) + near(sr, 4.0);
  float trace = exp(-pow((aScope.y - fract(t * 0.16 + aRand * 0.0)) * 10.0, 2.0)) * isArc;
  vec3 c5 = STEEL * 0.85;
  float a5 = 0.55;
  c5 = mix(c5, BRASS, isArc);
  a5 = mix(a5, 0.75 + trace * 0.5, isArc);
  c5 = mix(c5, mix(BRASS, vec3(1.0), 0.35), near(sr, 3.0));
  a5 = mix(a5, 0.85, near(sr, 3.0));
  c5 = mix(c5, STEEL, near(sr, 5.0));
  a5 = mix(a5, 0.3, near(sr, 5.0));
  c5 = mix(c5, vec3(1.0, 0.96, 0.85), trace * 0.6);
  // selected domain: 0 naval 1 air 2 land 3 missile (StratScope's four categories)
  float s5 = near(sr, uStep + 1.0);
  float b5 = s5 * stepOn;
  a5 *= mix(1.0, mix(0.3, 1.7, s5), stepOn);

  // ---- blend
  vec3 pos = aP0 * 0.0 + p0 * uW[0] + p1 * uW[1] + p2 * uW[2] + p3 * uW[3] + p4 * uW[4] + p5 * uW[5];
  float dominant = max(max(max(uW[0], uW[1]), max(uW[2], uW[3])), max(uW[4], uW[5]));
  float morph = 1.0 - dominant;
  vec3 dir = normalize(vec3(sin(aRand * 91.7), cos(aRand * 57.3), sin(aRand * 33.1 + 1.0)));
  pos += dir * morph * 2.4;

  vColor = c0 * uW[0] + c1 * uW[1] + c2 * uW[2] + c3 * uW[3] + c4 * uW[4] + c5 * uW[5];
  vAlpha = (a0 * uW[0] + a1 * uW[1] + a2 * uW[2] + a3 * uW[3] + a4 * uW[4] + a5 * uW[5]) * uIntensity * 1.8;
  boost = b1 * uW[1] + b2 * uW[2] + b3 * uW[3] + b4 * uW[4] + b5 * uW[5];

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  vAlpha *= smoothstep(90.0, 22.0, depth) * smoothstep(0.5, 3.0, depth);
  float size = uSize * (0.55 + aRand * 0.9) * (1.0 + boost * 0.9) * (1.0 + uW[0] * (0.35 + ring * 0.7));
  gl_PointSize = clamp(size * uPixelRatio * (88.0 / depth), 1.5, 26.0 * uPixelRatio);
}
`;

export const fieldFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  float alpha = a * vAlpha;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(vColor * alpha, alpha);
}
`;
