// ===== D. Game flow: state, saving, dialogue, trials, vaults, rewards, menus, ending =====
const LEVELS = [];
const SAVE_KEY = 'indrajala-save-v1';
const AUTO = !!window.__AUTO; // headless test mode: dialogue resolves instantly
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => keyless(CORE.fmt(s, S));
const T = s => esc(fmt(s));
// On touch screens the story must not name keyboard keys: these lines are rewritten for thumbs.
const KEY_ABILITY = { Q: 'Echo', T: 'Trace', R: 'Sight', E: 'Ward' };
function keyless(t) {
  if (!TOUCH || typeof t !== 'string') return t;
  return t
    .replace('Shift = Dash. Space = talk. Tab = Satchel. C = change your look. H = help.', 'The big Act button talks and uses things, Dash is beside it. Satchel and Menu are at the top right; the Menu changes your look and has help.')
    .replace(/Arrow keys to walk/g, 'Slide your left thumb to walk')
    .replace(/Space to talk or use things/g, 'Tap the big Act button to talk or use things')
    .replace(/Hold Shift to (Dash|zoom)/g, (m, w) => w === 'Dash' ? 'Tap Dash to race' : 'Tap Dash to zoom')
    .replace(/\b([Pp])ress Tab\b/g, (m, p) => (p === 'P' ? 'T' : 't') + 'ap the Satchel button at the top right')
    .replace(/\b([Pp])ress ([QTRE])\b(?: (?:to|for) (?:Echo|ECHO|Trace)\b)?/g, (m, p, k) => (p === 'P' ? 'T' : 't') + 'ap ' + KEY_ABILITY[k])
    .replace(/ \((?:Shift|Tab|[QTREMCH])\)/g, '');
}
const ACTS = [null, { name: 'Act I · The Silent Villages', guildNote: 'Learn how the Net is woven' }, { name: 'Act II · The Guarded Roads', guildNote: 'Learn to keep the Net safe' }, { name: 'Act III · The Coil of Silence', guildNote: 'Face Hush with every tool you have' }, { name: 'Act IV · The Roots of the Net', guildNote: 'Learn the machines the Net runs on' }];
const actOf = L => ACTS[Math.min(ACTS.length - 1, Math.ceil(L.id / 10))];
// The story ends at the level that holds the endings (30). Levels after it continue the game past the ending.
const STORY_END = () => { const E = LEVELS.find(L => L.endings); return E ? E.id : LEVELS.length; };
const MAX_STARS = () => LEVELS.length * 3;
const GUILD_COLOR = { Conch: '#ef476f', Lotus: '#ff5d8f', Peacock: '#118ab2', Banyan: '#2a9d8f', Monsoon: '#3a86ff', Garuda: '#fb8500' };
const RANKS = [[0, 'Lamp-lighter'], [150, 'Knot-tier'], [400, 'Link runner'], [800, 'Packet pilgrim'], [1300, 'Route sage'], [2000, 'Net guardian'], [2800, 'Jewel weaver']];
const AV_UNLOCK = { owl: 6, golem: 11, dancer: 16, auto: 21 }, HAT_UNLOCK = { turban: 3, cone: 8, crown: 13 }, MARK_UNLOCK = { sash: 5, dots: 10, cape: 20 };

function defaultState() {
  return { v: 1, name: 'Kai', avatar: { body: 'courier', shade: 0, hat: 'none', mark: 'plain' }, level: 1, maxLevel: 1,
    harmony: 0, vigilance: 0, seeds: 3, flags: {}, choicesMade: {}, codex: [], stars: {}, lessons: {}, light: 0, streak: 0, bestStreak: 0,
    settings: { master: 0.8, music: 0.5, sfx: 0.8, muted: false, pulse: false, reduce: false, theme: 'auto' }, lvl: null, playMs: 0, started: false, done: false, ending: null, endings: [] };
}
function freshLvl(id) { return { id, solved: {}, clues: [], revealed: {}, courier: {}, pads: {}, beacons: {}, talked: {}, locks: {}, mistakes: 0, hints: 0, light: 0, introDone: false }; }
let S = defaultState();
let TOUCH = false, PHONE = false; // set by setupTouch: touch controls, and a phone that plays in landscape only
const F = { overlay: 0, dialog: false, started: false, rotBlock: false, sessionMs: 0, breakShown: false, fx: [], carryMesh: null };

// ---------- save ----------
// Three layers, newest wins: this device (localStorage), the page's live snapshot (claude.hot),
// and a private per-player save in the artifact's database, so the journey follows the player.
const CLOUD = { ref: null, busy: false, timer: 0, last: '', lastAt: 0, ready: false };
function save() {
  S.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
  cloudSchedule();
}
function learnText(level, title) {
  const L = levelById(level); if (!L) return '';
  for (const e of L.entities || []) { if (e.learn && e.learn.title === title) return e.learn.text; }
  return '';
}
function rehydrate(d) {
  if (d && Array.isArray(d.codex)) d.codex = d.codex.map(c => (c && c.text) ? c : Object.assign({}, c, { text: learnText(c.level, c.title) }));
  return d;
}
function adopt(d) {
  if (!d || d.v !== 1) return false;
  const base = defaultState(); rehydrate(d);
  S = Object.assign(base, d); S.settings = Object.assign(base.settings, d.settings || {}); S.avatar = Object.assign(base.avatar, d.avatar || {});
  // saves from before a new level was added: a cleared level opens the one after it
  Object.keys(S.stars || {}).forEach(k => { if (S.stars[k]) S.maxLevel = Math.max(S.maxLevel, Math.min(LEVELS.length, +k + 1)); });
  // a finished story whose save still points at the last story level: Continue goes to the next level
  if (S.done && S.stars[S.level] && levelById(S.level) && levelById(S.level).endings && levelById(S.level + 1)) {
    const lv = S.lvl, need = levelById(S.level).vault.locks.length;
    if (!lv || lv.id !== S.level || Object.values(lv.locks || {}).filter(Boolean).length >= need) { S.level += 1; S.lvl = null; }
  }
  return true;
}
function readLocal() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function loadSaved(data) {
  const a = data && data.S, b = readLocal();
  // pick the newer of the live snapshot and this device's save
  const pick = (a && b) ? (((b.savedAt || 0) > (a.savedAt || 0)) ? b : a) : (a || b);
  adopt(pick);
}
function cloudPack() {
  const o = JSON.parse(JSON.stringify(S));
  o.codex = (S.codex || []).map(c => ({ title: c.title, level: c.level })); // the text comes back from the levels
  return JSON.stringify(o);
}
function cloudSchedule() {
  if (!CLOUD.ref) return;
  clearTimeout(CLOUD.timer);
  const wait = Math.max(2500, 8000 - (Date.now() - CLOUD.lastAt));
  CLOUD.timer = setTimeout(cloudPush, wait);
}
async function cloudPush() {
  if (!CLOUD.ref || !S.started) return;
  if (CLOUD.busy) { cloudSchedule(); return; } // one write at a time
  const json = cloudPack();
  if (json === CLOUD.last) return; // only on change
  CLOUD.busy = true;
  try { await CLOUD.ref.set({ json, savedAt: S.savedAt || Date.now(), level: S.level }); CLOUD.last = json; CLOUD.lastAt = Date.now(); }
  catch (e) { /* offline or refused: this device's save still holds */ }
  CLOUD.busy = false;
}
async function cloudInit() {
  try {
    if (HEADLESS || !window.claude || typeof window.claude.use !== 'function') return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/journey');
    let snap = null;
    for (let i = 0; i < 3 && !snap; i++) {
      try { snap = await ref.get(); } catch (e) { snap = null; await new Promise(r => setTimeout(r, 3000)); }
      if (snap && !snap.exists && snap.metadata && snap.metadata.fromCache) { snap = null; await new Promise(r => setTimeout(r, 3000)); }
    }
    if (!snap) return; // could not tell what is stored: never overwrite it
    let remote = null;
    if (snap.exists) { try { remote = JSON.parse(snap.data().json); } catch (e) { remote = null; } }
    CLOUD.ref = ref; CLOUD.ready = true;
    if (remote && (remote.savedAt || 0) > (S.savedAt || 0) && !F.started) {
      // a newer journey from another visit: take it, quietly, before play begins
      const keepSettings = !!S.started ? null : S.settings;
      adopt(remote); if (keepSettings && !remote.settings) S.settings = keepSettings;
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
      CLOUD.last = cloudPack();
      applyTheme(); applyVolumes();
      if (F.onTitle) titleScreen();
    } else if (remote) {
      CLOUD.last = snap.data().json;
      if ((S.savedAt || 0) > (remote.savedAt || 0)) cloudSchedule();
    } else if (S.started) cloudSchedule();
  } catch (e) { }
}
// keep the spot where the player stands, so Continue drops them back right there
function trackSpot(dt) {
  if (!F.started || !S.lvl || !W.L || S.lvl.id !== W.L.id) return;
  F.spotT = (F.spotT || 0) + dt; if (F.spotT < 2) return; F.spotT = 0;
  const x = Math.round(W.px * 10) / 10, z = Math.round(W.pz * 10) / 10, f = Math.round(W.face * 100) / 100;
  if (S.lvl.px === x && S.lvl.pz === z) return;
  S.lvl.px = x; S.lvl.pz = z; S.lvl.face = f; save();
}
function flushSave() { if (!S.started) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } if (CLOUD.ref) { clearTimeout(CLOUD.timer); cloudPush(); } }
if (!HEADLESS) {
  try { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); }); window.addEventListener('pagehide', flushSave); } catch (e) { }
}
try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => ({ S })); } catch (e) { }

