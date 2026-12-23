GAME.registerLevel({
  id: 23,
  title: 'The Breach Labyrinth',
  realm: 'The Breach Labyrinth beneath the Sky Fort',
  concept: 'Exploitation, the defender\'s way: OWASP Top 10, Burp Suite, sqlmap, Metasploit, password cracking, post-exploitation, the report',
  designer: 'Guild of the Monsoon (finished by the Director)',
  theme: 'dark',
  size: [64, 64],
  start: [0, 28],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Breach Labyrinth: the Sky Fort\'s web halls. The writ still holds: 10.20.0.0/24, 01:00 to 05:00, no DoS.' },
    { s: 'Ānvi', t: 'Today a tester proves that a weakness is real. Prove it once, gently, write it down, and help them fix it.' },
    { s: 'Ānvi', t: 'Every trick you see here, a defender must recognise in the logs. Learn both faces of the coin.' }
  ],
  outro: [
    { s: 'Dhruva', t: 'Prepared statements, a real access check, slow salted hashes. My halls have never felt so solid.' },
    { s: 'Kṣamā', t: 'And my sensors now know what your test looked like. Next time a real attacker tries it, we see them.' },
    { s: 'Ānvi', t: 'Hm. The gardens below just raised an alarm: a strange seed on a laptop. Real, this time. Down you go.' }
  ],
  entities: [
    // ---------- the labyrinth: four halls joined by gaps that zig-zag ----------
    { type: 'wall', from: [-32, 18], to: [18, 18], h: 2.4 },
    { type: 'wall', from: [-18, 4], to: [32, 4], h: 2.4 },
    { type: 'wall', from: [-32, -10], to: [18, -10], h: 2.4 },
    { type: 'wall', from: [-32, -22], to: [-4, -22], h: 2.4 },
    { type: 'wall', from: [4, -22], to: [32, -22], h: 2.4 },

    // ---------- people ----------
    { type: 'npc', id: 'dhruva', model: 'scribe', label: 'Dhruva, Web-Keeper', x: -8, z: 25,
      talk: [
        { s: 'Dhruva', t: 'You are the testers? I built these halls. Every door, every form. I am very proud and very nervous.' },
        { s: 'Dhruva', t: 'The login form takes your name and drops it straight into my question to the ledger. That is fine, yes?' },
        { s: 'Ānvi', t: 'Hold that thought, Dhruva. The Hall of Ten will explain why it is not fine.' }
      ],
      again: [
        { if: 'l23_silent_fix', then: [{ s: 'Dhruva', t: 'Someone changed my ledger code last night and left no note. I cannot trust my own halls now.' }],
          else: [{ s: 'Dhruva', t: 'Whatever you find, tell me plainly. I would rather blush now than weep later.' }] }
      ] },

    { type: 'npc', id: 'bhringa', model: 'guard', label: 'Bhṛṅga, Scout', x: 2, z: 11,
      talk: [
        { s: 'Bhṛṅga', t: 'PSST. Found it. The login hole opens straight into the fort\'s citizen ledger. Names, homes, everything!' },
        { s: 'Bhṛṅga', t: 'The writ says prove impact. So how much proof do we take? I vote ALL of it. For science.' },
        { choice: { prompt: 'The flaw reaches real people\'s data. How do you prove it?', options: [
          { text: 'Copy the whole ledger as proof', vigilance: -1, harmony: -1, set: { l23_took_data: true },
            reply: [
              { s: 'Bhṛṅga', t: 'Ooh, it is a big ledger.' },
              { s: 'Ānvi', t: 'Now a copy of every citizen\'s life sits on our slate. If we are breached, we leak them. Proof needs one row, not all.' }
            ] },
          { text: 'Show one masked row, then stop and report', vigilance: 1, harmony: 1, set: { l23_minimal_proof: true },
            reply: [
              { s: 'Bhṛṅga', t: 'One row, name masked. Boring! ...Also, fine. Very professional.' },
              { s: 'Ānvi', t: 'Minimal proof. The Council believes you, and nobody\'s secrets leave the fort.' }
            ] },
          { text: 'Quietly patch the hole yourself, tell nobody', harmony: 1, vigilance: -1, set: { l23_silent_fix: true },
            reply: [
              { s: 'Bhṛṅga', t: 'A secret good deed! Like a ghost carpenter.' },
              { s: 'Ānvi', t: 'Kind, but the writ lets us test, not change their systems. And they never learn the bug, so it comes back.' }
            ] }
        ] } }
      ],
      again: [
        { if: 'l23_minimal_proof', then: [{ s: 'Bhṛṅga', t: 'One masked row. I am telling everyone how restrained I was. LOUDLY.' }],
          else: [{ s: 'Bhṛṅga', t: 'Prove it, write it, leave. Ānvi says that a lot. I am starting to hear it in my sleep.' }] }
      ] },

    { type: 'npc', id: 'kshama', model: 'monk', label: 'Kṣamā of the Watch', x: 12, z: -16,
      talk: [
        { s: 'Kṣamā', t: 'I lead the fort\'s blue team. You attack, I watch. Together that is called purple teaming.' },
        { s: 'Kṣamā', t: 'Every test you run should leave a trace in my logs. If it does not, I have a blind spot. Tell me.' },
        { s: 'Kṣamā', t: 'Bring me your signed finding when you have one. A finding I can detect is worth twice as much.' }
      ],
      again: [
        { if: 'l23_took_data', then: [{ s: 'Kṣamā', t: 'My logs show a whole ledger leaving the fort. Your test looks exactly like a breach. Please, never again.' }],
          else: [{ s: 'Kṣamā', t: 'Red finds the hole, blue learns to see it, the builders close it. That is the whole dance.' }] }
      ] },

    // ---------- trial 1: the Hall of Ten (OWASP Top 10) ----------
    { type: 'station', id: 'owasp', model: 'terminal', label: 'The Hall of Ten', x: -20, z: 24,
      objective: 'Read the attacks hidden in the web logs',
      teach: [
        { t: 'OWASP, a free open community, publishes the Top 10: the most common ways web apps break. Testers check them; builders prevent them.',
          d: { type: 'table', rows: [['OWASP Top 10 (2021), some', 'In short'], ['A01 Broken access control', 'You reach what is not yours'], ['A03 Injection (SQLi, XSS)', 'Input becomes code'], ['A05 Misconfiguration', 'Defaults, debug, open settings'], ['A10 SSRF', 'Server fetches where you point it']] } },
        { t: 'Injection: the app glues your input into a command. A quote mark in a name field can change the ledger\'s question. That is SQL injection.' },
        { t: 'Defenders spot these in web logs: odd quotes, script tags, someone opening invoice 13 when they own invoice 12.' }
      ],
      challenge: { kind: 'match', q: 'Each log line is a known attack. Match it to its OWASP class.',
        pairs: [['?id=7\' OR \'1\'=\'1', 'Injection: SQL injection'], ['comment=<script>…</script>', 'Injection: cross-site scripting (XSS)'],
          ['user 12 opens /invoice/13 and it works', 'Broken access control (IDOR)'], ['?url=http://localhost/admin', 'Server-side request forgery (SSRF)'],
          ['Error page shows the full config file', 'Security misconfiguration']],
        hint: 'Quotes talk to databases. Script tags talk to browsers. A url= parameter makes the SERVER go fetching.',
        why: 'Five lines, five classic weaknesses. A WAF and a SIEM rule can flag each pattern, but only fixing the code closes the hole.' },
      learn: { title: 'OWASP Top 10', text: 'The OWASP Top 10 lists the most common web weaknesses: broken access control, injection (SQLi, XSS), misconfiguration, SSRF and more. Testers check each one; defenders log and alert on them; builders prevent them in code.' },
      give: 'web_log' },

    // ---------- trial 2: Burp Suite & sqlmap ----------
    { type: 'station', id: 'burp', model: 'mirror', label: 'The Mirror of Requests', x: 22, z: 12,
      objective: 'Learn the tester\'s web toolkit (Burp)',
      teach: [
        { t: 'Burp Suite sits between your browser and the site as a proxy. Every request pauses there so you can read it, change it, and send it on.',
          d: { type: 'net', nodes: [{ id: 'b', label: 'Browser', x: 12, y: 50, kind: 'pc' }, { id: 'p', label: 'Burp proxy', x: 50, y: 50, kind: 'attacker' }, { id: 's', label: 'Fort web', x: 88, y: 50, kind: 'server' }], links: [['b', 'p'], ['p', 's']], pulse: ['b', 'p', 's'] } },
        { t: 'OWASP ZAP is a free alternative. sqlmap automates testing one parameter for SQL injection. All of them are loud: only inside the writ.' },
        { t: 'Burp\'s tabs: Proxy pauses traffic, Repeater resends one edited request, Intruder sends many variations, Decoder unpacks Base64 or URL encoding.' }
      ],
      challenge: { kind: 'match', q: 'Match each part of the toolkit to its job.',
        pairs: [['Proxy', 'Pause and read each request in flight'], ['Repeater', 'Edit one request and resend it by hand'],
          ['Intruder', 'Send many variations of one request'], ['Decoder', 'Turn Base64 or URL encoding back into text'],
          ['sqlmap', 'Automate a SQL injection check on one parameter']],
        hint: 'Repeat = once, by hand. Intrude = many, automatic. Decode = un-scramble.',
        why: 'Testers read traffic in the proxy, try one idea in Repeater, then scale up carefully. Defenders see Intruder as a burst of near-identical requests.' },
      learn: { title: 'Burp Suite, ZAP & sqlmap', text: 'Burp Suite and OWASP ZAP are intercepting proxies: read, change and replay web requests (Proxy, Repeater, Intruder, Decoder). sqlmap automates SQL injection checks. Defenders spot them as bursts of odd, repeated requests.' } },

    // ---------- trial 3: the pivot path (lateral movement) ----------
    { type: 'beacons', id: 'pivot', label: 'Lanterns of the pivot', ordered: true, shape: 'chain',
      points: [[-26, -2], [-16, -6], [-6, -2], [4, -6], [14, -2]],
      prompt: 'Walk the tester\'s path in order: web server, its database, a file share, the admin desk, the crown. Each hop needs the one before.',
      objective: 'Trace how one breach spreads',
      learn: { title: 'Post-exploitation', text: 'After a first foothold, attackers escalate privilege (user to admin), move laterally to other hosts, and plant persistence to come back. Testers show the path; defenders cut it with least privilege and segmentation.' } },
    { type: 'sign', id: 'pivot_sign', model: 'banner', label: 'Carved warning', x: -24, z: 1,
      text: 'One weak door is a bruise. One weak door plus shared admin passwords is the whole fort. Break the chain anywhere and the walk stops.' },

    // ---------- trial 4: Metasploit and the reverse shell ----------
    { type: 'station', id: 'msf', model: 'altar', label: 'Altar of Modules', x: 25, z: -3,
      objective: 'Learn how a framework proves a flaw',
      teach: [
        { t: 'Metasploit is a framework of tested modules. A tester picks one for a known CVE, sets the target, and proves the flaw is real.' },
        { t: 'Often the payload makes the target call OUT to the tester: a reverse shell. Firewalls watching only inbound traffic miss it.',
          d: { type: 'seq', actors: ['Tester listener', 'Fort host'], msgs: [[0, 1, 'Exploit module'], [1, 0, 'Payload calls home (outbound)'], [0, 1, 'Session opened']] } },
        { t: 'The parts: exploit (uses the flaw), payload (runs after), listener or handler (waits for the call), session (the live link). Auxiliary modules only scan.' }
      ],
      challenge: { kind: 'match', q: 'Match each Metasploit word to its meaning.',
        pairs: [['Exploit module', 'Code that uses one known flaw'], ['Payload', 'What runs on the target once the flaw is used'],
          ['Listener (handler)', 'Waits for the target to call back'], ['Session', 'The live connection a working exploit gives'],
          ['Auxiliary module', 'Scans and checks without exploiting']],
        hint: 'The exploit opens the door. The payload walks in. The listener waits by the phone.',
        why: 'Know the parts and you know what to watch: odd outbound connections, new processes under the web server, alerts from EDR.' },
      learn: { title: 'Metasploit & reverse shells', text: 'Metasploit bundles exploit modules, payloads and listeners to prove known CVEs. A reverse shell connects out from the target, so defenders filter outbound traffic, patch quickly and watch with EDR.' } },

    // ---------- trial 5: the Salt Cellar (password cracking) ----------
    { type: 'station', id: 'hashes', model: 'chest', label: 'The Salt Cellar', x: -20, z: -16,
      objective: 'Judge how the fort stores passwords',
      teach: [
        { t: 'Sites should store a hash of each password, never the password. If hashes leak, hashcat or John the Ripper guess billions of words against them offline.' },
        { t: 'Fast hashes like MD5 fall in minutes. A random salt per user plus a deliberately SLOW hash (bcrypt, scrypt, Argon2id) makes guessing crawl.',
          d: { type: 'table', rows: [['Stored as', 'Cracking speed'], ['Plain text', 'No cracking needed'], ['MD5, no salt', 'Very fast'], ['bcrypt + salt', 'Very slow'], ['Argon2id + salt', 'Very slow']] } }
      ],
      challenge: { kind: 'sort', q: 'Sort each way of keeping passwords.',
        buckets: ['Weak: crack it fast', 'Strong: crawls'],
        items: [['Plain text in a file', 0], ['MD5, no salt', 0], ['SHA-1, no salt', 0], ['Same password reused everywhere', 0],
          ['bcrypt, salted', 1], ['Argon2id, salted', 1], ['scrypt, salted', 1]],
        hint: 'Speed is the enemy. Anything fast or unsalted helps the guesser.',
        why: 'Salts stop precomputed tables; slow hashes stop brute force. Add MFA and long passphrases, and a stolen hash file is far less useful.' },
      learn: { title: 'Password cracking & storage', text: 'hashcat and John the Ripper guess passwords against stolen hashes offline. Defend with a unique salt and a slow hash (bcrypt, scrypt, Argon2id), long passphrases, MFA and no reuse.' } },

    // ---------- trial 6: the signed finding (courier) ----------
    { type: 'courier', id: 'finding', model: 'scroll', label: 'Signed finding', x: -26, z: 10,
      objective: 'Carry the signed finding to the blue team', item: 'Finding #1: SQL injection in the login', to: 'kshama',
      learn: { title: 'Purple teaming', text: 'Red teams find weaknesses; blue teams detect and respond. Sharing each finding with the defenders (purple teaming) turns one test into a new alert, a fixed bug and a retest.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'web_log', virtual: true, title: 'Three lines from the web log',
      text: 'L1: GET /login?user=admin\'-- · L2: GET /profile?name=<script>steal()</script> · L3: GET /invoice/13 by user 12: 200 OK' },
    { type: 'clue', id: 'dev_note', model: 'scroll', label: 'Crumpled note', x: 29, z: 8, hidden: 'echo',
      title: 'Dhruva\'s crumpled note', text: '"TODO: stop gluing the user name into the ledger query. Use PREPARED STATEMENTS (the parameterised kind). Soon. Really."' },
    { type: 'clue', id: 'hash_slip', model: 'scroll', label: 'Faint slip', x: -28, z: -13, hidden: 'sight',
      title: 'Cipher-ink on a slip', text: 'Under the cellar dust: "Fort passwords stored as MD5, no salt. Dhruva says it is fine because MD5 sounds clever."' },
    { type: 'clue', id: 'cleanup_list', model: 'scroll', label: 'Tester\'s checklist', x: -28, z: 28,
      title: 'Bhṛṅga\'s checklist', text: 'Leave it as we found it: remove test accounts and uploaded test files, record every change, hand over the report, retest after fixes.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'probe1', kind: 'spoof', path: [[-28, 8], [14, 8]], speed: 3, radius: 1 },
    { type: 'hazard', id: 'probe2', kind: 'noise', path: [[28, -7], [-28, -7]], speed: 3.5, radius: 1 },
    { type: 'hazard', id: 'worm1', kind: 'worm', path: [[22, 24], [22, 30]], speed: 2.5, radius: 0.9 },
    { type: 'hazard', id: 'coil3', kind: 'serpent', path: [[-12, -19], [6, -19]], speed: 2, radius: 1.4, chase: 5 },

    // ---------- deco ----------
    { type: 'deco', model: 'pillar', x: -14, z: 21 }, { type: 'deco', model: 'pillar', x: 4, z: 21 }, { type: 'deco', model: 'lamp', x: -4, z: 30 },
    { type: 'deco', model: 'lamp', x: 6, z: 30 }, { type: 'deco', model: 'server', x: -26, z: 22 }, { type: 'deco', model: 'server', x: -14, z: 28 },
    { type: 'deco', model: 'banner', x: 14, z: 28 }, { type: 'deco', model: 'statue', x: 28, z: 22 }, { type: 'deco', model: 'arch', x: 25, z: 17 },
    { type: 'deco', model: 'cable', x: 12, z: 14 }, { type: 'deco', model: 'router', x: 28, z: 14 }, { type: 'deco', model: 'switch', x: -10, z: 14 },
    { type: 'deco', model: 'shelf', x: -16, z: 14 }, { type: 'deco', model: 'bookstack', x: -20, z: 6 }, { type: 'deco', model: 'lamp', x: 10, z: 6 },
    { type: 'deco', model: 'ruin', x: -29, z: -5 }, { type: 'deco', model: 'lamp', x: 18, z: 0 }, { type: 'deco', model: 'pillar', x: 30, z: 0 },
    { type: 'deco', model: 'server', x: 8, z: 1 }, { type: 'deco', model: 'arch', x: 25, z: -10 }, { type: 'deco', model: 'pot', x: -10, z: -13 },
    { type: 'deco', model: 'pot', x: -26, z: -19 }, { type: 'deco', model: 'lamp', x: 0, z: -13 }, { type: 'deco', model: 'statue', x: 28, z: -16 },
    { type: 'deco', model: 'drum', x: 20, z: -19 }, { type: 'deco', model: 'pillar', x: -6, z: -25 }, { type: 'deco', model: 'pillar', x: 6, z: -25 },
    { type: 'deco', model: 'lamp', x: -12, z: -28 }, { type: 'deco', model: 'lamp', x: 12, z: -28 }, { type: 'deco', model: 'tower', x: -26, z: -28 },
    { type: 'deco', model: 'tower', x: 26, z: -28 }
  ],
  vault: {
    x: 0, z: -28, title: 'The Labyrinth\'s Heart',
    intro: [{ s: 'Ānvi', t: 'The heart of the labyrinth opens for a tester who can read an attack, name its fix, and leave cleanly. Four locks.' }],
    locks: [
      { name: 'The Log Lock', clues: ['web_log'],
        challenge: { kind: 'fields', q: 'Kṣamā hands you three web log lines (in your satchel). Name what each one is.',
          fields: [
            { label: 'L1: user=admin\'--', options: ['SQL injection', 'Cross-site scripting', 'Normal login'], answer: 0 },
            { label: 'L2: name=<script>…', options: ['SSRF', 'Cross-site scripting', 'Misconfiguration'], answer: 1 },
            { label: 'L3: user 12 gets invoice 13', options: ['Broken access control', 'SQL injection', 'Nothing wrong'], answer: 0 }
          ],
          hint: 'A quote and two dashes talk to the database. A script tag talks to the browser. Invoice 13 is not user 12\'s.',
          why: 'L1 tries to end the ledger question early, L2 plants code for other visitors, L3 skips the ownership check. Logs tell the story.' } },
      { name: 'The Keeper\'s Lock', clues: ['dev_note'],
        challenge: { kind: 'input', q: 'Dhruva\'s crumpled note (Echo finds it in the east hall) names the fix for SQL injection. Type it.',
          answers: ['prepared statements', 'prepared statement', 'parameterised queries', 'parameterized queries', 'parameterised query', 'parameterized query', 'parameterised statements', 'parameterized statements', 'parametrised queries', 'parametrized queries', 'prepared statements (parameterised queries)', 'prepared statements (parameterized queries)'],
          placeholder: 'the fix...',
          hint: 'Two words, in capitals on the note. The query is written first; the user\'s input travels separately.',
          why: 'Prepared statements send the query and the user\'s input separately, so input can never become code. It fixes SQLi at the root.' } },
      { name: 'The Salt Lock', clues: ['hash_slip'],
        challenge: { kind: 'choice', q: 'Cipher Sight shows how the fort keeps passwords. What should Dhruva switch to?',
          options: ['SHA-256 with no salt', 'A slow, salted hash such as bcrypt or Argon2id', 'Encrypt them all with one shared key', 'Keep MD5 but hide the file better'],
          answer: 1,
          hint: 'The slip is in the far west of the cellar hall. Fast and unsalted is the problem.',
          why: 'Unsalted MD5 falls fast to hashcat. A per-user salt and a slow hash make each guess expensive. Hiding files is not a defence.' } },
      { name: 'The Clean-Exit Lock', clues: ['cleanup_list'],
        challenge: { kind: 'order', q: 'The test is over. Put the clean exit in order, as Bhṛṅga\'s checklist says.',
          items: ['Stop once impact is proven', 'Remove test accounts and files', 'Hand over the report with fixes', 'Retest after the fixes land'],
          hint: 'Stop first, tidy up, then paperwork, then come back to check.',
          why: 'A good tester leaves no trace but the report. The report (summary, scope, ranked findings, evidence, fixes) is what the client pays for.' } }
    ]
  }
});
