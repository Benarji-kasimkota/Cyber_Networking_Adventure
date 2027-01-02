# Brief for the UI engineer: challenge widgets and diagrams

You write ONE file: `/home/user/netgame/src/c_ui.js`. It is concatenated into the game's single
IIFE together with other engine parts, so it must be plain browser JS (no imports/exports, no
libraries), and must only DEFINE things at top level (function declarations / const), never run code
on load. Read `/home/user/netgame/SPEC.md` sections 5.2 (challenge kinds) and 5.5 (diagrams), and
`/home/user/netgame/core.js` (CORE.check / CORE.solution / CORE.dijkstra / CORE.pathCost / CORE.fmt).

## Available in scope when your code runs
- `CORE` (global, from core.js), `S` (game state object; use `S.name` only via `fmt`),
- `fmt(text)` → string with `{name}` replaced, `sfx(name)` with name in `'click'|'good'|'bad'|'hint'`.

## You must define
1. `const UI_CSS = \`...\`` — all CSS for your widgets. Black & white only. Use these CSS variables
   (the engine defines them for light and dark worlds): `--paper` (card background), `--ink` (text,
   lines), `--soft` (secondary text), `--line` (hairlines), `--fill` (light fill/hover), `--accent`
   (same as ink; use for selected state, inverted chips: ink background + paper text). Fonts:
   `var(--font-display)` for headings, `var(--font-body)` for text, `var(--font-mono)` for code.
   Buttons ≥ 44px tall, visible `:focus-visible`, 16px inputs, no element wider than its container
   (works at 360px). Respect `prefers-reduced-motion`. Prefix every class with `ui-`.
2. `function svgDiagram(d)` → SVG markup string (viewBox about 0 0 400 200, width 100%, uses
   `currentColor` / CSS vars) for diagram types `net, stack, seq, bits, table, frame` exactly as the
   spec describes. `net`: node shapes by kind (pc = monitor, router = circle with arrows, switch =
   flat box with ports, hub, server = tall box, cloud, jewel = diamond, attacker = hooded/mask glyph
   with dashed outline, firewall = brick wall, phone, dns = book/labelled box), label under each node,
   link labels at midpoints, `pulse` animates a dot along the node chain with SMIL `animateMotion`
   (loop). `seq`: lifelines with arrows top-to-bottom, labels. `bits`: boxes with 1 filled / 0 empty,
   place values under when `labels`. `table`: header row bold. `frame`: horizontal strip of fields
   with name + size. `stack`: vertical layers, highlight inverted. Escape all text (`&<>"'`).
3. `function mountChallenge(el, ch, opts)` → `{ destroy() }`. Renders challenge `ch` into element
   `el`. `opts = { onSolved({mistakes, hinted}), onMistake(), canHint() → bool, useHint() }`.
   Layout: question `fmt(ch.q)` at top, `svgDiagram(ch.d)` if present, then the widget, then a
   feedback line and buttons: **Check** (also Enter), and **Hint** (only if `ch.hint`; label
   "Use a lotus seed for a hint"; enabled when `opts.canHint()`; on click call `opts.useHint()` then
   reveal the hint). After 2 wrong checks, reveal the hint for free (if any). Wrong check: short shake
   animation, "Not quite — try again." (vary the wording), `opts.onMistake()`, `sfx('bad')`. Correct
   (use `CORE.check(ch, answer)`): `sfx('good')`, lock the widget, show "Correct" + `fmt(ch.why)` and a
   **Continue** button (focus it; Enter works) that calls `opts.onSolved({mistakes, hinted})`.
   Widgets per kind:
   - `choice`: option buttons (keys 1–4 select); selecting then Check (or double-click/second press
     submits). Show option numbers.
   - `order`: shuffled chips (never already in correct order); click chips to append to an answer
     row; click an answer chip to remove it; Reset button. Check enabled when all placed.
   - `match`: left column and right column (right shuffled); click left then right to pair; paired
     items show a small matching number badge; click a paired item to unpair.
   - `bits`: `width` toggle buttons (MSB first) showing 1/0, place values beneath, live decimal total
     shown unless `ch.showSum === false`.
   - `input`: text input (16px, autocomplete off, spellcheck off), `placeholder`, Enter checks.
   - `sort`: item chips + bucket boxes; click item then bucket to move it there (also allow clicking a
     bucket's item to send it back). Check when all placed.
   - `path`: SVG graph from nodes/edges (x,y 0..100 scaled), edge cost labels when any edge has a
     cost; click nodes to build a path starting at `from` (only adjacent nodes accepted), highlight
     path, show running total; Undo + Reset. `from`/`to` marked.
   - `fields`: labelled `<select>`s (first option "choose…").
   Use `textContent`/escaping for all data. Clean up listeners in `destroy()`.

## Test it
Write `/home/user/netgame/test/ui_test.js` (Node, uses jsdom already installed in
`/home/user/netgame/test/node_modules`) that: builds a jsdom window, defines `CORE` (require
`../core.js`), `S`, `fmt`, `sfx`, evaluates `src/c_ui.js` in that window's scope, then for EVERY kind
mounts a sample challenge, solves it by simulating clicks/inputs from `CORE.solution`, presses Check
and asserts `onSolved` fires; also asserts a wrong answer calls `onMistake` and that the hint flow
works; and renders every diagram type without throwing (and checks the output parses as SVG).
Run it until it passes: `cd /home/user/netgame/test && node ui_test.js`.

Final message (under 200 words): what you built, test results, any limits.