// ---------- theme: light, dark, or follow the device ----------
function wantsDark() {
  const t = (S.settings && S.settings.theme) || 'auto';
  if (t === 'dark') return true; if (t === 'light') return false;
  try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; }
}
function applyTheme(rebuild) {
  const d = wantsDark(), changed = d !== UI_DARK;
  UI_DARK = d;
  try { document.body.classList.toggle('dark', d); document.documentElement.style.colorScheme = d ? 'dark' : 'light'; } catch (e) { }
  if (rebuild && changed && W.L) {
    const x = W.px, z = W.pz, f = W.face, cd = W.camDist, cp = W.camPitch, cy = W.camYaw;
    buildLevel(W.L);
    W.camDist = cd; W.camPitch = cp; W.camYaw = cy;
    if (F.started) { W.px = x; W.pz = z; W.face = f; placeAvatar(); vaultReady(allRequiredDone()); const c = carrying(); if (c) showCarry(c); }
    if (W.L) setAccent(W.L);
  }
}
try { window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(true)); } catch (e) { }

// ---------- helpers ----------
const L_ = () => W.L;
function levelById(id) { return LEVELS[id - 1]; }
function entityById(id) { return W.L.entities.find(e => e.id === id); }
function clueDef(id) { return W.L.entities.find(e => e.type === 'clue' && e.id === id); }
function cleared() { return Object.keys(S.stars).length; }
function rankOf(l) { let r = RANKS[0][1]; RANKS.forEach(([n, t]) => { if (l >= n) r = t; }); return r; }
function guildOf(L) { const m = /Guild of the (\w+)/.exec(L.designer || ''); return m ? m[1] : 'Conch'; }
function setAccent(L) {
  const c = GUILD_COLOR[guildOf(L)] || '#ef476f';
  document.documentElement.style.setProperty('--accent', c);
  document.documentElement.style.setProperty('--glow', '#' + PAL.glow.toString(16).padStart(6, '0'));
}
const TOTAL_CHOICES = () => LEVELS.filter(L => L.id <= STORY_END()).reduce((n, L) => n + countChoices(L), 0); // the ending counts the story's choices only
function countChoices(L) {
  let n = 0; const walk = st => (st || []).forEach(s => { if (s.choice) n++; if (s.then) walk(s.then); if (s.else) walk(s.else); if (s.choice) s.choice.options.forEach(o => walk(o.reply)); });
  L.entities.forEach(e => { if (e.type === 'npc') { walk(e.talk); } }); return n;
}

// ---------- toasts, prompt, hud ----------
function toast(msg, kind) {
  if (HEADLESS) { F.lastToast = msg; return; }
  const t = document.createElement('div'); t.className = 'toast' + (kind ? ' ' + kind : ''); t.textContent = fmt(msg);
  $('toasts').appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3800);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
}
function promptFor(r) {
  if (!r) return '';
  const e = r.e, lab = e.label || '';
  if (r.type === 'npc') { const c = carrying(); if (c && c.to === e.id) return `Deliver ${c.item} to ${lab}`; return `Talk to ${lab}`; }
  if (r.type === 'station') return S.lvl.solved[e.id] ? `Review ${lab}` : `Begin: ${lab}`;
  if (r.type === 'clue') return `Pick up ${lab || 'clue'}`;
  if (r.type === 'courier') return `Pick up ${lab}`;
  if (r.type === 'sign') return `Read ${lab || 'sign'}`;
  if (r.type === 'vault') return allRequiredDone() ? `Enter ${e.label}` : `${e.label} (sealed)`;
  return '';
}
function prompt(r) {
  if (HEADLESS) return;
  const p = $('prompt'), txt = promptFor(r);
  if (TOUCH) touchAct(r, txt);
  if (!txt) { p.classList.remove('on'); return; }
  p.innerHTML = TOUCH ? `<b>◆</b>${esc(txt)}` : `<kbd>Space</kbd> ${esc(txt)}`; p.classList.add('on');
}
function carrying() { const id = Object.keys(S.lvl.courier).find(k => S.lvl.courier[k] === 'carry'); return id ? entityById(id) : null; }
function goalsFolded() { return S.settings.goalsFold != null ? !!S.settings.goalsFold : PHONE; } // phones start with the short goals line
function toggleGoals() { S.settings.goalsFold = !goalsFolded(); hud(); save(); }
function allRequiredDone() { return CORE.requiredOf(W.L).every(e => S.lvl.solved[e.id]); }
function hud() {
  if (HEADLESS) return;
  try { document.body.classList.toggle('muted', !!S.settings.muted); } catch (e) { }
  if (!W.L || !S.lvl || !F.started) { F.hudHtml = ''; ['hud-level', 'hud-stats', 'hud-abil'].forEach(id => ($(id).innerHTML = '')); return; } // title screen, studio before level 1
  const L = W.L, req = CORE.requiredOf(L), opt = CORE.objectivesOf(L).filter(e => e.required === false);
  const done = req.filter(e => S.lvl.solved[e.id]).length;
  const fold = goalsFolded(), ready = allRequiredDone();
  const left = req.filter(e => !S.lvl.solved[e.id]), optLeft = opt.filter(e => !S.lvl.solved[e.id]);
  const doneN = done + opt.filter(e => S.lvl.solved[e.id]).length;
  // finished goals fold into one line, so the panel shrinks as the level goes on
  const items = (doneN ? `<li class="ok sum">${doneN} done</li>` : '')
    + left.map(e => `<li>${esc(e.objective || e.label)}</li>`).join('')
    + optLeft.map(e => `<li class="extra">${esc(e.objective || e.label)} <i>(optional)</i></li>`).join('')
    + `<li class="vault ${ready ? 'ready' : ''}">${ready ? 'Open' : 'Then open'} ${esc(L.vault.title)}</li>`;
  const nextGoal = left[0] ? esc(left[0].objective || left[0].label) : `${ready ? 'Open' : 'Then open'} ${esc(L.vault.title)}`;
  const c = carrying();
  const html = `<button class="hud-head" data-a="goals" tabindex="-1" aria-expanded="${!fold}" title="Show or hide goals (G)"><span class="hud-title">Level ${L.id} · ${esc(L.title)}</span><span class="hud-n">${done}/${req.length}</span><span class="hud-caret">${fold ? '▸' : '▾'}</span></button>`
    + `<div class="prog"><b style="width:${req.length ? done / req.length * 100 : 0}%"></b></div>`
    + (fold ? `<div class="hud-next">${nextGoal}</div>` : `<ul>${items}</ul>`)
    + (c ? `<div class="carry">Carrying: ${esc(c.item)}</div>` : '');
  if (F.hudHtml !== html) { F.hudHtml = html; $('hud-level').innerHTML = html; }
  const bars = [0, 1, 2, 3, 4].map(i => `<i class="${i < W.signal ? 'on' : ''}"></i>`).join('');
  $('hud-stats').innerHTML = `<div class="sig" title="Signal">${bars}</div><div title="Lotus seeds (hints)">✿ ${S.seeds}</div><div title="Light">✦ ${S.light}</div>`
    + (S.streak > 1 ? `<div class="streak">×${S.streak} streak</div>` : '');
  $('hud-abil').innerHTML = Object.keys(ABILITY_KEYS).filter(hasAbility).map(a => {
    const cd = a === 'dash' ? W.dashCd : a === 'sight' ? 0 : W.cd[a];
    return `<div class="ab ${a === 'sight' && W.sight ? 'act' : ''} ${cd > 0 ? 'cd' : ''}"><kbd>${ABILITY_KEYS[a]}</kbd>${ABILITY_INFO[a].name}</div>`;
  }).join('') + `<div class="ab dim"><kbd>Tab</kbd>Satchel</div><div class="ab dim"><kbd>H</kbd>Help</div>`;
  if (TOUCH) touchHud();
}

// ---------- particles & screen effects ----------
function burst(x, y, z, n) {
  if (HEADLESS || S.settings.reduce) return;
  for (let i = 0; i < (n || 14); i++) {
    const m = new THREE.Mesh(G.oct(0.12), mat(i % 2 ? 'glow' : 3, { glow: 0.8 }));
    m.position.set(x, y, z); W.root.add(m);
    F.fx.push({ m, vx: rand(-3, 3), vy: rand(2, 6), vz: rand(-3, 3), t: 0 });
  }
}
function tickFx(dt) {
  F.fx = F.fx.filter(p => { p.t += dt; p.vy -= 9 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.rotation.y += dt * 5; if (p.t > 1.1) { W.root.remove(p.m); return false; } return true; });
  if (F.carryMesh) { F.carryMesh.position.set(W.px, 2.9 + Math.sin(W.time * 3) * 0.1, W.pz); F.carryMesh.rotation.y = W.time; }
  if (F.started && FLOW.playing()) {
    trackSpot(dt);
    S.playMs += dt * 1000; F.sessionMs += dt * 1000;
    if (!F.breakShown && F.sessionMs > 45 * 60000) { F.breakShown = true; toast('You have been weaving for 45 minutes. A stretch and some water? Your progress is saved.', 'calm'); }
    F.hudT = (F.hudT || 0) + dt; if (F.hudT > 0.25) { F.hudT = 0; hud(); }
  }
}
function flash() { if (HEADLESS) return; const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

// ---------- overlays ----------
function openPanel(html, opt) {
  opt = opt || {};
  F.overlay++; clearKeys();
  if (HEADLESS) return { el: null, close: () => { F.overlay = Math.max(0, F.overlay - 1); } };
  const wrap = document.createElement('div'); wrap.className = 'ov ' + (opt.cls || '');
  wrap.innerHTML = `<div class="panel ${opt.wide ? 'wide' : ''}">${opt.closable !== false ? '<button class="x" aria-label="Close">×</button>' : ''}<div class="pin">${html}</div></div>`;
  $('overlays').appendChild(wrap);
  let closed = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); F.overlay = Math.max(0, F.overlay - 1); if (opt.onClose) opt.onClose(); hud(); };
  const x = wrap.querySelector('.x'); if (x) x.onclick = () => { sfx('click'); close(); };
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && opt.closable !== false) { e.stopPropagation(); close(); } });
  wrap._close = close; wrap._closable = opt.closable !== false;
  const pan = wrap.querySelector('.panel'); pan.tabIndex = -1;
  if (TOUCH) { wrap.style.pointerEvents = 'none'; setTimeout(() => { wrap.style.pointerEvents = ''; }, 350); } // the tap that opened it must not also press a button in it
  setTimeout(() => { if (closed) return; const f = wrap.querySelector('[autofocus]') || wrap.querySelector('.primary') || wrap.querySelector('button:not(.x)') || pan; try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } pan.scrollTop = 0; }, 30); // in that order, not document order
  return { el: wrap.querySelector('.pin'), close, wrap };
}
function topPanel() { const o = $('overlays'); return o && o.lastElementChild; }

