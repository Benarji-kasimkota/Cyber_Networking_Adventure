GAME.registerLevel({
  id: 21,
  title: 'The Hall of Mirrors',
  realm: 'The Hall of Mirrors',
  concept: 'Know the wounds: CIA, phishing, spoofing, DDoS, malware, password attacks',
  designer: 'Guild of the Monsoon',
  theme: 'dark',
  size: [60, 64],
  start: [0, 28],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: '{name}, welcome to the High Net. Down below, Vritra hid in the noise. Up here he strikes in the open.' },
    { s: 'Ānvi', t: 'This is the Hall of Mirrors. Every mirror carries messages. Tonight, some of them lie.' },
    { s: 'Ānvi', t: 'To defend the Net you must first know how it gets wounded. Name the wound, then you can heal it.' },
    { s: 'Ānvi', t: 'Start at the altar of three flames. Q sends an Echo, R lifts Cipher Sight, E raises your Ward.' }
  ],
  outro: [
    { s: 'Ānvi', t: 'Phishing, spoofing, floods, plagues, stolen keys. You can name every wound now. That is half of defence.' },
    { s: 'Ānvi', t: 'The Sky Council watched you tonight. They want you on the Scouts\' Ridge, testing their walls the way Vritra would.' },
    { s: 'Ānvi', t: 'With their written permission, {name}. Always. That is the whole difference between a thief and a tester.' }
  ],
  entities: [
    // ---------- architecture: the hall, two wings, the north gate ----------
    { type: 'wall', from: [-30, 24], to: [-4, 24], h: 2.5 },
    { type: 'wall', from: [4, 24], to: [30, 24], h: 2.5 },
    { type: 'wall', from: [-11, 24], to: [-11, 12], h: 2.5 },
    { type: 'wall', from: [-11, 6], to: [-11, -4], h: 2.5 },
    { type: 'wall', from: [-11, -10], to: [-11, -20], h: 2.5 },
    { type: 'wall', from: [11, 24], to: [11, 12], h: 2.5 },
    { type: 'wall', from: [11, 6], to: [11, -4], h: 2.5 },
    { type: 'wall', from: [11, -10], to: [11, -20], h: 2.5 },
    { type: 'wall', from: [-30, -22], to: [-4, -22], h: 2.5 },
    { type: 'wall', from: [4, -22], to: [30, -22], h: 2.5 },

    // ---------- people ----------
    { type: 'npc', id: 'darpana', model: 'elder', label: 'Darpana, Mirror-Keeper', x: -5, z: 20,
      talk: [
        { s: 'Darpana', t: 'Ah, a messenger. Messenger. Forgive me, I have polished mirrors so long that I echo. Echo.' },
        { s: 'Darpana', t: 'Vritra turned my mirrors. Some copy your messages, some change them, some shout until no one can hear.' },
        { s: 'Darpana', t: 'Hear that roar from the north? A flood is coming for the hall\'s gate. Gate.' },
        { choice: { prompt: 'The flood will drown the gate. What does Darpana do?', options: [
          { text: 'Cut the hall off from the whole Net', vigilance: 1, harmony: -1, set: { l21_blackholed: true },
            reply: [
              { s: 'Darpana', t: 'Safe. Safe. And silent. The healers below cannot reach us either.' },
              { s: 'Ānvi', t: 'Engineers call that blackholing: drop ALL traffic to the target. It works... by finishing the attacker\'s job.' }
            ] },
          { text: 'Stay open: call the scrubbers and rate-limit', harmony: 1, set: { l21_scrubbed: true },
            reply: [
              { s: 'Darpana', t: 'Scrubbers far away soak up the flood and pass only clean drops through. Brave. Brave.' },
              { s: 'Ānvi', t: 'Real teams use scrubbing centres and CDNs (Cloudflare, Akamai) plus rate limits. Costly, but the door stays open.' }
            ] }
        ] } }
      ],
      again: [
        { if: 'l21_scrubbed', then: [{ s: 'Darpana', t: 'The scrubbers hold. Mind the mirrors. Mirrors.' }],
          else: [{ s: 'Darpana', t: 'Quiet hall. Too quiet. Mind the mirrors. Mirrors.' }] }
      ] },

    { type: 'npc', id: 'kira', model: 'child', label: 'Gintī, who counts', x: 6, z: 9,
      talk: [
        { s: 'Gintī', t: 'Forty-one! That is how many lamps blinked at the same time. I count things. Forty-two!' },
        { s: 'Gintī', t: 'Grandma\'s lamp joined the blinking. It still has the maker\'s password. Admin, admin. I read the tag.' },
        { s: 'Gintī', t: 'Far away a herder whistles, and every lamp flashes at the gate together. Is that bad? I think it is bad.' },
        { s: 'Ānvi', t: 'It is a botnet, little one. Touch each blinking lamp north of here, {name}, and its tie to the herder will show.' }
      ],
      again: [{ s: 'Gintī', t: 'Two hundred and six mirrors. I counted twice. One of them winked at me.' }] },

    { type: 'npc', id: 'torana', model: 'guard', label: 'Toraṇa, the Gateway', x: 20, z: -6,
      talk: [
        { s: 'Toraṇa', t: 'Halt. I am the gateway. Every message leaving this hall passes me. My address: 10.0.0.1.' },
        { s: 'Toraṇa', t: 'My true-name, my MAC, is 00:1a:2b:3c:4d:5e. It is written in the gatehouse register. Take a copy.' },
        { give: 'gate_register' },
        { s: 'Toraṇa', t: 'A mirror in this wing shouts that IT is 10.0.0.1. Hand your parcel to a mirror and it reads every word.' }
      ],
      again: [{ s: 'Toraṇa', t: 'Parcel for the gateway? Hand it to me. Not to a reflection.' }] },

    { type: 'npc', id: 'chhaya', model: 'masked', label: 'Masked Stranger', x: -24, z: 2,
      talk: [
        { if: 'chhaya_fooled>=1',
          then: [{ s: 'Chhāyā', t: 'Little messenger! You trusted me once before, remember? Let us be friends again.' }],
          else: [{ s: 'Chhāyā', t: 'Little messenger. Always running, never thanked. I know that feeling.' }] },
        { s: 'Chhāyā', t: 'A letter from the Sky Council came for you. I caught it before Vritra could. Such luck!' },
        { s: 'Chhāyā', t: 'It says your seal expires within the hour. Type your seal-word on my slate and I will renew it for you.' },
        { choice: { prompt: 'Chhāyā holds out a glowing slate. "Your seal-word, quickly!"', options: [
          { text: 'Type the seal-word into the slate', vigilance: -1, add: { chhaya_fooled: 1 }, set: { l21_phished: true }, clue: 'lure_letter',
            reply: [
              { s: 'Chhāyā', t: 'Mm. Thank you. I will take very good care of it.' },
              { s: 'Ānvi', t: '{name}! A real council never asks for your secret. We change that seal-word. Now.' }
            ] },
          { text: 'Refuse, and report the letter to Ānvi', vigilance: 1, set: { l21_reported: true }, clue: 'lure_letter',
            reply: [
              { s: 'Chhāyā', t: 'Reported? How... diligent.' },
              { s: 'Ānvi', t: 'Good. A report lets us warn everyone else who got one. Keep the letter as evidence.' }
            ] },
          { text: 'Refuse, then ask why they hide behind a mask', harmony: 1, add: { chhaya_kind: 1 }, set: { l21_asked_mask: true }, clue: 'lure_letter',
            reply: [
              { s: 'Chhāyā', t: 'A mask is what is left of a face when nobody answers your messages for a hundred years.' },
              { s: 'Chhāyā', t: 'Keep the letter, then. Read it closely. You might learn something.' }
            ] }
        ] } }
      ],
      again: [{ s: 'Chhāyā', t: 'Mirrors, mirrors. Which one is the real you, messenger?' }] },

    // ---------- trial 1: the CIA triad ----------
    { type: 'station', id: 'triad', model: 'altar', label: 'Altar of Three Flames', x: 0, z: 15,
      objective: 'Relight the three flames (CIA)',
      teach: [
        { t: 'Security protects three things. Confidentiality: only the right eyes read it. Integrity: nobody changes it unseen. Availability: it is there when needed.',
          d: { type: 'table', rows: [['Flame', 'Protects', 'Snuffed by'], ['Confidentiality', 'Secrets', 'Eavesdropping, leaks'], ['Integrity', 'Truth', 'Tampering, forgery'], ['Availability', 'Reach', 'Floods, ransomware']] } },
        { t: 'Defenders call it the CIA triad. Every attack you meet tonight snuffs at least one flame. Name the flame and you know what to protect.' }
      ],
      challenge: { kind: 'sort', q: 'Which flame does each attack snuff?',
        buckets: ['Confidentiality', 'Integrity', 'Availability'],
        items: [['A spy reads passwords sent over Telnet', 0], ['A forger edits the grain ledger', 1], ['A traffic flood knocks the gate offline', 2],
          ['Ransomware locks every scroll in the archive', 2], ['A list of customer emails leaks online', 0], ['A poisoned update swaps the real program', 1]],
        hint: 'Ask: was it READ (C), CHANGED (I) or BLOCKED (A)?',
        why: 'Read = Confidentiality, changed = Integrity, blocked = Availability. Big attacks hit several: modern ransomware gangs steal AND lock.' },
      learn: { title: 'CIA triad', text: 'Confidentiality (no unwanted readers), Integrity (no unseen changes), Availability (reachable when needed). Encryption guards C, hashes and signatures guard I, redundancy and backups guard A.' } },

    // ---------- trial 2: phishing ----------
    { type: 'station', id: 'phish', model: 'mirror', label: 'Mirror of Letters', x: -20, z: 16,
      objective: 'Unmask the false letter',
      teach: [
        { t: 'Phishing: a fake message that tricks you into clicking, paying or typing a password. Spear phishing aims at one person, by name.' },
        { t: 'Its cousins: vishing (voice calls), smishing (SMS), pretexting (a made-up story), tailgating (slipping through a door behind someone).' },
        { t: 'Red flags: a lookalike sender, urgency, a link whose real target differs from its text, and any request for a secret.' }
      ],
      challenge: { kind: 'choice', q: 'A letter glows in the mirror. Which detail PROVES it is not from the Sky Council (skycouncil.example)?',
        d: { type: 'table', rows: [['Field', 'Value'], ['From', 'seal@skycounci1.example'], ['Subject', 'URGENT: renew your seal in 1 hour'], ['Link', 'shows skycouncil.example/seal'], ['Ask', 'Type your seal-word to keep access']] },
        options: ['It says URGENT', 'The sender is skycounci1.example: a digit 1 where an l should be', 'It asks politely', 'It arrived at night'],
        answer: 1,
        hint: 'Read the sender address letter by letter. Urgency is a warning sign, not proof.',
        why: 'Urgency is a red flag; the lookalike domain is proof. DMARC stops forgery of the REAL domain, not a lookalike the attacker owns, so eyes still matter.' },
      learn: { title: 'Phishing & social engineering', text: 'Attackers hack people: phishing, spear phishing, vishing, smishing, pretexting, tailgating. Defences: verify through a second channel, MFA, a report button, and authorised awareness drills (e.g. GoPhish).' } },

    // ---------- trial 3: ARP spoofing courier ----------
    { type: 'courier', id: 'arp_parcel', model: 'chest', label: 'Healer\'s parcel', x: 16, z: 18,
      objective: 'Give the parcel to the TRUE gateway', item: 'Healer\'s parcel', to: 'torana',
      learn: { title: 'ARP spoofing & MITM', text: 'An attacker sends forged ARP replies: "10.0.0.1 is-at <my MAC>". Victims then send traffic through them: a man-in-the-middle. Defences: Dynamic ARP Inspection, static entries for key hosts, and TLS so stolen traffic stays unreadable.' } },
    { type: 'sign', id: 'shouting_mirror', model: 'mirror', label: 'Shouting Mirror', x: 24, z: 6,
      text: 'The mirror shouts forty times a second: "ARP reply! 10.0.0.1 is-at de:ad:be:ef:66:06! Send everything to ME!" Nobody asked it. Unasked, endless replies are a classic spoofing sign.' },

    // ---------- trial 4: the botnet ----------
    { type: 'beacons', id: 'botnet', label: 'Enslaved Lamps', points: [[-7, -3], [7, -3], [7, -14], [-7, -14], [0, -18]],
      shape: 'star', hub: [0, -8.5], ordered: false,
      prompt: 'Touch every blinking lamp to reveal its hidden tie to the herder\'s tower.',
      objective: 'Map the botnet back to its herder',
      learn: { title: 'Botnets & DDoS', text: 'A botnet is many hijacked devices (bots) obeying a command-and-control (C2) server. Together they flood one target: a Distributed Denial of Service. Mirai (2016) enslaved cameras and routers by their default passwords.' } },

    // ---------- trial 5: malware families ----------
    { type: 'station', id: 'plagues', model: 'shelf', label: 'Cabinet of Plagues', x: -20, z: -12,
      objective: 'Name the six plagues',
      teach: [
        { t: 'Malware = malicious software. Families differ in how they spread and what they do once inside.' },
        { t: 'A virus rides inside a host file and needs someone to run it. A worm spreads by itself across the network. A trojan wears a friendly mask.' }
      ],
      challenge: { kind: 'match', q: 'Match each plague to its habit.',
        pairs: [['Virus', 'Hides in a host file, spreads when that file runs'], ['Worm', 'Copies itself across the network on its own'], ['Trojan', 'Looks useful, secretly does harm'],
          ['Ransomware', 'Encrypts your files and demands payment'], ['Rootkit', 'Burrows deep (even the kernel) to hide'], ['Spyware', 'Quietly watches you and reports home']],
        hint: 'Worms need no human. Viruses need a host file. Rootkits are about hiding.',
        why: 'WannaCry (2017) was ransomware that spread like a worm through Windows SMB. One sample can wear several labels: judge behaviour.' },
      learn: { title: 'Malware families', text: 'Virus (host file + someone runs it), worm (self-spreading), trojan (disguised), ransomware (encrypts, extorts), rootkit (hides deep), spyware/keylogger (watches). Families mix, so describe behaviour, not just labels.' } },

    // ---------- trial 6: password attacks ----------
    { type: 'station', id: 'keys', model: 'terminal', label: 'Ledger of Failed Keys', x: 20, z: -16,
      objective: 'Read the three attack logs',
      teach: [
        { t: 'Brute force: one account, thousands of guesses. Password spraying: ONE common password tried on many accounts, slowly, to stay under lockouts.' },
        { t: 'Credential stuffing: username:password pairs leaked from another site, replayed here. It works because people reuse passwords.' },
        { t: 'Defences: MFA, lockouts and rate limits, banned-password lists, breach checks (Have I Been Pwned), alerts on bursts of Windows Event 4625 (failed logon).' }
      ],
      challenge: { kind: 'fields', q: 'Three logs from the gate. Name the attack in each.',
        fields: [
          { label: 'Log A: 1 user, 9,000 guesses', options: ['Brute force', 'Password spraying', 'Credential stuffing'], answer: 0 },
          { label: 'Log B: 1 password, 400 users', options: ['Brute force', 'Password spraying', 'Credential stuffing'], answer: 1 },
          { label: 'Log C: 400 leaked pairs, 12 work', options: ['Brute force', 'Password spraying', 'Credential stuffing'], answer: 2 }
        ],
        hint: 'Count the axes: how many users, how many passwords, and where did the pairs come from?',
        why: 'Many passwords x one user = brute force. One password x many users = spraying. Known pairs from a breach = stuffing.' },
      learn: { title: 'Password attacks', text: 'Brute force (many guesses, one user), spraying (one guess, many users), credential stuffing (reused leaked pairs). MFA blunts all three; lockouts slow brute force; unique passwords stop stuffing.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'gate_register', virtual: true, title: 'Gatehouse register', text: 'Static entry, sealed by Toraṇa: 10.0.0.1 is-at 00:1a:2b:3c:4d:5e' },
    { type: 'clue', id: 'lure_letter', virtual: true, title: 'The glowing letter', text: 'From: seal@skycounci1.example · "Renew your seal within 1 hour" · The link SHOWS skycouncil.example/seal but leads to skycounci1.example/seal' },
    { type: 'clue', id: 'cracked_shard', model: 'crystal', label: 'Cracked shard', x: 27, z: -1, hidden: 'echo',
      title: 'Cracked mirror shard', text: 'Scratched inside: "Shout as de:ad:be:ef:66:06. Real gate is 00:1a:2b:3c:4d:5e. Keep shouting so the caches stay poisoned." No signature, just a mask drawn in ink.' },
    { type: 'clue', id: 'auth_log', model: 'scroll', label: 'Faint scroll', x: -27, z: -18, hidden: 'sight',
      title: 'Gate night-log', text: '02:00–02:40 · one host, 10.0.0.66 · password "Monsoon2026!" tried once on each of 212 accounts · 3 logins succeeded · none of the 3 had MFA' },
    { type: 'clue', id: 'lamp_tag', model: 'scroll', label: 'Lamp tag', x: 3, z: 3,
      title: 'Grandma\'s lamp tag', text: 'Maker\'s tag: login admin / pass admin. "CHANGE ME" printed in tiny letters. Never changed.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'spoof1', kind: 'spoof', path: [[14, 11], [28, 11]], speed: 3, radius: 0.8 },
    { type: 'hazard', id: 'flood1', kind: 'flood', path: [[-9, -9], [9, -9]], speed: 4, radius: 1.2 },
    { type: 'hazard', id: 'worm1', kind: 'worm', path: [[-28, -3], [-14, -3], [-14, 9], [-28, 9]], speed: 2.5, radius: 0.9, chase: 5 },
    { type: 'hazard', id: 'coil1', kind: 'serpent', path: [[-10, -25], [10, -25]], speed: 2, radius: 1.4 },

    // ---------- deco ----------
    { type: 'deco', model: 'mirror', x: -9.5, z: 21 }, { type: 'deco', model: 'mirror', x: 9.5, z: 21 },
    { type: 'deco', model: 'mirror', x: -9.5, z: 1 }, { type: 'deco', model: 'mirror', x: 9.5, z: 1 },
    { type: 'deco', model: 'mirror', x: -9.5, z: -17 }, { type: 'deco', model: 'mirror', x: 9.5, z: -17 },
    { type: 'deco', model: 'mirror', x: -28, z: 20, rot: 1.57 }, { type: 'deco', model: 'mirror', x: -28, z: 9, rot: 1.57 },
    { type: 'deco', model: 'mirror', x: -28, z: -9, rot: 1.57 }, { type: 'deco', model: 'mirror', x: 28, z: 20, rot: -1.57 },
    { type: 'deco', model: 'mirror', x: 28, z: 14, rot: -1.57 }, { type: 'deco', model: 'mirror', x: 28, z: -10, rot: -1.57 },
    { type: 'deco', model: 'pillar', x: -4, z: 11 }, { type: 'deco', model: 'pillar', x: 4, z: 13 },
    { type: 'deco', model: 'pillar', x: -5, z: -20 }, { type: 'deco', model: 'pillar', x: 5, z: -20 },
    { type: 'deco', model: 'lamp', x: -5, z: 27 }, { type: 'deco', model: 'lamp', x: 5, z: 27 },
    { type: 'deco', model: 'statue', x: -7, z: -26 }, { type: 'deco', model: 'statue', x: 7, z: -26 },
    { type: 'deco', model: 'statue', x: -15, z: -19 }, { type: 'deco', model: 'statue', x: 15, z: -19 },
    { type: 'deco', model: 'crystal', x: -15, z: 22 }, { type: 'deco', model: 'crystal', x: 22, z: 21 },
    { type: 'deco', model: 'ruin', x: -26, z: -13 },
    { type: 'deco', model: 'banner', x: -8, z: 22.5 }, { type: 'deco', model: 'banner', x: 8, z: 22.5 },
    { type: 'deco', model: 'gate', x: 25, z: -6 },
    { type: 'deco', model: 'antenna', x: 0, z: -8.5 },
    { type: 'deco', model: 'lamp', x: -14, z: -7 }, { type: 'deco', model: 'lamp', x: 14, z: -7 }
  ],
  vault: {
    x: 0, z: -28, title: 'The Mirror of Truth',
    intro: [{ s: 'Ānvi', t: 'The true mirror opens only for one who can tell a reflection from the real thing. Four locks.' }],
    locks: [
      { name: 'The Cache Lock', clues: ['gate_register', 'cracked_shard'],
        challenge: { kind: 'choice', q: 'The hall\'s ARP cache holds two answers for 10.0.0.1. Which entry should Dynamic ARP Inspection drop?',
          d: { type: 'table', rows: [['IP', 'MAC'], ['10.0.0.1', '00:1a:2b:3c:4d:5e'], ['10.0.0.1', 'de:ad:be:ef:66:06']] },
          options: ['00:1a:2b:3c:4d:5e', 'de:ad:be:ef:66:06', 'Both: wipe the whole cache', 'Neither: ARP cannot lie'],
          answer: 1,
          hint: 'Compare Toraṇa\'s register with the shard your Echo found in the east wing.',
          why: 'Register and shard agree: the gateway is 00:1a:2b:3c:4d:5e. DAI checks ARP replies against trusted bindings (from DHCP snooping) and drops forgeries.' } },
      { name: 'The Letter Lock', clues: ['lure_letter'],
        challenge: { kind: 'input', q: 'Block the phishing domain at the mail gateway. Type the exact sender domain from the glowing letter.',
          answers: ['skycounci1.example', '@skycounci1.example', 'skycounci1.example.'], placeholder: 'e.g. bad-domain.example',
          hint: 'Open your satchel (Tab). The domain is everything after the @. Look for the digit.',
          why: 'Blocking the lookalike stops the rest of the campaign. Real teams also search mail logs for everyone who received it and pull those copies.' } },
      { name: 'The Ledger Lock', clues: ['auth_log'],
        challenge: { kind: 'fields', q: 'Read the gate night-log (Cipher Sight finds it in the west wing). Name the attack and the control that beats it.',
          fields: [
            { label: 'The attack', options: ['Brute force', 'Password spraying', 'Credential stuffing', 'DDoS'], answer: 1 },
            { label: 'Best single control', options: ['MFA on every account', 'A longer lockout timer', 'Hide the login page', 'Change the gate\'s IP'], answer: 0 }
          ],
          hint: 'One password, many accounts. Would a lockout ever trigger if each account sees only one try?',
          why: 'One password across 212 accounts is spraying: one try per account never trips a lockout. MFA makes a guessed password useless.' } },
      { name: 'The Herder\'s Lock', clues: ['lamp_tag'],
        challenge: { kind: 'order', q: 'Replay how the herder built the flood, first step to last.',
          items: ['Scan the Net for lamps with default logins', 'Log in with admin/admin and plant the bot', 'Bots phone home to the C2 tower', 'The herder whistles the attack order', 'Thousands of bots flood the gate at once'],
          hint: 'A bot must exist before it can phone home, and it must phone home before it can hear an order.',
          why: 'Break any link and the flood fails: change default passwords, block C2 traffic, and soak floods with scrubbing and rate limits.' } }
    ]
  }
});
