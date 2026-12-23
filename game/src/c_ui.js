// ===== C. Challenge widgets and diagrams (UI) =====
// Defines only: UI_CSS, svgDiagram(d), mountChallenge(el, ch, opts) and ui* helpers. Nothing runs on load.

const UI_CSS = `
.ui-ch{display:flex;flex-direction:column;gap:14px;width:100%;max-width:100%;min-width:0;color:var(--ink);
  font-family:var(--font-body);font-size:16px;line-height:1.45}
.ui-ch *,.ui-ch *::before,.ui-ch *::after{box-sizing:border-box}
.ui-q{margin:0;font-family:var(--font-display);font-size:1.15rem;line-height:1.35;overflow-wrap:anywhere}
.ui-diag-wrap{border:1px solid var(--line);border-radius:12px;padding:8px;background:var(--paper);max-width:100%;overflow:hidden}
.ui-diag{display:block;width:100%;height:auto;max-height:320px;color:var(--ink);overflow:visible}
.ui-diag text{font-family:var(--font-body)}
.ui-diag .ui-mono{font-family:var(--font-mono)}
.ui-diag .ui-pf{fill:var(--paper)}
.ui-diag .ui-ff{fill:var(--fill)}
.ui-diag .ui-ts{fill:var(--soft)}
.ui-diag .ui-tp{fill:var(--paper)}
.ui-diag .ui-halo{stroke:var(--paper)}
.ui-diag .ui-ln{stroke:var(--line)}
.ui-diag .ui-pulse-dot{stroke:var(--paper)}
.ui-diag .ui-pulse-still{display:none}
.ui-widget{min-width:0;max-width:100%}
.ui-btn,.ui-chip,.ui-opt,.ui-bit,.ui-bucket-h{font:inherit;color:var(--ink);background:var(--paper);
  border:1.5px solid var(--ink);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;
  transition:background-color .15s,color .15s,transform .1s,opacity .15s}
.ui-btn{min-height:44px;padding:10px 18px;border-radius:999px;font-weight:600;letter-spacing:.01em}
.ui-btn:hover:not(:disabled),.ui-chip:hover:not(:disabled),.ui-opt:hover:not(:disabled),
.ui-bit:hover:not(:disabled),.ui-bucket-h:hover:not(:disabled){background:var(--fill)}
.ui-btn:active:not(:disabled),.ui-chip:active:not(:disabled),.ui-opt:active:not(:disabled),.ui-bit:active:not(:disabled){transform:scale(.97)}
.ui-btn:disabled{opacity:.38;cursor:not-allowed}
.ui-primary,.ui-primary:hover:not(:disabled){background:var(--accent);color:var(--paper);border-color:var(--accent)}
.ui-primary:hover:not(:disabled){opacity:.86}
.ui-ghost{border-style:dashed}
.ui-ch :focus{outline:none}
.ui-ch :focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.ui-ch .ui-node:focus-visible{outline:none}
.ui-actions,.ui-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ui-tools{margin-top:10px}
.ui-fb{min-height:1.5em;font-weight:600;overflow-wrap:anywhere}
.ui-fb.ui-bad{font-style:italic}
.ui-ok{border:2px solid var(--ink);border-radius:12px;padding:12px 14px;background:var(--paper);font-weight:400;
  animation:ui-pop .35s ease-out}
.ui-ok strong{display:flex;align-items:center;gap:8px;font-family:var(--font-display);font-size:1.1rem}
.ui-ok strong::before{content:"\\2713";display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;
  border-radius:50%;background:var(--accent);color:var(--paper);font-size:15px}
.ui-ok p{margin:6px 0 0;overflow-wrap:anywhere}
.ui-hint{border-left:4px solid var(--ink);background:var(--fill);padding:10px 14px;border-radius:0 12px 12px 0;overflow-wrap:anywhere;
  animation:ui-pop .3s ease-out}
.ui-hint b{font-family:var(--font-display);margin-right:6px}
.ui-hint[hidden]{display:none}
.ui-help{margin:0 0 8px;color:var(--soft);font-size:.9rem}
.ui-sel,.ui-ch [aria-pressed="true"]{background:var(--accent)!important;color:var(--paper)!important;border-color:var(--accent)!important}
/* choice */
.ui-opts{display:flex;flex-direction:column;gap:10px}
.ui-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:10px 14px;border-radius:12px;text-align:left}
.ui-opt-t{flex:1;min-width:0;overflow-wrap:anywhere}
.ui-num{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;
  border:1.5px solid currentColor;font-family:var(--font-mono);font-size:14px;font-weight:700}
.ui-wrong{opacity:.5;border-style:dashed}
.ui-wrong .ui-opt-t{text-decoration:line-through}
.ui-solved .ui-opt:disabled,.ui-solved .ui-chip:disabled,.ui-solved .ui-bit:disabled,.ui-solved .ui-input:disabled,
.ui-solved .ui-select:disabled{opacity:1;cursor:default}
.ui-solved .ui-opt:not(.ui-sel){opacity:.4}
/* chips (order, match, sort) */
.ui-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;max-width:100%;padding:8px 14px;border-radius:10px;
  text-align:left;overflow-wrap:anywhere}
.ui-chip>span{min-width:0}
.ui-chip:disabled{cursor:default}
.ui-pool,.ui-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:62px;padding:8px;border-radius:12px}
.ui-pool{border:1px solid var(--line)}
.ui-row{border:2px dashed var(--ink);margin-top:10px}
.ui-pool:empty::before,.ui-row:empty::before{content:attr(data-empty);color:var(--soft);font-size:.9rem;padding:0 6px}
.ui-lbl{display:block;margin:12px 0 4px;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft)}
.ui-lbl:first-child{margin-top:0}
.ui-pos,.ui-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;
  border-radius:11px;font-family:var(--font-mono);font-size:12px;font-weight:700;background:var(--accent);color:var(--paper)}
.ui-row .ui-chip{background:var(--fill)}
/* match */
.ui-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 12px;align-items:start}
.ui-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.ui-col .ui-chip{width:100%;justify-content:space-between}
.ui-paired{background:var(--fill);border-style:solid}
.ui-badge:empty{display:none}
/* bits */
.ui-bits{display:grid;grid-template-columns:repeat(var(--ui-w,8),minmax(0,1fr));gap:6px}
.ui-bitcell{display:flex;flex-direction:column;align-items:stretch;gap:4px;min-width:0}
.ui-bit{min-height:56px;width:100%;padding:0;border-radius:8px;font-family:var(--font-mono);font-size:22px;font-weight:700}
.ui-bit.ui-on{background:var(--accent);color:var(--paper);border-color:var(--accent)}
.ui-pv{text-align:center;font-family:var(--font-mono);font-size:12px;color:var(--soft);overflow:hidden;text-overflow:clip}
.ui-sum{margin-top:10px;font-family:var(--font-mono);font-size:1.2rem;font-weight:700}
/* input */
.ui-input,.ui-select{width:100%;max-width:100%;min-height:48px;padding:10px 14px;font-size:16px;color:var(--ink);background:var(--paper);
  border:1.5px solid var(--ink);border-radius:10px}
.ui-input{font-family:var(--font-mono)}
.ui-input::placeholder{color:var(--soft);opacity:1}
/* sort */
.ui-buckets{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-top:10px}
.ui-bucket{display:flex;flex-direction:column;gap:6px;min-width:0;min-height:120px;padding:8px;border:1.5px dashed var(--ink);
  border-radius:12px;cursor:pointer;transition:background-color .15s}
.ui-bucket.ui-armed{border-style:solid;background:var(--fill)}
.ui-bucket-h{min-height:44px;width:100%;padding:8px 10px;border-radius:8px;font-weight:700;font-family:var(--font-display);overflow-wrap:anywhere}
.ui-bucket .ui-chip{width:100%}
/* path */
.ui-graph{display:block;width:100%;height:auto;max-height:360px;color:var(--ink);border:1px solid var(--line);border-radius:12px;background:var(--paper)}
.ui-graph text{font-family:var(--font-body)}
.ui-graph .ui-edge{stroke:var(--line);stroke-width:3;stroke-linecap:round;transition:stroke-width .15s}
.ui-graph .ui-edge.ui-on{stroke:var(--ink);stroke-width:6}
.ui-graph .ui-halo{stroke:var(--paper)}
.ui-graph .ui-pf{fill:var(--paper)}
.ui-graph .ui-tp{fill:var(--paper)}
.ui-graph .ui-ts{fill:var(--soft)}
.ui-node{cursor:pointer}
.ui-node .ui-dot{fill:var(--paper);stroke:var(--ink);stroke-width:2.5;transition:fill .15s}
.ui-node:hover .ui-dot{fill:var(--fill)}
.ui-node.ui-on .ui-dot{fill:var(--ink)}
.ui-node .ui-step{fill:var(--paper);font-family:var(--font-mono);font-weight:700}
.ui-node .ui-cur{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3;opacity:0}
.ui-node.ui-last .ui-cur{opacity:1}
.ui-node:focus-visible .ui-dot{stroke-width:5}
.ui-node:focus-visible .ui-cur{opacity:1;stroke-dasharray:none}
.ui-solved .ui-node{cursor:default}
.ui-route{margin-top:8px;font-family:var(--font-mono);font-size:.95rem;overflow-wrap:anywhere}
/* fields */
.ui-fields{display:flex;flex-direction:column;gap:10px}
.ui-field{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}
.ui-field-l{flex:1 1 140px;min-width:0;font-weight:600;overflow-wrap:anywhere}
.ui-field .ui-select{flex:1 1 180px;width:auto;min-width:0}
/* motion */
.ui-shake{animation:ui-shake .42s cubic-bezier(.36,.07,.19,.97)}
@keyframes ui-shake{0%,100%{transform:translateX(0)}15%{transform:translateX(-9px)}35%{transform:translateX(8px)}
  55%{transform:translateX(-6px)}75%{transform:translateX(4px)}90%{transform:translateX(-2px)}}
@keyframes ui-pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){
  .ui-ch,.ui-ch *{animation:none!important;transition:none!important}
  .ui-diag .ui-pulse{display:none}
  .ui-diag .ui-pulse-still{display:inline}
}
`;

