/* INDRAJĀLA — Level 7 — The Tower of Seven Floors — Guild of the Lotus */
GAME.registerLevel({
  id: 7,
  title: 'The Tower of Seven Floors',
  realm: 'The Tower of Seven Floors',
  concept: 'The OSI and TCP/IP models, encapsulation and PDUs',
  designer: 'Guild of the Lotus',
  theme: 'dark',
  size: [50, 70],
  start: [0, 31],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Tower of Seven Floors. Every message in the Net is wrapped here before it travels.' },
    { s: 'Ānvi', t: 'Vritra\'s coil knocked out the floor-lamps. Letters are leaving half-dressed and arriving as nonsense.' },
    { s: 'Ānvi', t: 'Climb, {name}. Light each floor\'s lamp in order, ground floor first. The stairs zigzag; Trace (T) helps.' },
    { s: 'Ānvi', t: 'Engineers call this tower the OSI model. When something breaks, the first question is always: which floor?' }
  ],
  outro: [
    { s: 'Ila', t: 'Seven floors lit! Letters leave properly dressed again. I may weep into an envelope.' },
    { s: 'Ānvi', t: 'You can name every layer now, its PDU, and the devices that live on it.' },
    { if: 'l07_inspected', then: [{ s: 'Dhruv', t: 'I am keeping the forged seal in a jar. As a lesson. To myself.' }],
      else: [{ s: 'Dhruv', t: 'The healer sent thanks. And I\'m keeping an eye on inner seals from now on.' }] },
    { s: 'Ānvi', t: 'Next, the Twin Ferries. Floor four\'s two boatmen, TCP and UDP, have never agreed on anything.' }
  ],
  entities: [
    // ---------- the floors: six walls, stairs alternate right / left ----------
    { type: 'wall', from: [-25, 21.5], to: [15, 21.5], h: 2 },
    { type: 'wall', from: [-15, 12.5], to: [25, 12.5], h: 2 },
    { type: 'wall', from: [-25, 3.5], to: [15, 3.5], h: 2 },
    { type: 'wall', from: [-15, -5.5], to: [25, -5.5], h: 2 },
    { type: 'wall', from: [-25, -14.5], to: [15, -14.5], h: 2 },
    { type: 'wall', from: [-15, -23.5], to: [25, -23.5], h: 2 },

    { type: 'beacons', id: 'floor_lamps', label: 'Floor-Lamps',
      points: [[12, 26], [18, 17], [-19, 8], [19, -1], [-19, -10], [19, -19], [-19, -28]],
      ordered: true, shape: 'chain',
      prompt: 'Light the seven floor-lamps in order as you climb: ground floor (Physical) first, top floor (Application) last.',
      objective: 'Light all seven floors, bottom to top',
      learn: { title: 'The OSI model', text: '7 layers, ground up: 1 Physical, 2 Data Link, 3 Network, 4 Transport, 5 Session, 6 Presentation, 7 Application. Each layer serves the one above and relies on the one below. "It\'s a layer 1 problem" means: check the cable!' } },

    // ---------- Floor 1: Physical ----------
    { type: 'sign', id: 'f1_sign', model: 'banner', label: 'Floor 1 · Physical', x: -3, z: 27.5,
      text: 'FLOOR 1 · PHYSICAL. Raw bits as signals: voltage in copper, light in fibre, radio in air. Cables, connectors, hubs. Unit: bits.' },
    { type: 'npc', id: 'bhanu', model: 'monk', label: 'Bhanu the Drummer', x: -9, z: 28,
      talk: [
        { s: 'Bhanu', t: 'BOOM. One. tap. Zero. BOOM BOOM. Two ones. I am Bhanu. I AM floor one.' },
        { s: 'Bhanu', t: 'Upstairs they fuss about meaning. Down here it\'s only signals: voltage in copper, light in glass, waves in air.' },
        { s: 'Bhanu', t: 'Most broken networks? My floor. Unplugged cable. Bent fibre. Always check floor one first.' },
        { s: 'Bhanu', t: 'Ila wraps letters on floor seven. When one is ready, bring it down. I\'ll drum it out as bits.' }
      ],
      again: [{ s: 'Bhanu', t: 'BOOM. tap. tap. BOOM. That\'s 1001. Nine. You knew that. Floor two taught you.' }] },
    { type: 'npc', id: 'chintu', model: 'child', label: 'Chintu the Lift-Boy', x: 5, z: 30,
      talk: [
        { s: 'Chintu', t: 'Floor? Which floor? I always forget! So I made a rhyme. Want it? It\'s free. Everything is free here.' },
        { s: 'Chintu', t: 'Bottom up: Please Do Not Throw Sausage Pizza Away!' },
        { s: 'Chintu', t: 'Physical, Data link, Network, Transport, Session, Presentation, Application!' },
        { give: 'chintu_rhyme' },
        { s: 'Chintu', t: 'Top down, the old monks say: All People Seem To Need Data Processing. Same tower, upside down.' }
      ],
      again: [{ s: 'Chintu', t: 'Sausage Pizza! That\'s floors five and six. Session, Presentation. Nobody ever remembers those two.' }] },
    { type: 'clue', id: 'chintu_rhyme', virtual: true, title: 'Chintu\'s rhyme', text: 'Bottom up: Please Do Not Throw Sausage Pizza Away = Physical, Data Link, Network, Transport, Session, Presentation, Application.' },
    { type: 'clue', id: 'complaint_box', model: 'chest', label: 'Bhanu\'s complaint box', x: -21, z: 32, hidden: 'echo',
      title: 'Complaint slips', text: 'A box of help-desk slips. Bhanu\'s note on top: "Fix from the ground up. Floor one first, then climb."' },

    // ---------- Floor 2: Data Link ----------
    { type: 'sign', id: 'f2_sign', model: 'banner', label: 'Floor 2 · Data Link', x: 22, z: 19,
      text: 'FLOOR 2 · DATA LINK. Frames between neighbours, addressed by MAC (true-names). Switches live here. Ethernet, Wi-Fi. Unit: frames.' },
    { type: 'station', id: 'floor_tools', model: 'switch', label: 'The Device Shelves', x: -2, z: 17,
      objective: 'Shelve each device on its floor',
      teach: [
        { t: 'Each device works up to a certain floor. A hub only repeats bits (L1). A switch reads MAC addresses (L2). A router reads IP addresses (L3).',
          d: { type: 'net', nodes: [{ id: 'h', label: 'Hub · L1', x: 15, y: 50, kind: 'hub' }, { id: 's', label: 'Switch · L2', x: 50, y: 50, kind: 'switch' }, { id: 'r', label: 'Router · L3', x: 85, y: 50, kind: 'router' }],
            links: [['h', 's'], ['s', 'r']] } },
        { t: 'Addresses live on floors too: MAC on 2, IP on 3, ports on 4. Protocols like HTTP and DNS live at the top, on 7.' }
      ],
      challenge: { kind: 'sort', q: 'Put each thing on the floor where it works.',
        buckets: ['L1 Physical', 'L2 Data Link', 'L3 Network', 'L7 Application'],
        items: [['Hub', 0], ['Fibre-optic cable', 0], ['Switch', 1], ['MAC address', 1], ['Router', 2], ['IP address', 2], ['HTTP', 3], ['DNS', 3]],
        hint: 'Does it move raw signal (1), deliver to a neighbour by MAC (2), find a path by IP (3), or serve an app (7)?',
        why: 'Cables and hubs carry bits (1). Switches use MACs (2). Routers use IPs (3). HTTP and DNS are application protocols (7).' },
      learn: { title: 'Devices by layer', text: 'Cables, hubs, repeaters: L1. Switches, MACs, Ethernet frames: L2. Routers, IP, ICMP: L3. TCP/UDP ports: L4. HTTP, DNS, SMTP: L7. Firewalls classically filter at L3-L4; "next-gen" firewalls look all the way up to L7.' } },

    // ---------- Floor 3: Network ----------
    { type: 'sign', id: 'f3_sign', model: 'banner', label: 'Floor 3 · Network', x: -22, z: 5,
      text: 'FLOOR 3 · NETWORK. Packets across many networks, addressed by IP. Routers live here. IP, ICMP. Unit: packets.' },
    { type: 'npc', id: 'dhruv', model: 'guard', label: 'Warden Dhruv', x: 3, z: 8,
      talk: [
        { s: 'Dhruv', t: 'HALT. Dhruv, Warden of Floor Three. I have caught SMUGGLERS.' },
        { s: 'Dhruv', t: 'Look: the outer seal says it came from the Ferry Tower. The inner seal says the Still Well village. Lies!' },
        { s: 'Ānvi', t: 'Not lies, Dhruv. The outer wrap is the frame. Every router tears it off and writes a fresh one with new MACs.' },
        { s: 'Ānvi', t: 'The inner seal is the IP packet. It keeps the true sender and receiver, end to end.' },
        { s: 'Dhruv', t: 'Hmph. But one of these COULD be a real forgery. And the healer\'s urgent letter is somewhere in this pile.' },
        { choice: { prompt: 'Dhruv wants to break every inner seal and check. The healer\'s letter waits.', options: [
          { text: 'Let them flow. New outer wraps each hop are normal.', harmony: 1, seeds: 1, set: { l07_let_flow: true },
            reply: [
              { s: 'Dhruv', t: 'Fine. The healer\'s letter flies down the stairs in time. Someone gives you a lotus seed.' },
              { s: 'Dhruv', t: '...Later I find one inner seal WAS forged. A spoofed sender. It got away.' },
              { s: 'Ānvi', t: 'IP spoofing is real. Checking costs time; not checking costs trust. Both choices have a price.' }] },
          { text: 'Check every inner seal, even if it\'s slow.', vigilance: 1, set: { l07_inspected: true }, clue: 'forged_seal',
            reply: [
              { s: 'Dhruv', t: 'AH-HA! One inner seal is forged. The sender address is a lie: spoofed!' },
              { s: 'Dhruv', t: '...and the healer\'s letter reaches the valley a day late. Hm.' },
              { s: 'Ānvi', t: 'Real networks filter spoofed sources at their edges, so checks don\'t stall everyone.' }] }
        ] } }
      ],
      again: [{ s: 'Dhruv', t: 'Outer seal changes every hop. Inner seal stays. I have written it on my hand.' }] },
    { type: 'clue', id: 'forged_seal', virtual: true, title: 'The forged inner seal', text: 'Inner seal claims to be from 192.0.2.7, but the letter arrived from the wrong river entirely. A spoofed source address.' },

    // ---------- Floor 4: Transport ----------
    { type: 'sign', id: 'f4_sign', model: 'banner', label: 'Floor 4 · Transport', x: 22, z: 1.5,
      text: 'FLOOR 4 · TRANSPORT. App-to-app delivery using ports. TCP (reliable) and UDP (fast). Unit: segments (TCP), datagrams (UDP).' },
    { type: 'station', id: 'job_board', model: 'terminal', label: 'The Job Board', x: 0, z: -1,
      objective: 'Match each floor to its job',
      teach: [
        { t: 'The OSI model splits networking into 7 jobs, so each can be built, swapped and fixed on its own.',
          d: { type: 'stack', layers: ['7 Application', '6 Presentation', '5 Session', '4 Transport', '3 Network', '2 Data Link', '1 Physical'], highlight: 3 } },
        { t: 'Lower floors move signals. Middle floors find the way. Upper floors care what the message means.' }
      ],
      challenge: { kind: 'match', q: 'Pin each floor\'s job card to the right floor.',
        pairs: [['1 Physical', 'Moves raw bits as voltage, light or radio'], ['2 Data Link', 'Delivers frames to a neighbour by MAC'],
          ['3 Network', 'Routes packets across networks by IP'], ['4 Transport', 'App-to-app delivery using ports (TCP/UDP)'],
          ['6 Presentation', 'Formats, compresses, encrypts data'], ['7 Application', 'Speaks for your program: HTTP, DNS, SMTP']],
        hint: 'Climb in your head: signal, neighbour, path, app-to-app... then meaning.',
        why: 'Each floor has one job. (Floor 5, Session, opens, keeps and closes conversations between apps.)' },
      learn: { title: 'What each layer does', text: '1 bits on the medium · 2 frames to a neighbour (MAC) · 3 packets across networks (IP) · 4 app-to-app with ports (TCP/UDP) · 5 sessions · 6 format and encryption · 7 the protocols your apps speak (HTTP, DNS, SMTP).' } },

    // ---------- Floor 5: Session ----------
    { type: 'sign', id: 'f5_sign', model: 'banner', label: 'Floor 5 · Session', x: -22, z: -7,
      text: 'FLOOR 5 · SESSION. Opens, keeps and closes conversations between applications. Think: staying logged in.' },
    { type: 'station', id: 'pdu_names', model: 'loom', label: 'The Envelope Loom', x: 3, z: -10,
      objective: 'Name every wrapping on the way down',
      teach: [
        { t: 'Going down the tower, each layer wraps the message in its own header, like envelopes inside envelopes. This is encapsulation.',
          d: { type: 'frame', parts: [['Eth header', '14 B'], ['IP header', '20 B'], ['TCP header', '20 B'], ['Data', '...'], ['FCS', '4 B']] } },
        { t: 'Each wrapped form has a name, its PDU (protocol data unit): Data at the top, then Segment, Packet, Frame, Bits.',
          d: { type: 'stack', layers: ['Data (L5-7)', 'Segment (L4)', 'Packet (L3)', 'Frame (L2)', 'Bits (L1)'], highlight: 2 } }
      ],
      challenge: { kind: 'fields', q: 'Name the PDU at each floor.',
        fields: [
          { label: 'L7 Application', options: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], answer: 0 },
          { label: 'L4 Transport (TCP)', options: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], answer: 1 },
          { label: 'L3 Network', options: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], answer: 2 },
          { label: 'L2 Data Link', options: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], answer: 3 },
          { label: 'L1 Physical', options: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], answer: 4 }
        ],
        hint: 'Remember the slogan: Do Some People Fear Birds? Data, Segment, Packet, Frame, Bits.',
        why: 'Data → Segment → Packet → Frame → Bits. (With UDP, the L4 unit is called a datagram.)' },
      learn: { title: 'PDUs', text: 'Protocol Data Units, top down: Data (5-7) → Segment (4, TCP; a UDP one is a datagram) → Packet (3) → Frame (2, header plus FCS trailer) → Bits (1). Saying "frame" or "packet" tells an engineer exactly which layer you mean.' } },

    // ---------- Floor 6: Presentation ----------
    { type: 'sign', id: 'f6_sign', model: 'banner', label: 'Floor 6 · Presentation', x: 22, z: -16.5,
      text: 'FLOOR 6 · PRESENTATION. Formats data so both sides understand it: character sets, compression, encryption.' },
    { type: 'station', id: 'two_towers', model: 'mirror', label: 'The Mirror of Two Towers', x: -2, z: -19,
      objective: 'Fold seven floors into four',
      teach: [
        { t: 'Real networks run on the TCP/IP model: 4 layers. It folds OSI\'s seven into Application, Transport, Internet, Link.',
          d: { type: 'stack', layers: ['Application (OSI 5-7)', 'Transport (OSI 4)', 'Internet (OSI 3)', 'Link (OSI 1-2)'], highlight: 2 } },
        { t: 'OSI is the map engineers talk in ("a layer 2 issue"). TCP/IP is the road the internet is actually built on.' }
      ],
      challenge: { kind: 'sort', q: 'The mirror shows a four-floor tower. Where does each OSI floor land?',
        buckets: ['Application', 'Transport', 'Internet', 'Link'],
        items: [['Application (7)', 0], ['Presentation (6)', 0], ['Session (5)', 0], ['Transport (4)', 1], ['Network (3)', 2], ['Data Link (2)', 3], ['Physical (1)', 3]],
        hint: 'The top three squash together. So do the bottom two.',
        why: 'TCP/IP: Application = OSI 5-7, Transport = 4, Internet = 3, Link (Network Access) = 1-2. Some textbooks use a 5-layer mix that keeps Physical separate.' },
      learn: { title: 'TCP/IP model', text: 'Four layers: Application (HTTP, DNS, SSH), Transport (TCP, UDP), Internet (IP, ICMP), Link (Ethernet, Wi-Fi). It is the model the internet actually runs on; OSI\'s seven layers are the shared vocabulary for talking about it.' } },
    { type: 'clue', id: 'captured_frame', model: 'scroll', label: 'Sliced letter', x: -20, z: -21, hidden: 'echo',
      title: 'A sliced-open letter', text: 'Cut layer by layer: [Ethernet header | IP header | TCP header to port 443 | data: "password=lotus12" | FCS trailer]' },

    // ---------- Floor 7: Application ----------
    { type: 'sign', id: 'f7_sign', model: 'banner', label: 'Floor 7 · Application', x: -22, z: -25.5,
      text: 'FLOOR 7 · APPLICATION. Where programs speak: HTTP for the web, DNS for names, SMTP for mail, SSH for remote shells.' },
    { type: 'npc', id: 'ila', model: 'scribe', label: 'Grandmother Ila', x: 10, z: -28,
      talk: [
        { s: 'Ila', t: 'Oh, a visitor! I\'m Ila. I wrap letters. Envelope in an envelope in an envelope. Bliss.' },
        { s: 'Ila', t: 'A message is born up here on floor seven as plain words. Each floor below adds its own wrapper.' },
        { s: 'Ila', t: 'Would you carry this one down to Bhanu? He turns it into drumbeats. Bits.' },
        { s: 'Ila', t: 'And mind the riddle on my desk. My vault is fussier than I am. Barely.' }
      ],
      again: [{ s: 'Ila', t: 'Down, down, down. Every floor adds a wrapper. Every floor at the other end removes one.' }] },
    { type: 'courier', id: 'wrapped_letter', model: 'scroll', label: 'Ila\'s wrapped letter', x: 15, z: -31,
      objective: 'Carry Ila\'s letter down to Bhanu', item: 'Seven-times-wrapped letter', to: 'bhanu',
      learn: { title: 'Encapsulation', text: 'Sending = wrapping, top floor down. Data gets a TCP header (segment), then an IP header (packet), then an Ethernet header and FCS trailer (frame), then leaves as bits. The receiver unwraps in reverse: decapsulation.' } },
    { type: 'clue', id: 'ila_riddle', model: 'scroll', label: 'Riddle on Ila\'s desk', x: -6, z: -30,
      title: 'Ila\'s riddle', text: '"My seal-code is three floors: where the true-name reader works, where the river-chooser works, and where letters are finally read."' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'hum', kind: 'noise', path: [[-20, 23.5], [10, 23.5]], speed: 3, radius: 0.8 },
    { type: 'hazard', id: 'spoofer', kind: 'spoof', path: [[-12, 5], [10, 5]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'garble', kind: 'noise', path: [[-15, -13], [-4, -13]], speed: 3, radius: 0.8 },

    // ---------- deco ----------
    { type: 'deco', model: 'drum', x: -12.5, z: 28 },
    { type: 'deco', model: 'drum', x: -14, z: 25.5, scale: 0.8 },
    { type: 'deco', model: 'cable', x: 0, z: 23 },
    { type: 'deco', model: 'lamp', x: -23, z: 23 },
    { type: 'deco', model: 'pillar', x: 20, z: 33 },
    { type: 'deco', model: 'pillar', x: -20, z: 28 },
    { type: 'deco', model: 'switch', x: -14, z: 19 },
    { type: 'deco', model: 'cable', x: 8, z: 15 },
    { type: 'deco', model: 'lamp', x: -23, z: 14.5 },
    { type: 'deco', model: 'pillar', x: 10, z: 20 },
    { type: 'deco', model: 'router', x: 12, z: 6 },
    { type: 'deco', model: 'router', x: -8, z: 10 },
    { type: 'deco', model: 'lamp', x: 13, z: 11 },
    { type: 'deco', model: 'bell', x: -10, z: 1 },
    { type: 'deco', model: 'server', x: 9, z: -3 },
    { type: 'deco', model: 'pillar', x: -22, z: 0 },
    { type: 'deco', model: 'bookstack', x: 12, z: -8 },
    { type: 'deco', model: 'scroll', x: -9, z: -12 },
    { type: 'deco', model: 'lamp', x: 13, z: -13 },
    { type: 'deco', model: 'mirror', x: 8, z: -21 },
    { type: 'deco', model: 'statue', x: -12, z: -17 },
    { type: 'deco', model: 'pillar', x: 12, z: -16.5 },
    { type: 'deco', model: 'shelf', x: 20, z: -27 },
    { type: 'deco', model: 'bookstack', x: 22, z: -32 },
    { type: 'deco', model: 'lamp', x: -5, z: -26 },
    { type: 'deco', model: 'lamp', x: 5, z: -26 },
    { type: 'deco', model: 'altar', x: -13, z: -32 },
    { type: 'deco', model: 'banner', x: 6, z: -33 }
  ],
  vault: {
    x: 0, z: -31, title: 'Ila\'s Envelope Vault',
    intro: [
      { s: 'Ila', t: 'My vault. Four seals. Each one is wrapped around something you learned on the way up.' }
    ],
    locks: [
      { name: 'The Riddle Seal', clues: ['ila_riddle'],
        challenge: { kind: 'input', q: 'Ila\'s seal-code: the floor numbers of the true-name reader, the river-chooser, and where letters are read.',
          answers: ['237', '2,3,7', '2-3-7', '2.3.7'], placeholder: 'three digits',
          hint: 'True-names are MAC addresses (read by a switch). Rivers are routes (chosen by a router). Letters are read by applications.',
          why: 'Switch = Layer 2, router = Layer 3, applications = Layer 7. Seal-code 237.' } },
      { name: 'The Sliced Letter', clues: ['captured_frame'],
        challenge: { kind: 'fields', q: 'The sliced-open letter from floor six. Which part does each reader need?',
          d: { type: 'frame', parts: [['Ethernet hdr', '14 B'], ['IP hdr', '20 B'], ['TCP hdr', '20 B'], ['Data', 'password=...'], ['FCS', '4 B']] },
          fields: [
            { label: 'A switch forwards using the...', options: ['Ethernet header', 'IP header', 'TCP header', 'Data', 'FCS trailer'], answer: 0 },
            { label: 'A router picks the next hop from the...', options: ['Ethernet header', 'IP header', 'TCP header', 'Data', 'FCS trailer'], answer: 1 },
            { label: 'Port 443 is written in the...', options: ['Ethernet header', 'IP header', 'TCP header', 'Data', 'FCS trailer'], answer: 2 },
            { label: 'Transit damage is caught by the...', options: ['Ethernet header', 'IP header', 'TCP header', 'Data', 'FCS trailer'], answer: 4 }
          ],
          hint: 'Switch = layer 2, router = layer 3, ports = layer 4. The trailer at the very end is a checksum.',
          why: 'Switches read L2, routers L3, ports sit in L4, FCS is a checksum. And that password sits in plain data: without encryption, anyone capturing it can read it.' } },
      { name: 'The Unwrapping',
        challenge: { kind: 'order', q: 'A letter arrives at Bhanu\'s drum and climbs to its reader. Order its unwrapping, first to last.',
          items: ['Bits', 'Frame', 'Packet', 'Segment', 'Data'],
          hint: 'The receiver works from the ground floor upward.',
          why: 'Decapsulation runs bottom-up: each floor strips its own header and hands the rest upstairs.' } },
      { name: 'Bhanu\'s Complaint Box', clues: ['complaint_box'],
        challenge: { kind: 'sort', q: 'Sort the help-desk slips by the floor that is broken.',
          buckets: ['Layer 1', 'Layer 3', 'Layer 7'],
          items: [['No link light: a rat chewed the cable', 0], ['Fibre bent too tight; the light leaks out', 0],
            ['Wrong default gateway typed in', 1], ['Router has no route to the far network', 1],
            ['Ping works, but the site says 404 Not Found', 2], ['Mail app rejects the password', 2]],
          hint: 'Signal problem, path problem, or application problem?',
          why: 'Troubleshoot bottom-up: link light (L1), addressing and routes (L3), then the application (L7). If ping works, floors 1-3 are fine.' } }
    ]
  }
});
