// Real-browser-path UI flow test: loads the built game in jsdom WITHOUT __HEADLESS / __AUTO and drives
// the actual DOM (title, studio, level card, dialogue, stations, choices, vault, menus, settings, save).
// Run: cd test && DIST=/tmp/qa/index.html node ui_flow.js
'use strict';
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.DIST ? path.resolve(process.env.DIST) : path.join(root, 'dist/index.html'), 'utf8');
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const threeSrc = fs.readFileSync(require.resolve('three/build/three.min.js'), 'utf8');
const VERBOSE = !!process.env.VERBOSE;

let fails = 0, checks = 0;
const errors = [];
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('  FAIL', m); } else if (VERBOSE) console.log('  ok', m); };
const section = s => console.log('- ' + s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
process.on('unhandledRejection', e => { errors.push('unhandledRejection: ' + (e && e.stack || e)); });

// ---------- fakes ----------
function fakeCtx2d() {
  const store = {};
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return s => ({ width: String(s).length * 10 });
      if (k === 'canvas') return null;
      if (k === 'getImageData' || k === 'createImageData') return (a, b, c, d2) => ({ data: new Uint8ClampedArray(4 * (c || a || 1) * (d2 || b || 1)) });
      return () => ({ addColorStop() {} }); // gradients, patterns; everything else ignores the result
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function fakeAudioContext() {
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = extra => Object.assign({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), detune: param(), Q: param(), pan: param(), type: '', buffer: null }, extra || {});
  return class FakeAC {
    constructor() { this.state = 'running'; this.sampleRate = 8000; this.currentTime = 0; this.destination = node(); FakeAC.made = (FakeAC.made || 0) + 1; }
    resume() { this.state = 'running'; return Promise.resolve(); }
    createGain() { return node(); } createOscillator() { return node(); } createBiquadFilter() { return node(); }
    createConvolver() { return node(); } createStereoPanner() { return node(); } createBufferSource() { return node(); }
    createBuffer(ch, len) { const d = new Float32Array(Math.max(1, len | 0)); return { getChannelData: () => d, length: d.length }; }
  };
}

// ---------- game instance ----------
function makeGame(opt) {
  opt = opt || {};
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack || e.stack || e.message)));
  vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://example.test/', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  if (opt.storage) Object.keys(opt.storage).forEach(k => w.localStorage.setItem(k, opt.storage[k]));
  w.HTMLCanvasElement.prototype.getContext = () => fakeCtx2d();
  // manual animation frames
  const raf = [];
  w.requestAnimationFrame = cb => { raf.push(cb); return raf.length; };
  w.cancelAnimationFrame = () => {};
  let now = 1000;
  w.__frames = (n, ms) => { for (let i = 0; i < (n || 1); i++) { now += ms || 16; const q = raf.splice(0); q.forEach(cb => cb(now)); } };
  if (opt.audio) w.AudioContext = fakeAudioContext();
  if (opt.claude) w.claude = opt.claude;
  if (opt.noThree) { try { inline.forEach(s => w.eval(s)); } catch (e) { w.__bootError = e; } return w; }
  if (opt.noWebGL) { w.eval(threeSrc); w.THREE.WebGLRenderer = function () { throw new Error('no WebGL'); }; try { inline.forEach(s => w.eval(s)); } catch (e) { w.__bootError = e; } return w; }
  w.eval(threeSrc);
  const T = w.THREE;
  let renders = 0;
  T.WebGLRenderer = function () { this.domElement = w.document.getElementById('c'); this.setPixelRatio = () => {}; this.setSize = () => {}; this.render = () => { renders++; }; };
  w.__renders = () => renders;
  inline.forEach(s => w.eval(s));
  return w;
}

// ---------- DOM helpers ----------
function H(w) {
  const d = w.document;
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const top = () => { const o = d.getElementById('overlays'); return o.lastElementChild; };
  const click = el => { if (!el) throw new Error('click on missing element'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const codeOf = k => ({ ' ': 'Space', Enter: 'Enter', Escape: 'Escape', Tab: 'Tab', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Shift: 'ShiftLeft', '-': 'Minus', '=': 'Equal' }[k] || (/^[0-9]$/.test(k) ? 'Digit' + k : /^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : k));
  const key = (k, type, target) => {
    const t = target || d.activeElement || d.body;
    const ev = new w.KeyboardEvent(type || 'keydown', { key: k, code: codeOf(k), bubbles: true, cancelable: true });
    t.dispatchEvent(ev); return ev;
  };
  const press = (k, target) => { const e = key(k, 'keydown', target); key(k, 'keyup', target); return e; };
  const D = w.GAME.debug;
  const frames = (n, ms) => w.__frames(n, ms);
  const dlgOn = () => $('#dlg').classList.contains('on');
  // advance all queued dialogue lines with Space; answers choices with picker(i) or 1
  async function talkThrough(picker, max) {
    let lines = 0, choices = 0;
    for (let guard = 0; guard < (max || 200); guard++) {
      await sleep(140);
      if (!dlgOn()) { await sleep(160); if (!dlgOn()) break; }
      if ($('#dlg').classList.contains('choice')) {
        const n = $$('#dlg .opt').length, i = picker ? picker(n, choices) : 0;
        press(String(i + 1)); choices++;
      } else {
        press(' '); // first press completes the typing
        if (dlgOn() && !$('#dlg').classList.contains('choice')) press(' ');
        lines++;
      }
    }
    return { lines, choices };
  }
  const waitFor = async (f, ms, what) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 3000)) { if (f()) return true; await sleep(20); } ok(false, 'timed out waiting for ' + (what || f)); return false; };
  return { d, $, $$, top, click, key, press, D, frames, dlgOn, talkThrough, waitFor };
}