// ---------- dialogue ----------
function say(s, t) {
  if (AUTO || HEADLESS) { F.lastLine = CORE.fmt(t, S); return Promise.resolve(); }
  return new Promise(res => {
    F.dialog = true; clearKeys();
    const box = $('dlg'); box.classList.add('on');
    const full = fmt(t);
    box.innerHTML = `<div class="who">${esc(CORE.fmt(s, S))}</div><div class="txt"></div>${TOUCH ? '<button class="dnext" type="button">Next ▸</button>' : '<div class="more">Space ▸</div>'}`;
    const tx = box.querySelector('.txt');
    let i = 0, done = false;
    const tick = setInterval(() => { i += 2; tx.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(tick); done = true; } }, 14);
    const next = e => {
      if (e && e.type === 'keydown' && !['Space', 'Enter', 'NumpadEnter'].includes(e.code)) return;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      if (e && e.repeat) return; // a held key must not race through every line
      if (!done) { clearInterval(tick); tx.textContent = full; done = true; return; }
      window.removeEventListener('keydown', next, true); box.removeEventListener('click', next);
      box.classList.remove('on'); F.dialog = false; sfx('click'); res();
    };
    setTimeout(() => { window.addEventListener('keydown', next, true); box.addEventListener('click', next); }, 120);
  });
}
function choose(prompt, options) {
  if (AUTO || HEADLESS) {
    const pol = window.__CHOICE; let i = typeof pol === 'function' ? pol(prompt, options, S) : 0;
    i = Math.max(0, Math.min(options.length - 1, i | 0)); return Promise.resolve(i);
  }
  return new Promise(res => {
    F.dialog = true; clearKeys();
    const box = $('dlg'); box.classList.add('on', 'choice');
    box.innerHTML = `<div class="who">Your choice</div><div class="txt">${T(prompt)}</div><div class="opts">${options.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd>${T(o.text)}</button>`).join('')}</div>`;
    let picked = false; const shown = Date.now();
    const pick = i => { if (picked) return; picked = true; window.removeEventListener('keydown', key, true); box.classList.remove('on', 'choice'); F.dialog = false; sfx('click'); res(i); };
    const key = e => {
      const n = /^(Digit|Numpad)[1-9]$/.test(e.code) ? +e.code.slice(-1) : parseInt(e.key, 10); // e.code: digits need Shift on AZERTY
      const bs = [...box.querySelectorAll('.opt')], at = bs.indexOf(document.activeElement);
      if (n >= 1 && n <= options.length) { e.preventDefault(); e.stopPropagation(); pick(n - 1); }
      else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const b = bs[at < 0 ? 0 : (at + (e.code === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length]; if (b) b.focus(); }
      else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault(); e.stopPropagation();
        // a focused option picks, but not with the key mash that skipped the line before the choice
        if (!e.repeat && at >= 0 && Date.now() - shown > 450) pick(+bs[at].dataset.i);
      }
    };
    box.querySelectorAll('.opt').forEach(b => (b.onclick = () => pick(+b.dataset.i)));
    setTimeout(() => { if (picked) return; window.addEventListener('keydown', key, true); const b = box.querySelector('.opt'); if (b) b.focus(); }, 120);
  });
}
async function runScript(steps, ctx) {
  ctx = ctx || { key: 'x', n: 0 };
  for (const st of steps || []) await runStep(st, ctx);
}
async function runStep(st, ctx) {
  if (st.choice) {
    const key = `${W.L.id}:${ctx.key}:${ctx.n++}`;
    const i = await choose(st.choice.prompt, st.choice.options);
    const o = st.choice.options[i];
    const first = CORE.applyOption(S, o, key);
    if (first) {
      const bits = [];
      if (o.harmony > 0) bits.push('Care grows'); if (o.vigilance > 0) bits.push('Caution grows');
      if (o.harmony < 0) bits.push('Care fades'); if (o.vigilance < 0) bits.push('Caution fades');
      if (o.seeds > 0) bits.push(`+${o.seeds} lotus seed`); if (o.seeds < 0) bits.push(`${o.seeds} lotus seed`);
      if (bits.length) toast(bits.join(' · '), 'choice');
    }
    if (o.clue) giveClue(o.clue);
    save();
    await runScript(o.reply, ctx);
    return;
  }
  if (st.if) { await runScript(CORE.flagTrue(S, st.if) ? st.then : st.else, ctx); return; }
  if (st.give) { giveClue(st.give); return; }
  if (st.solve) { const e = entityById(st.solve); if (e) completeObjective(e); return; }
  if (st.t != null) await say(st.s || '', st.t);
}

// ---------- interactions ----------
function giveClue(id) {
  if (S.lvl.clues.includes(id)) return;
  const c = clueDef(id); if (!c) return;
  S.lvl.clues.push(id); sfx('clue');
  const r = W.byId[id]; if (r && r.obj) r.obj.visible = false;
  toast(`Clue added to your satchel: ${c.title}`, 'clue'); save();
}
let busy = false;
async function interact(r) {
  if (!r || busy || !FLOW.playing()) return;
  busy = true;
  try {
    const e = r.e, lv = S.lvl;
    if (r.type === 'npc') {
      const c = carrying();
      if (c && c.to === e.id) { await deliver(c); return; }
      const first = !lv.talked[e.id];
      lv.talked[e.id] = true;
      if (first || !e.again) await runScript(first ? e.talk : [e.talk.filter(s => s.t).slice(-1)[0]].filter(Boolean), { key: e.id, n: 0 });
      else await runScript(e.again, { key: e.id + '~', n: 0 });
      if (e.objective && !lv.solved[e.id]) completeObjective(e);
      save();
    } else if (r.type === 'station') {
      if (lv.solved[e.id]) await reviewCard(e); else await openStation(e);
    } else if (r.type === 'clue') {
      if (e.hidden === 'sight' && !W.sight) return;
      giveClue(e.id); clueCard(e);
    } else if (r.type === 'courier') {
      if (carrying()) { toast('Your hands are full. Deliver what you carry first.'); return; }
      lv.courier[e.id] = 'carry'; r.obj.visible = false; sfx('pickup');
      const to = entityById(e.to);
      toast(`Picked up ${e.item}. Carry it to ${to ? to.label : e.to}.`);
      showCarry(e); hud(); save();
    } else if (r.type === 'sign') {
      await say(e.label || 'Sign', e.text);
    } else if (r.type === 'vault') {
      if (!allRequiredDone()) {
        const left = CORE.requiredOf(W.L).filter(x => !lv.solved[x.id]).length;
        await say('Mira', `The seal will not open yet. ${left} trial${left > 1 ? 's' : ''} still wait. ${TOUCH ? 'Tap Trace' : 'Press T'} to trace the way, if you can.`);
      } else await openVault();
    }
  } finally { busy = false; W.near = null; }
}
function showCarry(e) {
  if (HEADLESS) return;
  if (F.carryMesh) W.root.remove(F.carryMesh);
  F.carryMesh = e ? makeModel(e.model || 'scroll') : null;
  if (F.carryMesh) { F.carryMesh.scale.setScalar(0.6); W.root.add(F.carryMesh); }
}
async function deliver(c) {
  S.lvl.courier[c.id] = 'done'; showCarry(null); sfx('deliver');
  await say(entityById(c.to).label || 'Receiver', `${c.item}, delivered. Thank you, {name}.`);
  completeObjective(c);
}
function completeObjective(e) {
  if (S.lvl.solved[e.id]) return;
  S.lvl.solved[e.id] = true;
  markSolvedVisual(e.id);
  const gain = S.stars[W.L.id] ? 2 : 10; S.light += gain; S.lvl.light += gain;
  if (e.learn) addCodex(e.learn);
  sfx('objective');
  const pos = e.x != null ? [e.x, e.z] : e.points ? e.points[e.points.length - 1] : [W.px, W.pz];
  burst(pos[0], 2.2, pos[1], 22);
  if (e.give) giveClue(e.give);
  if (allRequiredDone()) { vaultReady(true); setTimeout(() => toast(`Every trial is done! ${W.L.vault.title} is ready. Follow the gold marker, or ${TOUCH ? 'tap Trace' : 'press T'}.`, 'big'), 600); }
  else toast(`Trial complete: ${e.objective || e.label}`, 'good');
  if (e.learn && (e.type === 'pads' || e.type === 'beacons' || e.type === 'courier' || e.type === 'npc')) learnCard(e.learn);
  hud(); save();
}
function addCodex(learn) {
  if (!S.codex.some(c => c.title === learn.title && c.level === W.L.id)) S.codex.push({ title: learn.title, text: learn.text, level: W.L.id });
}
function reward(res) {
  const firstTry = res.mistakes === 0 && !res.hinted;
  S.lvl.mistakes += res.mistakes; if (res.hinted) S.lvl.hints++;
  if (firstTry) { S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); } else S.streak = 0;
  AUDIO.streak = S.streak;
  const bonus = firstTry ? 5 + Math.min(S.streak, 5) * 3 : 0;
  S.light += bonus; S.lvl.light += bonus;
  if (firstTry && S.streak >= 2) toast(`First try! ×${S.streak} streak, +${bonus} light`, 'streak');
}
function challengeHost(el, ch, onDone) {
  audioPuzzle(true);
  const m = mountChallenge(el, ch, {
    canHint: () => S.seeds > 0,
    useHint: () => { S.seeds = Math.max(0, S.seeds - 1); hud(); save(); },
    onMistake: () => { },
    onSolved: res => { audioPuzzle(false); reward(res); onDone(res); }
  });
  return m;
}
function slidesHTML(e, i) {
  const s = e.teach[i];
  return `<div class="kicker">${esc(e.label)} · ${i + 1} of ${e.teach.length}</div><p class="teach">${T(s.t)}</p>${s.d ? `<div class="ui-diag-wrap">${svgDiagram(s.d)}</div>` : ''}
    <div class="row"><button class="btn ghost" data-a="back" ${i ? '' : 'disabled'}>Back</button><button class="btn primary" data-a="next">${i + 1 < e.teach.length ? 'Next' : 'Try it'}</button></div>`;
}
function openStation(e) {
  return new Promise(res => {
    if (HEADLESS) { res(); return; }
    const P = openPanel('', { cls: 'station', wide: true, onClose: () => { if (mounted) mounted.destroy(); audioPuzzle(false); res(); } });
    let i = 0, mounted = null;
    const head = `<h2>${esc(e.objective || e.label)}</h2>`;
    const show = () => {
      if (i < e.teach.length) {
        P.el.innerHTML = head + slidesHTML(e, i);
        P.el.querySelector('[data-a=back]').onclick = () => { sfx('click'); i = Math.max(0, i - 1); show(); };
        P.el.querySelector('[data-a=next]').onclick = () => { sfx('click'); i++; show(); };
        P.el.querySelector('[data-a=next]').focus();
      } else {
        P.el.innerHTML = head + '<div class="chal"></div>';
        mounted = challengeHost(P.el.querySelector('.chal'), e.challenge, () => {
          const learn = e.learn; mounted.destroy(); mounted = null;
          P.close(); completeObjective(e); if (learn) learnCard(learn);
        });
      }
    };
    show();
  });
}
function learnCard(learn) {
  if (HEADLESS || AUTO) return Promise.resolve();
  return new Promise(res => {
    const P = openPanel(`<div class="kicker">New in your Codex</div><h2>${T(learn.title)}</h2><p class="learn">${T(learn.text)}</p><div class="row"><button class="btn primary">Got it</button></div>`, { cls: 'learncard', onClose: res });
    P.el.querySelector('.primary').onclick = () => { sfx('click'); P.close(); };
  });
}
function reviewCard(e) { return e.learn ? learnCard(e.learn) : Promise.resolve(); }
function clueCard(c) {
  if (HEADLESS || AUTO) return;
  const P = openPanel(`<div class="kicker">Clue · in your satchel</div><h2>${T(c.title)}</h2><p class="cluetxt">${T(c.text)}</p><div class="row"><button class="btn primary">Keep it</button></div>`, { cls: 'cluecard' });
  P.el.querySelector('.primary').onclick = () => { sfx('click'); P.close(); };
}

// ---------- the vault (escape room) ----------
async function openVault() {
  const v = W.L.vault;
  if (!S.lvl.vaultIntro) { await runScript(v.intro, { key: 'vault', n: 0 }); S.lvl.vaultIntro = true; }
  if (HEADLESS) return;
  if (v.locks.every((x, k) => S.lvl.locks[k])) { await finishLevel(); return; } // all open already: no way out of the vault otherwise
  return new Promise(res => {
    const P = openPanel('', { cls: 'vault', wide: true, onClose: () => { if (m) m.destroy(); audioPuzzle(false); res(); } });
    let m = null;
    const list = () => {
      const open = v.locks.filter((l, i) => S.lvl.locks[i]).length;
      P.el.innerHTML = `<div class="kicker">Escape room · ${open} of ${v.locks.length} locks open</div><h2>${esc(v.title)}</h2>
        <div class="vgrid"><div class="locks">${v.locks.map((l, i) => `<button class="lock ${S.lvl.locks[i] ? 'open' : ''}" data-i="${i}" ${S.lvl.locks[i] ? 'disabled' : ''}><span class="ic">${S.lvl.locks[i] ? '◇' : '◆'}</span><b>${esc(l.name)}</b><small>${S.lvl.locks[i] ? 'Open' : 'Sealed: solve it'}</small></button>`).join('')}</div>
        <div class="satchel"><h3>Satchel</h3>${satchelHTML()}</div></div>`;
      P.el.querySelectorAll('.lock').forEach(b => (b.onclick = () => { sfx('click'); lock(+b.dataset.i); }));
    };
    const lock = i => {
      const l = v.locks[i];
      P.el.innerHTML = `<div class="kicker">${esc(v.title)}</div><h2>${esc(l.name)}</h2><div class="vgrid"><div class="chal"></div><div class="satchel"><h3>Satchel</h3>${satchelHTML()}</div></div><div class="row"><button class="btn ghost back">Back to the locks</button></div>`;
      P.el.querySelector('.back').onclick = () => { if (m) m.destroy(); m = null; audioPuzzle(false); list(); };
      m = challengeHost(P.el.querySelector('.chal'), l.challenge, () => {
        m.destroy(); m = null; openLock(i);
        if (v.locks.every((x, k) => S.lvl.locks[k])) { P.close(); finishLevel(); } else list();
      });
    };
    list();
  });
}
function openLock(i) {
  if (S.lvl.locks[i]) return;
  S.lvl.locks[i] = true; sfx('open');
  const g = S.stars[W.L.id] ? 5 : 25; S.light += g; S.lvl.light += g; toast(`Lock open: ${W.L.vault.locks[i].name} (+${g} light)`, 'good'); save();
}
function satchelHTML() {
  const cl = S.lvl.clues.map(clueDef).filter(Boolean);
  if (!cl.length) return '<p class="muted">No clues yet. Explore, talk to people, and try ' + (TOUCH ? 'Echo or Cipher Sight' : 'Echo (Q) or Cipher Sight (R)') + ' when you have them.</p>';
  return cl.map(c => `<div class="clue"><b>${T(c.title)}</b><p>${T(c.text)}</p></div>`).join('');
}
function starsFor(lv) { const m = lv.mistakes + lv.hints * 2; return m <= 1 && !lv.hints ? 3 : m <= 4 ? 2 : 1; }
async function finishLevel() {
  const L = W.L, lv = S.lvl;
  sfx('level'); burst(L.vault.x, 3, L.vault.z, 40);
  const stars = starsFor(lv);
  S.stars[L.id] = Math.max(S.stars[L.id] || 0, stars);
  S.maxLevel = Math.max(S.maxLevel, Math.min(LEVELS.length, L.id + 1));
  save();
  await runScript(L.outro, { key: 'outro', n: 0 });
  if (L.lesson) await lessonPanel(L);
  if (L.endings) { await ending(); return; }
  const learned = S.codex.filter(c => c.level === L.id);
  const unlocks = [];
  const n = cleared();
  Object.entries(AV_UNLOCK).forEach(([k, v]) => { if (v === n + 1 || v === L.id + 1) unlocks.push(AVATARS.find(a => a.id === k).name); });
  Object.entries(HAT_UNLOCK).forEach(([k, v]) => { if (v === L.id + 1) unlocks.push(HATS.find(a => a.id === k).name); });
  Object.entries(MARK_UNLOCK).forEach(([k, v]) => { if (v === L.id + 1) unlocks.push(MARKS.find(a => a.id === k).name); });
  F.lastFinished = L.id;
  const next = levelById(L.id + 1);
  if (HEADLESS || AUTO) { if (next) S.level = L.id + 1; S.lvl = null; save(); return; }
  const P = openPanel(`<div class="kicker">Level ${L.id} complete</div><h2>${esc(L.title)}</h2>
    <div class="stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
    <div class="stats"><div><b>+${lv.light}</b>light</div><div><b>${S.bestStreak}</b>best streak</div><div><b>${rankOf(S.light)}</b>rank</div></div>
    <h3>What you can do now</h3><ul class="learned">${learned.map(c => `<li><b>${T(c.title)}</b></li>`).join('')}</ul>
    ${lessonScoreHTML(L)}
    ${unlocks.length ? `<p class="unlock">Unlocked in the avatar studio: ${unlocks.map(esc).join(', ')}</p>` : ''}
    ${next ? '' : '<p class="muted">That is the newest level. More are on the way.</p>'}
    <div class="row">${next ? '<button class="btn ghost" data-a="sel">Choose a level</button><button class="btn primary" data-a="next">Next level</button>' : '<button class="btn ghost" data-a="title">Back to the title</button><button class="btn primary" data-a="sel">Choose a level</button>'}</div>`, { cls: 'done', closable: false });
  if (next) P.el.querySelector('[data-a=next]').onclick = () => { sfx('click'); P.close(); startLevel(L.id + 1); };
  else P.el.querySelector('[data-a=title]').onclick = () => { sfx('click'); P.close(); titleScreen(); };
  P.el.querySelector('[data-a=sel]').onclick = () => { sfx('click'); P.close(); levelSelect(); };
}

// ---------- lessons ----------
// A level's lesson: the idea in plain words, the real world, a hands-on try, then interview questions
// that the player answers out loud and marks themselves. Results stay in S.lessons[levelId].
function lessonOpen(L) { return !!(L && L.lesson && (S.stars[L.id] || S.lessons[L.id])); }
function lessonScoreHTML(L) {
  const r = L.lesson && S.lessons[L.id];
  if (!r || !r.got) return '';
  const n = r.got.filter(Boolean).length, all = L.lesson.interview.length;
  return `<p class="lessonscore"><b>Interview check:</b> you had ${n} of ${all} answers${n < all ? '. The rest wait in Codex, Lessons.' : '.'}</p>`;
}
function lessonsListHTML() {
  const ls = LEVELS.filter(L => L.lesson);
  if (!ls.length) return '<h2>Lessons</h2><p class="muted">No lessons yet.</p>';
  return `<h2>Lessons · ${ls.filter(lessonOpen).length} of ${ls.length} open</h2><p class="muted">Each lesson opens once you clear its level. Replay one any time to practise its interview questions.</p>` +
    ls.map(L => {
      const r = S.lessons[L.id], got = r && r.got ? r.got.filter(Boolean).length : null, all = L.lesson.interview.length;
      return `<div class="card lessonrow"><div><b>Level ${L.id} · ${T(L.lesson.title)}</b><p>${esc(L.lesson.phase || '')}${got != null ? ` · interview check ${got} of ${all}` : ''}</p></div>` +
        (lessonOpen(L) ? `<button class="btn ${got != null && got < all ? 'primary' : 'ghost'}" data-lesson="${L.id}">${got == null ? 'Open' : got < all ? 'Practise' : 'Review'}</button>` : `<span class="muted">Clear level ${L.id} first</span>`) + '</div>';
    }).join('');
}
function lessonPanel(L) {
  const ls = L && L.lesson;
  if (!ls || HEADLESS || AUTO) return Promise.resolve();
  return new Promise(res => {
    const qs = ls.interview || [], got = qs.map(() => null), shown = qs.map(() => false);
    const pages = ['idea', 'world', 'try'].concat(qs.map((q, i) => 'q' + i), ['review']);
    let i = 0;
    const record = () => {
      const old = S.lessons[L.id] || {};
      S.lessons[L.id] = { seen: true, got: got.map((g, k) => g == null ? !!(old.got && old.got[k]) : g), at: Date.now() };
      save();
    };
    const P = openPanel('', { cls: 'lesson', wide: true, onClose: () => { if (got.some(g => g != null)) record(); else if (!S.lessons[L.id]) { S.lessons[L.id] = { seen: true, got: null, at: Date.now() }; save(); } res(); } });
    const bar = () => `<div class="lsteps">${pages.map((p, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
    const head = `<div class="kicker">Lesson · Level ${L.id}${ls.phase ? ' · ' + esc(ls.phase) : ''}</div><h2>${T(ls.title)}</h2>`;
    const nav = (next, label, back) => `<div class="row">${back !== false ? `<button class="btn ghost" data-a="back" ${i ? '' : 'disabled'}>Back</button>` : ''}<button class="btn primary" data-a="${next}">${label}</button></div>`;
    const show = () => {
      const p = pages[i];
      let body = '';
      if (p === 'idea') body = `<h3>The idea</h3><ul class="lidea">${ls.idea.map(t => `<li>${T(t)}</li>`).join('')}</ul>
        ${ls.terms && ls.terms.length ? `<div class="lterms">${ls.terms.map(([k, v]) => `<div class="card"><b>${T(k)}</b><p>${T(v)}</p></div>`).join('')}</div>` : ''}` + nav('next', 'Next');
      else if (p === 'world') body = `<h3>In the real world</h3><p class="learn">${T(ls.world)}</p>` + nav('next', 'Next');
      else if (p === 'try') {
        const tr = ls.tryIt;
        body = `<h3>Try it yourself: ${T(tr.title)}</h3>${PHONE ? '<p class="lessonnote">This one needs a laptop or desktop. Try it later, or skip ahead to the interview check.</p>' : ''}
          <ol class="ltry">${tr.steps.map(t => `<li>${T(t)}</li>`).join('')}</ol>${tr.look ? `<p class="muted"><b>What you should notice:</b> ${T(tr.look)}</p>` : ''}` + nav('next', 'Interview check');
      } else if (p[0] === 'q') {
        const k = +p.slice(1), q = qs[k];
        body = `<h3>Interview check · question ${k + 1} of ${qs.length}</h3><p class="lq">“${T(q.q)}”</p>` +
          (shown[k] ? `<div class="la"><div class="kicker">A strong answer</div><p>${T(q.a)}</p></div><p class="muted">Did your answer cover the same points?</p>
            <div class="row"><button class="btn ghost" data-a="back">Back</button><button class="btn ghost" data-a="miss">Practise again</button><button class="btn primary" data-a="hit">I had it</button></div>`
          : `<p class="muted">Answer out loud first, the way you would in an interview: say what it is, how it works, and give an example.</p>` +
            `<div class="row"><button class="btn ghost" data-a="back">Back</button><button class="btn primary" data-a="show">Show a strong answer</button></div>`);
      } else {
        const n = got.filter(Boolean).length, miss = qs.filter((q, k) => !got[k]);
        body = `<h3>Quick review</h3><div class="stats"><div><b>${n}/${qs.length}</b>answers you had</div></div>` +
          (miss.length ? `<p>Practise these out loud once more:</p><ul class="lidea">${miss.map(q => `<li>${T(q.q)}</li>`).join('')}</ul><p class="muted">You can come back to this lesson any time from the Codex, under Lessons.</p>`
            : '<p>All of them. Say them once more tomorrow and they will stick.</p>') + nav('done', 'Done');
      }
      P.el.innerHTML = head + bar() + body;
      const on = (a, f) => { const b = P.el.querySelector(`[data-a=${a}]`); if (b) b.onclick = () => { sfx('click'); f(); }; };
      on('back', () => { i = Math.max(0, i - 1); show(); });
      on('next', () => { i++; show(); });
      on('show', () => { const k = +pages[i].slice(1); shown[k] = true; show(); });
      on('hit', () => { got[+pages[i].slice(1)] = true; sfx('correct'); i++; show(); });
      on('miss', () => { got[+pages[i].slice(1)] = false; i++; show(); });
      on('done', () => { record(); P.close(); });
      const f = P.el.querySelector('.primary'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { }
      const pan = P.el.closest('.panel'); if (pan) pan.scrollTop = 0;
    };
    show();
  });
}

// ---------- ending ----------
async function ending() {
  const L = W.L, key = CORE.endingOf(S, TOTAL_CHOICES());
  S.ending = key; S.done = true; if (!S.endings.includes(key)) S.endings.push(key);
  if (levelById(L.id + 1)) { S.level = L.id + 1; S.lvl = null; } // Continue goes on past the ending
  save();
  const E = L.endings || {};
  await runScript(E[key], { key: 'end', n: 0 });
  const redeemed = CORE.flagTrue(S, 'chhaya_redeemed');
  await runScript(redeemed ? E.chhaya_redeemed : E.chhaya_lost, { key: 'end2', n: 0 });
  F.endingKey = key;
  if (HEADLESS || AUTO) return;
  const totalStars = Object.values(S.stars).reduce((a, b) => a + b, 0);
  const goOn = levelById(L.id + 1);
  const P = openPanel(`<div class="kicker">The ending you wove</div><h1 class="endt">${esc(CORE.ENDINGS[key].title)}</h1><p class="lead">${esc(CORE.ENDINGS[key].tone)}</p>
    <p>${redeemed ? 'Nox stands at the edge knot now, listening for storms.' : 'Nox stayed in the dark. The Net now goes looking for lost messengers.'}</p>
    <div class="stats"><div><b>${S.light}</b>light</div><div><b>${totalStars}/${MAX_STARS()}</b>stars</div><div><b>${S.codex.length}</b>concepts in your Codex</div><div><b>${S.bestStreak}</b>best streak</div></div>
    <p class="muted">There are four endings. ${S.endings.length} found. Your choices about care and caution shaped this one: replay any level from the level menu to try another path.</p>
    ${goOn ? `<p class="lessonnote">Your story is told, but the Net keeps growing. Level ${goOn.id}, ${esc(goOn.title)}, is open now.</p>` : ''}
    <details class="credits"><summary>Credits: who made this</summary>${creditsHTML()}</details>
    <div class="row"><button class="btn ghost" data-a="codex">Open my Codex</button><button class="btn ghost" data-a="sel">Choose a level</button><button class="btn ${goOn ? 'ghost' : 'primary'}" data-a="title">Back to the title</button>${goOn ? `<button class="btn primary" data-a="goon">Go on to Level ${goOn.id}</button>` : ''}</div>`, { cls: 'ending', wide: true, closable: false });
  if (goOn) P.el.querySelector('[data-a=goon]').onclick = () => { sfx('click'); P.close(); startLevel(goOn.id); };
  P.el.querySelector('[data-a=codex]').onclick = () => { codexPanel('codex'); };
  P.el.querySelector('[data-a=sel]').onclick = () => { P.close(); levelSelect(); };
  P.el.querySelector('[data-a=title]').onclick = () => { P.close(); titleScreen(); };
}
function creditsHTML() {
  const g = {}; LEVELS.forEach(L => { const k = L.designer || 'Unknown'; (g[k] = g[k] || []).push(L.id); });
  return `<p><b>Director and engine:</b> Claude, as project director, lead engineer and integrator</p>
    <p><b>Review leads:</b> the Accuracy &amp; Learning Lead and the Game &amp; Story Lead</p>
    <p><b>Level guilds:</b></p><ul>${Object.entries(g).map(([k, v]) => `<li>${esc(k)}: levels ${v[0]}–${v[v.length - 1]}</li>`).join('')}</ul>
    <p><b>Guild competition</b> (story, creativity and detail, judged by the Game &amp; Story Lead): 1st Conch 26/30 · then Peacock, Banyan and Garuda 25 · Lotus and Monsoon 24</p>
    <p><b>Interface:</b> the UI engineer · <b>Testing:</b> the QA engineer</p><p><b>Client:</b> you</p>`;
}

// ---------- level start ----------
async function startLevel(id, resume) {
  const L = levelById(id); if (!L) return;
  goLandscape(); // phones: full screen, turned sideways, as play begins
  S.level = id; S.maxLevel = Math.max(S.maxLevel, id);
  if (!resume || !S.lvl || S.lvl.id !== id) S.lvl = freshLvl(id);
  closeAll();
  buildLevel(L);
  setAccent(L); musicStart(L);
  F.started = true; S.started = true; save();
  if (resume && typeof S.lvl.px === 'number' && !CORE.blocked(L, W.ob, S.lvl.px, S.lvl.pz, 0.45)) {
    W.px = S.lvl.px; W.pz = S.lvl.pz; if (typeof S.lvl.face === 'number') W.face = S.lvl.face; placeAvatar();
  }
  vaultReady(allRequiredDone());
  const c = carrying(); if (c) showCarry(c);
  hud();
  if (!S.lvl.introDone) {
    await levelCard(L);
    await runScript(L.intro, { key: 'intro', n: 0 });
    if (L.unlock) await abilityCard(L.unlock);
    S.lvl.introDone = true; save();
  }
  hud();
}
function levelCard(L) {
  if (HEADLESS || AUTO) return Promise.resolve();
  return new Promise(res => {
    const act = actOf(L);
    const P = openPanel(`<div class="kicker">${esc(act.name)} · Level ${L.id} of ${LEVELS.length}</div><h1>${esc(L.title)}</h1><p class="realm">${esc(L.realm)}</p>
      <p class="concept"><b>You will learn:</b> ${esc(L.concept)}</p>${L.lesson ? `<p class="lessonnote">After the vault: a short lesson, a hands-on try and ${L.lesson.interview.length} interview questions.</p>` : ''}<p class="muted">Designed by the ${esc(L.designer)}</p>
      <div class="row"><button class="btn primary">Begin</button></div>`, { cls: 'levelcard', onClose: res, closable: false });
    P.el.querySelector('.primary').onclick = () => { sfx('click'); audioInit(); P.close(); };
  });
}
function abilityCard(a) {
  if (HEADLESS || AUTO) return Promise.resolve();
  sfx('unlock');
  return new Promise(res => {
    const I = ABILITY_INFO[a];
    const P = openPanel(`<div class="kicker">New ability</div><h1>${esc(I.name)} <kbd class="big">${ABILITY_KEYS[a]}</kbd></h1><p class="lead">${esc(I.what)}</p><p class="muted">In the real world: ${esc(I.real)}</p><div class="row"><button class="btn primary">Try it</button></div>`, { cls: 'ability', onClose: res });
    P.el.querySelector('.primary').onclick = () => { sfx('click'); P.close(); };
  });
}
function closeAll() { if (HEADLESS) { F.overlay = 0; return; } [...$('overlays').children].forEach(w => w._close ? w._close() : w.remove()); F.overlay = 0; }
function signalLost() {
  sfx('lost'); toast('Signal lost! You reconnect at the start. Your solved trials stay solved.', 'bad');
  respawn(false); hud();
}

// ---------- menus ----------
function titleScreen() {
  closeAll(); F.started = false; W.near = null; prompt(null);
  const L = levelById(Math.min(S.level, LEVELS.length));
  buildLevel(L); W.camDist = 20; W.camPitch = 0.55;
  if (HEADLESS) return;
  const has = S.started;
  const CL = levelById(Math.min(S.level, LEVELS.length));
  const where = has ? `Level ${S.level} · ${CL.title}` : '';
  const P = openPanel(`<div class="title-art">◆</div><h1 class="game">Netweaver</h1><p class="sub">The Jewel Net</p>
    ${has ? `<p class="lead">Welcome back, ${esc(S.name)}. Your journey is saved right where you left it.</p>` : `<p class="lead">A 3D adventure where you learn networking and cyber security, from your very first packet to stopping Hush, the serpent of silence.</p>`}
    <div class="col">${has ? `<button class="btn primary" data-a="cont" autofocus>Continue<span class="btn-sub">${esc(where)}</span></button>` : ''}
    <button class="btn ${has ? 'ghost' : 'primary'}" data-a="new">${has ? 'Start a new journey' : 'Begin the journey'}</button>
    ${S.maxLevel > 1 ? '<button class="btn ghost" data-a="sel">Choose a level</button>' : ''}
    <button class="btn ghost" data-a="help">How to play</button><button class="btn ghost" data-a="set">Sound and settings</button></div>
    <p class="muted small">${LEVELS.length} levels · ${ACTS.length - 1} acts · 4 endings · your progress saves by itself</p>`, { cls: 'title', closable: false, onClose: () => { F.onTitle = false; } });
  F.onTitle = true;
  const on = (a, f) => { const b = P.el.querySelector(`[data-a=${a}]`); if (b) b.onclick = () => { audioInit(); sfx('click'); f(); }; };
  on('cont', () => { P.close(); startLevel(S.level, true); });
  on('new', () => {
    if (has) { confirmBox('Start again from level 1? Your current journey will be replaced.', () => { const keep = S.settings; S = defaultState(); S.settings = keep; save(); P.close(); studio(true); }); }
    else { P.close(); studio(true); }
  });
  on('sel', () => levelSelect());
  on('help', () => helpPanel());
  on('set', () => settingsPanel());
}
function confirmBox(msg, yes) {
  const P = openPanel(`<p class="lead">${esc(msg)}</p><div class="row"><button class="btn ghost" data-a="no" autofocus>Keep my journey</button><button class="btn primary" data-a="yes">Start again</button></div>`, { cls: 'confirm' });
  P.el.querySelector('[data-a=no]').onclick = () => P.close();
  P.el.querySelector('[data-a=yes]').onclick = () => { P.close(); yes(); };
}
function studio(isNew) {
  if (HEADLESS) return;
  const n = cleared();
  const cam0 = { d: W.camDist, p: W.camPitch, y: W.camYaw };
  W.camDist = 5.5; W.camPitch = 0.3; W.camYaw = 0.5;
  const P = openPanel('', { cls: 'studio', closable: !isNew, onClose: () => { W.camDist = isNew ? 14 : cam0.d; W.camPitch = isNew ? 0.72 : cam0.p; W.camYaw = isNew ? 0 : cam0.y; } });
  const opt = (arr, cur, unlock, key, label) => `<div class="pick"><span class="lab">${label}</span>${arr.map(a => {
    const lock = unlock[a.id] && n + 1 < unlock[a.id];
    return `<button class="chip ${cur === a.id ? 'sel' : ''}" data-k="${key}" data-v="${a.id}" ${lock ? 'disabled title="Unlocks after level ' + (unlock[a.id] - 1) + '"' : ''}>${esc(a.name)}${lock ? ' 🔒' : ''}</button>`;
  }).join('')}</div>`;
  const draw = () => {
    P.el.innerHTML = `<div class="kicker">Avatar studio</div><h2>Who carries the messages?</h2>
      <label class="name">Your name <input id="pname" maxlength="16" value="${esc(S.name)}" autocomplete="off"></label>
      ${opt(AVATARS, S.avatar.body, AV_UNLOCK, 'body', 'Body')}
      <div class="pick"><span class="lab">Colour</span>${SHADES.map(s => `<button class="sw ${S.avatar.shade === s.id ? 'sel' : ''}" data-k="shade" data-v="${s.id}" title="${s.name}" style="background:#${s.robe.toString(16).padStart(6, '0')}"></button>`).join('')}</div>
      ${opt(HATS, S.avatar.hat, HAT_UNLOCK, 'hat', 'Hat')}${opt(MARKS, S.avatar.mark, MARK_UNLOCK, 'mark', 'Mark')}
      <p class="muted small">${esc((AVATARS.find(a => a.id === S.avatar.body) || {}).desc || '')}. More looks unlock as you clear levels. ${TOUCH ? 'Open the menu at the top right' : 'Press C in the field'} to come back here.</p>
      <div class="row"><button class="btn primary" data-a="go">${isNew ? 'Set out' : 'Done'}</button></div>`;
    P.el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { sfx('click'); const k = b.dataset.k; S.avatar[k] = k === 'shade' ? +b.dataset.v : b.dataset.v; rebuildAvatar(); draw(); }));
    const inp = P.el.querySelector('#pname'); inp.oninput = () => { S.name = inp.value.trim() || 'Kai'; save(); };
    P.el.querySelector('[data-a=go]').onclick = () => { sfx('click'); S.name = inp.value.trim() || 'Kai'; save(); P.close(); if (isNew) startLevel(1); };
  };
  draw();
}
function rebuildAvatar() {
  if (!W.root) return;
  if (W.avatar) W.root.remove(W.avatar);
  W.avatar = makeAvatar(S.avatar); W.root.add(W.avatar); W.avatar.add(W.shield); placeAvatar(); save();
}
function levelSelect() {
  if (HEADLESS) return;
  const P = openPanel(`<div class="kicker">Choose a level</div><h2>The Jewel Net</h2>${ACTS.map((A, a) => a).filter(a => a && LEVELS.some(L => actOf(L) === ACTS[a])).map(a => `<h3>${esc(ACTS[a].name)}</h3><div class="lgrid">${LEVELS.filter(L => actOf(L) === ACTS[a]).map(L => {
    const lock = L.id > S.maxLevel, st = S.stars[L.id] || 0;
    return `<button class="lv" data-i="${L.id}" ${lock ? 'disabled' : ''}><span class="n">${L.id}</span><b>${esc(L.title)}</b><small>${esc(L.concept)}</small><span class="st">${lock ? 'Locked' : '★'.repeat(st) + '☆'.repeat(3 - st)}</span></button>`;
  }).join('')}</div>`).join('')}`, { cls: 'select', wide: true });
  P.el.querySelectorAll('.lv').forEach(b => (b.onclick = () => { sfx('click'); P.close(); startLevel(+b.dataset.i, +b.dataset.i === S.level); }));
}
function helpPanel() {
  if (HEADLESS) return;
  const ab = Object.keys(ABILITY_KEYS).map(a => `<tr class="${W.L && hasAbility(a) ? '' : 'lock'}"><td><kbd>${ABILITY_KEYS[a]}</kbd></td><td><b>${ABILITY_INFO[a].name}</b> ${esc(ABILITY_INFO[a].what)}${W.L && hasAbility(a) ? '' : ` <i>(level ${UNLOCK_AT[a]})</i>`}</td></tr>`).join('');
  if (TOUCH) {
    const tab = Object.keys(ABILITY_KEYS).map(a => `<tr class="${W.L && hasAbility(a) ? '' : 'lock'}"><td><b>${ABILITY_INFO[a].name}</b></td><td>${esc(ABILITY_INFO[a].what)}${W.L && hasAbility(a) ? '' : ` <i>(level ${UNLOCK_AT[a]})</i>`}</td></tr>`).join('');
    openPanel(`<div class="kicker">How to play</div><h2>Touch controls</h2><table class="keys">
    <tr><td><b>Left thumb</b></td><td>Touch anywhere on the left side and slide to walk</td></tr>
    <tr><td><b>◆ Act</b></td><td>The big button at the bottom right. It shows what it will do: Talk, Take, Begin, Read or Enter. The line above it names who or what.</td></tr>
    <tr><td><b>Right side</b></td><td>Drag to turn the camera · pinch with two fingers to zoom</td></tr>
    <tr><td><b>Abilities</b></td><td>Dash sits next to Act, Trace above it, the rest around them. A ring fills while one recharges.</td></tr>
    <tr><td><b>Top right</b></td><td>Satchel and Codex · Menu (avatar studio, sound on or off, settings, levels)</td></tr>
    <tr><td><b>Story</b></td><td>Tap Next, or anywhere on the words, to go on</td></tr>
    <tr><td><b>Goals</b></td><td>Tap the level title at the top left to show or hide the goals</td></tr>${tab}</table>
    <h3>How a level works</h3><p>Finish the glowing trials (gold diamonds), gather clues, then solve the escape room at the vault. Lotus seeds buy hints. Hazards cost signal bars, but you never lose progress.</p>
    <p>Your choices with people change the ending. There are four. On a phone, Netweaver plays in landscape.</p>`, { cls: 'help', wide: true });
    return;
  }
  openPanel(`<div class="kicker">How to play</div><h2>Controls</h2><table class="keys">
    <tr><td><kbd>↑ ↓ ← →</kbd> or <kbd>WASD</kbd></td><td>Walk. Up moves away from the camera.</td></tr>
    <tr><td><kbd>Space</kbd></td><td>Talk, pick up, begin a trial, open the vault</td></tr>
    <tr><td><kbd>Z</kbd> <kbd>X</kbd> or drag</td><td>Turn the camera · <kbd>+</kbd> <kbd>−</kbd> or wheel to zoom</td></tr>
    <tr><td><kbd>Tab</kbd></td><td>Satchel, Codex and journey</td></tr><tr><td><kbd>C</kbd></td><td>Avatar studio</td></tr><tr><td><kbd>G</kbd></td><td>Show or hide the goals list</td></tr>
    <tr><td><kbd>M</kbd></td><td>Mute or unmute</td></tr><tr><td><kbd>Esc</kbd></td><td>Menu and settings</td></tr>${ab}</table>
    <h3>How a level works</h3><p>Finish the glowing trials (gold diamonds), gather clues, then solve the escape room at the vault. Lotus seeds buy hints. Hazards cost signal bars, but you never lose progress.</p>
    <p>Your choices with people change the ending. There are four.</p>`, { cls: 'help', wide: true });
}
function settingsPanel() {
  if (HEADLESS) return;
  const st = S.settings;
  const th = st.theme || 'auto';
  const P = openPanel(`<div class="kicker">Settings</div><h2>Look, sound and comfort</h2>
    <div class="pick theme-pick"><span class="lab">Theme</span>${[['light', '☀ Light'], ['dark', '☾ Dark'], ['auto', 'Match my device']].map(([v, n]) => `<button class="chip ${th === v ? 'sel' : ''}" data-theme="${v}">${n}</button>`).join('')}</div>
    <label class="sl">Main volume <input type="range" id="s-master" min="0" max="1" step="0.05" value="${st.master}"></label>
    <label class="sl">Music: drone, tanpura and bells <input type="range" id="s-music" min="0" max="1" step="0.05" value="${st.music}"></label>
    <label class="sl">Effects: chimes and temple bells <input type="range" id="s-sfx" min="0" max="1" step="0.05" value="${st.sfx}"></label>
    <label class="tg"><input type="checkbox" id="s-muted" ${st.muted ? 'checked' : ''}> Mute everything${TOUCH ? '' : ' (M)'}</label>
    <label class="tg"><input type="checkbox" id="s-pulse" ${st.pulse ? 'checked' : ''}> Soft stereo hum under puzzles (best with headphones)</label>
    <label class="tg"><input type="checkbox" id="s-reduce" ${st.reduce ? 'checked' : ''}> Fewer sparkles and effects</label>
    <div class="row"><button class="btn primary" data-a="ok">Done</button></div>`, { cls: 'settings' });
  const bind = (id, k, num) => { const i = P.el.querySelector('#' + id); i.oninput = i.onchange = () => { audioInit(); st[k] = num ? +i.value : i.checked; applyVolumes(); save(); }; };
  bind('s-master', 'master', 1); bind('s-music', 'music', 1); bind('s-sfx', 'sfx', 1); bind('s-muted', 'muted'); bind('s-pulse', 'pulse'); bind('s-reduce', 'reduce');
  P.el.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
    sfx('click'); st.theme = b.dataset.theme; save(); applyTheme(true);
    P.el.querySelectorAll('[data-theme]').forEach(x => x.classList.toggle('sel', x === b));
  });
  P.el.querySelector('[data-a=ok]').onclick = () => { sfx('click'); P.close(); };
}
function menuPanel() {
  const P = openPanel(`<div class="kicker">Paused</div><h2>${esc(W.L.title)}</h2><div class="col">
    <button class="btn primary" data-a="res">Resume</button><button class="btn ghost" data-a="codex">Satchel and Codex</button>
    <button class="btn ghost" data-a="ava">Avatar studio</button><button class="btn ghost" data-a="set">Sound and settings</button>
    <button class="btn ghost" data-a="help">How to play</button><button class="btn ghost" data-a="sel">Choose a level</button>
    ${TOUCH ? `<button class="btn ghost" data-a="mute">${S.settings.muted ? 'Sound: off' : 'Sound: on'}</button>` : ''}
    <button class="btn ghost" data-a="restart">Restart this level</button><button class="btn ghost" data-a="title">Title screen</button></div>`, { cls: 'menu' });
  const on = (a, f) => (P.el.querySelector(`[data-a=${a}]`).onclick = () => { sfx('click'); f(); });
  on('res', () => P.close()); on('codex', () => codexPanel()); on('ava', () => studio(false)); on('set', () => settingsPanel());
  on('help', () => helpPanel()); on('sel', () => { P.close(); levelSelect(); });
  on('restart', () => { P.close(); S.lvl = null; startLevel(W.L.id); });
  on('title', () => { P.close(); titleScreen(); });
  const mb = P.el.querySelector('[data-a=mute]');
  if (mb) mb.onclick = () => { S.settings.muted = !S.settings.muted; audioInit(); applyVolumes(); save(); hud(); mb.textContent = S.settings.muted ? 'Sound: off' : 'Sound: on'; sfx('click'); };
}
function codexPanel(tab) {
  if (HEADLESS) return;
  const P = openPanel('', { cls: 'codex', wide: true });
  const draw = t => {
    const tabs = `<div class="tabs">${[['satchel', 'Satchel'], ['codex', 'Codex'], ['lessons', 'Lessons'], ['journey', 'Journey']].map(([k, n]) => `<button class="tab ${t === k ? 'sel' : ''}" data-t="${k}">${n}</button>`).join('')}</div>`;
    let body = '';
    if (t === 'satchel') body = `<h2>Satchel · level ${W.L.id}</h2>${satchelHTML()}${carrying() ? `<p><b>Carrying:</b> ${esc(carrying().item)}</p>` : ''}`;
    if (t === 'codex') {
      const by = {}; S.codex.forEach(c => (by[c.level] = by[c.level] || []).push(c));
      body = `<h2>Codex · ${S.codex.length} concepts</h2><input class="find" placeholder="Search your Codex" aria-label="Search your Codex"><div class="cx">${Object.keys(by).sort((a, b) => a - b).map(l => `<h3>Level ${l} · ${esc(levelById(+l).title)}</h3>${by[l].map(c => `<div class="card"><b>${T(c.title)}</b><p>${T(c.text)}</p></div>`).join('')}`).join('') || '<p class="muted">Finish trials to fill your Codex.</p>'}</div>`;
    }
    if (t === 'lessons') body = lessonsListHTML();
    if (t === 'journey') {
      const stars = Object.values(S.stars).reduce((a, b) => a + b, 0);
      body = `<h2>Your journey</h2><div class="stats"><div><b>${rankOf(S.light)}</b>rank</div><div><b>${S.light}</b>light</div><div><b>${stars}/${MAX_STARS()}</b>stars</div><div><b>${S.bestStreak}</b>best streak</div></div>
        <div class="meters"><div>Care <span class="m"><b style="width:${Math.min(100, Math.max(0, S.harmony) * 9)}%"></b></span></div><div>Caution <span class="m"><b style="width:${Math.min(100, Math.max(0, S.vigilance) * 9)}%"></b></span></div></div>
        <p class="muted">Care grows when you help people; caution grows when you protect secrets and check before you trust. Both shape your ending.</p>`;
    }
    P.el.innerHTML = tabs + body;
    P.el.querySelectorAll('.tab').forEach(b => (b.onclick = () => { sfx('click'); draw(b.dataset.t); }));
    P.el.querySelectorAll('[data-lesson]').forEach(b => (b.onclick = async () => { sfx('click'); await lessonPanel(levelById(+b.dataset.lesson)); draw('lessons'); }));
    const f = P.el.querySelector('.find');
    if (f) f.oninput = () => { const q = f.value.toLowerCase(); P.el.querySelectorAll('.cx .card').forEach(c => (c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none')); };
  };
  draw(tab || 'satchel');
}

// ---------- global keys ----------
if (!HEADLESS) window.addEventListener('keydown', e => {
  audioInit();
  const typing = !!(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
  if (e.code === 'KeyM' && !typing) { S.settings.muted = !S.settings.muted; applyVolumes(); save(); hud(); toast(S.settings.muted ? 'Sound off' : 'Sound on'); return; }
  if (!FLOW.playing()) {
    if (e.code === 'Tab' && F.overlay && !typing && topPanel() && topPanel().classList.contains('codex')) { e.preventDefault(); topPanel()._close(); }
    // Esc with focus outside the panel (e.g. on the page body) still closes the top panel
    else if (e.code === 'Escape' && F.overlay && !F.dialog && topPanel() && topPanel()._closable) { e.preventDefault(); topPanel()._close(); }
    return;
  }
  if (e.code === 'Tab') { e.preventDefault(); codexPanel(); }
  else if (e.code === 'Escape') { menuPanel(); }
  else if (e.code === 'KeyH') { helpPanel(); }
  else if (e.code === 'KeyC') { studio(false); }
  else if (e.code === 'KeyG') { toggleGoals(); }
});

// ---------- touch controls (phones and tablets) ----------
// Left side: a floating stick that appears under your thumb. Right side: a big Act button with the
// abilities around it, and drag to turn the camera (pinch to zoom, in the world code). Top right: menu,
// satchel, avatar studio and sound. Phones play in landscape only: on Start the game asks for full
// screen and locks the screen sideways where the browser allows it (Android); elsewhere (iPhone, or
// when the lock is refused) a "turn your phone" screen covers the game while it is held upright.
function wantsTouch() {
  const q = /[?&](touch|mobile)=1\b/.test(location.search);
  if (/[?&](keys|desktop)=1\b/.test(location.search)) return false;
  const mq = m => { try { return matchMedia(m).matches; } catch (e) { return false; } };
  const touchy = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const mobileUA = !!(navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  // a phone or tablet: the main pointer is a finger and nothing hovers. A touchscreen laptop keeps the keyboard layout.
  return q || (touchy && (mq('(pointer: coarse)') || mq('(hover: none)') || mobileUA));
}
function isPhone() {
  if (/[?&]mobile=1\b/.test(location.search)) return true;
  const sw = (screen && screen.width) || innerWidth, sh = (screen && screen.height) || innerHeight;
  return Math.min(sw, sh) <= 600 || Math.min(innerWidth, innerHeight) <= 500;
}
function inFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
async function goLandscape() {
  if (HEADLESS || !PHONE) return;
  const el = document.documentElement;
  try {
    if (!inFullscreen()) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch (e) { /* not allowed here (iPhone, or inside a frame): the rotate screen does the job */ }
  try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { }
  setTimeout(checkOrient, 300);
}
function checkOrient() {
  if (!PHONE) return;
  const portrait = innerHeight > innerWidth;
  document.body.classList.toggle('portrait', portrait);
  const was = F.rotBlock; F.rotBlock = portrait;
  if (portrait && !was) { W.touch = null; clearKeys(); }
  resize();
}
const ACT_VERB = { npc: 'Talk', station: 'Begin', clue: 'Take', courier: 'Take', sign: 'Read', vault: 'Enter' };
function touchAct(r, txt) {
  const b = document.querySelector('#tbtns [data-b=act]'); if (!b) return;
  let v = r ? ACT_VERB[r.type] || 'Act' : 'Act';
  if (r && r.type === 'npc' && /^Deliver/.test(txt)) v = 'Give';
  if (r && r.type === 'station' && S.lvl && S.lvl.solved[r.e.id]) v = 'Review';
  if (r && r.type === 'vault' && !allRequiredDone()) v = 'Look';
  b.querySelector('span').textContent = v;
  b.classList.toggle('idle', !txt); b.classList.toggle('ready', !!txt);
}
const CD_MAX = { dash: 0.9, echo: 2.5, trace: 3, ward: 8 };
function touchHud() {
  document.querySelectorAll('#tbtns [data-b]').forEach(b => {
    const a = b.dataset.b; if (a === 'act') return;
    const has = !!W.L && hasAbility(a);
    b.hidden = !has; if (!has) return;
    const cd = a === 'dash' ? W.dashCd : a === 'sight' ? 0 : (W.cd[a] || 0);
    b.classList.toggle('cd', cd > 0); b.classList.toggle('on', a === 'sight' && !!W.sight);
    if (cd > 0) b.style.setProperty('--cdp', (1 - Math.min(1, cd / (CD_MAX[a] || 1))).toFixed(3));
  });
}
function setupTouch(force) {
  if (HEADLESS || TOUCH) return;
  if (!force && !wantsTouch()) {
    if (/[?&](keys|desktop)=1\b/.test(location.search)) return;
    let fine = false; try { fine = matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { }
    if (fine) return; // a touchscreen laptop keeps its keyboard layout
    // a device that hid that it is touch-first: switch to thumb controls on its first touch
    addEventListener('touchstart', function first() { removeEventListener('touchstart', first, true); if (!TOUCH) { setupTouch(true); hud(); prompt(W.near); } }, { capture: true, passive: true });
    return;
  }
  TOUCH = true; PHONE = isPhone();
  document.body.classList.add('touch'); if (PHONE) document.body.classList.add('phone');
  const pad = $('tpad'), knob = pad.querySelector('i'), zone = $('tzone');
  let id = null, cx = 0, cy = 0, R = 50;
  const move = e => {
    if (e.pointerId !== id) return;
    let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    W.touch = FLOW.playing() ? { x: dx, y: -dy } : null; knob.style.transform = `translate(${dx * R * 0.72}px,${dy * R * 0.72}px)`;
  };
  const end = e => { if (e && e.pointerId !== id) return; id = null; W.touch = null; knob.style.transform = ''; pad.classList.remove('on'); pad.style.left = pad.style.bottom = ''; };
  zone.addEventListener('pointerdown', e => {
    if (id != null) return; audioInit(); e.preventDefault();
    if (W.L && !goalsFolded()) { S.settings.goalsFold = true; hud(); } // walking tucks an open goals list away
    id = e.pointerId; try { zone.setPointerCapture(id); } catch (er) { }
    const size = pad.offsetWidth || 120; R = size * 0.42;
    // the stick's centre goes under the thumb, kept fully on screen
    cx = Math.max(size / 2 + 4, Math.min(innerWidth - size / 2 - 4, e.clientX)); cy = Math.max(size / 2 + 4, Math.min(innerHeight - size / 2 - 4, e.clientY));
    pad.style.left = (cx - size / 2) + 'px'; pad.style.bottom = (innerHeight - cy - size / 2) + 'px'; pad.classList.add('on');
    move(e);
  });
  zone.addEventListener('pointermove', move);
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); zone.addEventListener('lostpointercapture', end);
  const press = (b, f) => b.addEventListener('pointerdown', ev => {
    ev.preventDefault(); ev.stopPropagation(); audioInit(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 120); f();
  });
  document.querySelectorAll('#tbtns [data-b]').forEach(b => press(b, () => {
    if (!FLOW.playing()) return;
    const k = b.dataset.b; if (k === 'act') interactNear(); else ability(k);
  }));
  document.querySelectorAll('#ttop [data-b]').forEach(b => press(b, () => {
    const k = b.dataset.b;
    if (!FLOW.playing()) return;
    if (k === 'menu') menuPanel(); else if (k === 'bag') codexPanel();
  }));
  $('rot-go').addEventListener('click', () => { audioInit(); goLandscape(); });
  // iPhone Safari cannot go full screen or lock the screen: there the button would do nothing, so it hides
  const el = document.documentElement;
  if (!el.requestFullscreen && !el.webkitRequestFullscreen) $('rot-go').hidden = true;
  if (PHONE) {
    addEventListener('resize', checkOrient);
    try { screen.orientation && screen.orientation.addEventListener('change', checkOrient); } catch (e) { }
    addEventListener('orientationchange', () => setTimeout(checkOrient, 200));
    document.addEventListener('fullscreenchange', () => setTimeout(checkOrient, 200));
    checkOrient();
  }
  touchAct(null, '');
}
let uiOpen = null;
function touchFrame() { // hide the thumb controls while a panel or dialogue is up
  if (!TOUCH) return;
  const o = !FLOW.playing();
  if (o !== uiOpen) { uiOpen = o; document.body.classList.toggle('ui-open', o); if (o) { W.touch = null; } }
  const full = !!(F.overlay && topPanel() && !topPanel().classList.contains('studio'));
  document.body.classList.toggle('fullui', full);
  if (!o && W.L) touchHud();
}
function interactNear() { if (W.near) interact(W.near); }

// ---------- FLOW: the hooks the world calls ----------
const FLOW = {
  playing: () => F.started && !F.overlay && !F.dialog && !busy && !F.rotBlock,
  toast, hud, completeObjective, save, burst, flash, signalLost, prompt, interact, tickFx
};

// ---------- boot ----------
function registerAll() {
  const list = (GAME._queue || []).slice().sort((a, b) => a.id - b.id);
  list.forEach(L => (LEVELS[L.id - 1] = L));
  LEVELS.forEach(L => { if (L && L.unlock) UNLOCK_AT[L.unlock] = L.id; });
}
let last = 0;
function frame(t) {
  requestAnimationFrame(frame); // first, so one bad frame cannot freeze the game for good
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
  step(dt); touchFrame();
  if (renderer) renderer.render(scene, camera);
}
function boot(data) {
  registerAll();
  loadSaved(data);
  resize(); setupTouch();
  if (HEADLESS) return;
  $('loading') && $('loading').remove();
  $('hud-level').addEventListener('click', e => { if (e.target.closest('[data-a=goals]')) { toggleGoals(); e.currentTarget.querySelector('[data-a=goals]') && e.currentTarget.querySelector('[data-a=goals]').blur(); } });
  applyTheme();
  titleScreen();
  requestAnimationFrame(frame);
  cloudInit();
}
GAME.debug = {
  S: () => S, W, F, LEVELS, CORE,
  reset() { S = defaultState(); },
  async start(id) { await startLevel(id); return W.L.id; },
  step: dt => step(dt || 0.016),
  rec: id => W.byId[id],
  async go(x, z) { W.px = x; W.pz = z; placeAvatar(); step(0.016); },
  async use(id) { const r = W.byId[id]; W.near = r; await interact(r); },
  solveStation(e) { const ok = CORE.check(e.challenge, CORE.solution(e.challenge)); if (ok) { reward({ mistakes: 0, hinted: false }); completeObjective(e); } return ok; },
  openLock(i) { const l = W.L.vault.locks[i]; const ok = CORE.check(l.challenge, CORE.solution(l.challenge)); if (ok) { reward({ mistakes: 0, hinted: false }); openLock(i); } return ok; },
  openVault, finishLevel, ending, allRequiredDone, carrying, hasAbility, ability, objectiveTarget, giveClue,
  palette: () => PAL.name, applyTheme
};
if (HEADLESS) { GAME.debug.boot = boot; }
else if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot);
else boot((window.claude && window.claude.hot && window.claude.hot.data) || {});
