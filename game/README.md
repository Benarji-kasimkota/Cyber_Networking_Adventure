# Netweaver: The Jewel Net

A 3D browser adventure that teaches networking and cyber security from zero, in 31 levels across 4 acts, with an escape-room vault at the end of every level and four endings. The story ends at level 30; Act IV (level 31 on) carries on past the ending with new topics.

**Play:** open `dist/index.html` in a recent Chrome, Edge, Firefox or Safari (needs WebGL and an internet connection for three.js and fonts).

**Saves:** progress saves by itself, on this device and, when played on claude.ai, in a private save for your account. Continue on the title screen drops you back on the same level, at the spot where you stood.

**Theme:** Settings has Light, Dark and Match my device. Dark mode gives every level a night sky with glowing jewels.

**Name:** the game is called Netweaver. It was first called Indrajāla; saves made under the old name still load.

**Characters:** short, friendly names from many places (Mira the mentor, Nox the masked stranger, Hush the serpent of silence, Pip, Rosa, Kenzo, Noor, Kofi and more).

**Lessons:** a level can end with a short lesson: the idea in plain words, how it shows up in the real world, a hands-on try on your own computer, and interview questions you answer out loud, then compare with a strong answer and mark yourself. Your results stay with your save, and Satchel and Codex, Lessons, lets you replay any lesson for a level you have cleared. Level 1 has one so far; the rest follow one level at a time. A level adds one with an optional `lesson` block (see `levels/L01.js`), which `tools/validate.js` checks.

**Controls:** arrow keys or WASD to walk, Space to interact, Z/X or drag to turn the camera, Tab for satchel and Codex, C for the avatar studio, M to mute, H for help, Esc for the menu. Abilities unlock as you go: Shift Dash (L1), Q Echo (L2), T Trace (L6), R Cipher Sight (L15), E Ward (L16).

**Phones and tablets:** touch controls appear by themselves. Touch anywhere on the left side and slide to walk, press the big ◆ Act button (or tap the pink hint) to talk and interact, and use the ability buttons around it. Drag on the right side to turn the camera and pinch to zoom. The top-right buttons open the menu, satchel, avatar studio and sound. On a phone the game plays in landscape only: on Start it asks for full screen and turns sideways where the browser allows it (Android Chrome); on iPhone, or when that is refused, a "turn your phone" screen covers the game while the phone is upright. Add `?mobile=1` to the address to try the phone layout on a computer.

## Build and test
```
node tools/validate.js        # checks all level files
node tools/build.js           # writes dist/index.html
cd test && npm install        # jsdom + three for tests
node smoke.js first care caution both   # headless playthrough, all levels, every ending
node ui_test.js               # puzzle widgets
node ui_flow.js               # real UI path in jsdom
```

## Layout
- `levels/` level content (one file per level), `core.js` shared game logic
- `src/` renderer, world, puzzle widgets, sound, game flow, CSS
- `SPEC.md` level format and design spec