// solve a mounted challenge (.ui-ch) by real DOM interaction
function solveDom(w, h, rootEl, ch) {
  const { click } = h, sol = w.GAME.debug.CORE.solution(ch);
  const q = s => rootEl.querySelector(s), qa = s => [...rootEl.querySelectorAll(s)];
  switch (ch.kind) {
    case 'choice': click(qa('.ui-opt')[sol]); break;
    case 'order': sol.forEach(txt => { const c = qa('.ui-pool .ui-chip').find(b => b.textContent === w.GAME.debug.CORE.fmt(txt, w.GAME.debug.S())); click(c); }); break;
    case 'match': {
      const L = qa('[data-l]'), R = qa('[data-r]');
      ch.pairs.forEach((p, i) => { click(L[i]); click(R.find(b => +b.dataset.r === i)); });
      break;
    }
    case 'bits': qa('.ui-bit').forEach((b, i) => { if (sol[i]) click(b); }); break;
    case 'input': { const inp = q('.ui-input'); inp.value = sol; inp.dispatchEvent(new w.Event('input', { bubbles: true })); break; }
    case 'sort': ch.items.forEach((it, i) => { click(q(`.ui-pool [data-item="${i}"]`)); click(qa('.ui-bucket-h')[it[1]]); }); break;
    case 'path': sol.slice(1).forEach(id => { const k = ch.nodes.findIndex(n => n.id === id); click(q(`.ui-node[data-ni="${k}"]`)); }); break;
    case 'fields': qa('.ui-select').forEach((s, i) => { s.value = String(sol[i]); s.dispatchEvent(new w.Event('change', { bubbles: true })); }); break;
  }
  const chk = q('.ui-check'); if (chk && !chk.hidden) click(chk);
  return !!q('.ui-continue');
}
// make a deliberately wrong answer where it is easy to do
function wrongDom(w, h, rootEl, ch) {
  const { click } = h, qa = s => [...rootEl.querySelectorAll(s)], q = s => rootEl.querySelector(s);
  if (ch.kind === 'choice') { click(qa('.ui-opt')[(ch.answer + 1) % ch.options.length]); click(q('.ui-check')); return true; }
  if (ch.kind === 'input') { const inp = q('.ui-input'); inp.value = 'zzz wrong'; inp.dispatchEvent(new w.Event('input', { bubbles: true })); click(q('.ui-check')); return true; }
  if (ch.kind === 'fields') { qa('.ui-select').forEach((s, i) => { s.value = String((ch.fields[i].answer + 1) % ch.fields[i].options.length); s.dispatchEvent(new w.Event('change', { bubbles: true })); }); click(q('.ui-check')); return true; }
  if (ch.kind === 'bits') { click(qa('.ui-bit')[0]); if (CORE_CHECK(w, ch, qa)) return false; click(q('.ui-check')); return true; }
  return false;
}
function CORE_CHECK(w, ch, qa) { return w.GAME.debug.CORE.check(ch, qa('.ui-bit').map(b => +b.textContent)); }

// walk toward (x,z) by holding real arrow keys while stepping frames
async function walkTo(w, h, x, z, maxFrames) {
  const { D, key, frames } = h, W = D.W;
  W.camYaw = 0; // up = -z, right = +x with yaw 0
  const held = new Set();
  const set = (k, on) => { if (on && !held.has(k)) { key(k, 'keydown', w.document.body); held.add(k); } else if (!on && held.has(k)) { key(k, 'keyup', w.document.body); held.delete(k); } };
  let n = 0;
  for (; n < (maxFrames || 600); n++) {
    const dx = x - W.px, dz = z - W.pz;
    if (Math.hypot(dx, dz) < 0.35) break;
    const dbx = 0.08, dbz = 0.08;
    set('ArrowRight', dx > dbx); set('ArrowLeft', dx < -dbx); set('ArrowUp', dz < -dbz); set('ArrowDown', dz > dbz);
    frames(1, 16);
  }
  [...held].forEach(k => set(k, false));
  frames(1);
  return Math.hypot(x - W.px, z - W.pz) < 1.2;
}
// teleport next to a thing (debug), then walk the last step with real keys
async function approach(w, h, e, real) {
  const { D, frames } = h, W = D.W;
  let tx = e.x, tz = e.z + 1.8;
  if (W.nav && CORE_BLOCKED(D, tx, tz)) { // pick the nearest free spot by the thing
    const prev = W.nav.bfs(W.px, W.pz), k = W.nav.nearestReached(prev, e.x, e.z, 2.2);
    if (k >= 0) { const p = W.nav.route(prev, k).pop(); tx = p[0]; tz = p[1]; }
  }
  if (!real) { W.px = tx; W.pz = tz; if (!CORE_BLOCKED(D, tx, tz + 1.2)) W.pz = tz + 1.2; D.step(0.016); }
  else { // follow the nav grid route (like Trace) with real arrow keys
    const prev = W.nav.bfs(W.px, W.pz), k = W.nav.nearestReached(prev, tx, tz, 2);
    const route = k >= 0 ? W.nav.route(prev, k) : [];
    if (VERBOSE) console.log('    route', route.length, 'from', W.px.toFixed(1), W.pz.toFixed(1), JSON.stringify(route.slice(0,6)), 'playing', D.F.started, D.F.overlay, D.F.dialog, JSON.stringify(W.keys));
    for (let i = 1; i < route.length; i++) { const okk = await walkTo(w, h, route[i][0], route[i][1], 120); if (VERBOSE && !okk) { console.log('    stuck at', W.px.toFixed(2), W.pz.toFixed(2), 'wp', route[i], D.F.overlay, D.F.dialog, JSON.stringify(W.keys), h.d.getElementById('overlays').innerHTML.slice(0,200)); break; } }
    if (VERBOSE) console.log('    at', W.px.toFixed(1), W.pz.toFixed(1), 'target', tx, tz);
  }
  await walkTo(w, h, tx, tz, real ? 1500 : 200);
  frames(2);
}

async function openStationViaDom(w, h, e, opts) {
  opts = opts || {};
  const { $, $$, top, click, press, D, waitFor, frames } = h, S = D.S();
  await approach(w, h, e, opts.realWalk);
  ok(D.W.near && D.W.near.e.id === e.id, `L${D.W.L.id} near ${e.id} (prompt shows)`);
  ok(/Begin|Review/.test(h.d.getElementById('prompt').textContent), `prompt for ${e.id}: ${h.d.getElementById('prompt').textContent}`);
  press(' ');
  await waitFor(() => top() && top().classList.contains('station'), 1500, 'station panel ' + e.id);
  // teach slides
  for (let i = 0; i < e.teach.length; i++) {
    const next = top().querySelector('[data-a=next]');
    ok(next && (i + 1 < e.teach.length ? /Next/ : /Try it/).test(next.textContent), `slide ${i + 1} button`);
    if (i === 1 && opts.back) { click(top().querySelector('[data-a=back]')); ok(/1 of/.test(top().querySelector('.kicker').textContent), 'Back goes to slide 1'); click(top().querySelector('[data-a=next]')); }
    click(top().querySelector('[data-a=next]'));
  }
  const ch = e.challenge, chRoot = top().querySelector('.ui-ch');
  ok(!!chRoot, `challenge mounted for ${e.id}`);
  const seeds0 = S.seeds, light0 = S.light;
  if (opts.hint && ch.hint) {
    const hb = chRoot.querySelector('.ui-hint-btn');
    ok(hb && !hb.disabled, 'hint button enabled with seeds');
    click(hb);
    ok(S.seeds === seeds0 - 1, `hint costs one lotus seed (${seeds0} -> ${S.seeds})`);
    ok(!chRoot.querySelector('.ui-hint').hidden, 'hint revealed');
    await sleep(10); frames(20);
    ok(h.d.getElementById('hud-stats').textContent.includes('✿ ' + S.seeds), 'HUD shows new seed count');
  }
  let wrong = false;
  if (opts.wrong) {
    wrong = wrongDom(w, h, chRoot, ch);
    if (wrong) ok(chRoot.querySelector('.ui-fb').classList.contains('ui-bad'), 'wrong answer shows feedback');
  }
  ok(solveDom(w, h, chRoot, ch), `${e.id} solved via DOM (${ch.kind})`);
  if (opts.enter) { h.d.activeElement.blur(); press('Enter', h.d.body); }
  else { const c = chRoot.querySelector('.ui-continue'); click(c); click(c); }
  ok(S.lvl.solved[e.id], `${e.id} marked solved`);
  if (wrong || opts.hint) ok(S.streak === 0, 'streak reset after a mistake or hint');
  if (e.learn) {
    await waitFor(() => top() && top().classList.contains('learncard'), 1000, 'learn card');
    ok(top().querySelector('h2').textContent.length > 0, 'learn card title');
    click(top().querySelector('.primary'));
  }
  ok(!top() || !top().classList.contains('station'), 'station panel closed');
  await sleep(40);
  const gained = S.light - light0, firstTry = !wrong && !opts.hint;
  ok(gained === 10 + (firstTry ? 5 + Math.min(S.streak, 5) * 3 : 0), `${e.id} light counted once (+${gained})`);
  return gained;
}

