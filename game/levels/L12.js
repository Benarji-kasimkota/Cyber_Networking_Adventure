GAME.registerLevel({
  id: 12,
  title: 'The Singing Air',
  realm: 'Pavilions of the Gandharvas',
  concept: 'Wi-Fi: SSIDs, bands & channels, WPA2/WPA3, 802.1X, evil twins',
  designer: 'Guild of the Peacock',
  theme: 'light',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'Hear that, {name}? The air itself is singing. Every song here is a network.' },
    { s: 'Ānvi', t: 'The Gandharvas, the sky musicians, carry messages on radio waves. No ropes, no cables.' },
    { s: 'Ānvi', t: 'But anyone can sing. And anyone can listen. Remember that before you join a song.' },
    { s: 'Ānvi', t: 'Find choir-master Sur, learn whose songs to trust, then open the Sound-Gate in the north.' }
  ],
  outro: [
    { s: 'Sur', t: 'The Hall sings clean again: WPA3, a free channel, and a guest lane of its own.' },
    { if: 'l12_joined_twin',
      then: [{ s: 'Ānvi', t: 'You learned the hard way what an evil twin hears. Wiser now, {name}.' }],
      else: [{ s: 'Ānvi', t: 'You never sang on a stranger\'s tower. Good instincts, {name}.' }] },
    { s: 'Ānvi', t: 'Air or wire, every message needs a courier who knows the rules. The Couriers\' Guildhall waits.' }
  ],
  entities: [
    // ---------- south: the Hall of Sur ----------
    { type: 'npc', id: 'sur', model: 'spirit', label: 'Sur, choir-master', x: -4, z: 18,
      talk: [
        { s: 'Sur', t: 'Welcome! I am Sur, choir-master of the Hall. Our access point sings a beacon about ten times a second.' },
        { s: 'Sur', t: 'Each beacon carries our network name, the SSID: "Gandharva-Hall". Every device nearby hears it.' },
        { s: 'Sur', t: 'The singer\'s own true-name is the BSSID: the MAC address of the AP\'s radio.' },
        { s: 'Sur', t: 'Hide the SSID? Pointless. Devices still call it out when they search for it.' },
        { s: 'Ānvi', t: 'Wi-Fi is the IEEE 802.11 family of standards. Wi-Fi 6 is 802.11ax; Wi-Fi 7 is 802.11be.' }
      ],
      again: [
        { if: 'l12_reported', then: [{ s: 'Sur', t: 'Thanks to you, we\'re hunting that rogue tower. A twin with our name and no key!' }],
          else: [{ s: 'Sur', t: 'Listen before you join. A name is just a song anyone can copy.' }] }
      ] },

    { type: 'station', id: 'beacon_song', model: 'antenna', scale: 1.5, label: 'The Beacon Mast', x: 9, z: 19,
      objective: 'Learn what a beacon sings',
      teach: [
        { t: 'An access point (AP) bridges radio clients to the wired network and sings beacons naming its network.',
          d: { type: 'net', nodes: [{ id: 'l', label: 'Laptop', x: 12, y: 25, kind: 'pc' }, { id: 'p', label: 'Phone', x: 12, y: 75, kind: 'phone' }, { id: 'ap', label: 'Hall AP', x: 45, y: 50, kind: 'router' }, { id: 'sw', label: 'Switch', x: 70, y: 50, kind: 'switch' }, { id: 'n', label: 'The Net', x: 90, y: 50, kind: 'cloud' }], links: [['l', 'ap', 'radio'], ['p', 'ap', 'radio'], ['ap', 'sw', 'cable'], ['sw', 'n']], pulse: ['l', 'ap', 'sw', 'n'] } },
        { t: 'One SSID can be sung by many APs. Each radio has its own BSSID, and your device roams to the strongest one.' }
      ],
      challenge: { kind: 'match', q: 'Match each Wi-Fi word to what it really is.',
        pairs: [['SSID', 'The network name inside each beacon'], ['BSSID', 'The MAC address of one AP radio'], ['Access point', 'Bridges radio clients to the wired LAN'], ['Beacon', 'Announcement sent about 10 times a second'], ['Channel', 'The slice of the band an AP sings on']],
        why: 'Your device lists SSIDs, but it actually joins one BSSID. Two radios with the same SSID can be two very different devices.' },
      learn: { title: 'Wi-Fi basics', text: '802.11 = Wi-Fi. An access point bridges radios to the wired LAN and broadcasts beacons with the SSID (network name). Each AP radio has a BSSID (its MAC). One SSID can span many APs; devices roam to the strongest.' } },

    // ---------- the band garden ----------
    { type: 'station', id: 'bands', model: 'bell', label: 'The Three-Band Bells', x: -12, z: 9,
      objective: 'Sort the three Wi-Fi bands',
      teach: [
        { t: 'Wi-Fi sings in three bands. Lower = longer reach through walls. Higher = more room and speed, shorter reach.',
          d: { type: 'table', rows: [['Band', 'Reach', 'Room'], ['2.4 GHz', 'Longest, crowded', 'Only 3 clean channels'], ['5 GHz', 'Medium', 'Many channels'], ['6 GHz', 'Shortest', 'Most room (Wi-Fi 6E / 7)']] } },
        { t: 'In 2.4 GHz, channels sit 5 MHz apart but each is about 20 MHz wide. Only 1, 6 and 11 don\'t overlap. APs on one channel take turns.',
          d: { type: 'table', rows: [['2.4 GHz channel', 'Centre'], ['1', '2412 MHz'], ['6', '2437 MHz'], ['11', '2462 MHz']] } }
      ],
      challenge: { kind: 'sort', q: 'Ring each clue on the right bell: which band does it describe?',
        buckets: ['2.4 GHz', '5 GHz', '6 GHz'],
        items: [['Reaches furthest through stone walls', 0], ['Shares the air with microwave ovens', 0], ['Only 3 non-overlapping channels', 0], ['Wi-Fi 5 (802.11ac) works only here', 1], ['Needs a Wi-Fi 6E or Wi-Fi 7 device', 2], ['Most room, shortest reach', 2], ['The middle road: fast, many channels', 1]],
        hint: 'Low frequency travels far but is crowded. 6 GHz is the newest and shortest-range.',
        why: 'Higher frequencies carry more data but fade faster through walls. 2.4 GHz is the crowded long-range lane; 6 GHz is the wide, short one.' },
      learn: { title: 'Bands & channels', text: '2.4 GHz: long range, crowded (microwaves, Bluetooth); only channels 1, 6, 11 avoid overlap. 5 GHz: faster, many channels. 6 GHz (Wi-Fi 6E/7): most room, shortest range. Pick a channel your neighbours aren\'t using.' } },

    { type: 'npc', id: 'kokila', model: 'child', label: 'Kokila, guest-keeper', x: -20, z: 20,
      talk: [
        { s: 'Kokila', t: 'I keep the guest pavilion! Pilgrims arrive all day wanting Wi-Fi. All. Day.' },
        { s: 'Kokila', t: 'A pilgrim\'s child must call home tonight, but our guest network isn\'t singing yet.' },
        { s: 'Ānvi', t: 'A guest network is a separate SSID, walled off from the Hall\'s own devices. Internet only.' },
        { choice: { prompt: 'Kokila could just share the Hall\'s main Wi-Fi password. What do you advise?', options: [
          { text: 'Share the main password. It\'s one child.', harmony: 1, vigilance: -1, set: { l12_shared_psk: true },
            reply: [{ s: 'Kokila', t: 'The call went through! ...and now forty pilgrims know our main key. Oops.' }] },
          { text: 'Set up the guest SSID first. They wait an hour.', vigilance: 1, harmony: -1,
            reply: [{ s: 'Kokila', t: 'They waited. They grumbled. But the Hall\'s lutes stayed private.' }] },
          { text: 'Share your own phone hotspot meanwhile (a seed)', harmony: 1, seeds: -1, set: { l12_hotspot: true },
            reply: [{ s: 'Kokila', t: 'Your own little air-song, just for them! Kind AND clever.' }] }
        ] } }
      ],
      again: [{ s: 'Kokila', t: 'Guest SSID "Hall-Guests": guests can reach the Net, but not each other or the Hall. Client isolation!' }] },

    // ---------- the survey: four AP towers wired to the centre ----------
    { type: 'beacons', id: 'survey', label: 'AP survey towers', points: [[-22, 4], [22, 8], [-20, -14], [20, -16]], shape: 'star', hub: [0, -3],
      prompt: 'Carry your Wi-Fi analyser to every AP tower. Each AP is cabled back to the switch in the centre.',
      objective: 'Survey all four AP towers',
      learn: { title: 'Wi-Fi site survey', text: 'Wi-Fi analysers (inSSIDer, NetSpot, Kismet, phone apps) list SSID, BSSID, channel, security and signal in dBm. -30 is superb, -67 is enough for calls and video, -80 is barely there. Survey before placing APs.' } },

    { type: 'courier', id: 'eap_scroll', model: 'scroll', label: 'EAP login at the AP', x: -6, z: -4,
      objective: 'Carry the login to the RADIUS judge', item: 'EAP identity: asha@hall', to: 'pramana',
      learn: { title: '802.1X Enterprise Wi-Fi', text: 'Enterprise Wi-Fi gives each user their own login. The device (supplicant) speaks EAP to the AP (authenticator), which relays to a RADIUS server (UDP 1812) that says accept or reject. No shared password to leak.' } },

    { type: 'npc', id: 'pramana', model: 'monk', label: 'Pramāṇa, the judge', x: -13, z: -21,
      talk: [
        { s: 'Pramāṇa', t: 'I am Pramāṇa. I do not sing. I judge.' },
        { s: 'Pramāṇa', t: 'Home Wi-Fi shares one passphrase with everyone. That is PSK, pre-shared key. Fine for a hut.' },
        { s: 'Pramāṇa', t: 'Here, each member has their own name and secret. That is Enterprise mode: 802.1X.' },
        { s: 'Pramāṇa', t: 'The AP only passes questions to me, the RADIUS server. I alone say yes or no.' },
        { s: 'Pramāṇa', t: 'Someone leaves the choir? Disable one account. Nobody changes the password for all.' },
        { give: 'clue_radius_port' }
      ],
      again: [{ s: 'Pramāṇa', t: 'Supplicant asks. Authenticator relays. I decide. Simple.' }] },

    { type: 'clue', id: 'clue_radius_port', virtual: true, title: 'Pramāṇa\'s seal', text: 'RADIUS listens on UDP 1812 for logins and UDP 1813 for accounting. Older gear used 1645/1646.' },

    // ---------- east: Chhāyā's tower ----------
    { type: 'npc', id: 'chhaya', model: 'masked', label: 'A masked singer', x: 17, z: -4,
      talk: [
        { s: 'Chhāyā', t: 'Little messenger. You look tired. The Hall\'s song is so slow, so... guarded.' },
        { s: 'Chhāyā', t: 'My tower sings "Gandharva-Hall" too. Same name. No password. Just join.' },
        { if: 'chhaya_fooled>=1',
          then: [{ s: 'Chhāyā', t: 'We\'ve shared secrets before, you and I. Why stop now?' }],
          else: [{ s: 'Chhāyā', t: 'Still so careful? Careful is lonely, you know.' }] },
        { choice: { prompt: 'Chhāyā\'s tower uses the Hall\'s name, but no password. Join it?', options: [
          { text: 'Join. It\'s faster, and free.', vigilance: -1, seeds: 1, add: { chhaya_fooled: 1 }, set: { l12_joined_twin: true },
            reply: [{ s: 'Chhāyā', t: 'Mmm. Now every song you sing passes through my mask first. Have a seed.' }, { s: 'Ānvi', t: '{name}! That\'s an evil twin. Whoever runs a copied network sees what you send.' }] },
          { text: 'No. And I\'ll tell Sur a rogue tower is singing.', vigilance: 1, set: { l12_reported: true },
            reply: [{ s: 'Chhāyā', t: 'Run along, then. Tell the choir. Names are cheap.' }] },
          { text: 'No. But why sing someone else\'s name? What\'s yours?', harmony: 1, add: { chhaya_kind: 1 }, set: { l12_asked_name: true },
            reply: [{ s: 'Chhāyā', t: '...Nobody has asked me that in a long age.' }, { s: 'Chhāyā', t: 'Go. Before I remember to be clever.' }] }
        ] } }
      ],
      again: [{ s: 'Chhāyā', t: 'The air belongs to whoever sings loudest, messenger.' }] },

    { type: 'station', id: 'twin', model: 'mirror', label: 'The Two Voices', x: 10, z: -10,
      objective: 'Unmask the evil twin',
      teach: [
        { t: 'An evil twin is a rogue AP that copies a real SSID. It sings louder, so devices drift to it, and it sees all they send.',
          d: { type: 'net', nodes: [{ id: 'u', label: 'You', x: 15, y: 50, kind: 'phone' }, { id: 'r', label: 'Real Hall AP', x: 58, y: 20, kind: 'router' }, { id: 'e', label: 'Twin AP', x: 58, y: 80, kind: 'attacker' }, { id: 'n', label: 'The Net', x: 90, y: 50, kind: 'cloud' }], links: [['u', 'r'], ['u', 'e'], ['r', 'n'], ['e', 'n']], pulse: ['u', 'e', 'n'] } },
        { t: 'Old Wi-Fi trusts deauth frames from anyone. Forged ones kick you off the real AP so you rejoin, maybe the twin. WPA3 requires protected frames.' },
        { t: 'Authorised testers use the aircrack-ng suite (airodump-ng lists networks, aireplay-ng tests deauth) and Kismet to spot rogue APs.' }
      ],
      challenge: { kind: 'choice', q: 'Two towers sing "Gandharva-Hall". Which one is the evil twin, and what gives it away?',
        d: { type: 'table', rows: [['SSID', 'BSSID', 'Ch', 'Security', 'Signal'], ['Gandharva-Hall', 'A4:2B:8C:11:07:7C', '6', 'WPA3-SAE', '-62 dBm'], ['Gandharva-Hall', 'DE:AD:51:0F:00:01', '6', 'Open', '-38 dBm']] },
        options: ['The -62 dBm one: weaker means fake', 'The -38 dBm one: open, unknown BSSID, suspiciously loud', 'Neither: same SSID means same network', 'Both: twins always come in pairs'], answer: 1,
        hint: 'A twin can copy the name, but not the keys. Which one asks for no key at all?',
        why: 'Twins copy the name, not the keys. The real Hall uses WPA3 with a known BSSID. A loud, open copy is the classic evil twin.' },
      learn: { title: 'Rogue AP & evil twin', text: 'A rogue AP is any unauthorised AP; an evil twin copies a real SSID to lure clients. Defences: WPA3 or 802.1X (twins can\'t fake the keys), protected management frames against deauth, wireless IDS, and checking the BSSID.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'clue_airodump', model: 'scroll', label: 'Analyser slate', x: 24, z: 20,
      title: 'Analyser slate (authorised)', text: 'airodump-ng survey: CH1 WPA2 "Tea-Stall" -55 | CH1 WPA2 "Lute-School" -60 | CH6 WPA3 "Gandharva-Hall" -62 | CH6 WPA2 "Drum-Loft" -70' },
    { type: 'clue', id: 'clue_handshake', model: 'scroll', label: 'Cracked slate', x: -25, z: -5, hidden: 'echo',
      title: 'Cracked slate', text: 'Lute-School runs WPA2-PSK. In an authorised test we captured its 4-way handshake and guessed "lute1234" offline, from a wordlist, in minutes.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'microwave', kind: 'noise', path: [[-24, 13], [-4, 13]], speed: 3, radius: 0.9 },
    { type: 'hazard', id: 'deauth1', kind: 'spoof', path: [[12, 2], [24, 2], [24, -8], [12, -8]], speed: 3, radius: 0.8, chase: 5 },
    { type: 'hazard', id: 'deauth2', kind: 'spoof', path: [[4, -18], [24, -21]], speed: 3.5, radius: 0.8 },

    // ---------- walls: the Sound-Gate court ----------
    { type: 'wall', from: [-28, -24], to: [-4, -24], h: 2 },
    { type: 'wall', from: [4, -24], to: [28, -24], h: 2 },

    // ---------- deco ----------
    { type: 'deco', model: 'temple', x: -11, z: 25.5, scale: 0.8 },
    { type: 'deco', model: 'antenna', x: -22, z: 7 },
    { type: 'deco', model: 'antenna', x: 22, z: 11 },
    { type: 'deco', model: 'antenna', x: -20, z: -11 },
    { type: 'deco', model: 'antenna', x: 20, z: -13 },
    { type: 'deco', model: 'switch', x: 0, z: -7 },
    { type: 'deco', model: 'cable', x: -10, z: 0, rot: 0.3 },
    { type: 'deco', model: 'cable', x: 10, z: 2, rot: -0.3 },
    { type: 'deco', model: 'tower', x: 25, z: -2 },
    { type: 'deco', model: 'drum', x: -16, z: 16 },
    { type: 'deco', model: 'drum', x: 6, z: 14 },
    { type: 'deco', model: 'bell', x: -8, z: 12 },
    { type: 'deco', model: 'bell', x: -16, z: 11 },
    { type: 'deco', model: 'hut', x: -25, z: 25 },
    { type: 'deco', model: 'flag', x: -18, z: 24 },
    { type: 'deco', model: 'flag', x: -22, z: 16 },
    { type: 'deco', model: 'palm', x: 14, z: 25 },
    { type: 'deco', model: 'palm', x: 26, z: 26 },
    { type: 'deco', model: 'palm', x: -27, z: 10 },
    { type: 'deco', model: 'tree', x: -26, z: -18 },
    { type: 'deco', model: 'tree', x: 4, z: 6 },
    { type: 'deco', model: 'lamp', x: -3, z: -20 },
    { type: 'deco', model: 'lamp', x: 3, z: -20 },
    { type: 'deco', model: 'altar', x: -18, z: -21 },
    { type: 'deco', model: 'banner', x: -4.5, z: -25 },
    { type: 'deco', model: 'banner', x: 4.5, z: -25 },
    { type: 'deco', model: 'mirror', x: 14, z: -1 },
    { type: 'deco', model: 'statue', x: 26, z: -27 },
    { type: 'deco', model: 'rock', x: -26, z: -27 }
  ],
  vault: {
    x: 0, z: -27, title: 'The Gandharva Sound-Gate',
    intro: [
      { s: 'Sur', t: 'The Sound-Gate opens only to a clean song. Four locks, four verses.' },
      { s: 'Ānvi', t: 'Your Satchel has a survey slate, a cracked slate and Pramāṇa\'s seal. Use them.' }
    ],
    locks: [
      { name: 'The Channel Lock', clues: ['clue_airodump'],
        challenge: { kind: 'input', q: 'Using the analyser slate: on which 2.4 GHz channel should the new Guest AP sing?',
          answers: ['11', 'channel11', 'ch11'], placeholder: 'channel number',
          hint: 'Only 1, 6 and 11 don\'t overlap. Which of the three is empty on the slate?',
          why: 'Channels 1 and 6 already carry two networks each. 11 is the only free non-overlapping channel, so the guest AP won\'t fight its neighbours.' } },
      { name: 'The Handshake Lock', clues: ['clue_handshake'],
        challenge: { kind: 'choice', q: 'The cracked slate shows a WPA2 passphrase guessed offline. Which fix stops this attack best?',
          options: ['Hide the SSID', 'Allow only known MAC addresses', 'WPA3-SAE (or 802.1X) with a long passphrase', 'Move to channel 11'], answer: 2,
          hint: 'Echo near the western AP tower to find the cracked slate.',
          why: 'WPA2-PSK handshakes can be guessed offline. WPA3\'s SAE makes every guess a live exchange, and long passphrases beat wordlists. Hidden SSIDs and MAC filters are easily bypassed.' } },
      { name: 'The Lock of Ages', clues: [],
        challenge: { kind: 'order', q: 'Order the Wi-Fi seals from weakest to strongest.',
          items: ['Open (no encryption)', 'WEP (RC4, broken)', 'WPA (TKIP, retired)', 'WPA2 (AES-CCMP)', 'WPA3 (SAE)'],
          why: 'WEP can be cracked in minutes and TKIP is retired. WPA2 with AES is the minimum today; WPA3 adds SAE and protected management frames.' } },
      { name: 'The Enterprise Lock', clues: ['clue_radius_port'],
        challenge: { kind: 'fields', q: 'Seat each part of an 802.1X Enterprise login.',
          fields: [
            { label: 'Supplicant', options: ['Your laptop', 'The access point', 'The RADIUS server'], answer: 0 },
            { label: 'Authenticator', options: ['Your laptop', 'The access point', 'The RADIUS server'], answer: 1 },
            { label: 'Authentication server', options: ['Your laptop', 'The access point', 'The RADIUS server'], answer: 2 },
            { label: 'RADIUS login port', options: ['UDP 1812', 'TCP 389', 'TCP 443'], answer: 0 }
          ],
          why: 'The supplicant asks, the authenticator (AP) relays, the RADIUS server decides, on UDP 1812. Each user has their own login.' } }
    ]
  }
});
