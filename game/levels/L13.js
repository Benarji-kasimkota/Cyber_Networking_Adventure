GAME.registerLevel({
  id: 13,
  title: 'The Couriers\' Guildhall',
  realm: 'The Couriers\' Guildhall',
  concept: 'Application protocols: email & its seals, SSH vs Telnet, SFTP, SNMP, NTP, LDAP, RDP',
  designer: 'Guild of the Peacock',
  theme: 'light',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Couriers\' Guildhall, {name}. Every service of the Net keeps a desk in here.' },
    { s: 'Ānvi', t: 'Mail, logins, clocks, directories. Each desk has a door number: its port.' },
    { s: 'Ānvi', t: 'Old desks shout in plain text. Newer desks whisper in code. Vritra adores a shout.' },
    { s: 'Ānvi', t: 'Greet Guildmaster Mitra in the courtyard, then earn the Postmaster\'s vault in the north.' }
  ],
  outro: [
    { s: 'Mitra', t: 'Sealed doors, honest letters, clocks that agree. A proper guild again!' },
    { if: 'l13_telnet_kept',
      then: [{ s: 'Bhaskar', t: 'STILL SHOUTING! ...a little quieter. Someone has been copying down my shouts.' }],
      else: [{ s: 'Bhaskar', t: 'I whisper now. SSH. It feels... dignified.' }] },
    { s: 'Ānvi', t: 'Next, the Scroll Courts. Every web page you ever opened was a petition filed there.' }
  ],
  entities: [
    // ---------- courtyard (south) ----------
    { type: 'npc', id: 'mitra', model: 'elder', label: 'Guildmaster Mitra', x: 6, z: 20,
      talk: [
        { s: 'Mitra', t: 'Welcome, young courier! I am Mitra, Guildmaster. White feathers, grey temper.' },
        { s: 'Mitra', t: 'One server can run many services at once. The port number says which desk you knock on.' },
        { s: 'Mitra', t: 'Most services have an old loud way and a newer sealed way. 143 shouts; 993 whispers in TLS.' },
        { s: 'Mitra', t: 'Our member roll lives in LDAP, the directory: port 389, or 636 when sealed. Active Directory speaks it.' },
        { s: 'Mitra', t: 'And RDP, remote desktop on 3389? Never leave it facing the street. A VPN and MFA, or nothing.' },
        { s: 'Mitra', t: 'Learn the desks, then the Postmaster\'s vault in the north is yours.' }
      ],
      again: [
        { s: 'Mitra', t: 'Letters reach me by SMTP, and I read them with IMAP, so every desk of mine sees the same inbox.' },
        { s: 'Mitra', t: 'And a letter that says "From: Mitra" proves nothing by itself. Check the seals, always.' }
      ] },

    { type: 'sign', id: 'guild_sign', model: 'banner', label: 'Guild charter', x: -4, z: 16,
      text: 'GUILD CHARTER: Every service has its own door (port). Knock on the right one. Prefer the sealed door. Shouting passwords is forbidden (Bhaskar, this means you).' },

    { type: 'npc', id: 'kaal', model: 'monk', label: 'Kaal, timekeeper', x: -14, z: 25,
      talk: [
        { s: 'Kaal', t: 'Tick. I am Kaal, keeper of the clock tower. Every clock in the guild asks me the time.' },
        { s: 'Kaal', t: 'That is NTP, the Network Time Protocol. It answers on UDP port 123.' },
        { s: 'Kaal', t: 'Stratum 1 servers learn from atomic or GPS clocks (stratum 0). Everyone else learns from them.' },
        { s: 'Kaal', t: 'Why care? Logs from clocks that disagree tell lies. Kerberos rejects tickets 5 minutes off.' },
        { s: 'Kaal', t: 'Certificates check dates too. Now ring my bells: spell 123 in bits. Tock.' }
      ],
      again: [{ s: 'Kaal', t: 'A log line without the right time is just gossip.' }] },

    { type: 'pads', id: 'clock_bells', label: 'The Clock Bells', x: -14, z: 19, values: [128, 64, 32, 16, 8, 4, 2, 1], target: 123,
      prompt: 'Kaal\'s bells are bits. Ring the bells that spell NTP\'s port: UDP 123.',
      objective: 'Ring NTP\'s port in the bells',
      learn: { title: 'NTP (UDP 123)', text: 'NTP keeps clocks in sync. Stratum 1 servers sync to reference clocks (GPS, atomic); others sync to them. Right time makes logs line up, lets Kerberos work (5-minute skew limit) and keeps certificate dates honest.' } },

    { type: 'clue', id: 'clue_spf', model: 'scroll', label: 'Carved stone', x: -25, z: 15, hidden: 'echo',
      title: 'Carved DNS records', text: 'couriers.guild TXT "v=spf1 ip4:203.0.113.25 ip4:203.0.113.26 -all" and _dmarc.couriers.guild TXT "v=DMARC1; p=reject"' },

    // ---------- the guildhall walls ----------
    { type: 'wall', from: [-24, 12], to: [-3, 12], h: 2.5 },
    { type: 'wall', from: [3, 12], to: [24, 12], h: 2.5 },
    { type: 'wall', from: [-24, 12], to: [-24, -20], h: 2.5 },
    { type: 'wall', from: [24, 12], to: [24, -20], h: 2.5 },
    { type: 'wall', from: [-24, -20], to: [-3, -20], h: 2.5 },
    { type: 'wall', from: [3, -20], to: [24, -20], h: 2.5 },
    { type: 'wall', from: [-8, 9], to: [-8, -7], h: 2 },
    { type: 'wall', from: [8, 9], to: [8, -7], h: 2 },

    // ---------- centre aisle ----------
    { type: 'station', id: 'pigeonholes', model: 'shelf', label: 'The Port Pigeonholes', x: 0, z: 4,
      objective: 'Sort services into their port holes',
      teach: [
        { t: 'Each service listens on its own well-known port. Your request names the port, like a desk number.',
          d: { type: 'table', rows: [['Service', 'Port', 'Job'], ['SMTP', '25 / 587', 'Send & relay mail'], ['IMAP', '143 / 993', 'Read mail, keep on server'], ['POP3', '110 / 995', 'Download mail'], ['SSH', '22', 'Secure remote shell'], ['RDP', '3389', 'Remote desktop']] } },
        { t: 'In pairs like 143 / 993, the second port is the same protocol wrapped in TLS encryption. Prefer the sealed door.' }
      ],
      challenge: { kind: 'match', q: 'Fit each service to its pigeonhole port.',
        pairs: [['SMTP submission', '587'], ['IMAP over TLS', '993'], ['SSH', '22'], ['Telnet', '23'], ['RDP', '3389'], ['LDAPS (LDAP over TLS)', '636']],
        why: '587 is where mail apps submit mail; servers relay to each other on 25. 993 and 636 are TLS-sealed IMAP and LDAP. 23 is Telnet: plain text, avoid.' },
      learn: { title: 'Service ports', text: 'SMTP 25 (relay) & 587 (submission), IMAP 143/993, POP3 110/995, SSH 22, Telnet 23, RDP 3389, LDAP 389/636, NTP 123, SNMP 161/162. The TLS-wrapped port is usually the one to use.' } },

    // ---------- west room: the post office ----------
    { type: 'npc', id: 'leela', model: 'scribe', label: 'Leela, postmistress', x: -16, z: 6,
      talk: [
        { s: 'Leela', t: 'Leela, postmistress! Letters in, letters out, quick quick!' },
        { s: 'Leela', t: 'Your mail app hands a letter to our server on port 587, wrapped in TLS. That\'s SMTP: Simple Mail Transfer Protocol.' },
        { s: 'Leela', t: 'Our server relays it to the other guild\'s server, server to server, on port 25.' },
        { s: 'Leela', t: 'It waits there until fetched: IMAP keeps it on the server and syncs. POP3 downloads it, usually deleting it.' },
        { s: 'Leela', t: 'Problem: anyone can write any "From:" on a letter. So receivers check three seals: SPF, DKIM, DMARC.' },
        { s: 'Leela', t: 'Take the letter in my outbox to Guildmaster Mitra in the courtyard, would you? Quick quick!' }
      ],
      again: [
        { s: 'Leela', t: 'A forged letter sits in my dead-letter bin. Check its seals before you believe a word.' },
        { s: 'Leela', t: 'Forgers love urgency: "at once", "tell no one". Real guildmasters rarely panic.' }
      ] },

    { type: 'clue', id: 'clue_header', model: 'pot', label: 'Dead-letter bin', x: -20, z: 9,
      title: 'Suspicious letter', text: 'From: mitra@couriers.guild | Received: from 198.51.100.66 | DKIM-Signature: (none) | "Pay the bearer 50 seeds at once. Tell no one. -Mitra"' },

    { type: 'courier', id: 'mail_letter', model: 'chest', label: 'Leela\'s outbox', x: -20, z: -2,
      objective: 'Deliver a letter the SMTP way', item: 'Letter for Guildmaster Mitra', to: 'mitra',
      learn: { title: 'How email travels', text: 'Your app submits mail by SMTP (587, TLS). Servers relay it by SMTP (25). It waits in the mailbox until you read it with IMAP (993: stays on the server, synced) or POP3 (995: downloaded).' } },

    { type: 'station', id: 'seals', model: 'altar', label: 'The Seal Table', x: -18, z: -12,
      objective: 'Sort the three seals of email',
      teach: [
        { t: 'SMTP lets anyone write any From: address. Three DNS records let a receiver check where a letter really came from.',
          d: { type: 'net', nodes: [{ id: 's', label: 'Sender server', x: 12, y: 60, kind: 'server' }, { id: 'r', label: 'Receiver', x: 55, y: 60, kind: 'server' }, { id: 'd', label: 'DNS (TXT)', x: 55, y: 15, kind: 'dns' }, { id: 'm', label: 'Mailbox', x: 90, y: 60, kind: 'pc' }], links: [['s', 'r', 'SMTP 25'], ['r', 'd', 'check seals'], ['r', 'm']], pulse: ['s', 'r', 'm'] } },
        { t: 'SPF: which IPs may send. DKIM: a signature, checked with a public key in DNS. DMARC: what to do when they fail.',
          d: { type: 'table', rows: [['Record', 'Lives at (DNS TXT)', 'Example'], ['SPF', 'couriers.guild', 'v=spf1 ip4:203.0.113.25 -all'], ['DKIM', 's1._domainkey.couriers.guild', 'v=DKIM1; p=MIIB...'], ['DMARC', '_dmarc.couriers.guild', 'v=DMARC1; p=reject']] } }
      ],
      challenge: { kind: 'sort', q: 'Put each fact under the seal it belongs to.',
        buckets: ['SPF', 'DKIM', 'DMARC'],
        items: [['Lists the servers allowed to send', 0], ['v=spf1 ip4:203.0.113.25 -all', 0], ['Signs headers and body with a private key', 1], ['Public key published at s1._domainkey', 1], ['Policy: none, quarantine or reject', 2], ['Sends reports to the rua= address', 2], ['Needs SPF or DKIM to align with From:', 2]],
        why: 'SPF checks the sending IP, DKIM checks a cryptographic signature, and DMARC ties them to the visible From: domain and says what to do on failure.' },
      learn: { title: 'SPF, DKIM, DMARC', text: 'SPF (DNS TXT) lists IPs allowed to send for a domain. DKIM signs each mail; receivers verify it with a public key in DNS. DMARC requires SPF or DKIM to align with the From: domain and says none, quarantine or reject.' } },

    // ---------- east room: the crier & the loom ----------
    { type: 'npc', id: 'bhaskar', model: 'guard', label: 'Bhaskar, town crier', x: 16, z: 6,
      talk: [
        { s: 'Bhaskar', t: 'HEAR YE! I am Bhaskar, Crier of the Guild! I shout every message across the hall!' },
        { s: 'Bhaskar', t: 'Passwords too! "LOOM LOGIN: ADMIN, PASSWORD: WEFT99!" Everyone hears. Efficient!' },
        { s: 'Ānvi', t: 'That\'s Telnet, port 23: remote login in plain text. Anyone listening on the wire can read it.' },
        { s: 'Ānvi', t: 'SSH, port 22, does the same job encrypted, and checks the server\'s key. Whispers instead of shouts.' },
        { s: 'Bhaskar', t: 'But the old loom only understands shouting! Switch me off and the weavers stop for a week.' },
        { choice: { prompt: 'The old loom only speaks Telnet. What do you decide?', options: [
          { text: 'Keep Telnet. The weavers need the loom.', harmony: 1, vigilance: -1, set: { l13_telnet_kept: true },
            reply: [{ s: 'Bhaskar', t: 'HUZZAH! ...Why is that masked shadow by the window taking notes?' }] },
          { text: 'Turn Telnet off today. The weavers wait.', vigilance: 1, harmony: -1, set: { l13_telnet_off: true },
            reply: [{ s: 'Bhaskar', t: 'Silence. A week without weaving. The weavers are glaring at you.' }] },
          { text: 'Fence the loom: own wire, reached only via SSH (a seed)', vigilance: 1, seeds: -1, set: { l13_telnet_fenced: true },
            reply: [{ s: 'Bhaskar', t: 'A shout in a sealed room, reached by a whisper? Clever. Pricey.' }, { s: 'Ānvi', t: 'A jump host. Isolate what you cannot replace yet.' }] }
        ] } }
      ],
      again: [{ s: 'Bhaskar', t: 'Some say SFTP is like FTP that went to finishing school. I SAY IT LOUDLY.' }] },

    { type: 'station', id: 'upgrade', model: 'loom', label: 'The Guild Loom', x: 16, z: -5,
      objective: 'Upgrade the guild to sealed protocols',
      teach: [
        { t: 'Old protocols were born on friendly networks and speak plain text. Their modern twins add encryption and real logins.',
          d: { type: 'table', rows: [['Plain text', 'Sealed twin'], ['Telnet (23)', 'SSH (22)'], ['FTP (21)', 'SFTP (over SSH 22) or FTPS'], ['SNMP v1 / v2c', 'SNMPv3 (auth + privacy)'], ['HTTP (80)', 'HTTPS (443)'], ['LDAP (389)', 'LDAPS (636)']] } },
        { t: 'SNMP lets admins read device stats (UDP 161; alerts called traps go to 162). v1/v2c use a "community string", often just "public", sent in clear.' }
      ],
      challenge: { kind: 'fields', q: 'Upgrade the Guild: choose the sealed twin for each old desk.',
        fields: [
          { label: 'Replace Telnet with', options: ['SSH', 'RDP', 'FTP'], answer: 0 },
          { label: 'Replace FTP with', options: ['TFTP', 'SFTP', 'SNMP'], answer: 1 },
          { label: 'Replace SNMPv2c with', options: ['SNMPv1', 'SNMPv3', 'NTP'], answer: 1 },
          { label: 'Replace LDAP on 389 with', options: ['LDAPS on 636', 'LDAP on 3389', 'HTTP on 80'], answer: 0 }
        ],
        why: 'SSH, SFTP, SNMPv3 and LDAPS do the same jobs with encryption and proper authentication. TFTP is even weaker than FTP: no login at all.' },
      learn: { title: 'Secure vs insecure', text: 'Telnet, FTP, HTTP, LDAP and SNMP v1/v2c send data, even passwords, in plain text. Use SSH, SFTP/FTPS, HTTPS, LDAPS and SNMPv3. RDP (3389) belongs behind a VPN or gateway with MFA, never open to the Internet.' } },

    { type: 'clue', id: 'clue_snmp', model: 'scroll', label: 'Loom config scrap', x: 20, z: -14,
      title: 'Loom config scrap', text: 'snmp-server community public RO   ! SNMPv2c, UDP 161, read-only. "Nobody will ever guess it" - Bhaskar' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'forged_letters', kind: 'spoof', path: [[-6, -10], [6, -10], [6, -16], [-6, -16]], speed: 3, radius: 0.8 },
    { type: 'hazard', id: 'shout', kind: 'noise', path: [[11, 1], [21, 1]], speed: 3.5, radius: 0.9 },
    { type: 'hazard', id: 'courtyard_noise', kind: 'noise', path: [[12, 24], [26, 24], [26, 16]], speed: 2.5, radius: 0.9, chase: 5 },

    // ---------- deco ----------
    { type: 'deco', model: 'tower', x: -25, z: 25 },
    { type: 'deco', model: 'bell', x: -6, z: 23 },
    { type: 'deco', model: 'tree', x: 20, z: 15 },
    { type: 'deco', model: 'tree', x: 27, z: 8 },
    { type: 'deco', model: 'tree', x: -27, z: 5 },
    { type: 'deco', model: 'palm', x: 15, z: 27 },
    { type: 'deco', model: 'well', x: 22, z: 20 },
    { type: 'deco', model: 'arch', x: -3.6, z: 12 },
    { type: 'deco', model: 'arch', x: 3.6, z: 12 },
    { type: 'deco', model: 'lamp', x: -3, z: 8 },
    { type: 'deco', model: 'lamp', x: 3, z: 8 },
    { type: 'deco', model: 'lamp', x: -3, z: -6 },
    { type: 'deco', model: 'lamp', x: 3, z: -6 },
    { type: 'deco', model: 'shelf', x: -22, z: 4 },
    { type: 'deco', model: 'shelf', x: -11, z: 10 },
    { type: 'deco', model: 'bookstack', x: -11, z: -2 },
    { type: 'deco', model: 'scroll', x: -22, z: -7 },
    { type: 'deco', model: 'pot', x: -22, z: -16 },
    { type: 'deco', model: 'drum', x: 12, z: 9 },
    { type: 'deco', model: 'wheel', x: 21, z: -9 },
    { type: 'deco', model: 'cart', x: 11, z: -16 },
    { type: 'deco', model: 'banner', x: 0, z: -19 },
    { type: 'deco', model: 'statue', x: -4, z: -24 },
    { type: 'deco', model: 'statue', x: 4, z: -24 },
    { type: 'deco', model: 'pillar', x: -12, z: -26 },
    { type: 'deco', model: 'pillar', x: 12, z: -26 },
    { type: 'deco', model: 'chest', x: 21, z: 10 },
    { type: 'deco', model: 'flag', x: 10, z: 13 },
    { type: 'deco', model: 'flag', x: -10, z: 13 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Postmaster\'s Sorting Vault',
    intro: [
      { s: 'Leela', t: 'The Postmaster\'s vault! It only opens for someone who can sort truth from forgery.' },
      { s: 'Ānvi', t: 'The forged letter, the carved records, the loom scrap. Your Satchel (Tab) holds what you need.' }
    ],
    locks: [
      { name: 'The Forged Seal', clues: ['clue_header', 'clue_spf'],
        challenge: { kind: 'input', q: 'The bin letter came from 198.51.100.66. Check it against the carved SPF record. Type the SPF result.',
          answers: ['fail', 'hardfail', 'spf=fail', 'hard fail'], placeholder: 'pass / fail / softfail',
          hint: 'The carved stone hides in the courtyard near the clock tower (Echo). Is 198.51.100.66 listed?',
          why: '198.51.100.66 is not one of the two listed IPs, and "-all" means every other sender fails (a hard fail). "~all" would have been a soft fail.' } },
      { name: 'The Verdict Lock', clues: ['clue_header', 'clue_spf'],
        challenge: { kind: 'choice', q: 'SPF failed, there is no DKIM signature, and the domain publishes DMARC p=reject. What does the receiving server do?',
          options: ['Deliver it to the inbox', 'Reject the letter', 'Forward it to Mitra', 'Add 198.51.100.66 to SPF'], answer: 1,
          why: 'Neither SPF nor DKIM passes in alignment, so DMARC fails, and p=reject tells receivers to refuse it. The forger\'s "urgent" letter never reaches a mailbox.' } },
      { name: 'The Journey Lock', clues: [],
        challenge: { kind: 'order', q: 'Put an email\'s journey in order, from writing to reading.',
          items: ['You write it in your mail app', 'App submits it by SMTP on 587', 'Your server relays it by SMTP on 25', 'Receiver checks SPF, DKIM, DMARC', 'Stored in the recipient\'s mailbox', 'Recipient reads it via IMAP on 993'],
          why: 'Submission (587), relay (25), checks, storage, retrieval (IMAP 993 or POP3 995). The seals are checked by the receiving server before delivery.' } },
      { name: 'The Community Lock', clues: ['clue_snmp'],
        challenge: { kind: 'input', q: 'The loom answers SNMP to anyone who says its community string. That string is also this lock\'s password. Type it.',
          answers: ['public'], placeholder: 'community string',
          hint: 'Read the loom config scrap in the east room.',
          why: '"public" is the default v2c community string, sent in clear text, so attackers try it first. SNMPv3 replaces it with users, authentication and encryption.' } }
    ]
  }
});
