GAME.registerLevel({
  id: 24,
  title: 'The Plague Gardens',
  realm: 'The Plague Gardens of the High Net',
  concept: 'Endpoint security: AV vs EDR, hashes, file signatures, YARA, sandboxes, persistence',
  designer: 'Guild of the Monsoon',
  theme: 'light',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Plague Gardens. Every plant here is an endpoint: a laptop, a server, a phone. Some are wilting.' },
    { s: 'Ānvi', t: 'Vritra sowed a strange seed. Your job today is the gardener\'s: spot the sick plant, study the seed, stop the spread.' },
    { s: 'Ānvi', t: 'And never, ever study a plague seed in the open garden. That is what glasshouses are for.' }
  ],
  outro: [
    { s: 'Mālinī', t: 'BASIL-07 is green again. So are the others. Every one of them, by name. Thank you, {name}.' },
    { s: 'Bhiṣaj', t: 'Hash, strings, sandbox, rule. Now every garden in the Net can recognise that seed. Sniff. Delightful.' },
    { s: 'Ānvi', t: 'Gardens heal one plant at a time. Watchtowers see all of them at once. Up you go, to the Watchtower.' }
  ],
  entities: [
    // ---------- garden plots (fences as low walls) ----------
    { type: 'wall', from: [-28, 18], to: [-10, 18], h: 1 },
    { type: 'wall', from: [10, 18], to: [28, 18], h: 1 },
    { type: 'wall', from: [-28, -10], to: [-6, -10], h: 1 },
    { type: 'wall', from: [6, -10], to: [28, -10], h: 1 },
    { type: 'wall', from: [-28, -21], to: [-4, -21], h: 1 },
    { type: 'wall', from: [4, -21], to: [28, -21], h: 1 },
    { type: 'wall', from: [14, 4], to: [26, 4], h: 2 },
    { type: 'wall', from: [26, 4], to: [26, -8], h: 2 },
    { type: 'wall', from: [14, -8], to: [26, -8], h: 2 },

    // ---------- people ----------
    { type: 'npc', id: 'malini', model: 'elder', label: 'Mālinī, Head Gardener', x: -6, z: 22,
      talk: [
        { s: 'Mālinī', t: 'Welcome, messenger. I name every plant in this garden. That one is BASIL-07. It is coughing.' },
        { s: 'Mālinī', t: 'BASIL-07 is the clinic\'s only appointment host. The plague seed is inside it, and it is reaching for its neighbours.' },
        { s: 'Mālinī', t: 'Our EDR can wall it off from the network with one click. But then the clinic cannot book anyone today.' },
        { choice: { prompt: 'Isolate BASIL-07 now, or keep it running for the clinic?', options: [
          { text: 'Isolate it now, the clinic waits a day', vigilance: 1, harmony: -1, set: { l24_isolated_now: true },
            reply: [
              { s: 'Mālinī', t: 'Done. The seed is alone in the dark. The clinic queue is... long. And loud.' },
              { s: 'Ānvi', t: 'Containment first is the textbook call. The cost lands on real people, so say sorry and explain why.' }
            ] },
          { text: 'Keep it running and watch it closely', harmony: 1, vigilance: -1, set: { l24_kept_running: true },
            reply: [
              { s: 'Mālinī', t: 'The clinic is grateful. Oh. ROSE-02 just started coughing too.' },
              { s: 'Ānvi', t: 'Every hour an infected host stays connected, the plague can spread. Kind today can be costly tomorrow.' }
            ] },
          { text: 'Isolate it, and move the clinic to paper for a day', vigilance: 1, seeds: -1, set: { l24_paper_backup: true },
            reply: [
              { s: 'Mālinī', t: 'Paper ledgers! You cost me my last lotus seed in ink, but the clinic keeps booking.' },
              { s: 'Ānvi', t: 'A manual fallback is business continuity in action. Plan it BEFORE the plague, next time.' }
            ] }
        ] } }
      ],
      again: [
        { if: 'l24_kept_running', then: [{ s: 'Mālinī', t: 'Two plants coughing now. Hurry, {name}.' }],
          else: [{ s: 'Mālinī', t: 'BASIL-07 rests behind its wall. Go find out what the seed is.' }] }
      ] },

    { type: 'npc', id: 'tota', model: 'child', label: 'Tota, Apprentice', x: 9, z: 22,
      talk: [
        { s: 'Tota', t: 'I found a shiny seed called invoice.pdf.exe! Two endings! Can I plant it on the shared laptop and see what grows?' },
        { s: 'Ānvi', t: 'No, Tota. ".pdf.exe" is a trick: Windows hides known extensions, so you would only see "invoice.pdf".' },
        { s: 'Tota', t: 'Then where DO we see what it does?' },
        { s: 'Ānvi', t: 'In Bhiṣaj\'s glasshouse: a sandbox. A throwaway machine where the seed can grow and harm nothing.' }
      ],
      again: [{ s: 'Tota', t: 'Bhiṣaj sniffs every seed. I tried sniffing one. It smelled like dirt.' }] },

    { type: 'npc', id: 'bhisaj', model: 'scribe', label: 'Bhiṣaj, Seed-Reader', x: 20, z: -2,
      talk: [
        { s: 'Bhiṣaj', t: 'Sniff. Sniff. Ah, a messenger. I read seeds. Some I read cold, some I let grow under glass.' },
        { s: 'Bhiṣaj', t: 'Cold reading is STATIC analysis: hash it, read its strings, check its header and imports. It never runs.' },
        { s: 'Bhiṣaj', t: 'Growing it is DYNAMIC analysis: run it in a sandbox and watch every file, registry key and connection it touches.' },
        { s: 'Bhiṣaj', t: 'Sandboxes: Cuckoo, CAPE, ANY.RUN, Joe Sandbox. Bring me the seed jar from the west plot. Sealed, please.' },
        { give: 'bhisaj_note' }
      ],
      again: [{ s: 'Bhiṣaj', t: 'Static first, it is safe. Dynamic second, under glass. Never the other way round on a real plant.' }] },

    // ---------- trial 1: AV vs EDR ----------
    { type: 'station', id: 'edr', model: 'altar', label: 'Shrine of the Watchful Root', x: 0, z: 13,
      objective: 'Learn the garden\'s guardians (AV, EDR)',
      teach: [
        { t: 'Classic antivirus (AV) compares files with signatures of known malware: blind to brand-new seeds. Allow-listing flips it: only approved programs run.' },
        { t: 'EDR (Endpoint Detection & Response) records what happens on the host: processes, files, registry, network. It can kill a process or isolate the host.' },
        { t: 'XDR stretches that view across email, identity, cloud and network too. Names you will meet: Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne.' }
      ],
      challenge: { kind: 'match', q: 'Match each guardian to its job.',
        pairs: [['Signature AV', 'Blocks files matching known-bad fingerprints'], ['EDR', 'Records host activity, can isolate a host'], ['XDR', 'EDR plus email, identity and cloud signals'],
          ['Application allow-listing', 'Only approved programs may run at all'], ['Sandbox', 'Runs a sample in a safe throwaway machine']],
        hint: 'AV knows what is bad. Allow-listing knows what is good. EDR watches what happens.',
        why: 'Layers: AV stops the known, EDR catches the behaviour of the unknown, allow-listing (AppLocker, WDAC) stops anything not approved.' },
      learn: { title: 'AV, EDR & XDR', text: 'AV: signature matching of known files. EDR: records process, file, registry and network events, hunts, and contains (kill, isolate). XDR: adds email, identity, cloud. Allow-listing (AppLocker, WDAC) runs only approved apps.' } },

    // ---------- trial 2: hashes & reputation ----------
    { type: 'station', id: 'hashwell', model: 'well', label: 'Well of Fingerprints', x: -19, z: 6,
      objective: 'Fingerprint the seed safely',
      teach: [
        { t: 'A hash is a file\'s fingerprint. Change one byte and the SHA-256 changes completely. Same hash = same file, everywhere.',
          d: { type: 'table', rows: [['Command', 'Gives'], ['sha256sum seed.exe', 'Linux SHA-256'], ['Get-FileHash seed.exe', 'PowerShell (SHA256 by default)'], ['certutil -hashfile seed.exe SHA256', 'Windows CMD']] } },
        { t: 'Reputation services like VirusTotal tell you if dozens of AV engines already know a hash. Searching a hash shares nothing new.' },
        { t: 'Uploading the FILE is different: uploaded samples can be shared with researchers, so never upload a client\'s private documents.' }
      ],
      challenge: { kind: 'choice', q: 'The seed came from a client\'s confidential project folder. What is the safest first step with VirusTotal?',
        options: ['Search for its SHA-256 hash', 'Upload the file, it is quicker', 'Rename it so its hash changes', 'Email it to a friend to test'],
        answer: 0,
        hint: 'Which option shares the least?',
        why: 'Hash lookups reveal nothing new. If nobody knows the hash, analyse it in your own sandbox. Renaming never changes a hash: only content does.' },
      learn: { title: 'Hashes & reputation', text: 'SHA-256 fingerprints a file: identical content, identical hash. Look hashes up on VirusTotal or in your EDR before uploading. Uploads can be shared. Hashes are great IOCs, but attackers change one byte to dodge them.' },
      give: 'vt_scroll' },

    // ---------- trial 3: magic bytes (pads) ----------
    { type: 'pads', id: 'mz', label: 'Plates of the Seed\'s Shell', x: 0, z: 0, values: [128, 64, 32, 16, 8, 4, 2, 1], target: 77,
      prompt: 'Every Windows .exe starts with "MZ" = bytes 0x4D 0x5A. Light the first byte, 0x4D, in bits.',
      objective: 'Write the seed\'s first byte (0x4D)',
      learn: { title: 'File signatures (magic bytes)', text: 'Files reveal their real type in their first bytes, whatever their name says. Windows PE: 4D 5A ("MZ"). PDF: 25 50 44 46 ("%PDF"). ZIP: 50 4B 03 04. Linux ELF: 7F 45 4C 46. Tools: file, a hex editor.' } },
    { type: 'sign', id: 'hex_sign', model: 'banner', label: 'Gardener\'s hex chart', x: -13, z: -4,
      text: 'Hex to bits: each hex digit is 4 bits. 4 = 0100, D = 1101. So 0x4D = 0100 1101 = 64 + 8 + 4 + 1.' },

    // ---------- trial 4: carry the sample to the sandbox (courier) ----------
    { type: 'courier', id: 'seed_jar', model: 'pot', label: 'Sealed seed jar', x: -22, z: -5,
      objective: 'Carry the sealed seed to the glasshouse', item: 'Sealed seed jar', to: 'bhisaj',
      learn: { title: 'Static vs dynamic analysis', text: 'Static: inspect without running (hash, strings, PE header, imports, packer like UPX, entropy). Dynamic: run it in an isolated sandbox and record files, registry, processes and network calls. Never on a real host.' } },

    // ---------- trial 5: YARA ----------
    { type: 'station', id: 'yara', model: 'loom', label: 'Loom of Patterns (YARA)', x: 9, z: -15,
      objective: 'Weave a YARA rule for the seed',
      teach: [
        { t: 'YARA rules describe malware by patterns: text or byte strings plus a condition. Hunters run them over files, memory and whole disks.' },
        { t: 'A rule has a name, strings and a condition. This one means: starts with MZ AND contains the coil string.',
          d: { type: 'table', rows: [['rule Plague_Seed {'], ['  strings: $mz = { 4D 5A }'], ['           $a = "VRITRA_COIL"'], ['  condition: $mz at 0 and $a'], ['}']] } },
        { t: 'Good rules pick strings unique to the family. "Windows" matches every file in the garden. That is a false-positive machine.' }
      ],
      challenge: { kind: 'fields', q: 'Weave a rule that catches the seed and nothing else.',
        fields: [
          { label: 'Text string', options: ['$a = "VRITRA_COIL"', '$a = "Windows"', '$a = "the"'], answer: 0 },
          { label: 'Header bytes', options: ['$mz = { 4D 5A }', '$mz = { 7F 45 4C 46 }', '$mz = { 25 50 44 46 }'], answer: 0 },
          { label: 'Condition', options: ['$mz at 0 and $a', '$a or true', 'filesize > 0'], answer: 0 }
        ],
        hint: 'The seed is a Windows .exe, and its strings include something only Vritra would write.',
        why: '$mz at 0 says "a Windows executable", $a says "this family". Both together keep false positives near zero.' },
      learn: { title: 'YARA', text: 'YARA = pattern rules for malware: rule name, strings (text, hex like { 4D 5A }, regex) and a condition ($mz at 0 and $a). Used in EDRs, sandboxes, VirusTotal hunting and incident response. Unique strings beat common ones.' } },

    // ---------- trial 6: persistence & Sysinternals ----------
    { type: 'station', id: 'autoruns', model: 'terminal', label: 'Root-Finder\'s Lens', x: -12, z: -15,
      objective: 'Find where the plague takes root',
      teach: [
        { t: 'Malware wants to survive a reboot: persistence. Classic roots: Run registry keys, scheduled tasks, services, the Startup folder, WMI subscriptions.' },
        { t: 'Sysinternals: Autoruns lists everything that starts automatically, Process Explorer shows the process tree and signatures, Procmon records live activity.' }
      ],
      challenge: { kind: 'choice', q: 'Autoruns on BASIL-07 shows these Run-key entries. Which one is the plague\'s root?',
        d: { type: 'table', rows: [['Entry', 'Publisher', 'Path'], ['SecurityHealth', 'Microsoft (verified)', 'C:\\Windows\\System32\\'], ['OneDrive', 'Microsoft (verified)', 'C:\\Program Files\\...'], ['svch0st', '(not verified)', 'C:\\Users\\Public\\svch0st.exe']] },
        options: ['SecurityHealth', 'OneDrive', 'svch0st', 'None of them'],
        answer: 2,
        hint: 'Look for a misspelled system name, no verified signature, and an odd folder.',
        why: 'svch0st (a zero, not o) mimics svchost.exe, is unsigned and lives in C:\\Users\\Public. Real svchost.exe lives in System32 and is signed by Microsoft.' },
      learn: { title: 'Persistence & Sysinternals', text: 'Persistence spots: HKCU/HKLM ...\\CurrentVersion\\Run keys, scheduled tasks, services, Startup folder, WMI. Sysinternals: Autoruns (what starts), Process Explorer (process tree, signatures), Procmon (live file/registry activity).' } },

    // ---------- clues ----------
    { type: 'clue', id: 'bhisaj_note', virtual: true, title: 'Bhiṣaj\'s cheat leaf', text: 'Static = never run it: hash, strings, header, imports. Dynamic = run it under glass: watch files, registry, processes, network.' },
    { type: 'clue', id: 'vt_scroll', virtual: true, title: 'Reputation ledger', text: 'Hash a41f…c9 → 0/72 engines (clean, signed updater) · Hash 7c2e…b0 → 61/72 engines: "Trojan.Coil" · Hash e90d…44 → 0/72 (Tota\'s drawing program)' },
    { type: 'clue', id: 'seed_hash', model: 'pot', label: 'Wilted pot', x: 26, z: 13, hidden: 'echo',
      title: 'Tag on the wilted pot', text: 'Plot 7, BASIL-07: seed file svch0st.exe · SHA-256 begins 7c2e and ends b0' },
    { type: 'clue', id: 'seed_strings', model: 'scroll', label: 'Ink-faded leaf', x: -27, z: -18, hidden: 'sight',
      title: 'Strings from the new seed', text: 'strings svch0st.exe shows: "MZ" ... "VRITRA_COIL_v2" ... "beacon.coil.example" ... "Software\\Microsoft\\Windows\\CurrentVersion\\Run"' },
    { type: 'clue', id: 'root_tag', model: 'scroll', label: 'Root tag', x: 24, z: -16,
      title: 'Gardener\'s root tag', text: 'BASIL-07 regrows the seed at every boot from TWO roots: a Run key and a scheduled task named "CoilUpdater".' },

    // ---------- hazards: worms spreading between plots ----------
    { type: 'hazard', id: 'worm_a', kind: 'worm', path: [[-26, 10], [-8, 10]], speed: 3, radius: 0.9 },
    { type: 'hazard', id: 'worm_b', kind: 'worm', path: [[8, 10], [26, 10]], speed: 3, radius: 0.9, chase: 5 },
    { type: 'hazard', id: 'worm_c', kind: 'worm', path: [[-4, -7], [-4, 7]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'spore', kind: 'noise', path: [[-20, -24], [20, -24]], speed: 3, radius: 1 },

    // ---------- deco ----------
    { type: 'deco', model: 'tree', x: -14, z: 24 }, { type: 'deco', model: 'tree', x: 14, z: 25 }, { type: 'deco', model: 'palm', x: -24, z: 24 },
    { type: 'deco', model: 'palm', x: 24, z: 24 }, { type: 'deco', model: 'pot', x: -3, z: 18 }, { type: 'deco', model: 'pot', x: 3, z: 18 },
    { type: 'deco', model: 'tree', x: -26, z: 14 }, { type: 'deco', model: 'tree', x: -10, z: 14 }, { type: 'deco', model: 'tree', x: 26, z: 15 },
    { type: 'deco', model: 'pot', x: 11, z: 14 }, { type: 'deco', model: 'pot', x: 16, z: 15 }, { type: 'deco', model: 'well', x: 8, z: 6 },
    { type: 'deco', model: 'tree', x: -27, z: 2 }, { type: 'deco', model: 'cart', x: -26, z: -4 }, { type: 'deco', model: 'fence', x: -16, z: -2 },
    { type: 'deco', model: 'pot', x: 16, z: 2 }, { type: 'deco', model: 'pot', x: 24, z: 2 }, { type: 'deco', model: 'crystal', x: 23, z: -6 },
    { type: 'deco', model: 'pot', x: 16, z: -6 }, { type: 'deco', model: 'tree', x: 28, z: -2 }, { type: 'deco', model: 'tree', x: -2, z: -13 },
    { type: 'deco', model: 'bookstack', x: -19, z: -13 }, { type: 'deco', model: 'tree', x: 18, z: -13 }, { type: 'deco', model: 'tree', x: -24, z: -13 },
    { type: 'deco', model: 'lamp', x: -5, z: -18 }, { type: 'deco', model: 'lamp', x: 5, z: -18 }, { type: 'deco', model: 'arch', x: -3, z: -23 },
    { type: 'deco', model: 'arch', x: 3, z: -23 }, { type: 'deco', model: 'statue', x: -9, z: -26 }, { type: 'deco', model: 'statue', x: 9, z: -26 },
    { type: 'deco', model: 'temple', x: -21, z: -26 }, { type: 'deco', model: 'temple', x: 21, z: -26 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Glasshouse Seal',
    intro: [{ s: 'Ānvi', t: 'The glasshouse seal asks the four questions every malware analyst answers. Your satchel holds the evidence.' }],
    locks: [
      { name: 'The Cold-or-Grown Lock', clues: ['bhisaj_note'],
        challenge: { kind: 'sort', q: 'Bhiṣaj\'s workbench. Which steps are static, which are dynamic?',
          buckets: ['Static (never runs)', 'Dynamic (runs in a sandbox)'],
          items: [['Compute its SHA-256', 0], ['Read its strings', 0], ['Check PE imports like CreateRemoteThread', 0], ['Watch which registry keys it writes', 1],
            ['Record the domains it calls out to', 1], ['Spot the UPX packer in its header', 0], ['See which child processes it spawns', 1]],
          hint: 'Ask: does the seed have to grow (run) for you to see this?',
          why: 'Static is safe and fast but packed seeds hide from it. Dynamic shows real behaviour but must run in isolation. Analysts use both.' } },
      { name: 'The Fingerprint Lock', clues: ['seed_hash', 'vt_scroll'],
        challenge: { kind: 'choice', q: 'Match the wilted pot\'s seed (Echo finds it in the east plot) with the reputation ledger. What is svch0st.exe?',
          options: ['A clean, signed updater (0/72)', 'Trojan.Coil (61/72 engines)', 'Tota\'s drawing program (0/72)', 'Unknown: no match'],
          answer: 1,
          hint: 'Compare the first four and last two characters of the hash.',
          why: 'Hash 7c2e…b0 is Trojan.Coil. Now the EDR can hunt that hash on every plant in the Net at once.' } },
      { name: 'The Pattern Lock', clues: ['seed_strings'],
        challenge: { kind: 'input', q: 'A NEW variant hides from the old rule. Type the unique string your updated YARA rule should hunt (Cipher Sight finds the leaf).',
          answers: ['VRITRA_COIL_v2', '"VRITRA_COIL_v2"'], placeholder: 'the unique string',
          hint: 'Not "MZ", not the Run key path: every program has those. Pick the one only Vritra would write.',
          why: 'Unique family strings make sharp rules. The C2 domain beacon.coil.example is a good IOC too: block it at DNS and the proxy.' } },
      { name: 'The Uprooting Lock', clues: ['root_tag'],
        challenge: { kind: 'order', q: 'Heal BASIL-07 for good. Put the gardener\'s steps in order.',
          items: ['Isolate the host with EDR', 'Collect the sample and its hash', 'Hunt that hash on every endpoint', 'Remove BOTH roots: Run key and task', 'Reimage or clean, then patch', 'Turn on allow-listing'],
          hint: 'Stop the spread first, prevent the return last. The root tag says there are two roots.',
          why: 'Contain, collect, scope, eradicate, recover, harden. Miss one root (the scheduled task!) and the seed regrows at the next boot.' } }
    ]
  }
});
