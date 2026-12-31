// Headless playthrough of the built game: every level, start to ending, with several choice policies.
// node test/smoke.js [policy...]   policies: first, last, alt, random
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.DIST ? path.resolve(process.env.DIST) : path.join(root, 'dist/index.html'), 'utf8');
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const threeSrc = fs.readFileSync(require.resolve('three/build/three.min.js'), 'utf8');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('  FAIL', m); } };

const best = (opts, f) => opts.reduce((b, o, i) => f(o) > f(opts[b]) ? i : b, 0);
function makeGame(policy) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://example.test/', pretendToBeVisual: true });
  const w = dom.window;
  w.__HEADLESS = true; w.__AUTO = true;
  let n = 0;
  w.__CHOICE = (p, opts, S) => policy === 'care' ? best(opts, o => (o.harmony || 0)) : policy === 'caution' ? best(opts, o => (o.vigilance || 0) - (o.harmony || 0) * 0.1) : policy === 'both' ? best(opts, o => (S.harmony <= S.vigilance ? (o.harmony || 0) * 1.1 + (o.vigilance || 0) : (o.vigilance || 0) * 1.1 + (o.harmony || 0))) : policy === 'first' ? 0 : policy === 'last' ? opts.length - 1 : policy === 'alt' ? (n++ % opts.length) : Math.floor(Math.random() * opts.length);
  w.console = console;
  w.eval(threeSrc);
  inline.forEach(s => w.eval(s));
  return w;
}
const nearTo = (D, x, z) => D.go(x, z);
async function playLevel(w, id, log) {
  const D = w.GAME.debug, CORE = D.CORE;
  await D.start(id);
  const L = D.W.L, S = D.S();
  ok(L.id === id, `level ${id} built`);
  // reveal hidden things the honest way: walk near and use the ability
  for (const e of L.entities.filter(e => e.hidden)) {
    const p = e.points ? { x: e.points[0][0], z: e.points[0][1] } : { x: e.x, z: e.z };
    if (e.hidden === 'echo') { D.W.cd.echo = 0; await D.go(p.x, p.z + 1.2); D.ability('echo'); }
    if (e.hidden === 'sight') { if (!D.W.sight) D.ability('sight'); }
    ok(D.rec(e.id).hiddenOK, `L${id} ${e.id} revealed by ${e.hidden}`);
  }
  // trace must find a route to the next objective from the start
  D.W.cd.trace = 0; D.respawnStart && D.respawnStart();
  // objectives
  for (const e of CORE.objectivesOf(L)) {
    if (S.lvl.solved[e.id]) continue;
    if (e.type === 'station') { await D.use(e.id); ok(D.solveStation(e), `L${id} station ${e.id} solution checks`); }
    else if (e.type === 'courier') {
      await D.use(e.id); ok(D.carrying() && D.carrying().id === e.id, `L${id} picked up ${e.id}`);
      await D.use(e.to); ok(S.lvl.solved[e.id], `L${id} delivered ${e.id}`);
    } else if (e.type === 'pads') {
      const r = D.rec(e.id), vals = e.values, n = vals.length; let mask = -1;
      for (let m = 0; m < (1 << n); m++) { let s = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) s += vals[i]; if (s === e.target) { mask = m; break; } }
      ok(mask >= 0, `L${id} pads ${e.id} solvable`);
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { await D.go(r.plates[i].x, r.plates[i].z); await D.go(r.plates[i].x, r.plates[i].z + 3.5); }
      ok(S.lvl.solved[e.id], `L${id} pads ${e.id} solved by walking`);
    } else if (e.type === 'beacons') {
      const r = D.rec(e.id);
      for (const p of r.points) await D.go(p.x, p.z);
      ok(S.lvl.solved[e.id], `L${id} beacons ${e.id} lit by walking`);
    } else if (e.type === 'npc') { await D.use(e.id); ok(S.lvl.solved[e.id], `L${id} npc objective ${e.id}`); }
  }
  // talk to every NPC (choices)
  for (const e of L.entities.filter(e => e.type === 'npc')) await D.use(e.id);
  // pick up visible clues
  for (const e of L.entities.filter(e => e.type === 'clue' && !e.virtual)) { if (e.hidden === 'sight' && !D.W.sight) D.ability('sight'); await D.use(e.id); }
  ok(D.allRequiredDone(), `L${id} all required objectives done`);
  const needClues = new Set(L.vault.locks.flatMap(l => l.clues || []));
  needClues.forEach(c => ok(S.lvl.clues.includes(c), `L${id} vault clue ${c} obtainable`));
  await D.use('__vault');
  L.vault.locks.forEach((l, i) => ok(D.openLock(i), `L${id} lock ${i} "${l.name}" solution checks`));
  await D.finishLevel();
  ok(S.stars[id] >= 1, `L${id} stars recorded`);
  log.push(`L${id} ✓ light ${S.light}`);
}
(async () => {
  const pols = process.argv.slice(2).length ? process.argv.slice(2) : ['first', 'last', 'alt', 'random'];
  const endings = {};
  for (const pol of pols) {
    const w = makeGame(pol); const D = w.GAME.debug;
    D.boot({}); const log = [];
    ok(D.LEVELS.length >= 30, D.LEVELS.length + ' levels registered (30 tell the story)');
    for (let id = 1; id <= 30; id++) {
      try { await playLevel(w, id, log); } catch (e) { fails++; console.log(`  ERROR in L${id} (${pol}):`, e.stack.split('\n').slice(0, 4).join(' | ')); break; }
    }
    const S = D.S();
    endings[pol] = `${S.ending} (harmony ${S.harmony}, vigilance ${S.vigilance}, redeemed ${!!S.flags.chhaya_redeemed}, codex ${S.codex.length}, light ${S.light})`;
    console.log(`policy ${pol}: ${log.length}/30 levels; ending ${endings[pol]}`);
  }
  console.log(`${checks} checks, ${fails} failures`);
  process.exit(fails ? 1 : 0);
})();