const UI_WRONG = [
  'Not quite — try again.',
  'Close, but the threads don\u2019t line up yet. Try again.',
  'Not yet — look again at what you know.',
  'Hmm, the Net disagrees. One more try.',
  'Almost a knot, not quite a knot. Try again.'
];

// ---------- small helpers ----------
function uiEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function uiTxt(s) { return typeof fmt === 'function' ? String(fmt(s)) : String(s == null ? '' : s); }
function uiR(v) { return Math.round(v * 10) / 10; }
function uiClip(s, max) { s = String(s); return s.length > max ? s.slice(0, Math.max(1, max - 1)) + '\u2026' : s; }
function uiShuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
// shuffled indices whose key sequence differs from the original order (when that is possible)
function uiShuffleNot(n, key) {
  const id = Array.from({ length: n }, (_, i) => i);
  const same = o => o.every((v, i) => key(v) === key(i));
  if (n < 2 || id.every(i => key(i) === key(0))) return id;
  for (let t = 0; t < 60; t++) { const o = uiShuffle(id); if (!same(o)) return o; }
  return id.slice(1).concat(0);
}
function uiText(x, y, s, o) {
  o = o || {};
  const a = ['x="' + uiR(x) + '"', 'y="' + uiR(y) + '"', 'text-anchor="' + (o.anchor || 'middle') + '"',
    'font-size="' + (o.size || 12) + '"', 'font-family="sans-serif"'];
  if (o.weight) a.push('font-weight="' + o.weight + '"');
  if (o.baseline) a.push('dominant-baseline="' + o.baseline + '"');
  let cls = o.cls || '';
  let fill = o.fill || 'currentColor';
  if (o.halo) { a.push('stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"'); cls += ' ui-halo'; }
  a.push('fill="' + fill + '"');
  if (cls.trim()) a.push('class="' + cls.trim() + '"');
  return '<text ' + a.join(' ') + '>' + uiEsc(s) + '</text>';
}
function uiInk(w) { return 'stroke="currentColor" stroke-width="' + (w == null ? 2 : w) + '" stroke-linejoin="round" stroke-linecap="round"'; }
const UI_BOX = 'fill="#fff" class="ui-pf" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

