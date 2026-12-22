/* INDRAJĀLA — Level 8 — The Twin Ferries — Guild of the Lotus */
GAME.registerLevel({
  id: 8,
  title: 'The Twin Ferries',
  realm: 'The Lake of Twin Ferries',
  concept: 'TCP vs UDP, ports, sockets and the handshake',
  designer: 'Guild of the Lotus',
  theme: 'light',
  size: [60, 64],
  start: [0, 27],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Lake of Twin Ferries. Two boatmen carry everything that crosses the Transport floor.' },
    { s: 'Ānvi', t: 'Tarak runs TCP: careful, counted, confirmed. Uddhav runs UDP: fast, fearless, never looks back.' },
    { s: 'Ānvi', t: 'On the far shore, every boat lands at a numbered berth. Those berths are ports.' },
    { s: 'Ānvi', t: 'Two ways across, {name}: the winding west causeway, or the straight east one where the waves hit hard.' }
  ],
  outro: [
    { s: 'Tarak', t: 'Crate five confirmed. Connection closed politely: FIN, ACK, FIN, ACK. Beautiful.' },
    { s: 'Uddhav', t: 'And I delivered nine hundred songs while he did that. Most of them, anyway!' },
    { s: 'Ānvi', t: 'You know when to trust a careful ferry and when speed matters more. And which berth is which.' },
    { s: 'Ānvi', t: 'Next, the Library of Names. Nobody remembers berth numbers and addresses. They remember names.' }
  ],
  entities: [
    // ---------- the lake (walls) and the two causeways ----------
    { type: 'wall', from: [-18, 10], to: [18, 10], h: 1 },
    { type: 'wall', from: [-18, -6], to: [18, -6], h: 1 },
    { type: 'wall', from: [-18, 10], to: [-18, -6], h: 1 },
    { type: 'wall', from: [18, 10], to: [18, -6], h: 1 },
    // west causeway: slow, winding, safe (like TCP)
    { type: 'wall', from: [-30, 6], to: [-22, 6], h: 1 },
    { type: 'wall', from: [-26, 1], to: [-18, 1], h: 1 },
    { type: 'wall', from: [-30, -3], to: [-22, -3], h: 1 },
    { type: 'sign', id: 'west_sign', model: 'banner', label: 'TCP Causeway', x: -24, z: 12,
      text: 'TCP CAUSEWAY. Winding, slow, safe. Every step confirmed. Nothing lost.' },
    { type: 'sign', id: 'east_sign', model: 'banner', label: 'UDP Causeway', x: 24, z: 12,
      text: 'UDP CAUSEWAY. Straight and fast. Waves hit. Nobody stops to check if you made it.' },

    // ---------- south shore: the two ferrymen ----------
    { type: 'npc', id: 'tarak', model: 'fisher', label: 'Tarak of the TCP Ferry', x: -12, z: 19,
      talk: [
        { s: 'Tarak', t: 'Tarak. TCP Ferry. Before I carry anything, we greet: SYN, SYN-ACK, ACK. Three shouts. No exceptions.' },
        { s: 'Tarak', t: 'Every crate numbered. Every crate confirmed. Lose one? I row back. Slow? Yes. Lost? Never.' },
        { s: 'Tarak', t: 'But today strangers shout SYN, I shout SYN-ACK... and they never shout back.' },
        { s: 'Tarak', t: 'Each half-finished greeting holds a berth open. My berths are full of ghosts.' },
        { s: 'Ānvi', t: 'A SYN flood. Fake senders fill a server\'s waiting list until real visitors can\'t get in.' },
        { choice: { prompt: 'Festival pilgrims are queuing at Tarak\'s dock. What should he do?', options: [
          { text: 'Bar the dock. Only known regulars today.', vigilance: 1, set: { l08_dock_barred: true }, clue: 'tarak_logbook',
            reply: [
              { s: 'Tarak', t: 'Gates barred. The ghosts fade... and so do the pilgrims, turned back at the shore.' },
              { s: 'Ānvi', t: 'Safe, but you just denied service to yourself. Real servers use SYN cookies to stay open.' },
              { s: 'Tarak', t: 'Take my logbook. It shows who was knocking.' }] },
          { text: 'Keep it open. The pilgrims must cross.', harmony: 1, seeds: 1, set: { l08_dock_open: true },
            reply: [
              { s: 'Tarak', t: 'Open it is. Half my berths stay jammed, but the pilgrims make the festival.' },
              { s: 'Ānvi', t: 'The real fix is SYN cookies: answer without reserving a berth until the third shout arrives.' },
              { s: 'Tarak', t: 'A pilgrim pressed this lotus seed on me for you. Don\'t lose it. I counted it.' }] }
        ] } }
      ],
      again: [
        { if: 'l08_dock_barred', then: [{ s: 'Tarak', t: 'Dock barred, logbook full. Next time: SYN cookies. I\'m learning.' }],
          else: [{ s: 'Tarak', t: 'Still jammed. Still open. Still counting. Crate five, though, still missing.' }] }
      ] },
    { type: 'clue', id: 'tarak_logbook', virtual: true, title: 'Tarak\'s logbook', text: 'Hundreds of SYNs, each from a different made-up sender. Not one third shout. "Spoofed sources," Ānvi wrote in the margin.' },
    { type: 'station', id: 'handshake', model: 'bell', label: 'The Greeting Bell', x: -22, z: 21,
      objective: 'Ring the TCP handshake',
      teach: [
        { t: 'TCP never just starts talking. It greets first, with three shouts: the three-way handshake.',
          d: { type: 'seq', actors: ['Client', 'Server'], msgs: [[0, 1, 'SYN'], [1, 0, 'SYN-ACK'], [0, 1, 'ACK']] } },
        { t: 'Each side picks a starting sequence number. Every byte is numbered; the other side ACKs what it got, so gaps are noticed.',
          d: { type: 'seq', actors: ['Client', 'Server'], msgs: [[0, 1, 'SYN seq=100'], [1, 0, 'SYN-ACK seq=300 ack=101'], [0, 1, 'ACK ack=301']] } }
      ],
      challenge: { kind: 'fields', q: 'Tarak\'s shouts across the lake. Pick the TCP flag for each moment.',
        fields: [
          { label: 'Shout 1: client asks to connect', options: ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'RST'], answer: 0 },
          { label: 'Shout 2: server agrees', options: ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'RST'], answer: 1 },
          { label: 'Shout 3: client confirms', options: ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'RST'], answer: 2 },
          { label: 'Polite goodbye: done sending', options: ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'RST'], answer: 3 },
          { label: 'Slam the door: abort now', options: ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'RST'], answer: 4 }
        ],
        hint: 'SYN = synchronise (start). ACK = acknowledge. FIN = finish. RST = reset.',
        why: 'SYN, SYN-ACK, ACK opens a connection. FIN closes it politely. RST tears it down at once; a closed port answers a SYN with RST.' },
      learn: { title: 'TCP three-way handshake', text: 'SYN → SYN-ACK → ACK, and the connection is open. Both sides agree on starting sequence numbers so every byte can be counted. FIN closes gracefully, RST aborts. Port scanners like nmap read these replies to tell open from closed.' } },
    { type: 'courier', id: 'resent_crate', model: 'chest', label: 'Crate #5 (resent)', x: -6, z: 14,
      objective: 'Carry the resent crate #5 to Sundari', item: 'Crate #5, sent again', to: 'sundari',
      learn: { title: 'Retransmission', text: 'TCP numbers every byte. The receiver ACKs the next number it expects. If no ACK comes in time, or the same ACK repeats (duplicate ACKs), the sender resends the missing piece. UDP never does this.' } },
    { type: 'clue', id: 'tarak_tally', model: 'scroll', label: 'Tarak\'s tally board', x: -17, z: 15,
      title: 'Sundari\'s shouted replies', text: 'In order: ACK 2, ACK 3, ACK 4, ACK 5, ACK 5, ACK 5. (Tarak\'s note: ACK n means "got everything before n, send n next".)' },
    { type: 'station', id: 'which_ferry', model: 'altar', label: 'The Booking Stone', x: 0, z: 18,
      objective: 'Book every cargo on the right ferry',
      teach: [
        { t: 'TCP: connection first, every byte numbered, acknowledged, resent if lost, delivered in order. Reliable, but slower.' },
        { t: 'UDP: no handshake, no ACKs, no resends. It just fires datagrams. Wins when late data is useless anyway.',
          d: { type: 'table', rows: [['', 'TCP', 'UDP'], ['Handshake', 'Yes', 'No'], ['Resends lost data', 'Yes', 'No'], ['Keeps order', 'Yes', 'No'], ['Header size', '20+ bytes', '8 bytes']] } }
      ],
      challenge: { kind: 'sort', q: 'Which ferry should carry each cargo?',
        buckets: ['TCP ferry', 'UDP ferry'],
        items: [['Loading a web page', 0], ['Sending an email', 0], ['Downloading a file', 0], ['Remote login with SSH', 0],
          ['A live video call', 1], ['Player positions in an online game', 1], ['A quick DNS lookup', 1], ['Voice over IP (VoIP) audio', 1]],
        hint: 'Would a missing piece break it? TCP. Would waiting for a resend ruin it? UDP.',
        why: 'If every byte must arrive, choose TCP. If late is as bad as lost (voice, games, live video), UDP wins: no waiting for resends.' },
      learn: { title: 'TCP vs UDP', text: 'TCP: connection-oriented, reliable, ordered, slower. Web, email, SSH, file transfer. UDP: connectionless, no guarantees, tiny 8-byte header, fast. Voice, video calls, games, most DNS queries. (Newer HTTP/3 even builds reliability on top of UDP.)' } },
    { type: 'npc', id: 'uddhav', model: 'merchant', label: 'Uddhav of the UDP Ferry', x: 12, z: 19,
      talk: [
        { s: 'Uddhav', t: 'Uddhav! UDP Ferry! No greetings, no counting, no looking back. CATCH!' },
        { s: 'Uddhav', t: 'Lost a crate? Who cares! In a live song, a late note is worse than a missing one.' },
        { s: 'Uddhav', t: 'Video calls, games, voice, quick DNS questions: they all ride with me. Eight-byte header. Light as a feather.' },
        { s: 'Uddhav', t: 'Tarak calls me reckless. I call him a ferry that sends thank-you notes for its thank-you notes.' },
        { if: 'l07_inspected', then: [{ s: 'Uddhav', t: 'Heard you made Dhruv open every seal at the Tower. Glad I don\'t do seals.' }] }
      ],
      again: [{ s: 'Uddhav', t: 'Try the east causeway! Straight and fast. If a wave hits you... well. That\'s UDP.' }] },
    { type: 'clue', id: 'socket_slip', model: 'scroll', label: 'Dropped ferry ticket', x: 22, z: 25,
      title: 'Ferry ticket stub', text: 'TCP crossing · from 192.168.1.20:51544 · to 203.0.113.80:443' },
    { type: 'clue', id: 'uddhav_note', model: 'scroll', label: 'Chalk on a buoy', x: 27, z: 2, hidden: 'echo',
      title: 'Uddhav\'s chalk', text: '"Port 53 crates: quick DNS questions ride with ME. Huge answers and whole-zone copies? Tarak takes those, on TCP 53."' },

    // ---------- north shore: the berths ----------
    { type: 'npc', id: 'sundari', model: 'elder', label: 'Sundari of the Berths', x: 0, z: -11,
      talk: [
        { s: 'Sundari', t: 'Sundari, keeper of the berths. Every boat lands at a numbered berth. Your Ānvi calls them ports.' },
        { s: 'Sundari', t: 'The house is the IP address. The berth is the port. Together? A socket. Write it 203.0.113.80:443.' },
        { if: 'l06_route_hijacked', then: [{ s: 'Sundari', t: 'Word from the rivers: someone let Dhuli steal routes. Parcels still wash up here soggy.' }],
          else: [{ if: 'l06_checked_registry', then: [{ s: 'Sundari', t: 'River folk say a sharp messenger caught Dhuli\'s lie. Was that you? Hm. Good.' }] }] },
        { s: 'Sundari', t: 'Tarak\'s crate number five never arrived. Typical. He\'ll have resent it, if someone rows it over.' }
      ],
      again: [{ s: 'Sundari', t: 'Ports 0 to 1023 are the old families. Above 49152, any traveller may moor for the night.' }] },
    { type: 'pads', id: 'berth_plates', label: 'Mail Berths', x: 0, z: -17, values: [21, 22, 25, 53, 80, 110, 143, 443], target: 168,
      prompt: 'Light two berths: where mail servers hand mail along (SMTP), and where you read mail kept on the server (IMAP).',
      objective: 'Light the two mail berths',
      learn: { title: 'Email ports', text: 'SMTP 25: mail servers relay mail to each other (your app usually submits on 587). IMAP 143 reads mail kept on the server, synced across devices; POP3 110 downloads it. Encrypted versions: IMAPS 993, POP3S 995.' } },
    { type: 'station', id: 'ports_match', model: 'pillar', label: 'The Berth Register', x: -20, z: -14,
      objective: 'Learn the well-known berths',
      teach: [
        { t: 'A port number (0 to 65535) says WHICH program on a machine gets the message. IP finds the house; the port finds the room.' },
        { t: 'The famous berths, part one.',
          d: { type: 'table', rows: [['Port', 'Service'], ['20 / 21', 'FTP data / control'], ['22', 'SSH (encrypted shell)'], ['23', 'Telnet (no encryption!)'], ['25', 'SMTP (mail relay)'], ['53', 'DNS']] } },
        { t: 'Part two. Servers LISTEN on these; your side picks a temporary port.',
          d: { type: 'table', rows: [['Port', 'Service'], ['80', 'HTTP'], ['110 / 143', 'POP3 / IMAP'], ['443', 'HTTPS'], ['3389', 'RDP (remote desktop)']] } }
      ],
      challenge: { kind: 'match', q: 'Moor each service at its berth.',
        pairs: [['SSH', '22'], ['DNS', '53'], ['HTTPS', '443'], ['RDP', '3389'], ['Telnet', '23'], ['FTP control', '21']],
        hint: 'SSH and Telnet are neighbours, 22 and 23. Secure web is 443.',
        why: 'Well-known ports (0-1023) are assigned by IANA, so every client knows where to knock. RDP\'s 3389 is a registered port.' },
      learn: { title: 'Well-known ports', text: '21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS, 3389 RDP. Ranges: well-known 0-1023, registered 1024-49151, dynamic/ephemeral 49152-65535.' } },
    { type: 'station', id: 'socket_stone', model: 'terminal', label: 'The Socket Stone', x: 20, z: -14,
      objective: 'Write a server\'s socket',
      teach: [
        { t: 'A socket is an IP address plus a port. One conversation = your IP:port + the server\'s IP:port + TCP or UDP.',
          d: { type: 'net', nodes: [{ id: 'c', label: '192.168.1.20:51544', x: 18, y: 50, kind: 'pc' }, { id: 's', label: '203.0.113.80:443', x: 82, y: 50, kind: 'server' }], links: [['c', 's', 'TCP']], pulse: ['c', 's'] } },
        { t: 'Servers listen on well-known ports. Your side gets a temporary ephemeral port (IANA: 49152-65535; Linux uses 32768-60999).' },
        { t: 'See your own sockets: `netstat -an` on Windows, `ss -tan` on Linux.' }
      ],
      challenge: { kind: 'input', q: 'Your laptop 192.168.1.20 opens HTTPS to the server 203.0.113.80 from port 51544. Write the SERVER\'s socket (IP:port).',
        answers: ['203.0.113.80:443'], placeholder: 'e.g. 198.51.100.1:80',
        hint: 'The server\'s IP, a colon, then the port HTTPS listens on.',
        why: 'Server socket: 203.0.113.80:443. Yours: 192.168.1.20:51544. The pair (plus TCP) names this one conversation.' },
      learn: { title: 'Sockets & ephemeral ports', text: 'Socket = IP:port. A server listens on a fixed port (443); each client connection uses a short-lived ephemeral port, so one laptop can hold many connections to the same server at once.' } },
    { type: 'clue', id: 'berth_ledger', model: 'scroll', label: 'Night ledger', x: 26, z: -27, hidden: 'echo',
      title: 'Sundari\'s night ledger', text: '"Berths left open to the whole lake after dark: 22, 23, 443."' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'ghost_syn', kind: 'spoof', path: [[-27, 27], [-8, 25]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'wave_a', kind: 'flood', path: [[20, 7], [28, 7]], speed: 4, radius: 1 },
    { type: 'hazard', id: 'wave_b', kind: 'flood', path: [[28, -3], [20, -3]], speed: 4.5, radius: 1 },
    { type: 'hazard', id: 'berth_noise', kind: 'noise', path: [[-14, -22], [14, -22]], speed: 3, radius: 0.8 },

    // ---------- deco ----------
    { type: 'deco', model: 'boat', x: -10, z: 4 },
    { type: 'deco', model: 'boat', x: 9, z: 1, rot: 0.8 },
    { type: 'deco', model: 'boat', x: -2, z: -2, rot: 2 },
    { type: 'deco', model: 'rock', x: 5, z: 6 },
    { type: 'deco', model: 'bridge', x: -24, z: -6 },
    { type: 'deco', model: 'bridge', x: 24, z: -6 },
    { type: 'deco', model: 'hut', x: -24, z: 28 },
    { type: 'deco', model: 'hut', x: 25, z: 18, scale: 0.9 },
    { type: 'deco', model: 'boat', x: -12, z: 12.5, rot: 1.57 },
    { type: 'deco', model: 'boat', x: 12, z: 12.5, rot: 1.57 },
    { type: 'deco', model: 'cart', x: -4, z: 23 },
    { type: 'deco', model: 'pot', x: 7, z: 23 },
    { type: 'deco', model: 'pot', x: 8, z: 24.5 },
    { type: 'deco', model: 'flag', x: -16, z: 23 },
    { type: 'deco', model: 'flag', x: 16, z: 23 },
    { type: 'deco', model: 'palm', x: 28, z: 29 },
    { type: 'deco', model: 'palm', x: -28, z: 16 },
    { type: 'deco', model: 'fence', x: -27, z: 9 },
    { type: 'deco', model: 'lamp', x: -21, z: -8 },
    { type: 'deco', model: 'lamp', x: 21, z: -8 },
    { type: 'deco', model: 'wheel', x: -10, z: -27 },
    { type: 'deco', model: 'chest', x: 10, z: -27 },
    { type: 'deco', model: 'lamp', x: -4, z: -25 },
    { type: 'deco', model: 'lamp', x: 4, z: -25 },
    { type: 'deco', model: 'hut', x: -25, z: -25, scale: 0.9 },
    { type: 'deco', model: 'tree', x: 28, z: -19 },
    { type: 'deco', model: 'tree', x: -28, z: -18 },
    { type: 'deco', model: 'drum', x: -12, z: -9 },
    { type: 'deco', model: 'banner', x: 12, z: -9 },
    { type: 'deco', model: 'boat', x: 15, z: -30, rot: 0.3, scale: 0.7 }
  ],
  vault: {
    x: 0, z: -27, title: 'The Harbour Toll-House',
    intro: [
      { s: 'Sundari', t: 'The toll-house. Five locks, five questions every harbour clerk must answer.' },
      { s: 'Ānvi', t: 'Read your satchel, {name}. The tally, the ticket, the chalk and the ledger all matter.' }
    ],
    locks: [
      { name: 'The Duplicate Shouts', clues: ['tarak_tally'],
        challenge: { kind: 'input', q: 'Read Sundari\'s replies on the tally. Which crate number must Tarak send again?', answers: ['5', 'five', '#5'], placeholder: 'crate number',
          hint: 'She kept asking for the same number. What was she still waiting for?',
          why: 'Three ACK 5s mean crate 5 never came, though later ones did. Repeated "duplicate" ACKs trigger TCP\'s fast retransmit.' } },
      { name: 'The Ticket Stub', clues: ['socket_slip'],
        challenge: { kind: 'fields', q: 'Read the dropped ferry ticket.',
          fields: [
            { label: 'Which side is the client?', options: ['192.168.1.20:51544', '203.0.113.80:443'], answer: 0 },
            { label: 'Which service is it visiting?', options: ['HTTP', 'HTTPS', 'SSH', 'DNS'], answer: 1 },
            { label: 'Port 51544 is in which range?', options: ['Well-known (0-1023)', 'Registered (1024-49151)', 'Ephemeral (49152-65535)'], answer: 2 }
          ],
          hint: 'Servers sit on famous berths. Clients borrow a high temporary one.',
          why: 'The client used ephemeral port 51544 to reach the HTTPS server on 443. The high, random-looking port gives the client away.' } },
      { name: 'The Night Berths', clues: ['berth_ledger'],
        challenge: { kind: 'choice', q: 'Of the berths left open after dark, which one sends everything, passwords too, in plain sight?',
          options: ['22 (SSH)', '23 (Telnet)', '443 (HTTPS)'], answer: 1,
          hint: 'One of these is the old, unencrypted way to log in remotely.',
          why: 'Telnet (23) sends everything in cleartext, passwords included. SSH (22) replaced it with encryption. A guard closes 23.' } },
      { name: 'The Chalk Buoy', clues: ['uddhav_note'],
        challenge: { kind: 'choice', q: 'Which ferry carries DNS on port 53?',
          options: ['Only UDP', 'Only TCP', 'UDP for most queries; TCP for big answers and zone transfers'], answer: 2,
          hint: 'Uddhav\'s chalk says he doesn\'t carry everything.',
          why: 'DNS uses UDP 53 for normal lookups and TCP 53 when an answer is too big or a whole zone is copied (AXFR).' } },
      { name: 'The Farewell Knot',
        challenge: { kind: 'order', q: 'Tie the polite farewell. Order the shouts that close a TCP connection.',
          items: ['Client: FIN', 'Server: ACK', 'Server: FIN', 'Client: ACK'],
          hint: 'Each side says "I\'m done" separately, and each "done" gets acknowledged.',
          why: 'TCP closes each direction on its own: FIN, ACK, then FIN, ACK. A RST would slam it shut at once instead.' } }
    ]
  }
});
