# NETWEAVER — The Jewel Net (first called Indrajāla)
### A black-and-white 3D networking adventure (design spec for level designers)

## 1. The player and the promise
The player may know NOTHING about networks. After each level they must truly understand that level's
concepts, and by level 30 they should think like a junior network AND security engineer who knows the real tools (Wireshark, nmap, Splunk, Burp, Metasploit, Snort, ATT&CK...).
Rules of tone:
- **Show, don't lecture.** Every concept is taught by *doing* something in the 3D field or in a quick
  mini-game. Text lines are SHORT: dialogue lines <= 140 characters, teach slides <= 160 characters,
  concept cards <= 260 characters. Never more than 6 dialogue lines in a row.
- Every metaphor must map to the real thing, and the level must **name the real term** (e.g. "Each
  jewel has a true-name carved by its maker: in real networks this is a **MAC address**").
- Technical accuracy is non-negotiable. Use real values (real port numbers, real private ranges,
  real handshake flags, real DNS record types, real TTL behaviour...).
- Playful, warm, a bit of humour. Escape-room puzzles should feel clever, not like an exam.

## 2. The legend (story bible)
Based on the ancient Indian image of **Indra's Net (Indrajāla)**: a net stretched across the cosmos
with a jewel tied at every knot; each jewel reflects every other jewel. In our story the Net is how
the realms speak: messages travel as light from jewel to jewel.

Long ago the serpent **Vritra, the Coil of Silence** (in the Rig Veda, the serpent who blocked the
rivers) wrapped himself around the Net and began swallowing messages. Knots went dark one by one.
Villages that once spoke now sit in silence.

- **The player — the Dūta** (messenger). A young courier from the village at the foot of Mount Meru.
  Name and look are chosen by the player (refer to them as "Dūta" or "messenger" in text, or use the
  token `{name}` which the engine replaces with the player's chosen name).
- **Guru Ānvi** — the last weaver of the Net, old, kind, dry humour. She speaks through jewels
  (speaker name "Ānvi"). She is the main teacher.
- **Chhāyā** — a smooth, masked stranger who keeps offering shortcuts ("Just tell me your seal-word,
  I'll carry it for you"). Represents social engineering / untrusted parties. Appears from level 4 on,
  grows more dangerous. Revealed in level 26 as Vritra's herald, a messenger who once was abandoned
  by the Net. Whether the player can redeem Chhāyā depends on choices (flag `chhaya_trust`).
- **Vritra** — the final opponent (level 30): the embodiment of flooding, eavesdropping, silence.
- Each level also has its own original local characters (designers invent them).

The journey climbs Mount Meru, one knot (realm) per level, through three acts up to the Heart Jewel at
the summit. **30 levels.** Act I (1-10) the Lower Net: networking foundations. Act II (11-20) the
Middle Net: services, protocols, crypto, defences, tools, identity, logging. Act III (21-30) the High
Net: attacks, red team, endpoint, blue team, threat intel, automation, cloud, incident response, finale.
Act IV (31 on), the Roots of the Net, carries the game on past the ending with topics the first 30 levels leave out,
one level at a time, each with a lesson after its vault. The ending stays at level 30.
Whenever a level teaches a job, NAME THE REAL TOOLS professionals use for it (open-source and
commercial) and show what using them looks like (a command, a filter, a query, a rule, a log line).

| # | Realm (suggested) | Core concepts and tools the player MUST leave with | Ability unlocked |
|---|-------|-------------------------------------------|------------------|
| 1 | Village of the Still Well | What a network is: nodes, links, messages, sender/receiver, why we connect; client & server; protocol = shared rules | Dash |
| 2 | The Echo Caves | Bits and bytes; binary 0/1 as light/dark; place values 128..1; binary<->decimal; hex intro (0-F, one hex digit = 4 bits); bandwidth vs latency; copper/fibre/radio signals | Echo |
| 3 | The Weavers' Bazaar | Topologies bus/star/ring/mesh (pros/cons, single point of failure); LAN, WAN, MAN, PAN, the Internet; twisted pair, fibre, Wi-Fi; client-server vs peer-to-peer | — |
| 4 | The Gatehouse of True-Names | MAC addresses (48-bit hex, OUI); Ethernet frames (dst/src MAC, EtherType, payload, FCS); hub vs switch; MAC table learning; broadcast FF:FF:FF:FF:FF:FF; collision vs broadcast domain. **Chhāyā first appears.** | — |
| 5 | The Hall of Numbers | IPv4 (4 octets), network vs host part, subnet mask, CIDR /8 /16 /24 /26, hosts = 2^n-2, network & broadcast address, subnetting a /24; why both MAC and IP exist | — |
| 6 | The River Crossroads | Routers & routing tables, default gateway, hop-by-hop forwarding, longest-prefix match, TTL & loops, ICMP ping & traceroute, static vs dynamic routing (OSPF shortest path, BGP between networks) | Trace |
| 7 | The Tower of Seven Floors | OSI 7 layers & TCP/IP 4 layers, devices/protocols per layer, encapsulation (data→segment→packet→frame→bits), PDUs | — |
| 8 | The Twin Ferries | TCP vs UDP; ports (20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80, 110/143, 443, 3389); well-known vs ephemeral ports; sockets; SYN/SYN-ACK/ACK; seq/ack, retransmission, FIN/RST; when UDP wins | — |
| 9 | The Library of Names | DNS: hierarchy (root, TLD, authoritative), recursive resolver, caching & TTL, records A, AAAA, CNAME, MX, NS, TXT, PTR; hosts file | — |
| 10 | The Monastery of Gifts | DHCP DORA, leases, options (IP, mask, gateway, DNS), APIPA 169.254; ARP who-has/is-at & cache; the "laptop joins a network from zero" story | — |
| 11 | The Masked Market | Private ranges (10/8, 172.16/12, 192.168/16), public IPs, NAT & PAT table, port forwarding, IPv4 exhaustion, IPv6 (128-bit, :: shortening, fe80:: link-local), loopback 127.0.0.1 / ::1 | — |
| 12 | The Singing Air | 802.11, SSID, access points, 2.4/5/6 GHz, channels & interference, WEP (broken)/WPA2/WPA3, PSK vs Enterprise (802.1X/RADIUS), rogue AP & evil twin, deauth, guest networks; tools: Wi-Fi analysers, aircrack-ng (for authorised testing) | — |
| 13 | The Couriers' Guildhall | Application protocols: email SMTP/IMAP/POP3 + SPF/DKIM/DMARC; SSH vs Telnet; FTP vs SFTP/FTPS; SNMP (v3 vs v1/v2c community strings); NTP; LDAP; RDP; secure vs insecure versions | — |
| 14 | The Scroll Courts | Web: URLs, HTTP methods, status codes 2xx/3xx/4xx/5xx, headers, cookies & sessions, REST APIs & JSON, reverse proxies, load balancers, CDNs | — |
| 15 | The Hall of Ciphers | Cryptography: symmetric (AES) vs asymmetric (RSA/ECC), key exchange (Diffie-Hellman idea), hashing (SHA-256) & salts, digital signatures, PKI, certificates & CAs, chain of trust, TLS handshake, HTTPS; tools: openssl | Cipher Sight |
| 16 | The Fortress of Walls | Firewalls (packet filter, stateful, NGFW, WAF), ACL order + implicit deny, VLANs & 802.1Q, segmentation, DMZ, proxies, NAC; vendors exist (pfSense, Palo Alto, Fortinet, Cisco ASA) — concepts over brands | Ward |
| 17 | The Toolsmiths' Forge | Everyday network CLI: ping, traceroute/tracert, ipconfig / ip a, nslookup / dig, netstat / ss, arp -a, route, curl, netcat (nc), whois; reading their output to troubleshoot (layer by layer) | — |
| 18 | The Listening Stones | Packet analysis: **Wireshark** (capture vs display filters, ip.addr==, tcp.port==443, dns, http, follow TCP stream, statistics), **tcpdump** (BPF filters, -i, -w pcap), **Zeek** logs, NetFlow/IPFIX, finding exfiltration or cleartext passwords in a capture | — |
| 19 | The Hall of Seals | IAM: identification/authentication/authorization/accounting (AAA), password hashing, MFA factors, RBAC vs ABAC, least privilege, separation of duties, SSO, SAML / OAuth 2.0 / OIDC, Kerberos tickets, Active Directory & Entra ID / Okta, PAM vaults (e.g. CyberArk), joiner-mover-leaver, access reviews | — |
| 20 | The Archive of Whispers | Logging & SIEM: log anatomy, syslog severities, Windows Event IDs (4624, 4625, 4688, 4720, 4672), Sysmon, NTP time sync, centralised logging; SIEMs: **Splunk** (index, sourcetype, SPL `stats count by`, `where`, `timechart`, `top`), Elastic/ELK (KQL), Microsoft Sentinel, QRadar; correlation rules & dashboards | — |
| 21 | The Hall of Mirrors | Attacks: CIA triad, phishing & social engineering, ARP spoofing & MITM, DNS spoofing, DoS/DDoS & botnets, malware types (virus, worm, trojan, ransomware, rootkit, spyware), brute force / password spraying / credential stuffing & defences | — |
| 22 | The Scouts' Ridge | Ethical hacking & pentest: scope, rules of engagement, written permission; phases; recon (OSINT, whois, Shodan, Google dorks, passive vs active); **nmap** (-sn, -sS, -sV, -O, -p, NSE); vuln scanners Nessus/OpenVAS/Qualys; CVE & CVSS; Kali Linux | — |
| 23 | The Breach Labyrinth | Exploitation: OWASP Top 10 (injection/SQLi, XSS, broken access control, SSRF, misconfig), **Burp Suite** (proxy, repeater, intruder), sqlmap, **Metasploit** (exploit, payload, listener), reverse shells, privilege escalation, lateral movement, persistence, hashcat/John, the pentest report | — |
| 24 | The Plague Gardens | Endpoint security & malware analysis: AV vs EDR/XDR (Defender, CrowdStrike, SentinelOne), static vs dynamic analysis, sandboxes, **YARA** rules, file hashes & VirusTotal, Sysinternals (Process Explorer/Autoruns), persistence spots, hardening & application allow-listing | — |
| 25 | The Watchtower | Blue team & SOC: SOC tiers, IDS vs IPS, **Snort/Suricata** rule anatomy, alert triage (true/false positives/negatives), baselines & anomalies, detection engineering (Sigma idea), vulnerability & patch management, CIS benchmarks, honeypots | — |
| 26 | The Oracle's Loom | Threat intelligence: IOCs vs TTPs, **MITRE ATT&CK**, Cyber Kill Chain, Diamond Model, Pyramid of Pain, actor types (APT, crime, hacktivist, insider), feeds & platforms (MISP, OpenCTI), STIX/TAXII, TLP, threat hunting. **Chhāyā revealed as Vritra's herald.** | — |
| 27 | The Clockwork Courts | SOAR & automation: playbooks, enrichment, automated containment with human approval, case/ticket systems (TheHive, ServiceNow, Jira), APIs & webhooks, Python/PowerShell scripting for security, metrics MTTD/MTTR, alert fatigue | — |
| 28 | The Cloud Terraces | Cloud security: IaaS/PaaS/SaaS, shared responsibility, VPC/subnets/route tables, security groups vs NACLs, IAM roles & policies, public bucket misconfig, secrets managers, CloudTrail / GuardDuty / Defender for Cloud, CSPM, containers & Kubernetes basics, IaC scanning | — |
| 29 | The Burning Archive | Incident response & forensics: NIST SP 800-61 lifecycle, severity & triage, playbooks, communication, evidence & chain of custody, order of volatility, disk & memory images, hashing evidence, tools Autopsy / Volatility / FTK Imager / KAPE, timelines, ransomware response, 3-2-1 backups, lessons learned | — |
| 30 | The Heart of the Net | VPNs & tunnels (IPsec, WireGuard, site-to-site vs remote access), Zero Trust (never trust, always verify: identity + device + context, micro-segmentation), defence in depth, GRC in one breath (risk = likelihood × impact, NIST CSF functions Identify/Protect/Detect/Respond/Recover, ISO 27001, policies, BCP/DR); a multi-stage finale against Vritra using EVERYTHING; the final choice; the ending | — |
| 31 | The Root Halls (Act IV, after the ending) | The Linux command line: the file tree (/etc, /home, /var/log, /tmp, /bin), absolute vs relative paths, pwd / ls -la / cd, cat / cp / mv / rm / mkdir / man, permissions rwx and chmod numbers (640, 600, 755), chown, users, root, sudo, /etc/passwd and /etc/shadow, grep, pipes, redirects, tail -f, reading auth.log | — |
| 32 | The Glass Keep (Act IV) | Windows basics: drive letters and key folders (System32, Users, Program Files, AppData, %TEMP%), cmd vs PowerShell, Verb-Noun cmdlets (Get-Process, Get-ChildItem, Get-Content, Get-Service, Get-Help), whoami /groups, ipconfig /all, NTFS rights (R, W, M, F) and icacls with (I) inheritance, standard users vs administrators, UAC, the registry (HKLM, HKCU), Run keys, Startup folder, scheduled tasks and services, the hosts file, Security events 4624/4625/4720/4732 | — |

**Ending.** The engine computes the ending from two meters and flags collected across all levels:
- `harmony` (kindness, helping people, openness) and `vigilance` (careful, security-minded choices).
- Endings: *The Net of Many Lights* (both high), *The Iron Net* (vigilance high, harmony low),
  *The Open Net* (harmony high, vigilance low), *The Lone Weaver* (both low). Chhāyā's fate depends on
  `chhaya_trust` plus the final choice. The level-30 designer writes the final choice; the engine owns
  the ending text.
So EVERY level needs at least one meaningful **choice** (via an NPC) that moves `harmony` and/or
`vigilance` (+1 / -1), and ideally changes something local too (a reward, a shortcut, an extra
hint seed, a different reply). Good choices are dilemmas, not "be nice / be evil".

## 3. The world look (black and white)
Everything renders in grayscale ink: white/paper fog, black outlines, gray toon shading.
`theme: 'light'` = paper-white world with black ink. `theme: 'dark'` = black night world with white
ink (use for caves, night, the final levels). Mix them: each guild makes at least 2 of its 5 levels dark.

## 4. Controls (engine-owned; mention them in dialogue when useful)
- Arrow keys (or WASD) move; camera follows in 3D. `Space` / `Enter` = interact. `C` = change avatar.
  `Tab` = Satchel (clues collected) & Codex (concept cards). `H` = help/controls. `Esc` = close/pause.
- Abilities: `Shift` **Dash** (burst of speed; dodge hazards) · `Q` **Echo** (from level 2; a ping wave; reveals
  things with `hidden:'echo'` within 12 units; real-world: ICMP ping) · `T` **Trace** (from level 6; draws a dotted
  route to your next unfinished objective; real-world: traceroute) · `R` **Cipher Sight** (from level 15; toggle;
  reveals things with `hidden:'sight'`; real-world: decrypting with the right key) · `E` **Ward** (from level 16;
  3s shield that bounces hazards; real-world: a firewall) .
- **Signal** (health) = 5 bars. A hazard hit costs 1 and knocks you back. At 0 you restart from the
  level start with puzzles kept solved. No game over, ever.
- **Lotus seeds** = hint currency. Start with 3. Choices/rewards can give more (`seeds:+1`).

## 5. Level file format
Each level is ONE file `levels/LNN.js` (NN = 01..30) that calls `GAME.registerLevel({...})`.
Plain JS object literal. No functions, no external assets. Coordinates: the floor is the x/z plane,
centred on (0,0); `size: [W, D]` means x in [-W/2, W/2], z in [-D/2, D/2]. **+z is toward the camera
at the start (south); -z is "forward/north".** The camera looks north. Units ≈ metres; the player is
~1.8 tall, walks 6 u/s. Recommended size 40–70 per side. Keep entities ≥ 2.5 apart, ≥ 2 from edges.

```js
GAME.registerLevel({
  id: 1,
  title: 'The Still Well',            // level name
  realm: 'Village of the Still Well', // place
  concept: 'What is a network?',      // one line, shown on level card
  designer: 'Guild of the Conch',     // your guild
  theme: 'light',                     // 'light' | 'dark'
  size: [50, 50],
  start: [0, 20],                     // [x, z]
  unlock: 'dash',                     // 'dash'|'echo'|'trace'|'sight'|'ward'|null (see table)
  intro: [ {s:'Ānvi', t:'Wake, {name}. The well has gone quiet.'} , ... ],  // <= 6 lines
  outro: [ ... ],                     // <= 5 lines, after the vault opens and you step through
  entities: [ ... ],                  // see 5.1
  vault: { ... }                      // the escape-room finale, see 5.3
});
```

### 5.1 Entities
Common keys: `id` (unique in level, required for anything interactive), `type`, `x`, `z`,
`model` (see 5.4), `label` (short name shown near it), optional `hidden:'echo'|'sight'`,
`rot` (radians, Y rotation), `scale` (default 1).

**`npc`** — talk with Space. `talk` is a *script* (list of steps). Talking again replays `again`
(optional script) or the last line.
```js
{ type:'npc', id:'potter', model:'merchant', label:'Old Potter', x:-8, z:4,
  talk:[ {s:'Potter', t:'Line...'},
         {choice:{ prompt:'Give her your last lotus seed?', options:[
            {text:'Give it', harmony:1, seeds:-1, set:{potter_helped:true},
             reply:[{s:'Potter', t:'Bless you. Take this map scrap.'}], clue:'map_scrap'},
            {text:'Keep it', vigilance:0, reply:[{s:'Potter', t:'Hmph. Fair.'}]} ]}},
         {if:'potter_helped', then:[{s:'Potter',t:'...'}], else:[{s:'Potter',t:'...'}]} ],
  again:[{s:'Potter', t:'Go on, the jewels are waiting.'}] }
```
Script step types: `{s, t}` line · `{choice:{prompt, options:[...]}}` (2–3 options; each option may have
`text, harmony, vigilance, seeds, set:{flag:value}, add:{counter:1}, reply:[script], clue:'clueId'`) ·
`{if:'flag', then:[script], else:[script]}` (flag truthy; `'!flag'` negates; `'chhaya_trust>=2'` compares a
counter made with `add`; flags are global across levels, so later levels can react to earlier choices) · `{give:'clueId'}` adds a clue to the satchel · `{solve:'entityId'}` marks an objective
solved (use for "talk to X" objectives).
Only ONE `choice` per NPC is recorded (meters only count the first time).

**`station`** — an interactive object that teaches then tests. Counts as an objective.
```js
{ type:'station', id:'jewel_a', model:'jewel', label:'Silent Jewel', x:0, z:-5,
  objective:'Wake the silent jewel',       // HUD objective text (short, imperative)
  teach:[ {t:'A network is things that can talk, joined by paths.', d:{...diagram}} ],  // 1–3 slides
  challenge:{ kind:'choice', ... },         // see 5.2
  learn:{ title:'Node', text:'Any device that sends or receives...' },  // concept card -> Codex
  give:'clue_id',                           // optional: clue granted on solve
  required:true }                           // default true; false = optional side objective
```

**`clue`** — a thing to pick up (Space). Adds to the Satchel (Tab). Escape-room fuel.
```js
{ type:'clue', id:'sigil_east', model:'scroll', label:'Torn scroll', x:12, z:-3, hidden:'echo',
  title:'East sigil', text:'Carved: 1100 0000' }
```
Also usable as a clue *definition only* (for clues granted by NPCs/stations): give it `x,z` anyway
or set `virtual:true` (then it is not placed in the world).

**`courier`** — pick up a parcel here (Space), deliver by pressing Space at entity `to`. Objective.
```js
{ type:'courier', id:'letter', model:'scroll', label:'Sealed letter', x:-10, z:10,
  objective:'Carry the letter to the miller', item:'Sealed letter', to:'miller',
  learn:{title:'Message', text:'...'} }
```
Only one parcel can be carried at a time. Deliver target must be an entity id in the level (npc is ideal).

**`pads`** — a row of floor plates you toggle by stepping on them; solved when the lit plates' values
sum to `target`. Perfect for binary/subnet bits. Objective.
```js
{ type:'pads', id:'bitfloor', label:'Floor of Bits', x:0, z:-10, values:[128,64,32,16,8,4,2,1],
  target:42, prompt:'Light the plates whose values add up to 42.', objective:'Write 42 in light',
  learn:{title:'Binary', text:'...'} }
```
Plates are laid in a row along +x centred on (x,z), 2.4 units apart. Max 8 plates.

**`beacons`** — several standing jewels you light by touching them (walk into them). Lit beacons are
joined by light-lines in the order touched (or to a hub). Solved when all are lit (if `ordered:true`,
touching out of order resets). `shape:'chain'|'ring'|'star'|'mesh'` draws the links accordingly
(`hub:[x,z]` for star). Objective.
```js
{ type:'beacons', id:'ring', label:'Ring of Lamps', points:[[10,0],[14,4],[10,8],[6,4]],
  ordered:true, shape:'ring', prompt:'Light the lamps around the circle.', objective:'Close the ring',
  learn:{title:'Ring topology', text:'...'} }
```

**`hazard`** — a moving danger. Touch costs 1 signal. Follows `path` (list of points, loops back).
`kind:'noise'|'worm'|'spoof'|'flood'|'serpent'` (visual flavour), `speed` (u/s, 2–6),
`radius` (0.6–2), optional `chase:6` (if player within 6 units it homes in slowly).
```js
{ type:'hazard', id:'n1', kind:'noise', path:[[-10,-5],[10,-5]], speed:3, radius:0.8 }
```

**`wall`** — a low ink wall segment with collision: `{type:'wall', from:[x,z], to:[x,z], h:2}`.
Use for mazes, rooms, corridors. **`deco`** — scenery, no interaction:
`{type:'deco', model:'tree', x, z, scale, rot}`. Use plenty of deco to make the world feel alive (15–40
pieces), but do not block paths. Large decos (temple, tower, stupa) have a collision radius ≈ 2*scale.

**`sign`** — readable signpost (Space): `{type:'sign', id, model:'banner', x, z, label, text:'...'}`.

### 5.2 Challenges (used by stations and by vault locks)
All kinds take: `q` (the question/instruction, short), optional `d` (diagram, 5.5), optional `hint`
(shown when the player spends a lotus seed, or free after 2 wrong tries), optional `why` (one-line
explanation shown after success — ALWAYS include it, it's where learning sticks).
- `{kind:'choice', q, options:['..','..','..'], answer: 1}` — answer is the index. 2–4 options.
- `{kind:'order', q, items:['first','second','third']}` — items given in CORRECT order; engine shuffles.
  3–7 items.
- `{kind:'match', q, pairs:[['SYN','I want to talk'],['ACK','Got it']]}` — 2–6 pairs, left unique, right unique.
- `{kind:'bits', q, target:192, width:8}` — player toggles bits to make target (0..2^width-1). width 4–8.
- `{kind:'input', q, answers:['255.255.255.0'], placeholder:'e.g. 255.0.0.0'}` — free text, compared
  case-insensitively with spaces removed. List every acceptable form.
- `{kind:'sort', q, buckets:['TCP','UDP'], items:[['Web page',0],['Video call',1]]}` — 3–8 items,
  2–4 buckets, item = [text, bucketIndex].
- `{kind:'path', q, nodes:[{id:'A',label:'Home',x:10,y:50},...], edges:[['A','B',4],...], from:'A',
  to:'F'}` — player clicks a chain of nodes; must be a valid path with minimal total cost (engine
  computes Dijkstra). Edge costs optional (default 1 = hop count). x,y in 0..100.
- `{kind:'fields', q, fields:[{label:'Destination port', options:['22','53','443'], answer:2}, ...]}`
  — fill several dropdowns (e.g. build a packet header). 2–6 fields.

### 5.3 The vault (escape room) — REQUIRED, the level's exit
At the end of each level stands a sealed **vault gate**. It only accepts the Dūta when every required
objective is solved. Then the player faces **3–5 locks** in a themed room overlay. Locks must be
answerable ONLY by combining what was learned with clues found in the field (Satchel). At least one
lock should need a clue that is `hidden:'echo'` or `hidden:'sight'` (once those abilities exist) or
found by exploring/choices. Clues can be red herrings too (at most one).
```js
vault: { x:0, z:-22, title:'The Well-Keeper\'s Seal',
  intro:[{s:'Ānvi', t:'Three locks. Each one asks what the well taught you.'}],
  locks:[ { name:'The Copper Lock', clues:['sigil_east'], challenge:{ kind:'input', q:'...', answers:['192'], why:'...' } },
          { name:'...', challenge:{ kind:'order', ... } }, ... ] }
```
`clues` lists clue ids the lock relies on (validator checks they exist). Make the locks varied
(different kinds). Design them like an escape room: a riddle, a cipher, a diagram to read, a
packet to assemble, a log to inspect.

### 5.4 Models
NPC models: `sage, guard, merchant, child, monk, scribe, spirit, masked, fisher, elder, serpent`
(serpent = giant coiled snake head for Vritra/minions).
Objects: `jewel, crystal, pillar, tree, palm, rock, ruin, tower, loom, altar, terminal, gate, lamp,
statue, banner, scroll, well, boat, bridge, hut, temple, stupa, cart, drum, bell, shelf, bookstack,
chest, mirror, wheel, pot, fence, flag, arch, server, router, switch, antenna, cable`.
(Modern-looking ones like router/switch/server/antenna appear as carved stone devices that echo real
gear — the engine draws them as stylised boxes with ports/lights, keep it mythic.)

### 5.5 Diagrams (in teach slides `d`, challenges `d`)
- `{type:'net', nodes:[{id:'a',label:'You',x:15,y:50,kind:'pc'}], links:[['a','b','label?']], pulse:['a','b']}`
  kinds: `pc, router, switch, hub, server, cloud, jewel, attacker, firewall, phone, dns`. x,y in 0..100.
  `pulse` = animate a message dot along that link path (list of node ids).
- `{type:'stack', layers:['Application','Transport','Internet','Link'], highlight:1}`
- `{type:'seq', actors:['Client','Server'], msgs:[[0,1,'SYN'],[1,0,'SYN-ACK'],[0,1,'ACK']]}`
- `{type:'bits', bits:'11000000', labels:true}` (labels shows 128..1 under each bit)
- `{type:'table', rows:[['Port','Service'],['22','SSH'],['443','HTTPS']]}` (first row = header, ≤6 rows)
- `{type:'frame', parts:[['Dst MAC','6B'],['Src MAC','6B'],['Type','2B'],['Payload','46–1500B'],['FCS','4B']]}`
  (a horizontal packet/frame strip)

## 6. Quality bar (this is a competition)
Six guilds design five levels each. The integrator scores each level on: **Learning** (does a
zero-knowledge player really get it? accurate?), **Play** (variety of mechanics, the 3D field is
used — courier runs, pads, beacons, hazards, hidden clues, not just a quiz menu), **Story** (characters,
humour, the choice matters), **Escape room** (clever, fair, uses clues), **Polish** (spelling, pacing,
no walls of text, deco makes the place feel real). Per level aim for: 4–6 objectives using at least 3
different entity types, 2–4 NPCs, 1+ meaningful choice, 2+ hazards when it fits, 3–6 clues, 20–40 deco,
a 3–5 lock vault. Teach slides should use diagrams often. Run the validator until it passes.

## 7. Shared continuity rules (all guilds)
- **Sub-levels.** Each objective (station/courier/pads/beacons) is a *trial* (sub-level). The player
  must leave every trial knowing one concrete thing: put it in the trial's `learn` card. Teach slides
  come first, the challenge tests it, `why` cements it. Aim for 4–6 trials per level.
- **Real tools.** When a level is about doing a job, show the real command/filter/query/rule in a
  teach slide or a lock (e.g. `nmap -sV 10.0.0.5`, `tcp.port == 443`, `index=web status=404 | stats count by clientip`,
  `alert tcp any any -> $HOME_NET 22 (msg:"SSH"; sid:1000001;)`). Make the player *read* or *build*
  one, never memorise trivia only.
- **Ethics.** Offensive levels (21–23) always frame hacking as authorised testing with written scope
  ("the Sky Council's writ"). Teach what tools do and how to defend; do not give step-by-step real
  attack recipes against real systems. Commands are illustrative against fictional in-game hosts.
- **Flags across levels** (global; choose names with your level prefix, e.g. `l07_saved_ferryman`),
  except these shared counters, which every guild can read and bump with `add`:
  - `chhaya_kind` — +1 when the player treats Chhāyā with compassion WITHOUT handing over secrets.
  - `chhaya_fooled` — +1 when the player falls for Chhāyā's trick (hands over a secret, clicks the lure).
  Chhāyā appears in at least one level per guild from level 4 on (level 26 reveals, level 30 resolves).
- **Ānvi** is the recurring mentor in every level (at least one line). Each level also introduces
  1–3 original local characters with distinct voices. Do not reuse another guild's local characters
  unless told.
- **Voice:** warm, curious, a little funny. Ānvi teases; locals have quirks. Never condescending.
- **Guilds:** Conch (L1–5), Lotus (L6–10), Peacock (L11–15), Banyan (L16–20), Monsoon (L21–25),
  Garuda (L26–30). Each level's `designer` field = your guild name, e.g. `'Guild of the Lotus'`.
- **Validate:** `node tools/validate.js levels/LNN.js` must print ✓ with no ERROR. Fix warnings unless
  you have a reason.