// ---------- node glyphs for 'net' diagrams (centered on 0,0, ~36px) ----------
function uiGlyph(kind) {
  const B = UI_BOX, K = uiInk(2);
  switch (kind) {
    case 'pc':
      return '<rect x="-17" y="-16" width="34" height="23" rx="2.5" ' + B + '/>' +
        '<rect x="-13" y="-12" width="26" height="15" fill="none" ' + uiInk(1) + '/>' +
        '<path d="M-4 7 L-6 13 M4 7 L6 13 M-11 14 H11" fill="none" ' + K + '/>';
    case 'router':
      return '<circle r="16" ' + B + '/>' +
        '<path d="M-9 -4 H8 M4 -8 L8 -4 L4 0 M9 4 H-8 M-4 0 L-8 4 L-4 8" fill="none" ' + K + '/>';
    case 'switch':
      return '<rect x="-21" y="-10" width="42" height="20" rx="2.5" ' + B + '/>' +
        '<path d="M-13 -4 H13 M9 -7 L13 -4 L9 -1" fill="none" ' + uiInk(1.4) + '/>' +
        [-15, -8, -1, 6, 13].map(x => '<rect x="' + x + '" y="2" width="4" height="4" fill="currentColor"/>').join('');
    case 'hub':
      return '<path d="M0 -8 V-17 M-9 -7 L-14 -15 M9 -7 L14 -15" fill="none" ' + K + '/>' +
        '<rect x="-17" y="-8" width="34" height="17" rx="8.5" ' + B + '/>' +
        '<circle cx="-8" cy="0.5" r="2" fill="currentColor"/><circle cx="0" cy="0.5" r="2" fill="currentColor"/>' +
        '<circle cx="8" cy="0.5" r="2" fill="currentColor"/>';
    case 'server':
      return '<rect x="-12" y="-19" width="24" height="38" rx="2.5" ' + B + '/>' +
        '<path d="M-12 -7 H12 M-12 5 H12" fill="none" ' + uiInk(1.4) + '/>' +
        '<circle cx="6" cy="-13" r="1.8" fill="currentColor"/><circle cx="6" cy="-1" r="1.8" fill="currentColor"/>' +
        '<circle cx="6" cy="11" r="1.8" fill="currentColor"/>' +
        '<path d="M-8 -13 H0 M-8 -1 H0 M-8 11 H0" fill="none" ' + uiInk(1.4) + '/>';
    case 'cloud':
      return '<path d="M-15 10 C-25 10 -25 -3 -15 -3 C-15 -14 -2 -16 1 -8 C5 -15 17 -12 15 -2 C24 -2 24 10 15 10 Z" ' + B + '/>';
    case 'jewel':
      return '<path d="M-9 -15 H9 L17 -5 L0 17 L-17 -5 Z" ' + B + '/>' +
        '<path d="M-17 -5 H17 M-5 -15 L-7 -5 L0 17 L7 -5 L5 -15" fill="none" ' + uiInk(1.2) + '/>';
    case 'attacker':
      return '<path d="M-15 17 C-15 0 -11 -18 0 -18 C11 -18 15 0 15 17 Z" ' + B + ' stroke-dasharray="4 3"/>' +
        '<path d="M-8 3 C-8 -9 8 -9 8 3 C8 10 -8 10 -8 3 Z" fill="currentColor"/>' +
        '<path d="M-5.5 -0.5 L-1.5 1 M1.5 1 L5.5 -0.5" fill="none" stroke="#fff" class="ui-halo" stroke-width="1.8" stroke-linecap="round"/>';
    case 'firewall':
      return '<rect x="-19" y="-15" width="38" height="30" ' + B + '/>' +
        '<path d="M-19 -5 H19 M-19 5 H19 M-6 -15 V-5 M7 -15 V-5 M-13 -5 V5 M0 -5 V5 M13 -5 V5 M-6 5 V15 M7 5 V15" fill="none" ' + uiInk(1.4) + '/>';
    case 'phone':
      return '<rect x="-10" y="-17" width="20" height="34" rx="4" ' + B + '/>' +
        '<rect x="-6.5" y="-12" width="13" height="21" fill="none" ' + uiInk(1) + '/>' +
        '<circle cy="13" r="1.8" fill="currentColor"/>';
    case 'dns':
      return '<path d="M0 -11 C-6 -15 -12 -14 -17 -12 V12 C-12 10 -6 10 0 13 C6 10 12 10 17 12 V-12 C12 -14 6 -15 0 -11 Z" ' + B + '/>' +
        '<path d="M0 -11 V13 M-13 -6 H-4 M-13 -1 H-4 M-13 4 H-4 M4 -6 H13 M4 -1 H13 M4 4 H13" fill="none" ' + uiInk(1.2) + '/>';
    default:
      return '<circle r="13" ' + B + '/>';
  }
}

