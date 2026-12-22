// INDRAJĀLA — Level 2: The Echo Caves  (Guild of the Conch)
// Teaches: bits & bytes, place values, binary<->decimal, hex, bandwidth vs latency, copper/fibre/radio. Unlocks Echo.
GAME.registerLevel({
  id: 2,
  title: 'The Echo Caves',
  realm: 'The Echo Caves',
  concept: 'Bits, bytes, binary, hex and signals',
  designer: 'Guild of the Conch',
  theme: 'dark',
  size: [60, 64],
  start: [0, 27],
  unlock: 'echo',

  intro: [
    { s: 'Ānvi', t: 'The Echo Caves. Mind your head, {name}. Down here the jewels speak only in light and dark.' },
    { s: 'Ānvi', t: 'Lit or dark. One or zero. That is all a computer ever says, billions of times a second.' },
    { s: 'Ānvi', t: 'Vritra\'s silence soaked deep into this rock. The crystals sleep, and the miners can\'t read their own numbers.' },
    { s: 'Ānvi', t: 'So I\'ve woken a gift in you. Press Q to ECHO: your call bounces off the dark and reveals what hides nearby.' },
    { s: 'Ānvi', t: 'Find Dhvani, the echo-spirit, near the entrance. She will... repeat herself. A lot.' }
  ],

  outro: [
    { s: 'Ānvi', t: 'Light, dark, light. You can read the cave\'s tongue now: binary. And hex, the weaver\'s shorthand.' },
    { if: 'l02_waited',
      then: [{ s: 'Lohit', t: 'Glass goes in at the new moon. The deep crew says thanks for not stranding them.' }],
      else: [{ s: 'Lohit', t: 'Glass is live! Thousands of voices! The deep crew made it up at dawn. A bit grumpy. Mostly impressed.' }] },
    { s: 'Dhvani', t: 'Goodbye, little echo... echo... I mean it... it...' },
    { s: 'Ānvi', t: 'Next, the Weavers\' Bazaar. Many networks, many shapes. Try not to buy anything.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'dhvani', model: 'spirit', label: 'Dhvani, echo-spirit', x: -6, z: 22,
      talk: [
        { s: 'Dhvani', t: 'Welcome, welcome... come... come...' },
        { s: 'Dhvani', t: 'I am Dhvani. I live in the echo. You call, I answer. That\'s how you find things down here... here...' },
        { s: 'Dhvani', t: 'Press Q to send an Echo. Anything hidden within twelve paces answers you. Like the real "ping" tool... ping...' },
        { s: 'Dhvani', t: 'Four crystals sleep in these caves, far apart. Echo, find them, touch them. Wake them all... all...' }
      ],
      again: [{ s: 'Dhvani', t: 'Q... Q... sorry. Habit... habit... The crystals hide in the far corners... corners...' }] },

    { type: 'npc', id: 'shuka', model: 'scribe', label: 'Shuka the counter', x: 20, z: 3,
      talk: [
        { s: 'Shuka', t: 'Don\'t stare. Yes, eight fingers on each hand. Sixteen in all. So naturally I count in sixteens.' },
        { s: 'Shuka', t: 'Ten is A. Eleven is B. Fifteen is F. Sixteen? That\'s "10". Obviously.' },
        { s: 'Shuka', t: 'I dropped my ledger somewhere in the deep dark, north and east. The door code is in it. Echo around.' },
        { s: 'Shuka', t: 'Here, my chalk note. People keep mixing up their b\'s. It makes me itch.' },
        { give: 'shuka_note' }
      ],
      again: [{ s: 'Shuka', t: 'Every hex digit is four bits. Four! Like... a quarter of my fingers. Never mind.' }] },

    { type: 'npc', id: 'lohit', model: 'guard', label: 'Lohit, lamp-miner', x: -20, z: 1,
      talk: [
        { s: 'Lohit', t: 'Lohit. Lamp-miner. I talk to the village through that copper pipe. Ten voices at once, on a good day.' },
        { s: 'Lohit', t: 'Found a glass thread in the rock. Fibre, the weavers call it. Thousands of voices, kilometres long.' },
        { s: 'Lohit', t: 'But splicing it in means cutting the copper for one night. The deep crew below couldn\'t call up till dawn.' },
        { choice: { prompt: 'Lohit: "Splice the glass in now, or wait until the deep crew comes up?"', options: [
          { text: 'Wait for a planned quiet window.', vigilance: 1, seeds: 1, set: { l02_waited: true },
            reply: [{ s: 'Lohit', t: 'Patient. Real network folk call that a maintenance window: plan the outage, warn people. Take a seed.' }] },
          { text: 'Splice now. I\'ll run their messages by hand.', harmony: 1, set: { l02_runner: true },
            reply: [{ s: 'Lohit', t: 'Ha! A human cable. The deep crew will sing about you. Badly, but loudly.' }] }
        ] } }
      ],
      again: [
        { if: 'l02_waited',
          then: [{ s: 'Lohit', t: 'Window\'s booked for the new moon. Everybody warned. Proper.' }],
          else: [{ s: 'Lohit', t: 'Copper\'s cut, glass is in. Fastest pipe on Meru, and I\'ve got the blisters to prove it.' }] }
      ] },

    // ---------- trials ----------
    { type: 'station', id: 'glimmer', model: 'crystal', label: 'The glimmer stone', x: 0, z: 18,
      objective: 'Read the glimmer stone: bits & bytes',
      teach: [
        { t: 'A crystal is either lit or dark. That is a BIT: 1 or 0. Every photo, song and message is only bits.',
          d: { type: 'bits', bits: '10110010' } },
        { t: '8 bits make a BYTE. Small b = bit, big B = Byte. Speeds are in Mbps (bits per second); file sizes in MB (bytes).' },
        { t: 'Each place is worth double the one to its right: 128 64 32 16 8 4 2 1. Light 128 and 64 and you get 192.',
          d: { type: 'bits', bits: '11000000', labels: true } }
      ],
      challenge: { kind: 'choice', q: 'A byte is 8 bits. How many different light-and-dark patterns can one byte show?',
        options: ['8', '16', '255', '256'], answer: 3,
        hint: 'One bit: 2 patterns. Two bits: 4. Each extra bit doubles it.',
        why: '2×2×2×2×2×2×2×2 = 256 patterns, so one byte holds the numbers 0 to 255. (255 is the biggest; 256 is the count.)' },
      learn: { title: 'Bit & byte', text: 'A bit is one 0 or 1. 8 bits = 1 byte = 256 patterns (0–255). Network speeds use bits per second (Mbps, small b); file sizes use bytes (MB, big B). 1 byte = 8 bits.' } },

    { type: 'pads', id: 'bit_floor', label: 'Floor of eight lights', x: 0, z: 9,
      values: [128, 64, 32, 16, 8, 4, 2, 1], target: 77,
      prompt: 'Light the plates whose values add up to 77. Step on a plate to toggle it.',
      objective: 'Write 77 in light on the bit floor',
      learn: { title: 'Binary place values', text: 'In binary each place is worth double the one to its right: 128, 64, 32, 16, 8, 4, 2, 1. Lit = 1, dark = 0. 77 = 64 + 8 + 4 + 1 = 0100 1101. Eight places can reach 255.' } },

    { type: 'beacons', id: 'echo_crystals', label: 'Sleeping crystals', hidden: 'echo', shape: 'mesh',
      points: [[-25, 24], [25, 21], [-24, -15], [24, -15]],
      prompt: 'Press Q to Echo. Hidden crystals answer the ping. Find all four in the far corners and touch them.',
      objective: 'Echo and wake the four sleeping crystals',
      learn: { title: 'Echo = ping', text: 'Your Echo is the real "ping" tool: send a small ICMP echo request, and anything alive sends back an echo reply. Engineers ping to ask "are you there?" and to measure the round-trip time in ms.' } },

    { type: 'station', id: 'shuka_abacus', model: 'altar', label: 'Shuka\'s sixteen-bead abacus', x: 20, z: -4,
      objective: 'Learn Shuka\'s sixteen-count: hex',
      teach: [
        { t: 'Long rows of bits are hard to read. HEX counts to sixteen: 0–9, then A B C D E F (A = 10 … F = 15).',
          d: { type: 'table', rows: [['Binary', 'Hex', 'Decimal'], ['0000', '0', '0'], ['1001', '9', '9'], ['1010', 'A', '10'], ['1111', 'F', '15']] } },
        { t: 'One hex digit = exactly 4 bits. So one byte = 2 hex digits: 1100 0000 = C0. You\'ll see hex in true-names soon.',
          d: { type: 'bits', bits: '11000000' } }
      ],
      challenge: { kind: 'match', q: 'Match each 4-bit group to its hex digit. (Read each group with values 8 4 2 1.)',
        pairs: [['1010', 'A'], ['1111', 'F'], ['0111', '7'], ['1100', 'C'], ['1011', 'B']],
        hint: '1100 = 8 + 4 = 12. And 12 in hex is C.',
        why: 'Each 4-bit group is one hex digit: 1011 = 8+2+1 = 11 = B. Two hex digits describe a whole byte.' },
      learn: { title: 'Hexadecimal', text: 'Hex is base 16: 0–9 then A–F (A = 10, F = 15). One hex digit = 4 bits (a nibble), so one byte = two hex digits: 1001 1010 = 9A. Engineers use hex for MAC addresses, IPv6 and memory dumps.' } },

    { type: 'station', id: 'lohit_pipes', model: 'cable', label: 'Three speaking pipes', x: -20, z: -6,
      objective: 'Learn how bits travel: three pipes',
      teach: [
        { t: 'Bits must travel as something physical. Copper wire: electrical pulses. Fibre: flashes of light in glass. Radio: invisible waves.' },
        { t: 'Copper is cheap; an Ethernet run is up to 100 m. Fibre runs for kilometres and ignores electrical noise. Radio needs no wire, but walls weaken it.' }
      ],
      challenge: { kind: 'sort', q: 'Lohit\'s crates got mixed up. Which carrier does each describe?',
        buckets: ['Copper', 'Fibre', 'Radio'],
        items: [['Electrical pulses in a metal wire', 0], ['Ethernet cable from desk to wall', 0],
                ['Flashes of light inside glass', 1], ['Undersea cable between continents', 1],
                ['Ignores electrical noise, runs many km', 1],
                ['Waves through the air', 2], ['Wi-Fi and Bluetooth', 2], ['Your phone\'s 5G signal', 2]],
        why: 'Same bits, three carriers: voltage on copper, light in glass, radio waves in air. Engineers choose by distance, cost, speed and noise.' },
      learn: { title: 'Signals & media', text: 'Bits travel as electrical pulses on copper (Ethernet, up to 100 m per run), as light in fibre-optic glass (kilometres, immune to electrical noise), or as radio waves (Wi-Fi, Bluetooth, 4G/5G: no wires, but walls and interference hurt).' } },

    { type: 'station', id: 'two_tunnels', model: 'arch', label: 'The two tunnels', x: 0, z: -10,
      objective: 'Choose the right tunnel: bandwidth vs latency',
      teach: [
        { t: 'BANDWIDTH is how much can flow each second: the tunnel\'s WIDTH. Measured in bits per second (Mbps, Gbps).' },
        { t: 'LATENCY is how long data takes to arrive: the tunnel\'s LENGTH. Measured in milliseconds. Ping shows it as round-trip time.' },
        { t: 'A satellite link can be wide (lots of Mbps) yet slow to answer (about 600 ms round trip). Wide is not the same as quick.' }
      ],
      challenge: { kind: 'fields', q: 'Tunnel A: 100 Mbps, 600 ms. Tunnel B: 20 Mbps, 15 ms. Pick the better tunnel for each job.',
        fields: [
          { label: 'Online game (needs instant replies)', options: ['Tunnel A', 'Tunnel B'], answer: 1 },
          { label: 'Download a 50 GB film overnight', options: ['Tunnel A', 'Tunnel B'], answer: 0 },
          { label: 'Video call with Grandma', options: ['Tunnel A', 'Tunnel B'], answer: 1 } ],
        hint: 'Who cares about delay? Who cares about volume? A video call needs only a few Mbps.',
        why: 'Quick replies need low latency (B). Bulk data needs bandwidth (A). A call uses a few Mbps but hates delay, so B wins.' },
      learn: { title: 'Bandwidth vs latency', text: 'Bandwidth = how much data per second (pipe width, Mbps). Latency = how long data takes to arrive (pipe length, ms). A satellite link can be wide but laggy. Games want low latency; downloads want bandwidth.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'shuka_note', virtual: true, title: 'Shuka\'s chalk note',
      text: 'Small b = bit. Big B = Byte. One Byte is 8 bits. People who mix them up deserve slow downloads. — S.' },
    { type: 'clue', id: 'hex_ledger', model: 'scroll', label: 'Shuka\'s lost ledger', x: 26, z: -27, hidden: 'echo',
      title: 'Shuka\'s lost ledger', text: 'Page 10 (that\'s sixteen to you): "The cave door\'s number is 9A, written in hex. Set it in light, eight crystals wide."' },
    { type: 'clue', id: 'miners_tally', model: 'scroll', label: 'Scratches on the wall', x: -26, z: 9, hidden: 'echo',
      title: 'Deep crew\'s tally', text: 'Crates of salt brought up, scratched in light and dark: ○●●○ ○●○○  (● = lit, ○ = dark)' },
    { type: 'clue', id: 'tunnel_race', model: 'scroll', label: 'Chalk race results', x: 5.5, z: -7,
      title: 'Chalk race results', text: 'NORTH tunnel: first word arrived after 5 ms; the whole scroll after 8 s. EAST tunnel: first word after 40 ms; the whole scroll after 2 s.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'bat_noise', kind: 'noise', path: [[-11, 4], [11, 4]], speed: 2.4, radius: 0.8 },
    { type: 'hazard', id: 'drip_flood', kind: 'flood', path: [[-9, -15.5], [9, -15.5]], speed: 3, radius: 1 },
    { type: 'hazard', id: 'west_noise', kind: 'noise', path: [[-27, -10], [-15, -10]], speed: 2, radius: 0.8, chase: 5 },

    // ---------- signs ----------
    { type: 'sign', id: 'floor_sign', model: 'banner', label: 'Miner\'s sign', x: -12, z: 9,
      text: 'BIT FLOOR. Plates, left to right: 128 64 32 16 8 4 2 1. Lit plates add up. Step on one to flip it. — the deep crew' },

    // ---------- walls (cave chambers) ----------
    { type: 'wall', from: [-30, 14], to: [-4, 14], h: 2.5 },
    { type: 'wall', from: [4, 14], to: [30, 14], h: 2.5 },
    { type: 'wall', from: [-12, 14], to: [-12, 5], h: 2.5 },
    { type: 'wall', from: [-12, -5], to: [-12, -18], h: 2.5 },
    { type: 'wall', from: [12, 14], to: [12, 7], h: 2.5 },
    { type: 'wall', from: [12, -3], to: [12, -18], h: 2.5 },
    { type: 'wall', from: [-30, -21], to: [-4, -21], h: 2.5 },
    { type: 'wall', from: [4, -21], to: [30, -21], h: 2.5 },

    // ---------- deco ----------
    { type: 'deco', model: 'rock', x: -3, z: 29 }, { type: 'deco', model: 'rock', x: 4, z: 29.5, scale: 1.3 },
    { type: 'deco', model: 'crystal', x: -12, z: 26 }, { type: 'deco', model: 'crystal', x: 12, z: 25, scale: 1.2 },
    { type: 'deco', model: 'rock', x: -18, z: 19 }, { type: 'deco', model: 'rock', x: 18, z: 17 },
    { type: 'deco', model: 'lamp', x: -3, z: 15.5 }, { type: 'deco', model: 'lamp', x: 3, z: 15.5 },
    { type: 'deco', model: 'pillar', x: -7, z: 2 }, { type: 'deco', model: 'pillar', x: 7, z: 2 },
    { type: 'deco', model: 'cart', x: -16, z: 6 }, { type: 'deco', model: 'wheel', x: -26, z: 2 },
    { type: 'deco', model: 'cable', x: -16, z: -4 }, { type: 'deco', model: 'pot', x: -24, z: -4 },
    { type: 'deco', model: 'crystal', x: -28, z: -18, scale: 0.8 },
    { type: 'deco', model: 'bookstack', x: 16, z: 0 }, { type: 'deco', model: 'bookstack', x: 24, z: -2 },
    { type: 'deco', model: 'crystal', x: 27, z: 6 }, { type: 'deco', model: 'rock', x: 16, z: -14 },
    { type: 'deco', model: 'ruin', x: -6, z: -4 }, { type: 'deco', model: 'ruin', x: 7, z: -3, rot: 1.2 },
    { type: 'deco', model: 'arch', x: -5, z: -13 }, { type: 'deco', model: 'arch', x: 5, z: -13 },
    { type: 'deco', model: 'statue', x: -8, z: -27 }, { type: 'deco', model: 'statue', x: 8, z: -27 },
    { type: 'deco', model: 'crystal', x: -18, z: -28 }, { type: 'deco', model: 'crystal', x: 18, z: -28, scale: 1.3 },
    { type: 'deco', model: 'pillar', x: -3.5, z: -23 }, { type: 'deco', model: 'pillar', x: 3.5, z: -23 }
  ],

  vault: {
    x: 0, z: -27, title: 'The Door of Light and Dark',
    intro: [
      { s: 'Ānvi', t: 'The cave door. It speaks in bits, of course. Four locks.' },
      { s: 'Dhvani', t: 'Did you echo every corner? Every corner... corner...' }
    ],
    locks: [
      { name: 'The Ledger Lock', clues: ['hex_ledger'],
        challenge: { kind: 'bits', q: 'Shuka\'s ledger gives the door number in hex. Set the 8 crystals to match it.', target: 154, width: 8,
          hint: 'Split it: 9 is one 4-bit group, A is the next. 9 = 1001, A = 1010.',
          why: 'Each hex digit is exactly 4 bits: 9 = 1001, A = 1010. So 9A = 1001 1010 = 128+16+8+2 = 154.' } },
      { name: 'The Tally Lock', clues: ['miners_tally'],
        challenge: { kind: 'input', q: 'How many crates did the deep crew bring up? Write their light-and-dark tally as an ordinary number.',
          answers: ['100', 'onehundred'], placeholder: 'a number',
          hint: 'Lit = 1, dark = 0. Then add the place values (128 64 32 16 8 4 2 1) of the lit ones.',
          why: '0110 0100 = 64 + 32 + 4 = 100. Lit places add their value; dark places add nothing.' } },
      { name: 'The Race Lock', clues: ['tunnel_race'],
        challenge: { kind: 'choice', q: 'From the chalk race results: which tunnel has lower LATENCY, and which has higher BANDWIDTH?',
          options: ['North: lower latency. East: higher bandwidth.', 'East: lower latency. North: higher bandwidth.',
                    'North wins both.', 'East wins both.'], answer: 0,
          hint: 'Latency = how soon the FIRST word arrives. Bandwidth = how fast the WHOLE load flows.',
          why: 'North\'s first word came sooner (5 ms): lower latency. East moved the whole scroll faster: more bandwidth. Two different things!' } },
      { name: 'The Byte Lock', clues: ['shuka_note'],
        challenge: { kind: 'input', q: 'The cave link runs at 100 Mbps. Shuka\'s scroll is 100 MB. Ignoring overhead, how many seconds to send it?',
          answers: ['8', '8s', '8sec', '8secs', '8seconds', 'eight'], placeholder: 'seconds',
          hint: 'Big B is a Byte, small b is a bit. Turn the megabytes into megabits first.',
          why: '100 MB × 8 = 800 megabits. 800 Mb ÷ 100 Mb per second = 8 seconds. Mind the b!' } }
    ]
  }
});
