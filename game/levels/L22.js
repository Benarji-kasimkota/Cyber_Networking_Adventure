GAME.registerLevel({
  id: 22,
  title: 'The Scouts\' Ridge',
  realm: 'The Scouts\' Ridge above the Sky Fort',
  concept: 'Ethical hacking: the writ, recon, nmap scanning, CVEs and CVSS',
  designer: 'Guild of the Monsoon',
  theme: 'light',
  size: [64, 64],
  start: [0, 28],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Scouts\' Ridge. Thin air, long views. From here you can see every wall of the Sky Fort below.' },
    { s: 'Ānvi', t: 'The Sky Council wants its walls tested before Vritra tests them. Professionals call that a penetration test.' },
    { s: 'Ānvi', t: 'Rule one: no writ, no test. Fetch the signed writ beside Emissary Uṣas and carry it to the scouts\' camp.' },
    { s: 'Ānvi', t: 'Every host you touch here belongs to the Council: 10.20.0.0/24. Nothing else. The path zig-zags down the terraces.' }
  ],
  outro: [
    { s: 'Ānvi', t: 'You mapped the fort without touching one thing you were not allowed to. Scouts call that a clean run.' },
    { s: 'Bhṛṅga', t: 'Ports, versions, and a crusty old Apache 2.4.49! Tomorrow we walk into the labyrinth and PROVE it. Quietly.' },
    { s: 'Ānvi', t: 'Prove it, report it, help them fix it. A finding nobody fixes is just gossip.' }
  ],
  entities: [
    // ---------- terraces: walk east, then west, then down the middle ----------
    { type: 'wall', from: [-32, 16], to: [20, 16], h: 1.5 },
    { type: 'wall', from: [-20, -8], to: [32, -8], h: 1.5 },
    { type: 'wall', from: [-32, -22], to: [-4, -22], h: 1.5 },
    { type: 'wall', from: [4, -22], to: [32, -22], h: 1.5 },

    // ---------- people ----------
    { type: 'npc', id: 'usas', model: 'elder', label: 'Emissary Uṣas', x: -7, z: 24,
      talk: [
        { s: 'Uṣas', t: 'Messenger. I am Uṣas, emissary of the Sky Council. Everything I approve gets a stamp. Stamp.' },
        { s: 'Uṣas', t: 'That writ is your permission. Without it, scanning the fort is a crime, not a test.' },
        { s: 'Uṣas', t: 'Laws like the US Computer Fraud and Abuse Act and the UK Computer Misuse Act say so. Realms agree.' },
        { s: 'Uṣas', t: 'Carry the writ to Bhṛṅga at the scouts\' camp, east along this terrace. I only have four copies. Stamp.' }
      ],
      again: [{ s: 'Uṣas', t: 'Scope, window, techniques, contacts. Read the writ. Then read it again. Stamp.' }] },

    { type: 'npc', id: 'bhringa', model: 'guard', label: 'Bhṛṅga, Scout', x: 22, z: 10,
      talk: [
        { s: 'Bhṛṅga', t: 'SHH! I am being stealthy. I am the stealthiest scout on the ridge. EVERYONE says so. Loudly.' },
        { s: 'Bhṛṅga', t: 'Scouting comes in two flavours. Passive: learn without touching the target. Active: knock on its doors.' },
        { s: 'Bhṛṅga', t: 'Old Lekhā does the passive kind, with books. I do the active kind, with nmap. Quietly! Mostly.' },
        { s: 'Bhṛṅga', t: 'See the plates by the cliff? That is the flags byte every TCP packet carries. Light what an open door says back.' }
      ],
      again: [{ s: 'Bhṛṅga', t: 'Open door: SYN-ACK. Closed: RST. Silence: filtered. I could scout in my sleep. I often do.' }] },

    { type: 'npc', id: 'lekha', model: 'scribe', label: 'Lekhā of the Open Books', x: -22, z: 11,
      talk: [
        { s: 'Lekhā', t: 'Lekhā. No, not the post-runner from the Hall of Numbers. Two Lekhās on one mountain: that is why addresses exist.' },
        { s: 'Lekhā', t: 'I never knock on doors, child. I read what the door already told the world: OSINT. Whois, job adverts, cert logs, Shodan.' },
        { s: 'Lekhā', t: 'The fort spilled half its secrets before you came. Defenders should read these books about themselves. Attackers will.' }
      ],
      again: [{ s: 'Lekhā', t: 'Passive means the target never sees you looking. Everything is written somewhere, dear.' }] },

    { type: 'npc', id: 'nila', model: 'monk', label: 'Nīlā, Valley Healer', x: -26, z: -15,
      talk: [
        { s: 'Nīlā', t: 'I am Nīlā, healer of the valley clinic. Our network is old, and Vritra\'s plagues love old things.' },
        { s: 'Nīlā', t: 'We can never afford a test. You have nmap, a scanner, a writ... could you scan us too? Just tonight?' },
        { choice: { prompt: 'The clinic (10.99.0.0/16) is NOT in the writ. What do you do?', options: [
          { text: 'Scan the clinic tonight, off the books', harmony: 1, vigilance: -1, set: { l22_offbook: true },
            reply: [
              { s: 'Nīlā', t: 'Oh, bless you!' },
              { s: 'Ānvi', t: 'Kindly meant, and still unauthorised. If a clinic device crashes from your scan, no writ covers you.' }
            ] },
          { text: 'Refuse: the writ is the line', vigilance: 1, harmony: -1, set: { l22_refused_clinic: true },
            reply: [
              { s: 'Nīlā', t: 'I understand. I do not like it, but I understand.' },
              { s: 'Ānvi', t: 'Hard, and right. Scope protects them too: an aggressive scan can knock over fragile medical devices.' }
            ] },
          { text: 'Teach Nīlā to scan her own clinic with OpenVAS', harmony: 1, seeds: 1, set: { l22_taught_nila: true },
            reply: [
              { s: 'Nīlā', t: 'My network, my scan, my permission! Like learning to take my own pulse. Here, a lotus seed.' },
              { s: 'Ānvi', t: 'Owners may test what they own. Free scanners like OpenVAS (Greenbone) make it possible. Slowly, in quiet hours.' }
            ] }
        ] } }
      ],
      again: [
        { if: 'l22_taught_nila', then: [{ s: 'Nīlā', t: 'Scheduled for Sunday, 02:00, when the clinic sleeps. My first scan!' }],
          else: [{ s: 'Nīlā', t: 'Safe travels, messenger. Mind the wind on the ridge.' }] }
      ] },

    // ---------- trial 1: the writ (courier) ----------
    { type: 'courier', id: 'writ', model: 'scroll', label: 'Sealed writ', x: -2, z: 21,
      objective: 'Carry the signed writ to the scouts\' camp', item: 'The Council\'s writ', to: 'bhringa',
      learn: { title: 'Authorisation (the writ)', text: 'A pentest needs WRITTEN permission from the system owner before a single packet flies. Unauthorised scanning or access is a crime (e.g. US CFAA, UK Computer Misuse Act). Testers carry their authorisation letter like a passport.' } },

    // ---------- trial 2: scope & rules of engagement ----------
    { type: 'station', id: 'scope', model: 'altar', label: 'Stone of Scope', x: 13, z: 7,
      objective: 'Read the writ\'s Rules of Engagement',
      teach: [
        { t: 'The writ sets the Rules of Engagement: which targets (scope), when (the window), how (allowed techniques), and who to call if something breaks.',
          d: { type: 'table', rows: [['The writ', 'Says'], ['Scope', '10.20.0.0/24 only'], ['Window', '01:00–05:00'], ['Forbidden', 'DoS, social engineering'], ['Contact', 'Emissary Uṣas']] } },
        { t: 'Anything not written in scope is OUT of scope. Hands off, even if it looks juicy, even if it is "just one scan".' }
      ],
      challenge: { kind: 'sort', q: 'Check each plan against the writ. In scope or out?',
        d: { type: 'table', rows: [['The writ', 'Says'], ['Scope', '10.20.0.0/24 only'], ['Window', '01:00–05:00'], ['Forbidden', 'DoS, social engineering']] },
        buckets: ['In scope', 'Out of scope'],
        items: [['nmap scan of 10.20.0.15 at 02:00', 0], ['Phishing the Council clerks', 1], ['Flooding the gate to test DoS', 1],
          ['Version scan of 10.20.0.40 at 03:00', 0], ['Scanning the clinic, 10.99.0.0/16', 1], ['Checking 10.20.0.15 for known CVEs', 0]],
        hint: 'Three questions per plan: inside 10.20.0.0/24? Inside the window? A forbidden technique?',
        why: 'Only the listed range, window and techniques are allowed. The writ forbids DoS and social engineering, and 10.99.x.x is not inside 10.20.0.0/24.' },
      learn: { title: 'Scope & Rules of Engagement', text: 'Rules of Engagement list in-scope targets, the test window, allowed and forbidden techniques, and emergency contacts. Anything not listed is out of scope. Phases: plan, recon, scan, exploit, post-exploit, report.' } },

    // ---------- trial 3: OSINT ----------
    { type: 'station', id: 'osint', model: 'bookstack', label: 'The Open Books', x: -17, z: 7,
      objective: 'Sort passive recon from active',
      teach: [
        { t: 'Recon comes first. PASSIVE recon learns about a target without touching it. ACTIVE recon sends packets to it, and it can log you.' },
        { t: 'Passive tools: whois (who registered a domain), Google dorks like site:skyfort.example filetype:pdf, crt.sh certificate logs, Shodan.' },
        { t: 'Shodan is a search engine of devices it already scanned. Active tools: ping sweeps, nmap port scans, banner grabs with nc.' }
      ],
      challenge: { kind: 'sort', q: 'Lekhā\'s ledger mixes both kinds. Which did the fort NOT see?',
        buckets: ['Passive', 'Active'],
        items: [['whois skyfort.example', 0], ['Google: site:skyfort.example filetype:pdf', 0], ['Searching Shodan for the fort\'s IP', 0],
          ['Reading the fort\'s job ad: "Apache admin wanted"', 0], ['nmap -sn 10.20.0.0/24 (ping sweep)', 1], ['nc 10.20.0.15 80 (grab the banner)', 1]],
        hint: 'Did a packet reach the fort\'s own hosts? Then it was active.',
        why: 'whois asks a registry; Google and Shodan answer from data they gathered earlier, so the fort never sees you. nmap and nc touch the fort itself.' },
      learn: { title: 'Recon: passive vs active', text: 'OSINT = open-source intelligence. Passive: whois, DNS records, Google dorks, crt.sh, Shodan, theHarvester, Maltego. Active: ping sweeps, port and version scans. Defenders should run OSINT on themselves to see what they leak.' } },

    // ---------- trial 4: the TCP flags byte (pads) ----------
    { type: 'pads', id: 'flags', label: 'Plates of the Flags Byte', x: 0, z: 2, values: [128, 64, 32, 16, 8, 4, 2, 1], target: 18,
      prompt: 'Flags byte: CWR128 ECE64 URG32 ACK16 PSH8 RST4 SYN2 FIN1. Light the reply an OPEN port gives to a SYN scan.',
      objective: 'Light the open-port reply (SYN-ACK)',
      learn: { title: 'SYN scan (nmap -sS)', text: 'nmap sends SYN. SYN-ACK back = open (nmap answers RST, never finishing the handshake: "half-open"). RST back = closed. No reply, or ICMP unreachable = filtered by a firewall. SYN-ACK = 16+2 = 18 = 0x12.' } },
    { type: 'sign', id: 'flag_sign', model: 'banner', label: 'Scout\'s note', x: -13, z: -3,
      text: 'A SYN scan knocks with SYN. Open door answers SYN-ACK. Closed door answers RST-ACK. Silence means a firewall swallowed the knock: "filtered".' },

    // ---------- trial 5: nmap ----------
    { type: 'station', id: 'nmap', model: 'terminal', label: 'Scout\'s Spyglass (nmap)', x: 18, z: -14,
      objective: 'Learn the spyglass\'s lenses (nmap)',
      teach: [
        { t: 'nmap is the scout\'s spyglass: it finds live hosts, open ports, services and versions. It ships with Kali Linux, a toolbox OS for testers.' },
        { t: 'Here is nmap -sV 10.20.0.15 against a fort host. Each line: a port, its state, the service, and the version nmap guessed.',
          d: { type: 'table', rows: [['PORT', 'STATE', 'SERVICE', 'VERSION'], ['22/tcp', 'open', 'ssh', 'OpenSSH 8.9p1'], ['80/tcp', 'open', 'http', 'Apache httpd 2.4.49'], ['443/tcp', 'filtered', 'https', '—']] } },
        { t: 'The Nmap Scripting Engine (NSE) adds scripts: -sC runs the default set, --script vuln checks for known flaws. Loud, so only inside the writ.' }
      ],
      challenge: { kind: 'match', q: 'Match each nmap lens to what it shows.',
        pairs: [['-sn', 'Who is alive? Host discovery, no port scan'], ['-sS', 'SYN "half-open" port scan'], ['-sV', 'Probe open ports for service versions'],
          ['-O', 'Guess the operating system'], ['-p 22,80', 'Scan only the listed ports'], ['--script vuln', 'Run NSE scripts that look for known flaws']],
        hint: 'n = no ports, S = SYN, V = version, O = operating system, p = ports.',
        why: 'Combine lenses: nmap -sS -sV -p 22,80 10.20.0.15. -sS needs admin rights; without them nmap falls back to a full connect scan (-sT).' },
      learn: { title: 'nmap', text: 'nmap finds hosts (-sn), ports (-sS, -p), versions (-sV), the OS (-O), and runs NSE scripts (-sC, --script). Port states: open, closed, filtered. Defenders scan themselves too, to know their attack surface first.' },
      give: 'scan_output' },

    // ---------- trial 6: vulnerability scanners, CVE, CVSS ----------
    { type: 'station', id: 'vulns', model: 'server', label: 'Ledger of Weaknesses', x: -11, z: -15,
      objective: 'Rank the weaknesses by CVSS',
      teach: [
        { t: 'Vulnerability scanners (Nessus, OpenVAS/Greenbone, Qualys) match what they find against tens of thousands of known flaws.' },
        { t: 'Each public flaw gets a CVE ID, like CVE-2021-44228 (Log4Shell). CVSS scores its severity from 0.0 to 10.0.',
          d: { type: 'table', rows: [['CVSS v3', 'Severity'], ['0.0', 'None'], ['0.1–3.9', 'Low'], ['4.0–6.9', 'Medium'], ['7.0–8.9', 'High'], ['9.0–10.0', 'Critical']] } },
        { t: 'Severity is a start, not the end: a High that attackers exploit today can beat a Critical nobody can reach. Check CISA\'s Known Exploited Vulnerabilities list.' }
      ],
      challenge: { kind: 'order', q: 'Order the scanner\'s findings for the report, most severe first.',
        items: ['CVE-2021-44228 Log4Shell: CVSS 10.0', 'CVE-2014-0160 Heartbleed: CVSS 7.5', 'Directory listing enabled: CVSS 5.3', 'Banner shows exact version: CVSS 3.7'],
        hint: 'Higher CVSS first. Critical 9+, High 7–8.9, Medium 4–6.9, Low below 4.',
        why: 'Critical beats High beats Medium beats Low. Then adjust for reality: is it exposed to the internet? Is it being exploited right now?' },
      learn: { title: 'CVE, CVSS & vuln scanners', text: 'CVE = a public ID for one known flaw (CVE-year-number). CVSS = severity 0–10: Low <4, Medium 4–6.9, High 7–8.9, Critical 9+. Scanners: Nessus, OpenVAS, Qualys. Scanners report; humans verify and prioritise.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'scan_output', virtual: true, title: 'Spyglass scan of 10.20.0.15', text: '22/tcp open ssh OpenSSH 8.9p1 · 80/tcp open http Apache httpd 2.4.49 · 443/tcp filtered https' },
    { type: 'clue', id: 'cairn_note', model: 'rock', label: 'Scout cairn', x: 28, z: -12, hidden: 'echo',
      title: 'Note under the cairn', text: 'Bhṛṅga\'s scrawl: "Fort host 10.20.0.15. Only doors 22 and 80 matter. Need their service VERSIONS. Do not forget!!"' },
    { type: 'clue', id: 'hidden_seal', model: 'scroll', label: 'Wax-sealed scrap', x: -29, z: 27, hidden: 'sight',
      title: 'The writ\'s hidden seal', text: 'In Cipher-ink under the wax: "Window 01:00–05:00 ONLY. If any fort service fails, stop at once and call Emissary Uṣas."' },
    { type: 'clue', id: 'old_map', model: 'scroll', label: 'Tattered map', x: 26, z: 26,
      title: 'A tattered map', text: 'Someone scribbled: "The valley clinic, 10.99.0.0/16, has the weakest doors. Easy findings!" (It is not in the writ.)' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'gust1', kind: 'noise', path: [[-28, -3], [28, -3]], speed: 3.5, radius: 1 },
    { type: 'hazard', id: 'gust2', kind: 'noise', path: [[28, -19], [-28, -19]], speed: 3, radius: 1 },
    { type: 'hazard', id: 'gust3', kind: 'noise', path: [[24, 12], [24, 24]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'coil2', kind: 'serpent', path: [[-12, -26], [12, -26]], speed: 2, radius: 1.4, chase: 5 },

    // ---------- deco ----------
    { type: 'deco', model: 'hut', x: -16, z: 26 }, { type: 'deco', model: 'flag', x: -11, z: 20 }, { type: 'deco', model: 'flag', x: 7, z: 20 },
    { type: 'deco', model: 'flag', x: 3, z: 25 }, { type: 'deco', model: 'stupa', x: 15, z: 27 }, { type: 'deco', model: 'tree', x: -24, z: 21 },
    { type: 'deco', model: 'rock', x: -28, z: 18 }, { type: 'deco', model: 'fence', x: -20, z: 17.5 }, { type: 'deco', model: 'fence', x: 10, z: 17.5 },
    { type: 'deco', model: 'hut', x: 27, z: 4 }, { type: 'deco', model: 'cart', x: 17, z: 13 }, { type: 'deco', model: 'antenna', x: 28, z: 13 },
    { type: 'deco', model: 'flag', x: 22, z: 6 }, { type: 'deco', model: 'tree', x: -6, z: 11 }, { type: 'deco', model: 'tree', x: 4, z: 12 },
    { type: 'deco', model: 'shelf', x: -26, z: 6 }, { type: 'deco', model: 'bookstack', x: -24, z: 14 }, { type: 'deco', model: 'rock', x: -29, z: 0 },
    { type: 'deco', model: 'rock', x: 29, z: -1 }, { type: 'deco', model: 'antenna', x: 22, z: -11 }, { type: 'deco', model: 'rock', x: 10, z: -12 },
    { type: 'deco', model: 'tree', x: -2, z: -12 }, { type: 'deco', model: 'ruin', x: 26, z: -17 }, { type: 'deco', model: 'tree', x: -20, z: -11 },
    { type: 'deco', model: 'rock', x: -28, z: -10 }, { type: 'deco', model: 'flag', x: -6, z: -24 }, { type: 'deco', model: 'flag', x: 6, z: -24 },
    { type: 'deco', model: 'tower', x: -20, z: -28 }, { type: 'deco', model: 'tower', x: 20, z: -28 }, { type: 'deco', model: 'fence', x: -14, z: -7.5 },
    { type: 'deco', model: 'fence', x: 0, z: -7.5 }
  ],
  vault: {
    x: 0, z: -28, title: 'The Scout\'s Cairn',
    intro: [{ s: 'Ānvi', t: 'The cairn opens only for a scout who can plan a scan, read one, and know when to stop. Four stones.' }],
    locks: [
      { name: 'The Spyglass Stone', clues: ['cairn_note'],
        challenge: { kind: 'input', q: 'Bhṛṅga\'s cairn note (Echo finds it east of the spyglass) asks for one scan. Write the nmap command it needs.',
          answers: ['nmap -sV -p 22,80 10.20.0.15', 'nmap -p 22,80 -sV 10.20.0.15', 'nmap -sV -p 80,22 10.20.0.15', 'nmap -p 80,22 -sV 10.20.0.15',
            'nmap -sV 10.20.0.15 -p 22,80', 'nmap -sV 10.20.0.15 -p 80,22', 'nmap 10.20.0.15 -sV -p 22,80', 'nmap 10.20.0.15 -p 22,80 -sV',
            'nmap -sS -sV -p 22,80 10.20.0.15', 'nmap -sV -sS -p 22,80 10.20.0.15', 'nmap 10.20.0.15 -sV -p 80,22', 'nmap 10.20.0.15 -p 80,22 -sV', 'nmap -sS -sV -p 80,22 10.20.0.15', 'nmap -sV -p 22,80 10.20.0.15 -Pn', 'nmap -Pn -sV -p 22,80 10.20.0.15'],
          placeholder: 'nmap ...',
          hint: 'Version lens -sV, the port list -p 22,80, then the host from the note.',
          why: 'nmap -sV -p 22,80 10.20.0.15: a narrow, polite scan that answers exactly the question. Small scans are kinder to fragile hosts and to logs.' } },
      { name: 'The Reading Stone', clues: ['scan_output'],
        challenge: { kind: 'fields', q: 'Read the spyglass scan in your satchel. What does it tell a tester?',
          fields: [
            { label: '443/tcp "filtered" means', options: ['A firewall dropped the probes', 'The service crashed', 'The port is open'], answer: 0 },
            { label: 'Most worrying service', options: ['OpenSSH 8.9p1', 'Apache httpd 2.4.49', 'Nothing: all safe'], answer: 1 },
            { label: 'What you do next', options: ['Verify it in scope and write it up', 'Try it on the clinic too', 'Post it on a forum'], answer: 0 }
          ],
          hint: 'Old versions with famous CVEs are what scanners shout about.',
          why: 'Apache 2.4.49 has a famous path-traversal flaw, CVE-2021-41773. A tester verifies it inside scope and reports it, nothing more.' } },
      { name: 'The Phases Stone',
        challenge: { kind: 'order', q: 'Stack the stones of a penetration test in the right order.',
          items: ['Plan & sign the writ (scope, RoE)', 'Recon: passive, then active', 'Scan & enumerate (nmap, Nessus)', 'Exploit to prove impact', 'Post-exploitation (privesc, pivot)', 'Report, help fix, retest'],
          hint: 'Permission first, paperwork last, and you must look before you leap.',
          why: 'Plan, recon, scan, exploit, post-exploit, report. The report is the product: everything before it is evidence.' } },
      { name: 'The Dawn Stone', clues: ['hidden_seal'],
        challenge: { kind: 'choice', q: 'It is 05:20. A fort host just stopped answering, and Bhṛṅga wants "one last quick scan". What does the hidden seal demand?',
          options: ['Scan: it is nearly inside the window', 'Stop testing and call Emissary Uṣas now', 'Scan slower with -T1 so nobody notices', 'Reboot the host yourself'],
          answer: 1,
          hint: 'Cipher Sight (R) reveals the seal\'s scrap in the far corner of the first terrace.',
          why: 'Outside the window AND a service failed: both mean stop. Rules of Engagement always name who to call when something breaks.' } }
    ]
  }
});