function uiSvgOpen(w, h, label) {
  return '<svg xmlns="http://www.w3.org/2000/svg" class="ui-diag" viewBox="0 0 ' + w + ' ' + h + '" width="100%" ' +
    'preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + uiEsc(label) + '">';
}
function uiArrowHead(x, y, dir) { // dir: +1 pointing right, -1 pointing left
  const b = x - dir * 8;
  return '<path d="M' + uiR(b) + ' ' + uiR(y - 4.5) + ' L' + uiR(x) + ' ' + uiR(y) + ' L' + uiR(b) + ' ' + uiR(y + 4.5) + ' Z" fill="currentColor"/>';
}
function uiReduced() {
  try { return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  catch (e) { return false; }
}

// ---------- diagrams ----------
function svgDiagram(d) {
  if (!d || typeof d !== 'object') return '';
  try {
    switch (d.type) {
      case 'net': return uiDiagNet(d);
      case 'stack': return uiDiagStack(d);
      case 'seq': return uiDiagSeq(d);
      case 'bits': return uiDiagBits(d);
      case 'table': return uiDiagTable(d);
      case 'frame': return uiDiagFrame(d);
    }
  } catch (e) { /* fall through to empty */ }
  return '';
}

function uiDiagNet(d) {
  const nodes = d.nodes || [], byId = {};
  const P = n => ({ x: 30 + Math.max(0, Math.min(100, +n.x || 0)) * 3.4, y: 24 + Math.max(0, Math.min(100, +n.y || 0)) * 1.3 });
  nodes.forEach(n => (byId[n.id] = P(n)));
  let s = uiSvgOpen(400, 200, 'Network diagram');
  // links
  (d.links || []).forEach(l => {
    const a = byId[l[0]], b = byId[l[1]];
    if (!a || !b) return;
    s += '<line x1="' + uiR(a.x) + '" y1="' + uiR(a.y) + '" x2="' + uiR(b.x) + '" y2="' + uiR(b.y) + '" ' + uiInk(1.8) + '/>';
  });
  (d.links || []).forEach(l => {
    const a = byId[l[0]], b = byId[l[1]];
    if (!a || !b || l[2] == null || l[2] === '') return;
    s += uiText((a.x + b.x) / 2, (a.y + b.y) / 2 - 6, uiTxt(l[2]), { size: 11, halo: true, cls: 'ui-mono', weight: 600 });
  });
  // nodes
  nodes.forEach(n => {
    const p = byId[n.id];
    s += '<g transform="translate(' + uiR(p.x) + ' ' + uiR(p.y) + ')">' + uiGlyph(n.kind) + '</g>';
    if (n.label != null && n.label !== '') s += uiText(p.x, p.y + 32, uiClip(uiTxt(n.label), 20), { size: 12, halo: true, weight: 600 });
  });
  // pulse: a message dot travelling along the node chain
  const chain = (d.pulse || []).map(id => byId[id]).filter(Boolean);
  if (chain.length >= 2) {
    const path = chain.map((p, i) => (i ? 'L' : 'M') + uiR(p.x) + ' ' + uiR(p.y)).join(' ');
    const dur = Math.max(1.4, (chain.length - 1) * 1.1);
    const dot = 'r="6" fill="currentColor" stroke="#fff" stroke-width="2"';
    if (!uiReduced()) {
      s += '<g class="ui-pulse"><circle ' + dot + ' class="ui-pulse-dot" cx="0" cy="0">' +
        '<animateMotion dur="' + uiR(dur) + 's" repeatCount="indefinite" path="' + path + '"/></circle></g>';
    }
    const m = { x: (chain[0].x + chain[1].x) / 2, y: (chain[0].y + chain[1].y) / 2 };
    s += '<g class="ui-pulse-still"' + (uiReduced() ? ' style="display:inline"' : '') + '><circle ' + dot +
      ' class="ui-pulse-dot" cx="' + uiR(m.x) + '" cy="' + uiR(m.y) + '"/></g>';
  }
  return s + '</svg>';
}

function uiDiagStack(d) {
  const layers = d.layers || [], n = Math.max(1, layers.length);
  const hl = Array.isArray(d.highlight) ? d.highlight : d.highlight == null ? [] : [d.highlight];
  const lh = Math.min(40, 184 / n), y0 = (200 - lh * layers.length) / 2, x = 70, w = 260;
  let s = uiSvgOpen(400, 200, 'Layer stack');
  layers.forEach((L, i) => {
    const y = y0 + i * lh, on = hl.indexOf(i) >= 0;
    s += '<rect x="' + x + '" y="' + uiR(y + 2) + '" width="' + w + '" height="' + uiR(lh - 4) + '" rx="6" ' +
      (on ? 'fill="currentColor" ' + uiInk(2) : UI_BOX) + '/>';
    s += uiText(200, y + lh / 2 + 1, uiClip(uiTxt(L), 34), { size: Math.min(14, lh * 0.42), weight: on ? 700 : 600, baseline: 'middle',
      fill: on ? '#fff' : 'currentColor', cls: on ? 'ui-tp' : '' });
    if (on) s += '<path d="M' + (x - 18) + ' ' + uiR(y + lh / 2) + ' H' + (x - 6) + ' M' + (x - 11) + ' ' + uiR(y + lh / 2 - 5) +
      ' L' + (x - 6) + ' ' + uiR(y + lh / 2) + ' L' + (x - 11) + ' ' + uiR(y + lh / 2 + 5) + '" fill="none" ' + uiInk(2) + '/>';
  });
  return s + '</svg>';
}

function uiDiagSeq(d) {
  const actors = d.actors || [], msgs = d.msgs || [], n = Math.max(1, actors.length);
  const H = Math.max(200, 64 + msgs.length * 28);
  const X = i => 400 * (i + 0.5) / n, bw = Math.min(120, 400 / n - 14);
  let s = uiSvgOpen(400, H, 'Sequence diagram');
  actors.forEach((a, i) => {
    s += '<line x1="' + uiR(X(i)) + '" y1="36" x2="' + uiR(X(i)) + '" y2="' + (H - 6) + '" ' + uiInk(1.2) + ' stroke-dasharray="4 4"/>';
    s += '<rect x="' + uiR(X(i) - bw / 2) + '" y="6" width="' + uiR(bw) + '" height="28" rx="6" ' + UI_BOX + '/>';
    s += uiText(X(i), 21, uiClip(uiTxt(a), Math.max(4, Math.floor(bw / 7))), { size: 12, weight: 700, baseline: 'middle' });
  });
  const step = msgs.length ? Math.min(34, (H - 62) / msgs.length) : 28;
  msgs.forEach((m, k) => {
    const a = Math.max(0, Math.min(n - 1, +m[0] || 0)), b = Math.max(0, Math.min(n - 1, +m[1] || 0));
    const y = 58 + k * step + step / 2 - 6, xa = X(a), xb = X(b);
    if (a === b) {
      s += '<path d="M' + uiR(xa) + ' ' + uiR(y - 6) + ' H' + uiR(xa + 30) + ' V' + uiR(y + 6) + ' H' + uiR(xa + 8) + '" fill="none" ' + uiInk(1.6) + '/>';
      s += uiArrowHead(xa, y + 6, -1);
      s += uiText(xa + 34, y + 3, uiClip(uiTxt(m[2]), 22), { size: 11, anchor: 'start', halo: true, cls: 'ui-mono', weight: 600 });
      return;
    }
    const dir = xb > xa ? 1 : -1;
    s += '<line x1="' + uiR(xa) + '" y1="' + uiR(y) + '" x2="' + uiR(xb - dir * 6) + '" y2="' + uiR(y) + '" ' + uiInk(1.6) + '/>';
    s += uiArrowHead(xb, y, dir);
    const span = Math.abs(xb - xa);
    s += uiText((xa + xb) / 2, y - 6, uiClip(uiTxt(m[2]), Math.max(6, Math.floor(span / 6.5))), { size: 11, halo: true, cls: 'ui-mono', weight: 600 });
  });
  return s + '</svg>';
}

function uiDiagBits(d) {
  const raw = String(d.bits == null ? '' : d.bits), bits = raw.replace(/[^01]/g, '').split('');
  const n = bits.length;
  if (!n) return uiSvgOpen(400, 200, 'Bits') + '</svg>';
  const groups = n > 8 && n % 8 === 0, gaps = groups ? n / 8 - 1 : 0, gapW = 10, gap = n > 16 ? 2 : 4;
  const bw = Math.min(44, (384 - gaps * gapW - (n - 1) * gap) / n);
  const total = n * bw + (n - 1) * gap + gaps * gapW, x0 = (400 - total) / 2, y = d.labels ? 62 : 78;
  let s = uiSvgOpen(400, 200, 'Bits ' + bits.join(''));
  bits.forEach((b, i) => {
    const x = x0 + i * (bw + gap) + (groups ? Math.floor(i / 8) * gapW : 0), on = b === '1';
    s += '<rect x="' + uiR(x) + '" y="' + y + '" width="' + uiR(bw) + '" height="' + uiR(Math.max(bw, 30)) + '" rx="' + (bw > 20 ? 5 : 2) + '" ' +
      (on ? 'fill="currentColor" ' + uiInk(2) : UI_BOX) + '/>';
    if (bw >= 14) s += uiText(x + bw / 2, y + Math.max(bw, 30) / 2 + 1, b, { size: Math.min(20, bw * 0.5), weight: 700, baseline: 'middle',
      cls: 'ui-mono' + (on ? ' ui-tp' : ''), fill: on ? '#fff' : 'currentColor' });
    if (d.labels && bw >= 20) {
      const pv = Math.pow(2, groups ? 7 - (i % 8) : n - 1 - i);
      s += uiText(x + bw / 2, y + Math.max(bw, 30) + 18, String(pv), { size: pv >= 1000 ? 9 : 11, cls: 'ui-mono ui-ts' });
    }
  });
  return s + '</svg>';
}

function uiDiagTable(d) {
  const rows = (d.rows || []).filter(r => Array.isArray(r));
  const cols = Math.max(1, ...rows.map(r => r.length));
  if (!rows.length) return uiSvgOpen(400, 200, 'Table') + '</svg>';
  const rh = Math.min(30, 192 / rows.length), H = Math.max(60, Math.ceil(rows.length * rh + 8)), cw = 392 / cols;
  const fs = cols > 4 ? 11 : 12.5, maxc = Math.max(3, Math.floor((cw - 10) / (fs * 0.56)));
  let s = uiSvgOpen(400, H, 'Table');
  s += '<rect x="4" y="4" width="392" height="' + uiR(rh) + '" fill="#eee" class="ui-ff"/>';
  rows.forEach((r, i) => {
    const y = 4 + i * rh;
    for (let c = 0; c < cols; c++) {
      const v = r[c] == null ? '' : uiTxt(r[c]);
      s += uiText(4 + c * cw + 8, y + rh / 2 + 1, uiClip(v, maxc), { size: fs, anchor: 'start', baseline: 'middle', weight: i === 0 ? 700 : 400 });
    }
    if (i > 0) s += '<line x1="4" y1="' + uiR(y) + '" x2="396" y2="' + uiR(y) + '" ' + uiInk(i === 1 ? 2 : 0.6) + (i === 1 ? '' : ' class="ui-ln"') + '/>';
  });
  for (let c = 1; c < cols; c++) s += '<line x1="' + uiR(4 + c * cw) + '" y1="4" x2="' + uiR(4 + c * cw) + '" y2="' + uiR(4 + rows.length * rh) + '" ' + uiInk(0.6) + ' class="ui-ln"/>';
  s += '<rect x="4" y="4" width="392" height="' + uiR(rows.length * rh) + '" rx="4" fill="none" ' + uiInk(1.6) + '/>';
  return s + '</svg>';
}

function uiDiagFrame(d) {
  const parts = (d.parts || []).map(p => Array.isArray(p) ? p : [p, '']);
  if (!parts.length) return uiSvgOpen(400, 200, 'Frame') + '</svg>';
  const wt = parts.map(p => {
    const name = uiTxt(p[0]), size = uiTxt(p[1] == null ? '' : p[1]);
    return Math.max(1, Math.min(3, Math.max(name.length, size.length) / 5)) + (/payload|data|body/i.test(name) ? 1.2 : 0);
  });
  const sum = wt.reduce((a, b) => a + b, 0), W = 392, y = 66, h = 64;
  let x = 4, s = uiSvgOpen(400, 200, 'Frame layout');
  s += uiText(4, y - 14, 'first bit \u2192', { size: 10, anchor: 'start', cls: 'ui-ts' });
  parts.forEach((p, i) => {
    const w = W * wt[i] / sum, fs = Math.max(8.5, Math.min(12.5, w / 5.2)), maxc = Math.max(2, Math.floor((w - 6) / (fs * 0.58)));
    const pay = /payload|data|body/i.test(String(p[0]));
    s += '<rect x="' + uiR(x) + '" y="' + y + '" width="' + uiR(w) + '" height="' + h + '" ' + (pay ? 'fill="#eee" class="ui-ff" ' : 'fill="#fff" class="ui-pf" ') + uiInk(1.6) + '/>';
    s += uiText(x + w / 2, y + 26, uiClip(uiTxt(p[0]), maxc), { size: fs, weight: 700 });
    if (p[1] != null && p[1] !== '') s += uiText(x + w / 2, y + 46, uiClip(uiTxt(p[1]), maxc), { size: fs - 1, cls: 'ui-mono ui-ts' });
    x += w;
  });
  return s + '</svg>';
}

// ---------- challenge mounting ----------
function mountChallenge(el, ch, opts) {
  ch = ch || {};
  opts = opts || {};
  const doc = el.ownerDocument || document;
  const offs = [], timers = [];
  let mistakes = 0, hinted = false, hintShown = false, solved = false, finished = false, dead = false;

  const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); offs.push(() => t.removeEventListener(type, fn, o)); };
  const mk = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (cls, text) => { const b = mk('button', cls, text); b.type = 'button'; return b; };
  const play = n => { try { if (typeof sfx === 'function') sfx(n); } catch (e) { /* sound is optional */ } };
  const call = (f, a) => { try { return typeof f === 'function' ? f(a) : undefined; } catch (e) { return undefined; } };
  const canHint = () => (typeof opts.canHint === 'function' ? !!call(opts.canHint) : true);

  const root = mk('div', 'ui-ch ui-k-' + String(ch.kind || 'none').replace(/[^\w-]/g, ''));
  root.setAttribute('role', 'group');
  root.appendChild(mk('p', 'ui-q', uiTxt(ch.q)));
  if (ch.d) {
    const svg = svgDiagram(ch.d);
    if (svg) { const dw = mk('div', 'ui-diag-wrap'); dw.innerHTML = svg; root.appendChild(dw); }
  }
  const body = mk('div', 'ui-widget');
  root.appendChild(body);
  const hintBox = mk('div', 'ui-hint');
  hintBox.hidden = true;
  root.appendChild(hintBox);
  const fb = mk('div', 'ui-fb');
  fb.setAttribute('role', 'status');
  fb.setAttribute('aria-live', 'polite');
  root.appendChild(fb);
  const actions = mk('div', 'ui-actions');
  root.appendChild(actions);
  const checkBtn = btn('ui-btn ui-primary ui-check', 'Check');
  actions.appendChild(checkBtn);
  let hintBtn = null;
  if (ch.hint) {
    hintBtn = btn('ui-btn ui-ghost ui-hint-btn', 'Use a lotus seed for a hint');
    actions.appendChild(hintBtn);
  }

  const say = msg => { if (solved) return; fb.className = 'ui-fb'; fb.textContent = msg || ''; };
  function refresh() {
    if (dead) return;
    checkBtn.disabled = solved || !w.ready();
    if (hintBtn) {
      const ok = !solved && !hintShown && canHint();
      hintBtn.disabled = !ok;
      hintBtn.title = !solved && !hintShown && !ok ? 'No lotus seeds left' : '';
    }
  }
  const A = { mk, btn, on, say, doc, T: uiTxt, changed: () => { if (!solved) { fb.className = 'ui-fb'; fb.textContent = ''; } refresh(); },
    check: () => doCheck(), focusCheck: () => { if (!checkBtn.disabled) checkBtn.focus(); } };
  const w = uiWidget(ch, body, A);

  function showHint(free) {
    if (hintShown || !ch.hint) return;
    hintShown = true;
    hintBox.textContent = '';
    hintBox.appendChild(mk('b', '', free ? 'A free hint:' : 'Hint:'));
    hintBox.appendChild(doc.createTextNode(uiTxt(ch.hint)));
    hintBox.hidden = false;
    if (hintBtn) hintBtn.hidden = true;
  }
  function doCheck() {
    if (solved || dead) return;
    if (!w.ready()) { say(w.notReady || 'Finish your answer first.'); return; }
    let ok = false;
    try { ok = w.pass ? true : !!CORE.check(ch, w.answer()); } catch (e) { ok = false; }
    if (ok) win(); else lose();
  }
  function lose() {
    mistakes++;
    play('bad');
    call(opts.onMistake);
    if (dead) return;
    fb.className = 'ui-fb ui-bad';
    fb.textContent = UI_WRONG[(mistakes - 1) % UI_WRONG.length];
    root.classList.remove('ui-shake');
    void root.offsetWidth; // restart the animation
    root.classList.add('ui-shake');
    timers.push(setTimeout(() => root.classList.remove('ui-shake'), 450));
    if (w.wrong) w.wrong();
    if (mistakes >= 2 && ch.hint && !hintShown) showHint(true);
    refresh();
  }
  function win() {
    solved = true;
    play('good');
    w.lock();
    root.classList.add('ui-solved');
    checkBtn.hidden = true;
    if (hintBtn) hintBtn.hidden = true;
    fb.className = 'ui-fb';
    fb.textContent = '';
    const box = mk('div', 'ui-ok');
    box.appendChild(mk('strong', '', 'Correct'));
    if (ch.why) box.appendChild(mk('p', '', uiTxt(ch.why)));
    fb.appendChild(box);
    const cont = btn('ui-btn ui-primary ui-continue', 'Continue');
    actions.appendChild(cont);
    on(cont, 'click', finish);
    try { cont.focus({ preventScroll: false }); } catch (e) { cont.focus(); }
  }
  function finish() {
    if (!solved || finished || dead) return;
    finished = true;
    call(opts.onSolved, { mistakes, hinted });
  }

  on(checkBtn, 'click', doCheck);
  if (hintBtn) on(hintBtn, 'click', () => {
    if (solved || hintShown || dead) return;
    if (!canHint()) { refresh(); return; }
    call(opts.useHint);
    hinted = true;
    play('hint');
    showHint(false);
    refresh();
  });
  on(doc, 'keydown', e => {
    if (dead || !root.isConnected) return;
    const t = e.target && e.target.nodeType === 1 ? e.target : null;
    const inside = !!(t && root.contains(t));
    if (t && t.closest && t.closest('button,a,[role="button"]') && e.key === 'Enter') return; // native activation
    const editable = !!(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]'));
    if (editable && !inside) return; // typing somewhere else
    if (e.key === 'Enter') {
      if (e.repeat || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation(); // the engine must not treat this Enter as "interact"
      if (solved) finish(); else doCheck();
      return;
    }
    if (!solved && !editable && w.key) w.key(e);
  });

  el.appendChild(root);
  refresh();
  if (w.focus) w.focus();

  return {
    destroy() {
      if (dead) return;
      dead = true;
      offs.splice(0).forEach(f => f());
      timers.splice(0).forEach(id => clearTimeout(id));
      if (root.parentNode) root.parentNode.removeChild(root);
    }
  };
}

