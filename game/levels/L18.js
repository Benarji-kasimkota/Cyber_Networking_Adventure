// INDRAJĀLA — Level 18: The Listening Stones (Guild of the Banyan)
// Packet analysis: Wireshark (capture vs display filters, Follow TCP Stream, Statistics),
// tcpdump (BPF, -i, -nn, -w), Zeek logs, NetFlow/IPFIX, cleartext creds, DNS tunnelling exfiltration.
GAME.registerLevel({
  id: 18,
  title: 'The Listening Stones',
  realm: 'The Circle of Listening Stones',
  concept: 'Packet capture and analysis: Wireshark, tcpdump, Zeek, NetFlow',
  designer: 'Guild of the Banyan',
  theme: 'dark',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'Quiet now, {name}. These are the Listening Stones. They hear every message that crosses the valley.' },
    { s: 'Shrutī', t: '...shh. a thousand voices a second. and one of them is stealing.' },
    { s: 'Ānvi', t: 'Someone is smuggling the Stones\' Song out of the valley, a few words at a time. Find out who, and how.' },
    { s: 'Ānvi', t: 'Listening is power. Use it only with permission: a capture is full of people\'s private words.' }
  ],
  outro: [
    { s: 'Shrutī', t: '...the song stays. the smuggler\'s desk is dark. you listened well.' },
    { s: 'Gaṇaka', t: 'Fifty-two megabytes out, four kilobytes in. I knew the envelopes were wrong. Numbers whisper.' },
    { s: 'Ānvi', t: 'Next, the Hall of Seals, {name}: who may speak at all, and how they prove it. Mind the masked one there.' }
  ],
  entities: [
    // ---------------- South: arrival ----------------
    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Ānvi (in a jewel)', x: -7, z: 24,
      talk: [
        { s: 'Ānvi', t: 'Real analysts capture at a SPAN (mirror) port or a network TAP, so they see traffic without being in its way.' },
        { s: 'Ānvi', t: 'Cipher Sight (R) shows what is sealed. Gaṇaka seals his best notes. Echo (Q) wakes humming stones.' }
      ],
      again: [{ s: 'Ānvi', t: 'Filter first, then look. A capture without a filter is an ocean.' }] },

    // ---------------- The stone circle (centre) ----------------
    { type: 'npc', id: 'shruti', model: 'sage', label: 'Shrutī the Listener', x: 4, z: 11,
      talk: [
        { s: 'Shrutī', t: '...too many voices, {name}. a listener\'s whole art is the filter.' },
        { s: 'Shrutī', t: 'learn both tongues of filtering at my tablets. then bring me mīnu\'s catch, the pcap.' },
        { s: 'Shrutī', t: '...and decide something for me. the stones could keep EVERYTHING. should they?' },
        { choice: { prompt: 'What should the Listening Stones keep?', options: [
          { text: 'Every packet, forever: full capture', vigilance: 1, harmony: -1, seeds: 1, set: { l18_full_capture: true },
            reply: [{ s: 'Shrutī', t: '...every whisper, kept. we will never miss an attack. the villagers will speak less freely.' },
                    { s: 'Shrutī', t: 'take a seed. you will need fewer hints with so much to read.' }] },
          { text: 'Only flows and Zeek logs, never contents', harmony: 1, set: { l18_metadata_only: true },
            reply: [{ s: 'Shrutī', t: '...envelopes, not letters. kinder. lighter. we may miss what an attacker actually sent.' }] },
          { text: 'Full capture, 7 days rolling, every access logged', vigilance: 1, seeds: -1, set: { l18_rolling: true },
            reply: [{ s: 'Shrutī', t: '...a week of memory, and a record of who listened. disks cost a seed. fair.' }] }
        ] } }
      ],
      again: [{ s: 'Shrutī', t: '...capture filters choose what to keep. display filters choose what to see.' }] },

    { type: 'station', id: 'filter_stone', model: 'altar', label: 'Tablets of Filtering', x: 0, z: 3,
      objective: 'Sort the two tongues of filtering',
      teach: [
        { t: 'Wireshark captures packets and shows every layer. tcpdump does the same in a terminal. A saved capture is a .pcap file.',
          d: { type: 'net', nodes: [{ id: 'a', label: 'Desk', x: 12, y: 30, kind: 'pc' }, { id: 's', label: 'Switch', x: 50, y: 30, kind: 'switch' }, { id: 'b', label: 'Server', x: 88, y: 30, kind: 'server' }, { id: 'w', label: 'Sensor (Wireshark)', x: 50, y: 82, kind: 'pc' }],
            links: [['a', 's'], ['s', 'b'], ['s', 'w', 'SPAN / mirror']], pulse: ['a', 's', 'w'] } },
        { t: 'Capture filters (BPF) decide what gets RECORDED: host 10.18.0.7 and port 53. Fast, but whatever you skip is gone forever.' },
        { t: 'Display filters (Wireshark) only HIDE packets afterwards. Change them freely.',
          d: { type: 'table', rows: [['Display filter', 'Shows'], ['ip.addr == 10.18.0.7', 'to or from that host'], ['tcp.port == 443', 'HTTPS (TLS)'], ['dns', 'DNS only'], ['http.request', 'HTTP requests'], ['!(arp or icmp)', 'hide the chatter']] } }
      ],
      challenge: { kind: 'sort', q: 'Shrutī\'s tablets are mixed up. Sort each filter by its language.',
        buckets: ['Capture filter (BPF)', 'Display filter (Wireshark)'],
        items: [
          ['tcp port 443', 0],
          ['tcp.port == 443', 1],
          ['host 10.18.0.7', 0],
          ['ip.addr == 10.18.0.7', 1],
          ['http.request.method == "POST"', 1],
          ['not port 22', 0],
          ['dns.qry.name contains "temple"', 1],
          ['net 10.18.0.0/24 and udp', 0]
        ],
        hint: 'BPF speaks in plain words (host, port, net, and/or/not). Display filters use dotted field names and ==.',
        why: 'BPF: host, net, port, and/or/not. Display filters: protocol.field with ==, &&, contains, like ip.addr and dns.qry.name.' },
      learn: { title: 'Capture vs display filters', text: 'Capture filters (BPF, used by tcpdump and Wireshark\'s capture) limit what is recorded: host, net, port, and/or/not. Display filters (Wireshark) show or hide packets afterwards by field: ip.addr == x, tcp.port == 443, dns.' } },

    { type: 'hazard', id: 'eel_centre', kind: 'noise', path: [[-9, -9], [9, -9]], speed: 3, radius: 0.8, chase: 5 },

    // ---------------- West: Mīnu's river ----------------
    { type: 'npc', id: 'minu', model: 'fisher', label: 'Mīnu the Fisher', x: -19, z: 17,
      talk: [
        { s: 'Mīnu', t: 'Ho! Want a catch? My net is tcpdump. Cast it on the right interface, -i eth0, and haul!' },
        { s: 'Mīnu', t: 'Use a capture filter or you\'ll drown. "port 53" catches only the DNS fish.' },
        { s: 'Mīnu', t: 'Take my catch, stones.pcap, to Shrutī. Mind the noise-eels by the water.' },
        { s: 'Mīnu', t: 'Shrutī says my old fishing-rights door "leaks". Pah! Who would listen to a fisherman?' }
      ],
      again: [{ s: 'Mīnu', t: '-w writes the catch to a file, -r reads it back. -nn: no names, just numbers. Fast!' }] },

    { type: 'courier', id: 'pcap_run', model: 'chest', label: 'Mīnu\'s catch', x: -24, z: 12,
      objective: 'Carry the pcap to Shrutī', item: 'stones.pcap (from tcpdump -w)', to: 'shruti',
      learn: { title: 'Capture workflow', text: 'Capture where the traffic is (SPAN/mirror port or a TAP, often tcpdump on a headless sensor), save a .pcap, then analyse it on your desk in Wireshark. Capture only with permission: packets hold private data.' } },

    { type: 'hazard', id: 'eel_river', kind: 'noise', path: [[-27, 7], [-13, 7]], speed: 3, radius: 0.8 },

    { type: 'station', id: 'tcpdump_line', model: 'terminal', label: 'Mīnu\'s Reading Stone', x: -16, z: 0,
      objective: 'Read a line of tcpdump',
      teach: [
        { t: 'On a server: sudo tcpdump -i eth0 -nn port 53. -i = interface, -nn = no name/port lookups, -w file.pcap = save, -r = read.' },
        { t: 'Each line: time, protocol, src.port > dst.port, then details. For DNS: query ID, record type, name.',
          d: { type: 'table', rows: [['Part', 'Value'], ['Time', '19:01:52.208'], ['Source', '10.18.0.12.40333'], ['Destination', '10.18.0.53.53'], ['DNS', '1771+ A? temple.meru.example.']] } }
      ],
      challenge: { kind: 'fields', q: 'Read Mīnu\'s catch: 19:01:52.208 IP 10.18.0.12.40333 > 10.18.0.53.53: 1771+ A? temple.meru.example. (37)',
        fields: [
          { label: 'Who asked (source IP)', options: ['10.18.0.53', '10.18.0.12', '40333'], answer: 1 },
          { label: 'The source port 40333 is…', options: ['ephemeral (random, high)', 'well-known (a service)'], answer: 0 },
          { label: 'Service at the destination', options: ['SSH (22)', 'HTTPS (443)', 'DNS (53)'], answer: 2 },
          { label: 'Record type requested', options: ['A', 'TXT', 'MX'], answer: 0 }
        ],
        hint: 'tcpdump glues the port onto the IP with a dot: 10.18.0.53.53 is host 10.18.0.53, port 53.',
        why: 'tcpdump writes IP.port, so .40333 is the client\'s random port and .53 is DNS. "A?" asks for an IPv4 address. A healthy question.' },
      learn: { title: 'tcpdump', text: 'Command-line capture: tcpdump -i eth0 -nn -w out.pcap port 53. Lines show time, src.port > dst.port and protocol detail. Capture on servers with tcpdump, then open the .pcap in Wireshark.' } },

    { type: 'station', id: 'ftp_stream', model: 'gate', label: 'The Old Fishing-Rights Door', x: -19, z: -14,
      objective: 'Follow the stream at the old door',
      teach: [
        { t: 'Follow TCP Stream (right-click a packet) rebuilds a whole conversation as text. On a cleartext protocol, that includes passwords.' },
        { t: 'Hunt them with ftp.request.command == "PASS", telnet, or http.authorization. The cure is the encrypted twin.',
          d: { type: 'table', rows: [['Cleartext', 'Encrypted twin'], ['FTP (21)', 'SFTP (over SSH, 22) / FTPS'], ['Telnet (23)', 'SSH (22)'], ['HTTP (80)', 'HTTPS (443)'], ['POP3 110 / IMAP 143', 'POP3S 995 / IMAPS 993']] } }
      ],
      challenge: { kind: 'input', q: 'Follow TCP Stream on the old door\'s FTP session. What password crossed the wire?',
        d: { type: 'table', rows: [['Dir', 'Follow TCP Stream'], ['S→C', '220 Stones FTP ready'], ['C→S', 'USER minu'], ['S→C', '331 Password required for minu'], ['C→S', 'PASS saltwater42'], ['S→C', '230 Login successful']] },
        answers: ['saltwater42'], placeholder: 'the password',
        hint: 'The client says USER first, then PASS.',
        why: 'FTP sends USER and PASS in cleartext: anyone on the path can read them. Use SFTP or FTPS. (Poor Mīnu uses that one everywhere.)' },
      learn: { title: 'Follow TCP Stream', text: 'Wireshark: right-click → Follow → TCP Stream rebuilds a conversation (filter tcp.stream eq N). Cleartext protocols (FTP, Telnet, HTTP, POP3) expose credentials to anyone capturing. Filter: ftp.request.command == "PASS".' } },

    { type: 'clue', id: 'l18_echo_name', model: 'scroll', label: 'Humming stone', x: -26, z: -25, hidden: 'echo',
      title: 'What the humming stone repeats',
      text: '"...onxw4zy.coil-silence.example... ozsxe43fge.coil-silence.example... again... and again... always TXT..."' },

    // ---------------- East: Gaṇaka's tally ----------------
    { type: 'npc', id: 'ganaka', model: 'monk', label: 'Gaṇaka the Tally-Keeper', x: 20, z: 13,
      talk: [
        { s: 'Gaṇaka', t: 'Gaṇaka, late of the Hall of Numbers! Promoted. Now I count envelopes: 41,000 flows tonight. Not one 256, I checked.' },
        { s: 'Gaṇaka', t: 'I never read the letters, only the envelopes: who, whom, when, how much. That is NetFlow. Light my four exporter stones.' },
        { s: 'Gaṇaka', t: 'Zeek keeps finer ledgers: one log per kind of talk. My shelves are by the north-east path.' },
        { s: 'Gaṇaka', t: 'One desk sends far more than it receives. Numbers do not lie, but they do whisper.' }
      ],
      again: [{ s: 'Gaṇaka', t: 'Downloads are normal. A desk that SENDS a mountain? Ask why.' }] },

    { type: 'beacons', id: 'flow_stones', label: 'Exporter Stones', points: [[12, -10], [24, -10], [24, 2], [12, 2]],
      shape: 'star', hub: [18, -4],
      prompt: 'Routers summarise traffic as flows and export them to a collector. Light the four exporter stones; their flows run to the hub.',
      objective: 'Light the four flow exporters',
      learn: { title: 'NetFlow / IPFIX', text: 'A flow summarises one conversation: src/dst IP, ports, protocol, bytes, packets, start/end. Routers export NetFlow/IPFIX (or sFlow) to a collector. No contents, so it scales, and shows who talks to whom and how much.' } },
    { type: 'hazard', id: 'flood_flows', kind: 'flood', path: [[10, -4], [26, -4]], speed: 3.5, radius: 0.9 },

    { type: 'station', id: 'zeek_tally', model: 'shelf', label: 'Zeek\'s Ledgers', x: 17, z: -18,
      objective: 'Match the ledgers of Zeek',
      teach: [
        { t: 'Zeek (formerly Bro) watches traffic and writes tidy logs instead of raw packets. Each connection gets a uid linking its logs.' },
        { t: 'Teams ship Zeek logs to a SIEM. Its cousin Suricata raises alerts from rules. Both run on sensor kits like Security Onion.',
          d: { type: 'table', rows: [['Zeek field', 'Means'], ['id.orig_h', 'who started it (source IP)'], ['id.resp_h', 'who answered'], ['id.resp_p', 'service port'], ['orig_bytes', 'bytes the source sent'], ['resp_bytes', 'bytes sent back']] } }
      ],
      challenge: { kind: 'match', q: 'Match each Zeek log to what it records.',
        pairs: [
          ['conn.log', 'Every connection: who, port, bytes, duration'],
          ['dns.log', 'Every DNS query and its answers'],
          ['http.log', 'Method, host, URI, user agent, status code'],
          ['ssl.log', 'TLS version, server name (SNI), certificate'],
          ['files.log', 'Files seen on the wire, with their hashes'],
          ['notice.log', 'Things Zeek\'s scripts flagged as odd']
        ],
        hint: 'The names give it away: conn, dns, http, ssl, files, notice.',
        why: 'Zeek files what it sees by protocol. Start in conn.log, then pivot on the uid into dns.log, http.log or files.log.' },
      learn: { title: 'Zeek', text: 'Network security monitor that turns traffic into logs: conn.log, dns.log, http.log, ssl.log, files.log, notice.log. Fields like id.orig_h and id.resp_p are searchable in a SIEM. Pivot between logs with the uid.' } },

    { type: 'clue', id: 'l18_cdn_note', model: 'scroll', label: 'Edge-keeper\'s note', x: 26, z: 20,
      title: 'Edge-keeper\'s note',
      text: 'Names like x7f3.edge.cdn.meru.example look random, but that is our own content network. Harmless. Don\'t panic at those.' },

    { type: 'clue', id: 'l18_sight_rule', model: 'scroll', label: 'Gaṇaka\'s sealed rule', x: 26, z: -26, hidden: 'sight',
      title: 'Gaṇaka\'s rule (sealed)',
      text: 'Downloads are normal. When a desk SENDS far more than it receives, ask why. Compare orig_bytes with resp_bytes.' },

    // vault vestibule
    { type: 'wall', from: [-7, -21], to: [-3, -21], h: 2 },
    { type: 'wall', from: [3, -21], to: [7, -21], h: 2 },
    { type: 'wall', from: [-7, -21], to: [-7, -30], h: 2 },
    { type: 'wall', from: [7, -21], to: [7, -30], h: 2 },

    // ---------------- Deco: standing stones by night ----------------
    { type: 'deco', model: 'pillar', x: 9, z: 3 },
    { type: 'deco', model: 'pillar', x: 6.4, z: -3.4 },
    { type: 'deco', model: 'pillar', x: 0, z: -6 },
    { type: 'deco', model: 'pillar', x: -6.4, z: -3.4 },
    { type: 'deco', model: 'pillar', x: -9, z: 3 },
    { type: 'deco', model: 'pillar', x: -6.4, z: 9.4 },
    { type: 'deco', model: 'pillar', x: 0, z: 12 },
    { type: 'deco', model: 'pillar', x: 8.4, z: 9.4 },
    { type: 'deco', model: 'boat', x: -26, z: 18 },
    { type: 'deco', model: 'boat', x: -26, z: 23 },
    { type: 'deco', model: 'bridge', x: -13, z: 20 },
    { type: 'deco', model: 'pot', x: -21, z: 21 },
    { type: 'deco', model: 'fence', x: -15, z: 10 },
    { type: 'deco', model: 'rock', x: -24, z: -5 },
    { type: 'deco', model: 'tree', x: -27, z: 0 },
    { type: 'deco', model: 'rock', x: 14, z: 22 },
    { type: 'deco', model: 'tree', x: 27, z: 8 },
    { type: 'deco', model: 'lamp', x: 15, z: 11 },
    { type: 'deco', model: 'bookstack', x: 22, z: -20 },
    { type: 'deco', model: 'shelf', x: 12, z: -21 },
    { type: 'deco', model: 'antenna', x: 18, z: -4 },
    { type: 'deco', model: 'lamp', x: -8.5, z: -20 },
    { type: 'deco', model: 'lamp', x: 8.5, z: -20 },
    { type: 'deco', model: 'statue', x: -4.5, z: -27 },
    { type: 'deco', model: 'statue', x: 4.5, z: -27 },
    { type: 'deco', model: 'rock', x: -14, z: -24 },
    { type: 'deco', model: 'cable', x: 0, z: 18 },
    { type: 'deco', model: 'bell', x: 6, z: 22 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Seal of the Silent Song',
    intro: [{ s: 'Shrutī', t: '...four locks. each one is a question an analyst asks. find the smuggler and seal the song.' }],
    locks: [
      { name: 'Lock of the Whispered Name', clues: ['l18_echo_name'],
        challenge: { kind: 'fields', q: 'Build the Wireshark display filter that shows ONLY the DNS queries for the domain the humming stone repeats.',
          fields: [
            { label: 'Field', options: ['ip.addr', 'http.host', 'dns.qry.name'], answer: 2 },
            { label: 'Operator', options: ['==', 'contains', '>'], answer: 1 },
            { label: 'Value', options: ['"temple.meru"', '"coil-silence"', '"10.18.0.23"'], answer: 1 }
          ],
          hint: 'The labels change every time, only the end stays the same. Which operator matches a part of a name?',
          why: 'dns.qry.name contains "coil-silence" catches every subdomain. == would need each exact name. (onxw4zy is base32 for "song".)' } },
      { name: 'Lock of the Smuggler', clues: ['l18_echo_name', 'l18_cdn_note'],
        challenge: { kind: 'input', q: 'Gaṇaka\'s Zeek dns.log. Which desk is smuggling the song out inside DNS queries?',
          d: { type: 'table', rows: [['time', 'id.orig_h', 'query', 'qtype'], ['19:02:11', '10.18.0.12', 'temple.meru.example', 'A'], ['19:02:14', '10.18.0.23', 'onxw4zy.coil-silence.example', 'TXT'], ['19:02:15', '10.18.0.41', 'x7f3.edge.cdn.meru.example', 'A'], ['19:02:15', '10.18.0.23', 'ozsxe43fge.coil-silence.example', 'TXT'], ['19:02:16', '10.18.0.23', 'ozsxe43fgi.coil-silence.example', 'TXT']] },
          answers: ['10.18.0.23'], placeholder: 'an IP address',
          hint: 'Two hosts ask for random-looking names. Your notes say which of those is harmless.',
          why: 'Data hidden in subdomain labels, TXT queries again and again to one new domain: DNS tunnelling. The CDN names are just our CDN.' } },
      { name: 'Lock of the Heavy Desk', clues: ['l18_sight_rule'],
        challenge: { kind: 'choice', q: 'Statistics → Conversations, checked against Zeek conn.log. Which flow is data LEAVING the valley?',
          d: { type: 'table', rows: [['orig → resp:port', 'orig_bytes', 'resp_bytes'], ['10.18.0.12 → 198.51.100.17:443', '1,200', '480,000'], ['10.18.0.23 → 203.0.113.66:443', '52,000,000', '4,100'], ['10.18.0.30 → 10.18.0.25:445', '9,800', '2,000,000'], ['10.18.0.41 → 10.18.0.53:53', '300', '900']] },
          options: ['10.18.0.12 → 198.51.100.17:443', '10.18.0.23 → 203.0.113.66:443', '10.18.0.30 → 10.18.0.25:445', '10.18.0.41 → 10.18.0.53:53'], answer: 1,
          hint: 'Compare what each source SENT (orig_bytes) with what it got back.',
          why: '52 MB sent, 4 KB back: a big upload, from the same desk as the DNS tunnel. The others receive more than they send: normal browsing and file reads.' } },
      { name: 'Lock of the Evidence Net',
        challenge: { kind: 'fields', q: 'Capture evidence on the sensor before the smuggler goes quiet: sudo tcpdump ____ -nn ____ ____',
          fields: [
            { label: 'Listen on the interface', options: ['-r eth0', '-i eth0', '-w eth0'], answer: 1 },
            { label: 'Save to a file', options: ['-w evidence.pcap', '-r evidence.pcap', '> evidence.txt'], answer: 0 },
            { label: 'Capture filter (BPF)', options: ['ip.addr == 10.18.0.23', 'dns.qry.name contains coil', 'host 10.18.0.23'], answer: 2 }
          ],
          hint: 'tcpdump speaks BPF, not Wireshark\'s display-filter tongue.',
          why: 'sudo tcpdump -i eth0 -nn -w evidence.pcap host 10.18.0.23: listen, save raw packets, keep only that desk. Then hash the file and keep it safe.' } }
    ]
  }
});
