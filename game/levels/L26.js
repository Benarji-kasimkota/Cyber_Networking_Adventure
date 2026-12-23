GAME.registerLevel({
  id: 26,
  title: 'The Oracle\'s Loom',
  realm: 'The Oracle\'s Loom',
  concept: 'Threat intelligence: knowing the enemy before the enemy arrives',
  designer: 'Guild of the Garuda',
  theme: 'dark',
  size: [64, 64],
  start: [0, 27],
  unlock: null,
  intro: [
    {s:'Ānvi', t:'{name}, this is the Oracle’s Loom. Every sighting of Vritra in every realm is woven here as a thread.'},
    {s:'Ānvi', t:'Threads alone are noise. Woven together they become threat intelligence: who attacks, how, and why.'},
    {s:'Ānvi', t:'For weeks the same mask-shaped knot has turned up in every attack. Tonight we find out whose it is.'},
    {s:'Ānvi', t:'Q pings for hidden threads, R reads sealed ones with Cipher Sight. And mind the rumour-moths.'}
  ],
  outro: [
    {s:'Tantuvī', t:'The loom is woven. Every realm now knows the herald’s marks and, better, the herald’s habits.'},
    {s:'Ānvi', t:'Threat intel is not a list of bad IPs, {name}. It is knowing your enemy well enough to be waiting.'},
    {if:'l26_heard_chhaya', then:[{s:'Ānvi', t:'And you listened to Chhāyā. I did not, long ago. Hold on to that.'}],
      else:[{s:'Ānvi', t:'Chhāyā will change masks again. Let them. We watch the habits now, not the masks.'}]},
    {s:'Ānvi', t:'Next, the Clockwork Courts. Vritra means to drown our watchmen in alerts.'}
  ],
  entities: [
    // ---------- South hall: the Feed Well ----------
    { type:'npc', id:'naksa', model:'child', label:'Nakṣa, Feed-Keeper', x:-14, z:21,
      talk:[
        {s:'Nakṣa', t:'Forty thousand new threads tonight! Every realm drops its sightings into my Feed Well.'},
        {s:'Nakṣa', t:'They arrive as STIX, the shared language, over TAXII, the courier road. MISP and OpenCTI store, link and share them.'},
        {s:'Nakṣa', t:'But feeds go stale. An IP that was Vritra’s last month may belong to an honest caravan today.'},
        {choice:{ prompt:'The feed holds 40,000 fresh indicators. What do you do with them?', options:[
          {text:'Block them all at every gate, right now', vigilance:1, harmony:-1, seeds:1, set:{l26_blocked_all:true},
            reply:[{s:'Nakṣa', t:'Done! Oh. The spice caravan is stuck. Their shared cloud IP was on the list.'},
                   {s:'Nakṣa', t:'Fast and safe, but honest folk pay for it. Here, a seed for your trouble.'}]},
          {text:'Score and age them first; block only the confident ones', harmony:1, set:{l26_vetted:true},
            reply:[{s:'Nakṣa', t:'Slower. Two rumour-moths slipped past while we sorted. But the caravans still move.'},
                   {s:'Nakṣa', t:'Good feeds carry a confidence score and an expiry date. Use them!'}]} ]}},
        {s:'Nakṣa', t:'Now take the bundle by the well to Vyādhā the hunter. It is stamped TLP:AMBER, so mind who sees it.'}
      ],
      again:[{s:'Nakṣa', t:'TLP: RED = only those in the room. AMBER = your org and its clients. GREEN = the community. CLEAR = anyone.'}] },

    { type:'courier', id:'stix', model:'chest', label:'STIX bundle', x:-9, z:17,
      objective:'Carry the STIX bundle to the hunter', item:'STIX 2.1 bundle (TLP:AMBER)', to:'hunter',
      learn:{title:'STIX, TAXII & MISP', text:'STIX is the shared language for threat intel: JSON objects like indicator, malware and threat-actor. TAXII is the HTTPS service that carries it. Threat intelligence platforms (TIPs) like MISP and OpenCTI collect feeds, score, link and share it.'} },

    { type:'clue', id:'c26_report', model:'scroll', label:'Stamped report', x:-22, z:24,
      title:'Stamped report', text:'Header: TLP:AMBER+STRICT. “Herald seen three nights running. Do not share outside the Watch of the Loom.”' },

    // ---------- The Loom of Signs ----------
    { type:'station', id:'iocttp', model:'loom', label:'Loom of Signs', x:12, z:18,
      objective:'Sort the threads: IOCs or TTPs',
      teach:[
        {t:'An IOC (indicator of compromise) is a leftover clue: a file hash, an IP, a domain. Precise, but easy for an attacker to change.',
          d:{type:'table', rows:[['IOC','Example'],['File hash','sha256 9f2c…e1'],['IP address','198.51.100.23'],['Domain','m1rror-gate.example']]}},
        {t:'A TTP is behaviour: Tactics (why), Techniques (how), Procedures (the exact recipe). Habits are hard to change.'},
        {t:'The Pyramid of Pain: the higher up you block, the more it hurts the attacker. A hash costs nothing to change; new TTPs mean retraining.',
          d:{type:'stack', layers:['TTPs (tough!)','Tools (challenging)','Network/host artefacts (annoying)','Domain names (simple)','IP addresses (easy)','Hash values (trivial)'], highlight:0}}
      ],
      challenge:{ kind:'sort', q:'Which threads are IOCs (artefacts) and which are TTPs (behaviour)?',
        buckets:['IOC','TTP'],
        items:[['sha256 hash of the cursed scroll',0],['IP 198.51.100.23',0],['Domain m1rror-gate.example',0],
               ['Mails macro scrolls to archivists',1],['Dumps passwords from LSASS memory',1],['Hides its beacon inside HTTPS',1]],
        hint:'Could the attacker change it in a minute (IOC), or is it a way of working (TTP)?',
        why:'IOCs tell you WHAT was seen; TTPs tell you HOW they work. Block IOCs today, hunt TTPs for years.' },
      learn:{title:'IOC vs TTP', text:'IOC: an artefact of an attack (hash, IP, domain, file path). TTP: tactics, techniques and procedures, the behaviour. On the Pyramid of Pain, blocking TTPs hurts the attacker most; hashes hurt least.'} },

    { type:'clue', id:'c26_thread', model:'scroll', label:'Sealed thread', x:28, z:22, hidden:'sight',
      title:'Sealed loom thread', text:'ATT&CK threads: T1071 Application Layer Protocol (C2 hidden in web, DNS or mail). T1053 Scheduled Task/Job. T1048 Exfiltration Over Alternative Protocol.' },

    // ---------- Centre: the blind oracle ----------
    { type:'npc', id:'oracle', model:'elder', label:'Tantuvī, the Oracle', x:0, z:8,
      talk:[
        {s:'Tantuvī', t:'I am blind, child, yet I see more than the watchmen. I feel the threads.'},
        {s:'Tantuvī', t:'An IP is a thread that frays in a day. A habit is a rope. Follow ropes.'},
        {s:'Tantuvī', t:'Four kinds of hands pull threads: APTs (patient, state-backed), criminals (money), hacktivists (a cause), insiders.'},
        {s:'Tantuvī', t:'Your world’s weavers call their great loom MITRE ATT&CK: columns of WHY, cells of HOW. See the wall to the east.'},
        {s:'Tantuvī', t:'The Kill Chain: seven steps from first look to final harm. Walk its seven lamps, west, in order. Break one link and it falls.'}
      ],
      again:[{s:'Tantuvī', t:'That mask-shaped knot again and again... Build the diamond, child. It will show you a face.'}] },

    { type:'sign', id:'kc_tablet', model:'banner', label:'Kill Chain tablet', x:-8, z:12,
      text:'Lockheed Martin Cyber Kill Chain: Reconnaissance → Weaponization → Delivery → Exploitation → Installation → Command & Control → Actions on Objectives. Break any link.' },

    // ---------- West plaza: the seven lamps ----------
    { type:'beacons', id:'killchain', label:'Lamps of the Kill Chain', ordered:true, shape:'chain',
      points:[[-12,8],[-24,-4],[-18,3],[-27,8],[-12,-4],[-19,-10],[-28,-1]],
      prompt:'Walk the herald’s raid in Kill Chain order: touch the seven lamps from Reconnaissance to Actions on Objectives.',
      objective:'Walk the seven-link Kill Chain',
      learn:{title:'Cyber Kill Chain', text:'Lockheed Martin’s 7 stages: Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command & Control, Actions on Objectives. Defenders try to break the chain as early as they can.'} },
    { type:'sign', id:'kc1', model:'banner', label:'Reconnaissance', x:-12, z:5.4, text:'Reconnaissance: the attacker studies the target: OSINT, scanning, staff names on public posts.' },
    { type:'sign', id:'kc2', model:'banner', label:'Weaponization', x:-24, z:-6.6, text:'Weaponization: pairing an exploit with a payload, e.g. a document with a malicious macro.' },
    { type:'sign', id:'kc3', model:'banner', label:'Delivery', x:-18, z:0.4, text:'Delivery: getting it to the victim: email attachment, USB stick, poisoned website.' },
    { type:'sign', id:'kc4', model:'banner', label:'Exploitation', x:-27, z:5.4, text:'Exploitation: the payload runs, by abusing a software flaw or a user’s click.' },
    { type:'sign', id:'kc5', model:'banner', label:'Installation', x:-12, z:-6.6, text:'Installation: malware digs in for persistence: services, run keys, scheduled tasks.' },
    { type:'sign', id:'kc6', model:'banner', label:'Command & Control', x:-19, z:-12.6, text:'Command & Control: the implant calls home for orders, often over HTTPS or DNS.' },
    { type:'sign', id:'kc7', model:'banner', label:'Actions on Objectives', x:-28, z:-3.6, text:'Actions on Objectives: the real goal: steal data, encrypt files, sabotage.' },

    // ---------- East: the Matrix Wall & the hunter ----------
    { type:'station', id:'attack', model:'shelf', label:'The Matrix Wall', x:18, z:6,
      objective:'Pin each technique to its tactic',
      teach:[
        {t:'MITRE ATT&CK is a free, public map of real attacker behaviour. Columns are tactics (the why). Cells are techniques (the how), each with an ID.',
          d:{type:'table', rows:[['Tactic (why)','Technique (how)'],['Initial Access','T1566 Phishing'],['Execution','T1059 Command & Scripting Interpreter'],['Credential Access','T1003 OS Credential Dumping']]}},
        {t:'Sub-techniques add a dot: T1566.001 is Spearphishing Attachment. Map alerts to IDs and every team speaks the same tongue.'}
      ],
      challenge:{ kind:'match', q:'Each technique the herald used sits in one tactic column. Pin them.',
        pairs:[['T1566 Phishing','Initial Access'],['T1059 Command & Scripting Interpreter','Execution'],['T1003 OS Credential Dumping','Credential Access'],
               ['T1021 Remote Services','Lateral Movement'],['T1071 Application Layer Protocol','Command and Control'],['T1486 Data Encrypted for Impact','Impact']],
        hint:'Ask what the attacker WANTS at that moment: get in, run code, steal passwords, move, talk home, or do harm?',
        why:'Tactic = the goal at that moment; technique = how it is reached. Mapping detections to ATT&CK shows where you can see and where you are blind.' },
      learn:{title:'MITRE ATT&CK', text:'A public knowledge base of adversary behaviour: 14 enterprise tactics (Reconnaissance … Impact) and hundreds of techniques with IDs (T1566 Phishing). Used to map detections, plan red-team tests and compare threat actors.'} },

    { type:'npc', id:'hunter', model:'guard', label:'Vyādhā the Hunter', x:20, z:-8,
      talk:[
        {s:'Vyādhā', t:'Alerts wait for prey to trip a wire. Hunters go looking before any wire is tripped.'},
        {s:'Vyādhā', t:'A hunt starts with a hypothesis: “If the herald were here, a beacon would call out on a steady beat.”'},
        {s:'Vyādhā', t:'Then I test it on the logs. In Splunk: index=proxy dest_host=m1rror-gate.example | stats count by src_ip'},
        {s:'Vyādhā', t:'One archive host. Every 60 seconds, port 443, the same odd user-agent. Hypothesis confirmed. Take my tally.'},
        {give:'c26_tally'},
        {s:'Vyādhā', t:'Whatever a hunt finds, turn it into a detection rule. Nobody should have to hunt the same beast twice.'}
      ],
      again:[{s:'Vyādhā', t:'Hypothesis, data, investigate, act, then make it a detection. Quietly.'}] },
    { type:'clue', id:'c26_tally', virtual:true, title:'Hunter’s tally',
      text:'Herald marks: scroll hash 9f2c…e1 · IP 198.51.100.23 · domain m1rror-gate.example · beacon user-agent “LoomWalker/1.0” · tool “Coilshell”.' },

    // ---------- The Diamond ----------
    { type:'station', id:'diamond', model:'crystal', label:'Diamond Crystal', x:0, z:-9,
      objective:'Build the Diamond of the intrusion',
      teach:[
        {t:'The Diamond Model joins the four corners of every intrusion: Adversary, Capability, Infrastructure, Victim. Know one, pivot to the rest.',
          d:{type:'net', nodes:[{id:'a',label:'Adversary',x:50,y:10,kind:'attacker'},{id:'c',label:'Capability',x:15,y:50,kind:'jewel'},
                                 {id:'i',label:'Infrastructure',x:85,y:50,kind:'server'},{id:'v',label:'Victim',x:50,y:90,kind:'pc'}],
             links:[['a','c'],['a','i'],['c','v'],['i','v'],['c','i']], pulse:['v','i','a']}},
        {t:'Tonight a macro scroll hit the archive and beaconed to m1rror-gate.example. Pivot: look up who registered that domain.',
          d:{type:'table', rows:[['whois m1rror-gate.example',''],['Registrant Name','Ch. the Herald'],['Creation Date','3 nights ago'],['Name Server','ns1.coil.example']]}}
      ],
      challenge:{ kind:'fields', q:'Fill each corner of the Diamond for the archive intrusion.',
        fields:[
          {label:'Victim', options:['The Feed Well','The Sky Council archive','Mount Meru itself'], answer:1},
          {label:'Capability', options:['The hunter’s bow','A TAXII server','A macro-laced scroll + beacon'], answer:2},
          {label:'Infrastructure', options:['m1rror-gate.example, 198.51.100.23','The Oracle’s loom','Port 22 on the well'], answer:0},
          {label:'Adversary', options:['A random hacktivist','The archive’s own staff','The masked herald who registered it'], answer:2} ],
        hint:'The WHOIS record you pivoted to names the registrant.',
        why:'Pivoting from infrastructure (the domain) to its registrant filled the adversary corner. The mask-shaped knot is the herald’s.' },
      learn:{title:'Diamond Model', text:'Every intrusion event has four corners: adversary, capability (tools, malware), infrastructure (IPs, domains, servers) and victim. Analysts pivot from a corner they know to discover the others.'} },

    // ---------- North court: the reveal ----------
    { type:'npc', id:'chhaya', model:'masked', label:'Chhāyā, unmasked', x:-12, z:-23,
      objective:'Confront the masked herald',
      talk:[
        {if:'chhaya_fooled>=2', then:[{s:'Chhāyā', t:'Little messenger. You gave me so many seal-words on the way up. Did you never wonder where they went?'}],
          else:[{s:'Chhāyā', t:'So the blind one’s loom found my knot. I did wonder who would weave it first.'}]},
        {s:'Chhāyā', t:'Yes. I am Vritra’s herald. I carry his silence ahead of him, knot by knot.'},
        {s:'Chhāyā', t:'I was a Dūta once, like you. In the great storm I called at every jewel. Only the serpent answered: “Then help me quiet them.”'},
        {s:'Ānvi', t:'(softly) I remember that storm, {name}. We lost many messengers. We never went looking for them.'},
        {choice:{ prompt:'The herald stands unmasked. What do you do?', options:[
          {text:'“I hear you now.” Offer your hand, keep your secrets', harmony:1, add:{chhaya_kind:1}, set:{l26_heard_chhaya:true},
            reply:[{s:'Chhāyā', t:'...No one has said that in a hundred years. It changes nothing. Yet.'},
                   {s:'Chhāyā', t:'My diary is in the east court, by the way. I get careless when I am sad.'}]},
          {text:'Share the herald’s IOCs with every realm’s watch', vigilance:1, set:{l26_published_herald:true},
            reply:[{s:'Chhāyā', t:'So now I am an indicator. Hash, IP, domain. I will simply change them.'},
                   {s:'Ānvi', t:'Let them. We also wrote down their habits, and habits are much harder to change.'}]},
          {text:'Trade: your seal-word for the serpent’s map', vigilance:-1, seeds:1, add:{chhaya_fooled:1}, set:{l26_traded:true}, clue:'c26_falsemap',
            reply:[{s:'Chhāyā', t:'Done. Ah, how easy you are. Here is your map. Every word of it is true. I promise.'}]} ]}},
        {solve:'chhaya'}
      ],
      again:[{s:'Chhāyā', t:'Go on, weaver. The serpent waits at the summit. So, perhaps, do I.'}] },
    { type:'clue', id:'c26_falsemap', virtual:true, title:'Chhāyā’s “map”',
      text:'“The herald’s beacon is technique T1486 and speaks only Telnet, port 23. Trust me.”' },

    { type:'clue', id:'c26_diary', model:'scroll', label:'Dropped diary', x:24, z:-25, hidden:'echo',
      title:'The herald’s diary', text:'Night 1: carved a macro into a scroll. Night 2: sent it to the archivist. Night 3: it woke when opened. Now it whispers home every 60 s.' },

    // ---------- Hazards ----------
    { type:'hazard', id:'moth1', kind:'spoof', path:[[-6,-2],[8,-2],[8,13],[-6,13]], speed:2.5, radius:0.8 },
    { type:'hazard', id:'moth2', kind:'noise', path:[[-30,2],[-14,2]], speed:3, radius:0.8 },
    { type:'hazard', id:'coilshade', kind:'serpent', path:[[-24,-19.5],[24,-19.5]], speed:3, radius:1 },

    // ---------- Walls ----------
    { type:'wall', from:[-32,-16], to:[-6,-16], h:2 },
    { type:'wall', from:[6,-16], to:[32,-16], h:2 },

    // ---------- Deco ----------
    { type:'deco', model:'pillar', x:-4, z:24 }, { type:'deco', model:'pillar', x:4, z:24 },
    { type:'deco', model:'pillar', x:-4, z:16 }, { type:'deco', model:'pillar', x:4, z:16 },
    { type:'deco', model:'loom', x:0, z:3, scale:1.6 },
    { type:'deco', model:'lamp', x:-4, z:1 }, { type:'deco', model:'lamp', x:4, z:1 },
    { type:'deco', model:'well', x:-19, z:20 },
    { type:'deco', model:'pot', x:-17, z:25 }, { type:'deco', model:'pot', x:-10, z:24 },
    { type:'deco', model:'bookstack', x:15, z:12 }, { type:'deco', model:'bookstack', x:22, z:12 },
    { type:'deco', model:'shelf', x:25, z:4 },
    { type:'deco', model:'crystal', x:27, z:15 }, { type:'deco', model:'crystal', x:-29, z:18 }, { type:'deco', model:'crystal', x:14, z:-27 },
    { type:'deco', model:'statue', x:-9, z:-14 }, { type:'deco', model:'statue', x:9, z:-14 },
    { type:'deco', model:'banner', x:-5, z:-26 }, { type:'deco', model:'banner', x:5, z:-26 },
    { type:'deco', model:'rock', x:-26, z:-25 }, { type:'deco', model:'rock', x:27, z:-11 },
    { type:'deco', model:'mirror', x:-21, z:-25 },
    { type:'deco', model:'tree', x:-28, z:27 }, { type:'deco', model:'tree', x:27, z:28 },
    { type:'deco', model:'lamp', x:-15, z:-8 },
    { type:'deco', model:'drum', x:11, z:-4 },
    { type:'deco', model:'bell', x:-5, z:-20 },
    { type:'deco', model:'flag', x:16, z:26 }, { type:'deco', model:'flag', x:-16, z:29 }
  ],
  vault: { x:0, z:-27, title:'Seal of the Oracle’s Loom',
    intro:[{s:'Tantuvī', t:'Five knots seal the loom. Each needs a thread from your satchel and a lesson from your head.'}],
    locks:[
      { name:'Knot of Pain', clues:['c26_tally'],
        challenge:{ kind:'order', q:'Rank the herald’s marks from the hunter’s tally by how much blocking each one pains the herald. Least pain first.',
          items:['File hash of the scroll','IP 198.51.100.23','Domain m1rror-gate.example','Beacon user-agent “LoomWalker/1.0”','The herald’s tool, Coilshell','The habit: macro scroll, then HTTPS beacon'],
          hint:'Climb the Pyramid of Pain: hash, IP, domain, artefacts, tools, TTPs.',
          why:'Hash (trivial) → IP (easy) → domain (simple) → network/host artefact (annoying) → tool (challenging) → TTP (tough!).' } },
      { name:'Knot of Colours', clues:['c26_report'],
        challenge:{ kind:'choice', q:'The stamped report in your satchel is marked TLP:AMBER+STRICT. Who may you share it with?',
          options:['Anyone who asks','The wider security community','Only people inside your own organisation','Your organisation and its clients'], answer:2,
          hint:'STRICT takes away something plain AMBER allows.',
          why:'AMBER+STRICT = your organisation only. Plain AMBER also allows its clients, need-to-know. GREEN = community, CLEAR = public, RED = named recipients.' } },
      { name:'Knot of Seven', clues:['c26_diary'],
        challenge:{ kind:'fields', q:'Map three deeds from the herald’s diary to their Kill Chain stages.',
          fields:[
            {label:'Carved a macro into a scroll', options:['Reconnaissance','Weaponization','Delivery','Installation'], answer:1},
            {label:'It woke when opened', options:['Delivery','Command & Control','Exploitation','Actions on Objectives'], answer:2},
            {label:'Whispers home every 60 s', options:['Installation','Command & Control','Weaponization','Reconnaissance'], answer:1} ],
          hint:'Building the payload, the payload running, the implant calling home.',
          why:'Weaponization builds the payload, Exploitation is the moment it runs on the victim, and a steady call home is Command & Control.' } },
      { name:'Knot of the Matrix', clues:['c26_thread','c26_tally'],
        challenge:{ kind:'input', q:'The beacon hides its C2 inside ordinary HTTPS. Enter its ATT&CK technique ID from the sealed thread.',
          answers:['T1071','T1071.001'], placeholder:'e.g. T1234',
          hint:'The sealed thread (Cipher Sight, R) names the technique for C2 hidden in web, DNS or mail traffic.',
          why:'T1071 Application Layer Protocol (.001 = Web Protocols): C2 blended into normal traffic. T1486 would be ransomware, an Impact technique.' } },
      { name:'Knot of the Feed Well', clues:['c26_report'],
        challenge:{ kind:'match', q:'Before the hunter blocks anything, sort out how intel travels. Match each part to its job.',
          pairs:[['STIX','The shared JSON language of threat intel'],['TAXII','The HTTPS service that carries STIX bundles'],
                 ['TIP (MISP, OpenCTI)','Collects feeds, then scores, links and shares IOCs'],['TLP label','Says who may receive the report'],
                 ['Confidence + expiry on an IOC','Keeps stale indicators from blocking honest traffic']],
          hint:'Nakṣa at the Feed Well, and the bundle you carried, explain all five.',
          why:'STIX is the language, TAXII the road, a TIP the library that scores and shares, TLP the sharing rule. Aged, scored IOCs block Vritra, not caravans.' } }
    ] }
});
