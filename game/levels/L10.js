/* INDRAJĀLA — Level 10 — The Monastery of Gifts — Guild of the Lotus */
GAME.registerLevel({
  id: 10,
  title: 'The Monastery of Gifts',
  realm: 'The Monastery of Gifts',
  concept: 'DHCP, leases, APIPA and ARP: joining a network from zero',
  designer: 'Guild of the Lotus',
  theme: 'light',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Monastery of Gifts, top of the Lower Net. Its monks are famous for one thing: generosity.' },
    { s: 'Ānvi', t: 'Newcomers arrive with no address at all. The monks give them everything they need to join.' },
    { s: 'Ānvi', t: 'Vritra\'s fog has hushed the halls. Newcomers sit unheard, and someone else is handing out gifts.' },
    { s: 'Ānvi', t: 'Help them, {name}. And this time, look carefully at who is giving what.' }
  ],
  outro: [
    { s: 'Abbot Nyima', t: 'Every newcomer gifted, every bell answered, every lease written down. The monastery breathes again.' },
    { if: 'l10_took_rogue_gift', then: [{ s: 'Ānvi', t: 'Chhāyā\'s gift is ash now. But remember how kind it looked. That is the whole trick.' }],
      else: [{ if: 'l10_asked_chhaya', then: [{ s: 'Ānvi', t: 'Chhāyā left a grey feather where they stood. In all my years, they have never left anything behind.' }],
        else: [{ s: 'Ānvi', t: 'Chhāyā is gone from the halls, and the switch-monks now watch who answers on the gift-ports.' }] }] },
    { s: 'Ānvi', t: 'From zero to online: link, DHCP, ARP, DNS, then your first packet out of the gateway. Every step.' },
    { s: 'Ānvi', t: 'That ends the Lower Net, {name}. You climbed as a courier. You leave as an apprentice weaver.' },
    { s: 'Ānvi', t: 'Above us the Middle Net is loud and crowded. Stay close to the light.' }
  ],
  entities: [
    // ---------- the gate and outer court ----------
    { type: 'wall', from: [-30, 22], to: [-5, 22], h: 2 },
    { type: 'wall', from: [5, 22], to: [30, 22], h: 2 },
    { type: 'sign', id: 'gate_sign', model: 'banner', label: 'Monastery Gate', x: -8, z: 25,
      text: 'MONASTERY OF GIFTS · net 192.168.50.0/24. Newcomers welcome. Do not take gifts from strangers in masks. (Yes, we had to write that.)' },

    // ---------- west: the prayer hall (DORA) ----------
    { type: 'station', id: 'four_bows', model: 'altar', label: 'The Four Bows', x: -18, z: 17,
      objective: 'Perform the four bows of DHCP',
      teach: [
        { t: 'A newcomer has no address, so it can\'t ask anyone politely. It shouts to everyone, and the gift-hall answers.',
          d: { type: 'seq', actors: ['Newcomer (0.0.0.0)', 'Gift-hall (DHCP server)'], msgs: [[0, 1, 'DISCOVER (broadcast)'], [1, 0, 'OFFER 192.168.50.123'], [0, 1, 'REQUEST (broadcast)'], [1, 0, 'ACK + lease']] } },
        { t: 'The shout goes from 0.0.0.0 to 255.255.255.255 over UDP: client port 68, server port 67.' }
      ],
      challenge: { kind: 'order', q: 'Perform the four bows in the right order.',
        items: ['DISCOVER: "Is there a gift-giver here?"', 'OFFER: "Here, take 192.168.50.123"', 'REQUEST: "Yes please, that one"', 'ACK: "It is yours, for a lease"'],
        hint: 'Monks remember it as DORA.',
        why: 'D-O-R-A. The REQUEST is broadcast too, so any other giver knows its offer was declined.' },
      learn: { title: 'DHCP DORA', text: 'Dynamic Host Configuration Protocol: Discover → Offer → Request → Acknowledge. A device with no address broadcasts for a server (UDP 67/68), and leaves with an IP and settings. Your phone does this on every new Wi-Fi.' } },
    { type: 'hazard', id: 'storm', kind: 'flood', path: [[-26, 11], [-9, 11]], speed: 3, radius: 1 },

    // ---------- east: the gift hall ----------
    { type: 'npc', id: 'tashi', model: 'child', label: 'Novice Tashi', x: 16, z: 17,
      talk: [
        { s: 'Tashi', t: 'Hi! Tashi! I hand out the gifts! Addresses .100 to .199. I write every one in the lease ledger. Mostly.' },
        { s: 'Tashi', t: 'Gifts are LENT, not given. At half-time the newcomer asks me to renew. Usually I say yes.' },
        { s: 'Tashi', t: 'Oh no, Kunga\'s gift is still here! He\'s in the newcomers\' cell up north-west. Could you run it to him?' }
      ],
      again: [{ s: 'Tashi', t: 'If my pool runs empty, newcomers get nothing. Then they make up 169.254 addresses and feel lonely.' }] },
    { type: 'clue', id: 'tashi_ledger', model: 'scroll', label: 'Tashi\'s lease ledger', x: 12, z: 19,
      title: 'Lease ledger', text: 'Laptop-Kunga · 192.168.50.123 · lease 86400 s · granted at 06:00' },
    { type: 'station', id: 'gift_basket', model: 'chest', label: 'The Gift Basket', x: 23, z: 12,
      objective: 'Pack a newcomer\'s gift correctly',
      teach: [
        { t: 'A DHCP gift holds everything a newcomer needs to talk: an IP address, a subnet mask, a default gateway, DNS servers, a lease time.',
          d: { type: 'table', rows: [['Option', 'Example'], ['IP address', '192.168.50.123'], ['Subnet mask', '255.255.255.0'], ['Router (gateway)', '192.168.50.1'], ['DNS server', '1.1.1.1'], ['Lease', '86400 s']] } },
        { t: 'See your own gift: `ipconfig /all` on Windows; `ip a` and `ip route` on Linux.' }
      ],
      challenge: { kind: 'fields', q: 'Pack a valid gift for the monastery network 192.168.50.0/24.',
        fields: [
          { label: 'Your address', options: ['192.168.50.0', '192.168.50.123', '192.168.50.255', '169.254.31.7'], answer: 1 },
          { label: 'Subnet mask', options: ['255.255.0.0', '255.255.255.0', '255.255.255.255'], answer: 1 },
          { label: 'Default gateway', options: ['192.168.50.1', '192.168.50.255', '0.0.0.0'], answer: 0 },
          { label: 'DNS server', options: ['1.1.1.1 (a resolver)', '255.255.255.255 (broadcast)', '0.0.0.0 (nobody)'], answer: 0 }
        ],
        hint: 'Remember the Hall of Numbers: the first and last addresses of a subnet are taken.',
        why: '.0 is the network address and .255 the broadcast, so neither can be a host. A /24 mask is 255.255.255.0. The gateway is the router, here .1.' },
      learn: { title: 'DHCP options', text: 'A lease delivers IP, subnet mask, default gateway (option 3), DNS servers (option 6) and lease time (option 51). Wrong gateway: no internet. Wrong DNS: names fail but IPs work. Engineers check these first.' } },
    { type: 'courier', id: 'kunga_gift', model: 'chest', label: 'Kunga\'s gift', x: 24, z: 18,
      objective: 'Deliver Kunga\'s gift (his DHCP ACK)', item: 'Gift: 192.168.50.123, lease 1 day', to: 'kunga',
      learn: { title: 'DHCP leases', text: 'Addresses are lent for a lease. At 50% of it (T1) the client asks its server to renew; at 87.5% (T2) it asks any server. Windows: `ipconfig /release` and `/renew`. Unused leases return to the pool.' } },

    // ---------- centre: the bell court (ARP) ----------
    { type: 'deco', model: 'bell', x: 0, z: 2, scale: 1.5 },
    { type: 'beacons', id: 'arp_bells', label: 'Cell Bells', points: [[-14, 6], [14, 6], [-10, -7], [10, -7], [0, 12]],
      shape: 'star', hub: [0, 2],
      prompt: 'One question, every ear: ring the bell at each monk\'s cell. An ARP who-has reaches EVERY device on the LAN.',
      objective: 'Ring every cell: ask "who has .1?"',
      learn: { title: 'ARP', text: 'ARP maps an IP to a MAC on the local network. Request, broadcast: "Who has 192.168.50.1? Tell .123." Only the owner replies "is-at" with its MAC. Answers are cached (`arp -a`). IPv6 uses Neighbor Discovery instead.' } },
    { type: 'hazard', id: 'false_bell', kind: 'spoof', path: [[-8, -2], [8, -2]], speed: 2.5, radius: 0.8 },

    // ---------- west alcove: the masked giver ----------
    { type: 'npc', id: 'chhaya', model: 'masked', label: 'A Masked Giver', x: -25, z: 5,
      talk: [
        { if: 'chhaya_fooled>=1', then: [{ s: 'Chhāyā', t: 'Little messenger! At the Gatehouse you let me carry your true-name. Wasn\'t that easy?' }],
          else: [{ if: 'chhaya_kind>=1', then: [{ s: 'Chhāyā', t: 'You again. At the Gatehouse you were kind to me. Odd. People usually aren\'t.' }],
            else: [{ s: 'Chhāyā', t: 'We met at the Gatehouse, little messenger. You wouldn\'t trust me. Let me earn it.' }] }] },
        { if: 'l09_kept_secret', then: [{ s: 'Chhāyā', t: 'And thank you for keeping the librarian boy\'s new page quiet. Kindness is so... useful.' }] },
        { s: 'Chhāyā', t: 'I hand out gifts too. Faster than the Abbot\'s. An address, a mask, and a gateway.' },
        { s: 'Chhāyā', t: 'The gateway is me, of course. Send everything through my hands. I\'ll make sure it arrives. Eventually.' },
        { choice: { prompt: 'Chhāyā offers a gift: an address, with Chhāyā as your gateway and name-server.', options: [
          { text: 'Take the gift. It\'s fast, and kindly meant.', harmony: 1, vigilance: -1, seeds: -1, add: { chhaya_fooled: 1 }, set: { l10_took_rogue_gift: true },
            reply: [
              { s: 'Chhāyā', t: 'Wise. Every letter you send now passes through me first. I read so very quickly.' },
              { s: 'Ānvi', t: '{name}! That\'s a rogue DHCP server. With its gateway, all your traffic flows through a stranger: man-in-the-middle.' },
              { s: 'Ānvi', t: 'I\'ve torn the gift up. It cost you a lotus seed. Only take gifts from the real server.' }] },
          { text: 'Refuse, but gently ask why they wear a mask.', harmony: 1, add: { chhaya_kind: 1 }, set: { l10_asked_chhaya: true },
            reply: [
              { s: 'Chhāyā', t: 'Why? ...Once I carried messages too. A storm came. The Net forgot me.' },
              { s: 'Chhāyā', t: 'Keep your gift, then. Not many refuse me so... gently.' },
              { s: 'Ānvi', t: 'You gave away nothing, and still left a door open. Remember that, {name}.' }] },
          { text: 'Refuse, and warn the Abbot about a second giver.', vigilance: 1, seeds: 1, set: { l10_reported_chhaya: true },
            reply: [
              { s: 'Chhāyā', t: 'Running to the Abbot? How very... secure.' },
              { s: 'Abbot Nyima', t: 'A second giver! From now on only the gift-hall\'s offers are trusted. Take this seed, with thanks.' },
              { s: 'Ānvi', t: 'Real switches do this: DHCP snooping trusts offers only from the true server\'s port.' }] }
        ] } }
      ],
      again: [
        { if: 'l10_asked_chhaya', then: [{ s: 'Chhāyā', t: '...Go on, messenger. The Net is waiting for you. It never waited for me.' }],
          else: [{ s: 'Chhāyā', t: 'Another time, little messenger. There\'s always another gift.' }] }
      ] },
    { type: 'deco', model: 'arch', x: -22, z: 5 },
    { type: 'clue', id: 'two_offers', model: 'scroll', label: 'Dropped offer slips', x: -27, z: -2, hidden: 'echo',
      title: 'Two OFFERs heard at dawn', text: 'From 192.168.50.1: gateway 192.168.50.1, DNS 1.1.1.1. From 192.168.50.66: gateway 192.168.50.66, DNS 192.168.50.66.' },

    // ---------- north-west: the newcomers' cell ----------
    { type: 'npc', id: 'kunga', model: 'merchant', label: 'Kunga the Newcomer', x: -20, z: -15,
      talk: [
        { s: 'Kunga', t: 'Namaste! I\'m Kunga. I walked three valleys to join this monastery. My laptop came too.' },
        { s: 'Kunga', t: 'It says my address is 169.254.31.7. Is that... good? Nobody can hear me.' },
        { s: 'Ānvi', t: 'His laptop shouted for DHCP, nobody answered, so it gave itself a link-local address. Look at the stone beside him.' }
      ],
      again: [{ s: 'Kunga', t: 'Every gift is only lent. I\'ve set a reminder to renew at half-time. I\'m a very organised pilgrim.' }] },
    { type: 'station', id: 'apipa', model: 'pillar', label: 'The Lonely Stone', x: -12, z: -16,
      objective: 'Diagnose Kunga\'s 169.254 address',
      teach: [
        { t: 'If nobody answers DISCOVER, a device gives itself an address from 169.254.0.0/16. Windows calls this APIPA.' },
        { t: 'Link-local addresses work only on the same local link: no gateway, no internet. See 169.254.x.x? DHCP is unreachable.',
          d: { type: 'net', nodes: [{ id: 'k', label: '169.254.31.7', x: 20, y: 50, kind: 'pc' }, { id: 's', label: 'DHCP (asleep)', x: 80, y: 50, kind: 'server' }], links: [['k', 's', 'no reply']] } }
      ],
      challenge: { kind: 'choice', q: 'Kunga\'s laptop shows 169.254.31.7. What happened?',
        options: ['It joined the monastery network normally', 'No DHCP server answered, so it picked a link-local address', 'It reached the internet by satellite', 'Its DNS server is down'], answer: 1,
        hint: '169.254 is the "I\'m on my own" range.',
        why: 'A 169.254.x.x address means DHCP failed. Check the cable/Wi-Fi, then the DHCP server or its pool. DNS can\'t be the cause: there\'s no lease at all.' },
      learn: { title: 'APIPA (link-local)', text: 'Automatic Private IP Addressing: no DHCP reply → self-assigned 169.254.0.0/16 address. Only reaches neighbours on the same link, no gateway. The IPv6 cousin is fe80::. On a help desk, 169.254 = "check DHCP".' } },
    { type: 'clue', id: 'kunga_note', model: 'scroll', label: 'Kunga\'s diary', x: -25, z: -11,
      title: 'Kunga\'s diary (pages loose)', text: '"...asked who has the gateway..." "...the site opened at last!" "...link light came on!" "...asked for example.com\'s address..." "...shouted for a gift..."' },

    // ---------- the cloister, the Abbot and the bell log ----------
    { type: 'npc', id: 'abbot', model: 'monk', label: 'Abbot Nyima', x: 0, z: -14,
      talk: [
        { s: 'Abbot Nyima', t: 'Welcome. Here every newcomer receives a gift: an address, a mask, a gateway, a name-server. Freely.' },
        { s: 'Abbot Nyima', t: 'We call the giving DHCP. Nothing is given forever. It is lent, for a lease.' },
        { s: 'Abbot Nyima', t: 'And once you have an address, you still need a neighbour\'s true-name. For that, we ring the bells.' },
        { if: 'l10_reported_chhaya', then: [{ s: 'Abbot Nyima', t: 'Thanks to you, only the gift-hall\'s offers are trusted now. Our switch-monks call it snooping.' }],
          else: [{ s: 'Abbot Nyima', t: 'Lately a second giver walks our halls with gifts I did not bless. Be careful whose gift you take.' }] }
      ],
      again: [{ s: 'Abbot Nyima', t: 'Address from DHCP. True-name from ARP. Names from DNS. Then the world. In that order, always.' }] },
    { type: 'station', id: 'arp_card', model: 'drum', label: 'The Bell-Ringer\'s Drum', x: 20, z: -14,
      objective: 'Read the bell-ringer\'s calls',
      teach: [
        { t: 'To send a frame you need the neighbour\'s MAC, but you only know its IP. So you ask everyone, and the owner answers.',
          d: { type: 'seq', actors: ['Kunga .123', 'Everyone', 'Gateway .1'], msgs: [[0, 1, 'Who has .1? Tell .123'], [2, 0, '.1 is at 3c:22:fb:10:aa:01']] } },
        { t: 'Answers go in the ARP cache. See it with `arp -a` (Windows, macOS) or `ip neigh` (Linux).' }
      ],
      challenge: { kind: 'match', q: 'Match each bell-ringer\'s call to what it is.',
        pairs: [['Who has 192.168.50.1? Tell 192.168.50.123', 'ARP request, broadcast to ff:ff:ff:ff:ff:ff'],
          ['192.168.50.1 is at 3c:22:fb:10:aa:01', 'ARP reply, sent straight back to the asker'],
          ['arp -a', 'Show the ARP cache (IP-to-MAC table)'],
          ['Gratuitous ARP', 'Announcing your own IP and MAC, unasked']],
        hint: 'A question goes to everyone. An answer goes to one.',
        why: 'Requests are broadcast, replies are unicast, and results are cached. Note: ARP never checks who is answering. Keep that in mind.' },
      learn: { title: 'ARP request & reply', text: 'Who-has is broadcast to ff:ff:ff:ff:ff:ff; is-at is unicast back. ARP has no authentication, so anyone can answer "that IP is me". That is ARP spoofing, a classic man-in-the-middle; Dynamic ARP Inspection on switches defends.' } },
    { type: 'clue', id: 'bell_log', model: 'scroll', label: 'The bell-ringer\'s log', x: 26, z: -5, hidden: 'echo',
      title: 'Bell log (arp -a)', text: 'Dawn: 192.168.50.1 at 3c-22-fb-10-aa-01. Noon: 192.168.50.1 at 9e-7b-00-c4-11-ee, and 192.168.50.66 at 9e-7b-00-c4-11-ee.' },
    { type: 'hazard', id: 'gust', kind: 'noise', path: [[13, -10], [27, -10]], speed: 3, radius: 0.8 },

    // north terrace wall: the only way to the vault is the middle gate
    { type: 'wall', from: [-30, -20], to: [-6, -20], h: 2 },
    { type: 'wall', from: [6, -20], to: [30, -20], h: 2 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: 0, z: 22 },
    { type: 'deco', model: 'stupa', x: -16, z: 27 },
    { type: 'deco', model: 'stupa', x: 16, z: 27 },
    { type: 'deco', model: 'flag', x: -6, z: 28 },
    { type: 'deco', model: 'flag', x: 6, z: 28 },
    { type: 'deco', model: 'lamp', x: -4, z: 19 },
    { type: 'deco', model: 'lamp', x: 4, z: 19 },
    { type: 'deco', model: 'temple', x: -22, z: 15, scale: 0.6 },
    { type: 'deco', model: 'drum', x: -12, z: 19 },
    { type: 'deco', model: 'pot', x: 20, z: 20 },
    { type: 'deco', model: 'pot', x: 21.5, z: 15 },
    { type: 'deco', model: 'hut', x: 26, z: 4, scale: 0.8 },
    { type: 'deco', model: 'wheel', x: -6, z: 7 },
    { type: 'deco', model: 'wheel', x: 6, z: 7 },
    { type: 'deco', model: 'wheel', x: -4, z: -8 },
    { type: 'deco', model: 'wheel', x: 4, z: -8 },
    { type: 'deco', model: 'tree', x: -28, z: 18 },
    { type: 'deco', model: 'tree', x: 28, z: -16 },
    { type: 'deco', model: 'hut', x: -26, z: -17, scale: 0.7 },
    { type: 'deco', model: 'rock', x: -16, z: -11 },
    { type: 'deco', model: 'statue', x: -8, z: -24 },
    { type: 'deco', model: 'statue', x: 8, z: -24 },
    { type: 'deco', model: 'temple', x: -20, z: -26, scale: 0.7 },
    { type: 'deco', model: 'stupa', x: 20, z: -26, scale: 0.8 },
    { type: 'deco', model: 'lamp', x: -3, z: -22 },
    { type: 'deco', model: 'lamp', x: 3, z: -22 },
    { type: 'deco', model: 'flag', x: 14, z: -4 },
    { type: 'deco', model: 'flag', x: -14, z: -2 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Abbot\'s Gift Chest',
    intro: [
      { s: 'Abbot Nyima', t: 'The gift chest opens for one who knows what a true gift looks like, and what a false one hides.' }
    ],
    locks: [
      { name: 'The Two Offers', clues: ['two_offers'],
        challenge: { kind: 'choice', q: 'Two givers answered the same DISCOVER at dawn. Which offer should a newcomer trust?',
          options: ['The one from 192.168.50.1, the gift-hall', 'The one from 192.168.50.66: it answered first', 'Both: take two addresses'], answer: 0,
          hint: 'Look at who each offer names as gateway and DNS.',
          why: 'Clients usually take the FIRST offer, so rogue servers race to answer. .66 names itself gateway and DNS: classic man-in-the-middle. DHCP snooping blocks it.' } },
      { name: 'The Sand-Clock', clues: ['tashi_ledger'],
        challenge: { kind: 'input', q: 'At what time will Kunga\'s laptop first ask Tashi to renew? (24-hour clock)',
          answers: ['18:00', '1800', '18.00', '18h', '18h00', '6pm', '6:00pm', '6p.m.'], placeholder: 'hh:mm',
          hint: '86400 seconds is one day. Renewal starts at half the lease.',
          why: '86400 s = 24 h. Renewal (T1) starts at 50%: 12 h after 06:00 = 18:00. If Tashi stays silent, it asks any server at 87.5% (T2).' } },
      { name: 'The Bell Log', clues: ['bell_log'],
        challenge: { kind: 'fields', q: 'Read the bell-ringer\'s ARP log. What changed between dawn and noon?',
          fields: [
            { label: 'The real gateway\'s MAC', options: ['3c-22-fb-10-aa-01', '9e-7b-00-c4-11-ee'], answer: 0 },
            { label: 'Who answers for .1 at noon?', options: ['The real gateway', '192.168.50.66', 'Kunga\'s laptop'], answer: 1 },
            { label: 'This trick is called...', options: ['ARP spoofing (cache poisoning)', 'DNS caching', 'APIPA'], answer: 0 }
          ],
          hint: 'Two different IPs now share one MAC. Which one was the original owner of that MAC?',
          why: 'Two IPs, one MAC: .66 answered "is-at" for the gateway\'s IP. ARP never checks who answers. Switches fight back with Dynamic ARP Inspection.' } },
      { name: 'Kunga\'s First Minute', clues: ['kunga_note'],
        challenge: { kind: 'order', q: 'Kunga\'s diary pages are loose. Put his laptop\'s first minute on the network in order.',
          items: ['Link comes up: cable or Wi-Fi connects', 'DHCP: DISCOVER, OFFER, REQUEST, ACK', 'ARP: who has the gateway 192.168.50.1?', 'DNS: ask 1.1.1.1 for example.com (via the gateway)', 'Send HTTPS to the site, framed to the gateway\'s MAC'],
          hint: 'You can\'t ask for a name before you have an address, and you can\'t leave the LAN without the gateway\'s MAC.',
          why: 'Link → address (DHCP) → gateway MAC (ARP) → name to IP (DNS) → traffic. 1.1.1.1 is off the LAN, so even the DNS question leaves through the gateway.' } }
    ]
  }
});
