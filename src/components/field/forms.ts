/**
 * The AgentDaemon field: one set of points that takes five shapes as the visitor moves through the homepage.
 *
 *   0 horizon     the parent company: contour lines of a landscape and a standing ring
 *   1 ecosystem   the parent ring with the three products gathered around it
 *   2 incident    a commit graph: a fault on main, a fix branch through three sandbox checks, merged back
 *   3 arbiter     a grid of submitted projects swept by an evaluation scan
 *   4 gatehub     every real GATE CSE past question, one point each, placed by subject, year and difficulty
 *   5 stratscope  a wireframe globe with arcs at four altitudes (sea, air, land, missile) and two orbital rings
 *
 * Every function here is pure and deterministic (seeded), so the same count always gives the same shape and the
 * shapes can be unit-tested. Each form fills exactly `count` points.
 */

export const FORM_COUNT = 6;

export type FieldData = {
  count: number;
  /** five position arrays, xyz per point */
  forms: Float32Array[];
  /** per point: x incident role, y arbiter block (0..1, -1 floor), z gatehub role, w horizon role */
  tags: Float32Array;
  /** per point: position along the incident fix branch / main line, 0..1 */
  path: Float32Array;
  /** per point: ecosystem group, 0 parent · 1 Incident Agent · 2 Arbiter · 3 GATE HUB · 4 StratScope */
  group: Float32Array;
  /** per point: x StratScope role (see SS), y position along its arc, 0..1 */
  scope: Float32Array;
  /** per point: random 0..1 for size and twinkle variation */
  rand: Float32Array;
};

/** Incident roles (tags.x) */
export const INC = { main: 0, fault: 1, branch: 2, sandbox: 3, floor: 4 } as const;
/** GATE HUB roles (tags.z): 0 / 0.5 / 1 easy-moderate-hard question, -1 year ring, -0.5 subject spoke */
export const GH = { ring: -1, spoke: -0.5 } as const;

export type GateBank = {
  total: number;
  year0: number;
  subjects: { name: string; topicsPerChapter: number[] }[];
  /** base64: 5 bytes per question = subject, chapter, topic, year - year0, difficulty (0 e · 1 m · 2 h) */
  questions: string;
};