async function clickLevelCard(h, optional) {
  const { top, waitFor, click } = h;
  if (optional) { await sleep(60); if (!(top() && top().classList.contains('levelcard'))) return false; }
  await waitFor(() => top() && top().classList.contains('levelcard'), 2000, 'level card');
  click(top().querySelector('.primary'));
  return true;
}
async function finishIntro(h, picker) {
  await h.talkThrough(picker);
  const { top, click, waitFor } = h;
  await sleep(50);
  if (top() && top().classList.contains('ability')) { click(top().querySelector('.primary')); await sleep(40); }
  await waitFor(() => h.D.F.started && !h.D.F.overlay && !h.D.F.dialog, 2000, 'level playable after intro');
}

// play one level: stations via DOM, other objectives via debug walking helpers, vault via DOM
async function playLevel(w, h, id, o) {
  o = o || {};
  const { D, top, click, press, $, $$, waitFor, frames, talkThrough } = h, S = D.S(), CORE = D.CORE;
  const L = D.W.L;
  ok(L.id === id, `level ${id} is built`);
  for (const e of L.entities.filter(e => e.hidden)) {
    const p = e.points ? { x: e.points[0][0], z: e.points[0][1] } : { x: e.x, z: e.z };
    if (e.hidden === 'echo') { D.W.cd.echo = 0; D.W.px = p.x; D.W.pz = p.z + 1.2; frames(1); press('q', h.d.body); frames(1); }
    if (e.hidden === 'sight' && !D.W.sight) { press('r', h.d.body); frames(1); }
    ok(D.rec(e.id).hiddenOK, `L${id} ${e.id} revealed by ${e.hidden} key`);
  }
  let first = true;
  for (const e of CORE.objectivesOf(L)) {
    if (S.lvl.solved[e.id]) continue;
    if (e.type === 'station') { await openStationViaDom(w, h, e, first && o.firstStation ? o.firstStation : { enter: !!o.enterStations }); first = false; }
    else if (e.type === 'courier') {
      await approach(w, h, e); press(' '); await sleep(30);
      ok(D.carrying() && D.carrying().id === e.id, `L${id} picked up ${e.id}`);
      frames(20); ok($('#hud-level').textContent.includes('Carrying'), 'HUD shows carried item');
      const to = L.entities.find(x => x.id === e.to); await approach(w, h, to); press(' ');
      await talkThrough(o.picker);
      if (e.learn) { await waitFor(() => top() && top().classList.contains('learncard'), 1000, 'learn card after delivery'); click(top().querySelector('.primary')); }
      ok(S.lvl.solved[e.id], `L${id} delivered ${e.id}`);
    } else if (e.type === 'pads') {
      const r = D.rec(e.id), vals = e.values, n = vals.length; let mask = -1;
      for (let m = 0; m < (1 << n); m++) { let s = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) s += vals[i]; if (s === e.target) { mask = m; break; } }
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { await D.go(r.plates[i].x, r.plates[i].z); await D.go(r.plates[i].x, r.plates[i].z + 3.5); }
      if (e.learn) { await waitFor(() => top() && top().classList.contains('learncard'), 1000, 'learn card after pads'); click(top().querySelector('.primary')); }
      ok(S.lvl.solved[e.id], `L${id} pads ${e.id}`);
    } else if (e.type === 'beacons') {
      for (const p of D.rec(e.id).points) await D.go(p.x, p.z);
      if (e.learn) { await waitFor(() => top() && top().classList.contains('learncard'), 1000, 'learn card after beacons'); click(top().querySelector('.primary')); }
      ok(S.lvl.solved[e.id], `L${id} beacons ${e.id}`);
    } else if (e.type === 'npc') {
      await approach(w, h, e); press(' '); await talkThrough(o.picker);
      if (e.learn && top() && top().classList.contains('learncard')) click(top().querySelector('.primary'));
      ok(S.lvl.solved[e.id], `L${id} npc ${e.id}`);
    }
    await sleep(10);
    ok(!D.F.overlay && !D.F.dialog, `L${id} no overlay stuck after ${e.id} (overlay=${D.F.overlay})`);
  }
  for (const e of L.entities.filter(e => e.type === 'npc' && !S.lvl.talked[e.id])) { await approach(w, h, e); press(' '); await talkThrough(o.picker); await sleep(20); if (top() && top().classList.contains('learncard')) click(top().querySelector('.primary')); }
  for (const e of L.entities.filter(e => e.type === 'clue' && !e.virtual && !S.lvl.clues.includes(e.id))) {
    if (e.hidden === 'sight' && !D.W.sight) { press('r', h.d.body); frames(1); }
    await approach(w, h, e); press(' '); await sleep(60);
    if (top() && top().classList.contains('cluecard')) click(top().querySelector('.primary'));
    ok(S.lvl.clues.includes(e.id), `L${id} clue ${e.id} picked up (near: ${D.W.near && (D.W.near.e.id || D.W.near.type)}, sight ${D.W.sight}, at ${D.W.px.toFixed(1)},${D.W.pz.toFixed(1)})`);
  }
  if (D.W.sight) { press('r', h.d.body); frames(1); }
  ok(D.allRequiredDone(), `L${id} all required done`);
  frames(20);
  ok($('#hud-level li.vault.ready'), 'HUD shows vault ready');
  if (!globalThis.__hudChecked) { globalThis.__hudChecked = true;
    const hl = $('#hud-level');
    ok(!hl.querySelector('.lv, .opt'), 'goals panel uses its own classes, not the big level-card and dialogue-choice styles');
    const sum = hl.querySelector('li.sum');
    ok(sum && /\d+ done/.test(sum.textContent) && hl.querySelectorAll('li.ok').length === 1, 'finished goals fold into one line: ' + (sum && sum.textContent));
    ok(/\d+\/\d+/.test(hl.querySelector('.hud-n').textContent), 'goals header shows a count');
    press('g', h.d.body); frames(2);
    ok(S.settings.goalsFold === true && !hl.querySelector('ul') && hl.querySelector('.hud-next'), 'G folds the goals list down to the next goal');
    ok(JSON.parse(w.localStorage.getItem('indrajala-save-v1')).settings.goalsFold === true, 'folded goals are remembered');
    click(hl.querySelector('[data-a=goals]')); frames(2);
    ok(S.settings.goalsFold === false && hl.querySelector('ul li.vault.ready'), 'clicking the goals header opens the list again');
  }
  // vault
  const v = L.vault; await approach(w, h, { x: v.x, z: v.z + 1.2 });
  ok(D.W.near && D.W.near.type === 'vault', 'near vault');
  press(' ');
  await talkThrough(o.picker);
  await waitFor(() => top() && top().classList.contains('vault'), 2000, 'vault panel');
  for (let i = 0; i < v.locks.length; i++) {
    const btn = top().querySelector(`.lock[data-i="${i}"]`);
    ok(btn && !btn.disabled, `lock ${i} button`);
    click(btn);
    const chRoot = top().querySelector('.ui-ch');
    if (i === 0 && o.lockBack) { click(top().querySelector('.back')); ok(top().querySelector('.locks'), 'Back to the locks'); click(top().querySelector(`.lock[data-i="0"]`)); }
    const r2 = top().querySelector('.ui-ch');
    if (i === 0 && o.wrongLock) { if (wrongDom(w, h, r2, v.locks[i].challenge)) ok(r2.querySelector('.ui-fb.ui-bad'), 'vault wrong answer feedback'); }
    ok(solveDom(w, h, r2, v.locks[i].challenge), `L${id} lock ${i} solved via DOM`);
    if (i === v.locks.length - 1 && o.enterContinue) { h.d.activeElement.blur(); press('Enter', h.d.body); } // Enter with focus outside a button continues
    else click(r2.querySelector('.ui-continue'));
    ok(S.lvl.locks[i], `lock ${i} open`);
    await sleep(10);
  }
  // outro dialogue, then complete panel
  await talkThrough(o.picker);
  if (id === 30) return;
  await waitFor(() => top() && top().classList.contains('done'), 3000, 'level complete panel');
  ok(S.stars[id] >= 1, `L${id} stars recorded`);
}

