// INDRAJĀLA — Level 17: The Toolsmiths' Forge (Guild of the Banyan)
// Everyday network CLI: ipconfig / ip a, ping & TTL, traceroute / tracert, nslookup / dig,
// netstat / ss, arp -a, route / ip route, curl, netcat, whois. Troubleshooting bottom-up.
GAME.registerLevel({
  id: 17,
  title: 'The Toolsmiths\' Forge',
  realm: 'The Toolsmiths\' Forge',
  concept: 'Network CLI tools and bottom-up troubleshooting',
  designer: 'Guild of the Banyan',
  theme: 'dark',
  size: [56, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'Hear that? Hammers. The Toolsmiths\' Forge, where the Net\'s questions are made.' },
    { s: 'Ānvi', t: 'The forge has lost its link to the temple site, temple.meru.example. Nobody knows where it broke.' },
    { s: 'Lohita', t: 'Hmph. A courier. Tools are not magic, child. A tool is a precise question. Ask well, get answers.' },
    { s: 'Ānvi', t: 'Find the break, {name}. Bottom up: address, gateway, path, name, service. Each station is one tool.' }
  ],
  outro: [
    { s: 'Lohita', t: 'The temple answers again. You asked good questions, courier. That is all a smith is.' },
    { s: 'Tikku', t: 'I\'m labelling every gateway I ever type. Forever. In big letters.' },
    { s: 'Ānvi', t: 'Keep these tools in your satchel, {name}. Next: the Listening Stones, where we read the packets themselves.' }
  ],
  entities: [
    // ---------------- Entrance yard ----------------
    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Ānvi (in a jewel)', x: 7, z: 24,
      talk: [
        { s: 'Ānvi', t: 'Toolsmiths don\'t guess, {name}. They ask the Net exact questions, then read the answers slowly.' },
        { s: 'Ānvi', t: 'Windows and Linux spell the same tools differently. Tikku mixes them up all day. Help him.' },
        { s: 'Ānvi', t: 'Echo (Q) still works in here. Smiths hide notes under old anvils.' }
      ],
      again: [{ s: 'Ānvi', t: 'Bottom up. A cable before a certificate.' }] },

    { type: 'npc', id: 'lohita', model: 'elder', label: 'Master Smith Lohita', x: -6, z: 19,
      talk: [
        { s: 'Lohita', t: 'Our link to the temple is dead. Find out WHERE. A smith checks the floor before the roof.' },
        { s: 'Lohita', t: 'Start at the Address Anvil. Then the hop path in the west hall, the DNS well, the socket bench.' },
        { s: 'Lohita', t: 'ping counts to 4 on Windows. On Linux it runs forever: use -c 4, or Ctrl+C. Don\'t ask me how I know.' }
      ],
      again: [
        { if: 'l17_covered',
          then: [{ s: 'Lohita', t: 'A storm. Inside a stone forge. Hmph. The route says otherwise, courier.' }],
          else: [{ s: 'Lohita', t: 'Bottom up. Always bottom up.' }] }
      ] },

    { type: 'station', id: 'addr_anvil', model: 'altar', label: 'The Address Anvil', x: -13, z: 21,
      objective: 'Read the address at the anvil',
      teach: [
        { t: 'Troubleshoot from the bottom up. First: do I even have an address? Windows: ipconfig /all. Linux: ip a (short for ip addr).',
          d: { type: 'stack', layers: ['Application', 'Transport', 'Internet', 'Link'], highlight: 2 } },
        { t: 'Read it like a doctor: IPv4 address, mask, default gateway, DNS servers, MAC. No gateway? You can\'t leave your own subnet.',
          d: { type: 'table', rows: [['ipconfig /all', '(healthy)'], ['IPv4 Address', '10.17.0.42'], ['Subnet Mask', '255.255.255.0'], ['Default Gateway', '10.17.0.254'], ['DNS Servers', '10.17.0.53'], ['Physical Address', '02-17-00-1A-07-42']] } }
      ],
      challenge: { kind: 'choice', q: 'Tikku\'s laptop shows this. What failed first?',
        d: { type: 'table', rows: [['ipconfig /all', '(Tikku)'], ['Media State', 'connected'], ['Autoconfiguration IPv4', '169.254.23.7'], ['Subnet Mask', '255.255.0.0'], ['Default Gateway', '(blank)'], ['DHCP Enabled', 'Yes']] },
        options: ['DHCP: no lease, so Windows self-assigned APIPA', 'DNS: names will not resolve', 'The cable is unplugged', 'A firewall is blocking port 443'], answer: 0,
        hint: '169.254.x.x... you met it at the Monastery of Gifts.',
        why: '169.254.0.0/16 = APIPA: DHCP never answered. The media is connected, so the cable is fine. Fix: ipconfig /release, then ipconfig /renew.' },
      learn: { title: 'ipconfig / ip a', text: 'Shows your interfaces: IP, mask, gateway, DNS, MAC. Windows: ipconfig /all, /release, /renew, /flushdns. Linux: ip a, ip route. A 169.254.x.x address means DHCP failed. Always check this first.' } },

    { type: 'npc', id: 'tikku', model: 'child', label: 'Tikku, apprentice', x: 11, z: 15,
      talk: [
        { s: 'Tikku', t: 'Psst. Courier. The outage? That was me. I typed the gateway as 10.17.0.245. It should be .254.' },
        { s: 'Tikku', t: 'Master Lohita will make me sweep bellows ash for a YEAR. Could you maybe... say it was the storm?' },
        { choice: { prompt: 'What do you tell Master Lohita?', options: [
          { text: 'Cover for Tikku: "a storm did it"', harmony: 1, vigilance: -1, seeds: 1, set: { l17_covered: true },
            reply: [{ s: 'Tikku', t: 'You\'re the best! Take my lucky lotus seed.' },
                    { s: 'Ānvi', t: 'Kind. But an outage nobody writes down is an outage that comes back.' }] },
          { text: 'Tell the truth, and ask for a blameless review', vigilance: 1, set: { l17_blameless: true },
            reply: [{ s: 'Lohita', t: 'No blame. We write down what happened and add a check so one typo can\'t drop the forge again.' },
                    { s: 'Tikku', t: '...Okay. That\'s actually fair.' }] },
          { text: 'Report Tikku and let Lohita decide', vigilance: 1, harmony: -1, set: { l17_reported: true },
            reply: [{ s: 'Lohita', t: 'Bellows ash. One year.' },
                    { s: 'Tikku', t: 'Traitor! ...but yeah. I did do it.' }] }
        ] } }
      ],
      again: [
        { if: 'l17_blameless',
          then: [{ s: 'Tikku', t: 'We wrote it all down, and now the route has a check. Nobody yelled. Weird. Good weird.' }],
          else: [{ s: 'Tikku', t: 'ipconfig is Windows! ip a is Linux! ...Right? I wrote it on my hand.' }] }
      ] },

    { type: 'clue', id: 'l17_typo', model: 'scroll', label: 'Tikku\'s scrawl', x: 15, z: 19,
      title: 'Tikku\'s scrawl',
      text: '"gateway = 10.17.0.245 (I think??)" — smudged, with a doodle of a sad anvil.' },

    { type: 'clue', id: 'l17_notebook', model: 'scroll', label: 'Tikku\'s notebook', x: 20, z: 23,
      title: 'Tikku\'s curl notes',
      text: '$ curl -I http://temple.meru.example → HTTP/1.1 301 Moved Permanently · Location: https://temple.meru.example/ ... "it just STOPS?!"' },

    { type: 'sign', id: 'tool_rack', model: 'banner', label: 'Tool rack', x: 3, z: 15,
      text: 'Tool rack: nc -zv host 443 knocks on a port · curl -I url reads headers · whois name asks the registry · arp -a lists neighbours · ip route shows the way out' },

    // ---------------- West hall: the hop path ----------------
    { type: 'wall', from: [-12, 8], to: [-12, -18], h: 3 },
    { type: 'beacons', id: 'hop_path', label: 'The Hop Path', points: [[-20, 11], [-23, 4], [-17, -2], [-23, -8], [-17, -14]],
      ordered: true, shape: 'chain',
      prompt: 'traceroute 198.51.100.17: each hop is a router that answered "TTL exceeded". Light the five hops in order, northward.',
      objective: 'Walk the traceroute hop path',
      learn: { title: 'traceroute / tracert', text: 'Sends probes with TTL 1, 2, 3… Each router that drops one replies ICMP Time Exceeded, revealing the path. "* * *" = no reply (often a firewall). Linux traceroute uses UDP by default; Windows tracert uses ICMP echo.' } },
    { type: 'hazard', id: 'spark_w1', kind: 'noise', path: [[-26, 7], [-14, 7]], speed: 3, radius: 0.8 },
    { type: 'hazard', id: 'spark_w2', kind: 'noise', path: [[-14, -11], [-26, -11]], speed: 3.5, radius: 0.8 },

    // ---------------- Centre: the DNS well ----------------
    { type: 'station', id: 'dig_well', model: 'well', label: 'The DNS Well', x: 0, z: 4,
      objective: 'Read the answer from the DNS well',
      teach: [
        { t: 'nslookup (everywhere) and dig (Linux/macOS) ask DNS directly. dig prints the full answer: name, TTL, class, type, data.',
          d: { type: 'table', rows: [['Field', 'Example'], ['Name', 'web.meru.example.'], ['TTL', '300'], ['Class', 'IN'], ['Type', 'A'], ['Data', '198.51.100.17']] } },
        { t: 'Handy forms: dig name MX · dig @9.9.9.9 name (ask one resolver) · dig -x 198.51.100.17 (reverse, PTR) · dig name +short.' }
      ],
      challenge: { kind: 'fields', q: 'Lohita ran: dig temple.meru.example. Read the well\'s answer.',
        d: { type: 'table', rows: [['Section', 'Line'], ['QUESTION', 'temple.meru.example. IN A'], ['ANSWER', 'temple.meru.example. 300 IN CNAME web.meru.example.'], ['ANSWER', 'web.meru.example. 300 IN A 198.51.100.17'], ['SERVER', '10.17.0.53#53(10.17.0.53)'], ['status', 'NOERROR']] },
        fields: [
          { label: 'Final IP of the temple site', options: ['10.17.0.53', '198.51.100.17', '300'], answer: 1 },
          { label: 'Who answered (the resolver)', options: ['198.51.100.17', '10.17.0.53'], answer: 1 },
          { label: 'Seconds it may be cached', options: ['53', '300', '17'], answer: 1 },
          { label: 'temple.meru.example is a…', options: ['MX (mail)', 'CNAME (alias)', 'PTR (reverse)'], answer: 1 }
        ],
        hint: 'Follow the chain: the first ANSWER points to another name, the second gives the address.',
        why: 'temple is a CNAME alias for web.meru.example, whose A record is 198.51.100.17. TTL 300 = cache 5 minutes. SERVER names the resolver.' },
      learn: { title: 'dig / nslookup', text: 'Query DNS from the command line: dig name [type] [@server]; nslookup name [server]. Read the ANSWER section: type and TTL say what and for how long. Ping by IP works but by name fails? Suspect DNS.' } },

    // ---------------- East: the socket bench ----------------
    { type: 'station', id: 'socket_bench', model: 'terminal', label: 'The Socket Bench', x: 17, z: 3,
      objective: 'Sort the open doors at the socket bench',
      teach: [
        { t: 'Which doors are open on THIS machine? Linux: ss -tulpn. Windows: netstat -ano. t=TCP u=UDP l=listening p=process n=numeric.' },
        { t: '0.0.0.0 or [::] = every interface, reachable from outside. 127.0.0.1 or ::1 = this machine only. ESTAB = a live conversation.',
          d: { type: 'table', rows: [['State', 'Local address', 'Process'], ['LISTEN', '0.0.0.0:22', 'sshd'], ['LISTEN', '127.0.0.1:5432', 'postgres'], ['ESTAB', '10.17.0.9:51522', 'firefox']] } }
      ],
      challenge: { kind: 'sort', q: 'Sort the lines from Lohita\'s ss -tulpn (plus one ESTAB). Who can reach each one?',
        buckets: ['Anyone on the network', 'This machine only', 'Not a listener (outbound)'],
        items: [
          ['tcp LISTEN 0.0.0.0:22  ("sshd")', 0],
          ['tcp LISTEN 127.0.0.1:5432  ("postgres")', 1],
          ['tcp LISTEN [::]:80  ("nginx")', 0],
          ['tcp ESTAB 10.17.0.9:51522 → 198.51.100.17:443', 2],
          ['udp UNCONN 127.0.0.53:53  ("systemd-resolve")', 1],
          ['tcp LISTEN 0.0.0.0:4444  ("nc")', 0]
        ],
        hint: 'Look only at the local address before the colon. All zeros, loopback, or a live outbound chat?',
        why: '0.0.0.0 and [::] = all interfaces; 127.x and ::1 never leave the box; ESTAB to :443 is browsing. And who left nc listening on 4444?!' },
      learn: { title: 'ss / netstat', text: 'List sockets: listening ports and live connections with the owning process (ss -tulpn; Windows netstat -ano + PID in Task Manager). An unexpected listener, like nc on 4444, is a classic sign of a backdoor.' } },

    { type: 'clue', id: 'l17_route', model: 'scroll', label: 'Carving under the anvil', x: 25, z: -21, hidden: 'echo',
      title: 'The original route (carved)',
      text: '$ ip route → default via 10.17.0.254 dev eth0 · 10.17.0.0/24 dev eth0 proto kernel scope link. Signed: Lohita, the year the forge was built.' },

    // ---------------- North: TTL plates, whois ----------------
    { type: 'pads', id: 'ttl_pads', label: 'Plates of TTL', x: 8, z: -13, values: [16, 8, 4, 2, 1], target: 7,
      prompt: 'ping 198.51.100.17 says ttl=57. Linux hosts start at 64. Light plates that sum to the hops it crossed.',
      objective: 'Count the hops from a ping\'s TTL',
      learn: { title: 'ping & TTL', text: 'ping sends ICMP echo requests; replies show time (latency) and ttl. Hosts start TTL at 64 (Linux/macOS), 128 (Windows) or 255 (many routers); each hop subtracts 1. So ttl=57 hints a Linux host 7 hops away.' } },
    { type: 'hazard', id: 'spark_n', kind: 'flood', path: [[1, -9], [15, -9]], speed: 3, radius: 0.9 },

    { type: 'courier', id: 'whois_run', model: 'scroll', label: 'Strange domain', x: 20, z: -8,
      objective: 'Take the strange domain to Nagma', item: 'A domain from the logs: coil-silence.example', to: 'nagma',
      learn: { title: 'whois', text: 'whois asks registries who holds a domain or IP block: registrar, creation date, name servers, abuse contact. IP space is run by RIRs (ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC). RDAP is the newer, JSON-based way to ask.' } },

    { type: 'npc', id: 'nagma', model: 'scribe', label: 'Nagma of the Registry', x: -19, z: -22,
      talk: [
        { s: 'Nagma', t: 'Ah. A query. I keep the great registries: who holds which name, which address block, since what day.' },
        { s: 'Nagma', t: 'Bring me any odd domain from the forge logs. I will tell you who registered it, and when.' },
        { give: 'l17_whois' },
        { s: 'Nagma', t: 'Here, the record for that coil-silence name our apprentice found. Note the creation date.' }
      ],
      again: [{ s: 'Nagma', t: 'Dates, courier. Domains born yesterday rarely bring good news.' }] },

    { type: 'clue', id: 'l17_whois', virtual: true,
      title: 'whois coil-silence.example',
      text: 'Registrar: Duskline Names · Created: 2 days ago · Name servers: ns1.coil-silence.example · Registrant: REDACTED FOR PRIVACY' },

    // vault vestibule
    { type: 'wall', from: [-7, -21], to: [-3, -21], h: 2 },
    { type: 'wall', from: [3, -21], to: [7, -21], h: 2 },
    { type: 'wall', from: [-7, -21], to: [-7, -30], h: 2 },
    { type: 'wall', from: [7, -21], to: [7, -30], h: 2 },

    // ---------------- Deco: a forge at night ----------------
    { type: 'deco', model: 'wheel', x: -18, z: 23 },
    { type: 'deco', model: 'pot', x: -10, z: 25 },
    { type: 'deco', model: 'chest', x: -2, z: 22 },
    { type: 'deco', model: 'lamp', x: 3, z: 21 },
    { type: 'deco', model: 'lamp', x: -3, z: 12 },
    { type: 'deco', model: 'bell', x: 22, z: 15 },
    { type: 'deco', model: 'drum', x: 24, z: 25 },
    { type: 'deco', model: 'rock', x: -25, z: 15 },
    { type: 'deco', model: 'pillar', x: -12, z: 10.5 },
    { type: 'deco', model: 'pillar', x: -12, z: -20 },
    { type: 'deco', model: 'router', x: -26, z: 0 },
    { type: 'deco', model: 'router', x: -26, z: -16 },
    { type: 'deco', model: 'cable', x: -20, z: -5 },
    { type: 'deco', model: 'pot', x: 4, z: 7 },
    { type: 'deco', model: 'pot', x: -4, z: 1 },
    { type: 'deco', model: 'server', x: 23, z: 6 },
    { type: 'deco', model: 'server', x: 23, z: 0 },
    { type: 'deco', model: 'switch', x: 13, z: 8 },
    { type: 'deco', model: 'shelf', x: -24, z: -26 },
    { type: 'deco', model: 'bookstack', x: -14, z: -26 },
    { type: 'deco', model: 'wheel', x: 22, z: -15 },
    { type: 'deco', model: 'chest', x: 16, z: -24 },
    { type: 'deco', model: 'lamp', x: -8.5, z: -20 },
    { type: 'deco', model: 'lamp', x: 8.5, z: -20 },
    { type: 'deco', model: 'statue', x: -4.5, z: -27 },
    { type: 'deco', model: 'statue', x: 4.5, z: -27 },
    { type: 'deco', model: 'rock', x: 25, z: -28 },
    { type: 'deco', model: 'antenna', x: 0, z: -15 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Forge Seal',
    intro: [{ s: 'Lohita', t: 'Five locks, forged by my own hand. Each one needs a tool AND a clue. No magic.' }],
    locks: [
      { name: 'Lock of the Ladder',
        challenge: { kind: 'order', q: 'Lohita\'s rule: troubleshoot bottom-up. Put the checks in order.',
          items: ['Link up? (cable light, ip link)', 'Have an IP? (ipconfig / ip a)', 'Reach the gateway? (ping it)', 'Reach outside? (ping 198.51.100.17)', 'Name resolves? (dig temple.meru.example)', 'Service answers? (curl -I https://…)'],
          hint: 'Each check only makes sense if the one before it passed.',
          why: 'Each check rests on the one below it. If ping by IP works but the name fails, it is DNS: no need to touch the cable.' } },
      { name: 'Lock of the True Route', clues: ['l17_route', 'l17_typo'],
        challenge: { kind: 'fields', q: 'The forge\'s default route is broken. Using the TRUE config, fix it: sudo ip route replace default via ____ dev eth0',
          fields: [
            { label: 'Gateway', options: ['10.17.0.245', '10.17.0.53', '10.17.0.254'], answer: 2 },
            { label: 'arp -a shows 10.17.0.245 as…', options: ['a valid MAC address', '(incomplete): no ARP reply'], answer: 1 },
            { label: 'Windows twin of ip route', options: ['tracert', 'route print', 'netsh wlan show'], answer: 1 }
          ],
          hint: 'Two notes, two different gateways. Trust the one carved by the smith who built the forge (Echo finds it).',
          why: '.245 doesn\'t exist, so ARP never completes and nothing leaves the subnet. The true gateway is .254. On Windows: route print.' } },
      { name: 'Lock of the Moved Temple', clues: ['l17_notebook'],
        challenge: { kind: 'input', q: 'curl stopped at a 301. Which curl option makes it follow the Location header to the new address?',
          answers: ['-L', '--location', 'curl -L', 'curl --location', '-IL', '-LI', '-I -L', '-L -I', 'curl -IL', 'curl -I -L', 'curl -L http://temple.meru.example', 'curl -IL http://temple.meru.example', 'curl -L -I http://temple.meru.example', 'curl -I -L http://temple.meru.example'],
          placeholder: 'e.g. -X',
          hint: 'Think "L" for Location.',
          why: '-L (--location) follows redirects. 301 = moved for good, here from http to https. -I asks for headers only (a HEAD request).' } },
      { name: 'Lock of the Newborn Name', clues: ['l17_whois'],
        challenge: { kind: 'choice', q: 'Nagma\'s whois record for coil-silence.example. Which detail is the real warning sign?',
          options: ['The registrant is redacted for privacy', 'It has its own name servers', 'It was created two days ago', 'It uses a registrar'], answer: 2,
          hint: 'Three of these are true of almost every domain on Earth.',
          why: 'Privacy redaction is normal since GDPR, and every domain has a registrar and name servers. A two-day-old domain is a classic phishing or C2 sign.' } },
      { name: 'Lock of the Twin Tongues',
        challenge: { kind: 'match', q: 'Tikku mixes up Windows and Linux. Match each Windows command to its Linux twin.',
          pairs: [['ipconfig /all', 'ip a'], ['tracert', 'traceroute'], ['netstat -ano', 'ss -tulpn'], ['route print', 'ip route'], ['nslookup', 'dig'], ['arp -a', 'ip neigh']],
          why: 'Same questions, different spellings. nslookup and arp -a exist on Linux too, but ip, ss and dig are the modern Linux tools.' } }
    ]
  }
});
