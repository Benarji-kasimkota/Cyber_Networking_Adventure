// INDRAJĀLA — Level 4: The Gatehouse of True-Names  (Guild of the Conch)
// Teaches: MAC addresses & OUI, Ethernet frames, hub vs switch, MAC learning, broadcast, collision vs broadcast domains.
// Chhāyā's first appearance.
GAME.registerLevel({
  id: 4,
  title: 'The Gatehouse of True-Names',
  realm: 'The Gatehouse of True-Names',
  concept: 'MAC addresses, frames and switches',
  designer: 'Guild of the Conch',
  theme: 'dark',
  size: [60, 60],
  start: [0, 25],
  unlock: null,

  intro: [
    { s: 'Ānvi', t: 'The Gatehouse of True-Names. Every jewel that passes through here is known by its name. Or should be.' },
    { s: 'Ānvi', t: 'In the village you saw messages move. Here you\'ll see how they find the RIGHT door.' },
    { s: 'Ānvi', t: 'Keeper Vasu runs the gate. Old Haldi... shouts. You\'ll know him when you hear him.' },
    { s: 'Ānvi', t: 'And {name}: the masked one who was asking about you is here. Be polite. Give them nothing.' }
  ],

  outro: [
    { s: 'Vasu', t: 'Ledger balanced. Doors sorted. Broadcasts kept inside the yard where they belong. Satisfactory.' },
    { if: 'l04_gave_name',
      then: [{ s: 'Ānvi', t: 'Your true-name is out there now, worn by a shadow. Identity can be stolen, {name}. Guard yours.' }],
      else: [{ if: 'l04_shared_bread',
        then: [{ s: 'Ānvi', t: 'You fed the masked one and gave away nothing. Kind AND careful. That is rarer than you think.' }],
        else: [{ s: 'Ānvi', t: 'You sent the masked one away. Good. Remember that voice. We will hear it again.' }] }] },
    { s: 'Ānvi', t: 'True-names only work inside one yard. To cross the whole mountain, jewels need a second name: a number.' },
    { s: 'Ānvi', t: 'Onward to the Hall of Numbers. Bring the binary you learned in the caves. You\'ll need every bit.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'chhaya', model: 'masked', label: 'A masked stranger', x: 10, z: 18,
      talk: [
        { s: 'Chhāyā', t: 'Well, well. A little messenger, walking all the way up the mountain. How tiring that must be.' },
        { s: 'Chhāyā', t: 'I am Chhāyā. Just a friend to travellers. Vasu\'s gate is so slow, isn\'t it? Ledgers. Stamps. Rules.' },
        { s: 'Chhāyā', t: 'Let me carry your true-name for you, little messenger. Tell it to me, and your seal-word, and I\'ll walk you through.' },
        { choice: { prompt: 'Chhāyā holds out a gloved hand. "Two lotus seeds for your trouble, of course."', options: [
          { text: 'Tell Chhāyā your true-name and seal-word.', seeds: 2, vigilance: -1, add: { chhaya_fooled: 1 }, set: { l04_gave_name: true },
            reply: [{ s: 'Chhāyā', t: 'Mmm. Thank you. I will wear it... carefully.' },
                    { s: 'Ānvi', t: '{name}! Never hand a secret to a stranger, however silky the voice. That trick has a name: social engineering.' }] },
          { text: 'No. And step away from the gate.', vigilance: 1, set: { l04_refused: true },
            reply: [{ s: 'Chhāyā', t: 'Sharp little thing. We will meet again, higher up.' }] },
          { text: 'No secrets. But sit, share my flatbread.', harmony: 1, add: { chhaya_kind: 1 }, set: { l04_shared_bread: true },
            reply: [{ s: 'Chhāyā', t: '...Bread? Nobody has offered me bread in a long, long time.' },
                    { s: 'Chhāyā', t: 'Keep your secrets then, messenger. Keep them well.' }] }
        ] } }
      ],
      again: [
        { if: 'l04_gave_name',
          then: [{ s: 'Chhāyā', t: 'Your true-name fits me beautifully. Like a glove.' }],
          else: [{ s: 'Chhāyā', t: 'Still walking? How very diligent of you.' }] }
      ] },

    { type: 'npc', id: 'meera', model: 'monk', label: 'Meera the pilgrim', x: -14, z: 20,
      talk: [
        { s: 'Meera', t: 'Peace, messenger. I am Meera, walking to the summit. Twelve years now. I am in no hurry.' },
        { s: 'Meera', t: 'My true-name? Vasu stamped it on my wrist: 00:1A:2B:3C:4D:01. Is there post for me?' },
        { s: 'Meera', t: 'If a frame is addressed to me, I take it gladly. If it is for someone else, I gladly ignore it.' }
      ],
      again: [{ s: 'Meera', t: 'Every card on this mountain checks the destination name first. Mine says ...4D:01.' }] },

    { type: 'npc', id: 'haldi', model: 'elder', label: 'Old Haldi, the crier', x: -18, z: 5,
      talk: [
        { s: 'Haldi', t: 'HALDI\'S THE NAME! TRUE-NAME 00:1A:2B:3C:4D:02! I\'M THE HUB OF THIS YARD!' },
        { s: 'Haldi', t: 'WHAT COMES IN, I SHOUT OUT. TO EVERYBODY. YES, EVEN YOUR LOVE LETTERS. NO, I CAN\'T WHISPER.' },
        { s: 'Haldi', t: 'TWO PEOPLE TALK AT ONCE? CRASH! A COLLISION! THEN EVERYONE WAITS A RANDOM MOMENT AND TRIES AGAIN.' },
        { s: 'Haldi', t: 'I HEARD THREE FRAMES TONIGHT. COPIED \'EM DOWN. CAN\'T READ \'EM. YOU TAKE IT!' },
        { give: 'captured_frames' },
        { s: 'Ānvi', t: 'Notice: a hub lets ANYONE nearby overhear every frame. One reason switches replaced hubs.' }
      ],
      again: [{ s: 'Haldi', t: 'WHAT? YES? HELLO! STILL SHOUTING! IT\'S MY JOB!' }] },

    { type: 'npc', id: 'vasu', model: 'guard', label: 'Keeper Vasu', x: 8, z: 1,
      talk: [
        { s: 'Vasu', t: 'Keeper Vasu. I keep the gate\'s ledger: each true-name, and the door it came through. Every frame. No exceptions.' },
        { s: 'Vasu', t: 'My own true-name ends in :04. I live behind door four. I sort; I do not shout. Unlike SOME people.' },
        { s: 'Vasu', t: 'I lost a page of my ledger in the dark east yard. Echo for it. Read it, by all means. It is very well kept.' },
        { if: 'l04_gave_name',
          then: [{ s: 'Vasu', t: 'Odd. A shadow just came through the east door wearing YOUR true-name. MACs can be faked: we call it spoofing.' }] }
      ],
      again: [
        { if: 'l04_gave_name',
          then: [{ s: 'Vasu', t: 'Real gates use "port security": only known true-names per door. Someone out there is wearing yours.' }],
          else: [{ s: 'Vasu', t: 'Known true-name: one door. Unknown: I flood every other door. That is the whole art.' }] }
      ] },

    // ---------- trials ----------
    { type: 'station', id: 'true_name_stone', model: 'statue', label: 'Stone of True-Names', x: -4, z: 16,
      objective: 'Read the Stone of True-Names',
      teach: [
        { t: 'Every jewel has a true-name carved by its maker. In real networks this is a MAC ADDRESS: 48 bits, built into each network card.' },
        { t: 'It\'s written as 12 hex digits in 6 pairs, like 3C:22:FB:9A:1E:07. The first 3 bytes are the maker\'s mark: the OUI.',
          d: { type: 'frame', parts: [['OUI (maker)', '3 bytes'], ['Device number', '3 bytes']] } },
        { t: 'A MAC is only used inside one local network. It\'s carved in by the maker, but software can fake it. Remember that.' }
      ],
      challenge: { kind: 'choice', q: 'Which of these is a valid MAC address?',
        options: ['3C:22:FB:9A:1E:07', '192.168.1.10', '3C:22:FB:9A:1E', '3G:22:FB:9A:1E:07'], answer: 0,
        hint: 'Count the pairs (you need 6) and check every character is hex: 0–9 or A–F.',
        why: 'Six pairs of hex = 48 bits. 192.168.1.10 is an IP address (next level!), the third is one pair short, and G isn\'t hex.' },
      learn: { title: 'MAC address', text: 'A MAC address is a 48-bit hardware address written as 12 hex digits (3C:22:FB:9A:1E:07). The first 24 bits are the OUI, the maker\'s ID. Used for delivery inside one local network. It can be spoofed.' } },

    { type: 'courier', id: 'stray_frame', model: 'chest', label: 'Gate post-box', x: 5, z: 11,
      objective: 'Deliver the frame to 00:1A:2B:3C:4D:01', item: 'Frame for 00:1A:2B:3C:4D:01', to: 'meera',
      learn: { title: 'Unicast delivery', text: 'A frame addressed to ONE MAC is unicast: only that device should take it. You checked true-names to find the right person, exactly like a switch using its MAC table. Everyone else ignores frames not meant for them.' } },

    { type: 'station', id: 'frame_forge', model: 'altar', label: 'The frame forge', x: 19, z: 9,
      objective: 'Forge an Ethernet frame',
      teach: [
        { t: 'On the wire, messages ride inside an ETHERNET FRAME: an envelope with addresses on the front and a checksum at the back.',
          d: { type: 'frame', parts: [['Dst MAC', '6B'], ['Src MAC', '6B'], ['Type', '2B'], ['Payload', '46–1500B'], ['FCS', '4B']] } },
        { t: 'Destination comes FIRST. EtherType names what\'s inside the payload.',
          d: { type: 'table', rows: [['EtherType', 'Payload inside'], ['0x0800', 'IPv4 packet'], ['0x0806', 'ARP message'], ['0x86DD', 'IPv6 packet']] } },
        { t: 'FCS (Frame Check Sequence) is a CRC-32 checksum of the frame. If bits were damaged on the way, it won\'t match and the frame is dropped.' }
      ],
      challenge: { kind: 'order', q: 'Forge a frame: put its parts in the order they travel down the wire.',
        items: ['Destination MAC (6 bytes)', 'Source MAC (6 bytes)', 'EtherType (2 bytes)', 'Payload (46–1500 bytes)', 'FCS checksum (4 bytes)'],
        why: 'Destination first, so a switch can start deciding at once; FCS last, because it checks everything before it.' },
      learn: { title: 'Ethernet frame', text: 'Ethernet II frame: destination MAC, source MAC, EtherType (0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6), payload (46–1500 bytes), then a 4-byte FCS (CRC-32) to detect damage. A frame carries data across one link.' } },

    { type: 'station', id: 'hub_vs_switch', model: 'switch', label: 'Hub or switch?', x: -15, z: -2,
      objective: 'Tell Haldi the hub from Vasu the switch',
      teach: [
        { t: 'Haldi is a HUB: whatever arrives, he repeats out of every port. Everyone hears everything. Two talk at once? Collision!',
          d: { type: 'net', nodes: [
            { id: 'h', label: 'Hub', x: 50, y: 50, kind: 'hub' }, { id: 'a', label: 'A', x: 12, y: 20, kind: 'pc' },
            { id: 'b', label: 'B', x: 88, y: 20, kind: 'pc' }, { id: 'c', label: 'C', x: 12, y: 82, kind: 'pc' }, { id: 'e', label: 'D', x: 88, y: 82, kind: 'pc' } ],
            links: [['a', 'h'], ['b', 'h'], ['c', 'h'], ['e', 'h']], pulse: ['a', 'h', 'b'] } },
        { t: 'Vasu is a SWITCH: he reads the destination MAC and sends the frame ONLY out the right port. Private, and no collisions.',
          d: { type: 'net', nodes: [
            { id: 's', label: 'Switch', x: 50, y: 50, kind: 'switch' }, { id: 'a', label: 'A', x: 12, y: 20, kind: 'pc' },
            { id: 'b', label: 'B', x: 88, y: 20, kind: 'pc' }, { id: 'c', label: 'C', x: 12, y: 82, kind: 'pc' }, { id: 'e', label: 'D', x: 88, y: 82, kind: 'pc' } ],
            links: [['a', 's'], ['b', 's'], ['c', 's'], ['e', 's']], pulse: ['a', 's', 'e'] } },
        { t: 'COLLISION domain: who can crash into each other. BROADCAST domain: who hears a broadcast. Every switch port is its own collision domain.' }
      ],
      challenge: { kind: 'sort', q: 'Is each one true of a hub or of a switch?',
        buckets: ['Hub', 'Switch'],
        items: [['Repeats every frame out of every port', 0], ['All ports share one collision domain', 0], ['Works at Layer 1: just repeats bits', 0],
                ['Learns which MAC lives on which port', 1], ['Each port is its own collision domain', 1],
                ['Sends a frame only toward its destination', 1], ['Works at Layer 2: reads MAC addresses', 1]],
        hint: 'A hub only repeats raw bits (engineers call that Layer 1). A switch reads MAC addresses (Layer 2). You will climb those floors in the Tower.',
        why: 'Hubs are dumb repeaters (Layer 1); switches read MACs (Layer 2). Hubs are nearly extinct: they leak every frame to everyone and cause collisions.' },
      learn: { title: 'Hub vs switch', text: 'A hub repeats every bit to every port: one shared collision domain, and anyone can eavesdrop. A switch learns MACs and forwards frames only where they belong: each port is its own collision domain. All ports still share one broadcast domain.' } },

    { type: 'station', id: 'mac_table', model: 'shelf', label: 'Vasu\'s ledger desk', x: 14, z: -1,
      objective: 'Learn how Vasu fills his ledger',
      teach: [
        { t: 'A switch keeps a MAC TABLE: which true-name lives behind which port. It learns by reading the SOURCE of every frame.',
          d: { type: 'table', rows: [['Port', 'MAC learned'], ['1', '00:1A:2B:3C:4D:01'], ['2', '00:1A:2B:3C:4D:02'], ['4', '00:1A:2B:3C:4D:04']] } },
        { t: 'Destination known? Send it out that one port. Unknown? FLOOD: copy it out every port except the one it came in on.' }
      ],
      challenge: { kind: 'choice', q: 'Vasu\'s table is EMPTY. A frame from …:AA arrives on port 1, going to …:BB. What does the switch do?',
        options: ['Drops it: the destination is unknown', 'Learns AA is on port 1, then floods it out all other ports',
                  'Sends it back out port 1', 'Learns BB is on port 1'], answer: 1,
        hint: 'Switches learn from the SOURCE address. And they never throw away a frame just because the destination is new.',
        why: 'Learn the source, flood the unknown. When BB replies, the switch learns BB\'s port too, and stops flooding.' },
      learn: { title: 'MAC table learning', text: 'Switches note each frame\'s source MAC and arrival port. Known destination: forward out that port only. Unknown destination or broadcast: flood to all other ports. Unused entries age out (often after 300 seconds).' } },

    { type: 'beacons', id: 'broadcast_bells', label: 'Courtyard bell-jewels', shape: 'star', hub: [0, -13],
      points: [[-9, -11], [-5, -17], [5, -17], [9, -11], [0, -7]],
      prompt: 'A broadcast goes to EVERYONE. You are a frame to FF:FF:FF:FF:FF:FF: ring every bell-jewel in the courtyard.',
      objective: 'Ring every bell: be a broadcast',
      learn: { title: 'Broadcast', text: 'A frame to FF:FF:FF:FF:FF:FF (all 48 bits set to 1) is a broadcast: every device in the broadcast domain receives it. Useful for "who is out there?", noisy if overused. Routers do not pass broadcasts on.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'captured_frames', virtual: true, title: 'Haldi\'s scrawl',
      text: 'FRAME 1: TYPE 0x86DD. FRAME 2: TYPE 0x0806, TO FF:FF:FF:FF:FF:FF. FRAME 3: TYPE 0x0800. CAN\'T READ, BUT I CAN COPY! — H.' },
    { type: 'clue', id: 'oui_list', model: 'scroll', label: 'Notice on Vasu\'s wall', x: 12, z: 6,
      title: 'Makers\' marks (OUI)', text: 'Copied from the real world\'s OUI register: 00:00:0C = Cisco · 00:50:56 = VMware (virtual machines) · B8:27:EB = Raspberry Pi.' },
    { type: 'clue', id: 'chhaya_pass', model: 'scroll', label: 'A dropped gate-pass', x: 21, z: 22, hidden: 'echo',
      title: 'Chhāyā\'s dropped pass', text: 'Gate-pass: "Bearer is a genuine CISCO gate-lamp, true-name 00:50:56:C0:00:08. Let it through." Signed with a flourish.' },
    { type: 'clue', id: 'ledger_page', model: 'scroll', label: 'Torn ledger page', x: 25, z: -17, hidden: 'echo',
      title: 'Vasu\'s ledger page', text: 'Port 1 → 00:1A:2B:3C:4D:01 · Port 2 → 00:1A:2B:3C:4D:02 · Port 4 → 00:1A:2B:3C:4D:04 · Port 3 → (nothing learned yet)' },
    { type: 'clue', id: 'gate_plan', model: 'scroll', label: 'Gate plan', x: -24, z: -13,
      title: 'Plan of the gate', text: 'Vasu\'s switch has 4 doors. Door 1 → Haldi\'s HUB, which has 4 stalls on it. Doors 2, 3 and 4 → one traveller each.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'shadow_a', kind: 'spoof', path: [[15, 25], [25, 14]], speed: 2.8, radius: 0.9, chase: 5 },
    { type: 'hazard', id: 'sparks', kind: 'noise', path: [[-27, -7], [-11, -7]], speed: 3.2, radius: 0.8 },
    { type: 'hazard', id: 'shadow_b', kind: 'spoof', path: [[-7, -23.5], [7, -23.5]], speed: 3, radius: 0.9 },

    // ---------- signs ----------
    { type: 'sign', id: 'sign_gate', model: 'banner', label: 'Gate rules', x: 4, z: 21,
      text: 'GATE RULES: 1. State your true-name. 2. Frames go to the door of their destination. 3. No shouting (Haldi, this means you).' },

    // ---------- walls ----------
    { type: 'wall', from: [-30, -21], to: [-4, -21], h: 2.5 },
    { type: 'wall', from: [4, -21], to: [30, -21], h: 2.5 },
    { type: 'wall', from: [-9, 12], to: [-9, 3], h: 2 },
    { type: 'wall', from: [-9, -3], to: [-9, -7], h: 2 },
    { type: 'wall', from: [20, -6], to: [30, -6], h: 2 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: 0, z: 28 },
    { type: 'deco', model: 'lamp', x: -3, z: 27 }, { type: 'deco', model: 'lamp', x: 3, z: 27 },
    { type: 'deco', model: 'tower', x: 0, z: 4 },
    { type: 'deco', model: 'arch', x: -4, z: 0, rot: 1.57 }, { type: 'deco', model: 'arch', x: 4, z: 0, rot: 1.57 },
    { type: 'deco', model: 'arch', x: 0, z: 8.5 }, { type: 'deco', model: 'arch', x: 0, z: -0.5 },
    { type: 'deco', model: 'banner', x: 10, z: 8 }, { type: 'deco', model: 'bookstack', x: 16, z: 3 },
    { type: 'deco', model: 'lamp', x: -17, z: 23 }, { type: 'deco', model: 'tree', x: -22, z: 17 },
    { type: 'deco', model: 'rock', x: -26, z: 24 },
    { type: 'deco', model: 'drum', x: -22, z: 8 }, { type: 'deco', model: 'pot', x: -24, z: 2 },
    { type: 'deco', model: 'fence', x: -20, z: -1 }, { type: 'deco', model: 'cart', x: -26, z: -2 },
    { type: 'deco', model: 'ruin', x: 25, z: 25 }, { type: 'deco', model: 'rock', x: 27, z: 9 },
    { type: 'deco', model: 'mirror', x: 24, z: -12 },
    { type: 'deco', model: 'statue', x: 14, z: -16 }, { type: 'deco', model: 'statue', x: -14, z: -16 },
    { type: 'deco', model: 'flag', x: -4.5, z: -22 }, { type: 'deco', model: 'flag', x: 4.5, z: -22 },
    { type: 'deco', model: 'pillar', x: -4, z: -27 }, { type: 'deco', model: 'pillar', x: 4, z: -27 },
    { type: 'deco', model: 'gate', x: -14, z: -26 }, { type: 'deco', model: 'gate', x: 14, z: -26 }
  ],

  vault: {
    x: 0, z: -26, title: 'The Gate of True-Names',
    intro: [
      { s: 'Vasu', t: 'The inner gate opens only for those who understand true-names. Four locks. Take your time. I always do.' }
    ],
    locks: [
      { name: 'The Maker\'s Mark', clues: ['oui_list', 'chhaya_pass'],
        challenge: { kind: 'choice', q: 'Chhāyā\'s dropped pass claims a "genuine Cisco gate-lamp", true-name 00:50:56:C0:00:08. What made it really?',
          options: ['A real Cisco device', 'A VMware virtual machine', 'A Raspberry Pi', 'Nobody: it is a broadcast'], answer: 1,
          hint: 'Only the first 3 bytes are the maker\'s mark. Compare them with the notice on Vasu\'s wall.',
          why: '00:50:56 is VMware\'s OUI: a virtual network card, not a lamp. Checking OUIs helps spot fakes, but MACs can be forged too.' } },
      { name: 'The Ledger Lock', clues: ['ledger_page'],
        challenge: { kind: 'fields', q: 'Vasu\'s ledger page in hand: frames arrive on port 4. Where does the switch send each one?',
          fields: [
            { label: 'Frame to …:4D:01', options: ['Port 1 only', 'Every port except 4', 'Back out port 4'], answer: 0 },
            { label: 'Frame to …:4D:03 (not in table)', options: ['Port 3 only', 'Every port except 4', 'Dropped'], answer: 1 },
            { label: 'Frame to FF:FF:FF:FF:FF:FF', options: ['Port 1 only', 'Every port except 4', 'Dropped'], answer: 1 } ],
          hint: 'Port 3 has learned nothing, so the switch can\'t know …:03 lives there.',
          why: 'Known MAC: one port. Unknown MAC: flood (even if you suspect port 3, the switch doesn\'t know yet). Broadcast: everyone but the sender.' } },
      { name: 'The Three Frames', clues: ['captured_frames'],
        challenge: { kind: 'match', q: 'Haldi copied three frames he overheard. Read their EtherTypes: what is inside each?',
          pairs: [['Frame 1', 'An IPv6 packet'], ['Frame 2', 'An ARP "who-has?" broadcast'], ['Frame 3', 'An IPv4 packet']],
          hint: 'The frame forge\'s table: 0x0800, 0x0806, 0x86DD.',
          why: '0x86DD = IPv6, 0x0806 = ARP (often broadcast to FF:FF:FF:FF:FF:FF), 0x0800 = IPv4. And Haldi, a hub, let anyone copy them.' } },
      { name: 'The Domain Count', clues: ['gate_plan'],
        challenge: { kind: 'input', q: 'Read the gate plan. How many COLLISION domains are there in total?',
          answers: ['4', 'four'], placeholder: 'a number',
          hint: 'Each switch door is one collision domain. Everything on a hub shares a single one.',
          why: 'Four switch doors = 4 collision domains; Haldi\'s 4 stalls all share door 1\'s. And it\'s still ONE broadcast domain: only routers split those.' } }
    ]
  }
});