// ------------------------------------------------------------------ helpers

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise2(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function terrainHeight(x: number, z: number) {
  let h = 0, amp = 1, f = 0.07;
  for (let o = 0; o < 4; o++) {
    h += (noise2(x * f, z * f) - 0.5) * amp;
    amp *= 0.5;
    f *= 2.1;
  }
  // a shallow valley opens in the middle so the ring stands on open ground
  const valley = Math.exp(-(x * x) / 90) * 1.4;
  return h * 3.2 - valley - 2.2;
}

function split(count: number, parts: number[]) {
  const total = parts.reduce((a, b) => a + b, 0);
  const sizes = parts.map((p) => Math.floor((count * p) / total));
  sizes[0] += count - sizes.reduce((a, b) => a + b, 0);
  return sizes;
}

type Put = (i: number, x: number, y: number, z: number) => void;

function writer(arr: Float32Array): Put {
  return (i, x, y, z) => {
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  };
}

// ------------------------------------------------------------------ 0 horizon

export function horizonForm(count: number, out: Float32Array, tags: Float32Array, start = 0, scale = 1, seed = 11) {
  const r = rng(seed);
  const put = writer(out);
  const [terrainN, ringN] = split(count, [84, 16]);
  const lines = 38;
  const perLine = Math.max(1, Math.floor(terrainN / lines));
  for (let k = 0; k < terrainN; k++) {
    const line = Math.min(lines - 1, Math.floor(k / perLine));
    const z = -28 + (line / (lines - 1)) * 32;
    const x = -26 + r() * 52;
    const y = terrainHeight(x, z);
    put(start + k, x * scale, y * scale, z * scale);
    if (tags.length) tags[(start + k) * 4 + 3] = 0;
  }
  for (let k = 0; k < ringN; k++) {
    const i = start + terrainN + k;
    const outer = k % 5 !== 0;
    const radius = outer ? 6.6 : 4.4;
    const a = r() * Math.PI * 2;
    const j = (r() - 0.5) * (outer ? 0.12 : 0.22);
    put(i, (Math.cos(a) * (radius + j)) * scale, (Math.sin(a) * (radius + j) + 3.2) * scale, (-9 + (r() - 0.5) * 0.15) * scale);
    if (tags.length) tags[i * 4 + 3] = outer ? 1 : 0.6;
  }
}

// ------------------------------------------------------------------ 2 incident

function quadBezier(t: number, p0: number[], p1: number[], p2: number[]) {
  const u = 1 - t;
  return [0, 1, 2].map((k) => u * u * p0[k] + 2 * u * t * p1[k] + t * t * p2[k]);
}

/** The fix branch leaves main at the fault, rises, passes three sandbox checks and merges back further along. */
export function branchPoint(t: number): number[] {
  if (t < 0.5) return quadBezier(t * 2, [-5, 0, 0], [-3.5, 3.6, 0.4], [2, 3.4, 0.4]);
  return quadBezier((t - 0.5) * 2, [2, 3.4, 0.4], [7.5, 3.2, 0.4], [9, 0, 0]);
}
export const SANDBOX_T = [0.38, 0.52, 0.66];

export function incidentForm(
  count: number,
  out: Float32Array,
  tags: Float32Array,
  path: Float32Array,
  start = 0,
  scale = 1,
  seed = 23,
) {
  const r = rng(seed);
  const put = writer(out);
  const [mainN, faultN, branchN, boxN, floorN] = split(count, [34, 5, 26, 25, 10]);
  let i = start;
  const setTag = (role: number, p: number) => {
    if (tags.length) tags[i * 4] = role;
    if (path.length) path[i] = p;
  };
  for (let k = 0; k < mainN; k++, i++) {
    // main: a line of commits; points gather at a commit every 1.75 units
    const commit = r() < 0.55;
    let x = -15 + r() * 30;
    if (commit) x = Math.round(x / 1.75) * 1.75 + (r() - 0.5) * 0.18;
    const rad = commit ? 0.16 : 0.035;
    const a = r() * Math.PI * 2;
    put(i, x * scale, Math.cos(a) * rad * r() * scale, Math.sin(a) * rad * r() * scale);
    setTag(INC.main, (x + 15) / 30);
  }
  for (let k = 0; k < faultN; k++, i++) {
    const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), rad = 0.35 * Math.cbrt(r());
    put(i, (-5 + Math.sin(b) * Math.cos(a) * rad) * scale, Math.sin(b) * Math.sin(a) * rad * scale, Math.cos(b) * rad * scale);
    setTag(INC.fault, 0);
  }
  for (let k = 0; k < branchN; k++, i++) {
    const t = r();
    const p = branchPoint(t);
    const j = 0.05;
    put(i, (p[0] + (r() - 0.5) * j) * scale, (p[1] + (r() - 0.5) * j) * scale, (p[2] + (r() - 0.5) * j) * scale);
    setTag(INC.branch, t);
  }
  // three sandbox checks drawn as cube edges around the branch
  const edges: [number[], number[]][] = [];
  const s = 0.75;
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * s, y * s, z * s])));
  for (let a = 0; a < 8; a++)
    for (let b = a + 1; b < 8; b++) {
      const diff = [0, 1, 2].filter((k) => corners[a][k] !== corners[b][k]).length;
      if (diff === 1) edges.push([corners[a], corners[b]]);
    }
  for (let k = 0; k < boxN; k++, i++) {
    const box = k % 3;
    const c = branchPoint(SANDBOX_T[box]);
    const [p, q] = edges[Math.floor(r() * edges.length)];
    const t = r();
    put(
      i,
      (c[0] + p[0] + (q[0] - p[0]) * t) * scale,
      (c[1] + p[1] + (q[1] - p[1]) * t) * scale,
      (c[2] + p[2] + (q[2] - p[2]) * t) * scale,
    );
    setTag(INC.sandbox, SANDBOX_T[box]);
  }
  for (let k = 0; k < floorN; k++, i++) {
    const x = Math.round((-16 + r() * 32) / 2) * 2, z = -8 + r() * 14;
    put(i, x * scale, -2.6 * scale, z * scale);
    setTag(INC.floor, 0);
  }
}

// ------------------------------------------------------------------ 3 arbiter

export const ARBITER_GRID = { cols: 8, rows: 6, spacing: 2.6 };

