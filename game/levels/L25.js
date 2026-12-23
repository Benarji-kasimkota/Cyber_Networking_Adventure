GAME.registerLevel({
  id: 25,
  title: 'The Watchtower',
  realm: 'The Watchtower of the Night Shift',
  concept: 'Blue team & SOC: IDS/IPS, Snort/Suricata rules, triage, detection engineering, honeypots, patching',
  designer: 'Guild of the Monsoon',
  theme: 'dark',
  size: [60, 64],
  start: [0, 28],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Watchtower. Night shift. From up here the guardians watch every garden, gate and road of the High Net.' },
    { s: 'Ānvi', t: 'This is a SOC, a Security Operations Centre: people, tools and routines that watch, judge and respond, all night long.' },
    { s: 'Ānvi', t: 'Captain Dhruva runs the watch. Be useful, be quick, and do not touch the captain\'s tea.' }
  ],
  outro: [
    { s: 'Dhruva', t: 'Rules written, alerts triaged, decoys set, patches planned. That is a good shift, {name}. Cup eleven. Earned.' },
    { s: 'Ila', t: 'I closed my queue! Almost. I closed most of my queue.' },
    { s: 'Ānvi', t: 'You can see attacks now. Next, the Oracle\'s Loom will show you WHO is behind them. Something about Chhāyā troubles me.' }
  ],
  entities: [
    // ---------- the watch hall ----------
    { type: 'wall', from: [-30, 24], to: [-5, 24], h: 2.5 },
    { type: 'wall', from: [5, 24], to: [30, 24], h: 2.5 },
    { type: 'wall', from: [-30, -22], to: [-4, -22], h: 2.5 },
    { type: 'wall', from: [4, -22], to: [30, -22], h: 2.5 },
    { type: 'wall', from: [-30, 0], to: [-12, 0], h: 1.5 },
    { type: 'wall', from: [12, 0], to: [30, 0], h: 1.5 },

    // ---------- people ----------
    { type: 'npc', id: 'dhruva', model: 'guard', label: 'Captain Dhruva', x: -6, z: 20,
      talk: [
        { s: 'Dhruva', t: 'Dhruva, captain of the watch. The web-keeper below is my cousin: our family names every child for the pole star. Cup nine.' },
        { if: 'l22_offbook',
          then: [{ s: 'Dhruva', t: 'Odd thing. Some nights ago, someone scanned the valley clinic, 10.99.x.x, from the ridge. We logged it. Hm.' }],
          else: [{ s: 'Dhruva', t: 'We saw scans from the ridge last week. Inside the writ, and the writ was filed with us. Tidy work.' }] },
        { if: 'l21_phished',
          then: [{ s: 'Dhruva', t: 'Also: a masked host tried your OLD seal-word at the gate. Good thing you changed it.' }] },
        { s: 'Dhruva', t: 'Logs are only noise until someone writes a rule that turns them into an alarm. Tonight that someone is you.' }
      ],
      again: [{ s: 'Dhruva', t: 'Detect, triage, respond, improve. Then more tea. That is the whole job.' }] },

    { type: 'npc', id: 'ila', model: 'scribe', label: 'Ila, Tier 1 Analyst', x: 16, z: -5,
      talk: [
        { s: 'Ila', t: 'Hi! Ila, Tier 1, named for my grandmother in the Tower of Seven Floors. 400 alerts tonight, and 390 came from ONE rule.' },
        { s: 'Ila', t: 'It shouts "brute force!" every time the backup host logs in. Every night. At 02:00. I dream about it.' },
        { choice: { prompt: 'Ila\'s queue is drowning in one noisy rule. What do you do?', options: [
          { text: 'Mute the rule tonight so Ila can breathe', harmony: 1, vigilance: -1, set: { l25_rule_muted: true },
            reply: [
              { s: 'Ila', t: 'Oh, the silence! Thank you!' },
              { s: 'Ānvi', t: 'Kind, and now a real brute force would also be silent. Alert fatigue tempts every SOC into blind spots.' }
            ] },
          { text: 'Keep it loud; we triage all 400 together', vigilance: 1, harmony: -1, set: { l25_triaged_all: true },
            reply: [
              { s: 'Ila', t: 'All four hundred? Together? ...Okay. Okay! I will get more tea.' },
              { s: 'Ānvi', t: 'Thorough, and nobody can do this every night. Burned-out analysts miss things too.' }
            ] },
          { text: 'Tune it: threshold, and exclude the backup host', vigilance: 1, seeds: -1, set: { l25_tuned_rule: true },
            reply: [
              { s: 'Ila', t: 'You spent a whole lotus seed of time on it, but... ten alerts! Ten REAL alerts!' },
              { s: 'Ānvi', t: 'That is detection engineering: tune with care, document the exclusion, and test that real attacks still fire.' }
            ] }
        ] } }
      ],
      again: [
        { if: 'l25_tuned_rule', then: [{ s: 'Ila', t: 'Ten alerts, ten stories. I like this job again.' }],
          else: [{ s: 'Ila', t: 'Bring me the Sigma scroll when you find it? Write once, run on any SIEM, they say.' }] }
      ] },

    { type: 'npc', id: 'gopala', model: 'fisher', label: 'Old Gopāla, Decoy-Keeper', x: -20, z: -7,
      talk: [
        { s: 'Gopāla', t: 'Shh, I am talking to my goats. They are not real goats. They are decoys. Do not tell them.' },
        { s: 'Gopāla', t: 'No honest shepherd ever visits my fake pen. So anyone who touches it is a wolf. Simple. Beautiful.' },
        { s: 'Gopāla', t: 'Real watchers call these honeypots. Cowrie pretends to be an SSH server, T-Pot bundles many, Canary tokens hide in files.' },
        { s: 'Gopāla', t: 'Light my four decoy lamps around the pen. Then the trap is set.' }
      ],
      again: [{ s: 'Gopāla', t: 'A honeypot has no real users. Every touch is a lead. Except mine, I am allowed.' }] },

    // ---------- trial 1: SOC tiers ----------
    { type: 'station', id: 'tiers', model: 'bell', label: 'Bell of the Watch', x: 0, z: 14,
      objective: 'Learn who does what on the watch',
      teach: [
        { t: 'A SOC works in tiers. Tier 1 triages alerts. Tier 2 investigates real incidents. Tier 3 hunts threats and builds detections.',
          d: { type: 'net', nodes: [{ id: 'a', label: 'Alerts', x: 10, y: 50, kind: 'server' }, { id: 't1', label: 'Tier 1', x: 37, y: 50, kind: 'pc' }, { id: 't2', label: 'Tier 2', x: 63, y: 50, kind: 'pc' }, { id: 't3', label: 'Tier 3', x: 90, y: 50, kind: 'pc' }],
            links: [['a', 't1', 'triage'], ['t1', 't2', 'escalate'], ['t2', 't3', 'deep dive']], pulse: ['a', 't1', 't2', 't3'] } },
        { t: 'Alerts flow in from the SIEM (Splunk, Sentinel, Elastic) and EDR. Each tier closes what it can and escalates the rest.' }
      ],
      challenge: { kind: 'match', q: 'Match each role on the watch to its job.',
        pairs: [['Tier 1 analyst', 'Triages alerts, closes noise, escalates'], ['Tier 2 analyst', 'Investigates confirmed incidents in depth'], ['Tier 3 / threat hunter', 'Hunts hidden threats, analyses malware'],
          ['Detection engineer', 'Writes, tests and tunes detection rules'], ['SOC manager', 'Runs shifts, metrics, reports to leaders']],
        hint: 'The higher the tier, the deeper and rarer the work.',
        why: 'Tiers let the many alerts get a fast first look while rare, hard cases reach the deepest experts. Dhruva is the manager; Ila is Tier 1.' },
      learn: { title: 'The SOC', text: 'A Security Operations Centre watches 24/7. Tier 1: triage. Tier 2: incident investigation. Tier 3: hunting, malware analysis. Plus detection engineers and a manager. Tools: SIEM, EDR, IDS, ticketing.' } },

    // ---------- trial 2: IDS vs IPS ----------
    { type: 'station', id: 'idsips', model: 'switch', label: 'The Listening Post', x: -18, z: 11,
      objective: 'Tell a watcher from a blocker',
      teach: [
        { t: 'An IDS (Intrusion Detection System) watches a COPY of traffic, from a SPAN port or a network TAP, and raises alerts. It cannot stop packets.' },
        { t: 'An IPS (Intrusion Prevention System) sits INLINE, in the path, and can drop bad packets. More power, and a bad rule can block real users.',
          d: { type: 'net', nodes: [{ id: 'w', label: 'Internet', x: 8, y: 30, kind: 'cloud' }, { id: 'p', label: 'IPS (inline)', x: 40, y: 30, kind: 'firewall' }, { id: 's', label: 'Switch', x: 70, y: 30, kind: 'switch' },
            { id: 'h', label: 'Servers', x: 94, y: 30, kind: 'server' }, { id: 'i', label: 'IDS (copy)', x: 70, y: 80, kind: 'pc' }],
            links: [['w', 'p'], ['p', 's'], ['s', 'h'], ['s', 'i', 'SPAN copy']], pulse: ['w', 'p', 's', 'h'] } },
        { t: 'Snort and Suricata can run as either. Zeek is a network monitor that writes rich logs (conn, dns, http) rather than alerts.' }
      ],
      challenge: { kind: 'choice', q: 'Your sensor gets traffic from a SPAN port, a copy. It spots an attack in progress. What can the sensor itself do?',
        options: ['Only alert: it is an out-of-band IDS', 'Drop the attack packets inline', 'Reboot the attacker', 'Nothing: SPAN copies are encrypted'],
        answer: 0,
        hint: 'A copy of a packet is not the packet. Can you stop a letter by tearing up its photocopy?',
        why: 'Out of band = detect and alert. To block, put an IPS inline, or have the alert trigger a firewall or EDR action.' },
      learn: { title: 'IDS vs IPS', text: 'IDS: passive, watches a copy (SPAN/TAP), alerts. IPS: inline, can drop traffic, so it must be tuned carefully. Snort and Suricata do both; Zeek writes detailed network logs for hunting.' } },

    // ---------- trial 3: a Snort/Suricata rule ----------
    { type: 'station', id: 'snort', model: 'terminal', label: 'Rule-Smith\'s Desk', x: 18, z: 11,
      objective: 'Forge a Snort rule for the SSH gate',
      teach: [
        { t: 'A Snort/Suricata rule = an ACTION, a HEADER (protocol, source, arrow, destination) and OPTIONS in brackets.',
          d: { type: 'table', rows: [['Part', 'Example'], ['Action', 'alert'], ['Header', 'tcp $EXTERNAL_NET any -> $HOME_NET 22'], ['Options', '(msg:"SSH knock"; sid:1000001; rev:1;)']] } },
        { t: 'msg is the alert text, sid is the rule\'s unique ID (local rules use 1,000,000 and up), rev is its version. content:"..." matches bytes.' },
        { t: 'Thresholds stop noise: detection_filter:track by_src, count 5, seconds 60; fires only after 5 tries in 60 seconds from one source.' }
      ],
      challenge: { kind: 'fields', q: 'Forge an IDS rule that raises an alarm on outside connections to the SSH gate.',
        fields: [
          { label: 'Action', options: ['alert', 'drop', 'pass'], answer: 0 },
          { label: 'Protocol', options: ['tcp', 'udp', 'icmp'], answer: 0 },
          { label: 'Destination port', options: ['22', '53', '3389'], answer: 0 },
          { label: 'Rule sid (a local rule)', options: ['1000001', '1', '42'], answer: 0 }
        ],
        hint: 'SSH rides TCP port 22. An IDS raises alarms; it does not drop. Local sids start at 1,000,000.',
        why: 'alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (msg:"SSH knock"; sid:1000001; rev:1;). drop only works on an inline IPS; pass silences matches.' },
      learn: { title: 'Snort / Suricata rules', text: 'action proto src sport -> dst dport (options). Example: alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (msg:"SSH"; sid:1000001; rev:1;). Options: msg, content, flow, detection_filter, sid, rev. Suricata reads the same format.' } },

    // ---------- trial 4: triage ----------
    { type: 'station', id: 'triage', model: 'shelf', label: 'Ila\'s Alert Shelf', x: 10, z: -16,
      objective: 'Triage the night\'s alerts',
      teach: [
        { t: 'Every alert gets a verdict. True positive: alert, and it was real. False positive: alert, but harmless. False negative: real attack, no alert.',
          d: { type: 'table', rows: [['', 'Attack happened', 'No attack'], ['Alert fired', 'True positive', 'False positive'], ['No alert', 'False negative', 'True negative']] } },
        { t: 'False positives waste time and cause alert fatigue. False negatives are worse: the attacker walks by unseen. Tuning trades one for the other.' }
      ],
      challenge: { kind: 'sort', q: 'Give each of tonight\'s events its verdict.',
        buckets: ['True positive', 'False positive', 'False negative', 'True negative'],
        items: [['Alert: brute force from 203.0.113.9, it was real', 0], ['Alert: "malware" on the backup job, harmless', 1], ['No alert, but an intruder got in', 2],
          ['No alert on a quiet, normal night', 3], ['Alert: phishing click, user confirms it', 0], ['Alert: "impossible travel", user was on VPN', 1]],
        hint: 'First ask: did an alert fire? Then: was there really an attack?',
        why: 'True/false says whether the verdict was right; positive/negative says whether an alert fired. The FN is the one that ends careers: hunt for those.' },
      learn: { title: 'Alert triage', text: 'TP: alert + real attack. FP: alert, no attack. FN: attack, no alert. TN: no alert, no attack. Triage = decide fast, document why, escalate real ones. Baselines (what normal looks like, learned by UEBA tools) make anomalies stand out.' } },

    // ---------- trial 5: honeypot ring (beacons) ----------
    { type: 'beacons', id: 'decoys', label: 'Gopāla\'s Decoy Lamps', points: [[-25, -14], [-20, -19], [-15, -14], [-20, -10.5]],
      shape: 'ring', ordered: false,
      prompt: 'Light all four decoy lamps to close the honeypot ring around the fake pen.',
      objective: 'Set the honeypot ring',
      learn: { title: 'Honeypots & deception', text: 'A honeypot is a fake system with no real users, so any touch is suspicious. Examples: Cowrie (fake SSH), T-Pot (many honeypots), canary tokens (fake files or keys that alert when used). Cheap, high-signal alerts.' } },

    // ---------- trial 6: Sigma scroll (courier) ----------
    { type: 'courier', id: 'sigma', model: 'scroll', label: 'Sigma scroll', x: -5, z: 5,
      objective: 'Carry the Sigma rule to Ila', item: 'Sigma rule scroll', to: 'ila',
      learn: { title: 'Sigma & detection engineering', text: 'Sigma is a vendor-neutral YAML format for log detections. Tools like sigma-cli (pySigma) convert one rule into Splunk SPL, Elastic queries or Sentinel KQL. Detection engineering: write, test, tune, version and retire rules.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'pcap_tag', model: 'crystal', label: 'Humming crystal', x: 27, z: -3, hidden: 'echo',
      title: 'Sensor crystal recording', text: 'Repeated knocks: 203.0.113.9 → our mail gate on TCP port 25 (SMTP). Every payload contains the bytes "VRITRA".' },
    { type: 'clue', id: 'baseline', model: 'scroll', label: 'Logins chart', x: 5, z: 3,
      title: 'Logins per hour', text: 'Normal nights: 30–50 logins per hour. Tonight: 01:00 = 44 · 02:00 = 41 · 03:00 = 412 · 04:00 = 38' },
    { type: 'clue', id: 'sshd_audit', model: 'scroll', label: 'Faint audit sheet', x: -27, z: 20, hidden: 'sight',
      title: 'Audit of the tower\'s SSH config', text: 'sshd_config lines: PermitRootLogin yes · PermitEmptyPasswords yes · MaxAuthTries 4 · X11Forwarding no' },

    // ---------- hazards: alert storms ----------
    { type: 'hazard', id: 'storm1', kind: 'noise', path: [[-26, 6], [-8, 6]], speed: 3.5, radius: 1 },
    { type: 'hazard', id: 'storm2', kind: 'noise', path: [[8, 6], [26, 6]], speed: 3.5, radius: 1 },
    { type: 'hazard', id: 'flood2', kind: 'flood', path: [[0, -6], [0, -19]], speed: 3, radius: 1.1 },
    { type: 'hazard', id: 'coil3', kind: 'serpent', path: [[-12, -26], [12, -26]], speed: 2.2, radius: 1.4, chase: 5 },

    // ---------- deco ----------
    { type: 'deco', model: 'tower', x: 0, z: -9, scale: 1.2 },
    { type: 'deco', model: 'lamp', x: -6, z: 27 }, { type: 'deco', model: 'lamp', x: 6, z: 27 },
    { type: 'deco', model: 'banner', x: -9, z: 22.5 }, { type: 'deco', model: 'banner', x: 9, z: 22.5 },
    { type: 'deco', model: 'terminal', x: -14, z: 18 }, { type: 'deco', model: 'terminal', x: 14, z: 18 },
    { type: 'deco', model: 'server', x: -24, z: 15 }, { type: 'deco', model: 'server', x: -24, z: 10 },
    { type: 'deco', model: 'server', x: 24, z: 15 }, { type: 'deco', model: 'server', x: 24, z: 10 },
    { type: 'deco', model: 'antenna', x: -12, z: 14 }, { type: 'deco', model: 'antenna', x: 12, z: 15 },
    { type: 'deco', model: 'drum', x: 4, z: 18 }, { type: 'deco', model: 'pot', x: -2, z: 18 },
    { type: 'deco', model: 'fence', x: -27, z: -18 }, { type: 'deco', model: 'fence', x: -13, z: -18 },
    { type: 'deco', model: 'hut', x: -26, z: -4 }, { type: 'deco', model: 'rock', x: -12, z: -6 },
    { type: 'deco', model: 'bookstack', x: 22, z: -9 }, { type: 'deco', model: 'shelf', x: 26, z: -14 },
    { type: 'deco', model: 'lamp', x: 20, z: -18 }, { type: 'deco', model: 'lamp', x: -8, z: -19 },
    { type: 'deco', model: 'flag', x: -6, z: -24 }, { type: 'deco', model: 'flag', x: 6, z: -24 },
    { type: 'deco', model: 'statue', x: -16, z: -27 }, { type: 'deco', model: 'statue', x: 16, z: -27 },
    { type: 'deco', model: 'bell', x: -26, z: 27 }, { type: 'deco', model: 'bell', x: 26, z: 27 }
  ],
  vault: {
    x: 0, z: -28, title: 'The Lamp of the Watch',
    intro: [{ s: 'Ānvi', t: 'The great lamp lights only for a watcher who can write a rule, spot an anomaly, plan a patch and harden a host.' }],
    locks: [
      { name: 'The Rule Lock', clues: ['pcap_tag'],
        challenge: { kind: 'input', q: 'Finish the rule from the humming crystal (Echo finds it east): alert tcp 203.0.113.9 any -> $HOME_NET ___ (content:"VRITRA"; sid:1000002;). Which port?',
          answers: ['25', 'tcp/25', '25/tcp', 'port 25'], placeholder: 'a port number',
          hint: 'Your satchel says which service the knocks target. Which port does SMTP use?',
          why: 'SMTP is TCP 25. The rule pairs WHERE (header) with WHAT (content) so it fires on Vritra\'s mail knocks and nothing else.' } },
      { name: 'The Baseline Lock', clues: ['baseline'],
        challenge: { kind: 'choice', q: 'Read the logins chart from your satchel. Which hour breaks the baseline, and what does Tier 1 do?',
          options: ['03:00: open a ticket and investigate', '02:00: it is slightly low, escalate', 'None: logins always vary', '04:00: block every user'],
          answer: 0,
          hint: 'Normal is 30–50. Look for the number that is ten times bigger.',
          why: '412 against a normal 30–50 is an anomaly: maybe spraying, maybe a broken job. Anomalies are leads, not verdicts, so investigate.' } },
      { name: 'The Patch Lock',
        challenge: { kind: 'order', q: 'Run the watch\'s patch cycle in the right order.',
          items: ['Inventory every asset', 'Scan for vulnerabilities', 'Prioritise: CVSS + known exploited (KEV)', 'Test the patch in staging', 'Deploy in the maintenance window', 'Rescan to verify the fix'],
          hint: 'You cannot patch what you do not know you own.',
          why: 'Vulnerability management is a loop: know your assets, find flaws, rank them, test, deploy, verify, repeat every cycle.' } },
      { name: 'The Hardening Lock', clues: ['sshd_audit'],
        challenge: { kind: 'choice', q: 'The tower\'s SSH config (Cipher Sight finds the sheet). Which lines fail a CIS-benchmark hardening check?',
          options: ['PermitRootLogin yes and PermitEmptyPasswords yes', 'MaxAuthTries 4 and X11Forwarding no', 'All four lines', 'None: SSH is always safe'],
          answer: 0,
          hint: 'Would you let anyone log in as the all-powerful root? With no password at all?',
          why: 'CIS benchmarks say: no direct root login, no empty passwords. MaxAuthTries 4 and X11Forwarding no already pass. Tools like CIS-CAT or OpenSCAP check this.' } }
    ]
  }
});
