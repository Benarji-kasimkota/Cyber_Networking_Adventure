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
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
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
<div id="tpad" aria-hidden="true"><i></i></div>
<div id="tbtns"><button data-b="menu">Menu</button><button data-b="bag">Bag</button><button data-b="dash">Dash</button><button data-b="echo">Echo</button><button data-b="trace">Trace</button><button data-b="sight">Sight</button><button data-b="ward">Ward</button><button data-b="act">Act</button></div>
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
