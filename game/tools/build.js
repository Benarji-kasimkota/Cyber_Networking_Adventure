// Build dist/index.html: one self-contained page (three.js from cdnjs, Google Fonts).
// node tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const levels = fs.readdirSync(path.join(root, 'levels')).filter(f => /^L\d+\.js$/.test(f)).sort();
const parts = ['a_render', 'b_world', 'c_ui', 'e_audio', 'd_flow'].map(n => `// ---- src/${n}.js ----\n` + rd(`src/${n}.js`));
const noClose = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); // neither may appear raw inside <script>
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Netweaver: The Jewel Net</title>
<meta name="claude:search" content="Netweaver is a 3D adventure game that teaches networking and cyber security from zero across 30 levels. Walk a colourful world of the Jewel Net, learn packets, IP, routing, DNS, TLS, firewalls, SIEM, pentesting and incident response, and solve an escape room at the end of every level. Choices shape one of four endings.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="screen-orientation" content="landscape"><meta name="x5-orientation" content="landscape"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#1d1a39">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
${rd('src/shell.css')}
</style>
<style id="ui-css"></style>
</head>
<body>
<canvas id="c" tabindex="0" aria-label="Game world"></canvas>
<div id="loading">Weaving the Net…</div>
<div class="hud" id="hud-level"></div><div class="hud" id="hud-stats"></div><div class="hud" id="hud-abil"></div>
<div id="prompt" aria-live="polite"></div><div id="toasts" aria-live="polite"></div><div id="flash"></div>
<div id="dlg" role="dialog" aria-live="polite"></div>
<div id="overlays"></div>
<div id="tzone" aria-hidden="true"></div>
<div id="tpad" aria-hidden="true"><i></i></div>
<div id="tbtns"><button data-b="act" aria-label="Act"><b>◆</b><span>Act</span></button><button data-b="dash">Dash</button><button data-b="echo">Echo</button><button data-b="trace">Trace</button><button data-b="sight">Sight</button><button data-b="ward">Ward</button></div>
<div id="ttop"><button data-b="menu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><button data-b="bag" aria-label="Satchel and Codex"><svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg></button><button data-b="ava" aria-label="Avatar studio"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></button><button data-b="mute" aria-label="Sound on or off"><svg viewBox="0 0 24 24"><path d="M4 10h4l5-4v12l-5-4H4z"/><path class="w" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="m" d="M16 9l5 6M21 9l-5 6"/></svg></button></div>
<div id="rotate" role="dialog" aria-live="polite"><div class="rot-in"><div class="rot-phone"><i></i></div><h2>Turn your phone sideways</h2><p>Netweaver plays in landscape.</p><button class="btn primary" id="rot-go">Play in landscape</button><p class="small rot-tip">If the screen does not turn, switch off rotation lock (Portrait Orientation Lock) in your phone's quick settings.</p></div></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
${noClose(rd('core.js'))}
window.GAME = { _queue: [], registerLevel(L) { this._queue.push(L); } };
${levels.map(f => noClose(rd('levels/' + f))).join('\n')}
(function () {
'use strict';
${noClose(parts.join('\n'))}
document.getElementById('ui-css').textContent = UI_CSS;
})();
</script>
</body>
</html>
`;
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'dist/index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB,', levels.length, 'levels');