// ======================= main =======================
(async () => {
  // ---------- 1. fresh start, no audio ----------
  section('boot, title, studio, level 1 (no AudioContext)');
  let w = makeGame(), h = H(w), D = h.D;
  const { $, $$, top, click, press, waitFor, frames } = h;
  ok(!$('#loading'), 'loading removed');
  ok(top() && top().classList.contains('title'), 'title screen shown');
  ok(!$('[data-a=cont]'), 'no Continue on a fresh start');
  frames(3); ok(w.__renders() >= 3, 'frames render');
  // help + settings from the title
  click($('[data-a=help]')); ok(top().classList.contains('help'), 'help from title');
  click(top().querySelector('.x')); ok(top().classList.contains('title'), 'help closed back to title');
  click($('[data-a=set]')); ok(top().classList.contains('settings'), 'settings from title');
  const vol = top().querySelector('#s-master'); vol.value = '0.3'; vol.dispatchEvent(new w.Event('input', { bubbles: true }));
  ok(D.S().settings.master === 0.3, 'volume slider changes setting');
  const red = top().querySelector('#s-reduce'); red.checked = true; red.dispatchEvent(new w.Event('change', { bubbles: true }));
  ok(D.S().settings.reduce === true, 'reduce toggle');
  red.checked = false; red.dispatchEvent(new w.Event('change', { bubbles: true }));
  click(top().querySelector('[data-a=ok]')); ok(top().classList.contains('title'), 'settings Done');
  click($('[data-a=new]'));
  await waitFor(() => top() && top().classList.contains('studio'), 1000, 'studio');
  ok(top() && top().classList.contains('studio'), 'avatar studio after Begin');
  ok(!top().querySelector('.x'), 'new-journey studio is not closable');
  click(top().querySelector('[data-k=body]:not([data-v=courier]):not(:disabled)'));
  ok(D.S().avatar.body !== 'courier', 'body changed: ' + D.S().avatar.body);
  click(top().querySelector('[data-k=shade][data-v="2"]')); ok(D.S().avatar.shade === 2, 'colour changed');
  ok(top().querySelector('[data-k=hat][data-v=crown]').disabled, 'locked hat is disabled');
  click(top().querySelector('[data-k=hat][data-v=none]'));
  // typing in the name box must not trigger game keys
  const inp = top().querySelector('#pname'); inp.focus(); inp.value = '';
  const mutedBefore = D.S().settings.muted;
  for (const ch of 'Mira Hm') { h.key(ch, 'keydown', inp); inp.value += ch; inp.dispatchEvent(new w.Event('input', { bubbles: true })); h.key(ch, 'keyup', inp); }
  ok(D.S().settings.muted === mutedBefore, 'typing M in the name box does not mute');
  ok(top().classList.contains('studio'), 'typing H/C in the name box opens nothing');
  ok(D.S().name === 'Mira Hm', 'name typed: ' + D.S().name);
  click(top().querySelector('[data-a=go]'));
  await clickLevelCard(h);
  // intro dialogue via Space
  ok(h.dlgOn() || (await waitFor(h.dlgOn, 1000, 'intro dialogue')), 'intro dialogue box shows');
  await sleep(150);
  ok($('#dlg .who').textContent.length > 0, 'speaker name shows');
  const r0 = await h.talkThrough();
  ok(r0.lines >= 5, 'advanced intro lines with Space: ' + r0.lines);
  await finishIntro(h);
  ok(D.S().lvl.introDone, 'intro done');
  frames(20);
  ok($('#hud-level').textContent.includes('Level 1'), 'HUD level shows');
  ok($('#hud-stats').textContent.includes('✿'), 'HUD stats show');
  ok($('#hud-abil').textContent.includes('Dash'), 'HUD shows Dash');

  // ---- held Space (key repeat) must not skip dialogue ----
  { const sign = D.W.L.entities.find(e => e.type === 'sign'); await approach(w, h, sign); press(' ', h.d.body); await sleep(160);
    ok(h.dlgOn(), 'sign opens a dialogue line');
    const rep = () => h.d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', code: 'Space', repeat: true, bubbles: true, cancelable: true }));
    for (let i = 0; i < 10; i++) { rep(); await sleep(20); }
    ok(h.dlgOn(), 'auto-repeat Space does not close the line');
    await h.talkThrough(); ok(!h.dlgOn() && FLOWplaying(D), 'line closed by a real press');
    for (let i = 0; i < 5; i++) { rep(); await sleep(30); }
    ok(!h.dlgOn(), 'auto-repeat Space does not re-open the sign'); }
  // ---- studio from the field keeps the camera ----
  D.W.camYaw = 1.1; D.W.camDist = 9; press('c', h.d.body); await sleep(40); press('Escape');
  ok(Math.abs(D.W.camYaw - 1.1) < 1e-9 && D.W.camDist === 9, 'closing the studio restores the camera');
  D.W.camYaw = 0; D.W.camDist = 14;
  // ---- walk with ArrowUp ----
  const z0 = D.W.pz;
  h.key('ArrowUp', 'keydown', h.d.body); frames(30); h.key('ArrowUp', 'keyup', h.d.body); frames(5);
  ok(D.W.pz < z0 - 1, `ArrowUp walks away from camera (${z0.toFixed(1)} -> ${D.W.pz.toFixed(1)})`);
  const z1 = D.W.pz; frames(10); ok(Math.abs(D.W.pz - z1) < 0.01, 'stops on keyup');
  // dash
  h.key('ArrowUp', 'keydown', h.d.body); press('Shift', h.d.body); ok(D.W.dashT > 0, 'Shift dashes'); frames(10); h.key('ArrowUp', 'keyup', h.d.body); frames(2);

  // ---- menus ----
  section('menus: Tab, Esc, H, C, M');
  press('Tab', h.d.body); ok(top() && top().classList.contains('codex'), 'Tab opens satchel/codex');
  click(top().querySelector('[data-t=codex]')); ok(top().querySelector('.find'), 'codex tab');
  const find = top().querySelector('.find'); find.focus(); h.key('m', 'keydown', find); ok(!D.S().settings.muted, 'M in codex search does not mute');
  click(top().querySelector('[data-t=journey]')); ok(top().textContent.includes('Your journey'), 'journey tab');
  top().querySelector('.tab').focus(); press('Tab'); ok(!top() || !top().classList.contains('codex'), 'Tab closes codex');
  ok(D.F.overlay === 0, 'overlay count back to 0');
  press('h', h.d.body); ok(top() && top().classList.contains('help'), 'H opens help');
  press('Escape'); ok(!top(), 'Esc closes help');
  press('c', h.d.body); await sleep(40); ok(top() && top().classList.contains('studio'), 'C opens studio');
  ok(top().querySelector('.x'), 'in-game studio closable');
  press('Escape'); ok(!top(), 'Esc closes studio');
  press('m', h.d.body); ok(D.S().settings.muted, 'M mutes'); press('m', h.d.body); ok(!D.S().settings.muted, 'M unmutes');
  // Esc menu and every button
  const menuBtn = async (a, cls) => {
    press('Escape', h.d.body); await sleep(40);
    ok(top() && top().classList.contains('menu'), 'Esc opens menu for ' + a);
    click(top().querySelector(`[data-a=${a}]`)); await sleep(40);
    if (cls) ok(top() && top().classList.contains(cls), `menu ${a} opens ${cls}`);
  };
  await menuBtn('res'); ok(!top() && D.F.overlay === 0, 'Resume closes menu');
  await menuBtn('codex', 'codex'); press('Escape'); ok(top() && top().classList.contains('menu'), 'Esc from codex returns to menu'); press('Escape'); ok(!top(), 'Esc closes menu');
  await menuBtn('ava', 'studio'); click(top().querySelector('[data-a=go]')); ok(top() && top().classList.contains('menu'), 'studio Done back to menu'); click(top().querySelector('.x')); ok(!top(), 'menu ×');
  await menuBtn('set', 'settings');
  const mu = top().querySelector('#s-muted'); mu.checked = true; mu.dispatchEvent(new w.Event('change', { bubbles: true })); ok(D.S().settings.muted, 'mute toggle');
  mu.checked = false; mu.dispatchEvent(new w.Event('change', { bubbles: true }));
  const pu = top().querySelector('#s-pulse'); pu.checked = true; pu.dispatchEvent(new w.Event('change', { bubbles: true })); ok(D.S().settings.pulse, 'pulse toggle');
  ['s-music', 's-sfx'].forEach(id => { const s = top().querySelector('#' + id); s.value = '0.2'; s.dispatchEvent(new w.Event('input', { bubbles: true })); });
  ok(D.S().settings.music === 0.2 && D.S().settings.sfx === 0.2, 'music/sfx sliders');
  click(top().querySelector('[data-a=ok]')); press('Escape'); ok(!top(), 'closed settings + menu');
  await menuBtn('help', 'help'); press('Escape'); press('Escape'); ok(!top() && D.F.overlay === 0, 'help + menu closed');
  await menuBtn('sel', 'select'); ok(top().querySelectorAll('.lv:not(:disabled)').length === 1, 'only level 1 unlocked'); press('Escape'); ok(!top(), 'level select closes');
  ok(FLOWplaying(D), 'playing after all menus');

  // ---- signal loss from a hazard ----
  section('hazard: signal loss');
  const hz = D.W.ents.find(r => r.type === 'hazard');
  D.W.inv = 0; let hits = 0;
  for (let i = 0; i < 400 && hits < 5; i++) {
    D.W.px = hz.obj.position.x; D.W.pz = hz.obj.position.z; D.W.inv = 0;
    const s0 = D.W.signal; frames(1); if (D.W.signal < s0 || D.W.signal === 5 && s0 === 1) hits++;
  }
  ok(hits >= 5, 'hazard hits counted: ' + hits);
  ok(D.W.signal === 5, 'signal restored after loss');
  ok(Math.hypot(D.W.px - D.W.L.start[0], D.W.pz - D.W.L.start[1]) < 0.5, 'respawned at start');
  ok([...h.d.querySelectorAll('.toast')].some(t => /Signal lost/.test(t.textContent)), 'signal lost toast');
  frames(20); ok($$('#hud-stats .sig i.on').length === 5, 'HUD signal bars full again');

  // ---- level 1 ----
  section('level 1 via DOM');
  const L1 = D.W.L;
  // a dialogue choice by number key: Bhola
  const bhola = L1.entities.find(e => e.id === 'bhola');
  const seedsB = D.S().seeds;
  await approach(w, h, bhola); press(' ');
  const rb = { choices: 0 };
  for (let g = 0; g < 60; g++) {
    await sleep(140);
    if ($('#dlg').classList.contains('choice')) {
      // Enter right away is ignored (it may be the mash that skipped the last line)
      press('Enter'); ok(h.dlgOn() && $('#dlg').classList.contains('choice'), 'early Enter does not pick');
      press('ArrowDown'); ok(h.d.activeElement === $$('#dlg .opt')[1], 'ArrowDown moves focus to option 2');
      press('ArrowUp'); ok(h.d.activeElement === $$('#dlg .opt')[0], 'ArrowUp back to option 1');
      // AZERTY: the 1 key gives "&" without Shift; e.code is Digit1
      h.d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: '&', code: 'Digit1', bubbles: true, cancelable: true }));
      rb.choices++; break;
    }
    if (h.dlgOn()) { press(' '); if (h.dlgOn() && !$('#dlg').classList.contains('choice')) press(' '); }
  }
  await h.talkThrough(() => 0);
  ok(rb.choices === 1, 'choice answered with the 1 key (by code)');
  ok(D.S().flags.l01_told_bhola && D.S().seeds === seedsB + 1, 'choice effects applied (+1 seed)');
  // talk again: no second reward
  await approach(w, h, bhola); press(' '); await h.talkThrough(() => 0);
  ok(D.S().seeds === seedsB + 1, 'talking again does not re-award');
  // first station with real walking, Back, hint and a wrong answer
  await playLevel(w, h, 1, { firstStation: { realWalk: true, back: true, hint: true, wrong: true }, lockBack: true, wrongLock: true });
  ok(top().querySelector('[data-a=next]'), 'Next level button');
  await sleep(60); ok(top().querySelector('[data-a=next]') === h.d.activeElement, 'Next level is focused');
  const atDone = JSON.parse(JSON.stringify(D.S()));
  const lightAfter = D.S().light;
  click(top().querySelector('[data-a=next]'));
  await clickLevelCard(h);
  ok(D.W.L.id === 2 && D.S().level === 2, 'level 2 starts');
  ok(D.S().light === lightAfter, 'no extra light from Next');
  await finishIntro(h);
  ok(D.S().lvl.id === 2 && D.S().lvl.introDone, 'level 2 intro done');
  ok(D.hasAbility('echo'), 'echo unlocked in level 2');
  frames(20); ok($('#hud-level').textContent.includes('Level 2'), 'HUD level 2');
  const stars1 = D.S().stars[1];

  // restart level
  section('restart, level select, title continue');
  press('Escape', h.d.body); click(top().querySelector('[data-a=restart]'));
  await clickLevelCard(h); await finishIntro(h);
  ok(D.W.L.id === 2 && Object.keys(D.S().lvl.solved).length === 0, 'restart rebuilds level 2 fresh');
  press('Escape', h.d.body); click(top().querySelector('[data-a=sel]'));
  ok(top().querySelectorAll('.lv:not(:disabled)').length === 2, 'two levels unlocked');
  click(top().querySelector('.lv[data-i="1"]'));
  await clickLevelCard(h); await finishIntro(h);
  ok(D.W.L.id === 1 && D.S().stars[1] === stars1, 'replaying level 1 keeps stars');
  press('Escape', h.d.body); click(top().querySelector('[data-a=title]'));
  ok(top().classList.contains('title') && $('[data-a=cont]'), 'title with Continue');
  ok(!D.F.started, 'not started on title');
  frames(10); press(' ', h.d.body); press('Tab', h.d.body); ok(top().classList.contains('title'), 'keys do nothing on title');
  click($('[data-a=new]')); await sleep(60);
  ok(top().classList.contains('confirm'), 'new journey asks to confirm');
  ok(h.d.activeElement === top().querySelector('[data-a=no]'), 'confirm focuses the safe button');
  press('Escape'); ok(top().classList.contains('title') && D.S().stars[1], 'Esc keeps the journey');
  click($('[data-a=cont]')); await sleep(40);
  ok(D.W.L.id === 1, 'Continue resumes level 1 (no level card since intro was done): ' + D.W.L.id);
  ok(FLOWplaying(D) || (await waitFor(() => FLOWplaying(D), 2000, 'continue playable')), 'continue playable');
  const saved = JSON.parse(w.localStorage.getItem('indrajala-save-v1'));
  ok(saved && saved.level === 1 && saved.name === 'Mira Hm', 'localStorage save written');

  // ---------- 1b. page closed on the level-complete panel ----------
  section('reload on the level-complete panel, boot via claude.hot.ready');
  w.close();
  w = makeGame({ claude: { hot: { ready(cb) { cb({ S: atDone }); }, snapshot() {} } } }); h = H(w); D = h.D;
  ok(h.$('[data-a=cont]') && /Level 1 ·/.test(h.$('[data-a=cont]').textContent), 'Continue: level 1');
  h.click(h.$('[data-a=cont]')); await sleep(60);
  ok(FLOWplaying(D) && D.allRequiredDone(), 'resumed with every trial done');
  await approach(w, h, { x: D.W.L.vault.x, z: D.W.L.vault.z + 1.2 }); h.press(' ');
  await h.talkThrough();
  await h.waitFor(() => h.top() && h.top().classList.contains('done'), 3000, 'level complete panel again');
  ok(h.top() && h.top().classList.contains('done'), 'vault with every lock open leads to the level-complete panel');
  ok(D.S().light === atDone.light, 'no light from re-finishing');
  h.click(h.top().querySelector('[data-a=next]')); await clickLevelCard(h); await finishIntro(h);
  ok(D.W.L.id === 2, 'and on to level 2');

  // ---------- 2. save/restore via window.claude.hot ----------
  section('save/restore via claude.hot.data');
  const S2 = JSON.parse(JSON.stringify(D.S())); S2.level = 2; S2.lvl = null; S2.maxLevel = 2;
  w.close();
  w = makeGame({ claude: { hot: { data: { S: S2 } } }, audio: true }); h = H(w); D = h.D;
  ok(h.top().classList.contains('title'), 'title on restore');
  const cont = h.$('[data-a=cont]');
  ok(cont && /Level 2 ·/.test(cont.textContent), 'Continue shows level 2');
  ok(D.S().name === 'Mira Hm' && D.S().stars[1] >= 1, 'restored name and stars');
  h.click(cont);
  await clickLevelCard(h);
  ok(D.W.L.id === 2, 'Continue resumes level 2');
  await finishIntro(h);
  ok(w.AudioContext.made >= 1, 'audio context created after a gesture');
  h.press('m', h.d.body); h.press('m', h.d.body);
  // play level 2 with audio on
  section('level 2 via DOM (with fake audio)');
  await playLevel(w, h, 2, { enterStations: true, enterContinue: true });
  h.click(h.top().querySelector('[data-a=next]')); await clickLevelCard(h); await finishIntro(h);
  ok(D.W.L.id === 3, 'level 3 starts');

  // ---------- window resize, camera drag, zoom keys ----------
  w.dispatchEvent(new w.Event('resize')); h.frames(1);
  { const c = h.d.getElementById('c'), y0 = D.W.camYaw;
    c.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 100, clientY: 100, bubbles: true }));
    w.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 160, clientY: 100, bubbles: true }));
    w.dispatchEvent(new w.MouseEvent('pointerup', { bubbles: true }));
    ok(D.W.camYaw !== y0, 'dragging turns the camera'); D.W.camYaw = y0;
    const d0 = D.W.camDist; h.press('-', h.d.body); ok(D.W.camDist !== d0 || d0 === 26, 'minus zooms out'); D.W.camDist = d0; }
  // ---------- hint with no seeds left ----------
  { const st = D.W.L.entities.find(e => e.type === 'station' && e.challenge.hint);
    if (st) {
      const s0 = D.S().seeds; D.S().seeds = 0; await approach(w, h, st); h.press(' '); await sleep(60);
      for (let i = 0; i < st.teach.length; i++) h.click(h.top().querySelector('[data-a=next]'));
      const hb = h.top().querySelector('.ui-hint-btn'); ok(hb && hb.disabled, 'hint button disabled with 0 seeds');
      h.press('Escape'); await sleep(20); ok(!h.top() && FLOWplaying(D), 'Esc closes the station mid-challenge'); D.S().seeds = s0;
    } }
  // ---------- 3. more levels: jump with debug start then real DOM ----------
  const more = (process.env.LEVELS || '6,15,16,30').split(',').map(Number).filter(Boolean);
  for (const id of more) {
    section(`level ${id} via DOM`);
    D.S().maxLevel = Math.max(D.S().maxLevel, id);
    h.press('Escape', h.d.body); h.click(h.top().querySelector('[data-a=sel]'));
    const b = h.top().querySelector(`.lv[data-i="${id}"]`); ok(b && !b.disabled, `level ${id} selectable`);
    const resumes = D.S().level === id && D.S().lvl && D.S().lvl.introDone;
    h.click(b); ok(await clickLevelCard(h, resumes) !== resumes, 'level card only when not resuming'); await finishIntro(h);
    const L = D.W.L;
    if (L.unlock) ok(D.hasAbility(L.unlock), `${L.unlock} unlocked`);
    // every unlocked ability key does something, and the HUD lists it
    h.frames(20);
    if (D.hasAbility('trace')) { D.W.cd.trace = 0; h.press('t', h.d.body); ok(D.W.traceObj || D.W.lastRoute, 'T draws a trace'); }
    if (D.hasAbility('ward')) { D.W.cd.ward = 0; h.press('e', h.d.body); ok(D.W.wardT > 0 && D.W.shield.visible, 'E raises the ward'); }
    if (D.hasAbility('echo')) { D.W.cd.echo = 0; h.press('q', h.d.body); ok(D.W.cd.echo > 0, 'Q echoes'); }
    if (D.hasAbility('sight')) { h.press('r', h.d.body); ok(D.W.sight && h.d.body.classList.contains('sight'), 'R toggles Cipher Sight on'); h.press('r', h.d.body); ok(!D.W.sight, 'and off'); }
    ['dash', 'echo', 'trace', 'sight', 'ward'].filter(D.hasAbility).forEach(a => ok(h.$('#hud-abil').textContent.includes(a === 'sight' ? 'Cipher Sight' : a[0].toUpperCase() + a.slice(1)), `HUD lists ${a}`));
    h.frames(200); // let cooldowns, trace dots and the ward run out
    try { await playLevel(w, h, id, {}); } catch (e) { ok(false, `L${id} threw: ${e.stack}`); continue; }
    if (id === 30) {
      await h.waitFor(() => h.top() && h.top().classList.contains('ending'), 3000, 'ending screen');
      ok(D.S().done && D.S().ending, 'ending recorded: ' + D.S().ending);
      h.click(h.top().querySelector('[data-a=codex]')); ok(h.top().classList.contains('codex'), 'codex from ending');
      h.press('Escape'); ok(h.top().classList.contains('ending'), 'back to ending');
      h.click(h.top().querySelector('[data-a=title]')); ok(h.top().classList.contains('title'), 'title from ending');
    } else {
      h.click(h.top().querySelector('[data-a=next]')); await clickLevelCard(h); await finishIntro(h);
      ok(D.W.L.id === id + 1, `level ${id + 1} starts`);
    }
  }

  // ---------- resume where you left off, private cloud save, dark mode ----------
  section('resume at the same spot, cloud save, dark mode');
  {
    // a fresh journey on level 1, walk somewhere, then "close the tab"
    let wa = makeGame(); let ha = H(wa); let Da = ha.D;
    ha.click(ha.$('[data-a=new]')); await sleep(30);
    ha.click(ha.top().querySelector('[data-a=go]')); await clickLevelCard(ha); await finishIntro(ha);
    const L1 = Da.W.L; let tx = L1.start[0] + 3, tz = L1.start[1] - 3;
    for (let i = 0; i < 12 && CORE_BLOCKED(Da, tx, tz); i++) { tx += 1; }
    Da.W.px = tx; Da.W.pz = tz; ha.frames(160, 16);
    const st1 = JSON.parse(wa.localStorage.getItem('indrajala-save-v1'));
    ok(st1 && st1.lvl && Math.abs(st1.lvl.px - tx) < 0.2 && Math.abs(st1.lvl.pz - tz) < 0.2, 'standing spot saved: ' + (st1 && st1.lvl && [st1.lvl.px, st1.lvl.pz]));
    ok(st1 && st1.savedAt > 0, 'save carries a timestamp');
    wa.dispatchEvent(new wa.Event('pagehide'));
    const store = { 'indrajala-save-v1': wa.localStorage.getItem('indrajala-save-v1') };
    wa.close();
    wa = makeGame({ storage: store }); ha = H(wa); Da = ha.D;
    ok(/Welcome back/.test(ha.top().textContent), 'title says welcome back');
    ok(/Netweaver/.test(ha.top().textContent) && !/Indraj/i.test(ha.top().textContent), 'title shows the name Netweaver');
    ok(wa.document.title === 'Netweaver: The Jewel Net', 'tab title is Netweaver: ' + wa.document.title);
    ok(ha.d.activeElement === ha.$('[data-a=cont]') || ha.$('[data-a=cont]').hasAttribute('autofocus'), 'Continue is the first choice');
    ha.click(ha.$('[data-a=cont]')); await sleep(40);
    ok(Da.W.L.id === 1 && Math.abs(Da.W.px - tx) < 0.2 && Math.abs(Da.W.pz - tz) < 0.2, 'Continue puts the player back on the same spot: ' + [Da.W.px, Da.W.pz]);
    wa.close();

    // private cloud save: a newer journey stored there wins on the title screen
    const docs = {}; let sets = 0, lastPath = '';
    const mkClaude = () => ({ use: async name => {
      await sleep(5);
      if (name === 'user') return { id: async () => 'u123' };
      if (name === 'db') return { doc: p => ({ get: async () => { lastPath = p; return docs[p] ? { exists: true, data: () => Object.freeze(Object.assign({}, docs[p])), metadata: { fromCache: false } } : { exists: false, data: () => undefined, metadata: { fromCache: false } }; },
        set: async v => { sets++; lastPath = p; docs[p] = JSON.parse(JSON.stringify(v)); } }) };
      return null;
    } });
    const newer = JSON.parse(store['indrajala-save-v1']); newer.level = 4; newer.maxLevel = 4; newer.lvl = null; newer.savedAt = Date.now() + 60000;
    newer.codex = [{ title: (newer.codex[0] || {}).title, level: 1 }].filter(c => c.title);
    docs['data/users/u123/journey'] = { json: JSON.stringify(newer), savedAt: newer.savedAt, level: 4 };
    wa = makeGame({ storage: store, claude: mkClaude() }); ha = H(wa); Da = ha.D;
    await ha.waitFor(() => /Level 4 ·/.test((ha.$('[data-a=cont]') || {}).textContent || ''), 3000, 'cloud journey shows');
    ok(/Level 4 ·/.test(ha.$('[data-a=cont]').textContent), 'newer cloud save is offered on Continue');
    ok(lastPath === 'data/users/u123/journey', 'save lives under the player\'s private path');
    ok(!newer.codex.length || (Da.S().codex[0] && Da.S().codex[0].text), 'codex text comes back from the levels');
    ok(sets === 0, 'nothing written just by opening the game');
    ha.click(ha.$('[data-a=cont]')); await clickLevelCard(ha, true); await finishIntro(ha);
    ok(Da.W.L.id === 4, 'continues on level 4');
    await sleep(2900);
    ok(sets >= 1, 'playing writes the journey to the cloud save');
    const up = JSON.parse(docs['data/users/u123/journey'].json);
    ok(up.level === 4 && up.codex.every(c => !c.text), 'cloud copy is small: codex text left out');
    wa.close();

    // an older cloud save never replaces this device's newer one
    const older = JSON.parse(store['indrajala-save-v1']); older.level = 9; older.savedAt = 5;
    docs['data/users/u123/journey'] = { json: JSON.stringify(older), savedAt: 5, level: 9 };
    sets = 0;
    wa = makeGame({ storage: store, claude: mkClaude() }); ha = H(wa); Da = ha.D;
    await sleep(3000);
    ok(/Level 1 ·/.test(ha.$('[data-a=cont]').textContent), 'older cloud save ignored');
    ok(sets >= 1 && JSON.parse(docs['data/users/u123/journey'].json).level === 1, 'and the cloud copy catches up with this device');
    wa.close();

    // a cloud read that fails or comes only from cache never overwrites anything
    sets = 0;
    const flaky = { use: async name => name === 'user' ? { id: async () => 'u9' } : name === 'db' ? { doc: () => ({ get: async () => ({ exists: false, metadata: { fromCache: true }, data: () => undefined }), set: async () => { sets++; } }) } : null };
    wa = makeGame({ storage: store, claude: flaky }); ha = H(wa); Da = ha.D;
    await sleep(9500);
    ok(sets === 0, 'no write when the stored journey could not be read');
    wa.close();

    // dark mode
    wa = makeGame({ storage: store }); ha = H(wa); Da = ha.D;
    ok(!ha.d.body.classList.contains('dark'), 'light by default when the device has no dark preference');
    ha.click(ha.$('[data-a=cont]')); await sleep(40);
    const before = [Da.W.px, Da.W.pz];
    ha.press('Escape', ha.d.body); ha.click(ha.top().querySelector('[data-a=set]'));
    ha.click(ha.top().querySelector('[data-theme=dark]'));
    ok(ha.d.body.classList.contains('dark'), 'Dark turns the page dark');
    ok(/aurora|midnight|plum|firefly|river|ember/.test(Da.W.L && wa.GAME.debug.palette ? wa.GAME.debug.palette() : 'firefly'), 'night palette in the 3D world');
    ok(Math.abs(Da.W.px - before[0]) < 0.01 && Math.abs(Da.W.pz - before[1]) < 0.01, 'switching theme keeps the player in place');
    ok(JSON.parse(wa.localStorage.getItem('indrajala-save-v1')).settings.theme === 'dark', 'theme is saved');
    ha.click(ha.top().querySelector('[data-theme=light]'));
    ok(!ha.d.body.classList.contains('dark'), 'Light turns it back');
    ha.click(ha.top().querySelector('[data-theme=dark]'));
    const st3 = { 'indrajala-save-v1': wa.localStorage.getItem('indrajala-save-v1') }; wa.close();
    wa = makeGame({ storage: st3 }); ha = H(wa);
    ok(ha.d.body.classList.contains('dark'), 'dark mode comes back after a reload');
    wa.close();
  }

  // ---------- fail-safe boot messages ----------
  section('no three.js, no WebGL');
  { const w1 = makeGame({ noThree: true }); ok(w1.__bootError && /three\.js|3D engine/i.test(w1.document.getElementById('loading').textContent), 'missing three.js shows a message');
    const w2 = makeGame({ noWebGL: true }); ok(w2.__bootError && /WebGL/.test(w2.document.getElementById('loading').textContent), 'missing WebGL shows a message'); }

  // ---------- report ----------
  const uniq = [...new Set(errors)];
  uniq.forEach(e => console.log('  ERROR', e.split('\n').slice(0, 5).join(' | ')));
  ok(uniq.length === 0, 'no uncaught errors');
  console.log(`${checks} checks, ${fails} failures`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack); errors.forEach(x => console.log('  ERROR', x.split('\n').slice(0, 5).join(' | '))); process.exit(2); });

function CORE_BLOCKED(D, x, z) { return D.CORE.blocked(D.W.L, D.W.ob, x, z, 0.45); }
function FLOWplaying(D) { return D.F.started && !D.F.overlay && !D.F.dialog; }
