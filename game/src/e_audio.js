// ===== E. Sound: Web Audio synthesis (temple bells, tanpura-style drone, chimes) =====
// Everything is synthesised live; no files. Audio starts only after a click or key press.
const AUDIO = { ctx: null, master: null, music: null, fx: null, verb: null, musicOn: false, timers: [], nodes: [], root: 146.83, streak: 0, pulse: null, duck: 1 };
const PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3, 4]; // Sa Re Ga Pa Dha (a Bhupali-like scale)

function audioInit() {
  if (HEADLESS) return;
  if (AUDIO.ctx) { if (AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx; try { ctx = new AC(); } catch (e) { return; }
  AUDIO.ctx = ctx;
  AUDIO.master = ctx.createGain(); AUDIO.master.connect(ctx.destination);
  AUDIO.music = ctx.createGain(); AUDIO.music.connect(AUDIO.master);
  AUDIO.fx = ctx.createGain(); AUDIO.fx.connect(AUDIO.master);
  // a long, soft hall made from decaying noise
  const len = ctx.sampleRate * 3.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  AUDIO.verb = ctx.createConvolver(); AUDIO.verb.buffer = ir;
  const vg = ctx.createGain(); vg.gain.value = 0.55; AUDIO.verb.connect(vg); vg.connect(AUDIO.master);
  applyVolumes();
  if (AUDIO.wantMusic) musicStart(AUDIO.wantMusic);
}
function applyVolumes() {
  if (!AUDIO.ctx) return;
  const st = (typeof S !== 'undefined' && S.settings) || {};
  const t = AUDIO.ctx.currentTime;
  AUDIO.master.gain.setTargetAtTime(st.muted ? 0 : (st.master != null ? st.master : 0.8), t, 0.05);
  AUDIO.music.gain.setTargetAtTime((st.music != null ? st.music : 0.5) * 0.55 * AUDIO.duck, t, 0.3);
  AUDIO.fx.gain.setTargetAtTime(st.sfx != null ? st.sfx : 0.8, t, 0.05);
  pulseUpdate();
}
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function voice(type, f, t, a, peak, dec, bus, send, detune) {
  const c = AUDIO.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
  env(g, t, a, peak, dec); o.connect(g); g.connect(bus || AUDIO.fx);
  if (send) { const s = c.createGain(); s.gain.value = send; g.connect(s); s.connect(AUDIO.verb); }
  o.start(t); o.stop(t + a + dec + 0.05);
  return o;
}
// temple bell: inharmonic partials, the low ones ring longest
function bell(f, vol, dur, bus, when) {
  const c = AUDIO.ctx; if (!c) return; const t = (when || c.currentTime) + 0.01;
  const P = [[0.56, 0.5, 1.0], [0.92, 0.7, 0.9], [1.19, 0.45, 0.75], [1.71, 0.35, 0.6], [2, 0.5, 0.55], [2.74, 0.25, 0.4], [3, 0.2, 0.35], [3.76, 0.14, 0.25], [4.07, 0.12, 0.2]];
  P.forEach(([r, a, d]) => {
    voice('sine', f * r, t, 0.004, (vol || 0.2) * a, (dur || 4) * d, bus, 0.35);
    if (r < 1.5) voice('sine', f * r * 1.003, t, 0.004, (vol || 0.2) * a * 0.5, (dur || 4) * d, bus, 0.3); // slow shimmer
  });
}
function chime(f, vol, when) {
  const c = AUDIO.ctx; if (!c) return; const t = (when || c.currentTime) + 0.01;
  voice('triangle', f, t, 0.005, vol || 0.18, 1.1, AUDIO.fx, 0.25);
  voice('sine', f * 2, t, 0.005, (vol || 0.18) * 0.35, 0.7, AUDIO.fx, 0.25);
  voice('sine', f * 3.01, t, 0.003, (vol || 0.18) * 0.12, 0.4, AUDIO.fx, 0.2);
}
function noiseBurst(dur, filt, f0, f1, vol, when) {
  const c = AUDIO.ctx; if (!c) return; const t = (when || c.currentTime) + 0.01;
  const b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = filt; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = 1.2;
  const g = c.createGain(); env(g, t, 0.02, vol, dur);
  s.connect(f); f.connect(g); g.connect(AUDIO.fx); s.start(t); s.stop(t + dur + 0.1);
}
function wood(f, vol) {
  const c = AUDIO.ctx; if (!c) return; const t = c.currentTime + 0.01;
  const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  env(g, t, 0.002, vol || 0.25, 0.16); o.connect(g); g.connect(AUDIO.fx); o.start(t); o.stop(t + 0.3);
}
const R = () => AUDIO.root * 2;
function sfx(name, arg) {
  if (!AUDIO.ctx) return;
  const c = AUDIO.ctx, t = c.currentTime, r = R();
  switch (name) {
    case 'click': wood(r * 2, 0.08); break;
    case 'good': { const k = Math.min(AUDIO.streak, PENTA.length - 3); chime(r * PENTA[k], 0.2); chime(r * PENTA[k + 2], 0.16, t + 0.11); break; }
    case 'bad': wood(r * 0.5, 0.2); noiseBurst(0.08, 'lowpass', 900, 300, 0.05); break;
    case 'hint': case 'clue': [0, 2, 4, 5].forEach((k, i) => chime(r * 2 * PENTA[k], 0.07, t + i * 0.07)); break;
    case 'pickup': chime(r * PENTA[2], 0.14); chime(r * PENTA[4], 0.14, t + 0.1); break;
    case 'deliver': [0, 2, 4].forEach((k, i) => chime(r * PENTA[k], 0.15, t + i * 0.1)); bell(r, 0.09, 3, AUDIO.fx, t + 0.3); break;
    case 'pad': wood(r * PENTA[(arg || 0) % PENTA.length], 0.18); break;
    case 'beacon': chime(r * PENTA[Math.min(PENTA.length - 1, arg || 0)], 0.16); break;
    case 'objective': [0, 2, 4, 7].forEach((k, i) => chime(r * PENTA[k], 0.15, t + i * 0.09)); break;
    case 'bell': bell(r * 0.5, 0.26, 5); break;
    case 'unlock': bell(r * 0.5, 0.3, 6); [4, 5, 7, 9].forEach((k, i) => chime(r * PENTA[k], 0.1, t + 0.4 + i * 0.12)); break;
    case 'level': bell(r * 0.5, 0.3, 7); bell(r * 0.75, 0.16, 6, AUDIO.fx, t + 0.6); [0, 2, 4, 5, 7, 9].forEach((k, i) => chime(r * PENTA[k], 0.1, t + 1.0 + i * 0.11)); break;
    case 'dash': noiseBurst(0.28, 'bandpass', 500, 2600, 0.12); break;
    case 'echo': { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1320, t); o.frequency.exponentialRampToValueAtTime(660, t + 0.5);
      env(g, t, 0.01, 0.14, 0.9); const s = c.createGain(); s.gain.value = 0.6; o.connect(g); g.connect(AUDIO.fx); g.connect(s); s.connect(AUDIO.verb); o.start(t); o.stop(t + 1); break; }
    case 'trace': [7, 5, 4, 2].forEach((k, i) => chime(r * PENTA[k], 0.06, t + i * 0.06)); break;
    case 'sight': voice('sine', r * 1.5, t, 0.2, 0.06, 1.2, AUDIO.fx, 0.5); voice('sine', r * 2.25, t, 0.3, 0.04, 1.2, AUDIO.fx, 0.5); break;
    case 'ward': voice('triangle', r, t, 0.05, 0.12, 0.8, AUDIO.fx, 0.4); voice('sine', r * 1.5, t, 0.05, 0.08, 0.9, AUDIO.fx, 0.4); break;
    case 'block': chime(r * 3, 0.08); break;
    case 'hit': { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
      env(g, t, 0.005, 0.3, 0.3); o.connect(g); g.connect(AUDIO.fx); o.start(t); o.stop(t + 0.4); noiseBurst(0.18, 'lowpass', 1400, 200, 0.12); break; }
    case 'lost': [5, 4, 2, 0].forEach((k, i) => chime(r * 0.5 * PENTA[k], 0.12, t + i * 0.16)); break;
    case 'open': bell(r * 0.75, 0.2, 4); break;
  }
}
// ---- music: tanpura-style plucks over a soft drone, with a slow generative melody ----
function pluck(f, t, vol) {
  const c = AUDIO.ctx;
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3;
  lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 3);
  env(g, t, 0.008, vol, 3.6);
  [0, 4, -3].forEach(d => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + 3.8); });
  lp.connect(g); g.connect(AUDIO.music);
  const s = c.createGain(); s.gain.value = 0.4; g.connect(s); s.connect(AUDIO.verb);
}
function musicStop() {
  AUDIO.timers.forEach(clearTimeout); AUDIO.timers = [];
  AUDIO.nodes.forEach(n => { try { n.stop(); } catch (e) { } }); AUDIO.nodes = [];
  AUDIO.musicOn = false;
}
function musicStart(L) {
  AUDIO.wantMusic = L;
  if (!AUDIO.ctx) return;
  musicStop();
  const act = L && L.id ? Math.ceil(L.id / 10) : 1;
  AUDIO.root = [146.83, 146.83, 164.81, 130.81, 174.61][act] || 146.83;
  const dark = L && L.theme === 'dark';
  const c = AUDIO.ctx, r = AUDIO.root, now = c.currentTime + 0.1;
  AUDIO.musicOn = true;
  // drone: Sa + Pa + Sa', breathing slowly
  [[r / 2, 0.05], [r * 0.75, 0.025], [r, 0.03]].forEach(([f, v], i) => {
    const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = i ? 'sine' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(v, now + 4);
    lfo.frequency.value = 0.07 + i * 0.03; lg.gain.value = v * 0.4; lfo.connect(lg); lg.connect(g.gain);
    o.connect(g); g.connect(AUDIO.music); o.start(now); lfo.start(now); AUDIO.nodes.push(o, lfo);
  });
  // tanpura cycle: Pa, Sa', Sa', Sa
  const beat = dark ? 1.45 : 1.2, cyc = [r * 0.75, r, r, r / 2];
  let k = 0;
  const loop = () => {
    if (!AUDIO.musicOn) return;
    pluck(cyc[k % 4], c.currentTime + 0.02, 0.05); k++;
    AUDIO.timers.push(setTimeout(loop, beat * 1000 * (k % 4 === 0 ? 1.6 : 1)));
  };
  AUDIO.timers.push(setTimeout(loop, 600));
  // melody: soft bell notes wandering up and down the scale
  let deg = 2;
  const mel = () => {
    if (!AUDIO.musicOn) return;
    deg = Math.max(0, Math.min(PENTA.length - 1, deg + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0]));
    const f = r * 2 * PENTA[deg];
    if (Math.random() < 0.8) bell(f, 0.035, 3.5, AUDIO.music);
    AUDIO.timers.push(setTimeout(mel, (dark ? 4200 : 3000) + Math.random() * 4000));
  };
  AUDIO.timers.push(setTimeout(mel, 2500));
}
// optional soft stereo pulse under puzzles (off by default; a calm texture, nothing more)
function pulseUpdate() {
  if (!AUDIO.ctx) return;
  const want = !!(S.settings && S.settings.pulse && AUDIO.inPuzzle);
  if (want && !AUDIO.pulse) {
    const c = AUDIO.ctx, g = c.createGain(); g.gain.value = 0.0001; g.connect(AUDIO.music);
    const mk = (f, pan) => { const o = c.createOscillator(), p = c.createStereoPanner ? c.createStereoPanner() : null; o.frequency.value = f; if (p) { p.pan.value = pan; o.connect(p); p.connect(g); } else o.connect(g); o.start(); return o; };
    AUDIO.pulse = { g, o: [mk(AUDIO.root, -1), mk(AUDIO.root + 5, 1)] };
    g.gain.setTargetAtTime(0.05, c.currentTime, 1.5);
  } else if (!want && AUDIO.pulse) {
    const p = AUDIO.pulse; AUDIO.pulse = null;
    p.g.gain.setTargetAtTime(0.0001, AUDIO.ctx.currentTime, 0.4);
    setTimeout(() => p.o.forEach(o => { try { o.stop(); } catch (e) { } }), 1500);
  }
}
function audioPuzzle(on) { AUDIO.inPuzzle = on; AUDIO.duck = on ? 0.6 : 1; applyVolumes(); }