export function arbiterForm(count: number, out: Float32Array, tags: Float32Array, start = 0, scale = 1, seed = 37) {
  const r = rng(seed);
  const put = writer(out);
  const { cols, rows, spacing } = ARBITER_GRID;
  const blocks = cols * rows;
  const [blockN, floorN] = split(count, [86, 14]);
  const heights = Array.from({ length: blocks }, () => 0.7 + r() * 2.4);
  const w = 0.55;
  for (let k = 0; k < blockN; k++) {
    const i = start + k;
    const b = k % blocks;
    const cx = (b % cols - (cols - 1) / 2) * spacing;
    const cz = (Math.floor(b / cols) - (rows - 1) / 2) * spacing;
    const h = heights[b];
    // points on the surface of each project block
    const face = Math.floor(r() * 5);
    let x = (r() * 2 - 1) * w, y = r() * h, z = (r() * 2 - 1) * w;
    if (face === 0) y = h;
    else if (face === 1) x = w;
    else if (face === 2) x = -w;
    else if (face === 3) z = w;
    else z = -w;
    put(i, (cx + x) * scale, (y - 1.4) * scale, (cz + z) * scale);
    if (tags.length) tags[i * 4 + 1] = b / (blocks - 1);
  }
  for (let k = 0; k < floorN; k++) {
    const i = start + blockN + k;
    const along = r() < 0.5;
    const line = Math.floor(r() * (along ? rows + 1 : cols + 1));
    const t = r();
    const x = along ? (t - 0.5) * cols * spacing : (line - cols / 2) * spacing;
    const z = along ? (line - rows / 2) * spacing : (t - 0.5) * rows * spacing;
    put(i, x * scale, -1.42 * scale, z * scale);
    if (tags.length) tags[i * 4 + 1] = -1;
  }
}

// ------------------------------------------------------------------ 4 gatehub

export function decodeBank(bank: GateBank): Uint8Array {
  if (typeof atob === "function") {
    const s = atob(bank.questions);
    const out = new Uint8Array(s.length);
    for (let k = 0; k < s.length; k++) out[k] = s.charCodeAt(k);
    return out;
  }
  return Uint8Array.from(Buffer.from(bank.questions, "base64"));
}

/**
 * GATE HUB's question bank as a disc. Every topic owns a narrow slice of the circle (topics of one subject sit
 * together, with a small gap between subjects); a question's distance from the centre is its year (1987 inside,
 * 2026 outside) and its height is its difficulty. Year rings and subject spokes are drawn with the remaining points.
 */
export function gatehubForm(count: number, out: Float32Array, tags: Float32Array, bank: GateBank, start = 0, scale = 1, seed = 41) {
  const r = rng(seed);
  const put = writer(out);
  const q = decodeBank(bank);
  const total = Math.floor(q.length / 5);
  const span = 2026 - bank.year0;
  // global topic slot for every (subject, chapter, topic), with a gap after each subject
  const gap = 1.6;
  const slotOf: number[][][] = [];
  const subjectStart: number[] = [];
  let slot = 0;
  bank.subjects.forEach((s, si) => {
    subjectStart[si] = slot;
    slotOf[si] = s.topicsPerChapter.map((n) => Array.from({ length: n }, () => slot++));
    slot += gap;
  });
  const slots = slot;
  const R0 = 2.2, R1 = 10.4;
  // Large counts give each question up to three points; small counts sample the whole bank evenly,
  // so every subject is always present.
  const perQuestion = Math.max(1, Math.min(3, Math.floor((count * 0.72) / Math.max(1, total))));
  const questionPoints = count * 0.72 >= total ? total * perQuestion : Math.floor(count * 0.8);
  for (let k = 0; k < questionPoints; k++) {
    const qi = Math.min(total - 1, Math.floor((k * total) / questionPoints));
    const o = qi * 5;
    const [si, ci, ti, yy, d] = [q[o], q[o + 1], q[o + 2], q[o + 3], q[o + 4]];
    const sl = slotOf[si]?.[ci]?.[ti] ?? 0;
    const a = ((sl + 0.15 + r() * 0.7) / slots) * Math.PI * 2;
    const rad = R0 + (yy / span) * (R1 - R0) + (r() - 0.5) * 0.12;
    const y = (d - 1) * 0.6 + (r() - 0.5) * 0.16;
    const i = start + k;
    put(i, Math.cos(a) * rad * scale, y * scale, Math.sin(a) * rad * scale);
    if (tags.length) tags[i * 4 + 2] = d / 2;
  }
  const rest = count - questionPoints;
  const rings = [1990, 2000, 2010, 2020, 2026];
  for (let k = 0; k < rest; k++) {
    const i = start + questionPoints + k;
    if (k % 3 !== 0) {
      const yr = rings[k % rings.length];
      const rad = R0 + ((yr - bank.year0) / span) * (R1 - R0);
      const a = r() * Math.PI * 2;
      put(i, Math.cos(a) * rad * scale, -1.05 * scale, Math.sin(a) * rad * scale);
      if (tags.length) tags[i * 4 + 2] = GH.ring;
    } else {
      const si = Math.floor(r() * bank.subjects.length);
      const a = ((subjectStart[si] - gap / 2) / slots) * Math.PI * 2;
      const rad = R0 - 0.4 + r() * (R1 - R0 + 0.8);
      put(i, Math.cos(a) * rad * scale, -1.05 * scale, Math.sin(a) * rad * scale);
      if (tags.length) tags[i * 4 + 2] = GH.spoke;
    }
  }
}

