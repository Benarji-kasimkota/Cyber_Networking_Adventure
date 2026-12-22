// INDRAJĀLA — Level 5: The Hall of Numbers  (Guild of the Conch)
// Teaches: IPv4 & octets, network vs host, subnet masks & CIDR, host counts, network/broadcast addresses,
// subnetting a /24, why both MAC and IP exist. Ends with the first glimpse of Vritra's coil.
GAME.registerLevel({
  id: 5,
  title: 'The Hall of Numbers',
  realm: 'The Hall of Numbers',
  concept: 'IPv4 addresses, masks and subnets',
  designer: 'Guild of the Conch',
  theme: 'light',
  size: [60, 64],
  start: [0, 27],
  unlock: null,

  intro: [
    { s: 'Ānvi', t: 'The Hall of Numbers. True-names get a message to the next door. Numbers get it across the whole mountain.' },
    { s: 'Ānvi', t: 'Ganaka the Census-Keeper gives every house a number. Since the silence, nobody can find anybody.' },
    { s: 'Ānvi', t: 'It\'s all binary underneath, {name}. The caves were practice. This is where it pays off.' },
    { s: 'Ānvi', t: 'And look up now and then. On a clear day you can see the summit through the hall\'s north window.' }
  ],

  outro: [
    { s: 'Ganaka', t: 'Every house numbered, every district masked, not one 256 in sight. I could weep. I AM weeping.' },
    { if: 'l05_split',
      then: [{ s: 'Lekha', t: 'The tea-pickers got a tidy /26. Room for 62 houses, and the rest of the block saved for newcomers.' }],
      else: [{ s: 'Lekha', t: 'The tea-pickers got a whole /24! Forty families, 254 numbers. They\'re already arguing over house .200.' }] },
    { s: 'Ānvi', t: 'Look north, {name}. Through the window. There, around the peak.' },
    { s: 'Ānvi', t: 'That black ring around the summit is no cloud. It is Vritra\'s coil. And it just... moved.' },
    { s: 'Ānvi', t: 'We\'ll need more than numbers to reach it. Next: the rivers, and the roads BETWEEN networks. Come.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'lekha', model: 'merchant', label: 'Lekha of the mountain post', x: -7, z: 22,
      talk: [
        { s: 'Lekha', t: 'Lekha, mountain post. Parcels up, parcels down. I\'m late. I\'m always late. Walk with me.' },
        { s: 'Lekha', t: 'Your true-name says WHO you are. But I can\'t deliver to "who". I need WHERE. That\'s an IP address.' },
        { s: 'Lekha', t: 'Here: a parcel tag I can\'t make sense of. Something about a /26. Ganaka\'s numbers make my head spin.' },
        { give: 'parcel_tag' },
        { if: 'l04_gave_name',
          then: [{ s: 'Lekha', t: 'Oh! Someone wearing YOUR true-name tried to collect your post today. I said: no number, no parcel.' }] }
      ],
      again: [{ s: 'Lekha', t: 'Same person, new village, new number. Your true-name never changes. Your house number does.' }] },

    { type: 'npc', id: 'ganaka', model: 'scribe', label: 'Ganaka the Census-Keeper', x: -2, z: 8,
      talk: [
        { s: 'Ganaka', t: 'Ganaka, Census-Keeper. I give every house on Meru a number. Four numbers, actually. Dots between. Tidy.' },
        { s: 'Ganaka', t: 'Each of the four is 0 to 255. NEVER 256. Do not say 256 in my hall. It is... unsettling.' },
        { s: 'Ganaka', t: 'Now. Forty tea-picker families have arrived from the south. I have one spare block: 192.168.20.0/24.' },
        { choice: { prompt: 'Ganaka: "Do I give them the whole /24, or carve them a /26 and keep the rest?"', options: [
          { text: 'Give them the whole /24: room to grow.', harmony: 1, set: { l05_whole24: true },
            reply: [{ s: 'Ganaka', t: 'Generous! Wasteful! 254 numbers for 40 families! ...They did look very happy.' }] },
          { text: 'Carve a /26: 62 is plenty. Save the rest.', vigilance: 1, seeds: 1, set: { l05_split: true },
            reply: [{ s: 'Ganaka', t: 'Prudent! Smaller districts, less broadcast chatter, fewer strangers wandering in. Have a seed.' }] }
        ] } }
      ],
      again: [{ s: 'Ganaka', t: 'Numbers, numbers. Bring me none bigger than 255 and we shall be friends.' }] },

    { type: 'npc', id: 'chhaya', model: 'masked', label: 'The masked stranger', x: 21, z: 5,
      talk: [
        { s: 'Chhāyā', t: 'The little messenger again. Climbing so nicely. You must be tired of all these ledgers.' },
        { s: 'Chhāyā', t: 'I found you a lovely house-number. Unregistered! Nobody lives there: 192.168.20.255. Free.' },
        { choice: { prompt: 'Chhāyā smiles behind the mask. "Shall I paint it on your door?"', options: [
          { text: 'Yes please, a free number!', vigilance: -1, add: { chhaya_fooled: 1 }, set: { l05_took_255: true },
            reply: [{ s: 'Chhāyā', t: 'Wonderful. Now whatever you say, everyone hears...' },
                    { s: 'Ānvi', t: 'In a /24, .255 is the BROADCAST address, {name}. Nobody lives there for a reason. I\'ve scrubbed it off.' }] },
          { text: 'That\'s the broadcast address. No thanks.', vigilance: 1, set: { l05_spotted_255: true },
            reply: [{ s: 'Chhāyā', t: 'Clever. Too clever. It gets lonely, being clever. You\'ll see.' }] },
          { text: 'No. But why are you up here all alone?', harmony: 1, add: { chhaya_kind: 1 }, set: { l05_asked_chhaya: true },
            reply: [{ s: 'Chhāyā', t: 'Alone? I was a messenger once, like you. The Net... forgot me.' },
                    { s: 'Chhāyā', t: 'Don\'t look at me like that. Go and count your numbers.' }] }
        ] } }
      ],
      again: [
        { if: 'l05_asked_chhaya',
          then: [{ s: 'Chhāyā', t: '...Forget what I said. Masks don\'t have stories.' }],
          else: [{ s: 'Chhāyā', t: 'Names, numbers, ledgers. All so very easy to copy.' }] }
      ] },

    // ---------- trials ----------
    { type: 'station', id: 'four_octets', model: 'gate', label: 'Door of Four Octets', x: 8, z: 18,
      objective: 'Open the Door of Four Octets',
      teach: [
        { t: 'To cross the mountain, every jewel needs a number: an IP ADDRESS. IPv4 is 32 bits, written as 4 numbers: 192.168.10.7' },
        { t: 'Each part is an OCTET: 8 bits, so 0 to 255. That\'s why you\'ll never see 192.168.300.1.',
          d: { type: 'bits', bits: '11000000', labels: true } }
      ],
      challenge: { kind: 'bits', q: 'The house is 192.168.10.7. Set the 8 bits of its SECOND octet.', target: 168, width: 8,
        hint: '168 = 128 + 32 + 8.',
        why: '168 = 128+32+8 = 1010 1000. Every octet is just a byte, which is why the caves taught you binary first.' },
      learn: { title: 'IPv4 address', text: 'An IPv4 address is 32 bits, shown as four octets in dotted decimal (192.168.10.7). Each octet is 8 bits: 0–255. There are only about 4.3 billion IPv4 addresses (2^32): not enough, as you\'ll see later.' } },

    { type: 'station', id: 'why_two_names', model: 'shelf', label: 'Lekha\'s sorting table', x: -13, z: 17,
      objective: 'Learn why a jewel needs two names',
      teach: [
        { t: 'Your MAC is your true-name: WHO you are, carved in by the maker. Your IP is your house number: WHERE you are, given by the network.' },
        { t: 'On a long journey the IP on the parcel stays the same. The MACs change at every hop: each link uses its own local true-names.',
          d: { type: 'net', nodes: [
            { id: 'a', label: 'Lekha', x: 8, y: 50, kind: 'pc' }, { id: 'r1', label: 'Gate', x: 36, y: 50, kind: 'router' },
            { id: 'r2', label: 'Far gate', x: 64, y: 50, kind: 'router' }, { id: 'b', label: 'House', x: 92, y: 50, kind: 'pc' } ],
            links: [['a', 'r1', 'MACs 1'], ['r1', 'r2', 'MACs 2'], ['r2', 'b', 'MACs 3']], pulse: ['a', 'r1', 'r2', 'b'] } }
      ],
      challenge: { kind: 'sort', q: 'Sort Lekha\'s labels: does each describe a MAC address or an IP address?',
        buckets: ['MAC address', 'IP address'],
        items: [['Built in by the maker', 0], ['48 bits, written in hex', 0], ['Delivers frames on one local link', 0], ['Looks like 3C:22:FB:9A:1E:07', 0],
                ['Given by the network you join', 1], ['Changes when you move networks', 1], ['Lets packets cross many networks', 1], ['Looks like 192.168.10.7', 1]],
        why: 'MAC = local delivery on one link (Layer 2). IP = routing across networks (Layer 3). One finds the street, the other the door.' },
      learn: { title: 'Why MAC and IP?', text: 'MAC (48-bit, from the maker) delivers frames on one local link. IP (32-bit in IPv4, from the network you join) gets packets across many networks. The IP stays the same end to end; the MACs are rewritten at every router.' } },

    { type: 'station', id: 'mask_station', model: 'mirror', label: 'Ganaka\'s masks', x: 7, z: 6,
      objective: 'Try on Ganaka\'s subnet masks',
      teach: [
        { t: 'An IP has two parts: the NETWORK part (which street) and the HOST part (which house). The SUBNET MASK marks the split.',
          d: { type: 'table', rows: [['', 'Network part', 'Host part'], ['IP', '192.168.10', '.7'], ['Mask', '255.255.255', '.0']] } },
        { t: 'Mask bits: 1 = network, 0 = host. 255.255.255.0 is 24 ones in a row, so we write it /24. That\'s CIDR notation.' },
        { t: '/8 = 255.0.0.0, /16 = 255.255.0.0, /24 = 255.255.255.0. Past 24, count bits: /26 → last octet 128 + 64 = 192.',
          d: { type: 'bits', bits: '11000000', labels: true } }
      ],
      challenge: { kind: 'match', q: 'Match each CIDR prefix to its subnet mask.',
        pairs: [['/8', '255.0.0.0'], ['/16', '255.255.0.0'], ['/24', '255.255.255.0'], ['/26', '255.255.255.192']],
        hint: 'Every 8 one-bits fill one octet with 255.',
        why: 'The prefix counts the 1-bits. /26 = three full octets (24) + 2 more bits, worth 128 + 64 = 192.' },
      learn: { title: 'Subnet mask & CIDR', text: 'A subnet mask splits an IP into network and host parts: 1-bits = network, 0-bits = host. CIDR writes the count of 1-bits: /8 = 255.0.0.0, /16 = 255.255.0.0, /24 = 255.255.255.0, /26 = 255.255.255.192.' } },

    { type: 'pads', id: 'mask_floor', label: 'The mask floor', x: 0, z: -3,
      values: [128, 64, 32, 16, 8, 4, 2, 1], target: 192,
      prompt: 'A /26 mask has 26 one-bits. The first 24 make 255.255.255. Light this LAST octet with the 2 one-bits left over.',
      objective: 'Light the last octet of a /26 mask',
      learn: { title: 'Mask bits fill from the left', text: 'Mask 1-bits always run unbroken from the left. /25 → .128, /26 → .192, /27 → .224, /28 → .240, /30 → .252. Every extra network bit halves the size of the subnet.' } },

    { type: 'station', id: 'host_count', model: 'bookstack', label: 'The census book', x: -17, z: 5,
      objective: 'Count the houses in each district',
      teach: [
        { t: 'Host bits = 32 − prefix. A /24 has 8 host bits: 2^8 = 256 numbers. But two of them are reserved.' },
        { t: 'The FIRST (host bits all 0) is the NETWORK address: the district\'s name. The LAST (all 1) is the BROADCAST address: shout to all.',
          d: { type: 'table', rows: [['192.168.10.0/24', ''], ['Network address', '192.168.10.0'], ['Usable hosts', '.1 to .254'], ['Broadcast address', '192.168.10.255']] } },
        { t: 'So usable hosts = 2^(host bits) − 2. A /24 gives 254 houses. A /26 has 6 host bits: 64 − 2 = 62.' }
      ],
      challenge: { kind: 'fields', q: 'Ganaka needs house counts. How many USABLE hosts does each prefix give?',
        fields: [
          { label: '/24', options: ['256', '254', '255'], answer: 1 },
          { label: '/26', options: ['64', '62', '30'], answer: 1 },
          { label: '/30', options: ['4', '2', '0'], answer: 1 },
          { label: '/16', options: ['65,534', '65,536', '254'], answer: 0 } ],
        hint: 'Work out 2 to the power of (32 − prefix), then take away the network and broadcast addresses.',
        why: '/30 gives exactly 2 hosts: perfect for a link between two routers. /16 gives 65,534: a very big district.' },
      learn: { title: 'Counting hosts', text: 'Usable hosts = 2^(32 − prefix) − 2. The first address is the network address, the last is the broadcast; neither can be a host. /24 → 254, /26 → 62, /27 → 30, /30 → 2.' } },

    { type: 'beacons', id: 'district_lamps', label: 'District gate-lamps', ordered: true, shape: 'chain',
      points: [[6, -14], [-18, -14], [18, -16], [-6, -16]],
      prompt: '192.168.10.0/24 is split into four /26 districts. Read each gate\'s binary and light them in order, lowest network first.',
      objective: 'Light the four /26 districts in order',
      learn: { title: 'Subnetting a /24', text: 'Borrowing 2 host bits splits a /24 into four /26 subnets: .0, .64, .128, .192 (the borrowed bits count 00, 01, 10, 11). Each holds 62 hosts. Smaller subnets mean smaller broadcast domains.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'parcel_tag', virtual: true, title: 'Lekha\'s puzzling parcel tag',
      text: 'DELIVER TO: house 192.168.10.77/26. "Hand it to the district\'s first number and let them sort it." — whoever wrote this was very unhelpful.' },
    { type: 'clue', id: 'ganaka_rule', model: 'scroll', label: 'Words behind a pillar', x: -26, z: -4, hidden: 'echo',
      title: 'Ganaka\'s first rule', text: 'Scrawled behind a pillar: "In every district, the FIRST number names the district and the LAST number shouts to all. Neither may be a house."' },
    { type: 'clue', id: 'wall_mask', model: 'scroll', label: 'A carved mask', x: 26, z: -8, hidden: 'echo',
      title: 'The carved mask', text: 'Carved into the east pillar, very neatly: 11111111.11111111.11111111.11100000' },
    { type: 'clue', id: 'coil_sketch', model: 'scroll', label: 'Shepherd\'s sketch', x: 22, z: -27,
      title: 'A shepherd\'s sketch', text: 'A shaky charcoal drawing of the summit with a thick black ring around it. Underneath: "It moved. I swear it moved."' },

    // ---------- signs (district gates) ----------
    { type: 'sign', id: 'gate_a', model: 'banner', label: 'District gate', x: 6, z: -10.5,
      text: 'District gate. The last octet of this district\'s network address, in binary: 0000 0000' },
    { type: 'sign', id: 'gate_b', model: 'banner', label: 'District gate', x: -18, z: -10.5,
      text: 'District gate. The last octet of this district\'s network address, in binary: 0100 0000' },
    { type: 'sign', id: 'gate_c', model: 'banner', label: 'District gate', x: 18, z: -12.5,
      text: 'District gate. The last octet of this district\'s network address, in binary: 1000 0000' },
    { type: 'sign', id: 'gate_d', model: 'banner', label: 'District gate', x: -6, z: -12.5,
      text: 'District gate. The last octet of this district\'s network address, in binary: 1100 0000' },
    { type: 'sign', id: 'floor_sign', model: 'banner', label: 'Floor notice', x: -12, z: -3,
      text: 'THE MASK FLOOR. Plates, left to right: 128 64 32 16 8 4 2 1. A mask\'s 1-bits always start from the left. — G.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'storm', kind: 'flood', path: [[-12, -7], [12, -7]], speed: 2.4, radius: 1.1 },
    { type: 'hazard', id: 'whisper', kind: 'noise', path: [[14, 14], [25, -2]], speed: 2.8, radius: 0.8, chase: 5 },

    // ---------- walls ----------
    { type: 'wall', from: [-30, -21], to: [-4, -21], h: 2.5 },
    { type: 'wall', from: [4, -21], to: [30, -21], h: 2.5 },
    { type: 'wall', from: [-30, 12], to: [-22, 12], h: 1.5 },
    { type: 'wall', from: [22, 12], to: [30, 12], h: 1.5 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: 0, z: 29.5 },
    { type: 'deco', model: 'lamp', x: -3, z: 28 }, { type: 'deco', model: 'lamp', x: 3, z: 28 },
    { type: 'deco', model: 'pillar', x: -10, z: 26 }, { type: 'deco', model: 'pillar', x: 10, z: 26 },
    { type: 'deco', model: 'pillar', x: -22, z: 22 }, { type: 'deco', model: 'pillar', x: 22, z: 22 },
    { type: 'deco', model: 'pillar', x: -23, z: 2 }, { type: 'deco', model: 'pillar', x: 24, z: 14 },
    { type: 'deco', model: 'pillar', x: -24, z: -12 }, { type: 'deco', model: 'pillar', x: 24, z: -12 },
    { type: 'deco', model: 'statue', x: 0, z: 14 },
    { type: 'deco', model: 'bookstack', x: -20, z: 9 }, { type: 'deco', model: 'bookstack', x: -14, z: 2 },
    { type: 'deco', model: 'shelf', x: -17, z: 21 }, { type: 'deco', model: 'chest', x: -3, z: 18 },
    { type: 'deco', model: 'banner', x: 13, z: 20 }, { type: 'deco', model: 'wheel', x: 14, z: 8 },
    { type: 'deco', model: 'altar', x: 0, z: -18 },
    { type: 'deco', model: 'lamp', x: -12, z: -18 }, { type: 'deco', model: 'lamp', x: 12, z: -18 },
    { type: 'deco', model: 'flag', x: -4.5, z: -22 }, { type: 'deco', model: 'flag', x: 4.5, z: -22 },
    { type: 'deco', model: 'mirror', x: -14, z: -27 }, { type: 'deco', model: 'mirror', x: 14, z: -27 },
    { type: 'deco', model: 'statue', x: -22, z: -27 },
    { type: 'deco', model: 'arch', x: 18, z: -29.5 },
    { type: 'deco', model: 'pillar', x: -4, z: -27 }, { type: 'deco', model: 'pillar', x: 4, z: -27 }
  ],

  vault: {
    x: 0, z: -27, title: 'The Seal of Numbers',
    intro: [
      { s: 'Ganaka', t: 'The Seal of Numbers. Four locks. I wrote them on a very good day. Take your time. Take ALL of it.' },
      { s: 'Ānvi', t: 'Some answers hide in the hall itself, {name}. Did you Echo behind the pillars?' }
    ],
    locks: [
      { name: 'The District Lock', clues: ['parcel_tag'],
        challenge: { kind: 'fields', q: 'Lekha\'s parcel is for 192.168.10.77/26. Work out its district.',
          fields: [
            { label: 'Network address', options: ['192.168.10.0', '192.168.10.64', '192.168.10.77'], answer: 1 },
            { label: 'Broadcast address', options: ['192.168.10.127', '192.168.10.255', '192.168.10.128'], answer: 0 },
            { label: 'First usable host', options: ['192.168.10.64', '192.168.10.65', '192.168.10.1'], answer: 1 },
            { label: 'Subnet mask', options: ['255.255.255.0', '255.255.255.192', '255.255.255.224'], answer: 1 } ],
          hint: '/26 districts are 64 wide: .0, .64, .128, .192. Which one holds 77?',
          why: '77 falls in .64–.127. So network .64, broadcast .127, hosts .65 to .126, mask 255.255.255.192.' } },
      { name: 'The Carved Mask', clues: ['wall_mask'],
        challenge: { kind: 'input', q: 'The mask carved into the east pillar: how many USABLE hosts fit in a subnet with that mask?',
          answers: ['30', 'thirty'], placeholder: 'a number',
          hint: 'Count the 1s for the prefix, then count the 0s: those are the host bits.',
          why: '27 ones = /27 = 255.255.255.224. 5 host bits: 2^5 = 32, minus network and broadcast = 30.' } },
      { name: 'The Rule of Ends', clues: ['ganaka_rule'],
        challenge: { kind: 'choice', q: 'Which address in 10.0.0.0/24 can NEVER be given to a house?',
          options: ['10.0.0.1', '10.0.0.254', '10.0.0.255', '10.0.0.100'], answer: 2,
          hint: 'Ganaka\'s first rule: the first number names the district, the last one shouts.',
          why: '10.0.0.255 is the broadcast address of 10.0.0.0/24 (and .0 is the network). Hosts get .1 to .254.' } },
      { name: 'The Two Names',
        challenge: { kind: 'order', q: 'A parcel goes from Lekha\'s post to a house in a far village. Put its journey in order.',
          items: ['Write the far house\'s IP address on the parcel', 'Hand it to the local gate, using the gate\'s MAC',
                  'The gate reads the IP and picks the next road', 'New frame, new MACs, for the next link',
                  'The far gate delivers it to the house\'s MAC'],
          why: 'The IP address stays the same end to end; MAC addresses are rewritten at every hop. That\'s why every jewel needs both names.' } }
    ]
  }
});
