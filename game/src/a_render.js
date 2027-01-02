// ===== A. Renderer, palette, materials, models =====
const HEADLESS = !!window.__HEADLESS;
if (typeof THREE === 'undefined') { // the CDN script failed (offline, blocked): say so instead of "Weaving the Net…" forever
  const m = document.getElementById('loading');
  if (m) m.textContent = 'The 3D engine (three.js) could not load. Check your connection and reload the page.';
  throw new Error('three.js did not load');
}
const TAU = Math.PI * 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Vivid toon palettes. tones: 0 highlight .. 5 deepest on light worlds; on dark worlds 0 is deepest, 5 brightest.
// sky = background top, ground = floor, glow = emissive accents, hemi = [sky light, ground light].
const PALETTES = {
  saffron: { dark: 0, bg: 0x9fdcf5, sky2: 0xfff1c9, fog: 0xcdeef8, ground: 0xf5dfa6, grid: 0xe0b96a, ink: 0x2b2350, faint: 0xd9c08a,
    tones: [0xfffbea, 0xffc94d, 0x2ec4b6, 0xef476f, 0x3a3d98, 0x1d1a39], glow: 0xffb703, hemi: [0xffffff, 0xf1c27d] },
  lotus: { dark: 0, bg: 0xffd0df, sky2: 0xfff6e8, fog: 0xffe6ee, ground: 0xbfeccb, grid: 0x86cfa0, ink: 0x2b2147, faint: 0x9fd8b2,
    tones: [0xffffff, 0xffb3c6, 0x52b788, 0xff5d8f, 0x2d6a4f, 0x1b263b], glow: 0xff5d8f, hemi: [0xfff0f6, 0xa7e8bd] },
  peacock: { dark: 0, bg: 0x9ee7f2, sky2: 0xe9fff5, fog: 0xc9f3f5, ground: 0xb4e6c7, grid: 0x6fc7a0, ink: 0x0b2240, faint: 0x8fd3b6,
    tones: [0xf8fff4, 0x06d6a0, 0x118ab2, 0xffd23f, 0x073b4c, 0x0b132b], glow: 0x06d6a0, hemi: [0xf2fffb, 0x9be3c3] },
  sunset: { dark: 0, bg: 0xffb38a, sky2: 0xffe7a8, fog: 0xffd8b0, ground: 0xffe3b8, grid: 0xf2b275, ink: 0x2a1146, faint: 0xf0c08e,
    tones: [0xfffcf2, 0xffb703, 0xfb8500, 0x8338ec, 0x3a0ca3, 0x1b1033], glow: 0xfb8500, hemi: [0xfff3e0, 0xffc58a] },
  monsoon: { dark: 0, bg: 0x8fd3ec, sky2: 0xe3f8ff, fog: 0xbfe6f3, ground: 0xc9f0d6, grid: 0x88cfae, ink: 0x0a1f4d, faint: 0x9ad8bd,
    tones: [0xffffff, 0x90e0ef, 0x00b4d8, 0xf72585, 0x023e8a, 0x03045e], glow: 0xf72585, hemi: [0xf0fbff, 0xa9e6c6] },
  firefly: { dark: 1, bg: 0x120c2a, sky2: 0x2a1460, fog: 0x1a1240, ground: 0x231a4f, grid: 0x4b3a9a, ink: 0xb9a8ff, faint: 0x3a2f6b,
    tones: [0x2a1f55, 0x3d2e7c, 0x6c4ad8, 0x20c5d6, 0xff5d8f, 0xffe9a8], glow: 0x20c5d6, hemi: [0x8a7dff, 0x2a1f55] },
  river: { dark: 1, bg: 0x061a2b, sky2: 0x0f3b5a, fog: 0x0a2740, ground: 0x0e2f47, grid: 0x1f6f8b, ink: 0x8ff7d0, faint: 0x1d4c66,
    tones: [0x103a55, 0x14506e, 0x1f8a70, 0x3ddc97, 0xff6b6b, 0xffd23f], glow: 0x3ddc97, hemi: [0x7fd6ff, 0x0e2f47] },
  ember: { dark: 1, bg: 0x1a0b10, sky2: 0x4a1622, fog: 0x2a1016, ground: 0x2e1414, grid: 0x7a2e22, ink: 0xffc39a, faint: 0x5a2420,
    tones: [0x3a1a14, 0x5c2418, 0xb8451f, 0xff8c42, 0xffd166, 0xfff1c1], glow: 0xff8c42, hemi: [0xffb38a, 0x3a1a14] },
  // dark-mode worlds: night skies with glowing jewels
  aurora: { dark: 1, bg: 0x071a24, sky2: 0x0d3a3f, fog: 0x0b2730, ground: 0x10303a, grid: 0x2a8f86, ink: 0xa8ffe4, faint: 0x153f47,
    tones: [0x123642, 0x1a4b58, 0x2a9d8f, 0x7cf5c4, 0xff7ab8, 0xf4fff8], glow: 0x7cf5c4, hemi: [0x9ff2ff, 0x10303a] },
  midnight: { dark: 1, bg: 0x0a0f2c, sky2: 0x1b2a6b, fog: 0x121a45, ground: 0x18204f, grid: 0x3c4fb0, ink: 0xffe08a, faint: 0x252f66,
    tones: [0x1d2659, 0x2a3578, 0x4a5ee0, 0x8fb3ff, 0xffc94d, 0xfff6d8], glow: 0xffc94d, hemi: [0xaab8ff, 0x18204f] },
  plum: { dark: 1, bg: 0x1c0d26, sky2: 0x4a1d55, fog: 0x2b1338, ground: 0x2d1840, grid: 0x8a3fa0, ink: 0xffd0e6, faint: 0x3c2150,
    tones: [0x35204a, 0x4a2b63, 0x9b4dca, 0xff8fab, 0xffcf7a, 0xfff0f6], glow: 0xff8fab, hemi: [0xffb3d9, 0x2d1840] }
};
PALETTES.light = PALETTES.saffron; PALETTES.dark = PALETTES.firefly;
const LIGHT_SET = ['saffron', 'lotus', 'peacock', 'sunset', 'monsoon'], DARK_SET = ['firefly', 'river', 'ember'];
const NIGHT_SET = ['aurora', 'midnight', 'plum', 'firefly', 'river', 'ember'];
let UI_DARK = false; // set by the Theme setting: dark mode gives every level a night palette
function paletteFor(L) {
  const id = (L && L.id) || 1;
  if (UI_DARK) return NIGHT_SET[id % NIGHT_SET.length];
  if (L && L.palette && PALETTES[L.palette]) return L.palette;
  return (L && L.theme === 'dark') ? DARK_SET[id % DARK_SET.length] : LIGHT_SET[id % LIGHT_SET.length];
}
const SKIN = 0xe8b07a;
let PAL = PALETTES.light;

