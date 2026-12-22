// INDRAJĀLA — Level 3: The Weavers' Bazaar  (Guild of the Conch)
// Teaches: topologies (bus/star/ring/mesh, SPOF, redundancy), PAN/LAN/MAN/WAN/Internet, media, client-server vs P2P.
GAME.registerLevel({
  id: 3,
  title: 'The Weavers\' Bazaar',
  realm: 'The Weavers\' Bazaar',
  concept: 'Shapes and sizes of networks',
  designer: 'Guild of the Conch',
  theme: 'light',
  size: [64, 60],
  start: [0, 25],
  unlock: null,

  intro: [
    { s: 'Ānvi', t: 'The Weavers\' Bazaar! Every stall is tied to others by thread. HOW you tie them matters more than you\'d think.' },
    { s: 'Ānvi', t: 'The shape of a network is its TOPOLOGY. Some shapes shrug off a cut thread. Others collapse like wet paper.' },
    { s: 'Ānvi', t: 'This bazaar has three rows, each tied a different way. South, East and North. Go and look.' },
    { s: 'Ānvi', t: 'Vritra\'s wisps love crowds. And the bazaar hides things in plain noise: press Q to Echo now and then.' },
    { s: 'Ānvi', t: 'Madam Jaali runs this place. Be polite. Be VERY polite.' }
  ],

  outro: [
    { s: 'Jaali', t: 'Threads humming, stalls selling. Tolerable work, messenger. I may even stop charging you for air.' },
    { if: 'l03_backup',
      then: [{ s: 'Jaali', t: 'And the Dye House backup thread already saved me from one cut. Don\'t tell anyone I said that.' }],
      else: [{ s: 'Jaali', t: 'The dyers ride my star for free now. They sent me a scarf. Hmph. It is a very nice scarf.' }] },
    { s: 'Ānvi', t: 'Bus, star, ring, mesh. PAN to WAN. You\'ve seen the shapes of the Net. Next: the jewels\' true-names.' },
    { s: 'Ānvi', t: 'The Gatehouse is ahead. Someone there has been asking about you, {name}. I don\'t like it.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'jaali', model: 'merchant', label: 'Madam Jaali', x: -4, z: 8,
      talk: [
        { s: 'Jaali', t: 'Madam Jaali, head of the Weavers\' Guild. Every thread in this bazaar passes through my ledger. Every one.' },
        { s: 'Jaali', t: 'Vritra\'s silence is bad for business. Silent stalls sell nothing. You will fix it. I will... supervise.' },
        { s: 'Jaali', t: 'Now, coin. Mesh threads are expensive. I want to cut the Dye House\'s extra threads and run it through my centre.' },
        { choice: { prompt: 'Jaali: "Cheaper! One thread, through my loom. Agreed?"', options: [
          { text: 'Keep one backup thread to the Dye House.', vigilance: 1, set: { l03_backup: true },
            reply: [{ s: 'Jaali', t: 'Redundancy costs coin... but a dead Dye House costs more. Fine. One backup.' }] },
          { text: 'Cut it, but let the dyers use your centre free.', harmony: 1, seeds: 1, set: { l03_free_dyers: true },
            reply: [{ s: 'Jaali', t: 'Free? You\'ll bankrupt me with kindness. Very well. The dyers ride my star for nothing.' },
                    { s: 'Ānvi', t: 'Generous. Just remember: everything now hangs on Jaali\'s loom. One centre, one weakness.' }] }
        ] } },
        { s: 'Jaali', t: 'Here. My ledger page for the North Row. Don\'t lose it, it\'s worth more than you are.' },
        { give: 'bazaar_ledger' }
      ],
      again: [{ s: 'Jaali', t: 'Shapes, messenger. Learn the shapes on my pattern board and you\'ll understand my bazaar.' }] },

    { type: 'npc', id: 'rangu', model: 'child', label: 'Rangu the thread-runner', x: -6, z: 19,
      talk: [
        { s: 'Rangu', t: 'I\'m Rangu! I run threads between stalls. Fastest runner in the bazaar. Well. Second fastest, since you came.' },
        { s: 'Rangu', t: 'Take my kite pattern to old Taana in the North Row? He sends me his, I send him mine. Straight swap!' },
        { s: 'Rangu', t: 'No warehouse in the middle, no Jaali taking a cut. Grown-ups call that "peer-to-peer". I call it "free".' }
      ],
      again: [{ s: 'Rangu', t: 'Taana\'s up in the North Row, by his ring of lamps. Dash! Mind the noisy crowd.' }] },

    { type: 'npc', id: 'taana', model: 'elder', label: 'Old Taana, ring-weaver', x: -9, z: -15,
      talk: [
        { s: 'Taana', t: 'Ah. A thread that walks. As my grandmother said: a ring is only as strong as its laziest knot.' },
        { s: 'Taana', t: 'My lamps make a ring. Each passes the light to the next, round and round. Skip one and the ring forgets.' },
        { s: 'Taana', t: 'Light them in order, if your legs are young. And if young Rangu sent a pattern, I\'ll take it. We swap, he and I.' }
      ],
      again: [{ s: 'Taana', t: 'As my grandmother also said: two who share directly need no middle-man. She disliked Jaali\'s mother.' }] },

    // ---------- trials ----------
    { type: 'station', id: 'topology_board', model: 'loom', label: 'Jaali\'s pattern board', x: 3, z: 4,
      objective: 'Learn the four shapes on the pattern board',
      teach: [
        { t: 'BUS: one shared cable, every stall taps in. Cheap! But one break splits everybody, and they all share the line.',
          d: { type: 'net', nodes: [
            { id: 'a', label: 'A', x: 10, y: 50, kind: 'pc' }, { id: 'b', label: 'B', x: 37, y: 50, kind: 'pc' },
            { id: 'c', label: 'C', x: 63, y: 50, kind: 'pc' }, { id: 'd', label: 'D', x: 90, y: 50, kind: 'pc' } ],
            links: [['a', 'b', 'shared cable'], ['b', 'c'], ['c', 'd']], pulse: ['a', 'b', 'c', 'd'] } },
        { t: 'STAR: each stall has its own link to a central switch. One cut silences one stall. But if the CENTRE dies, all go quiet.',
          d: { type: 'net', nodes: [
            { id: 'h', label: 'Switch', x: 50, y: 50, kind: 'switch' }, { id: 'a', label: 'A', x: 15, y: 20, kind: 'pc' },
            { id: 'b', label: 'B', x: 85, y: 20, kind: 'pc' }, { id: 'c', label: 'C', x: 15, y: 82, kind: 'pc' }, { id: 'd', label: 'D', x: 85, y: 82, kind: 'pc' } ],
            links: [['a', 'h'], ['b', 'h'], ['c', 'h'], ['d', 'h']], pulse: ['a', 'h', 'd'] } },
        { t: 'RING: each passes to the next in a loop. MESH: many links, many roads; tough but costly. The Internet\'s core is a partial mesh.',
          d: { type: 'net', nodes: [
            { id: 'a', label: 'A', x: 50, y: 10, kind: 'pc' }, { id: 'b', label: 'B', x: 85, y: 50, kind: 'pc' },
            { id: 'c', label: 'C', x: 50, y: 90, kind: 'pc' }, { id: 'd', label: 'D', x: 15, y: 50, kind: 'pc' } ],
            links: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c', 'mesh']], pulse: ['a', 'b', 'c', 'd', 'a'] } }
      ],
      challenge: { kind: 'match', q: 'Match each topology to its description.',
        pairs: [['Bus', 'One shared cable; a break splits everyone'], ['Star', 'Every link meets one central switch'],
                ['Ring', 'Each node passes to the next, in a loop'], ['Mesh', 'Many redundant links: tough but costly']],
        why: 'Topology is the shape of the network. Offices are mostly stars (switches), the Internet core is a partial mesh, and early Ethernet was a bus.' },
      learn: { title: 'Topologies', text: 'Bus: one shared cable (cheap; one break hurts all). Star: links meet a central switch (common; the centre is a single point of failure). Ring: a loop. Mesh: many redundant links (resilient, costly). Real networks mix them.' } },

    { type: 'beacons', id: 'star_row', label: 'South Row stalls', shape: 'star', hub: [14, 14],
      points: [[8, 14], [14, 20], [20, 14], [14, 8], [19, 19]],
      prompt: 'Light every South Row stall. Each one links straight to the Tea Tent in the middle: a star.',
      objective: 'Tie the South Row stalls in a star',
      learn: { title: 'Star topology', text: 'In a star, every device has its own cable to a central switch. One cut cable silences only one stall. But if the centre fails, everyone goes quiet: a single point of failure (SPOF). Fix: a second switch.' } },

    { type: 'beacons', id: 'ring_row', label: 'Taana\'s ring of lamps', shape: 'ring', ordered: true, required: false,
      points: [[-20, -10], [-15, -15], [-20, -20], [-25, -15]],
      prompt: 'Light Taana\'s lamps in order around the circle. Touch one out of turn and the ring resets.',
      objective: 'Optional: close Taana\'s ring',
      learn: { title: 'Ring topology', text: 'In a ring, each node passes data to its neighbour until it comes back round. Simple, but one broken node can break the loop, so real rings (like old Token Ring or metro fibre rings) often run two loops.' } },

    { type: 'courier', id: 'pattern_card', model: 'scroll', label: 'Rangu\'s kite pattern', x: -10, z: 23,
      objective: 'Swap Rangu\'s pattern with old Taana', item: 'Rangu\'s kite pattern', to: 'taana',
      learn: { title: 'Client-server vs peer-to-peer', text: 'Client-server: many clients ask one central server (a website, Jaali\'s warehouse). Peer-to-peer: every node is client AND server and they swap directly (BitTorrent, Rangu and Taana). No centre to fail, but harder to control.' } },

    { type: 'station', id: 'thread_seller', model: 'cart', label: 'Thread-seller\'s cart', x: -15, z: 10,
      objective: 'Sell the right thread for each job',
      teach: [
        { t: 'TWISTED PAIR: copper wires twisted in pairs; the twist cancels interference. Cat5e/Cat6 cable, RJ45 plug, up to 100 m.' },
        { t: 'FIBRE: glass carrying light; kilometres long, very fast, immune to electrical noise. WI-FI: radio; no cable, but shared air.' }
      ],
      challenge: { kind: 'fields', q: 'Customers queue at the cart. Sell each one the right thread.',
        fields: [
          { label: 'Desk PC to the office switch, 20 m', options: ['Twisted pair (Cat6)', 'Fibre', 'Wi-Fi'], answer: 0 },
          { label: 'Two halls 2 km apart', options: ['Twisted pair (Cat6)', 'Fibre', 'Wi-Fi'], answer: 1 },
          { label: 'Visitors\' phones in the tea tent', options: ['Twisted pair (Cat6)', 'Fibre', 'Wi-Fi'], answer: 2 } ],
        hint: 'Twisted pair tops out around 100 m. Phones don\'t have cable sockets.',
        why: 'Short desk runs: cheap twisted pair. Long or noisy runs: fibre. Moving devices: Wi-Fi. Real networks mix all three.' },
      learn: { title: 'Twisted pair, fibre, Wi-Fi', text: 'Twisted pair (Cat5e/Cat6, RJ45 plug): cheap copper, up to 100 m; the twists cancel interference. Fibre: light in glass, kilometres, fast, noise-proof. Wi-Fi: radio, no cables, but shared and weakened by walls.' } },

    { type: 'station', id: 'scale_map', model: 'shelf', label: 'The map-seller\'s wall', x: -21, z: -2,
      objective: 'Sort the maps by network size',
      teach: [
        { t: 'Networks come in sizes. PAN: around one person (earbuds, watch). LAN: one home, office or building.' },
        { t: 'MAN: across a city. WAN: across countries, joining many LANs. The Internet: the giant network of networks.',
          d: { type: 'net', nodes: [
            { id: 'p', label: 'PAN', x: 10, y: 50, kind: 'phone' }, { id: 'l', label: 'LAN', x: 35, y: 50, kind: 'switch' },
            { id: 'm', label: 'MAN', x: 62, y: 50, kind: 'router' }, { id: 'w', label: 'WAN / Internet', x: 90, y: 50, kind: 'cloud' } ],
            links: [['p', 'l'], ['l', 'm'], ['m', 'w']], pulse: ['p', 'l', 'm', 'w'] } }
      ],
      challenge: { kind: 'sort', q: 'Sort the map-seller\'s scrolls by the size of the network they show.',
        buckets: ['PAN', 'LAN', 'MAN', 'WAN'],
        items: [['Phone to wireless earbuds', 0], ['Smartwatch syncing to a phone', 0],
                ['Your home Wi-Fi', 1], ['One office floor with a printer', 1],
                ['A city linking all its libraries', 2],
                ['A bank joining branches in 12 countries', 3], ['The Internet itself', 3]],
        why: 'The name says the reach: Personal, Local, Metropolitan, Wide. The Internet is the biggest WAN of all: a network of networks.' },
      learn: { title: 'PAN, LAN, MAN, WAN', text: 'PAN = personal area (Bluetooth earbuds). LAN = local area (one home, office or building). MAN = metropolitan (a city). WAN = wide area (across countries). The Internet joins millions of networks into one.' } },

    { type: 'station', id: 'mesh_cut', model: 'wheel', label: 'The snapped thread', x: 13, z: -6,
      objective: 'Route around the snapped thread',
      teach: [
        { t: 'In a MESH, messages have many roads. Cut one thread and traffic simply flows around it. That\'s REDUNDANCY.' },
        { t: 'The direct thread from Silk Hall to the Dye House has snapped. Find another road. Fewer paces is better.' }
      ],
      challenge: { kind: 'path', q: 'Route a message from Jaali\'s stall to the Dye House over the cheapest working threads (numbers = paces).',
        nodes: [
          { id: 'J', label: 'Jaali', x: 8, y: 50 }, { id: 'S', label: 'Silk Hall', x: 35, y: 18 },
          { id: 'T', label: 'Tea Tent', x: 35, y: 82 }, { id: 'L', label: 'Lamp stall', x: 65, y: 18 },
          { id: 'B', label: 'Bell stall', x: 65, y: 82 }, { id: 'D', label: 'Dye House', x: 92, y: 50 } ],
        edges: [['J', 'S', 3], ['J', 'T', 2], ['S', 'T', 2], ['S', 'L', 2], ['T', 'B', 5], ['L', 'B', 2], ['L', 'D', 3], ['B', 'D', 2]],
        from: 'J', to: 'D',
        hint: 'Add up the paces along each road. The Tea Tent looks close, but what comes after it?',
        why: 'Jaali → Silk → Lamp → Dye = 8 paces. With redundant links, one cut can\'t silence a mesh. Routers run this same search (meet OSPF later).' },
      learn: { title: 'Redundancy', text: 'Extra links mean extra paths. When one link fails, traffic re-routes around it. Mesh designs trade cost (more cables) for resilience. Removing single points of failure is a core goal of network design.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'bazaar_ledger', virtual: true, title: 'Jaali\'s ledger: North Row',
      text: 'North Row threads: Bell↔Spice, Spice↔Silk, Silk↔Lamp, Lamp↔Bell. No other threads. — J.' },
    { type: 'clue', id: 'south_row_note', model: 'scroll', label: 'Note pinned to the Tea Tent', x: 22, z: 23,
      title: 'Tea Tent notice', text: 'South Row: every stall has its own thread to the Tea Tent, and to nothing else. If the Tea Tent closes, so does the South Row.' },
    { type: 'clue', id: 'old_rope', model: 'scroll', label: 'Knot-tag on an old rope', x: 29.5, z: -5, hidden: 'echo',
      title: 'East Row rope-tag', text: 'East Row: ONE long rope runs past every stall. Each stall ties onto it. Both ends are capped. Two shouting at once? Tangle!' },
    { type: 'clue', id: 'distance_tag', model: 'scroll', label: 'Work order at the Dye House', x: 17, z: -18,
      title: 'Dye House work order', text: 'Join the Dye House to the Silk Hall: 1.5 km apart, the line runs past the blacksmiths\' forge (sparks, big motors, much electrical noise).' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'crowd_noise', kind: 'noise', path: [[-12, 0], [8, 0]], speed: 2.6, radius: 0.9 },
    { type: 'hazard', id: 'east_noise', kind: 'noise', path: [[22, 6], [22, -16]], speed: 3, radius: 0.8, chase: 5 },

    // ---------- signs ----------
    { type: 'sign', id: 'sign_rows', model: 'banner', label: 'Bazaar map', x: 4, z: 21,
      text: 'SOUTH ROW: the star stalls, east of here. EAST ROW: the long-rope stalls. NORTH ROW: Taana\'s ring. Warehouse: Madam Jaali (no haggling).' },

    // ---------- walls ----------
    { type: 'wall', from: [-30, -24], to: [-4, -24], h: 2 },
    { type: 'wall', from: [4, -24], to: [30, -24], h: 2 },
    { type: 'wall', from: [-30, -7], to: [-16, -7], h: 1.5 },
    { type: 'wall', from: [26, 8], to: [26, -20], h: 1 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: 0, z: 28 },
    { type: 'deco', model: 'flag', x: -3, z: 27.5 }, { type: 'deco', model: 'flag', x: 3, z: 27.5 },
    { type: 'deco', model: 'cart', x: -14, z: 22 }, { type: 'deco', model: 'pot', x: -2, z: 23 },
    { type: 'deco', model: 'hut', x: 14, z: 14 },
    { type: 'deco', model: 'banner', x: 11, z: 17 }, { type: 'deco', model: 'banner', x: 17, z: 11 },
    { type: 'deco', model: 'temple', x: -2, z: 13, scale: 0.6 },
    { type: 'deco', model: 'shelf', x: 7, z: 9 }, { type: 'deco', model: 'chest', x: -8, z: 5 },
    { type: 'deco', model: 'palm', x: -26, z: 20 }, { type: 'deco', model: 'palm', x: 28, z: 26 },
    { type: 'deco', model: 'tree', x: -26, z: 6 },
    { type: 'deco', model: 'cart', x: 28.5, z: 4 }, { type: 'deco', model: 'cart', x: 28.5, z: -11 }, { type: 'deco', model: 'cart', x: 28.5, z: -17 },
    { type: 'deco', model: 'cable', x: 27, z: 0 }, { type: 'deco', model: 'cable', x: 27, z: -8 },
    { type: 'deco', model: 'hut', x: 21, z: -21, scale: 0.9 },
    { type: 'deco', model: 'pot', x: 15, z: -21 },
    { type: 'deco', model: 'drum', x: 7, z: -14 }, { type: 'deco', model: 'bell', x: 2, z: -18 },
    { type: 'deco', model: 'lamp', x: -20, z: -15 },
    { type: 'deco', model: 'loom', x: -27, z: -22 }, { type: 'deco', model: 'bookstack', x: -25, z: -3 },
    { type: 'deco', model: 'fence', x: -12, z: -7 },
    { type: 'deco', model: 'pillar', x: -4, z: -26.5 }, { type: 'deco', model: 'pillar', x: 4, z: -26.5 },
    { type: 'deco', model: 'statue', x: -12, z: -27 }, { type: 'deco', model: 'statue', x: 12, z: -27 }
  ],

  vault: {
    x: 0, z: -26.5, title: 'The Guild Vault',
    intro: [
      { s: 'Jaali', t: 'My vault. Four locks. I designed them myself, so naturally they are brilliant.' },
      { s: 'Ānvi', t: 'Each row of the bazaar left a note somewhere. Did you Echo the East Row, {name}?' }
    ],
    locks: [
      { name: 'The Row Lock', clues: ['bazaar_ledger', 'south_row_note', 'old_rope'],
        challenge: { kind: 'match', q: 'Jaali\'s first lock wants each row\'s topology. Read your notes and match them.',
          pairs: [['North Row', 'Ring'], ['South Row', 'Star'], ['East Row', 'Bus']],
          hint: 'North: each stall tied to two neighbours in a loop. South: all to one centre. East: one long rope.',
          why: 'A loop of neighbours is a ring, everyone-to-one-centre is a star, one shared rope is a bus. You can read topology from a wiring list.' } },
      { name: 'The Weak Knot', clues: ['south_row_note'],
        challenge: { kind: 'choice', q: 'Jaali tugs a thread: "If ONE thing fails in the South Row, every stall there goes silent. Which thing?"',
          options: ['Any one stall', 'The Tea Tent at the centre', 'The longest thread', 'Nothing: stars never fail'], answer: 1,
          why: 'In a star, the centre (in real life, the switch) is a single point of failure. Real networks add a second switch or uplink.' } },
      { name: 'The Forge Line', clues: ['distance_tag'],
        challenge: { kind: 'fields', q: 'Read the Dye House work order. Which thread do you lay, and why?',
          fields: [
            { label: 'Thread for the forge line', options: ['Twisted pair', 'Fibre', 'Wi-Fi'], answer: 1 },
            { label: 'Main reason', options: ['Too far and too noisy for copper', 'Fibre is the cheapest option', 'Radio loves forges'], answer: 0 } ],
          hint: 'How far can twisted pair run? What do sparks and motors do to electrical signals?',
          why: '1.5 km is far past copper\'s ~100 m, and the forge\'s electrical noise can\'t touch light in glass. Fibre it is.' } },
      { name: 'The Swap Lock',
        challenge: { kind: 'sort', q: 'Last lock. Is each one client-server, or peer-to-peer?',
          buckets: ['Client-server', 'Peer-to-peer'],
          items: [['Streaming a film from a video website', 0], ['Rangu and Taana swapping patterns', 1],
                  ['BitTorrent file sharing', 1], ['Buying cloth from Jaali\'s warehouse', 0],
                  ['Logging in to your bank\'s website', 0], ['Two phones sharing a photo directly', 1]],
          why: 'One central server answering many clients = client-server. Equals swapping directly = peer-to-peer.' } }
    ]
  }
});