function uiWidget(ch, body, A) {
  switch (ch.kind) {
    case 'choice': return uiWChoice(ch, body, A);
    case 'order': return uiWOrder(ch, body, A);
    case 'match': return uiWMatch(ch, body, A);
    case 'bits': return uiWBits(ch, body, A);
    case 'input': return uiWInput(ch, body, A);
    case 'sort': return uiWSort(ch, body, A);
    case 'path': return uiWPath(ch, body, A);
    case 'fields': return uiWFields(ch, body, A);
  }
  body.appendChild(A.mk('p', 'ui-help', 'This lock has no puzzle to solve.'));
  return { pass: true, ready: () => true, answer: () => null, lock() {} };
}

// --- choice: numbered options; keys 1–4; pressing the selected option again submits ---
function uiWChoice(ch, body, A) {
  const opts = ch.options || [];
  let sel = -1, locked = false;
  const list = A.mk('div', 'ui-opts');
  const btns = opts.map((o, i) => {
    const b = A.btn('ui-opt');
    b.dataset.i = String(i);
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-keyshortcuts', String(i + 1));
    const n = A.mk('span', 'ui-num', String(i + 1));
    n.setAttribute('aria-hidden', 'true');
    b.appendChild(n);
    b.appendChild(A.mk('span', 'ui-opt-t', A.T(o)));
    list.appendChild(b);
    return b;
  });
  function paint() {
    btns.forEach((b, j) => { b.setAttribute('aria-pressed', j === sel ? 'true' : 'false'); b.classList.toggle('ui-sel', j === sel); });
  }
  function pick(i) {
    if (locked || i < 0 || i >= btns.length) return;
    if (sel === i) { A.check(); return; }
    sel = i;
    btns[i].classList.remove('ui-wrong');
    paint();
    A.changed();
  }
  A.on(list, 'click', e => { const b = e.target.closest('.ui-opt'); if (b && list.contains(b)) pick(+b.dataset.i); });
  body.appendChild(list);
  return {
    notReady: 'Pick an option first.',
    ready: () => sel >= 0,
    answer: () => sel,
    wrong() { if (sel >= 0) btns[sel].classList.add('ui-wrong'); sel = -1; paint(); },
    lock() { locked = true; btns.forEach(b => (b.disabled = true)); },
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = /^[1-9]$/.test(e.key) ? +e.key : /^(Digit|Numpad)[1-9]$/.test(e.code || '') ? +e.code.slice(-1) : 0; // e.code: AZERTY digits need Shift
      if (k && k <= btns.length) { e.preventDefault(); e.stopPropagation(); btns[k - 1].focus(); pick(k - 1); }
    }
  };
}

