/* INDRAJALA core: pure game logic shared by the browser engine and the Node validator/tests. */
(function (root) {
  'use strict';

  // ---------- text ----------
  function fmt(t, S) {
    return String(t == null ? '' : t).replace(/\{name\}/g, (S && S.name) || 'Dūta');
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '').replace(/[“”"']/g, '');
  }

  // ---------- graph ----------
  function dijkstra(nodes, edges, from, to) {
    const adj = {};
    nodes.forEach(n => (adj[n.id] = []));
    edges.forEach(e => {
      const c = e[2] == null ? 1 : e[2];
      if (adj[e[0]] && adj[e[1]]) { adj[e[0]].push([e[1], c]); adj[e[1]].push([e[0], c]); }
    });
    const dist = {}, prev = {}, done = {};
    nodes.forEach(n => (dist[n.id] = Infinity));
    if (!(from in dist) || !(to in dist)) return { cost: Infinity, path: [] };
    dist[from] = 0;
    for (;;) {
      let u = null;
      for (const k in dist) if (!done[k] && dist[k] < Infinity && (u === null || dist[k] < dist[u])) u = k;
      if (u === null) break;
      done[u] = true;
      if (u === to) break;
      adj[u].forEach(([v, c]) => { if (dist[u] + c < dist[v]) { dist[v] = dist[u] + c; prev[v] = u; } });
    }
    const path = [];
    if (dist[to] < Infinity) { let c = to; while (c != null) { path.unshift(c); c = prev[c]; } }
    return { cost: dist[to], path };
  }
  function pathCost(edges, path) {
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const e = edges.find(e => (e[0] === path[i] && e[1] === path[i + 1]) || (e[1] === path[i] && e[0] === path[i + 1]));
      if (!e) return Infinity;
      total += e[2] == null ? 1 : e[2];
    }
    return total;
  }

  // ---------- answer checking ----------
  // Returns true/false. `ans` shape depends on kind.
  function check(ch, ans) {
    switch (ch.kind) {
      case 'choice': return ans === ch.answer;
      case 'order': return Array.isArray(ans) && ans.length === ch.items.length && ans.every((v, i) => v === ch.items[i]);
      case 'match': // ans: {left: right}
        return ch.pairs.every(p => ans && ans[p[0]] === p[1]);
      case 'bits': { // ans: array of 0/1, MSB first
        let v = 0; (ans || []).forEach(b => (v = v * 2 + (b ? 1 : 0)));
        return v === ch.target;
      }
      case 'input': return (ch.answers || []).some(a => norm(a) === norm(ans));
      case 'sort': // ans: array of bucket idx per item
        return Array.isArray(ans) && ch.items.every((it, i) => ans[i] === it[1]);
      case 'path': {
        if (!Array.isArray(ans) || ans[0] !== ch.from || ans[ans.length - 1] !== ch.to) return false;
        const best = dijkstra(ch.nodes, ch.edges, ch.from, ch.to).cost;
        return pathCost(ch.edges, ans) === best;
      }
      case 'fields': return Array.isArray(ans) && ch.fields.every((f, i) => ans[i] === f.answer);
    }
    return false;
  }
  // A canonical correct answer (used by tests & debug autosolve)
  function solution(ch) {
    switch (ch.kind) {
      case 'choice': return ch.answer;
      case 'order': return ch.items.slice();
      case 'match': { const o = {}; ch.pairs.forEach(p => (o[p[0]] = p[1])); return o; }
      case 'bits': { const w = ch.width || 8, a = []; for (let i = w - 1; i >= 0; i--) a.push((ch.target >> i) & 1); return a; }
      case 'input': return ch.answers[0];
      case 'sort': return ch.items.map(it => it[1]);
      case 'path': return dijkstra(ch.nodes, ch.edges, ch.from, ch.to).path;
      case 'fields': return ch.fields.map(f => f.answer);
    }
  }

  // ---------- collision / navigation grid ----------
  const MODEL_RADIUS = {
    jewel: 0.8, crystal: 0.8, pillar: 0.7, tree: 0.9, palm: 0.6, rock: 1.1, ruin: 1.6, tower: 2.2, loom: 1.3,
    altar: 1.1, terminal: 0.8, gate: 1.6, lamp: 0.4, statue: 0.9, banner: 0.4, scroll: 0.5, well: 1.3, boat: 1.6,
    bridge: 0, hut: 2.2, temple: 3.2, stupa: 2.6, cart: 1.2, drum: 0.7, bell: 0.9, shelf: 1.1, bookstack: 0.6,
    chest: 0.7, mirror: 0.7, wheel: 0.9, pot: 0.5, fence: 0.3, flag: 0.3, arch: 0.4, server: 0.9, router: 0.9,
    switch: 0.9, antenna: 0.5, cable: 0, sage: 0.5, guard: 0.5, merchant: 0.5, child: 0.4, monk: 0.5, scribe: 0.5,
    spirit: 0.5, masked: 0.5, fisher: 0.5, elder: 0.5, serpent: 2.2
  };
  function radiusOf(e) {
    if (e.type === 'clue' || e.type === 'pads' || e.type === 'beacons' || e.type === 'hazard') return 0;
    const r = MODEL_RADIUS[e.model] != null ? MODEL_RADIUS[e.model] : 0.7;
    return r * (e.scale || 1);
  }
  // obstacles: [{x,z,r}] circles, segs: [{ax,az,bx,bz,r}]
  function obstaclesOf(L) {
    const circles = [], segs = [];
    (L.entities || []).forEach(e => {
      if (e.type === 'wall') segs.push({ ax: e.from[0], az: e.from[1], bx: e.to[0], bz: e.to[1], r: 0.35 });
      else if (e.type !== 'hazard' && !e.virtual) {
        const r = radiusOf(e);
        if (r > 0 && e.x != null) circles.push({ x: e.x, z: e.z, r, id: e.id });
      }
    });
    if (L.vault) circles.push({ x: L.vault.x, z: L.vault.z - 0.6, r: 0.0, id: '__vault' });
    return { circles, segs };
  }
  function segDist(px, pz, s) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1e-9;
    let t = ((px - s.ax) * dx + (pz - s.az) * dz) / l2; t = Math.max(0, Math.min(1, t));
    const cx = s.ax + t * dx, cz = s.az + t * dz;
    return { d: Math.hypot(px - cx, pz - cz), cx, cz };
  }
  function blocked(L, ob, x, z, pr) {
    const W = L.size[0] / 2 - 0.6, D = L.size[1] / 2 - 0.6;
    if (x < -W || x > W || z < -D || z > D) return true;
    for (const c of ob.circles) if (Math.hypot(x - c.x, z - c.z) < c.r + pr) return true;
    for (const s of ob.segs) if (segDist(x, z, s).d < s.r + pr) return true;
    return false;
  }
  // BFS on a 0.5 grid. returns function reachable(x,z, within) and path finder
  function navGrid(L, pr) {
    pr = pr == null ? 0.45 : pr;
    const ob = obstaclesOf(L), step = 0.5;
    const W = L.size[0], D = L.size[1];
    const nx = Math.ceil(W / step) + 1, nz = Math.ceil(D / step) + 1;
    const free = new Uint8Array(nx * nz);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = -W / 2 + i * step, z = -D / 2 + j * step;
      free[i * nz + j] = blocked(L, ob, x, z, pr) ? 0 : 1;
    }
    const toI = x => Math.round((x + W / 2) / step), toJ = z => Math.round((z + D / 2) / step);
    function bfs(sx, sz) {
      const prev = new Int32Array(nx * nz).fill(-2);
      let si = toI(sx), sj = toJ(sz);
      // snap to nearest free cell
      let best = -1, bd = 1e9;
      for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) {
        const i = si + di, j = sj + dj;
        if (i >= 0 && j >= 0 && i < nx && j < nz && free[i * nz + j]) { const d = di * di + dj * dj; if (d < bd) { bd = d; best = i * nz + j; } }
      }
      if (best < 0) return prev;
      const q = [best]; prev[best] = -1;
      while (q.length) {
        const c = q.shift(), i = (c / nz) | 0, j = c % nz;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const a = i + di, b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
          const k = a * nz + b;
          if (!free[k] || prev[k] !== -2) continue;
          if (di && dj && (!free[a * nz + j] || !free[i * nz + b])) continue;
          prev[k] = c; q.push(k);
        }
      }
      return prev;
    }
    function nearestReached(prev, x, z, within) {
      const ci = toI(x), cj = toJ(z), r = Math.ceil(within / step);
      let best = -1, bd = 1e9;
      for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
        const k = i * nz + j; if (prev[k] === -2) continue;
        const d = Math.hypot(di * step, dj * step); if (d <= within && d < bd) { bd = d; best = k; }
      }
      return best;
    }
    function route(prev, k) {
      const pts = [];
      while (k >= 0) { const i = (k / nz) | 0, j = k % nz; pts.unshift([-W / 2 + i * step, -D / 2 + j * step]); k = prev[k]; }
      return pts;
    }
    return { bfs, nearestReached, route, free, nx, nz, step };
  }

  // ---------- objectives ----------
  const OBJ_TYPES = { station: 1, courier: 1, pads: 1, beacons: 1 };
  function objectivesOf(L) {
    return (L.entities || []).filter(e => OBJ_TYPES[e.type] || (e.type === 'npc' && e.objective));
  }
  function requiredOf(L) { return objectivesOf(L).filter(e => e.required !== false); }

  // ---------- endings ----------
  const ENDINGS = {
    lights: { title: 'The Net of Many Lights', tone: 'You chose people and care together, and the Net chose you back.' },
    iron: { title: 'The Iron Net', tone: 'Safe. Locked. Quiet in a different way.' },
    open: { title: 'The Open Net', tone: 'Warm, wide and trusting, with a shadow still in it.' },
    lone: { title: 'The Lone Weaver', tone: 'You did it alone, and the Net remembers that.' }
  };
  function endingOf(S, maxChoices) {
    const n = Math.max(1, maxChoices || 15);
    const th = Math.max(3, Math.round(n * 0.35));
    const h = S.harmony >= th, v = S.vigilance >= th;
    return h && v ? 'lights' : v ? 'iron' : h ? 'open' : 'lone';
  }

  // apply a choice option to state (pure-ish: mutates S)
  function applyOption(S, opt, key) {
    const first = !S.choicesMade[key];
    if (first) {
      S.choicesMade[key] = opt.text;
      S.harmony += opt.harmony || 0;
      S.vigilance += opt.vigilance || 0;
      S.seeds = Math.max(0, S.seeds + (opt.seeds || 0));
    }
    if (opt.set) Object.keys(opt.set).forEach(k => (S.flags[k] = opt.set[k]));
    if (opt.add && first) Object.keys(opt.add).forEach(k => (S.flags[k] = (Number(S.flags[k]) || 0) + opt.add[k]));
    return first;
  }
  function flagTrue(S, f) {
    if (!f) return true;
    if (f[0] === '!') return !S.flags[f.slice(1)];
    const m = f.match(/^(\w+)\s*(>=|<=|>|<|==)\s*(-?\d+)$/);
    if (m) {
      const v = Number(S.flags[m[1]]) || 0, n = Number(m[3]);
      return m[2] === '>=' ? v >= n : m[2] === '<=' ? v <= n : m[2] === '>' ? v > n : m[2] === '<' ? v < n : v === n;
    }
    if (f === 'harmony_high') return S.harmony >= 4;
    if (f === 'vigilance_high') return S.vigilance >= 4;
    return !!S.flags[f];
  }

  const CORE = { fmt, norm, dijkstra, pathCost, check, solution, radiusOf, obstaclesOf, segDist, blocked, navGrid,
    objectivesOf, requiredOf, ENDINGS, endingOf, applyOption, flagTrue, MODEL_RADIUS };
  root.CORE = CORE;
  if (typeof module !== 'undefined' && module.exports) module.exports = CORE;
})(typeof window !== 'undefined' ? window : globalThis);
