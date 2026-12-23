GAME.registerLevel({
  id: 11,
  title: 'The Masked Market',
  realm: 'The Masked Market',
  concept: 'Private vs public addresses, NAT & PAT, port forwarding, IPv6',
  designer: 'Guild of the Peacock',
  theme: 'dark',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'Welcome to the Middle Net, {name}. Louder, busier. This is the Masked Market, open only at night.' },
    { s: 'Ānvi', t: 'Inside these walls every stall has a private name. Out past the north gate, they all wear ONE mask.' },
    { s: 'Ānvi', t: 'Kesar, the harbourmaster from the river, keeps that gate by night. His ledger is the whole trick.' },
    { s: 'Ānvi', t: 'Vritra loves crowds: easy to hide in. Keep your Echo (Q) ready. Things hide under masks here.' },
    { s: 'Ānvi', t: 'Learn the market, and Kesar\'s strongbox in the north will open the road onward.' }
  ],
  outro: [
    { s: 'Kesar', t: 'Ha! You read my ledger better than I do. Keep the mask, it suits you.' },
    { if: 'l11_rdp_open', then: [{ s: 'Kesar', t: 'And Noor\'s 3389 door? Bots knocked on it twice already. Close it when you can.' }] },
    { s: 'Ānvi', t: 'Private inside, public outside, NAT in between. And IPv6 waiting on the new road, with room for everyone.' },
    { s: 'Ānvi', t: 'Next the air itself sings. Mind whose songs you join, {name}.' }
  ],
  entities: [
    // ---------- inside the market (south) ----------
    { type: 'sign', id: 'market_sign', model: 'banner', label: 'Market notice', x: 5, z: 23,
      text: 'THE MASKED MARKET. Inside: private names, reused in every market. North gate: one public mask for all. Kesar keeps the ledger. No haggling with the mask.' },

    { type: 'npc', id: 'tara', model: 'child', label: 'Tara, lamp-runner', x: -12, z: 13,
      talk: [
        { s: 'Tara', t: 'Psst! I posted a letter to 127.0.0.1 and it came straight back to ME. Is the Net broken?' },
        { s: 'Ānvi', t: 'Not broken, little one. 127.0.0.1 means "myself". A letter to it never leaves your own house.' },
        { s: 'Ānvi', t: 'Real computers use it to test their own services: the loopback address. In IPv6 it is just ::1.' },
        { s: 'Tara', t: 'A boomerang address! I\'m writing that on my lamp. Here, take my note.' },
        { give: 'clue_tara' }
      ],
      again: [{ s: 'Tara', t: 'I sent a hundred letters to myself today. I\'m very popular.' }] },

    { type: 'station', id: 'stall_tags', model: 'terminal', label: 'Tag-Sorter\'s Desk', x: 13, z: 15,
      objective: 'Sort the stall tags: private or public',
      teach: [
        { t: 'Inside, stalls use private addresses. Three ranges are reserved for inside use only (RFC 1918).',
          d: { type: 'table', rows: [['Private range', 'CIDR', 'Runs from … to'], ['10.0.0.0', '/8', '10.0.0.0 – 10.255.255.255'], ['172.16.0.0', '/12', '172.16.0.0 – 172.31.255.255'], ['192.168.0.0', '/16', '192.168.0.0 – 192.168.255.255']] } },
        { t: 'Public addresses are unique on the whole Internet. Private ones are reused in millions of homes, so Internet routers refuse to carry them.',
          d: { type: 'net', nodes: [{ id: 'h1', label: 'Home A 192.168.1.5', x: 15, y: 25, kind: 'pc' }, { id: 'h2', label: 'Home B 192.168.1.5', x: 15, y: 75, kind: 'pc' }, { id: 'n', label: 'Internet', x: 80, y: 50, kind: 'cloud' }], links: [['h1', 'n', 'same name?!'], ['h2', 'n', 'same name?!']] } }
      ],
      challenge: { kind: 'sort', q: 'Sort the stall tags. Private (inside only) or public (routable on the Internet)?',
        buckets: ['Private', 'Public'],
        items: [['10.4.2.1', 0], ['172.20.5.5', 0], ['172.40.1.1', 1], ['192.168.0.10', 0], ['192.169.1.1', 1], ['8.8.8.8', 1], ['172.31.0.9', 0]],
        hint: 'For 172.x the second number must be 16 to 31. For 192.x the second number must be exactly 168.',
        why: '172 is private only from 172.16 to 172.31, and 192.168 is private but 192.169 is not. Check every octet the mask covers.' },
      learn: { title: 'Private addresses', text: '10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 are private (RFC 1918): reused inside homes and offices, never routed on the public Internet. Public addresses are globally unique and handed out by registries.' } },

    { type: 'clue', id: 'clue_stalls', model: 'scroll', label: 'Tag list', x: -21, z: 19,
      title: 'Tonight\'s stall tags', text: 'Stall tags hung tonight: 10.200.0.9 · 172.31.255.254 · 172.32.0.5 · 192.168.77.1. One tag lies about being "inside only".' },

    { type: 'pads', id: 'mask_bits', label: 'Floor of the /12', x: 0, z: 5, values: [128, 64, 32, 16, 8, 4, 2, 1], target: 240,
      prompt: '172.16.0.0/12 has mask 255.?.0.0. Light the 2nd octet of that mask: /12 = 8 bits in octet 1, then 4 more ones.',
      objective: 'Light the /12 mask octet',
      learn: { title: 'Why 172.16 to 172.31?', text: 'A /12 mask is 255.240.0.0. 240 = 11110000: the top 4 bits of the 2nd octet are fixed (0001, as in 16). The last 4 bits are free (0000 to 1111), so 172.16 up to 172.31 are all inside the block.' } },

    { type: 'npc', id: 'noor', model: 'scribe', label: 'Noor, cloth-weaver', x: -16, z: -1,
      talk: [
        { s: 'Noor', t: 'I am Noor. My stall is 192.168.1.66, and my ledger-box runs my whole cloth trade.' },
        { s: 'Noor', t: 'At home I\'d love to finish the accounts at night. Kesar says I need a port forward: outside 3389 to my box.' },
        { s: 'Ānvi', t: '3389 is RDP, remote desktop. Bots sweep the whole Internet for open 3389 every hour of every day.' },
        { choice: { prompt: 'Noor asks you to forward port 3389 straight to her ledger-box. What do you do?', options: [
          { text: 'Forward it. She needs her accounts.', harmony: 1, vigilance: -1, seeds: 1, set: { l11_rdp_open: true },
            reply: [{ s: 'Noor', t: 'Bless you! A seed for your trouble.' }, { s: 'Ānvi', t: 'Watch that door, {name}. Open doors get visitors.' }] },
          { text: 'Refuse. An open RDP door invites every bot.', vigilance: 1, harmony: -1, set: { l11_rdp_closed: true },
            reply: [{ s: 'Noor', t: 'Hmph. Accounts by lamplight, then.' }, { s: 'Ānvi', t: 'Hard, but right. Later you\'ll learn tunnels (VPNs) for exactly this.' }] },
          { text: 'Allow only her home\'s public IP (costs a seed)', harmony: 1, vigilance: 1, seeds: -1, set: { l11_rdp_limited: true },
            reply: [{ s: 'Noor', t: 'A door that only opens for my own face? Clever.' }, { s: 'Ānvi', t: 'Better. Still a door, though. Keep it locked with a strong password.' }] }
        ] } }
      ],
      again: [
        { if: 'l11_rdp_open', then: [{ s: 'Noor', t: 'Strange... my ledger-box shows logins from places I\'ve never been.' }],
          else: [{ s: 'Noor', t: 'Did a reply come for me? Kesar\'s ledger knows my port.' }] }
      ] },

    { type: 'npc', id: 'kesar', model: 'merchant', label: 'Kesar, mask-maker', x: 6, z: -4,
      talk: [
        { s: 'Kesar', t: 'Kesar, from the river crossing! New hat, same trade: by night I keep this gate. Masks! One face fits all!' },
        { s: 'Kesar', t: 'Inside, every stall has its own name. Outside, they all wear mine: 203.0.113.7. I swap names and write a ledger row.' },
        { s: 'Kesar', t: 'Inside name and port on the left. The public port I gave it on the right. Many stalls, ONE public face.' },
        { s: 'Kesar', t: 'Replies come back to my mask and a port. I check the ledger and hand them to the right stall.' },
        { s: 'Ānvi', t: 'That\'s NAT, Network Address Translation. Using ports to share one IP is PAT. Your home router does it right now.' },
        { s: 'Kesar', t: 'Strangers knocking first? No ledger row, no entry. Unless I write a permanent row: a port forward.' }
      ],
      again: [{ s: 'Kesar', t: 'No row in the ledger, no way in. That\'s my whole religion.' }] },

    { type: 'station', id: 'pat_ledger', model: 'chest', label: 'Kesar\'s Ledger', x: -6, z: -4,
      objective: 'Read the ledger: route a reply home',
      teach: [
        { t: 'Kesar wears one public mask, 203.0.113.7. Every outgoing letter gets a ledger row: inside IP:port ⇄ public port.',
          d: { type: 'net', nodes: [{ id: 'a', label: 'Stall .23', x: 12, y: 25, kind: 'pc' }, { id: 'b', label: 'Stall .42', x: 12, y: 75, kind: 'pc' }, { id: 'r', label: 'Kesar (NAT)', x: 52, y: 50, kind: 'router' }, { id: 'c', label: 'The Net', x: 88, y: 50, kind: 'cloud' }], links: [['a', 'r', '192.168.1.23'], ['b', 'r', '192.168.1.42'], ['r', 'c', '203.0.113.7']], pulse: ['a', 'r', 'c'] } },
        { t: 'This is PAT (NAT overload): many inside hosts share one public IP, told apart by port number.',
          d: { type: 'table', rows: [['Inside IP:port', 'Outside IP:port'], ['192.168.1.23:50001', '203.0.113.7:40001'], ['192.168.1.42:50777', '203.0.113.7:40002'], ['192.168.1.42:50778', '203.0.113.7:40003']] } }
      ],
      challenge: { kind: 'fields', q: 'A reply arrives for 203.0.113.7:40002. Use the ledger: how does Kesar rewrite the destination?',
        d: { type: 'table', rows: [['Inside IP:port', 'Outside IP:port'], ['192.168.1.23:50001', '203.0.113.7:40001'], ['192.168.1.42:50777', '203.0.113.7:40002'], ['192.168.1.42:50778', '203.0.113.7:40003']] },
        fields: [
          { label: 'New destination IP', options: ['203.0.113.7', '192.168.1.23', '192.168.1.42'], answer: 2 },
          { label: 'New destination port', options: ['40002', '50777', '50778'], answer: 1 }
        ],
        hint: 'Find 40002 in the Outside column, then read across to the Inside column.',
        why: 'Replies are matched on the public port. 40002 maps to 192.168.1.42:50777: that stall, and that exact program on it.' },
      learn: { title: 'NAT & PAT', text: 'NAT rewrites addresses at the border. PAT lets many private hosts share one public IP: the router keeps a table of inside IP:port ⇄ public port and reverses it for replies. It also eased IPv4 exhaustion.' } },

    // ---------- the gate wall ----------
    { type: 'wall', from: [-30, -9], to: [-3, -9], h: 2.5 },
    { type: 'wall', from: [3, -9], to: [30, -9], h: 2.5 },

    // ---------- outside (north): the public road ----------
    { type: 'courier', id: 'reply_parcel', model: 'scroll', label: 'Reply at the gate', x: -6, z: -13,
      objective: 'Bring the reply to the right stall', item: 'Reply for 203.0.113.7:40017', to: 'noor',
      learn: { title: 'Replies come home', text: 'Outside, a reply is addressed to the public mask and a port. The NAT router looks that port up, rewrites it to the private IP:port (here Noor\'s 192.168.1.66) and forwards it. No ledger row? Dropped.' } },

    { type: 'clue', id: 'clue_ledger', model: 'scroll', label: 'Torn page', x: -14, z: -12, hidden: 'echo',
      title: 'Torn ledger page', text: 'Kesar\'s PAT ledger, row 17: inside 192.168.1.66:51515 ⇄ outside 203.0.113.7:40017 (TCP). Ink still wet.' },

    { type: 'beacons', id: 'port_forward', label: 'Port-forward lamps', points: [[22, -21], [10, -13], [17, 7]], ordered: true, shape: 'chain',
      prompt: 'A pilgrim outside wants Tara\'s game stall. Light the path: caller outside → mask port 8080 → stall 192.168.1.50:80.',
      objective: 'Forward a port to the game stall',
      learn: { title: 'Port forwarding', text: 'Visitors who knock first have no ledger row, so NAT drops them. A port forward is a fixed rule: public port 8080 → 192.168.1.50:80. Each forward is a door to the whole Internet: open few, and watch them.' } },

    { type: 'npc', id: 'dhruv', model: 'elder', label: 'Anant, the address-elder', x: 14, z: -19,
      talk: [
        { s: 'Anant', t: 'When I was young, IPv4 gave us 2^32 names: 4,294,967,296. "Plenty!" we said.' },
        { s: 'Anant', t: 'Then every pot, lamp and phone wanted one. The central free pool ran dry in 2011.' },
        { s: 'Anant', t: 'NAT was our patch: one public mask for a whole market. It worked. Mostly.' },
        { s: 'Anant', t: 'The young ones built IPv6 instead: 128 bits. 2^128 names, about 3.4 × 10^38. Grains of sand weep.' },
        { s: 'Anant', t: 'They write it in hex, eight groups. Long! So there are rules for shortening. See my lantern.' }
      ],
      again: [{ s: 'Anant', t: 'Leading zeros go. One run of zero groups becomes ::. Only once! Twice and nobody knows how many.' }] },

    { type: 'station', id: 'v6_lantern', model: 'lamp', scale: 2, label: 'The IPv6 Lantern', x: -15, z: -20,
      objective: 'Shorten an IPv6 address',
      teach: [
        { t: 'IPv4 = 32 bits, about 4.3 billion addresses, and they ran out. IPv6 = 128 bits: 8 groups of 4 hex digits.',
          d: { type: 'frame', parts: [['2001', '16b'], ['0db8', '16b'], ['0000', '16b'], ['0000', '16b'], ['0008', '16b'], ['0800', '16b'], ['200c', '16b'], ['417a', '16b']] } },
        { t: 'Shorten: drop leading zeros in each group, then replace ONE run of all-zero groups with ::',
          d: { type: 'table', rows: [['Long form', 'Short form'], ['2001:0db8:0000:0000:0000:0000:0000:0001', '2001:db8::1'], ['0:0:0:0:0:0:0:1', '::1 (loopback)'], ['fe80:0:0:0:0:0:0:1', 'fe80::1 (link-local)']] } },
        { t: 'fe80::/10 is link-local: every IPv6 interface makes one, valid only on its own link. ::1 is loopback, like 127.0.0.1.' }
      ],
      challenge: { kind: 'input', q: 'Shorten fully: 2001:0db8:0000:0000:0008:0800:200c:417a',
        answers: ['2001:db8::8:800:200c:417a'], placeholder: 'e.g. 2001:db8::1',
        hint: 'Write each group without leading zeros (0db8 → db8), then squash the two zero groups into ::',
        why: 'Leading zeros vanish (0db8→db8, 0008→8, 0800→800) and the two all-zero groups become ::. A :: may appear only once.' },
      learn: { title: 'IPv6', text: '128-bit addresses in 8 hex groups. Shorten by dropping leading zeros and using :: once for a run of zero groups. fe80::/10 = link-local, ::1 = loopback, 2001:db8::/32 = documentation. With so many addresses, NAT is rarely needed.' } },

    { type: 'clue', id: 'clue_v6', model: 'lamp', label: 'Scratched lantern', x: 25, z: -13, hidden: 'echo',
      title: 'Scratched lantern', text: 'Scratched on the brass: fe80:0000:0000:0000:0a1b:00ff:fe2c:0003' },

    { type: 'clue', id: 'clue_tara', virtual: true, title: 'Tara\'s boomerang note', text: '127.0.0.1 = me (IPv4). ::1 = me (IPv6). Letters to these never leave home. - Tara' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'pickpocket1', kind: 'spoof', path: [[-24, 9], [-5, 9], [-5, 3], [-24, 3]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'pickpocket2', kind: 'spoof', path: [[7, 20], [24, 20], [24, 11]], speed: 2.2, radius: 0.8, chase: 5 },
    { type: 'hazard', id: 'road_noise', kind: 'noise', path: [[-25, -16], [25, -16]], speed: 3, radius: 1 },
    { type: 'hazard', id: 'coil_flood', kind: 'flood', path: [[-24, -24], [-6, -24], [-6, -20]], speed: 2.5, radius: 1.1 },

    // ---------- deco: inside market ----------
    { type: 'deco', model: 'hut', x: -24, z: 23 },
    { type: 'deco', model: 'hut', x: 24, z: 25 },
    { type: 'deco', model: 'hut', x: -23, z: -4 },
    { type: 'deco', model: 'hut', x: 24, z: -3 },
    { type: 'deco', model: 'cart', x: 21, z: 8 },
    { type: 'deco', model: 'cart', x: -8, z: 19 },
    { type: 'deco', model: 'cart', x: 15, z: 24 },
    { type: 'deco', model: 'pot', x: -19, z: -6 },
    { type: 'deco', model: 'pot', x: -20.5, z: -7 },
    { type: 'deco', model: 'pot', x: 10, z: 10 },
    { type: 'deco', model: 'lamp', x: -3, z: 20 },
    { type: 'deco', model: 'lamp', x: 3, z: 15 },
    { type: 'deco', model: 'lamp', x: -3, z: 11 },
    { type: 'deco', model: 'lamp', x: 3, z: -1 },
    { type: 'deco', model: 'statue', x: -10, z: 24, rot: 0.4 },
    { type: 'deco', model: 'banner', x: -26, z: 14 },
    { type: 'deco', model: 'banner', x: 26, z: 15 },
    { type: 'deco', model: 'drum', x: 18, z: 12 },
    { type: 'deco', model: 'flag', x: -3.8, z: -8 },
    { type: 'deco', model: 'flag', x: 3.8, z: -8 },
    { type: 'deco', model: 'arch', x: 0, z: -11 },
    // ---------- deco: outside road ----------
    { type: 'deco', model: 'tower', x: 23, z: -27 },
    { type: 'deco', model: 'tree', x: -26, z: -12 },
    { type: 'deco', model: 'tree', x: -25, z: -27 },
    { type: 'deco', model: 'tree', x: 27, z: -21 },
    { type: 'deco', model: 'rock', x: 7, z: -24 },
    { type: 'deco', model: 'ruin', x: -10, z: -27 },
    { type: 'deco', model: 'lamp', x: -4, z: -18 },
    { type: 'deco', model: 'lamp', x: 4, z: -18 },
    { type: 'deco', model: 'mirror', x: 18, z: -12 },
    { type: 'deco', model: 'pillar', x: -4, z: -23 },
    { type: 'deco', model: 'pillar', x: 4, z: -23 }
  ],
  vault: {
    x: 0, z: -26, title: 'Kesar\'s Strongbox of Masks',
    intro: [
      { s: 'Kesar', t: 'My strongbox! Four locks, four masks. Only someone who reads the market can open it.' },
      { s: 'Ānvi', t: 'Check your Satchel (Tab). The torn page, the tag list, the lantern, Tara\'s note.' }
    ],
    locks: [
      { name: 'The Ledger Lock', clues: ['clue_ledger'],
        challenge: { kind: 'input', q: 'A reply knocks on 203.0.113.7:40017. Which inside IP:port receives it? Type IP:port.',
          answers: ['192.168.1.66:51515'], placeholder: 'e.g. 192.168.1.5:50000',
          hint: 'The torn ledger page by the gate (Echo reveals it) holds row 17.',
          why: 'Row 17 maps public port 40017 back to 192.168.1.66:51515. That is Noor\'s stall, the very reply you carried.' } },
      { name: 'The Liar\'s Tag', clues: ['clue_stalls'],
        challenge: { kind: 'choice', q: 'One stall tag claims to be inside-only but is really a public address. Which one?',
          options: ['10.200.0.9', '172.31.255.254', '172.32.0.5', '192.168.77.1'], answer: 2,
          hint: '172.16.0.0/12 runs from 172.16.0.0 up to 172.31.255.255.',
          why: '172.32.0.5 is one step past the end of 172.16.0.0/12, so it is public. 172.31.255.254 is the last usable stall inside the block.' } },
      { name: 'The Lantern Lock', clues: ['clue_v6'],
        challenge: { kind: 'input', q: 'Type the scratched lantern\'s address in its shortest form.',
          answers: ['fe80::a1b:ff:fe2c:3'], placeholder: 'e.g. fe80::1',
          hint: 'Echo near the east end of the road. Then: drop leading zeros, fold the zero groups into ::',
          why: '0a1b→a1b, 00ff→ff, 0003→3, and the three zero groups fold into ::. It starts with fe80, so it is a link-local address.' } },
      { name: 'The Mirror Lock', clues: ['clue_tara'],
        challenge: { kind: 'match', q: 'Each mask in the box matches one kind of address. Pair them.',
          pairs: [['127.0.0.1', 'IPv4 loopback: this very host'], ['::1', 'IPv6 loopback: this very host'], ['fe80::1', 'Link-local: this link only'], ['192.168.1.66', 'Private: inside the market'], ['203.0.113.7', 'Public mask: what the world sees']],
          why: 'Loopback never leaves the host, link-local never leaves the link, private never leaves the site, public is seen by everyone. NAT joins private to public.' } }
    ]
  }
});