// --- order: tap chips into the answer row ---
function uiWOrder(ch, body, A) {
  const items = ch.items || [], n = items.length;
  const shown = uiShuffleNot(n, i => items[i]);
  let placed = [], locked = false;
  body.appendChild(A.mk('span', 'ui-lbl', 'Pieces'));
  const pool = A.mk('div', 'ui-pool');
  pool.dataset.empty = 'All pieces placed — press Check.';
  body.appendChild(pool);
  body.appendChild(A.mk('span', 'ui-lbl', 'Your order (first \u2192 last)'));
  const row = A.mk('div', 'ui-row');
  row.dataset.empty = 'Tap the pieces in order, first one first.';
  body.appendChild(row);
  const tools = A.mk('div', 'ui-tools');
  const reset = A.btn('ui-btn ui-ghost', 'Reset');
  tools.appendChild(reset);
  body.appendChild(tools);
  function chip(i, pos) {
    const b = A.btn('ui-chip');
    b.dataset.idx = String(i);
    if (pos != null) {
      const p = A.mk('span', 'ui-pos', String(pos + 1));
      p.setAttribute('aria-hidden', 'true');
      b.appendChild(p);
      b.setAttribute('aria-label', 'Step ' + (pos + 1) + ': ' + A.T(items[i]) + ' (tap to remove)');
    }
    b.appendChild(A.mk('span', '', A.T(items[i])));
    b.disabled = locked;
    return b;
  }
  function render(focus) {
    pool.textContent = '';
    row.textContent = '';
    shown.filter(i => placed.indexOf(i) < 0).forEach(i => pool.appendChild(chip(i)));
    placed.forEach((i, p) => row.appendChild(chip(i, p)));
    reset.disabled = locked || !placed.length;
    if (focus) {
      const [where, k] = focus, list = where.children;
      if (list.length) list[Math.min(k, list.length - 1)].focus();
      else if (pool.children.length) pool.children[0].focus();
      else A.focusCheck();
    }
  }
  A.on(pool, 'click', e => {
    const b = e.target.closest('.ui-chip'); if (!b || locked) return;
    const k = Array.prototype.indexOf.call(pool.children, b);
    placed.push(+b.dataset.idx);
    render([pool, k]);
    A.changed();
  });
  A.on(row, 'click', e => {
    const b = e.target.closest('.ui-chip'); if (!b || locked) return;
    const k = Array.prototype.indexOf.call(row.children, b);
    placed.splice(k, 1);
    render([row, k]);
    A.changed();
  });
  A.on(reset, 'click', () => { if (locked) return; placed = []; render([pool, 0]); A.changed(); });
  render();
  return {
    notReady: 'Place every piece first.',
    ready: () => placed.length === n,
    answer: () => placed.map(i => items[i]),
    lock() { locked = true; render(); }
  };
}

