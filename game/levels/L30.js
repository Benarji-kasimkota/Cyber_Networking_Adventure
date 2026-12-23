GAME.registerLevel({
  id: 30,
  title: 'The Heart of the Net',
  realm: 'The Summit of Mount Meru',
  concept: 'Everything at once: VPNs, Zero Trust, defence in depth, the NIST CSF, and a final choice',
  designer: 'Guild of the Garuda',
  theme: 'dark',
  size: [72, 80],
  start: [0, 35],
  unlock: null,
  intro: [
    {s:'Ānvi', t:'The summit, {name}. The Heart of the Net. And wrapped around it, Vritra, the Coil of Silence.'},
    {s:'Ānvi', t:'No single trick beats him. Only everything you have learned, in the right order.'},
    {s:'Ānvi', t:'Identify. Protect. Detect. Respond. Recover. Five terraces to the Heart, and Govern holding them together.'},
    {s:'Vritra', t:'COME UP, LITTLE MESSENGER. EVERY ROAD UP HERE RUNS THROUGH MY COILS.'},
    {s:'Ānvi', t:'Not every road. There is a tunnel to the west. Dash (Shift) and Ward (E) will be your friends tonight.'}
  ],
  outro: [
    {s:'Ānvi', t:'The Heart beats. Can you hear it? Every jewel, reflecting every other.'},
    {if:'chhaya_redeemed', then:[{s:'Chhāyā', t:'I hear it. For the first time in a hundred years, I hear it.'}],
      else:[{s:'Ānvi', t:'Somewhere in the dark segment, a mask lies on the stones.'}]},
    {s:'Ānvi', t:'You started at a silent well knowing nothing about networks. You leave as a weaver and a guardian.'},
    {s:'Ānvi', t:'Thank you, {name}. Now let us see what kind of Net you wove.'}
  ],
  entities: [
    // ================= IDENTIFY (south terrace) =================
    { type:'sign', id:'charter', model:'banner', label:'The Council Charter', x:0, z:27,
      text:'GOVERN: who decides, who is accountable, which policies we keep. NIST CSF 2.0 puts Govern at the centre of Identify, Protect, Detect, Respond and Recover.' },

    { type:'station', id:'risk', model:'altar', label:'The Risk Ledger', x:12, z:30,
      objective:'IDENTIFY: rank the risks to the Heart',
      teach:[
        {t:'Identify comes first: you cannot protect what you do not know you have. List the assets, then the risks to each one.'},
        {t:'Risk = likelihood × impact. Score each 1 to 5 and multiply. The biggest number gets handled first.',
          d:{type:'table', rows:[['Risk','Likelihood','Impact'],['Unpatched VPN gateway','5','5'],['Phished admin','4','5'],['Insider with old access','3','4'],['Flooded summit road','3','3'],['Lost courier-bird','2','2']]}}
      ],
      challenge:{ kind:'order', q:'Order the Heart’s risks from the highest score to the lowest (likelihood × impact).',
        items:['Unpatched VPN gateway (5 × 5)','Phished admin (4 × 5)','Insider with old access (3 × 4)','Flooded summit road (3 × 3)','Lost courier-bird (2 × 2)'],
        hint:'Multiply each pair: 25, 20, 12, 9, 4.',
        why:'25, 20, 12, 9, 4. Patch the gateway first: VPN appliances are a favourite way in. Each risk is then mitigated, transferred, avoided or accepted.' },
      learn:{title:'Risk & GRC', text:'Risk = likelihood × impact. GRC (governance, risk, compliance) decides which risks to mitigate, transfer (insurance), avoid or accept. Frameworks: NIST CSF 2.0, ISO 27001. Policies turn the decisions into rules.'},
      give:'c30_rune_i' },
    { type:'clue', id:'c30_rune_i', virtual:true, title:'Rune of Identify', text:'A rune glows on the Risk Ledger: S' },

    { type:'courier', id:'tunnel', model:'chest', label:'Heart-key (Site A)', x:-30, z:30,
      objective:'PROTECT: carry the Heart-key through the tunnel', item:'Heart-key, Site A → Site B', to:'dvara',
      learn:{title:'VPN tunnels', text:'A VPN encrypts traffic inside a tunnel across untrusted networks. Site-to-site joins whole networks; remote access joins one device. IPsec uses IKE (UDP 500, NAT-T UDP 4500) and ESP; WireGuard uses UDP (default 51820).'} },
    { type:'clue', id:'c30_tunnellog', model:'scroll', label:'Tunnel-keeper’s log', x:-33, z:6, hidden:'echo',
      title:'Tunnel log', text:'IKE_SA_INIT from 198.51.100.7, port 500... NAT detected, moving to port 4500... ESP SA established, SPI 0x1a2b3c4d. Payload: encrypted.' },

    // ================= PROTECT (middle terrace) =================
    { type:'npc', id:'dvara', model:'guard', label:'Dvārapāla, the Last Gate', x:-30, z:-7,
      talk:[
        {s:'Dvārapāla', t:'Halt! Dvārapāla, keeper of the last gate. Your tunnel kept you safe on the road. That proves nothing here.'},
        {s:'Dvārapāla', t:'The old rule was a castle: once inside the walls, trusted. Vritra lived inside the walls for years.'},
        {s:'Dvārapāla', t:'Zero Trust: never trust, always verify. Who you are, what you carry, where and when you ask. Every time.'},
        {choice:{ prompt:'The village elders arrive: “We have been trusted since before the silence. Let us pass unchecked.”', options:[
          {text:'Check them like everyone. Trust is earned per request', vigilance:1, harmony:-1, set:{l30_checked_elders:true},
            reply:[{s:'Dvārapāla', t:'Grumbling, they show their seals. One is a forgery: Vritra wore a grey beard today. The real elders thank you.'}]},
          {text:'Let the elders pass. Some trust holds a Net together', harmony:1, vigilance:-1, set:{l30_trusted_elders:true},
            reply:[{s:'Dvārapāla', t:'They pass, smiling. Pray none of them is wearing a borrowed face.'}]} ]}},
        {s:'Dvārapāla', t:'Now prove you can judge a request yourself. My stone stands to the east.'}
      ],
      again:[{if:'l30_checked_elders', then:[{s:'Dvārapāla', t:'One forged seal in forty. That is why we check all forty.'}],
              else:[{s:'Dvārapāla', t:'Trust is a gift. Verification is a habit. The best gates have both.'}]}] },

    { type:'station', id:'zt', model:'gate', label:'Stone of Zero Trust', x:-16, z:-6,
      objective:'PROTECT: judge a request the Zero Trust way',
      teach:[
        {t:'A VPN builds a private tunnel over a public road. Zero Trust adds: even inside, every request is checked.',
          d:{type:'net', nodes:[{id:'u',label:'User + device',x:10,y:50,kind:'pc'},{id:'pep',label:'Enforcement point',x:45,y:50,kind:'firewall'},
                                 {id:'pdp',label:'Decision point',x:45,y:12,kind:'server'},{id:'sig',label:'Identity, device, context',x:85,y:12,kind:'cloud'},
                                 {id:'app',label:'The Heart app',x:85,y:72,kind:'server'}],
             links:[['u','pep'],['pep','pdp','ask'],['pdp','sig'],['pep','app','allow?']], pulse:['u','pep','app']}},
        {t:'Signals: identity (with MFA), device health (managed? patched?), context (place, time, behaviour). Grant the least access, for this request only.'},
        {t:'Products: ZTNA (e.g. Zscaler, Cloudflare Access) checks each app request instead of opening a whole VPN. SASE adds cloud firewall, web proxy, CASB.'}
      ],
      challenge:{ kind:'choice', q:'Ānvi’s account asks for the Heart’s admin panel. Password and MFA pass, but from an unmanaged laptop, a new country, at 3 a.m. Zero Trust says:',
        options:['Allow: the password and MFA were right','Allow: the request came through the VPN','Deny or step up; grant only what device and context earn','Lock Ānvi out forever'], answer:2,
        hint:'Identity is only one of the three signals.',
        why:'Never trust, always verify. A failing device or odd context lowers trust, so the policy denies, steps up, or limits access.' },
      learn:{title:'Zero Trust', text:'Never trust, always verify (NIST SP 800-207). No network location is trusted by default. Each request is judged on identity, device and context by a policy decision point and enforced at a gateway. Micro-segmentation limits the blast radius.'},
      give:'c30_rune_p' },
    { type:'clue', id:'c30_rune_p', virtual:true, title:'Rune of Protect', text:'A rune glows on the Stone of Zero Trust: A' },

    { type:'beacons', id:'depth', label:'The Seven Layers', ordered:true, shape:'chain',
      points:[[31,17],[6,17],[6,-9],[30,-9],[26,7],[12,6],[18,-1]],
      prompt:'Spiral inward lighting the seven layers, outside first: policy, physical, perimeter, network, host, application, data.',
      objective:'PROTECT: light the layers of defence in depth',
      learn:{title:'Defence in depth', text:'Many independent layers, so one failure is not a breach: policies and training, physical security, perimeter (firewall, VPN), internal network (segmentation, IDS), host (EDR, patching), application (WAF, secure code), data (encryption, DLP, backups).'} },
    { type:'sign', id:'dl1', model:'banner', label:'1 · Policy & people', x:29, z:15, text:'Policies, training, phishing drills. People are the outermost wall.' },
    { type:'sign', id:'dl2', model:'banner', label:'2 · Physical', x:8, z:15, text:'Locks, guards, badges, cameras. A stolen server ignores every firewall.' },
    { type:'sign', id:'dl3', model:'banner', label:'3 · Perimeter', x:8, z:-7, text:'Firewalls, VPN gateways, email filters at the edge.' },
    { type:'sign', id:'dl4', model:'banner', label:'4 · Network', x:28, z:-7, text:'VLANs, segmentation, IDS/IPS, NAC inside the walls.' },
    { type:'sign', id:'dl5', model:'banner', label:'5 · Host', x:23.5, z:6.5, text:'EDR, patching, hardening, application allow-listing.' },
    { type:'sign', id:'dl6', model:'banner', label:'6 · Application', x:14.5, z:5, text:'Secure code, input validation, WAF, MFA on the app.' },
    { type:'sign', id:'dl7', model:'banner', label:'7 · Data', x:18, z:-3.8, text:'Encryption at rest and in transit, access control, tested backups.' },

    // ================= DETECT & RESPOND (coil terrace) =================
    { type:'station', id:'detect', model:'jewel', label:'Watch-Stone of the Summit', x:-16, z:-20,
      objective:'DETECT: find Vritra in the noise',
      teach:[
        {t:'Vritra hides in normal traffic. Every sensor you built is talking now. Compare each signal to the baseline: is this usual here?',
          d:{type:'net', nodes:[{id:'fw',label:'Firewall/VPN logs',x:12,y:15,kind:'firewall'},{id:'dn',label:'DNS logs',x:12,y:50,kind:'dns'},
                                 {id:'ev',label:'Windows events',x:12,y:85,kind:'pc'},{id:'si',label:'SIEM',x:55,y:50,kind:'server'},{id:'an',label:'You',x:90,y:50,kind:'jewel'}],
             links:[['fw','si'],['dn','si'],['ev','si'],['si','an','alert']], pulse:['dn','si','an']}}
      ],
      challenge:{ kind:'sort', q:'Which signals are Vritra, and which are normal noise?',
        buckets:['Vritra (true positive)','Normal (benign noise)'],
        items:[['ānvi: VPN logins from 2 countries, 10 min apart',0],['Nightly backup: 40 GB at 02:00, as always',1],
               ['DNS: 300 random subdomains of c0il.example/min',0],['Patch night: 300 hosts reboot together',1],
               ['New account svc_v (4720), made admin at 03:12',0],['Two typos, then a good login (4625, 4625, 4624)',1]],
        hint:'Impossible travel, odd DNS, surprise admins... versus jobs that happen every week.',
        why:'Impossible travel, DNS tunnelling and a surprise admin are Vritra. A known nightly job, patch reboots and a couple of typos match the baseline.' },
      learn:{title:'Detection in depth', text:'Each layer has eyes: firewall and VPN logs, DNS logs, Windows events, EDR, IDS. A SIEM correlates them against baselines. One signal is a hint; several layers agreeing is an incident.'},
      give:'c30_rune_d' },
    { type:'clue', id:'c30_rune_d', virtual:true, title:'Rune of Detect', text:'A rune glows on the Watch-Stone: T' },

    { type:'npc', id:'vritra', model:'serpent', label:'Vritra, Coil of Silence', x:18, z:-20,
      talk:[
        {s:'Vritra', t:'SSSO. THE LITTLE MESSENGER CLIMBED ALL THE WAY UP.'},
        {s:'Vritra', t:'I AM THE FLOOD THAT DROWNS EVERY LINE. THE EAR AT EVERY WIRE. THE SILENCE AFTER EVERY QUESTION.'},
        {s:'Vritra', t:'YOU CANNOT KILL ME, WEAVER. EVERY NET HAS ITS SERPENT. EVERY NET.'},
        {s:'Ānvi', t:'He is right, {name}. We never win forever. We contain him, recover, learn, and do it again, better.'},
        {s:'Ānvi', t:'Light the six stones around him. Wall his segment off from the rest of the Net.'}
      ],
      again:[{s:'Vritra', t:'SSSSILENCE... YOU HAVE ONLY WALLED ME IN. I WILL WAIT. I AM VERY GOOD AT WAITING.'}] },
    { type:'beacons', id:'coilring', label:'Ring of Containment', shape:'ring',
      points:[[18,-14.5],[22.8,-17.2],[22.8,-22.8],[18,-25.5],[13.2,-22.8],[13.2,-17.2]],
      prompt:'RESPOND: light the six stones around Vritra to wall his segment off. Ward (E) bounces his coils; Dash (Shift) outruns them.',
      objective:'RESPOND: contain Vritra in his segment',
      learn:{title:'Containment & segmentation', text:'Micro-segmentation splits the network into small zones with their own rules, so a breach cannot spread. Respond: isolate the segment, revoke stolen sessions, block C2, then eradicate and recover.'} },
    { type:'clue', id:'c30_rune_y', model:'jewel', label:'Fallen rune', x:29, z:-25, hidden:'echo',
      title:'Rune of Respond', text:'A rune shaken loose from the coil’s scales: Y' },
    { type:'clue', id:'c30_whisper', model:'scroll', label:'Sealed whisper', x:-31, z:-24, hidden:'sight',
      title:'Vritra’s last whisper', text:'“I am already inside your walls, weaver. I have been for years. What now?”' },

    // ================= RECOVER & THE HEART (north terrace) =================
    { type:'station', id:'recover', model:'well', label:'Well of Recovery', x:-19, z:-33,
      objective:'RECOVER: plan how the Net heals',
      teach:[
        {t:'Recover: bring the realm back in the right order, within limits agreed BEFORE the disaster.'},
        {t:'Backups every 4 hours mean you can lose up to 4 hours of data. A 2-hour restore means 2 hours down. Those must fit the promises.',
          d:{type:'table', rows:[['Promise','Question it answers'],['RPO','How much data, in time, can we lose?'],['RTO','How long can we be down?']]}}
      ],
      challenge:{ kind:'match', q:'Match each recovery term to what it means.',
        pairs:[['RPO','The most data loss we accept, measured in time'],['RTO','The longest downtime we accept'],
               ['BCP','Keeps the business running during a crisis'],['DR plan','Restores IT systems and data after a disaster'],
               ['Restore test','Proves a backup actually works']],
        hint:'P for Point (in time, data). T for Time (to recover).',
        why:'RPO = point you can roll back to; RTO = time to be running. A BCP keeps work going (even by hand); a DR plan rebuilds systems. Untested backups are only wishes.' },
      learn:{title:'BCP & DR', text:'Business continuity keeps critical work going; disaster recovery restores IT. RPO and RTO are set by the business and proven by drills. Lessons learned loop back to Govern and Identify.'},
      give:'c30_rune_r' },
    { type:'clue', id:'c30_rune_r', virtual:true, title:'Rune of Recover', text:'A rune glows in the Well of Recovery: A' },

    { type:'npc', id:'anvi', model:'sage', label:'Guru Ānvi', x:-8, z:-34,
      talk:[
        {s:'Ānvi', t:'You came all the way, {name}. Not as a jewel-voice this time: I wanted to stand here with you.'},
        {s:'Ānvi', t:'Everything you learned is one idea: know what you have, protect it, watch it, answer fast, heal well.'},
        {s:'Ānvi', t:'And Govern around it all: someone decides, writes it down, and checks. ISO 27001 is that idea, certified.'},
        {s:'Ānvi', t:'The Heart has five seals. Your satchel holds the runes. But first... Chhāyā is waiting for you.'}
      ],
      again:[{s:'Ānvi', t:'The seals want everything. Tunnels, gates, runes, routes. Take your time.'}] },

    { type:'npc', id:'chhaya', model:'masked', label:'Chhāyā at the Heart', x:12, z:-33,
      objective:'Answer Chhāyā at the Heart',
      talk:[
        {if:'chhaya_fooled>=2', then:[{s:'Chhāyā', t:'I still hold the seal-words you gave me, weaver. I could open the Heart with them myself.'},
                                      {s:'Chhāyā', t:'...But they are only words. I find I do not want to.'}],
          else:[{s:'Chhāyā', t:'I tried every seal-word I ever stole on this door. The Heart refused them all.'}]},
        {s:'Chhāyā', t:'Vritra is walled in his segment. Without him, what am I? A herald with no message.'},
        {if:'chhaya_kind>=3', then:[
            {s:'Chhāyā', t:'You kept answering me. Every time I called. Even when I lied.'},
            {choice:{ prompt:'Chhāyā lowers the mask. What do you offer?', options:[
              {text:'A new true-name, and a knot in the Net that answers', harmony:1, set:{chhaya_redeemed:true},
                reply:[{s:'Chhāyā', t:'A knot that answers. ...Then I will be its messenger. A real one, this time.'}]},
              {text:'A place among the weavers, verified every day', vigilance:1, set:{chhaya_redeemed:true, l30_verified_chhaya:true},
                reply:[{s:'Chhāyā', t:'Verify me, then. Every day if you like. Zero Trust... I think I can live with that.'}]},
              {text:'Nothing. Bind the herald beside the serpent', vigilance:1, set:{l30_bound_herald:true},
                reply:[{s:'Chhāyā', t:'Fair. I did carry his silence. Bind me, and I will listen from the dark.'}]} ]}} ],
          else:[{if:'chhaya_trust>=3', then:[
            {s:'Chhāyā', t:'You trusted me more than I deserved. Maybe that is how anyone comes home.'},
            {choice:{ prompt:'Chhāyā lowers the mask. What do you offer?', options:[
              {text:'A new true-name, and a knot in the Net that answers', harmony:1, set:{chhaya_redeemed:true},
                reply:[{s:'Chhāyā', t:'A knot that answers. ...Then I will be its messenger. A real one, this time.'}]},
              {text:'A place among the weavers, verified every day', vigilance:1, set:{chhaya_redeemed:true, l30_verified_chhaya:true},
                reply:[{s:'Chhāyā', t:'Verify me, then. Every day if you like. Zero Trust... I think I can live with that.'}]},
              {text:'Nothing. Bind the herald beside the serpent', vigilance:1, set:{l30_bound_herald:true},
                reply:[{s:'Chhāyā', t:'Fair. I did carry his silence. Bind me, and I will listen from the dark.'}]} ]}} ],
            else:[
            {s:'Chhāyā', t:'I called out all the way up this mountain. You were climbing; I was hiding. We kept missing each other.'},
            {choice:{ prompt:'Chhāyā stands at the edge of the coil’s segment, mask in hand.', options:[
              {text:'Reach out anyway: “Come with me.”', harmony:1, set:{l30_reached_out:true},
                reply:[{s:'Chhāyā', t:'Too late, weaver. Or too early. Ask me again in another age.'}]},
              {text:'Bind the herald beside the serpent', vigilance:1, set:{l30_bound_herald:true},
                reply:[{s:'Chhāyā', t:'So be it. Bind me well, weaver. Someone should keep an eye on the serpent.'}]} ]}} ]}]},
        {solve:'chhaya'}
      ],
      again:[{if:'chhaya_redeemed', then:[{s:'Chhāyā', t:'Open the Heart, weaver. I will stand at the edge knot and listen for storms.'}],
              else:[{s:'Chhāyā', t:'Go on. Open your Heart. I will be here, in the quiet.'}]}] },

    // ================= Hazards =================
    { type:'hazard', id:'tflood', kind:'flood', path:[[-34,15],[-28,15]], speed:3, radius:0.9 },
    { type:'hazard', id:'tflood2', kind:'flood', path:[[-28,0],[-34,0]], speed:3.5, radius:0.9 },
    { type:'hazard', id:'eaves', kind:'spoof', path:[[-22,12],[0,12],[0,-9],[-22,-9]], speed:3, radius:0.8 },
    { type:'hazard', id:'coil1', kind:'serpent', path:[[18,-12.8],[26,-20],[18,-26.8],[10,-20]], speed:2.5, radius:1, chase:5 },
    { type:'hazard', id:'ddos', kind:'flood', path:[[-30,-15],[-4,-15]], speed:4, radius:1 },
    { type:'hazard', id:'coil2', kind:'serpent', path:[[-30,-31],[-12,-31]], speed:2, radius:0.8 },

    // ================= Walls =================
    { type:'wall', from:[-26,21], to:[36,21], h:2 },
    { type:'wall', from:[-26,21], to:[-26,-2], h:2 },
    { type:'wall', from:[-36,-12], to:[-6,-12], h:2 }, { type:'wall', from:[6,-12], to:[36,-12], h:2 },
    { type:'wall', from:[-36,-28], to:[-5,-28], h:2 }, { type:'wall', from:[5,-28], to:[36,-28], h:2 },

    // ================= Deco =================
    { type:'deco', model:'stupa', x:-14, z:31 }, { type:'deco', model:'stupa', x:26, z:32 },
    { type:'deco', model:'flag', x:-5, z:33 }, { type:'deco', model:'flag', x:5, z:33 },
    { type:'deco', model:'lamp', x:-20, z:26 }, { type:'deco', model:'lamp', x:22, z:25 },
    { type:'deco', model:'rock', x:30, z:26 }, { type:'deco', model:'rock', x:-8, z:24 },
    { type:'deco', model:'arch', x:-31, z:21 },
    { type:'deco', model:'cable', x:-31, z:12 }, { type:'deco', model:'cable', x:-31, z:-1 },
    { type:'deco', model:'router', x:-34, z:24 }, { type:'deco', model:'router', x:-34, z:-10 },
    { type:'deco', model:'pillar', x:-5, z:-11 }, { type:'deco', model:'pillar', x:5, z:-11 },
    { type:'deco', model:'antenna', x:-22, z:4 }, { type:'deco', model:'server', x:-8, z:3 },
    { type:'deco', model:'crystal', x:2, z:4 }, { type:'deco', model:'crystal', x:33, z:3 },
    { type:'deco', model:'ruin', x:-26, z:-22 }, { type:'deco', model:'ruin', x:31, z:-16 },
    { type:'deco', model:'rock', x:4, z:-22 }, { type:'deco', model:'statue', x:-6, z:-19 },
    { type:'deco', model:'pillar', x:-4, z:-27 }, { type:'deco', model:'pillar', x:4, z:-27 },
    { type:'deco', model:'lamp', x:-4, z:-37 }, { type:'deco', model:'lamp', x:4, z:-37 },
    { type:'deco', model:'temple', x:26, z:-34 }, { type:'deco', model:'bell', x:-28, z:-36 },
    { type:'deco', model:'jewel', x:20, z:-37 }, { type:'deco', model:'jewel', x:-14, z:-37 }
  ],
  vault: { x:0, z:-35, title:'The Heart Jewel',
    intro:[{s:'Ānvi', t:'Five seals on the Heart. They use everything, {name}. Everything. Breathe.'}],
    locks:[
      { name:'Seal of the Tunnel', clues:['c30_tunnellog'],
        challenge:{ kind:'fields', q:'The Heart’s firewall must let the site-to-site tunnel through. Read the tunnel log and open the right doors.',
          fields:[
            {label:'Key exchange (IKE)', options:['TCP 443','UDP 500','UDP 53','TCP 22'], answer:1},
            {label:'Peer is behind NAT', options:['UDP 4500','UDP 123','TCP 3389'], answer:0},
            {label:'Encrypted packets, no NAT', options:['GRE (IP protocol 47)','AH (IP protocol 51)','ESP (IP protocol 50)'], answer:2} ],
          hint:'Echo (Q) finds the tunnel-keeper’s log inside the western tunnel.',
          why:'IKE negotiates keys on UDP 500. Behind NAT, IKE and ESP both ride UDP 4500 (NAT-T). Without NAT, ESP is IP protocol 50. AH (51) signs but does not encrypt.' } },
      { name:'Seal of Truth', clues:['c30_rune_i','c30_rune_p','c30_rune_d','c30_rune_y','c30_rune_r'],
        challenge:{ kind:'input', q:'Five runes, one from each stage of the climb. Read them in the order of the NIST CSF functions.',
          answers:['SATYA', 'S-A-T-Y-A', 'S.A.T.Y.A'], placeholder:'a five-letter word',
          hint:'Identify, Protect, Detect, Respond, Recover. The Respond rune fell from the coil: Echo (Q) near Vritra.',
          why:'S-A-T-Y-A: Identify, Protect, Detect, Respond, Recover. Satya is Sanskrit for truth: the Net is woven on verified truth.' } },
      { name:'Seal of the Gate',
        challenge:{ kind:'sort', q:'Write the Heart’s Zero Trust policy. Allow, step up (re-verify), or deny each request?',
          buckets:['Allow','Step up','Deny'],
          items:[['Managed, patched laptop at the usual desk reads mail',0],['Phone with screen lock and MFA checks a calendar',0],
                 ['Right user and device, but asks for admin rights',1],['Right user, new country, unusual hour',1],
                 ['Contractor whose contract ended last week',2],['Device with antivirus disabled asks for the vault',2]],
          why:'Healthy device + normal context: allow, least privilege. Riskier context or a privileged action: re-verify. No valid identity or a failed device check: deny.' } },
      { name:'Seal of the First Message',
        challenge:{ kind:'path', q:'Send the healed Net’s first message home to the Still Well by the cheapest route. The walled-off coil knot costs 50 per link.',
          nodes:[{id:'H',label:'Heart',x:50,y:8},{id:'V',label:'Coil (walled)',x:50,y:50},{id:'W',label:'Watchtower',x:15,y:25},{id:'T',label:'Terraces',x:85,y:25},
                 {id:'C',label:'Courts',x:85,y:60},{id:'A',label:'Archive',x:15,y:60},{id:'F',label:'Ferries',x:62,y:85},{id:'S',label:'Still Well',x:30,y:95}],
          edges:[['H','V',50],['V','S',50],['H','W',4],['H','T',3],['W','A',3],['T','C',2],['C','A',2],['A','F',4],['C','F',3],['F','S',2],['W','S',12]],
          from:'H', to:'S',
          hint:'Like OSPF, add up link costs; the fewest hops is not always cheapest.',
          why:'Heart → Terraces → Courts → Ferries → Still Well = 3+2+3+2 = 10. Like OSPF: lowest total cost wins, and a walled-off segment is never worth crossing.' } },
      { name:'Seal of the Last Whisper', clues:['c30_whisper'],
        challenge:{ kind:'choice', q:'Vritra’s sealed whisper says he is already inside the walls. Which idea makes that survivable?',
          options:['A taller outer wall','Assume breach: Zero Trust, segments, detection, tested recovery','Turn off the logs so he cannot read them','Trust everything that came through the VPN'], answer:1,
          hint:'Cipher Sight (R) reads the whisper in the west of the coil terrace.',
          why:'Defence in depth and Zero Trust assume breach: every layer limits, detects or heals. No single wall is ever enough.' } }
    ] },
  endings: {
    lights: [
      {s:'The Net', t:'Knot by knot the jewels wake, and every jewel holds the light of every other.'},
      {s:'Ānvi', t:'You were kind and you were careful, {name}. Most weavers manage one. The Net needs both.'},
      {s:'The Net', t:'Villages speak again. Couriers ride encrypted roads. Watchmen sleep in shifts while the clocks keep time.'},
      {s:'Ānvi', t:'Vritra still coils in his segment. Let him. We watch, we patch, we answer. That is the job.'}
    ],
    iron: [
      {s:'The Net', t:'The Net stands strong. Every gate checks every seal, and every jewel sits safe in its own segment.'},
      {s:'Ānvi', t:'Nothing gets past you, {name}. Not Vritra, not one forged seal, not one stolen key.'},
      {s:'The Net', t:'The villages speak again: carefully, briefly, with permission. And tonight they sleep soundly.'},
      {s:'Ānvi', t:'Security exists so that people can connect. The walls hold now. Open a gate or two: you’ve earned that trust.'}
    ],
    open: [
      {s:'The Net', t:'The Net hums, wide and warm. Villages share songs, gates smile, and nobody is turned away.'},
      {s:'Ānvi', t:'You trusted people, {name}, and they trusted you back. That is a rare and real strength.'},
      {s:'The Net', t:'In quiet corners a few unchecked seals wait for the serpent’s next season. The watchmen know where to look.'},
      {s:'Ānvi', t:'Keep your heart open and your logs on. Both. Always both.'}
    ],
    lone: [
      {s:'The Net', t:'The Heart beats again. Jewel by jewel the Net wakes, and every light is lit because you climbed.'},
      {s:'Ānvi', t:'You re-tied the Net on your own terms, {name}. Quietly, asking for nothing. And every knot holds.'},
      {s:'The Net', t:'The silence lifts. Villages speak again, and wonder who to thank.'},
      {s:'Ānvi', t:'A weaver is never finished. Walk back down one day and let them meet you. The Net is warmer with company.'}
    ],
    chhaya_redeemed: [
      {s:'Chhāyā', t:'They gave me a knot of my own, at the edge of the Net, where the storms come first.'},
      {s:'Chhāyā', t:'When a messenger calls for help there now, someone answers. I make sure of it.'},
      {s:'Ānvi', t:'The best defenders were often attackers once, {name}. We only had to ask them in.'}
    ],
    chhaya_lost: [
      {s:'The Net', t:'Chhāyā stays in the dark segment beside the serpent, mask in hand.'},
      {s:'Ānvi', t:'Not every shadow can be brought home, {name}. But now we go looking for lost messengers.'},
      {s:'The Net', t:'At every edge knot there is a new rule: when someone calls for help, someone answers.'}
    ]
  }
});
