// ===== B. World: level build, player, movement, abilities, hazards =====
const W = {
  L: null, root: null, ents: [], byId: {}, ob: null, nav: null, avatar: null,
  px: 0, pz: 0, face: 0, camYaw: 0, camDist: 14, camPitch: 0.72, keys: {}, paused: true,
  signal: 5, inv: 0, dashT: 0, dashCd: 0, cd: { echo: 0, trace: 0, ward: 0 }, wardT: 0, sight: false,
  traceObj: null, traceT: 0, echoFx: null, echoT: 0, time: 0, near: null, motes: null, sky: null, walkPhase: 0
};
const ABILITY_KEYS = { dash: 'Shift', echo: 'Q', trace: 'T', sight: 'R', ward: 'E' };
const ABILITY_INFO = {
  dash: { name: 'Dash', what: 'A quick burst of speed. Slip past noise.', real: 'Packets move fast; latency is the time a hop takes.' },
  echo: { name: 'Echo', what: 'Ping the area: hidden things within 12 steps answer.', real: 'Like ping or an ARP scan: ask, and listen for replies.' },
  trace: { name: 'Trace', what: 'Draw the route to your next trial on the ground.', real: 'Like traceroute: it shows every hop on the way.' },
  sight: { name: 'Cipher Sight', what: 'Toggle to read cipher-ink that eyes alone cannot see.', real: 'Like a decryption key: the data was there all along.' },
  ward: { name: 'Ward', what: 'A 3-second shield that bounces hazards away.', real: 'Like a firewall: it drops what should not reach you.' }
};
let UNLOCK_AT = {};

// ---------- shared scenery (created once) ----------
let LIGHTS = null;
function ensureLights() {
  if (LIGHTS) return;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.75);
  const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(-20, 40, 25);
  const amb = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(hemi, sun, amb); LIGHTS = { hemi, sun, amb };
}
function themeLights() {
  ensureLights();
  LIGHTS.hemi.color.setHex(PAL.hemi[0]); LIGHTS.hemi.groundColor.setHex(PAL.hemi[1]);
  LIGHTS.hemi.intensity = PAL.dark ? 0.85 : 0.75; LIGHTS.sun.intensity = PAL.dark ? 0.45 : 0.8;
  LIGHTS.sun.color.setHex(PAL.dark ? 0xb8c4ff : 0xfff2d6); LIGHTS.amb.intensity = PAL.dark ? 0.35 : 0.22;
}

