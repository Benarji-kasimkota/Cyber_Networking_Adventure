GAME.registerLevel({
  id: 29,
  title: 'The Burning Archive',
  realm: 'The Great Archive of the Sky Council',
  concept: 'Incident response & forensics: stop the fire, keep the evidence, heal the archive',
  designer: 'Guild of the Garuda',
  theme: 'dark',
  size: [64, 64],
  start: [0, 27],
  unlock: null,
  intro: [
    {s:'Ānvi', t:'Smoke, {name}. The Great Archive is burning. Vritra’s fire-worms are turning every scroll into ash-script.'},
    {s:'Ānvi', t:'Ash-script is encryption. The scrolls are still there, locked, and a ransom note wants gold for the key.'},
    {s:'Ānvi', t:'This is incident response. Panic is the enemy’s best friend. Find the fire-warden and do exactly as asked.'},
    {s:'Ānvi', t:'Dash (Shift) past the flames. Ward (E) bounces a fire-worm. And touch nothing you can’t explain in court.'}
  ],
  outro: [
    {if:'l29_paid', then:[{s:'Smṛti', t:'The key unlocked half the scrolls. Half! And the worms left a note: “See you next month.”'}],
      else:[{s:'Smṛti', t:'The cold copy held. Three days of scrolls lost; nine hundred years saved. Bless whoever kept it offline.'}]},
    {s:'Agnidhra', t:'Lessons-learned meeting tomorrow. Blameless. We fix the process, not the person who clicked.'},
    {s:'Ānvi', t:'Prepare, detect, contain, eradicate, recover, learn. And around again, a little wiser each time.'},
    {s:'Ānvi', t:'One climb left, {name}. The Heart of the Net. Vritra is waiting there, and so is Chhāyā.'}
  ],
  entities: [
    // ---------- Foyer: command post ----------
    { type:'npc', id:'agni', model:'guard', label:'Agnidhra, Fire-Warden', x:-4, z:22,
      talk:[
        {s:'Agnidhra', t:'Agnidhra. I am incident commander tonight. I ask, you act, and I always tell you why. Deal?'},
        {s:'Agnidhra', t:'Fire-worms are encrypting every scroll they touch. Severity: critical. The whole Council is awake.'},
        {s:'Agnidhra', t:'Our mail-birds may be Vritra’s now. Never discuss the fire on a channel the fire can read.'},
        {s:'Agnidhra', t:'Take my sealed notice from the lectern to Smṛti in the east stacks. By hand. That is out-of-band.'},
        {s:'Agnidhra', t:'Then: work the board, save the fading evidence, read the memory mirror, keep the custody chain unbroken.'}
      ],
      again:[{s:'Agnidhra', t:'Contain first, then eradicate, then recover. And write everything down, with the time.'}] },
    { type:'courier', id:'oob', model:'scroll', label:'Sealed notice', x:5, z:22,
      objective:'Carry the notice to Smṛti by hand', item:'Out-of-band incident notice', to:'smrti',
      learn:{title:'IR communication', text:'Assume the attacker reads your email and chat: use out-of-band channels (phone bridge, separate chat). One incident commander, one source of truth. Bring in leadership, legal, PR; maybe regulators, customers, law enforcement.'} },
    { type:'clue', id:'c29_note', model:'scroll', label:'Ransom note', x:15, z:25,
      title:'Ransom note', text:'“Your scrolls are ash-script. Pay 900 gold to the masked broker within 3 days. Do not restore. Do not tell the Council.” — the Coil' },

    { type:'npc', id:'kiri', model:'child', label:'Kiri, the Ember-Child', x:-16, z:19,
      talk:[
        {s:'Kiri', t:'I saw it! A scroll came by mail-bird. The archivist opened it, and it asked to “enable the magic”.'},
        {s:'Kiri', t:'The archivist pressed yes. Then a little blue window flashed, and the first shelf went hot.'},
        {s:'Kiri', t:'I wrote the times on my hand. Don’t laugh. Forensics people love times.'},
        {give:'c29_hand'}
      ],
      again:[{s:'Kiri', t:'Is it true you put ALL the times into one big list? A super-timeline? That sounds like a super-power.'}] },
    { type:'clue', id:'c29_hand', virtual:true, title:'Times on Kiri’s hand',
      text:'21:58 mail-bird lands · 22:03 scroll opened, “enable magic” · 22:04 blue window · 22:31 first shelf hot · 23:10 ransom note appears' },

    // ---------- Middle stacks ----------
    { type:'station', id:'phases', model:'altar', label:'The Incident Board', x:0, z:2,
      objective:'Pin tonight’s work to the IR phases',
      teach:[
        {t:'NIST SP 800-61 (Rev. 2), the classic incident handling guide, splits response into four phases that loop back on themselves.',
          d:{type:'net', nodes:[{id:'p',label:'Preparation',x:15,y:20,kind:'jewel'},{id:'d',label:'Detection & Analysis',x:85,y:20,kind:'jewel'},
                                 {id:'c',label:'Contain, Eradicate, Recover',x:85,y:80,kind:'jewel'},{id:'l',label:'Post-Incident',x:15,y:80,kind:'jewel'}],
             links:[['p','d'],['d','c','loop'],['c','l'],['l','p']], pulse:['p','d','c','l','p']}},
        {t:'Rev. 3 (2025) maps the same work onto NIST CSF 2.0: Govern, Identify, Protect, Detect, Respond, Recover. The four phases are still how teams talk.'}
      ],
      challenge:{ kind:'sort', q:'Agnidhra’s board is a mess. Pin each task to its phase.',
        buckets:['Preparation','Detection & Analysis','Contain, Eradicate, Recover','Post-Incident'],
        items:[['Write playbooks and test the backups',0],['Run a tabletop fire drill',0],['Triage the alert and set a severity',1],['Build a timeline from logs',1],
               ['Pull infected shelves off the network',2],['Rebuild hosts, restore clean backups',2],['Hold a blameless lessons-learned meeting',3],['Write the final incident report',3]],
        hint:'Before the fire, understanding the fire, fighting the fire, learning from the fire.',
        why:'Prepare before, analyse to know its size, contain/eradicate/recover to stop and heal, then learn so it burns less next time.' },
      learn:{title:'IR lifecycle (NIST 800-61)', text:'Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity. Severity decides who is woken up. Every action is logged with a time; lessons learned feed back into preparation.'} },
    { type:'sign', id:'ransom_moves', model:'banner', label:'Ransomware: first moves', x:6, z:-5,
      text:'1 Isolate hosts from the network (don’t power off). 2 Capture memory. 3 Find the strain and the way in. 4 Remove persistence, reset creds. 5 Restore from offline backups.' },

    { type:'station', id:'volatile', model:'crystal', label:'The Fading Crystals', x:-14, z:0,
      objective:'Save the evidence before it fades',
      teach:[
        {t:'Evidence evaporates. Collect the most volatile first (RFC 3227). What lives in the CPU and RAM vanishes when power goes.',
          d:{type:'table', rows:[['Evidence','Lives for'],['CPU registers','nanoseconds'],['RAM','until power off'],['Disk','years'],['Tape archive','decades']]}},
        {t:'With ransomware: do NOT pull the plug. Isolate the network, capture memory (FTK Imager, WinPMem), then image the disk.'},
        {t:'Image disks through a write blocker and hash the image (SHA-256). The same hash later proves nothing changed.'}
      ],
      challenge:{ kind:'order', q:'Collect in order of volatility: most fleeting first.',
        items:['CPU registers and cache','RAM: processes and network connections','Temporary file systems','The hard disk','Remote logs and archived backups'],
        hint:'Ask: what disappears first if someone trips over the power cable?',
        why:'RFC 3227: registers and cache, then memory and its tables, temp file systems, disk, remote logs, archives. Lose power and the first two are gone forever.' },
      learn:{title:'Order of volatility', text:'Collect the shortest-lived evidence first: CPU registers/cache → RAM (processes, connections, ARP and routing tables) → temporary file systems → disk → remote logs/monitoring → archival media (RFC 3227).'} },

    { type:'station', id:'pslist', model:'mirror', label:'The Memory Mirror', x:14, z:-2,
      objective:'Read the memory image',
      teach:[
        {t:'Memory forensics: Volatility reads a RAM image like a book. vol -f archive.mem windows.pslist lists every process and its parent.',
          d:{type:'table', rows:[['PID','PPID','Process'],['636','524','services.exe'],['3088','2964','explorer.exe'],['4120','3088','winword.exe'],['5208','4120','powershell.exe'],['6012','5208','coilcrypt.exe']]}},
        {t:'Other plugins: windows.pstree (as a tree), windows.netscan (connections), windows.malfind (injected code).'}
      ],
      challenge:{ kind:'choice', q:'Which parent → child pair in the pslist shows how the fire got in?',
        options:['services.exe → svchost.exe','explorer.exe → winword.exe','winword.exe → powershell.exe','wininit.exe → services.exe'], answer:2,
        hint:'Which program has no honest reason to start a command shell?',
        why:'Word has no reason to launch PowerShell: a malicious macro did. PowerShell then started coilcrypt.exe, the encryptor. The other pairs are normal Windows.' },
      learn:{title:'Memory forensics', text:'Volatility analyses RAM images: pslist/pstree (processes), netscan (connections), malfind (injected code). Odd parent-child pairs, like Office spawning PowerShell, are a classic sign of a malicious document.'} },
    { type:'sign', id:'toolkit', model:'banner', label:'The forensic toolkit', x:22, z:-9,
      text:'FTK Imager: image disks, capture RAM. KAPE: grab key artefacts fast. Autopsy: explore disk images. Volatility: read memory. plaso: build a super-timeline.' },

    // ---------- East stacks ----------
    { type:'npc', id:'smrti', model:'scribe', label:'Smṛti, Keeper of Scrolls', x:22, z:5,
      talk:[
        {s:'Smṛti', t:'My scrolls! Nine hundred years of them, turning to ash-script before my eyes!'},
        {s:'Smṛti', t:'The note says pay 900 gold to a masked broker for the key. Should we? Should we?!'},
        {s:'Smṛti', t:'We DO have copies. One sits on the shelf beside the originals... which is burning. Hmm.'},
        {s:'Smṛti', t:'Here is the backup inventory. Tell me one of them is alive.'},
        {give:'c29_backups'}
      ],
      again:[{s:'Smṛti', t:'Ash-script is “just encryption”, they tell me. That does not make me feel better.'}] },
    { type:'clue', id:'c29_backups', virtual:true, title:'Backup inventory',
      text:'Copy A: on the shelf beside the originals (burning). Copy B: NAS share Z:, always mounted (encrypted). Copy C: offline, off-site cold vault, immutable, 3 days old.' },

    // ---------- West corridor: the chain of custody ----------
    { type:'beacons', id:'custody', label:'Chain of Custody', ordered:true, shape:'chain',
      points:[[-28,6],[-24,0],[-28,-6],[-24,-11],[-28,-16]],
      prompt:'Carry the disk image through every hand in order: scene, bag & hash, locker, lab, report. Skip one and the chain breaks.',
      objective:'Keep the chain of custody unbroken',
      learn:{title:'Chain of custody', text:'A signed record of every hand that held the evidence: who, when, why, and its hash. Image with a write blocker (FTK Imager), hash it (SHA-256), seal the original. A gap in the chain can get evidence thrown out.'} },
    { type:'sign', id:'cc1', model:'banner', label:'1 · Scene', x:-24.5, z:6, text:'Seized at the scene: photographed, labelled, time noted, name of the collector written down.' },
    { type:'sign', id:'cc2', model:'banner', label:'2 · Bag & hash', x:-28, z:0, text:'Imaged through a write blocker. SHA-256 of the image recorded on the custody form.' },
    { type:'sign', id:'cc3', model:'banner', label:'3 · Evidence locker', x:-24.5, z:-6, text:'Sealed bag into the locker. Every check-in and check-out signed and timed.' },
    { type:'sign', id:'cc4', model:'banner', label:'4 · Lab', x:-28, z:-11, text:'Analyst works on a COPY, re-hashes it first. Same hash = untouched evidence.' },
    { type:'sign', id:'cc5', model:'banner', label:'5 · Report', x:-24.5, z:-16, text:'Findings written up, with the custody log attached. Ready for council or court.' },

    // ---------- North: the cold vault ----------
    { type:'npc', id:'chhaya', model:'masked', label:'Chhāyā, the Broker', x:15, z:-23,
      talk:[
        {if:'l26_heard_chhaya', then:[{s:'Chhāyā', t:'You again. The one who said “I hear you”. I have not stopped thinking about that. It is very annoying.'}],
          else:[{s:'Chhāyā', t:'Ah, the weaver. I broker for the fire now. Business is... warm.'}]},
        {s:'Chhāyā', t:'900 gold and I bring you the key. Maybe it works. Maybe half the scrolls come back. Fire is honest like that.'},
        {choice:{ prompt:'Chhāyā offers the ransom key for 900 gold. Smṛti is begging you to pay.', options:[
          {text:'Pay. The scrolls matter more than the gold', harmony:1, vigilance:-1, add:{chhaya_fooled:1}, set:{l29_paid:true},
            reply:[{s:'Chhāyā', t:'Pleasure doing business. The key opens... some of them. And now the fire knows you pay.'}]},
          {text:'Refuse. We restore from the offline backup', vigilance:1, set:{l29_refused:true},
            reply:[{s:'Chhāyā', t:'Three days of scrolls lost, then. Brave. Expensive bravery.'}]},
          {text:'Refuse, but ask Chhāyā why they still serve the fire', harmony:1, add:{chhaya_kind:1}, set:{l29_asked_why:true},
            reply:[{s:'Chhāyā', t:'Why? Because the fire was the only one who ever answered me.'},
                   {s:'Chhāyā', t:'...The worms’ own watch log is sealed in the far north-east corner. I did not tell you that.'}]} ]}}
      ],
      again:[{s:'Chhāyā', t:'The fire and I will meet you at the summit, weaver.'}] },

    { type:'clue', id:'c29_hashes', model:'scroll', label:'Charred evidence log', x:-15, z:-26, hidden:'echo',
      title:'Evidence log', text:'Disk image: at seizure SHA-256 7c4a…9e21, in the lab 7c4a…9e21. Memory image: at seizure 5b1f…02aa, in the lab 5b1f…02ab.' },
    { type:'clue', id:'c29_timeline', model:'scroll', label:'Sealed watch log', x:28, z:-28, hidden:'sight',
      title:'Sealed watch log', text:'22:05 powershell.exe connects to 198.51.100.23:443 · 22:20 new service “CoilSvc” installed · 22:29 coilcrypt.exe reaches backup share Z:' },

    // ---------- Hazards: fire ----------
    { type:'hazard', id:'flame1', kind:'flood', path:[[-18,-7],[28,-7]], speed:3.5, radius:1 },
    { type:'hazard', id:'flame2', kind:'flood', path:[[-31,-3],[-21,-3]], speed:3, radius:0.9 },
    { type:'hazard', id:'fireworm', kind:'worm', path:[[-18,-21],[24,-21]], speed:3, radius:0.9, chase:5 },

    // ---------- Walls: the stacks ----------
    { type:'wall', from:[-20,10], to:[-6,10], h:2 }, { type:'wall', from:[6,10], to:[32,10], h:2 },
    { type:'wall', from:[-20,10], to:[-20,-18], h:2 },
    { type:'wall', from:[-20,-18], to:[-5,-18], h:2 }, { type:'wall', from:[5,-18], to:[32,-18], h:2 },

    // ---------- Deco ----------
    { type:'deco', model:'shelf', x:-12, z:6 }, { type:'deco', model:'shelf', x:-8, z:-12 },
    { type:'deco', model:'shelf', x:26, z:0 }, { type:'deco', model:'shelf', x:28, z:6 }, { type:'deco', model:'shelf', x:12, z:-13 },
    { type:'deco', model:'bookstack', x:18, z:8 }, { type:'deco', model:'bookstack', x:-6, z:-6 }, { type:'deco', model:'bookstack', x:26, z:-13 },
    { type:'deco', model:'bookstack', x:-10, z:24 }, { type:'deco', model:'bookstack', x:20, z:20 },
    { type:'deco', model:'pillar', x:-4, z:14 }, { type:'deco', model:'pillar', x:4, z:14 },
    { type:'deco', model:'lamp', x:-24, z:24 }, { type:'deco', model:'lamp', x:24, z:26 },
    { type:'deco', model:'pot', x:-2, z:-14 }, { type:'deco', model:'pot', x:3, z:-14 },
    { type:'deco', model:'chest', x:-6, z:-26 }, { type:'deco', model:'chest', x:6, z:-26 },
    { type:'deco', model:'ruin', x:-26, z:-27 }, { type:'deco', model:'ruin', x:22, z:-29 },
    { type:'deco', model:'statue', x:-12, z:-22 },
    { type:'deco', model:'scroll', x:-14, z:14 }, { type:'deco', model:'scroll', x:12, z:17 },
    { type:'deco', model:'drum', x:-28, z:14 },
    { type:'deco', model:'bell', x:0, z:-22 },
    { type:'deco', model:'cart', x:-27, z:22 },
    { type:'deco', model:'server', x:8, z:5 }
  ],
  vault: { x:0, z:-27, title:'The Cold Vault of the Archive',
    intro:[{s:'Agnidhra', t:'The cold vault opens only for someone who can prove the whole story. Four seals. Use the evidence.'}],
    locks:[
      { name:'Seal of Time', clues:['c29_hand','c29_timeline'],
        challenge:{ kind:'order', q:'Build the super-timeline from Kiri’s hand and the sealed watch log. Oldest first.',
          items:['Mail-bird lands with the scroll','Scroll opened, macros enabled','PowerShell calls 198.51.100.23:443','Service “CoilSvc” installed','Encryptor reaches backup share Z:','The first shelf burns','Ransom note appears'],
          hint:'Merge both sources by time. The watch log is sealed: Cipher Sight (R), far north-east.',
          why:'21:58, 22:03, 22:05, 22:20, 22:29, 22:31, 23:10: delivery, execution, C2, persistence, impact. plaso builds timelines like this from thousands of sources.' } },
      { name:'Seal of the Hash', clues:['c29_hashes'],
        challenge:{ kind:'choice', q:'Compare the charred evidence log. Which item can no longer be trusted in court?',
          options:['The disk image','The memory image','Both of them','Neither of them'], answer:1,
          hint:'Echo (Q) finds the log near the west end of the cold vault. Compare the last characters.',
          why:'Change one bit and the hash changes completely. The disk image matches; the memory image does not. Hash at seizure, hash again before analysis.' } },
      { name:'Seal of Copies', clues:['c29_backups'],
        challenge:{ kind:'fields', q:'From the backup inventory: which copy do you restore, and which rule did the archive break?',
          fields:[
            {label:'Restore from', options:['Copy A (beside originals)','Copy B (NAS share Z:)','Copy C (offline cold vault)'], answer:2},
            {label:'The rule they broke', options:['Always pay ransoms quickly','3-2-1: 3 copies, 2 media, 1 off-site','Keep backups next to originals'], answer:1} ],
          why:'A burned with the originals; B was mounted, so the worm encrypted it. Only the offline, off-site, immutable copy survives. 3-2-1, plus 1 offline.' } },
      { name:'Seal of Tools',
        challenge:{ kind:'match', q:'Hand each forensic tool to the job it does.',
          pairs:[['FTK Imager','Image disks and capture RAM'],['Volatility','Analyse a memory image'],['Autopsy','Explore a disk image, find deleted files'],
                 ['KAPE','Collect key artefacts fast for triage'],['plaso (log2timeline)','Build a super-timeline']],
          why:'Collect (FTK Imager, KAPE), analyse (Volatility for RAM, Autopsy for disks), then tell the story in time (plaso).' } }
    ] }
});
