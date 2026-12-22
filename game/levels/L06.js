/* INDRAJĀLA — Level 6 — The River Crossroads — Guild of the Lotus */
GAME.registerLevel({
  id: 6,
  title: 'The River Crossroads',
  realm: 'The River Crossroads',
  concept: 'Routers, routing tables, TTL, ping & traceroute',
  designer: 'Guild of the Lotus',
  theme: 'light',
  size: [64, 64],
  start: [0, 27],
  unlock: 'trace',
  intro: [
    { s: 'Ānvi', t: 'River lands, {name}. Four waters meet here, and every boat must pick one.' },
    { s: 'Ānvi', t: 'Your village can only reach its own shore. Past the bridge, a router chooses each boat\'s river.' },
    { s: 'Ānvi', t: 'Vritra\'s coil has muddied the ledgers. Boats circle the whirlpool, and parcels sink.' },
    { s: 'Ānvi', t: 'A gift for the road: press T for Trace. It draws a dotted route to your next unfinished task.' },
    { s: 'Ānvi', t: 'Real engineers have the same trick: traceroute shows every hop between here and there.' }
  ],
  outro: [
    { s: 'Kesar', t: 'Ledgers clean, lamps lit, boats on the right rivers. Aye. That\'ll do.' },
    { if: 'l06_route_hijacked', then: [{ s: 'Varuni', t: 'Kanaka\'s parcels are flowing home again. The rivers forgive. Once.' }],
      else: [{ s: 'Varuni', t: 'The registry held. Not one parcel of Kanaka\'s went down a liar\'s river.' }] },
    { s: 'Ānvi', t: 'You matched prefixes, counted TTL and traced hops. That is a router\'s whole working day.' },
    { s: 'Ānvi', t: 'Next, a tower of seven floors. Every message you have carried was secretly wrapped seven times.' }
  ],
  entities: [
    // ---------- the village (south of the river) ----------
    { type: 'npc', id: 'moti', model: 'child', label: 'Moti', x: -7, z: 22,
      talk: [
        { s: 'Moti', t: 'Are you the messenger? My paper boats keep going round and round the whirlpool! Forever!' },
        { s: 'Ānvi', t: 'Not forever, Moti. Every boat carries lamp-oil for a fixed number of landings. We call it TTL.' },
        { s: 'Moti', t: 'Also my letter to Grandpa Dev is stuck. Our lane only reaches our lane.' },
        { s: 'Moti', t: 'The harbourmaster past the bridge sends things everywhere-else. Can you carry it? It\'s by my hut.' }
      ],
      again: [{ s: 'Moti', t: 'Anything not on our lane goes to the harbourmaster. That\'s the rule. I made it a song.' }] },
    { type: 'courier', id: 'moti_letter', model: 'scroll', label: 'Moti\'s letter', x: -11, z: 18,
      objective: 'Carry Moti\'s letter to the harbourmaster', item: 'Letter for Grandpa Dev', to: 'kesar',
      learn: { title: 'Default gateway', text: 'A device only talks directly to neighbours on its own network. Everything else goes to its default gateway: the router at the edge, often the .1 address. At home, your Wi-Fi router is your gateway.' } },
    { type: 'sign', id: 'lane_sign', model: 'banner', label: 'Still Well Lane', x: 5, z: 21,
      text: 'Still Well Lane · network 192.168.10.0/24. For anywhere else, ask the harbourmaster past the bridge (gateway 192.168.10.1).' },
    { type: 'clue', id: 'moti_boat', model: 'boat', label: 'Paper boat in the reeds', x: 25, z: 19, scale: 0.5,
      title: 'Moti\'s second boat', text: 'Crayon on a paper boat: "Launched from Ānvi\'s Windows jewel. Reached the harbour gate with TTL 121."' },
    { type: 'clue', id: 'ledger_page', model: 'scroll', label: 'Soggy ledger page', x: -26, z: 20, hidden: 'echo',
      title: 'Kesar\'s summit ledger', text: '172.16.0.0/12 → Reed · 172.20.0.0/16 → Lotus · 172.20.8.0/22 → Stone · 0.0.0.0/0 → Sea' },

    // the river bank with one bridge: the only way out of the village network
    { type: 'wall', from: [-32, 14], to: [-3, 14], h: 1 },
    { type: 'wall', from: [3, 14], to: [32, 14], h: 1 },

    // ---------- the crossroads ----------
    { type: 'npc', id: 'kesar', model: 'fisher', label: 'Harbourmaster Kesar', x: 0, z: 8,
      talk: [
        { s: 'Kesar', t: 'Aye. Kesar, keeper of the crossroads. Every boat bound for anywhere-not-here comes through me.' },
        { s: 'Kesar', t: 'To your village I\'m the default gateway. In the real Net they\'d call me a router.' },
        { s: 'Kesar', t: 'I don\'t know where a boat ends up. I only know the NEXT river. That\'s enough. Every keeper does the same.' },
        { s: 'Kesar', t: 'My ledger says which river leads where. The routing table, your Ānvi calls it. Come read it.' }
      ],
      again: [{ s: 'Kesar', t: 'Most specific line in the ledger wins. Always. Even when the Sea looks tempting.' }] },
    { type: 'station', id: 'ledger', model: 'router', label: 'Kesar\'s Ledger', x: 7, z: 5,
      objective: 'Route the parcels by the ledger',
      teach: [
        { t: 'A router reads each packet\'s destination IP, looks it up in its routing table, and sends it toward the next hop.',
          d: { type: 'table', rows: [['Destination', 'River (next hop)'], ['10.0.0.0/8', 'Reed'], ['10.20.0.0/16', 'Lotus'], ['10.20.5.0/24', 'Stone'], ['0.0.0.0/0', 'Sea (default route)']] } },
        { t: 'Often several lines match. The router picks the MOST specific: the longest prefix. /24 beats /16 beats /8.' },
        { t: '0.0.0.0/0 matches every address, so it is the last resort: the default route. Try `ip route` or `route print` to see yours.' }
      ],
      challenge: { kind: 'fields', q: 'Read the ledger and send each parcel down the right river.',
        d: { type: 'table', rows: [['Destination', 'River'], ['10.0.0.0/8', 'Reed'], ['10.20.0.0/16', 'Lotus'], ['10.20.5.0/24', 'Stone'], ['0.0.0.0/0', 'Sea']] },
        fields: [
          { label: 'Parcel for 10.20.5.9', options: ['Reed', 'Lotus', 'Stone', 'Sea'], answer: 2 },
          { label: 'Parcel for 10.20.88.1', options: ['Reed', 'Lotus', 'Stone', 'Sea'], answer: 1 },
          { label: 'Parcel for 10.3.3.3', options: ['Reed', 'Lotus', 'Stone', 'Sea'], answer: 0 },
          { label: 'Parcel for 198.51.100.4', options: ['Reed', 'Lotus', 'Stone', 'Sea'], answer: 3 }
        ],
        hint: 'For each parcel, list every line it fits inside, then take the one with the biggest /number.',
        why: '10.20.5.9 fits /8, /16 and /24, so the /24 (Stone) wins. 198.51.100.4 fits only 0.0.0.0/0, the default route to the Sea.' },
      learn: { title: 'Longest-prefix match', text: 'A routing table lists destination networks and next hops. When several routes match, the router uses the longest prefix (most specific). 0.0.0.0/0, the default route, matches everything and is used when nothing better fits.' },
      give: 'summit_letter' },
    { type: 'clue', id: 'summit_letter', virtual: true, title: 'Sealed summit letter', text: 'Addressed in gold ink: "To the Heart-Jewel keeper, 172.20.9.14." Kesar says it must leave by the right river.' },
    { type: 'sign', id: 'trace_sign', model: 'banner', label: 'Waymark', x: -6, z: 10,
      text: 'Lost? Press T. Trace draws your route hop by hop, like `tracert` on Windows or `traceroute` on Linux.' },

    // ---------- west: hop-by-hop lamps and the river council ----------
    { type: 'beacons', id: 'hop_lamps', label: 'Landing Lamps', points: [[-9, 3], [-17, -1], [-23, -8], [-19, -16], [-11, -21]],
      ordered: true, shape: 'chain',
      prompt: 'Carry a boat from the crossroads to the far city: light each landing lamp in turn, nearest first. One hop at a time.',
      objective: 'Light the landings, one hop at a time',
      learn: { title: 'Hop-by-hop forwarding', text: 'No router knows the whole journey. Each one picks only the next hop toward the destination, then forgets the packet. The internet is thousands of these small, local decisions in a row.' } },
    { type: 'station', id: 'council_map', model: 'loom', label: 'River Council Map', x: -24, z: -24,
      objective: 'Find the cheapest route to the Summit',
      teach: [
        { t: 'Static routes are written by hand: simple and predictable, but blind when a river floods.' },
        { t: 'Dynamic routing lets routers share what they know. OSPF, inside one organisation, gives every link a cost and runs Dijkstra\'s shortest-path algorithm.',
          d: { type: 'net', nodes: [{ id: 'a', label: 'R1', x: 15, y: 50, kind: 'router' }, { id: 'b', label: 'R2', x: 50, y: 20, kind: 'router' }, { id: 'c', label: 'R3', x: 50, y: 80, kind: 'router' }, { id: 'd', label: 'R4', x: 85, y: 50, kind: 'router' }],
            links: [['a', 'b', 'cost 10'], ['b', 'd', 'cost 10'], ['a', 'c', 'cost 1'], ['c', 'd', 'cost 1']], pulse: ['a', 'c', 'd'] } },
        { t: 'Lowest total cost wins, not fewest hops. Faster links get lower costs.' }
      ],
      challenge: { kind: 'path', q: 'Be OSPF. Click the lowest-cost route from the Village to the Summit City.',
        nodes: [{ id: 'V', label: 'Village', x: 5, y: 80 }, { id: 'K', label: 'Crossroads', x: 25, y: 60 }, { id: 'R', label: 'Reed Ford', x: 50, y: 15 },
          { id: 'L', label: 'Lotus Weir', x: 45, y: 85 }, { id: 'T', label: 'Stone Steps', x: 72, y: 70 }, { id: 'S', label: 'Summit City', x: 95, y: 35 }],
        edges: [['V', 'K', 1], ['K', 'R', 10], ['R', 'S', 10], ['K', 'L', 2], ['L', 'T', 3], ['T', 'S', 4], ['L', 'R', 5], ['K', 'T', 12]],
        from: 'V', to: 'S',
        hint: 'Add up the costs. The two-hop routes from the Crossroads look short but carry big numbers.',
        why: 'Village → Crossroads → Lotus → Stone → Summit costs 10. The route via Reed Ford has fewer hops but costs 21. OSPF follows cost.' },
      learn: { title: 'Static vs dynamic routing', text: 'Static: typed by hand (Linux: `ip route add 10.0.0.0/8 via 192.0.2.1`). Dynamic: routers talk and heal around failures. OSPF finds lowest-cost paths inside one network. BGP connects separate networks across the internet.' } },
    { type: 'clue', id: 'old_rumour', model: 'scroll', label: 'Fisherman\'s chalk', x: -28, z: 2,
      title: 'Fishermen\'s saying', text: '"The route with the fewest landings is ALWAYS the fastest." Chalked under a boat, signed: Old Bodhi.' },

    // ---------- east: lamp-oil plates, the ping stone, the river spirit ----------
    { type: 'pads', id: 'ttl_plates', label: 'Lamp-Oil Plates', x: 16, z: -2, values: [32, 16, 8, 4, 2, 1], target: 12,
      prompt: 'Moti\'s boat left a Linux hut with TTL 64 and reached the gate with TTL 52. Light plates adding up to the routers it crossed.',
      objective: 'Count the hops from the lamp-oil',
      learn: { title: 'TTL (Time To Live)', text: 'Every IPv4 packet carries an 8-bit TTL. Each router subtracts 1; at 0 the packet is dropped and ICMP Time Exceeded goes back to the sender. Linux and macOS start at 64, Windows at 128. In IPv6 it is called Hop Limit.' } },
    { type: 'station', id: 'trace_stone', model: 'jewel', label: 'The Ping Stone', x: 23, z: -14,
      objective: 'Learn to ping and trace a route',
      teach: [
        { t: '`ping` sends an ICMP Echo Request (type 8). The target answers with Echo Reply (type 0). You learn: is it alive, and how many ms away?',
          d: { type: 'seq', actors: ['You', 'Far jewel'], msgs: [[0, 1, 'Echo Request (type 8)'], [1, 0, 'Echo Reply (type 0)']] } },
        { t: 'When TTL hits 0, the router drops the packet and sends back ICMP Time Exceeded (type 11), from its own address.' },
        { t: '`traceroute` (`tracert` on Windows) uses that on purpose: probes with TTL 1, 2, 3... Each router that drops one reveals itself.',
          d: { type: 'net', nodes: [{ id: 'y', label: 'You', x: 8, y: 50, kind: 'pc' }, { id: 'r1', label: 'Hop 1', x: 35, y: 50, kind: 'router' }, { id: 'r2', label: 'Hop 2', x: 62, y: 50, kind: 'router' }, { id: 'd', label: 'Target', x: 90, y: 50, kind: 'server' }],
            links: [['y', 'r1', 'TTL 1'], ['r1', 'r2', 'TTL 2'], ['r2', 'd', 'TTL 3']], pulse: ['y', 'r1', 'r2', 'd'] } }
      ],
      challenge: { kind: 'order', q: 'Put traceroute\'s steps in order.',
        items: ['Send a probe with TTL 1', 'Hop 1 drops it, replies Time Exceeded', 'Send a probe with TTL 2', 'Hop 2 drops it, replies Time Exceeded', 'A probe finally reaches the target', 'The target answers; the trace is done'],
        hint: 'Each new probe is allowed one more hop than the last.',
        why: 'Raising TTL one step at a time makes every router on the way announce itself. Your T key, Trace, works the same way.' },
      learn: { title: 'ping & traceroute', text: 'ping = ICMP Echo Request/Reply: alive? round-trip time? traceroute/tracert = raise TTL 1, 2, 3... and collect Time Exceeded replies to map each hop. Windows: `ping`, `tracert`. Linux/macOS: `ping`, `traceroute` or `mtr`.' } },
    { type: 'npc', id: 'varuni', model: 'spirit', label: 'Varuni of the Waters', x: 12, z: -21,
      talk: [
        { s: 'Varuni', t: 'I am Varuni. Each kingdom on these rivers is an Autonomous System, with its own number, an ASN.' },
        { s: 'Varuni', t: 'Kingdoms shout which waters they can reach. That shouting is BGP, the Border Gateway Protocol. It stitches the whole internet.' },
        { s: 'Varuni', t: 'But a shout is not proof. A boat from Dhuli just cried: "Send all of Kanaka\'s parcels through us! We\'re faster!"' },
        { choice: { prompt: 'Dhuli claims the waters of Kanaka. Do the rivers believe it?', options: [
          { text: 'Believe Dhuli. They\'re poor and need the trade.', harmony: 1, seeds: 1, set: { l06_route_hijacked: true },
            reply: [
              { s: 'Varuni', t: 'Trade booms in Dhuli... and Kanaka\'s parcels vanish down the wrong river.' },
              { s: 'Ānvi', t: 'A BGP hijack. In 2008 one false announcement made YouTube unreachable around the world for about two hours.' },
              { s: 'Varuni', t: 'Dhuli\'s elders are ashamed, but grateful. They send you a lotus seed.' }] },
          { text: 'Check the kingdom registry first.', vigilance: 1, set: { l06_checked_registry: true }, clue: 'registry_seal',
            reply: [
              { s: 'Varuni', t: 'The registry says those waters belong to Kanaka. Dhuli\'s claim is false.' },
              { s: 'Ānvi', t: 'Real networks check announcements with route filters and RPKI. Dhuli\'s boatmen glare, but parcels stay safe.' }] }
        ] } }
      ],
      again: [{ s: 'Varuni', t: 'Inside a kingdom, OSPF finds the cheapest path. Between kingdoms, BGP decides who to trust.' }] },
    { type: 'clue', id: 'registry_seal', virtual: true, title: 'Kingdom registry', text: '"The waters 172.20.0.0/16 belong to Kanaka (AS 64512). Dhuli owns none of them."' },
    { type: 'clue', id: 'trace_scrawl', model: 'rock', label: 'Scratched rock', x: 28, z: -25, hidden: 'echo',
      title: 'Carved trace', text: 'tracert 172.20.9.14 → 1 192.168.10.1 2ms · 2 10.0.0.1 9ms · 3 * * * · 4 203.0.113.9 38ms · 5 172.20.9.14 41ms' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'whirlpool', kind: 'flood', path: [[-4, -6], [0, -10], [4, -6], [0, -2]], speed: 3, radius: 1.2 },
    { type: 'hazard', id: 'eddy_east', kind: 'noise', path: [[9, -9], [29, -9]], speed: 3.5, radius: 0.8 },
    { type: 'hazard', id: 'mud_coil', kind: 'serpent', path: [[-28, -13], [-14, -13]], speed: 2.5, radius: 0.9 },

    // ---------- deco ----------
    { type: 'deco', model: 'bridge', x: 0, z: 14 },
    { type: 'deco', model: 'hut', x: -15, z: 25 },
    { type: 'deco', model: 'hut', x: 15, z: 25 },
    { type: 'deco', model: 'hut', x: -24, z: 27, scale: 0.8 },
    { type: 'deco', model: 'well', x: 9, z: 28 },
    { type: 'deco', model: 'tree', x: -28, z: 25 },
    { type: 'deco', model: 'tree', x: 27, z: 27 },
    { type: 'deco', model: 'palm', x: 21, z: 22 },
    { type: 'deco', model: 'palm', x: -20, z: 18 },
    { type: 'deco', model: 'lamp', x: -3, z: 17 },
    { type: 'deco', model: 'lamp', x: 3, z: 17 },
    { type: 'deco', model: 'pot', x: -12, z: 22 },
    { type: 'deco', model: 'fence', x: 10, z: 18 },
    { type: 'deco', model: 'boat', x: -12, z: 11 },
    { type: 'deco', model: 'boat', x: 13, z: 11 },
    { type: 'deco', model: 'boat', x: 24, z: 6, rot: 1.2 },
    { type: 'deco', model: 'flag', x: 3, z: 10 },
    { type: 'deco', model: 'drum', x: -3, z: 5 },
    { type: 'deco', model: 'router', x: -26, z: -18 },
    { type: 'deco', model: 'router', x: 27, z: -3 },
    { type: 'deco', model: 'rock', x: -6, z: -16 },
    { type: 'deco', model: 'rock', x: 8, z: -15 },
    { type: 'deco', model: 'tree', x: -14, z: -27 },
    { type: 'deco', model: 'tree', x: 19, z: -28 },
    { type: 'deco', model: 'palm', x: 28, z: 11 },
    { type: 'deco', model: 'lamp', x: -4, z: -24 },
    { type: 'deco', model: 'lamp', x: 4, z: -24 },
    { type: 'deco', model: 'statue', x: -8, z: -28 },
    { type: 'deco', model: 'statue', x: 8, z: -28 },
    { type: 'deco', model: 'cable', x: 0, z: -18 },
    { type: 'deco', model: 'bell', x: -18, z: 7 }
  ],
  vault: {
    x: 0, z: -27, title: 'The Harbour Gate',
    intro: [
      { s: 'Kesar', t: 'The Harbour Gate opens only for someone who can read a river.' },
      { s: 'Ānvi', t: 'Four locks. Your satchel holds everything they ask about. Press Tab if you need it.' }
    ],
    locks: [
      { name: 'The Ledger Lock', clues: ['ledger_page', 'summit_letter'],
        challenge: { kind: 'choice', q: 'The summit letter must leave the harbour by the summit ledger. Which river does it take?',
          options: ['Reed', 'Lotus', 'Stone', 'Sea'], answer: 2,
          hint: 'Which ledger lines contain 172.20.9.14? A /22 spans four blocks of the third octet: 172.20.8.0 to 172.20.11.255.',
          why: '172.20.9.14 sits inside the /12, the /16 and the /22. The /22 is the longest match, so the Stone river wins.' } },
      { name: 'The Lamp-Oil Lock', clues: ['moti_boat'],
        challenge: { kind: 'input', q: 'How many routers did Moti\'s second paper boat cross?', answers: ['7', 'seven'], placeholder: 'a number',
          hint: 'Windows jewels start the lamp at 128. Each router burns one.',
          why: 'Windows sends with TTL 128. Arriving with 121 means 7 routers each subtracted 1.' } },
      { name: 'The Carved Trace', clues: ['trace_scrawl'],
        challenge: { kind: 'match', q: 'Read the carved trace. Match each line to what it means.',
          pairs: [['1  192.168.10.1  2 ms', 'Your default gateway, the first hop'], ['3  * * *', 'No reply in time, yet packets still passed'],
            ['4  203.0.113.9  38 ms', 'A router further along the path'], ['5  172.20.9.14  41 ms', 'The destination itself']],
          hint: 'If hops 4 and 5 answered, hop 3 must have let the probes through. It just stayed quiet.',
          why: '* * * means that hop sent no Time Exceeded in time. Many routers rate-limit or block ICMP. Later hops answering prove traffic passed.' } },
      { name: 'The Tide Lock', clues: ['old_rumour'],
        challenge: { kind: 'sort', q: 'Old Bodhi\'s saying is wrong, but sort the river-craft he knows: static or dynamic?',
          buckets: ['Static route', 'Dynamic routing'],
          items: [['Kesar carves "everything else → Sea" by hand', 0], ['A home router\'s single default route', 0], ['Never changes until someone edits it', 0],
            ['Lanterns share link costs, recompute paths (OSPF)', 1], ['Kingdoms announce the waters they own (BGP)', 1], ['Heals itself when a river floods', 1]],
          hint: 'Did a person type it, or do routers work it out by talking to each other?',
          why: 'Static routes are hand-written and fixed. OSPF and BGP are dynamic: routers exchange information and adapt. And OSPF picks lowest cost, not fewest hops.' } }
    ]
  }
});
