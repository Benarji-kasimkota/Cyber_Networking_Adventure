/* UI widget + diagram tests (Node + jsdom).  Run: cd test && node ui_test.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const CORE = require('../core.js');

let passed = 0, failed = 0;
function ok(cond, msg) {
  if (cond) passed++;
  else { failed++; console.error('  FAIL: ' + msg); }
}
function section(name) { console.log('- ' + name); }

// ---------- environment ----------
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="host"></div></body></html>',
  { runScripts: 'outside-only', pretendToBeVisual: true });
const window = dom.window, document = window.document;
const sounds = [];
window.CORE = CORE;
window.S = { name: 'Asha', seeds: 3 };
window.fmt = t => CORE.fmt(t, window.S);
window.sfx = n => sounds.push(n);

// count document keydown listeners so destroy() can be checked
let docKeyListeners = 0;
const addL = document.addEventListener.bind(document), remL = document.removeEventListener.bind(document);
document.addEventListener = (t, f, o) => { if (t === 'keydown') docKeyListeners++; return addL(t, f, o); };
document.removeEventListener = (t, f, o) => { if (t === 'keydown') docKeyListeners--; return remL(t, f, o); };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'c_ui.js'), 'utf8');
// the file must only define things: running it on its own must not touch the DOM
const before = document.body.innerHTML;
window.eval(src + '\n;window.__UI = { UI_CSS, svgDiagram, mountChallenge };');
const { UI_CSS, svgDiagram, mountChallenge } = window.__UI;
ok(document.body.innerHTML === before, 'evaluating c_ui.js has no side effects on the DOM');
const style = document.createElement('style');
style.textContent = UI_CSS;
document.head.appendChild(style);

const host = document.getElementById('host');
const click = el => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
const key = (el, k) => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const $ = (root, sel) => root.querySelector(sel);
const $$ = (root, sel) => Array.prototype.slice.call(root.querySelectorAll(sel));

// ---------- sample challenges, one per kind ----------
const SAMPLES = {
  choice: { kind: 'choice', q: 'Which layer carries ports, {name}?', options: ['Link', 'Internet', 'Transport', 'Application'], answer: 2,
    hint: 'Port numbers belong to TCP and UDP.', why: 'TCP and UDP live in the Transport layer.' },
  order: { kind: 'order', q: 'Put the handshake in order.', items: ['SYN', 'SYN-ACK', 'ACK', 'Data'],
    hint: 'The client speaks first.', why: 'SYN, SYN-ACK, ACK — then data flows.',
    d: { type: 'seq', actors: ['Client', 'Server'], msgs: [[0, 1, 'SYN'], [1, 0, 'SYN-ACK'], [0, 1, 'ACK']] } },
  match: { kind: 'match', q: 'Match the port to the service.', pairs: [['22', 'SSH'], ['53', 'DNS'], ['443', 'HTTPS'], ['25', 'SMTP']],
    hint: 'S for Secure Shell is the lowest.', why: 'Well-known ports are below 1024.' },
  bits: { kind: 'bits', q: 'Make 192 for the first octet.', target: 192, width: 8, hint: '128 + 64', why: '11000000 = 192.' },
  input: { kind: 'input', q: 'Mask for a /24?', answers: ['255.255.255.0', '/24'], placeholder: 'e.g. 255.0.0.0',
    hint: 'Three full octets.', why: '24 ones = 255.255.255.0.' },
  sort: { kind: 'sort', q: 'TCP or UDP?', buckets: ['TCP', 'UDP'], items: [['Web page', 0], ['Video call', 1], ['Email', 0], ['DNS query', 1], ['File copy', 0]],
    hint: 'Real-time traffic hates waiting for resends.', why: 'TCP is reliable; UDP is fast.' },
  path: { kind: 'path', q: 'Find the cheapest route.', from: 'A', to: 'E',
    nodes: [{ id: 'A', label: 'Home', x: 5, y: 50 }, { id: 'B', label: 'Ford', x: 30, y: 10 }, { id: 'C', label: 'Mill', x: 60, y: 15 },
      { id: 'D', label: 'Bog', x: 50, y: 90 }, { id: 'E', label: 'Peak', x: 95, y: 50 }],
    edges: [['A', 'B', 2], ['B', 'C', 2], ['C', 'E', 2], ['A', 'E', 10], ['A', 'D', 1], ['D', 'E', 8]],
    hint: 'The direct path is not the cheapest.', why: 'Routers add up link costs, like OSPF.' },
  fields: { kind: 'fields', q: 'Build the DNS query.', fields: [
    { label: 'Protocol', options: ['TCP', 'UDP'], answer: 1 },
    { label: 'Destination port', options: ['22', '53', '443'], answer: 1 },
    { label: 'Record type', options: ['A', 'MX', 'TXT'], answer: 0 }],
  hint: 'Small, quick questions travel by UDP.', why: 'A DNS query is usually UDP port 53.' }
};

function mount(ch, extra) {
  const log = { solved: [], mistakes: 0, hints: 0 };
  const o = Object.assign({
    onSolved: r => log.solved.push(r), onMistake: () => log.mistakes++, canHint: () => true, useHint: () => log.hints++
  }, extra || {});
  const h = mountChallenge(host, ch, o);
  return { h, log, root: host.lastElementChild };
}

// apply an answer to the widget by simulating user input
function enter(kind, root, ch, ans) {
  switch (kind) {
    case 'choice': click($(root, '.ui-opt[data-i="' + ans + '"]')); break;
    case 'order':
      ans.forEach(text => {
        const chip = $$(root, '.ui-pool .ui-chip').find(c => ch.items[+c.dataset.idx] === text);
        click(chip);
      });
      break;
    case 'match':
      Object.keys(ans).forEach(l => {
        const i = ch.pairs.findIndex(p => p[0] === l), j = ch.pairs.findIndex(p => p[1] === ans[l]);
        click($(root, '[data-l="' + i + '"]'));
        click($(root, '[data-r="' + j + '"]'));
      });
      break;
    case 'bits':
      $$(root, '.ui-bit').forEach((b, i) => { if (+b.textContent !== ans[i]) click(b); });
      break;
    case 'input': {
      const inp = $(root, '.ui-input');
      inp.value = ans;
      inp.dispatchEvent(new window.Event('input', { bubbles: true }));
      break;
    }
    case 'sort':
      ans.forEach((b, i) => {
        click($(root, '[data-item="' + i + '"]'));
        click($(root, '[data-bucket="' + b + '"] .ui-bucket-h'));
      });
      break;
    case 'path':
      ans.slice(1).forEach(id => click($(root, '.ui-node[data-ni="' + ch.nodes.findIndex(n => n.id === id) + '"]')));
      break;
    case 'fields':
      $$(root, '.ui-select').forEach((s, i) => { s.value = String(ans[i]); s.dispatchEvent(new window.Event('change', { bubbles: true })); });
      break;
  }
}
// undo whatever is in the widget so a fresh answer can be entered
function clear(kind, root) {
  switch (kind) {
    case 'order': click($$(root, '.ui-tools .ui-btn').find(b => b.textContent === 'Reset')); break;
    case 'match': $$(root, '.ui-chip[data-l].ui-paired').forEach(click); break;
    case 'sort': $$(root, '.ui-bucket .ui-chip').forEach(() => click($(root, '.ui-bucket .ui-chip'))); break;
    case 'path': click($$(root, '.ui-tools .ui-btn').find(b => b.textContent === 'Reset')); break;
  }
}
function wrongAnswer(kind, ch) {
  const sol = CORE.solution(ch);
  switch (kind) {
    case 'choice': return (ch.answer + 1) % ch.options.length;
    case 'order': return sol.slice().reverse();
    case 'match': { const o = {}; ch.pairs.forEach((p, i) => (o[p[0]] = ch.pairs[(i + 1) % ch.pairs.length][1])); return o; }
    case 'bits': { const a = sol.slice(); a[a.length - 1] ^= 1; return a; }
    case 'input': return 'zzz';
    case 'sort': return sol.map(b => (b + 1) % ch.buckets.length);
    case 'path': return ['A', 'E'];
    case 'fields': return ch.fields.map(f => (f.answer + 1) % f.options.length);
  }
}
const pressCheck = root => click($(root, '.ui-check'));

// ---------- every kind: solve from CORE.solution ----------
Object.keys(SAMPLES).forEach(kind => {
  section('solve ' + kind);
  const ch = SAMPLES[kind];
  sounds.length = 0;
  const { h, log, root } = mount(ch);
  ok(root && root.classList.contains('ui-ch'), kind + ': mounted root');
  ok($(root, '.ui-q').textContent === CORE.fmt(ch.q, window.S), kind + ': question shown with fmt');
  ok(!!$(root, '.ui-hint-btn') && $(root, '.ui-hint-btn').textContent === 'Use a lotus seed for a hint', kind + ': hint button label');
  if (ch.d) ok(!!$(root, '.ui-diag-wrap svg'), kind + ': diagram rendered');
  enter(kind, root, ch, CORE.solution(ch));
  if (kind === 'input') key($(root, '.ui-input'), 'Enter'); // Enter checks
  else { ok(!$(root, '.ui-check').disabled, kind + ': Check enabled once answered'); pressCheck(root); }
  ok(log.mistakes === 0, kind + ': no mistake for the right answer');
  ok(sounds.indexOf('good') >= 0, kind + ': sfx good');
  const okBox = $(root, '.ui-ok');
  ok(okBox && /Correct/.test(okBox.textContent) && okBox.textContent.indexOf(ch.why) >= 0, kind + ': Correct + why shown');
  const cont = $(root, '.ui-continue');
  ok(!!cont && document.activeElement === cont, kind + ': Continue focused');
  ok(log.solved.length === 0, kind + ': onSolved waits for Continue');
  ok($(root, '.ui-check').hidden, kind + ': Check hidden after success');
  const live = $$(root, '.ui-widget button, .ui-widget input, .ui-widget select').filter(x => !x.disabled);
  ok(live.length === 0, kind + ': widget locked after success (' + live.length + ' live controls)');
  if (kind === 'path') ok($$(root, '.ui-node[tabindex]').length === 0, 'path: nodes no longer focusable');
  click(cont);
  click(cont);
  ok(log.solved.length === 1, kind + ': onSolved fired exactly once');
  ok(log.solved[0] && log.solved[0].mistakes === 0 && log.solved[0].hinted === false, kind + ': onSolved({mistakes:0, hinted:false})');
  h.destroy();
  ok(!host.contains(root), kind + ': destroy removes the widget');
});

// ---------- every kind: a wrong answer, then fix it ----------
Object.keys(SAMPLES).forEach(kind => {
  section('wrong then right ' + kind);
  const ch = SAMPLES[kind];
  sounds.length = 0;
  const { h, log, root } = mount(ch);
  const wrong = wrongAnswer(kind, ch);
  ok(!CORE.check(ch, wrong), kind + ': test wrong answer really is wrong');
  enter(kind, root, ch, wrong);
  pressCheck(root);
  ok(log.mistakes === 1, kind + ': onMistake called');
  ok(sounds.indexOf('bad') >= 0, kind + ': sfx bad');
  ok($(root, '.ui-fb').classList.contains('ui-bad') && /try again|look again/i.test($(root, '.ui-fb').textContent), kind + ': wrong feedback text');
  ok(root.classList.contains('ui-shake'), kind + ': shake animation');
  ok(!$(root, '.ui-ok'), kind + ': not marked correct');
  clear(kind, root);
  enter(kind, root, ch, CORE.solution(ch));
  pressCheck(root);
  ok(!!$(root, '.ui-ok'), kind + ': solved after fixing');
  click($(root, '.ui-continue'));
  ok(log.solved.length === 1 && log.solved[0].mistakes === 1, kind + ': onSolved reports 1 mistake');
  h.destroy();
});

// ---------- hint flows ----------
section('hints');
{
  const { h, log, root } = mount(SAMPLES.choice);
  const hb = $(root, '.ui-hint-btn');
  ok(!hb.disabled, 'hint enabled when canHint');
  ok($(root, '.ui-hint').hidden, 'hint hidden at start');
  click(hb);
  ok(log.hints === 1, 'useHint called once');
  ok(!$(root, '.ui-hint').hidden && $(root, '.ui-hint').textContent.indexOf(SAMPLES.choice.hint) >= 0, 'hint revealed after paying');
  ok(hb.hidden, 'hint button goes away after use');
  click(hb);
  ok(log.hints === 1, 'cannot pay twice');
  enter('choice', root, SAMPLES.choice, 2); pressCheck(root); click($(root, '.ui-continue'));
  ok(log.solved[0].hinted === true, 'onSolved reports hinted:true');
  h.destroy();
}
{
  const { h, log, root } = mount(SAMPLES.choice, { canHint: () => false });
  const hb = $(root, '.ui-hint-btn');
  ok(hb.disabled, 'hint disabled when canHint() is false');
  click(hb);
  ok(log.hints === 0 && $(root, '.ui-hint').hidden, 'no hint without seeds');
  // two wrong checks → free hint
  enter('choice', root, SAMPLES.choice, 0); pressCheck(root);
  const msg1 = $(root, '.ui-fb').textContent;
  ok($(root, '.ui-hint').hidden, 'no free hint after one mistake');
  enter('choice', root, SAMPLES.choice, 1); pressCheck(root);
  const msg2 = $(root, '.ui-fb').textContent;
  ok(msg1 !== msg2, 'wrong-answer wording varies');
  ok(!$(root, '.ui-hint').hidden && /free/i.test($(root, '.ui-hint').textContent), 'free hint after two mistakes');
  ok(log.hints === 0, 'free hint does not spend a seed');
  enter('choice', root, SAMPLES.choice, 2); pressCheck(root); click($(root, '.ui-continue'));
  ok(log.solved[0].mistakes === 2 && log.solved[0].hinted === false, 'mistakes:2, hinted:false');
  h.destroy();
}
{
  const ch = Object.assign({}, SAMPLES.bits); delete ch.hint;
  const { h, root } = mount(ch);
  ok(!$(root, '.ui-hint-btn'), 'no hint button when challenge has no hint');
  h.destroy();
}

// ---------- kind-specific behaviour ----------
section('choice keys');
{
  const { h, log, root } = mount(SAMPLES.choice);
  key(document.body, '3');
  ok($(root, '.ui-opt[data-i="2"]').getAttribute('aria-pressed') === 'true', 'key 3 selects option 3');
  ok(log.solved.length === 0 && !$(root, '.ui-ok'), 'first press only selects');
  key(document.body, '3');
  ok(!!$(root, '.ui-ok'), 'second press of the same key submits');
  key(document.body, 'Enter');
  ok(log.solved.length === 1, 'Enter after success continues');
  ok($$(root, '.ui-num').map(n => n.textContent).join('') === '1234', 'option numbers shown');
  h.destroy();
}
{
  const { h, log, root } = mount(SAMPLES.choice);
  click($(root, '.ui-opt[data-i="2"]'));
  click($(root, '.ui-opt[data-i="2"]'));
  ok(!!$(root, '.ui-ok') && log.mistakes === 0, 'second click on a selected option submits');
  h.destroy();
}
{
  const { h, log, root } = mount(SAMPLES.choice);
  key(document.body, 'Enter');
  ok(log.mistakes === 0 && /Pick an option/.test($(root, '.ui-fb').textContent), 'Enter with nothing chosen nudges, no mistake');
  ok($(root, '.ui-check').disabled, 'Check disabled until an option is chosen');
  h.destroy();
}

section('order');
{
  let identical = 0;
  for (let t = 0; t < 200; t++) {
    const { h, root } = mount({ kind: 'order', q: 'x', items: ['a', 'b', 'c'] });
    const shown = $$(root, '.ui-pool .ui-chip').map(c => c.textContent).join(',');
    if (shown === 'a,b,c') identical++;
    h.destroy();
  }
  ok(identical === 0, 'order chips never start in the correct order (' + identical + '/200)');
  const ch = SAMPLES.order;
  const { h, root } = mount(ch);
  ok($(root, '.ui-check').disabled, 'order: Check disabled until all placed');
  click($(root, '.ui-pool .ui-chip'));
  ok($$(root, '.ui-row .ui-chip').length === 1 && $(root, '.ui-row .ui-pos').textContent === '1', 'order: chip moves to answer row with its position');
  click($(root, '.ui-row .ui-chip'));
  ok($$(root, '.ui-row .ui-chip').length === 0 && $$(root, '.ui-pool .ui-chip').length === 4, 'order: tapping an answer chip removes it');
  h.destroy();
}

section('match');
{
  const ch = SAMPLES.match;
  const { h, root } = mount(ch);
  click($(root, '[data-l="0"]'));
  click($(root, '[data-r="0"]'));
  ok($(root, '[data-l="0"] .ui-badge').textContent === '1' && $(root, '[data-r="0"] .ui-badge').textContent === '1', 'match: both sides show the same badge');
  click($(root, '[data-r="0"]'));
  ok($(root, '[data-l="0"] .ui-badge').textContent === '' && !$(root, '[data-l="0"]').classList.contains('ui-paired'), 'match: tapping a paired item unpairs');
  // right first, then left
  click($(root, '[data-r="2"]'));
  click($(root, '[data-l="2"]'));
  ok($(root, '[data-l="2"]').classList.contains('ui-paired'), 'match: right-then-left also pairs');
  const rightTexts = $$(root, '[data-r]').map(b => b.dataset.r).join('');
  ok(rightTexts !== '0123', 'match: right column is shuffled');
  h.destroy();
}

section('bits');
{
  const { h, root } = mount(SAMPLES.bits);
  ok($$(root, '.ui-bit').length === 8, 'bits: 8 toggles');
  ok($$(root, '.ui-pv').map(x => x.textContent).join(',') === '128,64,32,16,8,4,2,1', 'bits: place values MSB first');
  click($$(root, '.ui-bit')[0]); click($$(root, '.ui-bit')[7]);
  ok($(root, '.ui-sum').textContent === '= 129', 'bits: live decimal total');
  h.destroy();
  const r2 = mount(Object.assign({}, SAMPLES.bits, { showSum: false, width: 4, target: 5 }));
  ok(!$(r2.root, '.ui-sum') && $$(r2.root, '.ui-bit').length === 4, 'bits: showSum:false hides total; width respected');
  r2.h.destroy();
}

section('input');
{
  const { h, root } = mount(SAMPLES.input);
  const inp = $(root, '.ui-input');
  ok(inp.getAttribute('autocomplete') === 'off' && inp.getAttribute('spellcheck') === 'false', 'input: autocomplete/spellcheck off');
  ok(inp.placeholder === 'e.g. 255.0.0.0', 'input: placeholder');
  ok(document.activeElement === inp, 'input: focused on mount');
  enter('input', root, SAMPLES.input, ' /24 ');
  key(inp, 'Enter');
  ok(!!$(root, '.ui-ok'), 'input: alternate answer form accepted via Enter');
  h.destroy();
}

section('sort');
{
  const ch = SAMPLES.sort;
  const { h, root } = mount(ch);
  click($(root, '[data-bucket="0"] .ui-bucket-h'));
  ok(/Pick a piece/.test($(root, '.ui-fb').textContent), 'sort: bucket without a piece nudges');
  click($(root, '[data-item="1"]'));
  ok($(root, '[data-item="1"]').getAttribute('aria-pressed') === 'true', 'sort: piece selected');
  click($(root, '[data-bucket="1"]'));
  ok(!!$(root, '[data-bucket="1"] [data-item="1"]'), 'sort: clicking bucket box moves the piece');
  click($(root, '[data-bucket="1"] [data-item="1"]'));
  ok(!!$(root, '.ui-pool [data-item="1"]'), 'sort: clicking a placed piece sends it back');
  ok($(root, '.ui-check').disabled, 'sort: Check disabled until all placed');
  h.destroy();
}

section('path');
{
  const ch = SAMPLES.path;
  const { h, root } = mount(ch);
  const node = id => $(root, '.ui-node[data-ni="' + ch.nodes.findIndex(n => n.id === id) + '"]');
  ok($$(root, '.ui-graph text').some(t => t.textContent === 'START') && $$(root, '.ui-graph text').some(t => t.textContent === 'GOAL'), 'path: from/to marked');
  ok($$(root, '.ui-graph text').some(t => t.textContent === '10'), 'path: edge costs shown');
  click(node('C'));
  ok(/No thread links/.test($(root, '.ui-fb').textContent) && !node('C').classList.contains('ui-on'), 'path: non-adjacent node rejected');
  click(node('B'));
  ok(node('B').classList.contains('ui-on') && /total cost 2/.test($(root, '.ui-route').textContent), 'path: running total');
  const undo = $$(root, '.ui-tools .ui-btn').find(b => b.textContent === 'Undo');
  click(undo);
  ok(!node('B').classList.contains('ui-on'), 'path: undo');
  key(node('B'), 'Enter');
  ok(node('B').classList.contains('ui-on'), 'path: keyboard Enter on a node');
  ok(!$(root, '.ui-ok'), 'path: Enter on a node does not submit');
  h.destroy();
  const hopCh = { kind: 'path', q: 'hops', from: 'a', to: 'c', nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 50, y: 50 }, { id: 'c', x: 100, y: 0 }], edges: [['a', 'b'], ['b', 'c']], why: 'w' };
  const hop = mount(hopCh);
  ok(!$$(hop.root, '.ui-graph text:not(.ui-step)').some(t => t.textContent === '1'), 'path: no cost labels when edges have no cost');
  enter('path', hop.root, hopCh, ['a', 'b', 'c']);
  ok(/2 hops/.test($(hop.root, '.ui-route').textContent), 'path: hop count shown');
  pressCheck(hop.root);
  ok(!!$(hop.root, '.ui-ok'), 'path: hop-count path solved');
  hop.h.destroy();
}

section('fields');
{
  const { h, root } = mount(SAMPLES.fields);
  const sels = $$(root, '.ui-select');
  ok(sels.length === 3 && sels.every(s => s.options[0].textContent === 'choose\u2026' && s.value === ''), 'fields: selects start on "choose…"');
  ok($$(root, '.ui-field-l').map(x => x.textContent).join('|') === 'Protocol|Destination port|Record type', 'fields: labels');
  h.destroy();
}

section('safety');
{
  const evil = '<img src=x onerror="window.__pwned=1">';
  const ch = { kind: 'choice', q: evil, options: [evil, 'b'], answer: 1, hint: evil, why: evil, d: { type: 'table', rows: [[evil, 'x'], ['a', 'b']] } };
  const { h, root } = mount(ch);
  ok($$(root, 'img').length === 0, 'text is escaped (no injected elements)');
  ok($(root, '.ui-q').textContent === evil, 'question rendered as text');
  click($(root, '.ui-hint-btn'));
  click($(root, '.ui-opt[data-i="1"]')); pressCheck(root);
  ok($$(root, 'img').length === 0, 'hint and why escaped');
  h.destroy();
  ok(!window.__pwned, 'no script ran');
}
{
  const startCount = docKeyListeners;
  const { h, log } = mount(SAMPLES.choice);
  ok(docKeyListeners === startCount + 1, 'one document key listener while mounted');
  h.destroy();
  h.destroy();
  ok(docKeyListeners === startCount, 'destroy removes the document key listener');
  key(document.body, '3'); key(document.body, '3'); key(document.body, 'Enter');
  ok(log.solved.length === 0 && log.mistakes === 0, 'no reaction after destroy');
}
{
  // two challenges mounted, Enter in an outside input must not check
  const other = document.createElement('input');
  document.body.appendChild(other);
  const { h, log } = mount(SAMPLES.choice);
  key(document.body, '3');
  key(other, 'Enter');
  ok(!document.querySelector('.ui-ok') && log.mistakes === 0, 'Enter typed in an outside input is ignored');
  h.destroy();
  other.remove();
}
{
  const { h, log, root } = mount({ kind: 'mystery', q: 'odd' });
  pressCheck(root); click($(root, '.ui-continue'));
  ok(log.solved.length === 1, 'unknown kind does not soft-lock the player');
  h.destroy();
}

// ---------- diagrams ----------
section('diagrams');
const parser = new window.DOMParser();
function parses(svg, label) {
  const doc = parser.parseFromString(svg, 'image/svg+xml');
  const bad = doc.getElementsByTagName('parsererror').length > 0;
  ok(!bad && doc.documentElement.nodeName === 'svg', label + ': parses as SVG');
  ok(/viewBox="0 0 400 \d+"/.test(svg) && /width="100%"/.test(svg), label + ': viewBox + width');
  return doc;
}
const KINDS = ['pc', 'router', 'switch', 'hub', 'server', 'cloud', 'jewel', 'attacker', 'firewall', 'phone', 'dns'];
const DIAGRAMS = {
  net: { type: 'net', nodes: KINDS.map((k, i) => ({ id: k, label: k + ' <&> "\'', kind: k, x: (i % 6) * 20, y: i < 6 ? 10 : 80 })),
    links: [['pc', 'router', 'eth0'], ['router', 'switch'], ['switch', 'server', '10.0.0.0/24'], ['attacker', 'firewall', 'blocked']],
    pulse: ['pc', 'router', 'switch', 'server'] },
  stack: { type: 'stack', layers: ['Application', 'Transport', 'Internet', 'Link'], highlight: 1 },
  seq: { type: 'seq', actors: ['Client', 'Server', 'DNS'], msgs: [[0, 1, 'SYN'], [1, 0, 'SYN-ACK'], [0, 1, 'ACK'], [0, 2, 'A? example.com'], [2, 2, 'lookup']] },
  bits: { type: 'bits', bits: '11000000', labels: true },
  table: { type: 'table', rows: [['Port', 'Service', 'Proto'], ['22', 'SSH', 'TCP'], ['53', 'DNS', 'UDP/TCP'], ['443', 'HTTPS & <TLS>', 'TCP']] },
  frame: { type: 'frame', parts: [['Dst MAC', '6B'], ['Src MAC', '6B'], ['Type', '2B'], ['Payload', '46–1500B'], ['FCS', '4B']] }
};
Object.keys(DIAGRAMS).forEach(t => {
  let svg = '';
  try { svg = svgDiagram(DIAGRAMS[t]); } catch (e) { ok(false, t + ': threw ' + e.message); }
  ok(typeof svg === 'string' && svg.length > 50, t + ': returns markup');
  const doc = parses(svg, t);
  const texts = Array.prototype.map.call(doc.getElementsByTagName('text'), x => x.textContent);
  if (t === 'net') {
    ok(doc.getElementsByTagName('animateMotion').length === 1, 'net: pulse uses animateMotion');
    ok(/repeatCount="indefinite"/.test(svg), 'net: pulse loops');
    ok(texts.indexOf('eth0') >= 0 && texts.indexOf('10.0.0.0/24') >= 0, 'net: link labels');
    ok(texts.some(x => x === 'pc <&> "\''), 'net: node labels escaped and intact');
    ok(/stroke-dasharray/.test(svg), 'net: attacker dashed outline');
    const glyphs = KINDS.map(k => svgDiagram({ type: 'net', nodes: [{ id: 'n', kind: k, x: 50, y: 50 }], links: [] }));
    ok(new Set(glyphs).size === KINDS.length, 'net: every node kind has its own glyph');
  }
  if (t === 'stack') {
    ok(texts.join('|') === 'Application|Transport|Internet|Link', 'stack: layers in order');
    ok(/class="ui-tp"/.test(svg), 'stack: highlighted layer inverted');
  }
  if (t === 'seq') {
    ok(texts.indexOf('Client') >= 0 && texts.indexOf('SYN-ACK') >= 0, 'seq: actors and messages labelled');
    ok(doc.getElementsByTagName('line').length >= 3 + 4, 'seq: lifelines and arrows');
  }
  if (t === 'bits') {
    ok(doc.getElementsByTagName('rect').length === 8, 'bits: 8 boxes');
    ok(['128', '64', '32', '16', '8', '4', '2', '1'].every(v => texts.indexOf(v) >= 0), 'bits: place values');
    ok((svg.match(/fill="currentColor" stroke/g) || []).length === 2, 'bits: two filled boxes for 11000000');
  }
  if (t === 'table') {
    const bold = Array.prototype.filter.call(doc.getElementsByTagName('text'), x => x.getAttribute('font-weight') === '700').map(x => x.textContent);
    ok(bold.join('|') === 'Port|Service|Proto', 'table: header row bold');
    ok(texts.some(x => x.indexOf('<TLS>') >= 0 || x.indexOf('HTTPS &') >= 0), 'table: escaped cell text survives');
  }
  if (t === 'frame') {
    ok(['Dst MAC', '6B', 'Payload', 'FCS', '4B'].every(v => texts.indexOf(v) >= 0), 'frame: field names and sizes');
  }
});
// edge cases
ok(svgDiagram(null) === '' && svgDiagram({ type: 'nope' }) === '', 'unknown diagram → empty string');
['net', 'stack', 'seq', 'bits', 'table', 'frame'].forEach(t => {
  let svg;
  try { svg = svgDiagram({ type: t }); } catch (e) { svg = null; }
  ok(svg === '' || (typeof svg === 'string' && parser.parseFromString(svg, 'image/svg+xml').getElementsByTagName('parsererror').length === 0),
    t + ': empty data does not throw');
});
parses(svgDiagram({ type: 'bits', bits: '11000000.10101000.00000001.00000001', labels: true }), 'bits 32');
parses(svgDiagram({ type: 'net', nodes: [{ id: 'a', label: 'Hi {name}', kind: 'pc', x: 0, y: 0 }, { id: 'b', kind: 'cloud', x: 100, y: 100 }], links: [['a', 'b'], ['a', 'zz']], pulse: ['a', 'b', 'zz'] }), 'net fmt');
ok(/Hi Asha/.test(svgDiagram({ type: 'net', nodes: [{ id: 'a', label: 'Hi {name}', kind: 'pc', x: 0, y: 0 }] })), 'diagram text goes through fmt');

// ---------- CSS rules from the brief ----------
section('css');
const classes = (UI_CSS.match(/\.[a-zA-Z][\w-]*/g) || []).map(c => c.slice(1));
ok(classes.length > 20 && classes.every(c => c.indexOf('ui-') === 0), 'every CSS class is prefixed ui- (' + classes.filter(c => c.indexOf('ui-') !== 0).join(',') + ')');
ok(!/#[0-9a-f]{3,6}\b|rgb|hsl/i.test(UI_CSS), 'CSS uses theme variables only (black & white)');
ok(/prefers-reduced-motion/.test(UI_CSS), 'CSS respects prefers-reduced-motion');
ok(/:focus-visible/.test(UI_CSS), 'CSS has visible focus');
ok(/min-height:44px/.test(UI_CSS) && /font-size:16px/.test(UI_CSS), 'CSS: 44px targets and 16px inputs');
ok(['--paper', '--ink', '--soft', '--line', '--fill', '--accent', '--font-display', '--font-body', '--font-mono'].every(v => UI_CSS.indexOf('var(' + v + ')') >= 0), 'CSS uses every theme variable');

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