// ------------------------------------------------------------------ 5 stratscope

/** StratScope roles (scope.x). Domains follow its four categories; orbits stand for space systems. */
export const SS = { graticule: 0, naval: 1, air: 2, land: 3, missile: 4, orbit: 5 } as const;
export const GLOBE_R = 5.2;

function sphere(lat: number, lon: number, r: number) {
  return [r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(lon)];
}

/** A point on the great-circle arc from a to b (unit vectors), lifted `h * sin(pi t)` above the surface. */
function arcPoint(a: number[], b: number[], t: number, h: number) {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot) || 1e-6;
  const s0 = Math.sin((1 - t) * om) / Math.sin(om), s1 = Math.sin(t * om) / Math.sin(om);
  const v = [0, 1, 2].map((k) => s0 * a[k] + s1 * b[k]);
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  const r = GLOBE_R + h * Math.sin(Math.PI * t);
  return v.map((x) => (x / len) * r);
}

/**
 * StratScope as a globe. The arcs and nodes are seeded at random: they stand for the publication's four domains
 * and are not real places, routes or bases.
 */
export function stratscopeForm(count: number, out: Float32Array, scope: Float32Array, start = 0, scale = 1, seed = 83) {
  const r = rng(seed);
  const put = writer(out);
  const [gridN, navalN, airN, landN, missileN, orbitN] = split(count, [42, 14, 13, 9, 13, 9]);
  let i = start;
  const set = (role: number, t: number) => {
    if (scope.length) {
      scope[i * 2] = role;
      scope[i * 2 + 1] = t;
    }
  };
  const unit = (lat: number, lon: number) => sphere(lat, lon, 1);
  // graticule: parallels every 20 degrees and meridians every 20 degrees
  for (let k = 0; k < gridN; k++, i++) {
    const along = r();
    if (k % 2 === 0) {
      const lat = ((Math.floor(r() * 8) - 3.5) * 20 * Math.PI) / 180;
      const p = sphere(lat, along * Math.PI * 2, GLOBE_R);
      put(i, p[0] * scale, p[1] * scale, p[2] * scale);
    } else {
      const lon = (Math.floor(r() * 18) * 20 * Math.PI) / 180;
      const p = sphere((along - 0.5) * Math.PI * 0.96, lon, GLOBE_R);
      put(i, p[0] * scale, p[1] * scale, p[2] * scale);
    }
    set(SS.graticule, along);
  }
  const arcs = (n: number, role: number, routes: number, h: number, band: number) => {
    const ends = Array.from({ length: routes }, () => {
      const a = unit((r() - 0.5) * band, r() * Math.PI * 2);
      const b = unit((r() - 0.5) * band, r() * Math.PI * 2);
      return [a, b];
    });
    for (let k = 0; k < n; k++, i++) {
      const [a, b] = ends[k % routes];
      const t = r();
      const p = arcPoint(a, b, t, h);
      put(i, p[0] * scale, p[1] * scale, p[2] * scale);
      set(role, t);
    }
  };
  arcs(navalN, SS.naval, 7, 0.18, 1.2);
  arcs(airN, SS.air, 7, 1.3, 2.0);
  // land: small rings of points on the surface
  const sites = Array.from({ length: 10 }, () => [(r() - 0.5) * 1.9, r() * Math.PI * 2]);
  for (let k = 0; k < landN; k++, i++) {
    const [lat, lon] = sites[k % sites.length];
    const a = r() * Math.PI * 2, rad = 0.06 + 0.04 * (k % 2);
    const p = sphere(lat + Math.sin(a) * rad, lon + Math.cos(a) * rad / Math.max(0.3, Math.cos(lat)), GLOBE_R + 0.04);
    put(i, p[0] * scale, p[1] * scale, p[2] * scale);
    set(SS.land, (k % sites.length) / sites.length);
  }
  arcs(missileN, SS.missile, 6, 3.2, 1.6);
  // two inclined orbital rings
  for (let k = 0; k < orbitN; k++, i++) {
    const ring = k % 2, a = r() * Math.PI * 2, rad = ring ? 7.0 : 6.4, tilt = ring ? -0.5 : 0.42;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    put(i, x * scale, (z * Math.sin(tilt)) * scale, (z * Math.cos(tilt)) * scale);
    set(SS.orbit, a / (Math.PI * 2));
  }
}

