#!/usr/bin/env node
/* Validates level files. Usage: node tools/validate.js [levels/L01.js ...]  (default: all) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const CORE = require('../core.js');
const ROOT = path.join(__dirname, '..');

const MODELS = new Set(('sage guard merchant child monk scribe spirit masked fisher elder serpent jewel crystal pillar tree palm rock ruin tower loom altar terminal gate lamp statue banner scroll well boat bridge hut temple stupa cart drum bell shelf bookstack chest mirror wheel pot fence flag arch server router switch antenna cable').split(' '));
const NPC_MODELS = new Set('sage guard merchant child monk scribe spirit masked fisher elder serpent'.split(' '));
const UNLOCK_AT = { dash: 1, echo: 2, trace: 6, sight: 15, ward: 16 };
const KINDS = new Set('choice order match bits input sort path fields'.split(' '));
const DIAG = new Set('net stack seq bits table frame'.split(' '));
const NODE_KINDS = new Set('pc router switch hub server cloud jewel attacker firewall phone dns'.split(' '));

function loadLevels(files) {
  const out = [];
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    const reg = [];
    const ctx = { GAME: { registerLevel: l => reg.push(l) } };
    try { vm.runInNewContext(src, ctx, { filename: f }); }
    catch (e) { out.push({ file: f, error: 'JS error: ' + e.message }); continue; }
    if (reg.length !== 1) out.push({ file: f, error: 'expected exactly one GAME.registerLevel call, got ' + reg.length });
    else out.push({ file: f, level: reg[0] });
  }
  return out;
}

function validateLevel(L, file) {
  const E = [], W = [];
  const err = m => E.push(m), warn = m => W.push(m);
  const len = (s, max, where) => { if (typeof s !== 'string' || !s.trim()) err(where + ': missing text'); else if (s.length > max) err(`${where}: text is ${s.length} chars (max ${max}): "${s.slice(0, 50)}..."`); };

  ['id', 'title', 'realm', 'concept', 'designer', 'theme', 'size', 'start', 'intro', 'outro', 'entities', 'vault'].forEach(k => { if (L[k] == null) err('missing top-level key: ' + k); });
  if (E.length) return { E, W };
  if (!(Number.isInteger(L.id) && L.id >= 1 && L.id <= 99)) err('id must be 1..99'); // 1-30 tell the story; later levels continue past the ending
  if (L.lesson != null) { // optional: the lesson after the level
    const ls = L.lesson;
    len(ls.title, 60, 'lesson.title');
    if (ls.phase != null) len(ls.phase, 60, 'lesson.phase');
    if (!Array.isArray(ls.idea) || ls.idea.length < 2 || ls.idea.length > 6) err('lesson.idea must list 2..6 lines'); else ls.idea.forEach((t, i) => len(t, 220, 'lesson.idea[' + i + ']'));
    if (ls.terms != null) { if (!Array.isArray(ls.terms) || ls.terms.length > 8) err('lesson.terms must list up to 8 [term, meaning] pairs'); else ls.terms.forEach((t, i) => { if (!Array.isArray(t) || t.length !== 2) err('lesson.terms[' + i + '] must be [term, meaning]'); else { len(t[0], 30, 'lesson.terms[' + i + '][0]'); len(t[1], 200, 'lesson.terms[' + i + '][1]'); } }); }
    len(ls.world, 420, 'lesson.world');
    if (!ls.tryIt || !Array.isArray(ls.tryIt.steps) || ls.tryIt.steps.length < 2 || ls.tryIt.steps.length > 7) err('lesson.tryIt needs a title and 2..7 steps');
    else { len(ls.tryIt.title, 70, 'lesson.tryIt.title'); ls.tryIt.steps.forEach((t, i) => len(t, 200, 'lesson.tryIt.steps[' + i + ']')); if (ls.tryIt.look != null) len(ls.tryIt.look, 260, 'lesson.tryIt.look'); }
    if (!Array.isArray(ls.interview) || ls.interview.length < 2 || ls.interview.length > 5) err('lesson.interview must list 2..5 questions');
    else ls.interview.forEach((q, i) => { len(q.q, 140, 'lesson.interview[' + i + '].q'); len(q.a, 420, 'lesson.interview[' + i + '].a'); });
  }
  const expect = 'L' + String(L.id).padStart(2, '0') + '.js';
  if (file && path.basename(file) !== expect) err(`file should be named ${expect}`);
  if (!['light', 'dark'].includes(L.theme)) err('theme must be light|dark');
  if (!Array.isArray(L.size) || L.size[0] < 24 || L.size[1] < 24 || L.size[0] > 100 || L.size[1] > 100) err('size must be [W,D] each 24..100');
  if (L.unlock != null && !(L.unlock in UNLOCK_AT)) err('unknown unlock ' + L.unlock);
  if (L.unlock && UNLOCK_AT[L.unlock] !== L.id) err(`ability ${L.unlock} must unlock at level ${UNLOCK_AT[L.unlock]}`);
  const expectedUnlock = Object.keys(UNLOCK_AT).find(k => UNLOCK_AT[k] === L.id) || null;
  if ((L.unlock || null) !== expectedUnlock) err(`level ${L.id} must have unlock: ${JSON.stringify(expectedUnlock)}`);
  const hasAbility = a => UNLOCK_AT[a] <= L.id;

  const W2 = L.size[0] / 2, D2 = L.size[1] / 2;
  const inB = (x, z, m, where) => { if (typeof x !== 'number' || typeof z !== 'number' || isNaN(x) || isNaN(z)) err(where + ': x/z must be numbers'); else if (Math.abs(x) > W2 - m || Math.abs(z) > D2 - m) err(`${where}: (${x},${z}) outside the level (keep ${m} from edges of [${-W2},${W2}]x[${-D2},${D2}])`); };
  inB(L.start[0], L.start[1], 2, 'start');

  const script = (sc, where, ctx) => {
    if (!Array.isArray(sc)) return err(where + ': script must be an array');
    let run = 0;
    sc.forEach((st, i) => {
      const w = `${where}[${i}]`;
      if (st.t != null) { len(st.t, 140, w); if (!st.s) err(w + ': line needs speaker s'); run++; if (run > 6) warn(w + ': more than 6 dialogue lines in a row'); return; }
      run = 0;
      if (st.choice) {
        ctx.choices++;
        len(st.choice.prompt, 140, w + '.choice.prompt');
        const o = st.choice.options;
        if (!Array.isArray(o) || o.length < 2 || o.length > 3) return err(w + ': choice needs 2-3 options');
        let moves = false;
        o.forEach((op, j) => {
          len(op.text, 70, `${w}.option[${j}].text`);
          if (op.harmony || op.vigilance) moves = true;
          ['harmony', 'vigilance', 'seeds'].forEach(k => { if (op[k] != null && (typeof op[k] !== 'number' || Math.abs(op[k]) > 2)) err(`${w}.option[${j}].${k} must be a number -2..2`); });
          if (op.reply) script(op.reply, `${w}.option[${j}].reply`, ctx);
          if (op.clue) ctx.clueRefs.push([op.clue, `${w}.option[${j}].clue`]);
        });
        if (moves) ctx.movingChoices++;
        return;
      }
      if (st.if != null) { if (st.then) script(st.then, w + '.then', ctx); if (st.else) script(st.else, w + '.else', ctx); if (!st.then && !st.else) err(w + ': if needs then/else'); return; }
      if (st.give) { ctx.clueRefs.push([st.give, w + '.give']); return; }
      if (st.solve) { ctx.solveRefs.push([st.solve, w + '.solve']); return; }
      err(w + ': unknown script step ' + JSON.stringify(st).slice(0, 80));
    });
  };

  const diagram = (d, where) => {
    if (!d) return;
    if (!DIAG.has(d.type)) return err(where + ': unknown diagram type ' + d.type);
    if (d.type === 'net') {
      const ids = new Set();
      (d.nodes || []).forEach(n => { if (ids.has(n.id)) err(where + ': dup node ' + n.id); ids.add(n.id); if (n.kind && !NODE_KINDS.has(n.kind)) err(where + ': unknown node kind ' + n.kind); if (!(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100)) err(where + ': node xy must be 0..100'); });
      (d.links || []).forEach(l => { if (!ids.has(l[0]) || !ids.has(l[1])) err(where + ': link to unknown node ' + l); });
      if (d.pulse) d.pulse.forEach(p => { if (!ids.has(p)) err(where + ': pulse unknown node ' + p); });
    }
    if (d.type === 'stack' && !(Array.isArray(d.layers) && d.layers.length)) err(where + ': stack needs layers');
    if (d.type === 'seq') { if (!d.actors || d.actors.length < 2) err(where + ': seq needs 2+ actors'); (d.msgs || []).forEach(m => { if (!d.actors[m[0]] || !d.actors[m[1]]) err(where + ': seq msg actor index'); }); }
    if (d.type === 'bits' && !/^[01]{1,16}$/.test(String(d.bits))) err(where + ': bits must be a 0/1 string');
    if (d.type === 'table' && (!Array.isArray(d.rows) || d.rows.length > 7)) err(where + ': table rows (max 7)');
    if (d.type === 'frame' && !Array.isArray(d.parts)) err(where + ': frame needs parts');
  };

  const challenge = (c, where) => {
    if (!c || !KINDS.has(c.kind)) return err(where + ': unknown challenge kind ' + (c && c.kind));
    len(c.q, 220, where + '.q');
    if (!c.why) warn(where + ': add a "why" line'); else len(c.why, 220, where + '.why');
    if (c.hint) len(c.hint, 200, where + '.hint');
    diagram(c.d, where + '.d');
    switch (c.kind) {
      case 'choice': if (!Array.isArray(c.options) || c.options.length < 2 || c.options.length > 4) err(where + ': 2-4 options'); else { if (!(c.answer >= 0 && c.answer < c.options.length)) err(where + ': answer index out of range'); c.options.forEach((o, i) => len(o, 90, where + '.options[' + i + ']')); if (new Set(c.options).size !== c.options.length) err(where + ': duplicate options'); } break;
      case 'order': if (!Array.isArray(c.items) || c.items.length < 3 || c.items.length > 7) err(where + ': 3-7 items'); else if (new Set(c.items).size !== c.items.length) err(where + ': duplicate items'); else c.items.forEach((o, i) => len(o, 60, where + '.items[' + i + ']')); break;
      case 'match': if (!Array.isArray(c.pairs) || c.pairs.length < 2 || c.pairs.length > 6) err(where + ': 2-6 pairs'); else { const l = c.pairs.map(p => p[0]), r = c.pairs.map(p => p[1]); if (new Set(l).size !== l.length || new Set(r).size !== r.length) err(where + ': left and right sides must be unique'); c.pairs.forEach((p, i) => { len(p[0], 50, where + '.pairs[' + i + '][0]'); len(p[1], 70, where + '.pairs[' + i + '][1]'); }); } break;
      case 'bits': { const w = c.width || 8; if (w < 4 || w > 8) err(where + ': width 4-8'); if (!(Number.isInteger(c.target) && c.target >= 0 && c.target < 2 ** w)) err(where + ': target out of range'); break; }
      case 'input': if (!Array.isArray(c.answers) || !c.answers.length) err(where + ': answers[] required'); break;
      case 'sort': if (!Array.isArray(c.buckets) || c.buckets.length < 2 || c.buckets.length > 4) err(where + ': 2-4 buckets'); if (!Array.isArray(c.items) || c.items.length < 3 || c.items.length > 8) err(where + ': 3-8 items'); else c.items.forEach((it, i) => { len(it[0], 60, where + '.items[' + i + ']'); if (!(it[1] >= 0 && it[1] < (c.buckets || []).length)) err(where + '.items[' + i + ']: bucket index'); }); break;
      case 'path': { const ids = new Set((c.nodes || []).map(n => n.id)); if (ids.size < 3) err(where + ': 3+ nodes'); (c.nodes || []).forEach(n => { if (!(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100)) err(where + ': node xy 0..100'); }); (c.edges || []).forEach(e => { if (!ids.has(e[0]) || !ids.has(e[1])) err(where + ': edge to unknown node ' + e); }); const r = CORE.dijkstra(c.nodes || [], c.edges || [], c.from, c.to); if (r.cost === Infinity) err(where + ': no path from ' + c.from + ' to ' + c.to); break; }
      case 'fields': if (!Array.isArray(c.fields) || c.fields.length < 2 || c.fields.length > 6) err(where + ': 2-6 fields'); else c.fields.forEach((f, i) => { len(f.label, 40, where + '.fields[' + i + '].label'); if (!Array.isArray(f.options) || f.options.length < 2) err(where + '.fields[' + i + ']: 2+ options'); else if (!(f.answer >= 0 && f.answer < f.options.length)) err(where + '.fields[' + i + ']: answer index'); }); break;
    }
    if (!CORE.check(c, CORE.solution(c))) err(where + ': canonical solution does not pass check (engine bug or bad data)');
  };

  const ctx = { choices: 0, movingChoices: 0, clueRefs: [], solveRefs: [] };
  if (!Array.isArray(L.intro) || L.intro.length < 1) err('intro needed'); else { if (L.intro.length > 6) warn('intro longer than 6 steps'); script(L.intro, 'intro', ctx); }
  if (!Array.isArray(L.outro) || L.outro.length < 1) err('outro needed'); else { if (L.outro.length > 5) warn('outro longer than 5 steps'); script(L.outro, 'outro', ctx); }

  const ids = new Map(), clues = new Set();
  let deco = 0, hazards = 0, npcs = 0;
  const typesUsed = new Set();
  L.entities.forEach((e, i) => {
    const w = `entities[${i}]${e.id ? '(' + e.id + ')' : ''}`;
    if (e.id) { if (ids.has(e.id)) err(w + ': duplicate id'); ids.set(e.id, e); }
    if (e.hidden && !['echo', 'sight'].includes(e.hidden)) err(w + ': hidden must be echo|sight');
    if (e.hidden && !hasAbility(e.hidden)) err(`${w}: hidden:'${e.hidden}' needs the ability, unlocked at level ${UNLOCK_AT[e.hidden]}`);
    if (e.model && !MODELS.has(e.model)) err(w + ': unknown model ' + e.model);
    if (e.label) len(e.label, 32, w + '.label');
    if (e.objective) len(e.objective, 48, w + '.objective');
    if (e.learn) { len(e.learn.title, 40, w + '.learn.title'); len(e.learn.text, 260, w + '.learn.text'); }
    const needXZ = () => inB(e.x, e.z, 1.5, w);
    switch (e.type) {
      case 'npc': npcs++; needXZ(); if (!e.id) err(w + ': npc needs id'); if (!NPC_MODELS.has(e.model)) err(w + ': npc model must be one of ' + [...NPC_MODELS]); if (!e.talk) err(w + ': npc needs talk'); else script(e.talk, w + '.talk', ctx); if (e.again) script(e.again, w + '.again', ctx); typesUsed.add('npc'); break;
      case 'station': needXZ(); if (!e.id) err(w + ': station needs id'); if (!e.objective) err(w + ': station needs objective'); if (!e.learn) err(w + ': station needs learn'); if (!Array.isArray(e.teach) || e.teach.length < 1 || e.teach.length > 3) err(w + ': 1-3 teach slides'); else e.teach.forEach((s, j) => { len(s.t, 160, `${w}.teach[${j}]`); diagram(s.d, `${w}.teach[${j}].d`); }); challenge(e.challenge, w + '.challenge'); if (e.give) ctx.clueRefs.push([e.give, w + '.give']); typesUsed.add('station'); break;
      case 'clue': if (!e.virtual) needXZ(); if (!e.id) err(w + ': clue needs id'); clues.add(e.id); len(e.title, 40, w + '.title'); len(e.text, 200, w + '.text'); typesUsed.add(e.virtual ? 'vclue' : 'clue'); break;
      case 'courier': needXZ(); if (!e.id || !e.to || !e.item || !e.objective) err(w + ': courier needs id,to,item,objective'); typesUsed.add('courier'); break;
      case 'pads': { if (!e.id || !e.objective || !e.prompt) err(w + ': pads needs id, objective, prompt'); const n = (e.values || []).length; if (n < 2 || n > 8) err(w + ': 2-8 values'); const span = (n - 1) * 2.4 / 2; inB(e.x - span, e.z, 1.5, w + ' (left end)'); inB(e.x + span, e.z, 1.5, w + ' (right end)'); let ok = false; for (let m = 0; m < 1 << n; m++) { let s = 0; for (let b = 0; b < n; b++) if (m & (1 << b)) s += e.values[b]; if (s === e.target) ok = true; } if (!ok) err(w + ': target cannot be made from values'); if (e.target === 0) err(w + ': target 0 would be solved at start'); len(e.prompt, 160, w + '.prompt'); if (!e.learn) warn(w + ': add learn'); typesUsed.add('pads'); break; }
      case 'beacons': if (!e.id || !e.objective) err(w + ': beacons need id, objective'); if (!Array.isArray(e.points) || e.points.length < 2 || e.points.length > 8) err(w + ': 2-8 points'); else e.points.forEach((p, j) => inB(p[0], p[1], 1.5, w + '.points[' + j + ']')); if (e.shape && !['chain', 'ring', 'star', 'mesh'].includes(e.shape)) err(w + ': bad shape'); if (e.shape === 'star' && !e.hub) err(w + ': star needs hub'); if (e.prompt) len(e.prompt, 160, w + '.prompt'); typesUsed.add('beacons'); break;
      case 'hazard': hazards++; if (!Array.isArray(e.path) || e.path.length < 1) err(w + ': hazard needs path'); else e.path.forEach((p, j) => inB(p[0], p[1], 1, w + '.path[' + j + ']')); if (!['noise', 'worm', 'spoof', 'flood', 'serpent'].includes(e.kind)) err(w + ': bad hazard kind'); if (e.speed != null && (e.speed < 0 || e.speed > 8)) err(w + ': speed 0..8'); typesUsed.add('hazard'); break;
      case 'wall': if (!e.from || !e.to) err(w + ': wall needs from,to'); else { inB(e.from[0], e.from[1], 0, w + '.from'); inB(e.to[0], e.to[1], 0, w + '.to'); } break;
      case 'deco': deco++; needXZ(); if (!e.model) err(w + ': deco needs model'); break;
      case 'sign': needXZ(); if (!e.id || !e.text) err(w + ': sign needs id, text'); else len(e.text, 220, w + '.text'); typesUsed.add('sign'); break;
      default: err(w + ': unknown entity type ' + e.type);
    }
  });
  // references
  L.entities.filter(e => e.type === 'courier').forEach(e => { if (!ids.has(e.to)) err(`courier ${e.id}: target "${e.to}" does not exist`); else if (ids.get(e.to).hidden) warn(`courier ${e.id}: target is hidden`); });
  ctx.clueRefs.forEach(([c, w]) => { if (!clues.has(c)) err(w + ': clue "' + c + '" is not defined (add a clue entity, virtual:true if granted only)'); });
  ctx.solveRefs.forEach(([c, w]) => { if (!ids.has(c)) err(w + ': solve target "' + c + '" not found'); });

  // vault
  const V = L.vault;
  inB(V.x, V.z, 2, 'vault');
  len(V.title, 48, 'vault.title');
  if (V.intro) script(V.intro, 'vault.intro', ctx);
  if (!Array.isArray(V.locks) || V.locks.length < 3 || V.locks.length > 5) err('vault needs 3-5 locks');
  else {
    const kinds = new Set();
    let clueLocks = 0;
    V.locks.forEach((lk, i) => {
      len(lk.name, 40, `vault.locks[${i}].name`);
      (lk.clues || []).forEach(c => { if (!clues.has(c)) err(`vault.locks[${i}]: clue "${c}" not defined`); });
      if ((lk.clues || []).length) clueLocks++;
      challenge(lk.challenge, `vault.locks[${i}].challenge`);
      kinds.add(lk.challenge && lk.challenge.kind);
    });
    if (kinds.size < 2) warn('vault locks: use at least 2 different challenge kinds');
    if (clueLocks < 1) err('vault: at least one lock must use a clue (lock.clues)');
  }
  if (L.id === 30) {
    const EK = ['lights', 'iron', 'open', 'lone', 'chhaya_redeemed', 'chhaya_lost'];
    if (!L.endings) err('level 30 needs endings:{' + EK.join(',') + '}');
    else EK.forEach(k => { if (!Array.isArray(L.endings[k]) || L.endings[k].length < 2) err('endings.' + k + ': 2-6 script lines'); else script(L.endings[k], 'endings.' + k, ctx); });
  }
  // design heuristics
  const reqObj = CORE.requiredOf(L);
  if (reqObj.length < 3) warn('fewer than 3 required objectives');
  if (ctx.movingChoices < 1) err('no choice that moves harmony/vigilance');
  if (npcs < 2) warn('fewer than 2 NPCs');
  if (deco < 15) warn('only ' + deco + ' deco pieces (aim 20-40)');
  if (typesUsed.size < 4) warn('few entity types used: ' + [...typesUsed]);
  const placedClues = L.entities.filter(e => e.type === 'clue' && !e.virtual).length;
  if (placedClues < 2) warn('fewer than 2 clues placed in the world');
  if (L.id >= 3 && !L.entities.some(e => e.hidden)) warn('no hidden clue (echo/sight) — exploration is part of the escape room');

  // spacing
  const pts = L.entities.filter(e => e.x != null && e.type !== 'hazard' && !e.virtual && e.type !== 'wall' && e.type !== 'beacons' && e.type !== 'pads').map(e => [e, e.x, e.z]);
  L.entities.filter(e => e.type === 'beacons').forEach(e => (e.points || []).forEach(p => pts.push([e, p[0], p[1]])));
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
    const [ea, xa, za] = pts[a], [eb, xb, zb] = pts[b];
    if (ea === eb) continue;
    const min = (ea.type === 'deco' || eb.type === 'deco') ? 1.2 : 2.5;
    const r = CORE.radiusOf(ea) + CORE.radiusOf(eb);
    if (Math.hypot(xa - xb, za - zb) < Math.max(min, r * 0.9)) warn(`${ea.id || ea.model} and ${eb.id || eb.model} overlap (${xa},${za}) vs (${xb},${zb})`);
  }
  if (Math.hypot(L.start[0] - V.x, L.start[1] - V.z) < 8) warn('vault very close to start');

  // reachability from start (walls + solid models)
  const nav = CORE.navGrid(L, 0.45);
  const prev = nav.bfs(L.start[0], L.start[1]);
  const reach = (x, z, within) => nav.nearestReached(prev, x, z, within) >= 0;
  L.entities.forEach(e => {
    const interact = { npc: 2.4, station: 2.4, clue: 2.0, courier: 2.4, sign: 2.4 }[e.type];
    if (interact && !e.virtual && !reach(e.x, e.z, CORE.radiusOf(e) + interact)) err(`${e.id || e.type}: not reachable from start (blocked by walls/objects)`);
    if (e.type === 'pads') { const n = e.values.length; for (let k = 0; k < n; k++) { const px = e.x + (k - (n - 1) / 2) * 2.4; if (!reach(px, e.z, 0.9)) err(`${e.id}: plate ${k} not reachable`); } }
    if (e.type === 'beacons') e.points.forEach((p, k) => { if (!reach(p[0], p[1], 1.6)) err(`${e.id}: beacon ${k} not reachable`); });
  });
  if (!reach(V.x, V.z + 1.5, 2.2)) err('vault gate not reachable from start');
  return { E, W, stats: { objectives: reqObj.length, npcs, deco, hazards, choices: ctx.choices, clues: clues.size, types: [...typesUsed].join(',') } };
}

if (require.main === module) {
  let files = process.argv.slice(2);
  if (!files.length) files = fs.readdirSync(path.join(ROOT, 'levels')).filter(f => /^L\d\d\.js$/.test(f)).sort().map(f => path.join(ROOT, 'levels', f));
  let bad = 0;
  const all = loadLevels(files);
  if (process.argv.length <= 2) { // whole set: ids must run 1..N with no gaps, and only level 30 ends the story
    const ids = all.filter(r => r.level).map(r => r.level.id).sort((x, y) => x - y);
    ids.forEach((id, i) => { if (id !== i + 1) { console.log('✗ level ids must run 1..' + ids.length + ' with no gaps; found ' + id + ' at place ' + (i + 1)); bad++; } });
    all.filter(r => r.level && r.level.endings && r.level.id !== 30).forEach(r => { console.log('✗ ' + path.basename(r.file) + ': only level 30 may hold endings'); bad++; });
  }
  for (const r of all) {
    if (r.error) { console.log('✗ ' + r.file + '\n   ' + r.error); bad++; continue; }
    const { E, W, stats } = validateLevel(r.level, r.file);
    console.log((E.length ? '✗ ' : '✓ ') + path.basename(r.file) + ' — ' + r.level.title + '  ' + JSON.stringify(stats));
    E.forEach(m => console.log('   ERROR ' + m));
    W.forEach(m => console.log('   warn  ' + m));
    if (E.length) bad++;
  }
  process.exit(bad ? 1 : 0);
}
module.exports = { loadLevels, validateLevel };
