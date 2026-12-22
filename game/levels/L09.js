/* INDRAJĀLA — Level 9 — The Library of Names — Guild of the Lotus */
GAME.registerLevel({
  id: 9,
  title: 'The Library of Names',
  realm: 'The Library of Names',
  concept: 'DNS: the hierarchy, resolvers, caching and records',
  designer: 'Guild of the Lotus',
  theme: 'dark',
  size: [60, 60],
  start: [0, 25],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Library of Names. Every jewel in the realm has a name here, and every name an address.' },
    { s: 'Ānvi', t: 'You\'d never remember 198.51.100.10. You remember example.com. This library translates. It is called DNS.' },
    { s: 'Ānvi', t: 'Tonight the lamps are out and some answers come back wrong. Find out why, {name}.' },
    { s: 'Ānvi', t: 'Torn pages hide between the shelves. Press Q to Echo near dark corners.' }
  ],
  outro: [
    { s: 'Mahima', t: 'Lamps lit, cache fresh, records straight. You\'d make a fine resolver. Faster than me, even.' },
    { s: 'Ānvi', t: 'Name to address, alias to name, domain to mail server, address back to name. You read DNS now.' },
    { if: 'l09_kept_secret', then: [{ s: 'Ānvi', t: 'And watch for that masked stranger. Notebook pages don\'t poison themselves.' }],
      else: [{ s: 'Ānvi', t: 'Two other poisoned notebooks, one masked hand. I think we will meet that hand soon.' }] },
    { s: 'Ānvi', t: 'Next, the Monastery of Gifts, where newcomers get everything they need to join a network.' }
  ],
  entities: [
    // ---------- the resolver's desk (south) ----------
    { type: 'npc', id: 'mahima', model: 'scribe', label: 'Mahima the Resolver', x: -5, z: 19,
      talk: [
        { s: 'Mahima', t: 'I\'m Mahima, the resolver. You ask me ONE question; I run the whole library for you. That\'s "recursive".' },
        { s: 'Mahima', t: 'I own no answers myself. I know who to ask, and I remember what they told me.' },
        { s: 'Mahima', t: 'Every answer comes with a sand-timer: its TTL, in seconds. When the sand runs out, I ask again.' },
        { if: 'l07_inspected', then: [{ s: 'Mahima', t: 'You checked inner seals at the Tower? Good. Libraries need people who check.' }] },
        { s: 'Mahima', t: 'Walk a question through the library with me. Light my desk lamp first, then follow where each keeper points.' }
      ],
      again: [{ s: 'Mahima', t: 'Real resolvers: your ISP\'s, or public ones like 1.1.1.1 and 8.8.8.8. Same job as mine, more coffee.' }] },
    { type: 'beacons', id: 'lookup_lamps', label: 'Lamps of the Lookup', points: [[4, 19], [-21, -9], [21, -11], [0, -17]],
      ordered: true, shape: 'chain',
      prompt: 'Follow one question: light Mahima\'s desk, then the Root Hall, then the .com wing, then example.com\'s own shelf.',
      objective: 'Walk a lookup through the library',
      learn: { title: 'How a name is found', text: 'Your device asks a recursive resolver. It asks a root server → pointed to the .com TLD servers → pointed to example.com\'s authoritative servers → which give the answer. The resolver caches it and replies.' } },
    { type: 'sign', id: 'desk_sign', model: 'banner', label: 'Resolver\'s Desk', x: 9, z: 23,
      text: 'RESOLVER\'S DESK. Ask here. We ask the Root, the TLDs and the owners for you, and remember the answers until their TTL runs out.' },
    { type: 'station', id: 'record_types', model: 'shelf', label: 'The Record Shelves', x: -18, z: 12,
      objective: 'Shelve the DNS record types',
      teach: [
        { t: 'Each name owns records, each of a type. The answer you get depends on the question you ask.',
          d: { type: 'table', rows: [['Type', 'Answers'], ['A / AAAA', 'IPv4 / IPv6 address'], ['CNAME', 'an alias for another name'], ['MX', 'the domain\'s mail server'], ['NS', 'its authoritative name servers'], ['TXT', 'text, e.g. SPF anti-spoofing']] } },
        { t: 'And PTR goes backwards: from an IP address to a name. That\'s a reverse lookup.' },
        { t: 'Ask for real: `dig example.com MX` on Linux/macOS, or `nslookup -type=mx example.com` anywhere.' }
      ],
      challenge: { kind: 'match', q: 'Put each record type on its shelf.',
        pairs: [['A', 'Name → IPv4 address'], ['AAAA', 'Name → IPv6 address'], ['CNAME', 'Alias: this name is really another name'],
          ['MX', 'Mail server for the domain'], ['NS', 'Authoritative name servers for the zone'], ['TXT', 'Free text: SPF, site verification']],
        hint: 'AAAA is four times A, because IPv6 addresses are four times as long (128 bits vs 32).',
        why: 'A and AAAA give addresses, CNAME gives another name, MX names the mail server, NS names who is in charge, TXT holds notes like SPF.' },
      learn: { title: 'DNS record types', text: 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server, with a priority number), NS (authoritative servers), TXT (text: SPF, DKIM, verification), PTR (IP → name). Query any with dig or nslookup.' } },
    { type: 'station', id: 'cache_clock', model: 'bell', label: 'The Sand-Clock Bell', x: 18, z: 12,
      objective: 'Learn when a cached answer expires',
      teach: [
        { t: 'Resolvers cache every answer for the record\'s TTL, in seconds. Popular names are answered from memory in a blink.' },
        { t: 'Short TTL: changes spread fast, more lookups. Long TTL: fewer lookups, slow to update. Moving a site? Lower the TTL first.' },
        { t: 'Your own computer caches too. Windows: `ipconfig /displaydns` to look, `ipconfig /flushdns` to forget.' }
      ],
      challenge: { kind: 'choice', q: 'The A record for well.example.com has TTL 300. Mahima cached it at 10:00:00. When must she ask the shelves again?',
        options: ['At 10:03:00', 'At 10:04:59', 'At 10:06:00'], answer: 2,
        hint: '300 seconds is five minutes. Until then she can answer from memory.',
        why: 'TTL 300 = 5 minutes. Until 10:05:00 she answers from cache; a question at 10:06:00 sends her back to the authoritative shelf.' },
      learn: { title: 'Caching & TTL', text: 'Every DNS answer carries a TTL in seconds. Resolvers and devices cache it until it expires, making lookups fast and the system scalable. The flip side: a wrong (or poisoned) cached answer also sticks around until its TTL ends.' } },
    { type: 'clue', id: 'reverse_card', model: 'scroll', label: 'Card from the Reverse Wing', x: -25, z: 24,
      title: 'Reverse Wing card', text: '25.100.51.198.in-addr.arpa.  PTR  mail.example.com.' },
    { type: 'clue', id: 'gossip_slip', model: 'scroll', label: 'Gossip slip', x: 25, z: 24,
      title: 'Library gossip', text: '"There is only ONE root server, and it lives under the Root Hall floor." (unsigned)' },

    // ---------- the Root Hall (north-west) ----------
    { type: 'wall', from: [-30, 0], to: [-23, 0], h: 2.5 },
    { type: 'wall', from: [-17, 0], to: [-12, 0], h: 2.5 },
    { type: 'wall', from: [-12, 0], to: [-12, -22], h: 2.5 },
    { type: 'wall', from: [-30, -22], to: [-12, -22], h: 2.5 },
    { type: 'sign', id: 'root_sign', model: 'banner', label: 'The Root Hall', x: -20, z: 3,
      text: 'THE ROOT HALL ( . ). We do not know your name. We know who runs every ending: .com, .org, .in and the rest.' },
    { type: 'npc', id: 'akshar', model: 'elder', label: 'Dadaji Akshar', x: -16, z: -16,
      talk: [
        { s: 'Akshar', t: 'Welcome to the Root Hall. I know nothing about your name. Gloriously little!' },
        { s: 'Akshar', t: 'But I know who runs every ending: .com, .org, .in. I point you down the right aisle. That\'s a referral.' },
        { s: 'Akshar', t: 'There are thirteen root names, a to m. Together they have well over a thousand copies around the world.' },
        { s: 'Akshar', t: 'All answering as one, from the nearest copy. Anycast, the young ones call it. So: no single root under this floor.' }
      ],
      again: [{ s: 'Akshar', t: 'Every full name secretly ends with a dot. That dot is me. example.com. See?' }] },
    { type: 'clue', id: 'zone_page', model: 'scroll', label: 'Torn zone page', x: -26, z: -19, hidden: 'echo',
      title: 'example.com zone file', text: '@ A 198.51.100.10 · www CNAME example.com. · @ MX 10 mail.example.com. · mail A 198.51.100.25 · bank A 198.51.100.40   (@ = example.com)' },
    { type: 'hazard', id: 'moths', kind: 'noise', path: [[-27, -5], [-15, -5]], speed: 3, radius: 0.8 },

    // ---------- the .com wing (north-east) ----------
    { type: 'wall', from: [30, 0], to: [23, 0], h: 2.5 },
    { type: 'wall', from: [17, 0], to: [12, 0], h: 2.5 },
    { type: 'wall', from: [12, 0], to: [12, -22], h: 2.5 },
    { type: 'wall', from: [30, -22], to: [12, -22], h: 2.5 },
    { type: 'sign', id: 'com_sign', model: 'banner', label: 'The .com Wing', x: 20, z: 3,
      text: 'THE .COM WING (a TLD). We don\'t hold your answer either. We know which servers are authoritative for every name ending in .com.' },
    { type: 'station', id: 'name_parts', model: 'scroll', label: 'The Name-Cutter', x: 17, z: -18,
      objective: 'Take a domain name apart',
      teach: [
        { t: 'A domain name is read right to left: the root (an invisible dot), the TLD, the domain, then any subdomains.',
          d: { type: 'table', rows: [['Part', 'In mail.example.com.'], ['Root', 'the final dot'], ['Top-level domain', 'com'], ['Registered domain', 'example.com'], ['Host / subdomain', 'mail']] } },
        { t: 'Each level points to the next: root → TLD → the domain\'s authoritative servers. That chain is the DNS hierarchy.',
          d: { type: 'net', nodes: [{ id: 'r', label: 'Root  .', x: 50, y: 12, kind: 'dns' }, { id: 'c', label: '.com', x: 25, y: 50, kind: 'dns' }, { id: 'o', label: '.org', x: 75, y: 50, kind: 'dns' }, { id: 'e', label: 'example.com', x: 25, y: 88, kind: 'dns' }],
            links: [['r', 'c'], ['r', 'o'], ['c', 'e']] } }
      ],
      challenge: { kind: 'fields', q: 'Cut the name shop.east.example.com into its parts.',
        fields: [
          { label: 'Top-level domain (TLD)', options: ['shop', 'east', 'example', 'com'], answer: 3 },
          { label: 'Registered domain', options: ['shop.east', 'east.example', 'example.com', 'com'], answer: 2 },
          { label: 'Leftmost label (the host)', options: ['shop', 'east', 'example', 'com'], answer: 0 },
          { label: 'Asked first, with an empty cache', options: ['A root server', 'The .com servers', 'example.com\'s servers'], answer: 0 }
        ],
        hint: 'Read from the right. The very first stop is the invisible dot at the end.',
        why: 'com is the TLD, example.com is the registered domain, east is a subdomain, shop is the host. A fresh lookup starts at the root.' },
      learn: { title: 'The DNS hierarchy', text: 'Root (.) → TLDs (.com, .org, .in, .uk...) → domains (example.com) → subdomains (east.example.com). The owner of each level runs authoritative servers for it and can delegate the levels below.' } },
    { type: 'hazard', id: 'false_echo', kind: 'spoof', path: [[15, -7], [27, -7], [27, -15]], speed: 2.5, radius: 0.8 },

    // ---------- the example.com aisle (centre) ----------
    { type: 'wall', from: [-8, -2], to: [-8, -13], h: 2.5 },
    { type: 'wall', from: [8, -2], to: [8, -13], h: 2.5 },
    { type: 'npc', id: 'zubin', model: 'child', label: 'Zubin the Apprentice', x: 3, z: -6,
      objective: 'Find out why Zubin reaches a fake bank',
      talk: [
        { s: 'Zubin', t: 'Zubin, apprentice! I don\'t wait for Mahima. I have my OWN notebook. My machine reads it first!' },
        { s: 'Ānvi', t: 'His hosts file. Every computer checks it before asking DNS. Whatever it says, wins.' },
        { s: 'Zubin', t: 'A masked stranger gave me a new page. Now bank.example.com opens a bank that looks... a bit off.' },
        { s: 'Ānvi', t: '203.0.113.66 isn\'t the bank. Someone poisoned his notebook. Malware does this to real hosts files.' },
        { give: 'zubin_notebook' },
        { solve: 'zubin' },
        { s: 'Zubin', t: 'Please don\'t tell Mahima. She\'ll send me home to the goat farm.' },
        { choice: { prompt: 'Zubin begs you to keep the poisoned page quiet.', options: [
          { text: 'Fix his page together, and keep his secret.', harmony: 1, seeds: 1, set: { l09_kept_secret: true },
            reply: [
              { s: 'Zubin', t: 'You\'re the BEST. I\'ll never take pages from masks again. Probably. Have my lucky seed.' },
              { s: 'Ānvi', t: 'Kind. But if the stranger handed out other pages, nobody is checking those.' }] },
          { text: 'Tell Mahima, so every notebook gets checked.', vigilance: 1, set: { l09_reported: true }, clue: 'poisoned_pages',
            reply: [
              { s: 'Zubin', t: '...Fine. FINE.' },
              { s: 'Mahima', t: 'Two more apprentices had the same page. Same masked hand. Zubin stays; we check notebooks now.' }] }
        ] } }
      ],
      again: [
        { if: 'l09_reported', then: [{ s: 'Zubin', t: 'Mahima says I\'m still an apprentice. Just a checked one. That\'s fair. I guess.' }],
          else: [{ s: 'Zubin', t: 'Shhh. Our secret. Hosts file is clean now. Look: /etc/hosts on Linux, drivers\\etc\\hosts on Windows.' }] }
      ] },
    { type: 'clue', id: 'zubin_notebook', virtual: true, title: 'Zubin\'s notebook (hosts file)', text: '203.0.113.66    bank.example.com    ← the poisoned line, in a stranger\'s neat handwriting' },
    { type: 'clue', id: 'poisoned_pages', virtual: true, title: 'Mahima\'s finding', text: 'Two more apprentices\' notebooks send bank.example.com to 203.0.113.66. Same masked hand on every page.' },
    { type: 'hazard', id: 'forged_answers', kind: 'spoof', path: [[-6, 7], [6, 7], [6, 1], [-6, 1]], speed: 2.5, radius: 0.8 },

    // ---------- deco ----------
    { type: 'deco', model: 'shelf', x: -24, z: 14 },
    { type: 'deco', model: 'shelf', x: -12, z: 14 },
    { type: 'deco', model: 'shelf', x: 12, z: 14 },
    { type: 'deco', model: 'shelf', x: 24, z: 14 },
    { type: 'deco', model: 'bookstack', x: -10, z: 22 },
    { type: 'deco', model: 'bookstack', x: 14, z: 20 },
    { type: 'deco', model: 'lamp', x: -3, z: 27 },
    { type: 'deco', model: 'lamp', x: 3, z: 27 },
    { type: 'deco', model: 'chest', x: -8, z: 18 },
    { type: 'deco', model: 'pillar', x: -12, z: 5 },
    { type: 'deco', model: 'pillar', x: 12, z: 5 },
    { type: 'deco', model: 'statue', x: -26, z: -13 },
    { type: 'deco', model: 'altar', x: -20, z: -18 },
    { type: 'deco', model: 'lamp', x: -14, z: -9 },
    { type: 'deco', model: 'shelf', x: -27, z: -2 },
    { type: 'deco', model: 'bookstack', x: 26, z: -4 },
    { type: 'deco', model: 'shelf', x: 26, z: -19 },
    { type: 'deco', model: 'lamp', x: 14, z: -11 },
    { type: 'deco', model: 'bookstack', x: 22, z: -19 },
    { type: 'deco', model: 'shelf', x: -5, z: -11 },
    { type: 'deco', model: 'bookstack', x: 5, z: -11 },
    { type: 'deco', model: 'lamp', x: -4, z: -23 },
    { type: 'deco', model: 'lamp', x: 4, z: -23 },
    { type: 'deco', model: 'statue', x: -9, z: -27 },
    { type: 'deco', model: 'statue', x: 9, z: -27 },
    { type: 'deco', model: 'shelf', x: -20, z: -26 },
    { type: 'deco', model: 'shelf', x: 20, z: -26 },
    { type: 'deco', model: 'scroll', x: 0, z: 10 },
    { type: 'deco', model: 'bell', x: 25, z: 7 },
    { type: 'deco', model: 'bookstack', x: -25, z: 7 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Index of All Names',
    intro: [
      { s: 'Mahima', t: 'The Index. It opens only for someone who can chase a name to its end.' },
      { s: 'Ānvi', t: 'The torn zone page will do a lot of work here. Echo found it? Good. Check your satchel.' }
    ],
    locks: [
      { name: 'The Mail Chain', clues: ['zone_page'],
        challenge: { kind: 'input', q: 'A letter for ravi@example.com. Which IP address does the mail finally reach?',
          answers: ['198.51.100.25'], placeholder: 'an IPv4 address',
          hint: 'MX gives a NAME, not an address. Then look up that name\'s A record.',
          why: 'MX → mail.example.com, whose A record is 198.51.100.25. MX records always point to a hostname, never straight to an IP.' } },
      { name: 'The Alias Shelf', clues: ['zone_page'],
        challenge: { kind: 'fields', q: 'Follow www.example.com through the zone page.',
          fields: [
            { label: 'www.example.com is a...', options: ['A record', 'CNAME (alias)', 'MX record'], answer: 1 },
            { label: 'It points to the name...', options: ['mail.example.com', 'example.com', 'bank.example.com'], answer: 1 },
            { label: 'Which finally resolves to...', options: ['198.51.100.10', '198.51.100.25', '203.0.113.66'], answer: 0 }
          ],
          hint: '@ means example.com itself.',
          why: 'www is an alias (CNAME) for example.com, whose A record is 198.51.100.10. The resolver follows the alias for you.' } },
      { name: 'Zubin\'s Notebook', clues: ['zubin_notebook', 'zone_page'],
        challenge: { kind: 'choice', q: 'Before the fix, Zubin\'s laptop opened bank.example.com. Which address did it actually reach?',
          options: ['198.51.100.40: DNS is the truth', '203.0.113.66: the hosts file is checked first', 'Neither: the browser refused'], answer: 1,
          hint: 'Which does a computer read first: its own notebook, or the library?',
          why: 'The hosts file wins over DNS, so a poisoned line sends you to 203.0.113.66, a fake. Defenders watch hosts files for unexpected changes.' } },
      { name: 'The Mirror Shelf', clues: ['reverse_card'],
        challenge: { kind: 'input', q: 'Using the card\'s pattern, write the reverse-lookup name for 198.51.100.10.',
          answers: ['10.100.51.198.in-addr.arpa', '10.100.51.198.in-addr.arpa.'], placeholder: 'x.x.x.x.in-addr.arpa',
          hint: 'Flip the four octets, then add .in-addr.arpa',
          why: '10.100.51.198.in-addr.arpa. A PTR record there maps the IP back to a name; mail servers check PTRs to spot spammers.' } }
    ]
  }
});
