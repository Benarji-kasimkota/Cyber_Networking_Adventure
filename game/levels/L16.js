// INDRAJĀLA — Level 16: The Fortress of Walls (Guild of the Banyan)
// Firewalls (packet filter, stateful, NGFW, WAF), ACL order + implicit deny, wildcard masks,
// VLANs & 802.1Q, segmentation, DMZ, proxies, NAC. Unlocks Ward (E).
GAME.registerLevel({
  id: 16,
  title: 'The Fortress of Walls',
  realm: 'The Fortress of Walls',
  concept: 'Firewalls, ACLs, VLANs, DMZ, proxies and NAC',
  designer: 'Guild of the Banyan',
  theme: 'light',
  size: [60, 64],
  start: [0, 28],
  unlock: 'ward',
  intro: [
    { s: 'Ānvi', t: 'The Fortress of Walls, {name}. Every message entering the Middle Net is weighed at these gates.' },
    { s: 'Ānvi', t: 'Vritra\'s noise hammers the walls each night. The stones hold. The RULES on them are rotting.' },
    { s: 'Ratnā', t: 'Halt! Source, destination, port. ...A courier? Fine. Wipe your feet.' },
    { s: 'Ānvi', t: 'A gift first: Ward. Press E and a wall of light surrounds you for 3 seconds. Noise bounces off.' },
    { s: 'Ānvi', t: 'In real networks that wall is a firewall: it stands between, and it decides. Go and re-tie the rules.' }
  ],
  outro: [
    { s: 'Ratnā', t: 'Rules in order. Walls in place. Guests in the DMZ. I may actually sleep tonight.' },
    { s: 'Ānvi', t: 'A wall is only as good as its rule list, {name}. Read it top to bottom, like the firewall does.' },
    { s: 'Ānvi', t: 'Keep Ward close. Next comes the Toolsmiths\' Forge, where you learn to question the Net yourself.' }
  ],
  entities: [
    // ---------------- Outside the gate (the "Internet" side) ----------------
    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Ānvi (in a jewel)', x: -5, z: 26,
      talk: [
        { s: 'Ānvi', t: 'Ward is yours now: press E. Three seconds of wall. Spoof-hounds and floods bounce right off.' },
        { s: 'Ānvi', t: 'The fortress has two walls. Between them lies the bailey: a DMZ, where public guests are served.' },
        { s: 'Ānvi', t: 'If a DMZ server falls, the inner wall still guards the keep. That idea is called segmentation.' },
        { s: 'Ānvi', t: 'And brands? pfSense, Palo Alto, Fortinet, Cisco. Different paint, same ideas. Learn the ideas.' }
      ],
      again: [{ s: 'Ānvi', t: 'Press E when the hounds come. A firewall that never says no is just a doorway.' }] },

    { type: 'npc', id: 'ratna', model: 'guard', label: 'Ratnā, Gate-Captain', x: 6, z: 21,
      talk: [
        { s: 'Ratnā', t: 'Gate rule one: name your source, destination and port. Rule two: if no rule says yes, the answer is NO.' },
        { s: 'Ratnā', t: 'That second rule has a name, courier: implicit deny. It has saved this fortress a thousand nights.' },
        { s: 'Ratnā', t: 'Learn the kinds of wall at the gate stone. Then fix my rule board inside, before the hounds learn to read.' }
      ],
      again: [
        { if: 'l16_any_any',
          then: [{ s: 'Ratnā', t: '"Permit any any." I wrote that in the log, courier. In red ink.' }],
          else: [{ s: 'Ratnā', t: 'First match wins. Specific rules on top. Say it back to me in your sleep.' }] }
      ] },

    { type: 'station', id: 'wall_kinds', model: 'altar', label: 'Gate Stone of Walls', x: -7, z: 21,
      objective: 'Learn the kinds of wall at the gate',
      teach: [
        { t: 'A firewall sits between networks and allows or blocks traffic by rules. The simplest kind, a packet filter, reads only IPs, ports and protocol.',
          d: { type: 'net', nodes: [{ id: 'i', label: 'Internet', x: 12, y: 50, kind: 'cloud' }, { id: 'f', label: 'Firewall', x: 50, y: 50, kind: 'firewall' }, { id: 'l', label: 'Keep LAN', x: 88, y: 50, kind: 'pc' }],
            links: [['i', 'f', 'allowed?'], ['f', 'l']], pulse: ['i', 'f', 'l'] } },
        { t: 'Each kind sees more. Stateful walls remember connections. NGFWs know apps and users. A WAF reads the web request itself.',
          d: { type: 'table', rows: [['Kind', 'Looks at'], ['Packet filter', 'IP, port, protocol'], ['Stateful', '+ connection state'], ['NGFW', '+ app, user, built-in IPS'], ['WAF', '+ the HTTP request content'], ['Forward proxy', 'fetches the web for inside users']] } },
        { t: 'Real walls: pfSense/OPNsense (open source), Palo Alto, Fortinet FortiGate, Cisco ASA/Firepower, Check Point. WAFs: ModSecurity, Cloudflare, AWS WAF.' }
      ],
      challenge: { kind: 'match', q: 'Match each wall to what it can see.',
        pairs: [
          ['Packet filter', 'Only IPs, ports and protocol, one packet at a time'],
          ['Stateful firewall', 'Tracks connections, so replies get back in'],
          ['NGFW', 'Knows the application and user, not just the port'],
          ['WAF', 'Reads HTTP to stop SQL injection and XSS'],
          ['Forward proxy', 'Fetches web pages on behalf of inside users']
        ],
        hint: 'Climb the layers: headers only → remembers conversations → knows apps → reads web requests.',
        why: 'Each wall sees deeper: L3/L4 headers, then connection state, then the application. Real networks stack several kinds.' },
      learn: { title: 'Firewall', text: 'A firewall allows or blocks traffic by rules. Packet filters read headers; stateful firewalls track connections; NGFWs identify apps and users; WAFs inspect HTTP for web attacks. Default stance: deny.' } },

    { type: 'npc', id: 'dhanvi', model: 'merchant', label: 'Dhanvi the Caravaneer', x: -18, z: 24,
      talk: [
        { s: 'Dhanvi', t: 'Forty travellers, burnt out of the eastern valley. The gate says "no rule, no entry".' },
        { s: 'Dhanvi', t: 'Write us a rule, courier. Just tonight. "Permit any any." What harm can one night do?' },
        { s: 'Ratnā', t: 'Every spy in the valley would also love one night, courier. Choose carefully.' },
        { choice: { prompt: 'What rule do you write for the caravan?', options: [
          { text: 'permit ip any any, just for tonight', harmony: 1, vigilance: -1, seeds: 1, set: { l16_any_any: true },
            reply: [{ s: 'Dhanvi', t: 'Bless you! Take a lotus seed from the caravan stores.' },
                    { s: 'Ratnā', t: 'Any any. The hounds thank you too. I will be awake all night.' }] },
          { text: 'Shelter them in the DMZ guesthouse; keep the keep shut', harmony: 1, vigilance: 1, seeds: -1, set: { l16_dmz_guests: true },
            reply: [{ s: 'Dhanvi', t: 'A roof, and a wall between us and your treasures. Fair.' },
                    { s: 'Ratnā', t: 'Tents and inspection cost you a seed. Worth it: that is what a DMZ is for.' }] },
          { text: 'No rule, no entry. They camp outside.', vigilance: 1, harmony: -1, set: { l16_turned_away: true },
            reply: [{ s: 'Dhanvi', t: 'Then we camp by the wall tonight. We have done it before. Safe roads, courier.' },
                    { s: 'Ratnā', t: 'Correct. Cold, but correct.' }] }
        ] } }
      ],
      again: [
        { if: 'l16_dmz_guests',
          then: [{ s: 'Dhanvi', t: 'The guesthouse is warm, and we can buy bread in the bailey. The keep? We never needed it.' }],
          else: [{ if: 'l16_any_any',
            then: [{ s: 'Dhanvi', t: 'We are in! Though I saw masked folk slip in behind us...' }],
            else: [{ s: 'Dhanvi', t: 'The fire is small, but we are together. Go on, courier.' }] }] }
      ] },

    { type: 'clue', id: 'l16_logscrap', model: 'scroll', label: 'Gate log scrap', x: 17, z: 25,
      title: 'Gate log, last night',
      text: 'allow tcp 203.0.113.50:51544 → 172.16.16.10:443 (rule 20). Inside the request: GET /login?user=admin\'-- ... scrawled: "HOW did it get through?!"' },

    { type: 'hazard', id: 'flood_gate', kind: 'flood', path: [[11, 29], [24, 29], [24, 21], [11, 21]], speed: 3, radius: 1 },

    // ---------------- Outer wall ----------------
    { type: 'wall', from: [-30, 18], to: [-3, 18], h: 3 },
    { type: 'wall', from: [3, 18], to: [30, 18], h: 3 },

    // ---------------- The bailey (DMZ) ----------------
    { type: 'beacons', id: 'state_fires', label: 'Fires of State', points: [[-20, 12], [-8, 8], [6, 12], [18, 8]],
      ordered: true, shape: 'chain',
      prompt: 'A stateful wall follows a connection\'s life. Light the fires west to east: SYN, SYN-ACK, ACK, FIN.',
      objective: 'Light the four fires of state',
      learn: { title: 'Stateful inspection', text: 'The firewall keeps a state table. A SYN opens a NEW entry; once the reply is seen it is ESTABLISHED, so return traffic passes without its own rule. FIN/RST closes it. iptables: -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT' } },

    { type: 'hazard', id: 'hound_a', kind: 'spoof', path: [[-24, 4], [22, 4]], speed: 3.5, radius: 0.9 },
    { type: 'hazard', id: 'hound_b', kind: 'spoof', path: [[-14, 15], [12, 15], [12, 6], [-14, 6]], speed: 2.5, radius: 0.8, chase: 5 },

    { type: 'station', id: 'rule_board', model: 'terminal', label: 'The Rule Board', x: -6, z: -1,
      objective: 'Judge the packets at the rule board',
      teach: [
        { t: 'An ACL is a list read TOP to BOTTOM. The first line that matches decides; the lines below are never read.',
          d: { type: 'table', rows: [['#', 'Rule'], ['10', 'deny ip host 10.16.0.66 any'], ['20', 'permit tcp any host 172.16.16.10 eq 443'], ['30', 'permit udp 10.16.0.0 0.0.255.255 any eq 53'], ['end', 'deny ip any any (implicit, invisible)']] } },
        { t: 'If nothing matches, an invisible last line drops the packet: the implicit deny. A firewall\'s default answer is NO.' },
        { t: 'Cisco ACLs use wildcard masks, the inverse of a subnet mask: 0.0.255.255 means "any value in the last two octets", so 10.16.0.0/16.' }
      ],
      challenge: { kind: 'fields', q: 'You are the firewall. Read the ACL top-down and judge each packet.',
        d: { type: 'table', rows: [['#', 'Rule'], ['10', 'deny ip host 10.16.0.66 any'], ['20', 'permit tcp any host 172.16.16.10 eq 443'], ['30', 'permit udp 10.16.0.0 0.0.255.255 any eq 53'], ['end', 'deny ip any any (implicit)']] },
        fields: [
          { label: '10.16.0.66 → 172.16.16.10 tcp/443', options: ['Line 10 denies', 'Line 20 permits', 'Line 30 permits', 'Implicit deny'], answer: 0 },
          { label: '10.16.4.2 → 172.16.16.10 tcp/443', options: ['Line 10 denies', 'Line 20 permits', 'Line 30 permits', 'Implicit deny'], answer: 1 },
          { label: '10.16.4.2 → 172.16.16.10 tcp/22', options: ['Line 10 denies', 'Line 20 permits', 'Line 30 permits', 'Implicit deny'], answer: 3 },
          { label: '10.16.4.2 → 9.9.9.9 udp/53', options: ['Line 10 denies', 'Line 20 permits', 'Line 30 permits', 'Implicit deny'], answer: 2 },
          { label: '10.16.0.66 → 9.9.9.9 udp/53', options: ['Line 10 denies', 'Line 20 permits', 'Line 30 permits', 'Implicit deny'], answer: 0 }
        ],
        hint: 'Stop at the FIRST line that matches. Line 10 catches 10.16.0.66 for everything, even DNS.',
        why: '.66 always hits line 10 first, whatever it wants. SSH (22) matches no line, so the implicit deny drops it.' },
      learn: { title: 'ACL order & implicit deny', text: 'Rules are checked top-down; first match wins. Put specific rules above broad ones. Anything unmatched hits the implicit deny. Many teams add an explicit "deny ip any any log" at the end so drops get logged.' } },

    { type: 'npc', id: 'sarika', model: 'scribe', label: 'Sārikā the Proxy', x: 9, z: 0,
      talk: [
        { s: 'Sārikā', t: 'I am the fortress proxy. Folk in the keep never touch the market. They ask me, and I fetch for them.' },
        { s: 'Sārikā', t: 'The market only ever sees MY face, so the keep stays hidden. And I write down every fetch.' },
        { s: 'Sārikā', t: 'A scribe in the keep wants the market price list. Bring me the request and I\'ll go get it.' },
        { s: 'Sārikā', t: 'Real ones: Squid or Zscaler fetch for users. nginx and HAProxy stand in front of servers instead.' }
      ],
      again: [{ s: 'Sārikā', t: 'Forward proxy: I speak for the people inside. Reverse proxy: I speak for the servers.' }] },

    { type: 'clue', id: 'l16_hexseal', model: 'scroll', label: 'Seal in the stones', x: 26, z: -1, hidden: 'echo',
      title: 'A turncoat\'s seal (hex)',
      text: 'Hidden in the bailey stones: 0A · 10 · 07 · 0D, signed "the one who sold the gate". A guard\'s address, written in hex.' },

    { type: 'clue', id: 'l16_oldrule', model: 'scroll', label: 'Struck-out rule', x: -27, z: 9,
      title: 'An old struck-out rule',
      text: '"permit ip any any" crossed out three times. Below it, in the captain\'s hand: NEVER AGAIN.' },

    // ---------------- Inner wall ----------------
    { type: 'wall', from: [-30, -4], to: [-3, -4], h: 3 },
    { type: 'wall', from: [3, -4], to: [30, -4], h: 3 },

    // ---------------- The keep (inner LAN) ----------------
    { type: 'sign', id: 'mason_note', model: 'banner', label: 'Mason\'s note', x: -15, z: -8,
      text: 'One switch, many rooms. VLAN 100 = guards, 200 = kitchens, 999 = guests. Each VLAN is its own broadcast domain. To cross between them, go through a router.' },

    { type: 'pads', id: 'vlan_tag', label: 'Tag Plates (VLAN ID)', x: -15, z: -12, values: [64, 32, 16, 8, 4, 2, 1], target: 100,
      prompt: 'An 802.1Q tag holds a 12-bit VLAN ID. Light the low bits to tag this frame for VLAN 100, the guards.',
      objective: 'Tag a frame for VLAN 100',
      learn: { title: 'VLAN & 802.1Q', text: 'A VLAN splits one switch into separate broadcast domains. On trunk links 802.1Q inserts a 4-byte tag with a 12-bit VLAN ID (1–4094 usable). Access ports carry one untagged VLAN; trunks carry many, tagged.' } },

    { type: 'station', id: 'nac_stone', model: 'crystal', label: 'The NAC Stone', x: 15, z: -12,
      objective: 'Sort devices at the NAC stone',
      teach: [
        { t: 'Network Access Control asks every device at the door: who are you, and are you healthy? Then it chooses your VLAN, or none.',
          d: { type: 'net', nodes: [{ id: 'd', label: 'Laptop', x: 10, y: 50, kind: 'pc' }, { id: 's', label: 'Switch', x: 40, y: 50, kind: 'switch' }, { id: 'r', label: 'RADIUS / NAC', x: 70, y: 20, kind: 'server' }, { id: 'v', label: 'VLANs', x: 85, y: 75, kind: 'switch' }],
            links: [['d', 's', '802.1X'], ['s', 'r', 'RADIUS'], ['s', 'v', 'assign']], pulse: ['d', 's', 'r'] } },
        { t: 'Identity: 802.1X with RADIUS and certificates. Health: patches, antivirus, disk encryption. Tools: Cisco ISE, Aruba ClearPass, Forescout, PacketFence.' }
      ],
      challenge: { kind: 'sort', q: 'The NAC stone must place each device. Sort them.',
        buckets: ['Staff VLAN', 'Guest VLAN', 'Quarantine VLAN'],
        items: [
          ['Staff laptop: valid cert, fully patched', 0],
          ['Staff laptop with antivirus switched off', 2],
          ['Visitor\'s phone on the guest Wi-Fi', 1],
          ['Contractor laptop, 90 days of missing patches', 2],
          ['Traveller\'s tablet that only wants the internet', 1],
          ['Captain\'s laptop: cert OK, healthy', 0]
        ],
        hint: 'Two questions: is it known? Is it healthy? Known + healthy, unknown, known but sick.',
        why: 'Known AND healthy → staff. Unknown → guest (internet only). Known but unhealthy → quarantine until fixed (remediation).' },
      learn: { title: 'NAC', text: 'Network Access Control checks identity (802.1X/RADIUS, certificates) and posture (patches, AV) before a device joins, then assigns a VLAN or blocks it. Failing devices land in a quarantine VLAN to be fixed.' } },

    { type: 'hazard', id: 'worm_keep', kind: 'worm', path: [[9, -17], [23, -17]], speed: 2.5, radius: 0.8 },

    { type: 'courier', id: 'proxy_run', model: 'scroll', label: 'Scribe\'s request', x: 21, z: -21,
      objective: 'Carry the scribe\'s request to the proxy', item: 'Request: market price list', to: 'sarika',
      learn: { title: 'Proxy', text: 'A forward proxy fetches web content for inside users: hides their IPs, filters URLs, logs requests (Squid, Zscaler). A reverse proxy sits in front of servers for outside users: TLS, caching, load balancing (nginx, HAProxy).' } },

    { type: 'clue', id: 'l16_policy', model: 'scroll', label: 'Captain\'s order', x: -20, z: -20,
      title: 'Captain\'s order',
      text: 'The DMZ web server 172.16.16.10 may talk to the ledger database 10.16.8.5 (PostgreSQL, TCP 5432). Nothing else crosses the inner wall.' },

    { type: 'clue', id: 'l16_blueprint', model: 'scroll', label: 'Faded blueprint', x: -25, z: -28, hidden: 'sight',
      title: 'Keep blueprint (sealed)',
      text: 'Two walls, not one. The web hall lives BETWEEN them. The web-guard (WAF) stands just before the web hall\'s door. The ledger sleeps behind the second wall.' },

    // vault vestibule
    { type: 'wall', from: [-8, -22], to: [-3, -22], h: 2 },
    { type: 'wall', from: [3, -22], to: [8, -22], h: 2 },
    { type: 'wall', from: [-8, -22], to: [-8, -31], h: 2 },
    { type: 'wall', from: [8, -22], to: [8, -31], h: 2 },

    // ---------------- Deco ----------------
    { type: 'deco', model: 'hut', x: -25, z: 28 },
    { type: 'deco', model: 'hut', x: -12, z: 29.5, scale: 0.8 },
    { type: 'deco', model: 'cart', x: -22, z: 21 },
    { type: 'deco', model: 'pot', x: -15, z: 26.5 },
    { type: 'deco', model: 'tree', x: 26, z: 29 },
    { type: 'deco', model: 'tree', x: 28, z: 24 },
    { type: 'deco', model: 'drum', x: 13, z: 19.8 },
    { type: 'deco', model: 'arch', x: 0, z: 18, scale: 1.5 },
    { type: 'deco', model: 'flag', x: -4, z: 19.6 },
    { type: 'deco', model: 'flag', x: 4, z: 19.6 },
    { type: 'deco', model: 'tower', x: -25, z: 15 },
    { type: 'deco', model: 'tower', x: 25, z: 15 },
    { type: 'deco', model: 'server', x: -14, z: 0 },
    { type: 'deco', model: 'server', x: -11, z: 0 },
    { type: 'deco', model: 'hut', x: -23, z: -0.5 },
    { type: 'deco', model: 'banner', x: -2.5, z: -2.5 },
    { type: 'deco', model: 'banner', x: 2.5, z: -2.5 },
    { type: 'deco', model: 'rock', x: 13, z: 16 },
    { type: 'deco', model: 'tree', x: -27, z: 3 },
    { type: 'deco', model: 'lamp', x: 20, z: 1 },
    { type: 'deco', model: 'switch', x: -5, z: -15 },
    { type: 'deco', model: 'switch', x: 5, z: -15 },
    { type: 'deco', model: 'router', x: 0, z: -18 },
    { type: 'deco', model: 'chest', x: -22.5, z: -21.5 },
    { type: 'deco', model: 'shelf', x: 24, z: -23 },
    { type: 'deco', model: 'lamp', x: -9.5, z: -21 },
    { type: 'deco', model: 'lamp', x: 9.5, z: -21 },
    { type: 'deco', model: 'statue', x: -5, z: -26 },
    { type: 'deco', model: 'statue', x: 5, z: -26 },
    { type: 'deco', model: 'tower', x: 25, z: -28 },
    { type: 'deco', model: 'fence', x: -25, z: -10 },
    { type: 'deco', model: 'cable', x: 0, z: -10 }
  ],
  vault: {
    x: 0, z: -27, title: 'The Keep Seal',
    intro: [{ s: 'Ratnā', t: 'The keep seal. Four locks, each a rule these walls forgot. Get one wrong and you re-read the ACL. Aloud.' }],
    locks: [
      { name: 'Lock of the New Rule', clues: ['l16_policy'],
        challenge: { kind: 'fields', q: 'Build the one ACL line the captain\'s order allows. Action, protocol, source, destination, port.',
          fields: [
            { label: 'Action', options: ['deny', 'permit'], answer: 1 },
            { label: 'Protocol', options: ['udp', 'tcp', 'icmp'], answer: 1 },
            { label: 'Source', options: ['host 10.16.8.5', 'host 172.16.16.10', 'any'], answer: 1 },
            { label: 'Destination', options: ['host 10.16.8.5', 'host 172.16.16.10', 'any'], answer: 0 },
            { label: 'Port', options: ['eq 443', 'eq 3389', 'eq 5432'], answer: 2 }
          ],
          hint: 'The order names who starts the talk (the web server) and where it goes (the ledger).',
          why: 'permit tcp host 172.16.16.10 host 10.16.8.5 eq 5432: one narrow hole from the DMZ to the LAN. The implicit deny shuts the rest.' } },
      { name: 'Lock of the Turncoat', clues: ['l16_hexseal'],
        challenge: { kind: 'input', q: 'A guard turned spy. Their seal is carved in hex. Complete the new top line: deny ip host ____ any',
          answers: ['10.16.7.13'], placeholder: 'e.g. 10.0.0.1',
          hint: 'Each hex pair is one octet. 0A = 10, 10 = 16 (1×16 + 0), and so on.',
          why: '0A.10.07.0D = 10.16.7.13. And it goes ABOVE the broad permits, or it never fires: first match wins.' } },
      { name: 'Lock of the Clever Request', clues: ['l16_logscrap'],
        challenge: { kind: 'choice', q: 'The gate log shows a request the walls let through. Which wall should have stopped it?',
          d: { type: 'table', rows: [['Field', 'Value'], ['src', '203.0.113.50:51544'], ['dst', '172.16.16.10:443'], ['verdict', 'allow (rule 20)'], ['request', 'GET /login?user=admin\'--']] },
          options: ['A stricter packet filter', 'A stateful firewall', 'A WAF in front of the web server', 'NAC on the guest VLAN'], answer: 2,
          hint: 'Port 443 is allowed. Who actually reads what is INSIDE the web request?',
          why: 'IPs and port 443 look fine, so header walls pass it. A WAF (e.g. ModSecurity) opens the TLS and reads the HTTP itself, so it sees the SQL injection.' } },
      { name: 'Lock of Two Walls', clues: ['l16_blueprint'],
        challenge: { kind: 'order', q: 'From the sealed blueprint: order the stops a web request makes from the Internet to the ledger.',
          items: ['Internet', 'Outer firewall', 'WAF / reverse proxy', 'DMZ web server', 'Inner firewall', 'Keep ledger database (LAN)'],
          hint: 'Use Cipher Sight (R) near the north-west corner of the keep if you have not read the blueprint.',
          why: 'A screened DMZ between two firewalls: if the web server falls, the inner wall still guards the LAN. That is defence in depth.' } }
    ]
  }
});