// ---------- text labels (canvas sprites) ----------
function canvasOK() { return !HEADLESS && typeof document !== 'undefined'; }
function makeLabel(text, opt) {
  opt = opt || {};
  if (!canvasOK()) { const o = new THREE.Object3D(); o.userData.isLabel = true; return o; }
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const fs = opt.size || 44, pad = 18;
  x.font = `700 ${fs}px "Baloo 2", "Trebuchet MS", sans-serif`;
  const w = Math.ceil(x.measureText(text).width) + pad * 2, h = fs + pad * 1.2;
  c.width = w; c.height = h;
  x.font = `700 ${fs}px "Baloo 2", "Trebuchet MS", sans-serif`;
  const bg = opt.bg || (PAL.dark ? 'rgba(18,12,42,0.78)' : 'rgba(255,255,255,0.86)');
  x.fillStyle = bg; const r = h / 2;
  x.beginPath(); x.moveTo(r, 0); x.lineTo(w - r, 0); x.arc(w - r, r, r, -Math.PI / 2, Math.PI / 2); x.lineTo(r, h); x.arc(r, r, r, Math.PI / 2, -Math.PI / 2); x.fill();
  x.fillStyle = opt.color || (PAL.dark ? '#fff4d6' : '#2b2350'); x.textBaseline = 'middle'; x.textAlign = 'center';
  x.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  const sc = (opt.scale || 0.012); sp.scale.set(w * sc, h * sc, 1); sp.renderOrder = 10; sp.userData.isLabel = true;
  return sp;
}
function flatText(text, size, color) {
  if (!canvasOK()) return new THREE.Object3D();
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = color || '#ffffff'; x.font = `800 ${size || 110}px "Baloo 2", "Trebuchet MS", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 128, 136);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

// ---------- level build ----------
function clearWorld() {
  if (W.root) { scene.remove(W.root); W.root.traverse(o => { if (o.material && o.material.map) o.material.map.dispose(); }); }
  W.root = new THREE.Group(); scene.add(W.root);
  W.ents = []; W.byId = {};
}
function defaultModel(e) {
  return e.model || { station: 'altar', clue: 'scroll', courier: 'scroll', sign: 'banner', npc: 'monk' }[e.type] || 'rock';
}
function buildLevel(L, prog) {
  W.L = L; prog = prog || {};
  setPalette(paletteFor(L)); themeLights();
  clearWorld();
  const [SW, SD] = L.size;
  // ground: wide floor + brighter play field with a soft grid
  const big = new THREE.Mesh(new THREE.PlaneGeometry(SW + 160, SD + 160), mat(PAL.faint));
  big.rotation.x = -Math.PI / 2; big.position.y = -0.02; W.root.add(big);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(SW, SD), mat(PAL.ground));
  fl.rotation.x = -Math.PI / 2; W.root.add(fl);
  const grid = new THREE.GridHelper(Math.max(SW, SD), Math.max(SW, SD) / 2, PAL.grid, PAL.grid);
  grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = 0.01; grid.scale.set(SW / Math.max(SW, SD), 1, SD / Math.max(SW, SD)); W.root.add(grid);
  // border stones
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU, rx = SW / 2 + 3 + Math.random() * 6, rz = SD / 2 + 3 + Math.random() * 6;
    const m = makeModel(i % 3 ? 'rock' : 'tree'); m.position.set(Math.cos(a) * rx, 0, Math.sin(a) * rz); m.scale.setScalar(1 + Math.random() * 1.2); W.root.add(m);
  }
  // far mountains
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + Math.random() * 0.2, r = Math.max(SW, SD) * 0.9 + 30 + Math.random() * 20, h = 14 + Math.random() * 22;
    const m = new THREE.Mesh(G.cone(10 + Math.random() * 8, 1, 6), mat(i % 2 ? 2 : 4)); m.scale.y = h; m.position.set(Math.cos(a) * r, h / 2 - 1, Math.sin(a) * r); W.root.add(m);
  }
  buildSkyNet(SW, SD);
  buildMotes(SW, SD);
  // entities
  L.entities.forEach(e => addEntity(e, prog));
  if (L.vault) addVault(L.vault, prog);
  W.ob = CORE.obstaclesOf(L);
  W.nav = CORE.navGrid(L, 0.45);
  // player
  if (W.avatar) W.root.remove(W.avatar);
  W.avatar = makeAvatar(S.avatar); W.root.add(W.avatar);
  W.shield = new THREE.Mesh(G.sph(1.3, 18, 12), new THREE.MeshBasicMaterial({ color: PAL.glow, transparent: true, opacity: 0.25, depthWrite: false }));
  W.shield.visible = false; W.avatar.add(W.shield); W.shield.position.y = 1;
  respawn(true);
  setSight(false);
  W.signal = 5;
}
function respawn(first) {
  W.px = W.L.start[0]; W.pz = W.L.start[1]; W.face = Math.PI; W.camYaw = 0; W.inv = 1.5;
  if (!first) W.signal = 5;
  placeAvatar();
  snapCamera();
}
function buildSkyNet(SW, SD) {
  // The Jewel Net hangs in the sky: a lattice of jewels, joined by threads of light
  const pts = [], line = [];
  const N = 9, span = Math.max(SW, SD) * 1.6, y = 34;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (i / (N - 1) - 0.5) * span, z = (j / (N - 1) - 0.5) * span, yy = y + Math.sin(i * 1.3 + j) * 3;
    pts.push(x, yy, z);
    if (i < N - 1) { const x2 = ((i + 1) / (N - 1) - 0.5) * span; line.push(x, yy, z, x2, y + Math.sin((i + 1) * 1.3 + j) * 3, z); }
    if (j < N - 1) { const z2 = ((j + 1) / (N - 1) - 0.5) * span; line.push(x, yy, z, x, y + Math.sin(i * 1.3 + j + 1) * 3, z2); }
  }
  const g = new THREE.Group();
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: PAL.glow, transparent: true, opacity: PAL.dark ? 0.45 : 0.3 })));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: PAL.dark ? 0xffffff : PAL.glow, size: 1.6, sizeAttenuation: true })));
  W.sky = g; W.root.add(g);
}
function buildMotes(SW, SD) {
  const n = 140, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = rand(-SW / 2, SW / 2); p[i * 3 + 1] = rand(0.5, 9); p[i * 3 + 2] = rand(-SD / 2, SD / 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const col = PAL.dark ? PAL.tones[5] : PAL.tones[3];
  W.motes = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: PAL.dark ? 0.22 : 0.16, transparent: true, opacity: 0.85 }));
  W.root.add(W.motes);
}
function marker() {
  const g = new THREE.Group();
  const d = new THREE.Mesh(G.oct(0.32), mat('glow', { glow: 0.9 })); d.scale.set(1, 1.5, 1); g.add(d);
  const ring = new THREE.Mesh(G.tor(0.5, 0.04, 4, 20), mat('glow', { glow: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.7; g.add(ring);
  g.userData.isMarker = true; return g;
}
function addEntity(e, prog) {
  const solved = !!(S.lvl && S.lvl.solved[e.id]);
  const rec = { e, type: e.type, obj: null, label: null, marker: null, hiddenOK: !e.hidden || !!(S.lvl && S.lvl.revealed[e.id]) };
  if (e.type === 'wall') {
    const dx = e.to[0] - e.from[0], dz = e.to[1] - e.from[1], len = Math.hypot(dx, dz), h = e.h || 2;
    const g = grp(ink(G.box(len, h, 0.6), 2, [0, h / 2, 0]), ink(G.box(len + 0.2, 0.25, 0.8), 3, [0, h + 0.12, 0]));
    g.position.set((e.from[0] + e.to[0]) / 2, 0, (e.from[1] + e.to[1]) / 2); g.rotation.y = -Math.atan2(dz, dx);
    W.root.add(g); rec.obj = g; W.ents.push(rec); return;
  }
  if (e.type === 'hazard') { addHazard(e, rec); return; }
  if (e.type === 'pads') { addPads(e, rec, solved); return; }
  if (e.type === 'beacons') { addBeacons(e, rec, solved); return; }
  if (e.type === 'clue' && e.virtual) { W.byId[e.id] = rec; return; }
  const m = e.type === 'npc' ? makeNPC(e.model || 'monk') : makeModel(defaultModel(e));
  m.position.set(e.x, 0, e.z);
  m.rotation.y = e.rot != null ? e.rot : (e.type === 'npc' || e.type === 'sign' || e.type === 'station' ? Math.PI : Math.random() * TAU);
  if (e.scale) m.scale.multiplyScalar(e.scale);
  W.root.add(m); rec.obj = m;
  if (e.label && e.type !== 'deco') {
    const lab = makeLabel(e.label); lab.position.set(e.x, (m.userData.headY || 2.5) * (e.scale || 1) + 0.35, e.z); W.root.add(lab); rec.label = lab;
  }
  const isObj = e.type === 'station' || e.type === 'courier' || (e.type === 'npc' && e.objective);
  if (isObj && !solved) {
    const mk = marker(); mk.position.set(e.x, (m.userData.headY || 2.5) * (e.scale || 1) + 1.3, e.z); W.root.add(mk); rec.marker = mk;
  }
  if (e.type === 'clue') {
    if (S.lvl && S.lvl.clues.includes(e.id)) m.visible = false;
    const sp = new THREE.Mesh(G.oct(0.18), mat('glow', { glow: 1 })); sp.position.set(0, 1.4, 0); m.add(sp); rec.spark = sp;
  }
  if (e.type === 'courier') {
    const st = S.lvl && S.lvl.courier[e.id];
    if (st === 'carry' || st === 'done') m.visible = false;
  }
  if (e.hidden && !rec.hiddenOK) { m.visible = false; if (rec.label) rec.label.visible = false; if (rec.marker) rec.marker.visible = false; }
  rec.baseVisible = m.visible;
  W.ents.push(rec); if (e.id) W.byId[e.id] = rec;
}
function addPads(e, rec, solved) {
  const n = e.values.length, g = new THREE.Group(); g.position.set(e.x, 0, e.z);
  rec.plates = [];
  const on = (S.lvl && S.lvl.pads[e.id]) || e.values.map(() => false);
  e.values.forEach((v, i) => {
    const x = (i - (n - 1) / 2) * 2.4;
    const p = new THREE.Mesh(G.box(2, 0.18, 2), mat(1)); p.position.set(x, 0.09, 0);
    const e2 = new THREE.LineSegments(new THREE.EdgesGeometry(G.box(2, 0.18, 2)), EDGE_MAT); p.add(e2);
    const t = flatText(String(v), String(v).length > 2 ? 80 : 110, PAL.dark ? '#fff4d6' : '#2b2350'); t.position.set(x, 0.2, 0); g.add(t);
    g.add(p); rec.plates.push({ mesh: p, x: e.x + x, z: e.z, on: !!on[i], inside: false });
  });
  const lab = makeLabel(e.label || 'Floor plates'); lab.position.set(e.x, 2.6, e.z - 1.5); g.add(lab); lab.position.set(0, 2.6, -1.5);
  rec.sum = makeLabel('0'); rec.sum.position.set(0, 1.6, -1.5); g.add(rec.sum);
  W.root.add(g); rec.obj = g; rec.solved = solved;
  if (!solved) { const mk = marker(); mk.position.set(0, 3.8, -1.5); g.add(mk); rec.marker = mk; }
  W.ents.push(rec); W.byId[e.id] = rec; refreshPads(rec, true);
  if (e.hidden && !rec.hiddenOK) g.visible = false;
}
function refreshPads(rec, quiet) {
  let sum = 0;
  rec.plates.forEach((p, i) => { p.mesh.material = p.on ? mat('glow', { glow: 0.8 }) : mat(1); if (p.on) sum += rec.e.values[i]; });
  if (rec.sum && rec.sum.parent) { const par = rec.sum.parent, pos = rec.sum.position.clone(); par.remove(rec.sum); rec.sum = makeLabel((rec.solved ? '✓ ' : '') + 'Total ' + sum, { bg: rec.solved ? 'rgba(6,214,160,0.9)' : undefined }); rec.sum.position.copy(pos); par.add(rec.sum); }
  return sum;
}
function addBeacons(e, rec, solved) {
  const g = new THREE.Group(); rec.points = [];
  const lit = (S.lvl && S.lvl.beacons[e.id]) || [];
  e.points.forEach((p, i) => {
    const b = new THREE.Group(); b.position.set(p[0], 0, p[1]);
    b.add(ink(G.cyl(0.35, 0.5, 1.2, 6), 3, [0, 0.6, 0]));
    const j = new THREE.Mesh(G.oct(0.42), mat(4)); j.position.y = 1.8; j.scale.set(1, 1.4, 1); j.add(new THREE.LineSegments(new THREE.EdgesGeometry(G.oct(0.42)), EDGE_MAT)); b.add(j);
    if (e.ordered) { const n = makeLabel(String(i + 1), { size: 40 }); n.position.y = 2.9; b.add(n); }
    g.add(b); rec.points.push({ x: p[0], z: p[1], jewel: j, lit: lit.includes(i), g: b });
  });
  if (e.shape === 'star' && e.hub) { const h = jewel(0.8); h.position.set(e.hub[0], 0, e.hub[1]); g.add(h); }
  const c = e.points.reduce((a, p) => [a[0] + p[0] / e.points.length, a[1] + p[1] / e.points.length], [0, 0]);
  if (e.label) { const lab = makeLabel(e.label); lab.position.set(c[0], 3.6, c[1]); g.add(lab); }
  rec.lines = new THREE.Group(); g.add(rec.lines);
  rec.order = lit.slice();
  W.root.add(g); rec.obj = g; rec.solved = solved;
  W.ents.push(rec); W.byId[e.id] = rec;
  if (e.hidden && !rec.hiddenOK) g.visible = false;
  refreshBeacons(rec);
}
function refreshBeacons(rec) {
  const e = rec.e;
  rec.points.forEach(p => { p.jewel.material = p.lit ? mat('glow', { glow: 1 }) : mat(4); });
  while (rec.lines.children.length) rec.lines.remove(rec.lines.children[0]);
  const segs = [], P = i => rec.points[i];
  const litIdx = rec.order.length ? rec.order : rec.points.map((p, i) => p.lit ? i : -1).filter(i => i >= 0);
  if (e.shape === 'star' && e.hub) litIdx.forEach(i => segs.push([e.hub[0], e.hub[1], P(i).x, P(i).z]));
  else if (e.shape === 'mesh') { for (let a = 0; a < litIdx.length; a++) for (let b = a + 1; b < litIdx.length; b++) segs.push([P(litIdx[a]).x, P(litIdx[a]).z, P(litIdx[b]).x, P(litIdx[b]).z]); }
  else { for (let k = 1; k < litIdx.length; k++) segs.push([P(litIdx[k - 1]).x, P(litIdx[k - 1]).z, P(litIdx[k]).x, P(litIdx[k]).z]); if (e.shape === 'ring' && litIdx.length === rec.points.length && litIdx.length > 2) segs.push([P(litIdx[litIdx.length - 1]).x, P(litIdx[litIdx.length - 1]).z, P(litIdx[0]).x, P(litIdx[0]).z]); }
  const arr = []; segs.forEach(s => arr.push(s[0], 1.8, s[1], s[2], 1.8, s[3]));
  if (arr.length) { const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); rec.lines.add(new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: PAL.glow }))); }
}
function addHazard(e, rec) {
  let m;
  const k = e.kind;
  if (k === 'serpent') m = makeSerpent(0.55);
  else if (k === 'worm') { m = new THREE.Group(); for (let i = 0; i < 6; i++) m.add(ink(G.sph(0.42 - i * 0.04, 8, 6), i % 2 ? 3 : 4, [0, 0.45, i * 0.55])); }
  else if (k === 'spoof') { m = makeNPC('masked'); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; } }); }
  else if (k === 'flood') { m = grp(new THREE.Mesh(G.cyl(1, 1.2, 0.5, 16), mat(3, { glow: 0.3 })), ink(G.tor(1.1, 0.12, 6, 18), 2, [0, 0.3, 0], [Math.PI / 2, 0, 0])); m.children[0].position.y = 0.25; }
  else { m = new THREE.Group(); const c = ink(G.ico(0.55, 0), 4, [0, 1, 0]); m.add(c); for (let i = 0; i < 6; i++) { const s = ink(G.cone(0.12, 0.6, 4), 3, [0, 1, 0]); s.rotation.set(Math.random() * 3, Math.random() * 3, 0); s.translateY(0.55); m.add(s); } m.userData.spin = c; }
  const r = e.radius || 1; if (k !== 'serpent') m.scale.multiplyScalar(Math.max(0.7, r));
  const p0 = e.path[0]; m.position.set(p0[0], 0, p0[1]);
  W.root.add(m); rec.obj = m;
  rec.t = 0; rec.seg = 0; rec.dir = 1; rec.hx = p0[0]; rec.hz = p0[1]; rec.ox = 0; rec.oz = 0; rec.bounce = 0;
  W.ents.push(rec); if (e.id) W.byId[e.id] = rec;
}
function addVault(v, prog) {
  const g = new THREE.Group(); g.position.set(v.x, 0, v.z);
  const gate = makeModel('gate'); gate.scale.setScalar(1.3); g.add(gate);
  const seal = jewel(1.1); seal.position.set(0, 0.2, 0.6); g.add(seal);
  const wall1 = ink(G.box(4, 3, 0.6), 2, [-4.6, 1.5, 0.3]), wall2 = ink(G.box(4, 3, 0.6), 2, [4.6, 1.5, 0.3]); g.add(wall1, wall2);
  const lab = makeLabel(v.title || 'Vault', { bg: 'rgba(255,209,102,0.95)', color: '#2b2350' }); lab.position.set(0, 7.2, 0); g.add(lab);
  const mk = marker(); mk.position.set(0, 4.6, 0.6); g.add(mk); mk.visible = false;
  W.root.add(g);
  const rec = { e: { type: 'vault', id: '__vault', x: v.x, z: v.z, label: v.title }, type: 'vault', obj: g, marker: mk, seal };
  W.ents.push(rec); W.byId.__vault = rec;
}

// ---------- input ----------
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function keyDown(e) {
  if (!FLOW.playing()) return;
  const k = KEYMAP[e.code]; if (k) { W.keys[k] = true; e.preventDefault(); return; }
  switch (e.code) {
    case 'ShiftLeft': case 'ShiftRight': ability('dash'); break;
    case 'KeyQ': ability('echo'); break;
    case 'KeyT': ability('trace'); break;
    case 'KeyR': ability('sight'); break;
    case 'KeyE': ability('ward'); break;
    case 'KeyZ': W.keys.rotL = true; break;
    case 'KeyX': W.keys.rotR = true; break;
    case 'Space': case 'Enter': e.preventDefault(); if (!e.repeat) useNear(); break;
    case 'Equal': case 'NumpadAdd': W.camDist = clamp(W.camDist - 2, 7, 26); break;
    case 'Minus': case 'NumpadSubtract': W.camDist = clamp(W.camDist + 2, 7, 26); break;
  }
}
function keyUp(e) {
  const k = KEYMAP[e.code]; if (k) W.keys[k] = false;
  if (e.code === 'KeyZ') W.keys.rotL = false; if (e.code === 'KeyX') W.keys.rotR = false;
}
function clearKeys() { W.keys = {}; }
if (!HEADLESS) {
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', clearKeys);
  // camera: drag to turn; on touch screens two fingers pinch to zoom. Each finger is tracked on its own,
  // so a thumb on the walking stick never turns the camera.
  const ptrs = new Map(); let pinch = null;
  const gap = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  canvas.addEventListener('pointerdown', ev => {
    ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    pinch = ptrs.size === 2 ? { d: gap(), cam: W.camDist } : null;
  });
  const lift = ev => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null; };
  window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift);
  window.addEventListener('pointermove', ev => {
    const p = ptrs.get(ev.pointerId); if (!p) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY;
    if (!FLOW.playing()) return;
    if (pinch && ptrs.size === 2) { W.camDist = clamp(pinch.cam * pinch.d / gap(), 7, 26); return; }
    const k = ev.pointerType === 'touch' ? 1.4 : 1;
    W.camYaw -= dx * 0.006 * k; W.camPitch = clamp(W.camPitch + dy * 0.004 * k, 0.35, 1.25);
  });
  canvas.addEventListener('wheel', ev => { W.camDist = clamp(W.camDist + Math.sign(ev.deltaY) * 1.5, 7, 26); ev.preventDefault(); }, { passive: false });
}

// ---------- abilities ----------
function hasAbility(a) { return W.L && UNLOCK_AT[a] != null && W.L.id >= UNLOCK_AT[a]; }
function ability(a) {
  if (!hasAbility(a)) { if (UNLOCK_AT[a]) FLOW.toast(`${ABILITY_INFO[a].name} unlocks in level ${UNLOCK_AT[a]}.`); return; }
  if (a === 'dash') { if (W.dashCd > 0) return; W.dashT = 0.22; W.dashCd = 0.9; sfx('dash'); return; }
  if (a === 'sight') { setSight(!W.sight); sfx('sight'); return; }
  if (W.cd[a] > 0) { FLOW.toast(`${ABILITY_INFO[a].name} is recharging.`); return; }
  if (a === 'echo') { W.cd.echo = 2.5; doEcho(); }
  if (a === 'trace') { W.cd.trace = 3; doTrace(); }
  if (a === 'ward') { W.cd.ward = 8; W.wardT = 3; W.shield.visible = true; sfx('ward'); }
  FLOW.hud();
}
function doEcho() {
  sfx('echo');
  if (!HEADLESS) {
    if (W.echoFx) W.root.remove(W.echoFx);
    W.echoFx = new THREE.Mesh(G.tor(1, 0.08, 4, 48), new THREE.MeshBasicMaterial({ color: PAL.glow, transparent: true, opacity: 0.9 }));
    W.echoFx.rotation.x = Math.PI / 2; W.echoFx.position.set(W.px, 0.3, W.pz); W.root.add(W.echoFx); W.echoT = 0;
  }
  let found = 0;
  W.ents.forEach(r => {
    if (r.e.hidden !== 'echo' || r.hiddenOK) return;
    const pts = r.type === 'beacons' ? r.points : [{ x: r.e.x, z: r.e.z }];
    if (pts.some(p => Math.hypot(p.x - W.px, p.z - W.pz) <= 12)) { reveal(r); found++; }
  });
  FLOW.toast(found ? `Echo: ${found} hidden thing${found > 1 ? 's' : ''} answered!` : 'Echo: only silence nearby. Try somewhere else.');
  if (found) setTimeout(() => sfx('clue'), 350);
}
function reveal(r) {
  r.hiddenOK = true; if (S.lvl) S.lvl.revealed[r.e.id] = true;
  if (r.obj) r.obj.visible = r.type === 'clue' ? !(S.lvl && S.lvl.clues.includes(r.e.id)) : r.type === 'courier' ? r.baseVisible !== false : true;
  if (r.label) r.label.visible = true;
  if (r.marker && !(S.lvl && S.lvl.solved[r.e.id])) r.marker.visible = true;
  FLOW.save();
}
function setSight(on) {
  W.sight = on;
  if (!HEADLESS) document.body.classList.toggle('sight', on);
  W.ents.forEach(r => {
    if (r.e.hidden !== 'sight') return;
    const show = on || r.hiddenOK;
    if (on && !r.hiddenOK) { r.hiddenOK = true; if (S.lvl) S.lvl.revealed[r.e.id] = true; }
    if (r.obj) r.obj.visible = show && !(r.type === 'clue' && S.lvl && S.lvl.clues.includes(r.e.id));
    if (r.label) r.label.visible = show;
  });
  if (scene.fog) scene.fog.color.setHex(on ? PAL.glow : PAL.fog);
}
function objectiveTarget() {
  const L = W.L, lv = S.lvl;
  for (const e of CORE.requiredOf(L)) {
    if (lv.solved[e.id]) continue;
    const r = W.byId[e.id];
    if (e.type === 'courier') { if (lv.courier[e.id] === 'carry') { const t = W.byId[e.to]; if (t) return { x: t.e.x, z: t.e.z, name: t.e.label || e.to }; } return { x: e.x, z: e.z, name: e.label }; }
    if (e.type === 'beacons') { const i = e.ordered ? r.order.length : r.points.findIndex(p => !p.lit); const p = r.points[Math.max(0, i)]; return { x: p.x, z: p.z, name: e.label }; }
    if (e.type === 'pads') return { x: e.x, z: e.z + 2, name: e.label };
    return { x: e.x, z: e.z, name: e.label };
  }
  return L.vault ? { x: L.vault.x, z: L.vault.z + 2.5, name: L.vault.title } : null;
}
function doTrace() {
  const t = objectiveTarget(); if (!t) return;
  const prev = W.nav.bfs(W.px, W.pz), k = W.nav.nearestReached(prev, t.x, t.z, 3.5);
  if (k < 0) { FLOW.toast('Trace found no route. Try from another spot.'); return; }
  const route = W.nav.route(prev, k);
  W.lastRoute = route;
  sfx('trace');
  FLOW.toast(`Trace: route to ${t.name || 'your next trial'}, ${route.length} hops.`);
  if (HEADLESS) return;
  if (W.traceObj) W.root.remove(W.traceObj);
  const g = new THREE.Group();
  route.forEach((p, i) => { if (i % 2) return; const d = new THREE.Mesh(G.oct(0.16), mat('glow', { glow: 1 })); d.position.set(p[0], 0.25, p[1]); d.userData.i = i; g.add(d); });
  W.traceObj = g; W.root.add(g); W.traceT = 7;
}

// ---------- movement & physics ----------
function placeAvatar() { if (W.avatar) { W.avatar.position.set(W.px, 0, W.pz); W.avatar.rotation.y = W.face; } }
function camTarget() {
  const d = W.camDist, p = W.camPitch;
  return { x: W.px + Math.sin(W.camYaw) * Math.cos(p) * d, y: 1.2 + Math.sin(p) * d, z: W.pz + Math.cos(W.camYaw) * Math.cos(p) * d };
}
function snapCamera() { const c = camTarget(); camera.position.set(c.x, c.y, c.z); camera.lookAt(W.px, 1.2, W.pz); }
function tryMove(nx, nz) {
  const pr = 0.45;
  if (!CORE.blocked(W.L, W.ob, nx, nz, pr)) { W.px = nx; W.pz = nz; return true; }
  if (!CORE.blocked(W.L, W.ob, nx, W.pz, pr)) { W.px = nx; return true; }
  if (!CORE.blocked(W.L, W.ob, W.px, nz, pr)) { W.pz = nz; return true; }
  return false;
}
function step(dt) {
  if (!W.L) return;
  W.time += dt;
  const playing = FLOW.playing();
  // timers
  W.dashCd = Math.max(0, W.dashCd - dt); W.dashT = Math.max(0, W.dashT - dt); W.inv = Math.max(0, W.inv - dt);
  for (const k in W.cd) W.cd[k] = Math.max(0, W.cd[k] - dt);
  if (W.wardT > 0) { W.wardT -= dt; if (W.wardT <= 0) { W.shield.visible = false; } else W.shield.material.opacity = 0.18 + Math.sin(W.time * 10) * 0.07; }
  // movement
  if (playing) {
    if (W.keys.rotL) W.camYaw += dt * 1.8; if (W.keys.rotR) W.camYaw -= dt * 1.8;
    let ix = (W.keys.right ? 1 : 0) - (W.keys.left ? 1 : 0), iz = (W.keys.up ? 1 : 0) - (W.keys.down ? 1 : 0);
    if (W.touch) { ix += W.touch.x; iz += W.touch.y; }
    const mag = Math.hypot(ix, iz);
    if (mag > 0.1) {
      ix /= Math.max(1, mag); iz /= Math.max(1, mag);
      const fy = W.camYaw, fx = -Math.sin(fy), fz = -Math.cos(fy), rx = Math.cos(fy), rz = -Math.sin(fy);
      const dx = fx * iz + rx * ix, dz = fz * iz + rz * ix;
      const sp = (W.dashT > 0 ? 17 : 6.2) * dt;
      tryMove(W.px + dx * sp, W.pz + dz * sp);
      const want = Math.atan2(-dx, -dz);
      let df = want - W.face; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU;
      W.face += df * Math.min(1, dt * 12);
      W.walkPhase += dt * (W.dashT > 0 ? 22 : 11);
    } else W.walkPhase = 0;
    placeAvatar();
    if (W.avatar) W.avatar.position.y = Math.abs(Math.sin(W.walkPhase)) * 0.12;
    worldTriggers();
    hazards(dt);
    updateNear();
  }
  animate(dt);
  // camera
  const c = camTarget(), k = Math.min(1, dt * 6);
  camera.position.x = lerp(camera.position.x, c.x, k); camera.position.y = lerp(camera.position.y, c.y, k); camera.position.z = lerp(camera.position.z, c.z, k);
  camera.lookAt(W.px, 1.2, W.pz);
}
function worldTriggers() {
  const lv = S.lvl;
  W.ents.forEach(r => {
    if (r.type === 'pads' && !lv.solved[r.e.id] && (r.hiddenOK)) {
      let changed = false;
      r.plates.forEach((p, i) => {
        const inside = Math.abs(W.px - p.x) < 1.05 && Math.abs(W.pz - p.z) < 1.05;
        if (inside && !p.inside) { p.on = !p.on; changed = true; sfx('pad', i); }
        p.inside = inside;
      });
      if (changed) {
        lv.pads[r.e.id] = r.plates.map(p => p.on);
        const sum = refreshPads(r);
        if (sum === r.e.target) { r.solved = true; refreshPads(r); FLOW.completeObjective(r.e); }
        FLOW.save();
      }
    }
    if (r.type === 'beacons' && !lv.solved[r.e.id] && r.hiddenOK) {
      r.points.forEach((p, i) => {
        if (p.lit || Math.hypot(W.px - p.x, W.pz - p.z) > 1.5) return;
        if (r.e.ordered && i !== r.order.length) {
          r.points.forEach(q => (q.lit = false)); r.order = []; lv.beacons[r.e.id] = [];
          sfx('bad'); FLOW.toast('Out of order! The chain goes dark. Start again from lamp 1.');
          refreshBeacons(r); return;
        }
        p.lit = true; r.order.push(i); lv.beacons[r.e.id] = r.order.slice();
        sfx('beacon', r.order.length + 1); refreshBeacons(r); FLOW.burst(p.x, 2, p.z);
        if (r.points.every(q => q.lit)) FLOW.completeObjective(r.e);
        FLOW.save();
      });
    }
  });
}
function hazards(dt) {
  W.ents.forEach(r => {
    if (r.type !== 'hazard') return;
    const e = r.e, path = e.path, sp = (e.speed || 3);
    if (path.length > 1) {
      const a = path[r.seg], b = path[(r.seg + r.dir + path.length) % path.length] || path[r.seg];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      r.t += sp * dt / len;
      if (r.t >= 1) { r.t = 0; r.seg = (r.seg + r.dir + path.length) % path.length; if (path.length === 2) r.dir = 1; }
      const a2 = path[r.seg], b2 = path[(r.seg + 1) % path.length];
      r.hx = lerp(a2[0], b2[0], r.t); r.hz = lerp(a2[1], b2[1], r.t);
      r.heading = Math.atan2(-(b2[0] - a2[0]), -(b2[1] - a2[1]));
    }
    // chase: drift toward the player, staying near the patrol
    const dpx = W.px - (r.hx + r.ox), dpz = W.pz - (r.hz + r.oz), dist = Math.hypot(dpx, dpz);
    if (e.chase && dist < e.chase && r.bounce <= 0) { r.ox += dpx / dist * sp * 0.45 * dt; r.oz += dpz / dist * sp * 0.45 * dt; }
    else { r.ox *= 1 - Math.min(1, dt * 0.8); r.oz *= 1 - Math.min(1, dt * 0.8); }
    const lim = e.chase || 0; const ol = Math.hypot(r.ox, r.oz); if (ol > lim && ol > 0) { r.ox *= lim / ol; r.oz *= lim / ol; }
    r.bounce = Math.max(0, r.bounce - dt);
    const x = r.hx + r.ox, z = r.hz + r.oz;
    r.obj.position.set(x, 0, z); if (r.heading != null) r.obj.rotation.y = r.heading;
    const hitR = (e.radius || 1) * (e.kind === 'serpent' ? 1.2 : 0.9) + 0.45;
    const d = Math.hypot(W.px - x, W.pz - z);
    if (d < hitR) {
      const nx = (W.px - x) / (d || 1), nz = (W.pz - z) / (d || 1);
      if (W.wardT > 0) { r.ox -= nx * 3; r.oz -= nz * 3; r.bounce = 1.2; sfx('block'); return; }
      if (W.inv > 0) return;
      W.signal -= 1; W.inv = 1.3; sfx('hit'); FLOW.flash();
      for (let s = 0; s < 6; s++) tryMove(W.px + nx * 0.5, W.pz + nz * 0.5);
      if (W.signal <= 0) FLOW.signalLost();
      FLOW.hud();
    }
  });
}
function updateNear() {
  let best = null, bd = 2.8;
  W.ents.forEach(r => {
    const e = r.e; if (!e.id && r.type !== 'vault') return;
    if (!['npc', 'station', 'clue', 'courier', 'sign', 'vault'].includes(r.type)) return;
    if (e.hidden && !r.hiddenOK) return;
    if (e.hidden === 'sight' && !W.sight && r.type === 'clue') return;
    if (r.type === 'clue' && S.lvl.clues.includes(e.id)) return;
    if (r.type === 'courier' && S.lvl.courier[e.id]) return;
    const d = Math.hypot(W.px - e.x, W.pz - e.z) - (r.type === 'vault' ? 1.5 : 0);
    if (d < bd) { bd = d; best = r; }
  });
  if (best !== W.near) { W.near = best; FLOW.prompt(best); }
}
function useNear() { if (W.near) FLOW.interact(W.near); } // not named interact: d_flow's interact(r) shares this scope
function animate(dt) {
  const t = W.time;
  if (W.sky) W.sky.rotation.y = t * 0.01;
  if (W.motes) { const a = W.motes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { a.array[i * 3 + 1] += Math.sin(t * 0.6 + i) * dt * 0.25; } a.needsUpdate = true; }
  W.ents.forEach(r => {
    if (r.marker && r.marker.visible) { r.marker.rotation.y = t * 2; r.marker.position.y += Math.sin(t * 3) * 0.004; }
    if (r.spark) r.spark.rotation.y = t * 3;
    if (r.obj && r.obj.userData.spin) r.obj.userData.spin.rotation.y = t;
    if (r.obj && r.obj.userData.lights) r.obj.userData.lights.forEach((m, i) => { m.material = ((t * 3 + i) % 2) < 1 ? mat('glow', { glow: 1 }) : mat(5); });
    if (r.type === 'npc' && r.obj) {
      const d = Math.hypot(W.px - r.e.x, W.pz - r.e.z);
      if (d < 7) { const want = Math.atan2(r.e.x - W.px, r.e.z - W.pz); r.obj.rotation.y += (((want - r.obj.rotation.y + Math.PI * 3) % TAU) - Math.PI) * Math.min(1, dt * 3); }
      r.obj.position.y = Math.sin(t * 2 + r.e.x) * 0.03;
    }
    if (r.label) r.label.visible = r.label.visible && true;
    if (r.type === 'hazard' && r.obj.userData.spin) r.obj.userData.spin.rotation.set(t * 2, t * 3, 0);
    if (r.type === 'vault') { r.seal.userData.spin.rotation.y = t * 1.5; }
  });
  if (W.echoFx) { W.echoT += dt; const s = 1 + W.echoT * 18; W.echoFx.scale.set(s, s, s); W.echoFx.material.opacity = Math.max(0, 0.9 - W.echoT * 1.4); if (W.echoT > 0.7) { W.root.remove(W.echoFx); W.echoFx = null; } }
  if (W.traceObj) { W.traceT -= dt; W.traceObj.children.forEach(d => { d.position.y = 0.25 + Math.sin(t * 6 - d.userData.i * 0.3) * 0.12; }); if (W.traceT <= 0) { W.root.remove(W.traceObj); W.traceObj = null; } }
  if (W.avatar && W.inv > 0 && !HEADLESS) W.avatar.visible = Math.floor(W.inv * 12) % 2 === 0; else if (W.avatar) W.avatar.visible = true;
  FLOW.tickFx(dt);
}
function markSolvedVisual(id) {
  const r = W.byId[id]; if (!r) return;
  if (r.marker) r.marker.visible = false;
}
function vaultReady(on) { const r = W.byId.__vault; if (r) r.marker.visible = on; }
