GAME.registerLevel({
  id: 27,
  title: 'The Clockwork Courts',
  realm: 'The Clockwork Courts',
  concept: 'SOAR & automation: let the machines do the boring parts, fast and right',
  designer: 'Guild of the Garuda',
  theme: 'light',
  size: [60, 60],
  start: [0, 25],
  unlock: null,
  intro: [
    {s:'Mira', t:'The Clockwork Courts, {name}. Brass judges, bronze bells, ten thousand gears. And one very tired watchman.'},
    {s:'Mira', t:'Now that the herald is unmasked, Hush has changed tactics: he drowns our watchtowers in alerts.'},
    {s:'Mira', t:'A watchman can read fifty alerts a night with care. Not ten thousand. So we teach the clocks to help.'},
    {s:'Mira', t:'In your world this is SOAR: Security Orchestration, Automation and Response. Mind the alert floods on the avenue.'}
  ],
  outro: [
    {s:'Brass Judge', t:'COURT ADJOURNED. ENRICHMENT: SECONDS. CONTAINMENT: APPROVED BY A HUMAN. MTTR: FALLING.'},
    {if:'l27_autoclose_low', then:[{s:'Tik', t:'I slept! ...And one of the “Low” alerts the clocks closed was Hush’s scout. We caught it the next night.'}],
      else:[{s:'Tik', t:'The loud rule is tuned. Forty real alerts tonight instead of two thousand. I can SEE again.'}]},
    {s:'Mira', t:'Automation is a lever, {name}. It makes good judgement faster. It also makes bad judgement faster.'},
    {s:'Mira', t:'Next, the Cloud Terraces, where everyone rents their sky from someone else.'}
  ],
  entities: [
    // ---------- South gate: Clara the clockmaker ----------
    { type:'npc', id:'kala', model:'merchant', label:'Clara the Clockmaker', x:-5, z:20,
      talk:[
        {s:'Clara', t:'Welcome to the Clockwork Courts! Every gear here is a playbook. Every bell is a webhook. Mind your fingers.'},
        {s:'Clara', t:'The trick of automation is not speed. It is doing the same correct thing at 3 a.m. as at noon.'},
        {s:'Clara', t:'Each incident gets one case in a ticket book: TheHive, ServiceNow, Jira. Every action written down.'},
        {s:'Clara', t:'The engines have names in your world too: Splunk SOAR, Cortex XSOAR, Sentinel playbooks, Tines, Shuffle.'}
      ],
      again:[{s:'Clara', t:'Tick, tock. The Brass Judge rules on whatever the bells bring it. Carry it one!'}] },

    { type:'station', id:'enrich', model:'wheel', label:'Gear of Enrichment', x:12, z:18,
      objective:'Teach the gear to enrich an alert',
      teach:[
        {t:'A raw alert is a stranger at the gate. Enrichment asks around before anyone is woken: who, what, how bad?',
          d:{type:'net', nodes:[{id:'al',label:'Alert',x:10,y:50,kind:'jewel'},{id:'so',label:'SOAR',x:42,y:50,kind:'server'},
                                 {id:'vt',label:'VirusTotal',x:85,y:12,kind:'cloud'},{id:'wh',label:'WHOIS',x:85,y:38,kind:'dns'},
                                 {id:'ad',label:'Directory',x:85,y:64,kind:'server'},{id:'cm',label:'CMDB',x:85,y:90,kind:'server'}],
             links:[['al','so'],['so','vt'],['so','wh'],['so','ad'],['so','cm']], pulse:['al','so','vt']}},
        {t:'Each lookup is an API call. A playbook makes all of them at once, in seconds, and pins the answers to the alert.'}
      ],
      challenge:{ kind:'match', q:'Which enrichment answers which question about the alert?',
        pairs:[['File hash → VirusTotal','Have other scanners flagged this file?'],
               ['IP → WHOIS & geolocation','Who owns this address, and where is it?'],
               ['User → Active Directory / Entra ID','Whose account is it? Is it an admin?'],
               ['Host → asset inventory (CMDB)','How critical is this machine to the realm?'],
               ['Domain → passive DNS','Which IPs and names has it used before?']],
        hint:'Match the thing you know (hash, IP, user, host, domain) to the place that knows more about it.',
        why:'Enrichment turns “alert on host 42” into “known malware on the payroll server of an admin”. That decides urgency in seconds.' },
      learn:{title:'Enrichment', text:'Automatically adding context to an alert: reputation (VirusTotal, threat feeds), ownership (WHOIS), identity (AD / Entra ID), asset criticality (CMDB). SOAR playbooks do it before a human ever looks.'} },

    // ---------- West: the Bell Tower (SIEM) ----------
    { type:'courier', id:'webhook', model:'bell', label:'Bell Tower webhook', x:-18, z:16,
      objective:'Carry the webhook to the Brass Judge', item:'Webhook: HTTP POST with a JSON alert', to:'judge',
      learn:{title:'APIs & webhooks', text:'An API is a door you knock on: you send a request, it answers. A webhook is a bell: when an event happens, the system POSTs JSON to your URL. SIEMs ring webhooks; SOARs call APIs to act.'} },
    { type:'clue', id:'c27_payload', model:'scroll', label:'Fallen bell-note', x:-26, z:22, hidden:'echo',
      title:'Webhook payload', text:'{"rule":"Brute force","src_ip":"203.0.113.9","user":"kala","count":57,"severity":"high"}' },

    { type:'station', id:'playbook', model:'terminal', label:'Playbook Engine', x:-14, z:3,
      objective:'Wind the phishing playbook in order',
      teach:[
        {t:'A playbook is a recipe the clockwork follows the same way every time. Here: a citizen reports a suspicious mail.',
          d:{type:'seq', actors:['User','SOAR','Intel','Analyst','Mail'],
             msgs:[[0,1,'reports mail'],[1,2,'URL + hash?'],[2,1,'malicious 41/70'],[1,3,'approve purge?'],[3,1,'approved'],[1,4,'delete everywhere']]}}
      ],
      challenge:{ kind:'order', q:'Put the phishing playbook’s steps in order.',
        items:['Trigger: a user reports a suspicious mail','Extract IOCs: sender, URLs, attachment hash','Enrich: check URLs and hash against intel','Decide: score it as malicious or not','Ask an analyst to approve the purge','Contain: purge the mail, block the domain','Close the case with notes and timings'],
        hint:'Trigger, extract, enrich, decide, approve, act, document.',
        why:'Same steps every time, in seconds instead of hours, with a human only where judgement is needed.' },
      learn:{title:'Playbook', text:'A documented, repeatable response workflow. In SOAR it becomes code: trigger, enrichment, decision, actions, case updates. Humans write and improve playbooks; machines run them.'} },

    // ---------- East: the watch desk ----------
    { type:'npc', id:'tik', model:'scribe', label:'Tik, the Night Sentry', x:19, z:9,
      talk:[
        {s:'Tik', t:'Two thousand alerts a night, Runner. Two thousand! I have not blinked since the last full moon.'},
        {s:'Tik', t:'Ninety-eight in every hundred are nothing. The other two hide among them. That is alert fatigue.'},
        {s:'Tik', t:'And when tired eyes reach alert two thousand and one, they click “close” without looking.'},
        {choice:{ prompt:'Tik begs you to let the clockwork auto-close every Low alert tonight. Do you?', options:[
          {text:'Yes. Let the clocks close Low alerts, and let Tik sleep', harmony:1, vigilance:-1, set:{l27_autoclose_low:true},
            reply:[{s:'Tik', t:'Bless you! I will dream of empty queues. If one of them was real, we will find out in the morning.'}]},
          {text:'No. Tune the noisiest rule first; a human keeps the rest', vigilance:1, harmony:-1, set:{l27_tuned:true},
            reply:[{s:'Tik', t:'Tune it? Tonight? *yawn* Fine. My tally shows which rule is the loudest. You do the tuning.'}]} ]}},
        {s:'Tik', t:'Here is my tally of what fired last night. The vault’s clocks want it.'},
        {give:'c27_tally'}
      ],
      again:[{s:'Tik', t:'MTTD, MTTR... my numbers are terrible. Fix the courts and they will be beautiful.'}] },
    { type:'clue', id:'c27_tally', virtual:true, title:'Tik’s tally',
      text:'Last night: “Any PowerShell” fired 1,912 times, 0 real. “Login from new country” 61 times, 2 real. “Ransom note file created” once, 1 real.' },

    { type:'station', id:'approval', model:'altar', label:'Gate of Approval', x:15, z:-3,
      objective:'Decide when the clocks must ask',
      teach:[
        {t:'Automate the boring, gate the dangerous. Lookups are safe to run alone. Shutting things down can hurt more than the attack.'},
        {t:'So high-impact actions wait for a human “approved”, with the evidence attached and a timeout that escalates.',
          d:{type:'table', rows:[['Action','Who presses go'],['Hash lookup','Clockwork'],['Open a case','Clockwork'],['Isolate a laptop','Clockwork, high confidence'],['Isolate a server','Human']]}}
      ],
      challenge:{ kind:'choice', q:'A medium-confidence alert fires on DC01, the domain controller everyone logs in through. The playbook wants to isolate it. What should it do?',
        options:['Isolate it at once: speed is everything','Nothing: domain controllers are always safe','Pause and ask an analyst to approve, evidence attached','Delete the alert to keep the queue clean'], answer:2,
        hint:'What happens to the whole realm if DC01 is cut off by mistake?',
        why:'Human-in-the-loop: isolating DC01 would lock out every user. Auto-contain low-risk assets; ask a human before touching the crown jewels.' },
      learn:{title:'Human approval', text:'Good SOAR design: enrichment and low-risk, reversible actions run automatically (block a hash, open a ticket). High-impact actions (isolate a server, disable an executive, block a partner) wait for human approval.'} },

    // ---------- Centre: the Sundial of Minutes ----------
    { type:'pads', id:'mttr', label:'Sundial of Minutes', x:0, z:-9, values:[2,4,6,8,10,12], target:18,
      prompt:'Three cases were contained 12, 18 and 24 minutes after detection. Light plates adding up to their mean: the MTTR.',
      objective:'Measure the courts’ MTTR',
      learn:{title:'MTTD & MTTR', text:'MTTD, mean time to detect: attack start → alert. MTTR, mean time to respond: alert → contained. Good detections shrink MTTD; SOAR mostly shrinks MTTR. Track both, every month.'} },

    // ---------- North-west: the Script Smithy ----------
    { type:'station', id:'script', model:'terminal', label:'Script Smithy', x:-16, z:-12,
      objective:'Forge a log-pulling script',
      teach:[
        {t:'The clockwork speaks Python and PowerShell. A few lines can ask an API what it knows (illustrative):',
          d:{type:'table', rows:[['enrich.py'],['r = requests.get(VT_URL + file_hash, headers=auth)'],['score = r.json()["malicious"]'],['if score > 5: open_case(file_hash)']]}},
        {t:'PowerShell reads Windows logs directly: Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4624} pulls every successful logon.'}
      ],
      challenge:{ kind:'input', q:'Change the ID so the line pulls every FAILED logon instead: Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=____}',
        answers:['4625'], placeholder:'an Event ID',
        hint:'Successful logon is 4624. Its unhappy twin is one number higher.',
        why:'4625 = an account failed to log on. Scripts like this feed SOAR playbooks and threat hunts.' },
      learn:{title:'Security scripting', text:'Python (requests, json) and PowerShell (Get-WinEvent, Invoke-RestMethod) glue tools together: call APIs, parse JSON, pull logs, open tickets. API keys belong in a secrets vault, never in the script.'} },
    { type:'clue', id:'c27_script', model:'scroll', label:'Sealed script', x:24, z:-24, hidden:'sight',
      title:'Clara’s enrich.py (line 3)', text:'KEY = "vt-9a8b7c6d5e4f"   # TODO: move this somewhere safer one day' },

    // ---------- North-east: the Brass Judge ----------
    { type:'npc', id:'judge', model:'guard', label:'The Brass Judge', x:16, z:-14,
      talk:[
        {s:'Brass Judge', t:'RULING PENDING. BRING ME AN EVENT AND I WILL RUN THE PLAYBOOK.'},
        {s:'Brass Judge', t:'I ENRICH WITHOUT ASKING. I CONTAIN ONLY WHEN A HUMAN SAYS “APPROVED”. THAT IS THE LAW OF THE COURTS.'},
        {s:'Brass Judge', t:'CASE #2718 IS IN THE TICKET BOOK. TIMES ARE RECORDED. YOU MAY READ THEM.'},
        {give:'c27_case'}
      ],
      again:[{s:'Brass Judge', t:'COURT IS IN SESSION. ALERT RECEIVED. ENRICHING. ENRICHING. DONE.'}] },
    { type:'clue', id:'c27_case', virtual:true, title:'Case #2718',
      text:'Attack began 01:00. SIEM alert fired 01:20. Host contained 01:50 after analyst approval. Case closed 03:00.' },

    // ---------- Hazards: alert floods ----------
    { type:'hazard', id:'flood1', kind:'flood', path:[[-27,8],[27,8]], speed:4, radius:1.1 },
    { type:'hazard', id:'flood2', kind:'flood', path:[[27,-6],[-27,-6]], speed:3.5, radius:1.1 },
    { type:'hazard', id:'gearbug', kind:'noise', path:[[-24,-2],[-24,12]], speed:2.5, radius:0.7 },

    // ---------- Walls ----------
    { type:'wall', from:[-30,-18], to:[-5,-18], h:2 },
    { type:'wall', from:[5,-18], to:[30,-18], h:2 },
    { type:'wall', from:[-30,13], to:[-22,13], h:1.5 },

    // ---------- Deco ----------
    { type:'deco', model:'tower', x:-23, z:20 },
    { type:'deco', model:'bell', x:-13, z:20 }, { type:'deco', model:'bell', x:8, z:-21 },
    { type:'deco', model:'wheel', x:4, z:22 }, { type:'deco', model:'wheel', x:22, z:22 }, { type:'deco', model:'wheel', x:-8, z:-3, scale:1.4 },
    { type:'deco', model:'wheel', x:26, z:0 }, { type:'deco', model:'wheel', x:-26, z:-12 },
    { type:'deco', model:'pillar', x:-3, z:14 }, { type:'deco', model:'pillar', x:3, z:14 },
    { type:'deco', model:'pillar', x:-3, z:2 }, { type:'deco', model:'pillar', x:3, z:2 },
    { type:'deco', model:'drum', x:8, z:12 }, { type:'deco', model:'drum', x:-10, z:12 },
    { type:'deco', model:'banner', x:-6, z:-16 }, { type:'deco', model:'banner', x:6, z:-16 },
    { type:'deco', model:'statue', x:-6, z:-23 }, { type:'deco', model:'statue', x:6, z:-24 },
    { type:'deco', model:'lamp', x:-12, z:-20 }, { type:'deco', model:'lamp', x:14, z:-22 },
    { type:'deco', model:'terminal', x:23, z:13 }, { type:'deco', model:'chest', x:25, z:7 },
    { type:'deco', model:'cart', x:-22, z:-6 },
    { type:'deco', model:'shelf', x:22, z:-12 },
    { type:'deco', model:'flag', x:-14, z:26 }, { type:'deco', model:'flag', x:14, z:26 },
    { type:'deco', model:'server', x:-21, z:3 }, { type:'deco', model:'server', x:-21, z:-16 },
    { type:'deco', model:'cable', x:-18, z:9 }
  ],
  vault: { x:0, z:-25, title:'The Grand Escapement',
    intro:[{s:'Clara', t:'My masterpiece! Five gears, five locks. Each one needs a scrap from your satchel or a rule from the courts.'}],
    locks:[
      { name:'Lock of the Bell', clues:['c27_payload'],
        challenge:{ kind:'input', q:'Finish the playbook line so it looks up the attacker’s address from the webhook payload: reputation = lookup_ip(alert["____"])',
          answers:['src_ip'], placeholder:'a JSON key',
          hint:'The fallen bell-note (find it with Echo, Q, near the tower) lists every key in the alert.',
          why:'The key src_ip holds 203.0.113.9. Playbooks read webhook fields by key, then enrich them.' } },
      { name:'Lock of Hours', clues:['c27_case'],
        challenge:{ kind:'fields', q:'Read case #2718 in your satchel. How long to detect, and how long to respond (alert → contained)?',
          fields:[
            {label:'Time to detect (min)', options:['10','20','30','50'], answer:1},
            {label:'Time to respond (min)', options:['20','30','50','120'], answer:1} ],
          hint:'Detect = attack start → alert. Respond = alert → contained.',
          why:'01:00 → 01:20 = 20 minutes to detect. 01:20 → 01:50 = 30 minutes to respond. Average many cases and you get MTTD and MTTR.' } },
      { name:'Lock of Hands',
        challenge:{ kind:'sort', q:'Which actions may the clockwork run alone, and which need a human’s approval?',
          buckets:['Fully automatic','Human approves'],
          items:[['Look up a hash on VirusTotal',0],['Open a case in TheHive',0],['Add an IOC to a watchlist',0],
                 ['Isolate the domain controller',1],['Disable the chief elder’s account',1],['Block every IP of a partner realm',1]],
          why:'Low-risk, reversible steps run alone. High-impact or business-breaking steps get a human in the loop.' } },
      { name:'Lock of Fatigue', clues:['c27_tally'],
        challenge:{ kind:'choice', q:'From Tik’s tally: which rule should be tuned first to cure the courts’ alert fatigue?',
          options:['“Ransom note file created”','“Login from new country”','“Any PowerShell”','None: hire more watchmen'], answer:2,
          why:'1,912 alerts, zero real: pure noise. Tune it (exclude known-good scripts, add context) and the real alerts become visible again.' } },
      { name:'Lock of Secrets', clues:['c27_script'],
        challenge:{ kind:'choice', q:'Clara’s sealed script holds a mistake Hush loves. What is it?',
          options:['It is written in Python','The API key is hard-coded in the source','It calls VirusTotal','It has a comment in it'], answer:1,
          hint:'Read the sealed script with Cipher Sight (R), north-east beyond the wall.',
          why:'A key in source code ends up in Git, in backups, in screenshots. Load it from a secrets manager or vault at run time, and rotate it.' } }
    ] }
});