// ------------------------------------------------------------------ 1 ecosystem

export const ECO_CENTRES = [
  [0, 0, 0],
  [-6.6, 0, 1.4],
  [-2.8, 0, -6.2],
  [3.0, 0, -6.2],
  [6.8, 0, 1.4],
];

export function ecosystemForm(count: number, out: Float32Array, group: Float32Array, bank: GateBank, seed = 53) {
  const r = rng(seed);
  const [parentN, incN, arbN, gateN, scopeN] = split(count, [14, 21, 21, 22, 22]);
  const tmp = (n: number) => new Float32Array(n * 3);
  const none = new Float32Array(0);
  const put = writer(out);
  let i = 0;
  // parent: a level ring with three spokes reaching towards the products
  for (let k = 0; k < parentN; k++, i++) {
    if (k % 4 !== 0) {
      const a = r() * Math.PI * 2, rad = 2.3 + (r() - 0.5) * 0.08;
      put(i, Math.cos(a) * rad, (r() - 0.5) * 0.06, Math.sin(a) * rad);
    } else {
      const c = ECO_CENTRES[1 + (k % 4)];
      const t = 0.42 + r() * 0.5;
      put(i, c[0] * t, 0, c[2] * t);
    }
    group[i] = 0;
  }
  const place = (n: number, g: number, fill: (a: Float32Array) => void) => {
    const a = tmp(n);
    fill(a);
    const c = ECO_CENTRES[g];
    for (let k = 0; k < n; k++, i++) {
      put(i, a[k * 3] + c[0], a[k * 3 + 1] + c[1], a[k * 3 + 2] + c[2]);
      group[i] = g;
    }
  };
  place(incN, 1, (a) => incidentForm(incN, a, none, none, 0, 0.17, 61));
  place(arbN, 2, (a) => arbiterForm(arbN, a, none, 0, 0.22, 67));
  place(gateN, 3, (a) => gatehubForm(gateN, a, none, bank, 0, 0.27, 71));
  place(scopeN, 4, (a) => stratscopeForm(scopeN, a, none, 0, 0.36, 73));
}

// ------------------------------------------------------------------ all together

export function buildField(count: number, bank: GateBank): FieldData {
  const forms = Array.from({ length: FORM_COUNT }, () => new Float32Array(count * 3));
  const tags = new Float32Array(count * 4);
  const path = new Float32Array(count);
  const group = new Float32Array(count);
  const scope = new Float32Array(count * 2);
  const rand = new Float32Array(count);
  const r = rng(97);
  for (let k = 0; k < count; k++) {
    rand[k] = r();
    tags[k * 4 + 1] = -1;
    tags[k * 4 + 2] = GH.ring;
  }
  horizonForm(count, forms[0], tags);
  ecosystemForm(count, forms[1], group, bank);
  incidentForm(count, forms[2], tags, path);
  arbiterForm(count, forms[3], tags);
  gatehubForm(count, forms[4], tags, bank);
  stratscopeForm(count, forms[5], scope);
  return { count, forms, tags, path, group, scope, rand };
}