const canvas = document.getElementById('c');
let renderer = null;
if (!HEADLESS) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  } catch (e) {
    renderer = null;
    const m = document.getElementById('loading');
    if (m) m.textContent = 'This game needs WebGL (3D graphics). Please try a recent Chrome, Edge, Firefox or Safari with hardware acceleration on.';
    throw e;
  }
}
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 400);
function resize() {
  const w = window.innerWidth || 1280, h = window.innerHeight || 720;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (renderer) renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);

// toon gradient (3 bands) for the ink-wash look
const gradTex = (() => {
  const data = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(data, 3, 1, THREE.LuminanceFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
let MATS = {}, EDGE_MAT = null, EDGE_FAINT = null;
function skyTexture(P) {
  if (HEADLESS || !document.createElement('canvas').getContext) return new THREE.Color(P.bg);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'); if (!x) return new THREE.Color(P.bg);
  const g = x.createLinearGradient(0, 0, 0, 256);
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  g.addColorStop(0, hex(P.bg)); g.addColorStop(0.62, hex(P.sky2)); g.addColorStop(1, hex(P.fog));
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); return t;
}
function setPalette(theme) {
  PAL = PALETTES[theme] || PALETTES.light;
  PAL.name = theme;
  Object.values(MATS).forEach(m => m.dispose());
  MATS = {};
  EDGE_MAT = new THREE.LineBasicMaterial({ color: PAL.ink });
  EDGE_FAINT = new THREE.LineBasicMaterial({ color: PAL.faint });
  scene.background = skyTexture(PAL);
  scene.fog = new THREE.Fog(PAL.fog, 30, 110);
}
function mat(tone, extra) {
  const key = tone + (extra ? JSON.stringify(extra) : '');
  if (!MATS[key]) {
    const col = tone === 'glow' ? PAL.glow : typeof tone === 'number' && tone < 10 ? PAL.tones[tone] : tone;
    const em = (extra && extra.glow) || tone === 'glow' ? { emissive: col, emissiveIntensity: (extra && extra.glow) || 0.6 } : {};
    MATS[key] = extra && extra.basic
      ? new THREE.MeshBasicMaterial(Object.assign({ color: col }, extra.opts || {}))
      : new THREE.MeshToonMaterial(Object.assign({ color: col, gradientMap: gradTex }, em, (extra && extra.opts) || {}));
  }
  return MATS[key];
}
const GEO = {};
function geo(key, make) { return GEO[key] || (GEO[key] = make()); }
const EDGE_GEO = new Map();
// mesh with ink outline
function ink(geometry, tone, pos, rot, scl, noEdge) {
  const m = new THREE.Mesh(geometry, mat(tone));
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  if (scl) (typeof scl === 'number') ? m.scale.setScalar(scl) : m.scale.set(scl[0], scl[1], scl[2]);
  if (!noEdge) {
    let eg = EDGE_GEO.get(geometry);
    if (!eg) { eg = new THREE.EdgesGeometry(geometry, 28); EDGE_GEO.set(geometry, eg); }
    m.add(new THREE.LineSegments(eg, EDGE_MAT));
  }
  return m;
}
const G = {
  box: (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)),
  cyl: (rt, rb, h, s) => geo(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s || 10)),
  cone: (r, h, s) => geo(`k${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s || 8)),
  sph: (r, w, h) => geo(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w || 10, h || 8)),
  oct: r => geo(`o${r}`, () => new THREE.OctahedronGeometry(r, 0)),
  ico: (r, d) => geo(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d || 0)),
  tor: (r, t, rs, ts) => geo(`t${r},${t},${rs},${ts}`, () => new THREE.TorusGeometry(r, t, rs || 6, ts || 18)),
  dod: r => geo(`d${r}`, () => new THREE.DodecahedronGeometry(r, 0))
};
function grp(...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; }

// --- people (npc + avatar share parts) ---
function personBody(o) {
  // o: {robe, skin, head:'round'|'hood'|'turban'|'cone'|'mask'|'owl'|'monkey'|'box'|'crown', h}
  const h = o.h || 1;
  const g = new THREE.Group();
  const robe = o.robe != null ? o.robe : 2, skin = o.skin != null ? o.skin : SKIN;
  const shape = o.shape || 'robe';
  if (shape === 'robe') g.add(ink(G.cone(0.55, 1.25, 10), robe, [0, 0.62, 0]));
  else if (shape === 'skirt') { g.add(ink(G.cyl(0.18, 0.7, 0.9, 12), robe, [0, 0.45, 0])); g.add(ink(G.cyl(0.22, 0.26, 0.5, 8), robe, [0, 1.05, 0])); }
  else if (shape === 'box') { g.add(ink(G.box(0.8, 0.9, 0.55), robe, [0, 0.85, 0])); g.add(ink(G.box(0.22, 0.45, 0.22), 4, [-0.22, 0.22, 0])); g.add(ink(G.box(0.22, 0.45, 0.22), 4, [0.22, 0.22, 0])); }
  else if (shape === 'stone') { g.add(ink(G.dod(0.55), robe, [0, 0.75, 0], [0.3, 0.4, 0])); g.add(ink(G.dod(0.25), robe, [-0.25, 0.18, 0])); g.add(ink(G.dod(0.25), robe, [0.25, 0.18, 0])); }
  else if (shape === 'small') g.add(ink(G.cone(0.42, 0.95, 10), robe, [0, 0.48, 0]));
  const top = shape === 'small' ? 1.05 : shape === 'box' ? 1.45 : 1.42;
  // arms
  if (shape !== 'stone') {
    const ay = top - 0.32;
    g.add(ink(G.cyl(0.07, 0.09, 0.6, 6), robe, [-0.42, ay - 0.15, 0], [0, 0, 0.35]));
    g.add(ink(G.cyl(0.07, 0.09, 0.6, 6), robe, [0.42, ay - 0.15, 0], [0, 0, -0.35]));
  }
  const hr = shape === 'small' ? 0.26 : 0.3;
  const hy = top + hr * 0.8;
  const head = o.head || 'round';
  const H = new THREE.Group(); H.position.y = hy; g.add(H);
  if (head === 'box') H.add(ink(G.box(0.55, 0.45, 0.5), skin, [0, 0, 0]));
  else if (head === 'owl') { H.add(ink(G.sph(0.36, 10, 8), skin, [0, 0, 0])); H.add(ink(G.cone(0.1, 0.25, 4), robe, [-0.2, 0.32, 0])); H.add(ink(G.cone(0.1, 0.25, 4), robe, [0.2, 0.32, 0])); H.add(ink(G.cone(0.06, 0.16, 4), 4, [0, -0.05, -0.36], [-Math.PI / 2, 0, 0])); }
  else H.add(ink(G.sph(hr, 12, 10), skin, [0, 0, 0]));
  // eyes (face looks toward -z, i.e. forward)
  const eyeT = 0x1d1a39;
  if (head !== 'mask') {
    const ey = head === 'box' ? 0.02 : 0.04, ez = head === 'box' ? -0.26 : -hr * 0.9;
    const es = head === 'owl' ? 0.1 : 0.045;
    if (head === 'owl') { H.add(ink(G.sph(0.12, 8, 6), 0, [-0.13, ey, -0.27], null, null, false)); H.add(ink(G.sph(0.12, 8, 6), 0, [0.13, ey, -0.27])); }
    H.add(new THREE.Mesh(G.sph(es, 6, 4), mat(eyeT)).translateX(-0.11).translateY(ey).translateZ(ez - (head === 'owl' ? 0.07 : 0)));
    H.add(new THREE.Mesh(G.sph(es, 6, 4), mat(eyeT)).translateX(0.11).translateY(ey).translateZ(ez - (head === 'owl' ? 0.07 : 0)));
  }
  if (head === 'hood') H.add(ink(G.cone(0.42, 0.7, 10), robe, [0, 0.12, 0.05]));
  if (head === 'turban') { H.add(ink(G.tor(0.26, 0.11, 6, 14), 0, [0, 0.16, 0], [Math.PI / 2, 0, 0])); H.add(ink(G.sph(0.22, 8, 6), 0, [0, 0.24, 0])); }
  if (head === 'cone') H.add(ink(G.cone(0.55, 0.35, 12), 1, [0, 0.3, 0]));
  if (head === 'crown') { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.35; H.add(ink(G.cone(0.05, 0.4, 4), 4, [Math.sin(a) * 0.25, 0.4, Math.cos(a) * 0.1 + 0.12], [0, 0, -a])); } }
  if (head === 'mask') { H.add(ink(G.box(0.5, 0.5, 0.08), 0, [0, 0, -0.3])); H.add(new THREE.Mesh(G.box(0.12, 0.04, 0.02), mat(5)).translateX(-0.12).translateZ(-0.35)); H.add(new THREE.Mesh(G.box(0.12, 0.04, 0.02), mat(5)).translateX(0.12).translateZ(-0.35)); H.add(ink(G.cone(0.42, 0.7, 10), 5, [0, 0.12, 0.08])); }
  if (head === 'monkey') { H.add(ink(G.sph(0.12, 6, 5), skin, [-0.32, 0.05, 0])); H.add(ink(G.sph(0.12, 6, 5), skin, [0.32, 0.05, 0])); H.add(ink(G.sph(0.17, 8, 6), 0, [0, -0.08, -0.2])); g.add(ink(G.tor(0.35, 0.05, 5, 12, Math.PI), robe, [0, 0.6, 0.45], [0, Math.PI / 2, 0])); }
  if (head === 'elderbeard') { H.add(ink(G.cone(0.18, 0.5, 6), 0, [0, -0.35, -0.18], [Math.PI, 0, 0])); }
  g.userData.headY = hy + 0.6;
  g.userData.head = H;
  return g;
}
const NPC_LOOK = {
  sage: { robe: 1, head: 'elderbeard', shape: 'robe' }, elder: { robe: 3, head: 'elderbeard' }, guard: { robe: 4, head: 'cone', shape: 'box' },
  merchant: { robe: 2, head: 'turban' }, child: { robe: 1, head: 'round', shape: 'small' }, monk: { robe: 3, head: 'round' },
  scribe: { robe: 2, head: 'hood' }, spirit: { robe: 0, head: 'round', shape: 'skirt' }, masked: { robe: 5, head: 'mask' }, fisher: { robe: 3, head: 'cone' }
};
function makeNPC(model) {
  if (model === 'serpent') return makeSerpent(1);
  const look = NPC_LOOK[model] || NPC_LOOK.monk;
  const g = personBody(look);
  if (model === 'spirit') g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.75; } });
  if (model === 'sage') g.add(ink(G.cyl(0.04, 0.04, 2, 6), 4, [0.55, 1, -0.1]));
  if (model === 'guard') g.add(ink(G.cyl(0.03, 0.03, 2.4, 5), 4, [0.6, 1.2, 0]), ink(G.cone(0.08, 0.3, 4), 5, [0.6, 2.5, 0]));
  return g;
}
function makeSerpent(s) {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = i * 0.8, r = 1.6 - i * 0.08;
    g.add(ink(G.sph(0.55 - i * 0.025, 10, 8), i % 2 ? 4 : 3, [Math.cos(a) * r, 0.45 + i * 0.12, Math.sin(a) * r]));
  }
  const neck = new THREE.Group(); neck.position.set(0, 1.4, 0); g.add(neck);
  for (let i = 0; i < 5; i++) neck.add(ink(G.sph(0.42 - i * 0.02, 10, 8), 4, [0, i * 0.42, -i * 0.12]));
  const head = new THREE.Group(); head.position.set(0, 2.3, -0.7); neck.add(head);
  head.add(ink(G.box(0.9, 0.5, 1.1), 4, [0, 0, -0.2]));
  head.add(ink(G.cone(0.8, 0.9, 6), 3, [0, 0.35, 0.2], [0.4, 0, 0]));
  head.add(new THREE.Mesh(G.sph(0.09, 6, 4), mat(0, { basic: 1 })).translateX(-0.3).translateY(0.12).translateZ(-0.6));
  head.add(new THREE.Mesh(G.sph(0.09, 6, 4), mat(0, { basic: 1 })).translateX(0.3).translateY(0.12).translateZ(-0.6));
  g.scale.setScalar(s || 1);
  g.userData.headY = 4.3 * (s || 1);
  g.userData.neck = neck;
  return g;
}

// --- objects ---
function jewel(scale, tone) {
  const g = new THREE.Group();
  const j = new THREE.Mesh(G.oct(0.5), mat(tone == null ? 'glow' : tone, { glow: 0.55 })); j.position.set(0, 1.6, 0); j.scale.set(0.9, 1.3, 0.9); j.add(new THREE.LineSegments(new THREE.EdgesGeometry(G.oct(0.5)), EDGE_MAT));
  g.add(ink(G.cyl(0.35, 0.5, 0.8, 6), 3, [0, 0.4, 0]));
  g.add(j); g.userData.spin = j; g.userData.headY = 2.6;
  g.scale.setScalar(scale || 1);
  return g;
}
function deviceBox(w, h, d, lights) {
  const g = new THREE.Group();
  g.add(ink(G.box(w, h, d), 2, [0, h / 2 + 0.3, 0]));
  g.add(ink(G.box(w + 0.15, 0.3, d + 0.15), 4, [0, 0.15, 0]));
  const L = [];
  for (let i = 0; i < lights; i++) {
    const m = new THREE.Mesh(G.box(0.12, 0.08, 0.04), mat(5)); m.position.set(-w / 2 + 0.25 + i * ((w - 0.5) / Math.max(1, lights - 1)), h + 0.1, -d / 2 - 0.02); g.add(m); L.push(m);
  }
  g.userData.lights = L;
  return g;
}
function makeModel(name) {
  let g;
  switch (name) {
    case 'jewel': g = jewel(1); break;
    case 'crystal': g = new THREE.Group(); [[0, 0, 1.2], [0.4, 0.2, 0.8], [-0.35, 0.1, 0.9]].forEach(([x, z, h], i) => g.add(ink(G.cone(0.25, h * 1.6, 5), i ? 3 : 'glow', [x, h * 0.8, z], [x * 0.4, 0, -x * 0.5]))); break;
    case 'pillar': g = grp(ink(G.cyl(0.45, 0.5, 4, 10), 1, [0, 2, 0]), ink(G.box(1.2, 0.3, 1.2), 2, [0, 0.15, 0]), ink(G.box(1.2, 0.3, 1.2), 2, [0, 4.1, 0])); break;
    case 'tree': g = grp(ink(G.cyl(0.18, 0.28, 2, 6), 4, [0, 1, 0]), ink(G.ico(1.2, 0), 2, [0, 2.6, 0]), ink(G.ico(0.8, 0), 1, [0.5, 3.4, 0.2])); break;
    case 'palm': { g = grp(ink(G.cyl(0.12, 0.2, 3.4, 6), 3, [0, 1.7, 0], [0, 0, 0.08])); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(ink(G.box(1.6, 0.05, 0.35), 2, [Math.cos(a) * 0.8, 3.3, Math.sin(a) * 0.8], [0, -a, -0.4])); } break; }
    case 'rock': g = grp(ink(G.dod(0.9), 2, [0, 0.5, 0], [0.4, 0.8, 0.2], [1.3, 0.8, 1])); break;
    case 'ruin': g = grp(ink(G.box(3, 0.4, 3), 2, [0, 0.2, 0]), ink(G.cyl(0.35, 0.4, 2.6, 8), 1, [-1, 1.5, -1]), ink(G.cyl(0.35, 0.4, 1.4, 8), 1, [1, 0.9, -1], [0, 0, 0.1]), ink(G.box(1, 0.5, 0.6), 3, [0.8, 0.6, 1], [0, 0.5, 0.3])); break;
    case 'tower': g = grp(ink(G.cyl(1.6, 2, 7, 8), 1, [0, 3.5, 0]), ink(G.cyl(2.1, 2.1, 0.5, 8), 3, [0, 7.2, 0]), ink(G.cone(2.2, 2.4, 8), 4, [0, 8.7, 0]), ink(G.box(0.7, 1.2, 0.2), 5, [0, 0.6, -1.95])); break;
    case 'loom': g = grp(ink(G.box(0.15, 2.2, 0.15), 4, [-1, 1.1, 0]), ink(G.box(0.15, 2.2, 0.15), 4, [1, 1.1, 0]), ink(G.box(2.3, 0.15, 0.2), 4, [0, 2.2, 0]), ink(G.box(1.8, 1.5, 0.04), 0, [0, 1.3, 0])); break;
    case 'altar': g = grp(ink(G.box(2, 0.9, 1.2), 2, [0, 0.45, 0]), ink(G.box(2.3, 0.15, 1.5), 3, [0, 0.95, 0]), ink(G.oct(0.25), 'glow', [0, 1.4, 0])); break;
    case 'terminal': g = grp(ink(G.box(0.9, 1.2, 0.6), 2, [0, 0.6, 0]), ink(G.box(1.1, 0.7, 0.12), 4, [0, 1.6, 0], [-0.25, 0, 0]), ink(G.box(0.85, 0.5, 0.04), 0, [0, 1.62, -0.08], [-0.25, 0, 0])); break;
    case 'gate': g = grp(ink(G.box(0.6, 4, 0.6), 3, [-1.6, 2, 0]), ink(G.box(0.6, 4, 0.6), 3, [1.6, 2, 0]), ink(G.box(4.2, 0.6, 0.8), 4, [0, 4.2, 0])); break;
    case 'lamp': g = grp(ink(G.cyl(0.06, 0.08, 2.4, 6), 4, [0, 1.2, 0]), ink(G.oct(0.22), 'glow', [0, 2.6, 0])); break;
    case 'statue': g = grp(ink(G.box(1.2, 0.8, 1.2), 3, [0, 0.4, 0]), personBody({ robe: 1, skin: 1, head: 'crown' }).translateY(0.8)); break;
    case 'banner': g = grp(ink(G.cyl(0.05, 0.05, 3.2, 5), 4, [0, 1.6, 0]), ink(G.box(0.9, 1.6, 0.04), 0, [0.5, 2.3, 0])); break;
    case 'scroll': g = grp(ink(G.cyl(0.12, 0.12, 0.8, 8), 0, [0, 0.6, 0], [0, 0, Math.PI / 2]), ink(G.box(0.6, 0.02, 0.35), 0, [0, 0.55, 0.18])); break;
    case 'well': g = grp(ink(G.cyl(1.1, 1.2, 0.9, 12), 2, [0, 0.45, 0]), ink(G.cyl(0.95, 0.95, 0.05, 12), 5, [0, 0.88, 0], null, null, true), ink(G.box(0.15, 1.8, 0.15), 4, [-1, 1.3, 0]), ink(G.box(0.15, 1.8, 0.15), 4, [1, 1.3, 0]), ink(G.box(2.3, 0.15, 0.2), 4, [0, 2.2, 0])); break;
    case 'boat': g = grp(ink(G.box(3, 0.6, 1.2), 3, [0, 0.3, 0]), ink(G.cone(0.6, 0.9, 4), 3, [1.9, 0.3, 0], [0, 0, -Math.PI / 2]), ink(G.cyl(0.05, 0.05, 2.2, 5), 4, [0, 1.6, 0]), ink(G.box(0.04, 1.4, 1.2), 0, [0.1, 1.8, 0])); break;
    case 'bridge': g = grp(ink(G.box(2, 0.25, 5), 2, [0, 0.12, 0]), ink(G.box(0.1, 0.8, 5), 4, [-0.95, 0.55, 0]), ink(G.box(0.1, 0.8, 5), 4, [0.95, 0.55, 0])); break;
    case 'hut': g = grp(ink(G.cyl(1.8, 2, 2, 10), 1, [0, 1, 0]), ink(G.cone(2.5, 1.8, 10), 3, [0, 2.9, 0]), ink(G.box(0.8, 1.3, 0.1), 5, [0, 0.65, -1.95])); break;
    case 'temple': g = grp(ink(G.box(5.5, 0.6, 5.5), 2, [0, 0.3, 0]), ink(G.box(4.5, 3, 4.5), 1, [0, 2.1, 0]), ink(G.cone(3, 4.5, 4), 3, [0, 5.8, 0], [0, Math.PI / 4, 0]), ink(G.box(1.2, 2, 0.1), 5, [0, 1.6, -2.27])); break;
    case 'stupa': g = grp(ink(G.cyl(2.6, 2.8, 0.7, 14), 2, [0, 0.35, 0]), ink(G.sph(2, 14, 8), 1, [0, 1.2, 0]), ink(G.box(0.9, 0.6, 0.9), 3, [0, 3.3, 0]), ink(G.cone(0.4, 2, 8), 4, [0, 4.6, 0])); break;
    case 'cart': g = grp(ink(G.box(2, 0.8, 1.2), 2, [0, 0.9, 0]), ink(G.cyl(0.5, 0.5, 0.15, 10), 4, [-0.6, 0.5, 0.7], [Math.PI / 2, 0, 0]), ink(G.cyl(0.5, 0.5, 0.15, 10), 4, [0.6, 0.5, 0.7], [Math.PI / 2, 0, 0]), ink(G.cyl(0.5, 0.5, 0.15, 10), 4, [-0.6, 0.5, -0.7], [Math.PI / 2, 0, 0]), ink(G.cyl(0.5, 0.5, 0.15, 10), 4, [0.6, 0.5, -0.7], [Math.PI / 2, 0, 0])); break;
    case 'drum': g = grp(ink(G.cyl(0.6, 0.6, 1, 12), 2, [0, 0.5, 0]), ink(G.cyl(0.62, 0.62, 0.05, 12), 0, [0, 1.02, 0])); break;
    case 'bell': g = grp(ink(G.box(0.15, 2.6, 0.15), 4, [-0.9, 1.3, 0]), ink(G.box(0.15, 2.6, 0.15), 4, [0.9, 1.3, 0]), ink(G.box(2, 0.15, 0.2), 4, [0, 2.6, 0]), ink(G.cone(0.6, 1, 12, true), 3, [0, 1.9, 0])); break;
    case 'shelf': { g = grp(ink(G.box(2.2, 2.6, 0.7), 3, [0, 1.3, 0])); for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) g.add(ink(G.box(0.25, 0.55, 0.5), k % 3, [-0.8 + k * 0.32, 0.6 + i * 0.75, -0.12])); break; }
    case 'bookstack': g = grp(ink(G.box(0.8, 0.25, 0.6), 1, [0, 0.12, 0]), ink(G.box(0.7, 0.25, 0.55), 2, [0.05, 0.37, 0], [0, 0.3, 0]), ink(G.box(0.75, 0.25, 0.5), 0, [0, 0.62, 0], [0, -0.2, 0])); break;
    case 'chest': g = grp(ink(G.box(1.2, 0.7, 0.8), 3, [0, 0.35, 0]), ink(G.cyl(0.4, 0.4, 1.2, 8, 1, false, 0, Math.PI), 4, [0, 0.7, 0], [0, 0, Math.PI / 2], [1, 1, 1])); break;
    case 'mirror': g = grp(ink(G.box(1.1, 2.2, 0.15), 4, [0, 1.3, 0]), ink(G.box(0.9, 2, 0.05), 0, [0, 1.3, -0.08]), ink(G.box(1.2, 0.2, 0.5), 4, [0, 0.1, 0])); break;
    case 'wheel': { g = grp(ink(G.tor(0.9, 0.08, 6, 20), 4, [0, 1.1, 0])); for (let i = 0; i < 4; i++) g.add(ink(G.box(1.8, 0.06, 0.06), 3, [0, 1.1, 0], [0, 0, i * Math.PI / 4])); g.add(ink(G.box(0.2, 1.1, 0.2), 4, [0, 0.5, 0.15])); break; }
    case 'pot': g = grp(ink(G.sph(0.45, 10, 8), 2, [0, 0.42, 0], null, [1, 0.9, 1]), ink(G.cyl(0.22, 0.3, 0.2, 10), 2, [0, 0.85, 0])); break;
    case 'fence': g = grp(ink(G.box(2.4, 0.1, 0.1), 3, [0, 0.8, 0]), ink(G.box(2.4, 0.1, 0.1), 3, [0, 0.4, 0]), ink(G.box(0.12, 1, 0.12), 4, [-1.1, 0.5, 0]), ink(G.box(0.12, 1, 0.12), 4, [1.1, 0.5, 0])); break;
    case 'flag': g = grp(ink(G.cyl(0.04, 0.04, 3, 5), 4, [0, 1.5, 0]), ink(G.box(1, 0.6, 0.03), 5, [0.5, 2.7, 0])); break;
    case 'arch': g = grp(ink(G.box(0.5, 3.4, 0.5), 2, [-1.6, 1.7, 0]), ink(G.box(0.5, 3.4, 0.5), 2, [1.6, 1.7, 0]), ink(G.tor(1.6, 0.25, 6, 14, Math.PI), 2, [0, 3.4, 0])); break;
    case 'server': g = deviceBox(1.1, 2.2, 0.9, 4); break;
    case 'router': g = deviceBox(1.6, 0.5, 1.1, 4); g.add(ink(G.cyl(0.04, 0.04, 0.9, 5), 4, [-0.5, 1.2, 0.3])); g.add(ink(G.cyl(0.04, 0.04, 0.9, 5), 4, [0.5, 1.2, 0.3])); break;
    case 'switch': g = deviceBox(2, 0.35, 0.9, 8); break;
    case 'antenna': g = grp(ink(G.cyl(0.08, 0.3, 4, 6), 3, [0, 2, 0]), ink(G.tor(0.4, 0.04, 4, 12), 4, [0, 3.6, 0], [Math.PI / 2, 0, 0]), ink(G.tor(0.7, 0.04, 4, 14), 4, [0, 3.0, 0], [Math.PI / 2, 0, 0]), ink(G.oct(0.15), 'glow', [0, 4.1, 0])); break;
    case 'cable': g = grp(ink(G.tor(0.6, 0.06, 4, 16), 4, [0, 0.06, 0], [Math.PI / 2, 0, 0]), ink(G.tor(0.4, 0.06, 4, 14), 4, [0, 0.12, 0], [Math.PI / 2, 0, 0])); break;
    case 'serpent': g = makeSerpent(1); break;
    default:
      if (NPC_LOOK[name]) g = makeNPC(name);
      else g = grp(ink(G.box(1, 1, 1), 2, [0, 0.5, 0]));
  }
  if (g.userData.headY == null) {
    const b = new THREE.Box3().setFromObject(g); g.userData.headY = (isFinite(b.max.y) ? b.max.y : 2) + 0.5;
  }
  return g;
}

// --- avatars ---
const AVATARS = [
  { id: 'courier', name: 'Courier', desc: 'Hooded runner of the lower roads', look: { head: 'hood', shape: 'robe' } },
  { id: 'scout', name: 'Monkey scout', desc: 'Quick hands, quicker tail', look: { head: 'monkey', shape: 'small' } },
  { id: 'owl', name: 'Owl seer', desc: 'Sees in the dark, judges in silence', look: { head: 'owl', shape: 'robe' } },
  { id: 'golem', name: 'Stone keeper', desc: 'Slow to anger, hard to break', look: { head: 'round', shape: 'stone' } },
  { id: 'dancer', name: 'Lotus dancer', desc: 'Moves like water through the knots', look: { head: 'crown', shape: 'skirt' } },
  { id: 'auto', name: 'Brass automaton', desc: 'Built by a forgotten weaver', look: { head: 'box', shape: 'box' } }
];
const HATS = [{ id: 'none', name: 'Bare' }, { id: 'turban', name: 'Turban' }, { id: 'cone', name: 'Reed hat' }, { id: 'crown', name: 'Feather crown' }];
const SHADES = [{ id: 0, name: 'Saffron', robe: 0xf4a261 }, { id: 1, name: 'Peacock', robe: 0x06b6a4 }, { id: 2, name: 'Vermilion', robe: 0xe63946 }, { id: 3, name: 'Indigo', robe: 0x4361ee },
  { id: 4, name: 'Lotus', robe: 0xff85a1 }, { id: 5, name: 'Turmeric', robe: 0xffc300 }, { id: 6, name: 'Monsoon', robe: 0x2a9d8f }, { id: 7, name: 'Plum', robe: 0x7b2cbf }];
const MARKS = [{ id: 'plain', name: 'Plain' }, { id: 'sash', name: 'Sash' }, { id: 'dots', name: 'Net knots' }, { id: 'cape', name: 'Cape' }];
function makeAvatar(av) {
  const base = AVATARS.find(a => a.id === av.body) || AVATARS[0];
  const shade = SHADES[av.shade] || SHADES[1];
  const look = Object.assign({}, base.look, { robe: shade.robe, skin: SKIN });
  if (av.hat && av.hat !== 'none' && ['round', 'monkey', 'owl'].includes(look.head) === false && look.head !== 'hood') look.head = av.hat;
  const g = personBody(look);
  if (av.hat && av.hat !== 'none' && (look.head === 'round' || look.head === 'monkey' || look.head === 'owl' || look.head === 'hood' || look.head === 'box')) {
    const H = g.userData.head;
    if (av.hat === 'turban') { H.add(ink(G.tor(0.26, 0.11, 6, 14), 0xffd166, [0, 0.2, 0], [Math.PI / 2, 0, 0])); H.add(ink(G.sph(0.22, 8, 6), 0xff6b6b, [0, 0.28, 0])); }
    if (av.hat === 'cone') H.add(ink(G.cone(0.6, 0.35, 12), 0xe9c46a, [0, 0.38, 0]));
    if (av.hat === 'crown') for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.35; H.add(ink(G.cone(0.05, 0.4, 4), [0x06d6a0, 0x118ab2, 0xffd23f, 0x118ab2, 0x06d6a0][i], [Math.sin(a) * 0.25, 0.45, Math.cos(a) * 0.1 + 0.12], [0, 0, -a])); }
  }
  const markTone = [0x4361ee, 0x7b2cbf].includes(shade.robe) ? 0xffd166 : 0xfff6e0;
  if (av.mark === 'sash') g.add(ink(G.box(0.12, 1.1, 0.9), markTone, [0, 0.95, 0], [0, Math.PI / 2, 0.6]));
  if (av.mark === 'dots') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(new THREE.Mesh(G.oct(0.08), mat(markTone)).translateX(Math.cos(a) * 0.42).translateY(0.6 + (i % 2) * 0.3).translateZ(Math.sin(a) * 0.42)); }
  if (av.mark === 'cape') g.add(ink(G.box(0.9, 1.2, 0.05), markTone, [0, 0.9, 0.42], [0.15, 0, 0]));
  // little satchel
  g.add(ink(G.box(0.3, 0.3, 0.15), 0x8d5524, [0.38, 0.7, 0.1]));
  return g;
}