// --- match: tap a left item, then its partner on the right ---
function uiWMatch(ch, body, A) {
  const pairs = ch.pairs || [], n = pairs.length;
  const rightOrder = uiShuffleNot(n, i => pairs[i][1]);
  const link = new Array(n).fill(-1); // left i -> right pair index
  let selL = -1, selR = -1, locked = false;
  body.appendChild(A.mk('p', 'ui-help', 'Tap an item, then its partner. Tap a paired item to undo.'));
  const grid = A.mk('div', 'ui-match');
  const colL = A.mk('div', 'ui-col'), colR = A.mk('div', 'ui-col');
  grid.appendChild(colL); grid.appendChild(colR);
  body.appendChild(grid);
  const mkChip = (text, attr, i) => {
    const b = A.btn('ui-chip');
    b.dataset[attr] = String(i);
    b.appendChild(A.mk('span', 'ui-chip-t', A.T(text)));
    const bd = A.mk('span', 'ui-badge');
    bd.setAttribute('aria-hidden', 'true');
    b.appendChild(bd);
    return b;
  };
  const lb = pairs.map((p, i) => { const b = mkChip(p[0], 'l', i); colL.appendChild(b); return b; });
  const rb = [];
  rightOrder.forEach(j => { const b = mkChip(pairs[j][1], 'r', j); rb[j] = b; colR.appendChild(b); });
  function paint() {
    lb.forEach((b, i) => {
      const paired = link[i] >= 0;
      b.classList.toggle('ui-paired', paired);
      b.setAttribute('aria-pressed', selL === i ? 'true' : 'false');
      b.lastChild.textContent = paired ? String(i + 1) : '';
      b.setAttribute('aria-label', A.T(pairs[i][0]) + (paired ? ', paired with ' + A.T(pairs[link[i]][1]) : ''));
    });
    rb.forEach((b, j) => {
      const owner = link.indexOf(j);
      b.classList.toggle('ui-paired', owner >= 0);
      b.setAttribute('aria-pressed', selR === j ? 'true' : 'false');
      b.lastChild.textContent = owner >= 0 ? String(owner + 1) : '';
      b.setAttribute('aria-label', A.T(pairs[j][1]) + (owner >= 0 ? ', paired with ' + A.T(pairs[owner][0]) : ''));
    });
  }
  function pair(i, j) { link[i] = j; selL = selR = -1; paint(); A.changed(); }
  A.on(grid, 'click', e => {
    const b = e.target.closest('.ui-chip'); if (!b || locked) return;
    if (b.dataset.l != null) {
      const i = +b.dataset.l;
      if (link[i] >= 0) { link[i] = -1; selL = -1; paint(); A.changed(); return; }
      if (selR >= 0) { pair(i, selR); return; }
      selL = selL === i ? -1 : i;
    } else {
      const j = +b.dataset.r, owner = link.indexOf(j);
      if (owner >= 0) { link[owner] = -1; selR = -1; paint(); A.changed(); return; }
      if (selL >= 0) { pair(selL, j); return; }
      selR = selR === j ? -1 : j;
    }
    paint();
  });
  paint();
  return {
    notReady: 'Pair every item first.',
    ready: () => link.every(j => j >= 0),
    answer: () => { const o = {}; link.forEach((j, i) => { if (j >= 0) o[pairs[i][0]] = pairs[j][1]; }); return o; },
    lock() { locked = true; selL = selR = -1; paint(); lb.concat(rb).forEach(b => (b.disabled = true)); }
  };
}

// --- bits: toggles, MSB first, place values and a live total ---
function uiWBits(ch, body, A) {
  const w = Math.max(1, Math.min(16, ch.width || 8));
  const bits = new Array(w).fill(0);
  let locked = false;
  const grid = A.mk('div', 'ui-bits');
  grid.style.setProperty('--ui-w', String(w));
  const btns = [];
  for (let i = 0; i < w; i++) {
    const pv = Math.pow(2, w - 1 - i);
    const cell = A.mk('div', 'ui-bitcell');
    const b = A.btn('ui-bit', '0');
    b.dataset.i = String(i);
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', 'Bit worth ' + pv);
    cell.appendChild(b);
    cell.appendChild(A.mk('span', 'ui-pv', String(pv)));
    grid.appendChild(cell);
    btns.push(b);
  }
  body.appendChild(grid);
  const sum = ch.showSum === false ? null : A.mk('div', 'ui-sum');
  if (sum) body.appendChild(sum);
  function paint() {
    let v = 0;
    bits.forEach((b, i) => {
      v = v * 2 + b;
      btns[i].textContent = String(b);
      btns[i].classList.toggle('ui-on', !!b);
      btns[i].setAttribute('aria-pressed', b ? 'true' : 'false');
    });
    if (sum) sum.textContent = '= ' + v;
  }
  A.on(grid, 'click', e => {
    const b = e.target.closest('.ui-bit'); if (!b || locked) return;
    const i = +b.dataset.i; bits[i] ^= 1; paint(); A.changed();
  });
  paint();
  return { ready: () => true, answer: () => bits.slice(), lock() { locked = true; btns.forEach(b => (b.disabled = true)); } };
}

// --- input: free text ---
function uiWInput(ch, body, A) {
  const inp = A.mk('input', 'ui-input');
  inp.type = 'text';
  inp.setAttribute('autocomplete', 'off');
  inp.setAttribute('autocorrect', 'off');
  inp.setAttribute('autocapitalize', 'off');
  inp.setAttribute('spellcheck', 'false');
  inp.spellcheck = false;
  inp.setAttribute('enterkeyhint', 'done');
  inp.placeholder = A.T(ch.placeholder || 'Type your answer');
  inp.setAttribute('aria-label', A.T(ch.q || 'Answer'));
  A.on(inp, 'input', A.changed);
  body.appendChild(inp);
  return {
    notReady: 'Type an answer first.',
    ready: () => inp.value.trim() !== '',
    answer: () => inp.value,
    wrong() { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } },
    lock() { inp.readOnly = true; inp.disabled = true; },
    focus() { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
  };
}

// --- sort: tap a piece, then a basket ---
function uiWSort(ch, body, A) {
  const items = ch.items || [], buckets = ch.buckets || [];
  const where = new Array(items.length).fill(-1), order = uiShuffle(items.map((_, i) => i));
  let sel = -1, locked = false;
  body.appendChild(A.mk('p', 'ui-help', 'Tap a piece, then the basket it belongs in. Tap a placed piece to send it back.'));
  const pool = A.mk('div', 'ui-pool');
  pool.dataset.empty = 'Everything is sorted — press Check.';
  body.appendChild(pool);
  const grid = A.mk('div', 'ui-buckets');
  body.appendChild(grid);
  const boxes = buckets.map((name, b) => {
    const box = A.mk('div', 'ui-bucket');
    box.dataset.bucket = String(b);
    const h = A.btn('ui-bucket-h', A.T(name));
    h.setAttribute('aria-label', 'Put the selected piece in ' + A.T(name));
    box.appendChild(h);
    const list = A.mk('div', 'ui-col');
    box.appendChild(list);
    grid.appendChild(box);
    return { box, h, list };
  });
  function chip(i) {
    const b = A.btn('ui-chip', null);
    b.dataset.item = String(i);
    b.appendChild(A.mk('span', '', A.T(items[i][0])));
    b.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
    if (where[i] >= 0) b.setAttribute('aria-label', A.T(items[i][0]) + ' (tap to send back)');
    b.disabled = locked;
    return b;
  }
  function render(focusFirst) {
    pool.textContent = '';
    boxes.forEach(x => (x.list.textContent = ''));
    order.forEach(i => (where[i] < 0 ? pool : boxes[where[i]].list).appendChild(chip(i)));
    boxes.forEach(x => { x.box.classList.toggle('ui-armed', sel >= 0 && !locked); x.h.disabled = locked; });
    if (focusFirst) { if (pool.children.length) pool.children[0].focus(); else A.focusCheck(); }
  }
  A.on(body, 'click', e => {
    if (locked) return;
    const c = e.target.closest('[data-item]');
    if (c && body.contains(c)) {
      const i = +c.dataset.item;
      if (where[i] >= 0) { where[i] = -1; sel = -1; render(); A.changed(); return; }
      sel = sel === i ? -1 : i;
      render();
      const again = pool.querySelector('[data-item="' + i + '"]');
      if (again) again.focus();
      return;
    }
    const bx = e.target.closest('[data-bucket]');
    if (bx && body.contains(bx)) {
      if (sel < 0) { A.say('Pick a piece first, then a basket.'); return; }
      where[sel] = +bx.dataset.bucket;
      sel = -1;
      render(true);
      A.changed();
    }
  });
  render();
  return {
    notReady: 'Sort every piece first.',
    ready: () => where.every(b => b >= 0),
    answer: () => where.slice(),
    lock() { locked = true; sel = -1; render(); }
  };
}

