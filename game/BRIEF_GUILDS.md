# Brief for the level guilds

You are a level-design guild in a studio building NETWEAVER (first called Indrajāla), a black-and-white 3D adventure that takes
a player from zero networking knowledge to a junior network + security engineer who knows the real
tools. The client is a front-end engineer with an M.S. in Cybersecurity: they will notice any
technical mistake and any boring stretch. Six guilds compete; levels are scored by two review leads
(Accuracy & Learning, Game & Story) and the director. The best guild gets top billing in the credits.

Read `/home/user/netgame/SPEC.md` completely before writing. It defines the story bible, the
curriculum table (your levels' required concepts and tools), the file format, entity types,
challenge kinds, diagrams, and the quality bar. The engine is being written in parallel to that spec,
so use ONLY what the spec defines.

## Story through-line (so the acts join up)
- **Act I (1–10)**: the Dūta leaves the Still Well village and climbs. Ānvi explains the Net, Vritra's
  coil of silence at the summit, and that knots must be re-tied one by one. L4: Chhāyā first appears
  ("Let me carry your true-name for you, little messenger"). L5 ends with the first glimpse of the
  coil on the peak. L6–10: river lands, a tower of seven floors, ferries, a library, a monastery of
  monks who hand out gifts to newcomers. The Dūta grows from courier to apprentice weaver.
- **Act II (11–20)**: the middle realms are busy and noisy: a masked market, singing air, a
  guildhall of couriers, scroll courts, a hall of ciphers (gain Cipher Sight), a fortress (gain
  Ward), the toolsmiths' forge, listening stones, a hall of seals, the archive of whispers. Vritra's
  noise grows; Chhāyā keeps offering shortcuts. The Dūta becomes a weaver-guardian.
- **Act III (21–30)**: Vritra strikes openly (hall of mirrors). The Sky Council grants a sealed writ
  to test the realm's defences the way an attacker would (scouts' ridge, breach labyrinth), then the
  Dūta learns to defend: plague gardens (endpoints/malware), the watchtower (SOC). The oracle's loom
  reveals Chhāyā as Vritra's herald (L26). Clockwork courts (automation), cloud terraces, the burning
  archive (incident response), and the heart of the net (finale, L30).

## Your deliverable
Write your five files `levels/LNN.js` (exact names), one `GAME.registerLevel({...})` each, and make
`node /home/user/netgame/tools/validate.js levels/LNN.js` pass (✓, no ERROR; fix warnings unless you
have a good reason). Work in `/home/user/netgame`. Do not touch other guilds' files, the engine,
SPEC.md or the validator. If the validator seems wrong, say so in your final message instead.

Per level (minimum): 4–6 trials using at least 3 different entity kinds (station, courier, pads,
beacons, npc objective) and at least 3 different challenge kinds across the level; 2–4 NPCs with
distinct voices; at least one dilemma choice that moves harmony/vigilance and changes something
local; hazards where they make sense; 3–6 clues including hidden ones once Echo exists; 20–40 deco
pieces placed to create a recognisable place (paths, plazas, rooms with walls); a 3–5 lock vault
that feels like an escape room and REQUIRES combining clues with the level's lessons.
Accuracy first: every number, port, flag, command, record type, event ID must be real and correct.
Keep reading light: short lines, diagrams, learning by doing.

Layout tips: start near +z (south), vault near -z (north), trials spread between so the player
explores; use walls to make rooms/corridors; put hidden clues off the main path. Coordinates are
metres; the player walks 6 m/s. Keep at least 2.5 m between interactive things.

## Your final message (to the director)
Under 250 words: what each level teaches, its signature mechanic, the escape-room idea, any
cross-level flags you set or read, validator status, and anything you were unsure about.
