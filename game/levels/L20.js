// INDRAJĀLA — Level 20: The Archive of Whispers (Guild of the Banyan)
// Logging & SIEM: log anatomy, syslog PRI & severities, Windows Event IDs (4624/4625/4672/4688/4720, 1102),
// Sysmon, NTP & time zones, centralised logging & forwarders, Splunk SPL, Elastic KQL, Sentinel KQL,
// QRadar AQL, correlation rules & dashboards. End of Act II.
GAME.registerLevel({
  id: 20,
  title: 'The Archive of Whispers',
  realm: 'The Archive of Whispers',
  concept: 'Logs, Windows events, syslog and SIEMs like Splunk',
  designer: 'Guild of the Banyan',
  theme: 'dark',
  size: [64, 64],
  start: [0, 28],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'Every whisper the Net has ever spoken is kept here, {name}. The Archive of Whispers.' },
    { s: 'Akhilā', t: 'Logins, failures, new processes, new accounts. Millions a night. And tonight, someone walked in who should not have.' },
    { s: 'Ānvi', t: 'Logs are the Net\'s memory. Learn to read one line, then to ask a million at once. That is a SIEM.' },
    { s: 'Ānvi', t: 'Vritra\'s noise grows louder here. Use Ward (E) by the north shelves. Something big is coiling there.' }
  ],
  outro: [
    { s: 'Akhilā', t: 'The trail is whole: guessed, logged in, raised up, a backdoor made, data sent. Every step left a whisper.' },
    { s: 'Pāli', t: 'And now the tripwire search runs every five minutes! If anyone tries that again, the archive SHOUTS.' },
    { s: 'Ānvi', t: 'The Middle Net is re-tied, {name}. You are a weaver-guardian now.' },
    { s: 'Ānvi', t: 'But listen: that coil on the north shelves was no echo. Vritra is done hiding. The Hall of Mirrors awaits.' }
  ],
  entities: [
    // ---------------- South: the reading hall ----------------
    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Ānvi (in a jewel)', x: -7, z: 26,
      talk: [
        { s: 'Ānvi', t: 'Real SIEMs: Splunk, Elastic, Microsoft Sentinel, IBM QRadar, plus open ones like Wazuh and Graylog.' },
        { s: 'Ānvi', t: 'They all do the same three things: collect logs centrally, search them fast, and alert on patterns.' },
        { s: 'Ānvi', t: 'Echo (Q) and Cipher Sight (R) both matter here. Archivists hide things in the corners.' }
      ],
      again: [{ s: 'Ānvi', t: 'One line tells a story. A million lines, searched well, tell the truth.' }] },

    { type: 'npc', id: 'lekha', model: 'elder', label: 'Akhilā the Archivist', x: 7, z: 22,
      talk: [
        { s: 'Akhilā', t: 'I keep every whisper. Mostly boring. "Logon succeeded." "Process started." A billion times.' },
        { if: 'l19_mfa_approved',
          then: [{ s: 'Akhilā', t: 'Here is one: a logon for {name}, from Mount Vindhya. You approved that push in the Hall, didn\'t you?' }],
          else: [{ s: 'Akhilā', t: 'Your own seals left a trail too, {name}. Clean. Good.' }] },
        { s: 'Akhilā', t: 'But tonight: event 4663, object access. 212 private letters opened at midnight, under Ghaṇṭā\'s account.' },
        { s: 'Akhilā', t: 'Ghaṇṭā rings our time-bells. A kind old soul. What do we do?' },
        { choice: { prompt: 'The logs point at Ghaṇṭā. What do you do?', options: [
          { text: 'Report Ghaṇṭā to the Sky Council, logs attached', vigilance: 1, harmony: -1, set: { l20_reported_ghanta: true },
            reply: [{ s: 'Akhilā', t: 'Filed. ...The Council says the logons came from far outside the valley. Not him. He is hurt.' },
                    { s: 'Ghaṇṭā', t: 'Thirty winters ringing bells, and they think I read letters.' }] },
          { text: 'Talk to Ghaṇṭā privately first', harmony: 1, set: { l20_talked_ghanta: true },
            reply: [{ s: 'Ghaṇṭā', t: 'Letters? At midnight? I sleep at sunset, child! Ask anyone!' },
                    { s: 'Akhilā', t: 'Then his seal was stolen. Kind of you. But had he been guilty, you would have warned him.' }] },
          { text: 'Pull the logon events (4624) behind it first', vigilance: 1, seeds: -1, set: { l20_checked_logons: true },
            reply: [{ s: 'Akhilā', t: 'A search costs a seed of lamp oil. ...Logon type 10, remote desktop, from outside the valley.' },
                    { s: 'Akhilā', t: 'Ghaṇṭā was asleep. Someone stole his seal. Evidence first, accusations later. Well done.' }] }
        ] } }
      ],
      again: [{ s: 'Akhilā', t: 'A log is a witness, not a verdict. Read who, from where, and how.' }] },

    { type: 'station', id: 'log_anatomy', model: 'altar', label: 'The Reading Desk', x: 0, z: 16,
      objective: 'Read one whisper at the reading desk',
      teach: [
        { t: 'A log line answers WHEN, WHERE (host), WHO (program, user) and WHAT. Linux and network gear send them by syslog (UDP/TCP 514).',
          d: { type: 'table', rows: [['Part', 'Example'], ['<PRI>', '<38>'], ['Timestamp', 'Dec 22 22:14:07'], ['Host', 'seals-gw'], ['Program[PID]', 'sshd[4721]:'], ['Message', 'Failed password for … from 203.0.113.77']] } },
        { t: 'PRI = facility × 8 + severity. Severity runs from 0 (the sky is falling) to 7 (chatty debug).',
          d: { type: 'table', rows: [['Severity', 'Name'], ['0 · 1', 'Emergency · Alert'], ['2 · 3', 'Critical · Error'], ['4 · 5', 'Warning · Notice'], ['6', 'Informational'], ['7', 'Debug']] } }
      ],
      challenge: { kind: 'fields', q: 'Read it: <38>Dec 22 22:14:07 seals-gw sshd[4721]: Failed password for invalid user admin from 203.0.113.77 port 52144 ssh2',
        fields: [
          { label: 'Host that wrote it', options: ['sshd', 'seals-gw', '203.0.113.77'], answer: 1 },
          { label: 'Program and PID', options: ['sshd, PID 4721', 'seals-gw, PID 38', 'ssh2, PID 52144'], answer: 0 },
          { label: 'The stranger\'s IP', options: ['52144', '4721', '203.0.113.77'], answer: 2 },
          { label: 'Severity (38 = 4 × 8 + ?)', options: ['2 Critical', '6 Informational', '3 Error'], answer: 1 }
        ],
        hint: '38 − 32 = ? Facility 4 is "auth".',
        why: '38 = 4×8 + 6: facility auth, severity Informational. To sshd a failed login is routine; a thousand of them is an attack. Severity ≠ importance.' },
      learn: { title: 'Log anatomy & syslog', text: 'A log line = timestamp, host, program[PID], message. syslog (UDP/TCP 514, TLS 6514) adds a PRI = facility×8 + severity: 0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug.' } },

    { type: 'clue', id: 'l20_pali_guess', model: 'scroll', label: 'Pāli\'s guess', x: -9, z: 5,
      title: 'Pāli\'s scribbled guess',
      text: '"THE LOUD ONE DID IT!!! 203.0.113.77, 1,488 failed tries! Case closed!!" (three underlines)' },

    // ---------------- West: Pāli's sorting floor ----------------
    { type: 'pads', id: 'pri_pads', label: 'The PRI Stamp', x: -16, z: 11, values: [32, 16, 8, 4, 2, 1], target: 36,
      prompt: 'Stamp an auth (facility 4) Warning (severity 4) scroll. PRI = facility × 8 + severity. Light the PRI.',
      objective: 'Stamp the right syslog PRI',
      learn: { title: 'Syslog PRI', text: 'PRI packs two numbers into one: facility (the kind of source: 0 kern, 1 user, 4 auth, 10 authpriv, 16–23 local0–7) and severity (0–7). auth + Warning = 4×8 + 4 = <36>.' } },

    { type: 'npc', id: 'pali', model: 'child', label: 'Pāli the Sorter', x: -15, z: 1,
      talk: [
        { s: 'Pāli', t: 'Hi-hi! I\'m Pāli! I sort whispers into indexes! wineventlog here, linux_secure there, firewall over THERE!' },
        { s: 'Pāli', t: 'The far watchtower\'s forwarder broke. Its scrolls are piling up on the floor! Can you carry them here?' },
        { s: 'Pāli', t: 'If a log only lives on the machine that wrote it, an attacker just deletes it. Event 1102! Central copies survive.' }
      ],
      again: [{ s: 'Pāli', t: 'Index = which shelf. Sourcetype = which language the scroll is written in. Easy!' }] },

    { type: 'station', id: 'spl_forge', model: 'terminal', label: 'The Question Engine', x: -17, z: -14,
      objective: 'Forge a search in the question engine',
      teach: [
        { t: 'Splunk keeps events in indexes. Each event has a sourcetype (its format), a host and a source. Start by saying where to look: index=auth.' },
        { t: 'Then pipe | the results through commands, like a shell.',
          d: { type: 'table', rows: [['SPL', 'Does'], ['index=web status=404', 'find events'], ['| stats count by clientip', 'count per value'], ['| where count > 100', 'filter the results'], ['| timechart span=1h count', 'count over time'], ['| top limit=5 uri', 'most common values']] } }
      ],
      challenge: { kind: 'fields', q: 'Forge the search: count failed SSH logins per source in the auth index, keep those over 20, loudest first.',
        fields: [
          { label: '1. Where to look', options: ['table=auth', 'index=auth sourcetype=linux_secure "Failed password"', 'from auth select *'], answer: 1 },
          { label: '2. Count per source', options: ['| count src_ip', '| group by src_ip', '| stats count by src_ip'], answer: 2 },
          { label: '3. Keep the loud ones', options: ['| where count > 20', '| having count > 20', '| filter 20'], answer: 0 },
          { label: '4. Loudest first', options: ['| order desc', '| sort - count', '| top desc'], answer: 1 }
        ],
        hint: 'Search first, then shape: stats to count, where to filter, sort - to put big numbers on top.',
        why: 'index=auth sourcetype=linux_secure "Failed password" | stats count by src_ip | where count > 20 | sort - count. Search, then shape.' },
      learn: { title: 'Splunk SPL', text: 'Search: index=… sourcetype=… keywords. Then pipe: stats count by field, where (filter), sort - count, timechart span=1h count, top limit=10 field. Save a search as an alert (correlation rule) or a dashboard panel.' } },

    { type: 'sign', id: 'siem_sign', model: 'banner', label: 'Other ledgers', x: -5, z: -7,
      text: 'Other archives, other tongues: Elastic/Kibana KQL: event.code : 4625 · Sentinel KQL (Kusto): SecurityEvent | where EventID == 4625 · QRadar AQL: SELECT … FROM events' },

    { type: 'clue', id: 'l20_clock_note', model: 'scroll', label: 'Bell-tower note', x: -28, z: -6, hidden: 'echo',
      title: 'Ghaṇṭā\'s bell-tower note',
      text: 'Seal-gate config: timezone = Asia/Kolkata (IST, UTC+5:30). Domain controller and archive: UTC. "Nobody told the gate to log in UTC. Sorry. — G."' },

    // ---------------- East: event shelves and the time-bells ----------------
    { type: 'station', id: 'event_ids', model: 'shelf', label: 'Shelf of Windows Events', x: 16, z: 11,
      objective: 'Match the Windows event numbers',
      teach: [
        { t: 'Windows writes Security log events with IDs. Five every analyst knows by heart:',
          d: { type: 'table', rows: [['ID', 'Meaning'], ['4624', 'Successful logon'], ['4625', 'Failed logon'], ['4672', 'Special (admin) privileges at logon'], ['4688', 'New process created'], ['4720', 'User account created']] } },
        { t: '4624 has a Logon Type: 2 at the keyboard, 3 over the network, 10 Remote Desktop. Sysmon adds richer events: 1 process create, 3 network connection.' }
      ],
      challenge: { kind: 'match', q: 'Match each event to what it whispers.',
        pairs: [
          ['4624', 'A logon succeeded'],
          ['4625', 'A logon failed'],
          ['4672', 'Admin-level privileges given to a new logon'],
          ['4688', 'A new process was created'],
          ['4720', 'A user account was created'],
          ['Sysmon 1', 'Process created, with hashes and command line']
        ],
        hint: '4624 and 4625 are neighbours: success and failure.',
        why: 'Many 4625 then a 4624 = a guess that worked. A 4720 right after = a backdoor account. And 1102 = someone cleared the log.' },
      learn: { title: 'Windows Event IDs', text: '4624 logon OK · 4625 logon failed · 4672 admin privileges at logon · 4688 process created · 4720 account created · 1102 audit log cleared. Sysmon (Sysinternals) adds detail: 1 process create with hashes, 3 network connection.' } },

    { type: 'npc', id: 'ghanta', model: 'monk', label: 'Ghaṇṭā the Bell-Ringer', x: 14, z: 0,
      talk: [
        { s: 'Ghaṇṭā', t: 'Dong. I ring the hours. The great bell hears the stars; I copy it, and the archive copies me.' },
        { s: 'Ghaṇṭā', t: 'If two scrolls disagree about the time, you cannot tell which came first. Then your story is fiction.' },
        { s: 'Ghaṇṭā', t: 'Ring my bells outward from the source of time. And please: I sleep at sunset. Every night.' }
      ],
      again: [{ s: 'Ghaṇṭā', t: 'UTC in every log, child. Convert at the end, for humans. Never in the middle. Dong.' }] },

    { type: 'beacons', id: 'time_bells', label: 'Time-Bells', points: [[26, 3], [20, -5], [26, -12], [20, -19]],
      ordered: true, shape: 'chain',
      prompt: 'Ring the bells outward from the source of time: stratum 0 clock, stratum 1 server, stratum 2 server, the archive\'s log servers.',
      objective: 'Ring the time-bells in stratum order',
      learn: { title: 'NTP & time sync', text: 'NTP (UDP 123) syncs clocks in strata: stratum 0 is a reference clock (atomic, GPS), stratum 1 servers read it, stratum 2 sync from those. Unsynced clocks make logs impossible to order. Log in UTC.' } },

    { type: 'hazard', id: 'worm_east', kind: 'worm', path: [[13, -8.5], [29, -8.5]], speed: 3, radius: 0.8 },

    { type: 'clue', id: 'l20_dashboard', model: 'scroll', label: 'Dashboard tile', x: 9, z: -13,
      title: 'Dashboard tile: timechart',
      text: 'index=wineventlog EventCode=4625 | timechart span=5m count → a sharp spike 22:00–22:10 UTC, then silence. Silence after a spike: did they get in?' },

    { type: 'courier', id: 'forwarder_run', model: 'chest', label: 'Watchtower scrolls', x: 27, z: 26,
      objective: 'Carry the watchtower\'s logs to Pāli', item: 'Firewall syslog bundle (port 514)', to: 'pali',
      learn: { title: 'Centralised logging', text: 'Agents and forwarders ship logs to one place: Splunk Universal Forwarder, Elastic Agent/Beats, rsyslog or syslog-ng (514, or TLS 6514), Windows Event Forwarding. Attackers wipe local logs (1102); central copies survive.' } },

    { type: 'clue', id: 'l20_win_scroll', model: 'scroll', label: 'Sealed Windows scroll', x: 26, z: -27, hidden: 'sight',
      title: 'Domain controller log (sealed)',
      text: '22:10:40 UTC · EventID 4624 · Account: ghanta · Logon Type: 10 · Source Network Address: 198.51.100.9. Then 4672 for ghanta. Then 4720: svc-backup2.' },

    // hazards in the aisles, and Vritra's coil before the vault
    { type: 'hazard', id: 'whisper_c', kind: 'noise', path: [[-7, 7], [7, 7]], speed: 3, radius: 0.8, chase: 5 },
    { type: 'hazard', id: 'coil', kind: 'serpent', path: [[-13, -18], [13, -18]], speed: 2, radius: 1.5 },

    // shelf rows (walls)
    { type: 'wall', from: [-30, -5], to: [-22, -5], h: 2.5 },
    { type: 'wall', from: [-12, -5], to: [-8, -5], h: 2.5 },
    { type: 'wall', from: [6, 5], to: [11, 5], h: 2.5 },
    { type: 'wall', from: [-28, 17], to: [-22, 17], h: 2.5 },
    { type: 'wall', from: [21, 17], to: [30, 17], h: 2.5 },
    // vault vestibule
    { type: 'wall', from: [-7, -23], to: [-3, -23], h: 2 },
    { type: 'wall', from: [3, -23], to: [7, -23], h: 2 },
    { type: 'wall', from: [-7, -23], to: [-7, -32], h: 2 },
    { type: 'wall', from: [7, -23], to: [7, -32], h: 2 },

    // ---------------- Deco: an archive by lamplight ----------------
    { type: 'deco', model: 'shelf', x: -26, z: 21 },
    { type: 'deco', model: 'shelf', x: -21, z: 21 },
    { type: 'deco', model: 'shelf', x: 22, z: 21 },
    { type: 'deco', model: 'shelf', x: 27, z: 20 },
    { type: 'deco', model: 'bookstack', x: -3, z: 21 },
    { type: 'deco', model: 'bookstack', x: 3, z: 12 },
    { type: 'deco', model: 'lamp', x: -4, z: 16 },
    { type: 'deco', model: 'lamp', x: 4, z: 16 },
    { type: 'deco', model: 'shelf', x: -26, z: -2 },
    { type: 'deco', model: 'bookstack', x: -22, z: 4 },
    { type: 'deco', model: 'scroll', x: -19, z: 5 },
    { type: 'deco', model: 'scroll', x: -11, z: 15 },
    { type: 'deco', model: 'server', x: -24, z: -12 },
    { type: 'deco', model: 'server', x: -24, z: -16 },
    { type: 'deco', model: 'shelf', x: -10, z: -10 },
    { type: 'deco', model: 'bell', x: 28, z: 7 },
    { type: 'deco', model: 'bell', x: 18, z: -1 },
    { type: 'deco', model: 'bell', x: 17, z: -15 },
    { type: 'deco', model: 'tower', x: 28, z: 29 },
    { type: 'deco', model: 'antenna', x: 22, z: 26 },
    { type: 'deco', model: 'bookstack', x: 12, z: -24 },
    { type: 'deco', model: 'shelf', x: -14, z: -26 },
    { type: 'deco', model: 'lamp', x: -8.5, z: -22 },
    { type: 'deco', model: 'lamp', x: 8.5, z: -22 },
    { type: 'deco', model: 'statue', x: -4.5, z: -29 },
    { type: 'deco', model: 'statue', x: 4.5, z: -29 },
    { type: 'deco', model: 'pillar', x: -12, z: -22 },
    { type: 'deco', model: 'pillar', x: 12, z: -20 },
    { type: 'deco', model: 'chest', x: -27, z: -27 },
    { type: 'deco', model: 'pot', x: 0, z: 3 }
  ],
  vault: {
    x: 0, z: -28, title: 'The Seal of the Last Whisper',
    intro: [{ s: 'Akhilā', t: 'Four locks. Together they tell tonight\'s story. Get the story right, and the archive opens.' }],
    locks: [
      { name: 'Lock of the Quiet Intruder', clues: ['l20_win_scroll', 'l20_pali_guess'],
        challenge: { kind: 'input', q: 'Splunk ranks the failures. The sealed Windows scroll shows who got IN. Which source IP is the real intruder?',
          d: { type: 'table', rows: [['src_ip', 'failed logins (count)'], ['203.0.113.77', '1488'], ['198.51.100.9', '41'], ['10.20.0.15', '3']] },
          answers: ['198.51.100.9'], placeholder: 'an IP address',
          hint: 'Loud is not the same as successful. Which IP has a 4624 after its failures? Cipher Sight (R) reads the sealed scroll.',
          why: 'The loud sprayer never got in. 41 quiet guesses then a 4624 (type 10, RDP) from 198.51.100.9 did. Correlate failures with successes.' } },
      { name: 'Lock of the Crooked Clocks', clues: ['l20_clock_note', 'l20_dashboard'],
        challenge: { kind: 'order', q: 'Rebuild tonight\'s timeline, earliest first. Careful: the Seal-gate and the domain controller (DC) log in different time zones.',
          items: ['Gate 03:40:05 IST: 41st failed login, 198.51.100.9', 'DC 22:10:40 UTC: 4624 ghanta, logon type 10', 'DC 22:10:41 UTC: 4672 special privileges, ghanta', 'DC 22:12:30 UTC: 4720 account svc-backup2 created', 'Gate 03:43:00 IST: 9 MB sent to 198.51.100.9'],
          hint: 'IST is UTC + 5:30. So 03:40 IST is 22:10 UTC on the evening before.',
          why: '03:40:05 IST = 22:10:05 UTC, just before the 4624. 03:43:00 IST = 22:13:00 UTC, the last step. Without time sync and UTC, the story scrambles.' } },
      { name: 'Lock of the Tripwire',
        challenge: { kind: 'fields', q: 'Forge a correlation rule: alert when one source has more than 10 failed logons AND at least one success in the last hour.',
          fields: [
            { label: 'Search', options: ['index=web status=404 earliest=-1h', 'index=wineventlog EventCode IN (4624, 4625) earliest=-1h', 'index=wineventlog EventCode=4720'], answer: 1 },
            { label: 'Count per source', options: ['| top limit=5 src_ip', '| timechart count', '| stats count(eval(EventCode=4625)) AS fails, count(eval(EventCode=4624)) AS wins by src_ip'], answer: 2 },
            { label: 'Fire when', options: ['| where fails > 10 AND wins > 0', '| where wins > 10', '| where fails = 0'], answer: 0 }
          ],
          hint: 'You need both kinds of event, a count of each per source, then a condition that needs both.',
          why: 'Search both IDs, count fails and wins per src_ip, alert when fails > 10 AND wins > 0. Saved as a scheduled alert, that is a correlation rule.' } },
      { name: 'Lock of Three Tongues',
        challenge: { kind: 'sort', q: 'The trail crosses three realms with three SIEMs. Sort each query by its language.',
          buckets: ['Splunk SPL', 'Elastic KQL (Kibana)', 'Sentinel KQL (Kusto)'],
          items: [
            ['index=win EventCode=4625 | stats count by user', 0],
            ['event.code : 4625 and user.name : ghanta', 1],
            ['SecurityEvent | where EventID == 4625', 2],
            ['| timechart span=1h count', 0],
            ['source.ip : "198.51.100.0/24"', 1],
            ['SigninLogs | summarize count() by UserPrincipalName', 2],
            ['index=fw action=blocked | top limit=5 dest_port', 0],
            ['host.name : "seals-gw" and not event.outcome : success', 1]
          ],
          hint: 'Pipes with index= are Splunk. field : value is Kibana. A table name, then | where or | summarize, is Kusto.',
          why: 'Same questions, three tongues. Two are both called "KQL": Kibana Query Language (Elastic) and Kusto Query Language (Sentinel).' } }
    ]
  }
});