// --- path: build a route node by node from `from` to `to` ---
function uiWPath(ch, body, A) {
  const nodes = ch.nodes || [], idx = {};
  nodes.forEach((n, i) => (idx[n.id] = i));
  const edges = (ch.edges || []).filter(e => e && e[0] in idx && e[1] in idx);
  const hasCost = edges.some(e => e[2] != null);
  const P = n => ({ x: 34 + Math.max(0, Math.min(100, +n.x || 0)) * 3.32, y: 34 + Math.max(0, Math.min(100, +n.y || 0)) * 1.76 });
  const pts = nodes.map(P), name = id => A.T(idx[id] != null ? (nodes[idx[id]].label || id) : id);
  const adj = (a, b) => edges.some(e => (e[0] === a && e[1] === b) || (e[1] === a && e[0] === b));
  let path = idx[ch.from] != null ? [ch.from] : [], locked = false;

  let s = '<svg xmlns="http://www.w3.org/2000/svg" class="ui-graph" viewBox="0 0 400 250" width="100%" role="group" aria-label="Route map">';
  edges.forEach((e, k) => {
    const a = pts[idx[e[0]]], b = pts[idx[e[1]]];
    s += '<line class="ui-edge" data-e="' + k + '" x1="' + uiR(a.x) + '" y1="' + uiR(a.y) + '" x2="' + uiR(b.x) + '" y2="' + uiR(b.y) + '" stroke="#999" stroke-width="3"/>';
  });
  if (hasCost) edges.forEach(e => {
    const a = pts[idx[e[0]]], b = pts[idx[e[1]]];
    s += uiText((a.x + b.x) / 2, (a.y + b.y) / 2 + 4, String(e[2] == null ? 1 : e[2]), { size: 13, weight: 700, halo: true, cls: 'ui-mono' });
  });
  nodes.forEach((n, i) => {
    const p = pts[i], isFrom = n.id === ch.from, isTo = n.id === ch.to;
    s += '<g class="ui-node" data-ni="' + i + '" role="button" tabindex="0" transform="translate(' + uiR(p.x) + ' ' + uiR(p.y) + ')" aria-label="' +
      uiEsc(name(n.id) + (isFrom ? ' (start)' : isTo ? ' (goal)' : '')) + '">' +
      '<circle r="24" fill="transparent"/>' +
      '<circle class="ui-cur" r="21"/>' +
      (isTo ? '<circle r="19" fill="none" stroke="currentColor" stroke-width="2"/>' : '') +
      '<circle class="ui-dot" r="15" fill="#fff" stroke="currentColor" stroke-width="2.5"/>' +
      '<text class="ui-step" y="1" text-anchor="middle" dominant-baseline="middle" font-size="13" fill="#fff"></text>' +
      (isFrom || isTo ? uiText(0, -27, isFrom ? 'START' : 'GOAL', { size: 9.5, weight: 700, halo: true }) : '') +
      uiText(0, 36, uiClip(name(n.id), 18), { size: 12, weight: 600, halo: true }) +
      '</g>';
  });
  s += '</svg>';
  const wrap = A.mk('div', 'ui-graph-wrap');
  wrap.innerHTML = s;
  body.appendChild(wrap);
  const svg = wrap.firstChild;
  const gEls = Array.prototype.slice.call(svg.querySelectorAll('.ui-node'));
  const eEls = Array.prototype.slice.call(svg.querySelectorAll('.ui-edge'));
  const route = A.mk('div', 'ui-route');
  route.setAttribute('aria-live', 'polite');
  body.appendChild(route);
  const tools = A.mk('div', 'ui-tools');
  const undo = A.btn('ui-btn ui-ghost', 'Undo'), reset = A.btn('ui-btn ui-ghost', 'Reset');
  tools.appendChild(undo); tools.appendChild(reset);
  body.appendChild(tools);

  function paint() {
    const last = path[path.length - 1];
    gEls.forEach((g, i) => {
      const k = path.indexOf(nodes[i].id);
      g.classList.toggle('ui-on', k >= 0);
      g.classList.toggle('ui-last', nodes[i].id === last && !locked);
      g.querySelector('.ui-step').textContent = k >= 0 ? String(k + 1) : '';
      if (locked) g.removeAttribute('tabindex');
    });
    eEls.forEach((l, k) => {
      const e = edges[k];
      let onP = false;
      for (let i = 0; i < path.length - 1; i++) if ((path[i] === e[0] && path[i + 1] === e[1]) || (path[i] === e[1] && path[i + 1] === e[0])) onP = true;
      l.classList.toggle('ui-on', onP);
    });
    const cost = CORE.pathCost(edges, path), hops = Math.max(0, path.length - 1);
    route.textContent = 'Route: ' + path.map(name).join(' \u2192 ') +
      (hops ? (hasCost ? ' \u00b7 total cost ' + cost : ' \u00b7 ' + hops + (hops === 1 ? ' hop' : ' hops')) : ' \u00b7 tap a linked stone to go on');
    undo.disabled = locked || path.length <= 1;
    reset.disabled = locked || path.length <= 1;
  }
  function tap(i) {
    if (locked) return;
    const id = nodes[i].id, last = path[path.length - 1];
    if (id === last) return;
    if (path.length > 1 && id === path[path.length - 2]) { path.pop(); paint(); A.changed(); return; }
    if (last === ch.to) { A.say('You have reached the goal. Check it, or Undo to change the route.'); return; }
    if (path.indexOf(id) >= 0) { A.say('Your route already passes ' + name(id) + '.'); return; }
    if (!adj(last, id)) { A.say('No thread links ' + name(last) + ' to ' + name(id) + '.'); return; }
    path.push(id);
    paint();
    A.changed();
  }
  A.on(svg, 'click', e => { const g = e.target.closest('.ui-node'); if (g) tap(+g.getAttribute('data-ni')); });
  A.on(svg, 'keydown', e => {
    const g = e.target.closest && e.target.closest('.ui-node');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+g.getAttribute('data-ni')); }
  });
  A.on(undo, 'click', () => { if (!locked && path.length > 1) { path.pop(); paint(); A.changed(); } });
  A.on(reset, 'click', () => { if (!locked) { path = path.slice(0, 1); paint(); A.changed(); } });
  paint();
  return {
    notReady: 'Build a route that reaches the goal first.',
    ready: () => path.length > 1 && path[path.length - 1] === ch.to,
    answer: () => path.slice(),
    lock() { locked = true; paint(); undo.disabled = reset.disabled = true; }
  };
}

// --- fields: labelled dropdowns ---
function uiWFields(ch, body, A) {
  const fields = ch.fields || [];
  const wrap = A.mk('div', 'ui-fields');
  const sels = fields.map(f => {
    const lab = A.mk('label', 'ui-field');
    lab.appendChild(A.mk('span', 'ui-field-l', A.T(f.label)));
    const s = A.mk('select', 'ui-select');
    const o0 = A.mk('option', '', 'choose\u2026');
    o0.value = '';
    s.appendChild(o0);
    (f.options || []).forEach((o, j) => { const op = A.mk('option', '', A.T(o)); op.value = String(j); s.appendChild(op); });
    A.on(s, 'change', A.changed);
    lab.appendChild(s);
    wrap.appendChild(lab);
    return s;
  });
  body.appendChild(wrap);
  return {
    notReady: 'Fill in every field first.',
    ready: () => sels.every(s => s.value !== ''),
    answer: () => sels.map(s => (s.value === '' ? -1 : Number(s.value))),
    lock() { sels.forEach(s => (s.disabled = true)); }
  };
}
