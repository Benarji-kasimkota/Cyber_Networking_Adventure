// NETWEAVER — Level 32: The Glass Keep  (Guild of the Banyan)
// Act IV. Teaches: Windows basics: the folders of C:\, PowerShell and cmd, NTFS permissions and icacls,
// standard users, administrators and UAC, the registry and programs that start by themselves. No new ability.
GAME.registerLevel({
  id: 32,
  title: 'The Glass Keep',
  realm: 'The Eastern Slope of Mount Lumen',
  concept: 'Windows basics: folders, PowerShell, NTFS permissions, users and UAC, the registry and startup programs',
  designer: 'Guild of the Banyan',
  theme: 'light',
  size: [64, 68],
  start: [0, 30],
  unlock: null,

  intro: [
    { s: 'Mira', t: 'You speak the shell now, {name}. But half the Net\'s desks and offices run another tongue: Windows.' },
    { s: 'Mira', t: 'Ada sends word. The Glass Keep on the eastern slope has a problem she cannot fix from a Linux prompt.' },
    { s: 'Mira', t: 'Orla keeps the Keep. Her newest helper, Tam, says a little black window flashes every time he signs in.' },
    { s: 'Mira', t: 'A window that flashes and vanishes is rarely a good sign. Learn the Keep, then find out what is starting itself.' }
  ],

  outro: [
    { s: 'Orla', t: 'Folders, PowerShell, NTFS, UAC and the Run key. You read Windows like a native, {name}.' },
    { if: 'l32_standard',
      then: [{ s: 'Orla', t: 'And Tam stays a standard user. Whatever sneaks in next will find far less power waiting for it.' }],
      else: [{ s: 'Orla', t: 'And Tam has a separate admin account for installs only. His everyday account stays plain and safe.' }] },
    { s: 'Mira', t: 'Linux in the Root Halls, Windows in the Glass Keep. Most attacks you will ever trace land on one of the two.' },
    { s: 'Mira', t: 'The Net keeps growing. So will you.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'orla', model: 'elder', label: 'Orla, glass-keeper', x: -18, z: 22,
      talk: [
        { s: 'Orla', t: 'Ada\'s messenger! Good. I am Orla. I keep the Windows machines of the Keep, all four hundred of them.' },
        { s: 'Orla', t: 'Windows has two shells. cmd is the old one. PowerShell is the new one, and it speaks in verbs and nouns: Get-Process.' },
        { s: 'Orla', t: 'Paths use a backslash here, like C:\\Users\\tam. Upper or lower case does not matter to Windows.' },
        { s: 'Orla', t: 'Take my keeper\'s card. The Glass Door at the back asks about all of it.' },
        { give: 'orla_card' }
      ],
      again: [{ s: 'Orla', t: 'Stuck in PowerShell? Get-Help and the command\'s name. It is the Windows cousin of man.' }] },

    { type: 'npc', id: 'tam', model: 'merchant', label: 'Tam, helper', x: 18, z: 22,
      talk: [
        { s: 'Tam', t: 'Every sign-in, a black box pops up and closes. It\'s been doing it since I installed a free "updater" last week.' },
        { s: 'Tam', t: 'I wrote down what Task Manager showed me. The note is around here somewhere.' },
        { s: 'Tam', t: 'Honestly, if I were an admin on my PC, I could fix all this myself. Orla could just make me one.' },
        { choice: { prompt: 'Tam: "Will you ask Orla to make me an administrator?"', options: [
          { text: 'Keep Tam a standard user. An admin approves installs.', vigilance: 1, seeds: 1, set: { l32_standard: true },
            reply: [{ s: 'Orla', t: 'Right. Whatever Tam runs gets Tam\'s small power, and the updater would have had no admin rights either. Take a seed.' }] },
          { text: 'Give Tam a separate admin account, only for installs.', harmony: 1, set: { l32_split: true },
            reply: [{ s: 'Orla', t: 'Fair. Everyday work as tam, installs as tam-adm, and UAC asks each time. Two accounts, one careful helper.' }] }
        ] } }
      ],
      again: [
        { if: 'l32_standard',
          then: [{ s: 'Tam', t: 'Standard user it is. Orla says most malware hopes you\'re an admin. I\'d rather disappoint it.' }],
          else: [{ s: 'Tam', t: 'My admin account has a different password and I only use it for installs. Orla checks the logs anyway.' }] }
      ] },

    { type: 'npc', id: 'bex', model: 'scribe', label: 'Bex, log-reader', x: -24, z: -24,
      talk: [
        { s: 'Bex', t: 'Windows keeps its diary in Event Viewer. The Security log holds every sign-in, good and bad.' },
        { s: 'Bex', t: 'Last night something signed in to Tam\'s PC over the network, then made a new account. I can\'t read the rest.' },
        { s: 'Bex', t: 'The faint lines only show to Cipher Sight (R). Echo (Q) finds torn paper. The door will want both.' }
      ],
      again: [{ s: 'Bex', t: '4625 is a failed sign-in, 4624 a good one, 4720 a new account. Learn those three and you can read most break-ins.' }] },

    // ---------- trials ----------
    { type: 'station', id: 'drive_hall', model: 'arch', label: 'The Hall of C:\\', x: 0, z: 17,
      objective: 'Learn the main Windows folders',
      teach: [
        { t: 'Windows gives each drive a letter. The system lives on C:. Every file has a path like C:\\Users\\tam\\Documents\\notes.txt.' },
        { t: 'A few folders matter on every Windows machine you will ever touch.',
          d: { type: 'table', rows: [['Folder', 'Holds'], ['C:\\Windows\\System32', 'Core system programs'], ['C:\\Users', 'Each user\'s own files'], ['C:\\Program Files', 'Installed apps'], ['AppData', 'Per-user app data, hidden'], ['%TEMP%', 'Temporary files']] } },
        { t: 'AppData hides inside each user folder. Its owner can write there without admin rights, so malware loves to sit in it.' }
      ],
      challenge: { kind: 'match', q: 'Match each Windows folder to what lives in it.',
        pairs: [['C:\\Windows\\System32', 'Core system programs'], ['C:\\Users', 'Users\' own files'], ['C:\\Program Files', 'Apps installed for everyone'], ['C:\\Users\\tam\\AppData', 'Tam\'s hidden app data'], ['%TEMP%', 'Temporary files']],
        hint: 'System32 is for the system itself. AppData sits inside one user\'s folder.',
        why: 'System32 for Windows, Users for people, Program Files for apps, AppData for each user\'s hidden app data, %TEMP% for scratch. A program running from AppData or Temp deserves a second look.' },
      learn: { title: 'The Windows folders', text: 'Drives get letters; the system is on C:. C:\\Windows\\System32 holds core programs, C:\\Users each person\'s files, C:\\Program Files installed apps, AppData (inside each user folder, hidden) per-user app data, %TEMP% scratch files. Paths use \\ and ignore case.' } },

    { type: 'station', id: 'ps_desk', model: 'terminal', label: 'The PowerShell Desk', x: -18, z: 7,
      objective: 'Run a first PowerShell command',
      teach: [
        { t: 'PowerShell commands are called cmdlets, and they read as Verb-Noun: Get-Process, Get-Service, Stop-Process.' },
        { t: 'Many old names still work as shortcuts. dir and ls both run Get-ChildItem. cd runs Set-Location. cls clears the screen.' },
        { t: 'Cmdlets pass whole objects down a pipe: Get-Process | Sort-Object CPU -Descending shows the programs that used the most CPU time first.' }
      ],
      challenge: { kind: 'input', q: 'In PowerShell, type one command that lists the programs running right now.',
        answers: ['Get-Process', 'gps', 'ps', 'tasklist', 'tasklist /v', 'tasklist.exe', 'Get-Process *', 'Get-Process;', 'gcim win32_process', 'gwmi win32_process', 'Get-CimInstance -ClassName Win32_Process', 'Get-WmiObject -Class Win32_Process', 'Get-Process | Sort-Object -Property CPU -Descending', 'gps | sort cpu -desc', 'ps | sort CPU -Descending', 'Get-Process | Sort-Object CPU', 'Get-Process | Format-Table', 'Get-Process | ft', 'Get-Process | Out-GridView', 'wmic process list brief', 'Get-Process | Sort-Object CPU -Descending', 'Get-Process | sort CPU -Descending', 'Get-CimInstance Win32_Process', 'Get-WmiObject Win32_Process'], placeholder: 'a command',
        hint: 'Verb-Noun. The verb for "show me" is Get. A running program is a process.',
        why: 'Get-Process lists running processes (gps and ps are its short names). tasklist is the old cmd way and still works. Task Manager shows the same list with a mouse.' },
      learn: { title: 'PowerShell and cmd', text: 'cmd is Windows\' older shell; PowerShell is the modern one. Cmdlets read as Verb-Noun: Get-Process, Get-Service, Get-ChildItem. Old names like dir, cd and ls still work as aliases. Pipes pass whole objects, so you can sort and filter them.' } },

    { type: 'station', id: 'cmdlet_rack', model: 'shelf', label: 'Orla\'s cmdlet rack', x: 18, z: 7,
      objective: 'Match each command to its job',
      teach: [
        { t: 'Get-ChildItem lists a folder. Get-Content shows a file. Get-Service lists the background services Windows runs.' },
        { t: 'whoami shows who you are. whoami /groups lists every group you are in. ipconfig /all shows the network settings.' },
        { t: 'Add -WhatIf to a risky cmdlet and it tells you what it would do, without doing it. Very handy before a delete.' }
      ],
      challenge: { kind: 'match', q: 'The rack got shuffled. Match each command to its job.',
        pairs: [['Get-ChildItem', 'List the files in a folder'], ['Get-Content notes.txt', 'Show the text of a file'], ['Get-Service', 'List background services'], ['whoami /groups', 'Show your groups'], ['ipconfig /all', 'Show network settings'], ['Get-Help', 'Read the manual for a command']],
        hint: 'Child items are the things inside a folder. Content is what is inside a file.',
        why: 'Get-ChildItem, Get-Content, Get-Service, whoami, ipconfig and Get-Help cover most first looks at a Windows machine. They only read, so they are safe to run anywhere.' },
      learn: { title: 'Everyday Windows commands', text: 'Get-ChildItem (dir, ls) lists a folder. Get-Content (type, cat) shows a file. Get-Service lists services. whoami /groups shows your groups. ipconfig /all shows network settings. Get-Help explains any cmdlet. -WhatIf previews a risky change.' } },

    { type: 'station', id: 'ntfs_gate', model: 'gate', label: 'The NTFS Gate', x: 0, z: -3,
      objective: 'Read NTFS permissions with icacls',
      teach: [
        { t: 'Windows disks use NTFS, and each file has a list of who may do what. The main rights: Read, Write, Modify and Full control.' },
        { t: 'Modify lets you change and delete. Full control adds changing the permissions themselves and taking ownership.' },
        { t: 'icacls shows the list in letters: F full, M modify, RX read and run, R read, W write. (I) means inherited from the folder above.' }
      ],
      challenge: { kind: 'fields', q: 'icacls report.docx shows:  KEEP\\orla:(F)  KEEP\\tam:(M)  BUILTIN\\Users:(I)(RX). Read each line.',
        fields: [
          { label: 'Orla can', options: ['read only', 'change the file only', 'do anything, even change who has access'], answer: 2 },
          { label: 'Tam can', options: ['read only', 'read, change and delete it', 'change who has access'], answer: 1 },
          { label: 'Everyone in Users can', options: ['nothing', 'read and run it', 'change it'], answer: 1 },
          { label: '(I) on the Users line means', options: ['it came from the folder above', 'it is ignored', 'it is an error'], answer: 0 } ],
        hint: 'F is full control, M is modify, RX is read and execute. (I) is short for inherited.',
        why: 'F lets Orla do everything, including changing permissions. M lets Tam read, change and delete. RX lets all users read and run it, and (I) says that right was inherited from the folder.' },
      learn: { title: 'NTFS permissions', text: 'NTFS files carry a list of who may do what: Read, Write, Modify (change and delete), Full control (also change permissions). icacls shows them as F, M, RX, R, W; (I) means inherited from the parent folder. An explicit Deny wins over an Allow.' } },

    { type: 'station', id: 'uac_shrine', model: 'altar', label: 'The Shrine of UAC', x: -18, z: -10,
      objective: 'Learn users, administrators and UAC',
      teach: [
        { t: 'Windows has standard users and administrators. Admins can install software, change settings and touch every file.' },
        { t: 'Even an admin runs with standard power most of the time. When a program wants more, User Account Control (UAC) asks first.' },
        { t: 'A standard user who hits UAC must type an admin\'s name and password. That pause is where many attacks stall.' }
      ],
      challenge: { kind: 'choice', q: 'Tam needs one printer driver installed. What is the safest way?',
        options: ['Make Tam a permanent local administrator', 'Tam stays standard; an admin approves the install at the UAC prompt', 'Turn off UAC on Tam\'s PC', 'Tell Tam the built-in Administrator password'], answer: 1,
        hint: 'Smallest power, shortest time, with someone who knows what they are approving.',
        why: 'Tam keeps standard rights and an admin approves this one install. Permanent admin, UAC turned off and a shared Administrator password all leave every future program with full power.' },
      learn: { title: 'Users, admins and UAC', text: 'Standard users cannot install software for the whole machine or change system settings; admins can. User Account Control (UAC) asks before a program gets admin power; a standard user needs an admin\'s credentials to pass it. Keep daily accounts standard.' } },

    { type: 'station', id: 'start_well', model: 'well', label: 'The Well of Startup', x: 18, z: -10,
      objective: 'Find where programs start themselves',
      teach: [
        { t: 'The registry is Windows\' big settings database. HKLM holds the machine\'s settings. HKCU holds the signed-in user\'s.' },
        { t: 'Some keys make programs start by themselves. ...\\CurrentVersion\\Run under HKCU runs a program each time that user signs in.' },
        { t: 'Other places do the same: the Startup folder, scheduled tasks and services. Task Manager\'s Startup tab shows many of them.' }
      ],
      challenge: { kind: 'match', q: 'Match each place to how it starts a program.',
        pairs: [['HKCU\\...\\CurrentVersion\\Run', 'At this user\'s sign-in'], ['HKLM\\...\\CurrentVersion\\Run', 'At any user\'s sign-in'], ['Task Scheduler', 'At a set time or event'], ['A service', 'In the background, often at boot'], ['The Startup folder', 'A shortcut dropped in a folder, opened at sign-in']],
        hint: 'HKCU is the Current User. HKLM is the Local Machine, so everyone on it.',
        why: 'Run keys, scheduled tasks, services and the Startup folder are the usual places attackers use to survive a restart. Defenders check all of them, often with Sysinternals Autoruns.' },
      learn: { title: 'The registry and startup programs', text: 'The registry stores Windows settings in hives: HKLM for the machine, HKCU for the current user. Run keys under ...\\CurrentVersion\\Run start programs at sign-in. Scheduled tasks, services and the Startup folder do too, and attackers use all four.' } },

    { type: 'beacons', id: 'path_lamps', label: 'Lamps of C:\\Users\\tam\\AppData', ordered: true, shape: 'chain', required: false,
      points: [[-28, 2], [-9, -15], [9, -15], [28, 2]],
      prompt: 'Walk the path C:\\Users\\tam\\AppData the way Windows reads it: the drive first, then Users, tam and AppData. West to east.',
      objective: 'Walk C:\\Users\\tam\\AppData, drive first',
      learn: { title: 'Reading a Windows path', text: 'A Windows path starts with the drive letter and a backslash (C:\\), then one folder at a time: Users, then tam, then AppData. Each \\ steps one folder deeper. Windows does not care about upper or lower case.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'orla_card', virtual: true, title: 'Orla\'s keeper card',
      text: 'Get-Process: what runs. Get-Service: what runs in the back. whoami: who am I. whoami /groups: my groups. icacls: who may touch it. UAC: ask first. Run keys: what starts itself.' },
    { type: 'clue', id: 'hosts_chalk', model: 'scroll', label: 'Chalk on the glass', x: 5, z: 21,
      title: 'Chalk on the glass', text: 'The hosts file lives where Linux keeps its own: in an etc folder. On Windows that etc sits under drivers, under System32.' },
    { type: 'clue', id: 'tam_note', model: 'scroll', label: 'Tam\'s note', x: 24, z: 16,
      title: 'Tam\'s note', text: 'Task Manager, Startup tab: "updater", publisher unknown, runs C:\\Users\\tam\\AppData\\Roaming\\upd.exe. Only starts when I sign in, not for Orla. — Tam' },
    { type: 'clue', id: 'acl_scrap', model: 'scroll', label: 'A torn printout', x: 28, z: -27, hidden: 'echo',
      title: 'A torn icacls printout', text: 'payroll.xlsx  KEEP\\Finance:(M)  KEEP\\tam:(R)  BUILTIN\\Administrators:(F)   (Tam is not in Finance. Tam is not an admin.)' },
    { type: 'clue', id: 'sec_log', model: 'scroll', label: 'Faint log lines', x: -28, z: -29, hidden: 'sight',
      title: 'Faint lines of the Security log', text: '4625 Administrator from 10.0.0.66 (x4). 4624 Administrator, logon type 3, from 10.0.0.66. 4720 account created: helpdesk2. 4732 helpdesk2 added to Administrators.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'macro_worm', kind: 'worm', path: [[-10, -24], [10, -24]], speed: 2.2, radius: 0.9 },
    { type: 'hazard', id: 'popup_noise', kind: 'noise', path: [[-7, -9], [7, -9]], speed: 2.4, radius: 0.8 },
    { type: 'hazard', id: 'east_flood', kind: 'flood', path: [[22, -6], [30, -6]], speed: 2, radius: 0.9, chase: 5 },

    // ---------- signs ----------
    { type: 'sign', id: 'prompt_sign', model: 'banner', label: 'Orla\'s sign', x: -7, z: 27,
      text: 'PS C:\\Users\\tam>  PS means PowerShell. The path is where you stand. A title bar that says Administrator means every command has admin power.' },

    // ---------- walls ----------
    { type: 'wall', from: [-32, 12], to: [-9, 12], h: 2.5 },
    { type: 'wall', from: [9, 12], to: [32, 12], h: 2.5 },
    { type: 'wall', from: [-32, -20], to: [-5, -20], h: 2.5 },
    { type: 'wall', from: [5, -20], to: [32, -20], h: 2.5 },

    // ---------- deco ----------
    { type: 'deco', model: 'terminal', x: -28, z: 30 }, { type: 'deco', model: 'terminal', x: -25, z: 30 },
    { type: 'deco', model: 'terminal', x: 25, z: 30 }, { type: 'deco', model: 'terminal', x: 28, z: 30 },
    { type: 'deco', model: 'lamp', x: -3, z: 13.5 }, { type: 'deco', model: 'lamp', x: 3, z: 13.5 },
    { type: 'deco', model: 'mirror', x: -10, z: 25 }, { type: 'deco', model: 'mirror', x: 10, z: 25 },
    { type: 'deco', model: 'bookstack', x: -24, z: 19 }, { type: 'deco', model: 'server', x: 13, z: 17 },
    { type: 'deco', model: 'router', x: -27, z: 8 }, { type: 'deco', model: 'switch', x: 27, z: 8 },
    { type: 'deco', model: 'pillar', x: -7, z: 2 }, { type: 'deco', model: 'pillar', x: 7, z: 2 },
    { type: 'deco', model: 'crystal', x: -14, z: 0 }, { type: 'deco', model: 'crystal', x: 14, z: 0, scale: 1.2 },
    { type: 'deco', model: 'mirror', x: -27, z: -14 }, { type: 'deco', model: 'mirror', x: 27, z: -14 },
    { type: 'deco', model: 'chest', x: -24, z: -6 }, { type: 'deco', model: 'antenna', x: 24, z: -2 },
    { type: 'deco', model: 'server', x: -14, z: -28 }, { type: 'deco', model: 'server', x: 14, z: -28 },
    { type: 'deco', model: 'statue', x: -6, z: -31 }, { type: 'deco', model: 'statue', x: 6, z: -31 },
    { type: 'deco', model: 'lamp', x: -4, z: -21.5 }, { type: 'deco', model: 'lamp', x: 4, z: -21.5 },
    { type: 'deco', model: 'bookstack', x: -20, z: -29 }, { type: 'deco', model: 'tower', x: -30, z: 22 },
    { type: 'deco', model: 'tower', x: 30, z: 22 }
  ],

  vault: {
    x: 0, z: -29, title: 'The Glass Door',
    intro: [
      { s: 'Orla', t: 'The Glass Door. It opens for someone who can read a Windows machine the way an attacker does.' },
      { s: 'Bex', t: 'Did you find my faint lines? The door asks about the new account. Doors always ask.' }
    ],
    locks: [
      { name: 'The Path Lock', clues: ['hosts_chalk'],
        challenge: { kind: 'choice', q: 'From the chalk: where does Windows keep its hosts file?',
          options: ['C:\\Windows\\System32\\drivers\\etc\\hosts', 'C:\\etc\\hosts', 'C:\\Users\\tam\\etc\\hosts', 'C:\\Program Files\\etc\\hosts'], answer: 0,
          hint: 'System32, then drivers, then etc.',
          why: 'C:\\Windows\\System32\\drivers\\etc\\hosts. It maps names to addresses before DNS is asked, so malware sometimes edits it to send a bank\'s name somewhere else.' } },
      { name: 'The Permission Lock', clues: ['acl_scrap'],
        challenge: { kind: 'choice', q: 'From the torn icacls line: what can Tam do with payroll.xlsx?',
          options: ['Read it, change it and delete it', 'Read it, but not change it', 'Nothing at all', 'Change who may open it'], answer: 1,
          hint: 'Tam is not in Finance and not an admin, so only his own line counts.',
          why: 'KEEP\\tam:(R) is read only. Finance has M (modify) and Administrators have F (full control), but Tam is in neither group.' } },
      { name: 'The Log Lock', clues: ['sec_log'],
        challenge: { kind: 'fields', q: 'From the faint Security log lines, read what happened.',
          fields: [
            { label: 'Event 4625 means', options: ['a failed sign-in', 'a good sign-in', 'a new account'], answer: 0 },
            { label: 'The account the intruder made', options: ['Administrator', 'helpdesk2', 'tam'], answer: 1 },
            { label: 'The event that put it in Administrators', options: ['4624', '4720', '4732'], answer: 2 } ],
          hint: 'Four failures, one success, then a new account that joins a group.',
          why: 'Four 4625 failures, then a 4624: the guess worked. 4720 made helpdesk2 and 4732 added it to Administrators: a backdoor. Disable it, and reset the Administrator password.' } },
      { name: 'The Startup Lock', clues: ['tam_note'],
        challenge: { kind: 'choice', q: 'From Tam\'s note: upd.exe starts only when Tam signs in. Where is Windows most likely told to run it?',
          options: ['A Run key under HKCU', 'A Run key under HKLM', 'The hosts file', 'C:\\Windows\\System32'], answer: 0,
          hint: 'Only for Tam, not for Orla. Whose settings does HKCU hold?',
          why: 'HKCU holds the current user\'s settings, so its Run key starts upd.exe only at Tam\'s sign-in. HKLM would start it for everyone, and a standard user can write HKCU but not HKLM. Remove the key and the file, then scan.' } }
    ]
  },

  lesson: {
    title: 'Windows basics',
    phase: 'Roadmap: Windows and PowerShell',
    idea: [
      'Most office desks run Windows, so most attacks and most help-desk and SOC tickets start on a Windows machine.',
      'Know the folders: C:\\Windows\\System32 for the system, C:\\Users for people, Program Files for apps, and AppData and Temp, where malware likes to hide.',
      'NTFS permissions decide who may read, change or fully control each file, and users should work as standard users, with UAC asking before admin power.',
      'PowerShell reads and changes almost everything, and the registry, Run keys, services and scheduled tasks show what starts by itself.'
    ],
    terms: [
      ['PowerShell', 'Windows\' modern shell, with Verb-Noun commands called cmdlets'],
      ['NTFS', 'The Windows file system, with a permission list on every file'],
      ['icacls', 'The command that shows and changes NTFS permissions'],
      ['UAC', 'User Account Control: the prompt before a program gets admin power'],
      ['Registry', 'Windows\' settings database, split into hives like HKLM and HKCU'],
      ['Run key', 'A registry key that starts a program at sign-in']
    ],
    world: 'On a real SOC, an alert about a strange program often ends with someone running Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run and, from an admin PowerShell, Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} on the PC, or opening Sysinternals Autoruns. Windows questions come up in nearly every help-desk, SOC and pentest interview.',
    tryIt: {
      title: 'Look around your own Windows PC',
      steps: [
        'Open PowerShell from the Start menu (no need to run it as administrator). On a Mac or Linux you can install PowerShell too, but icacls and the registry are Windows only.',
        'Type whoami /groups and look for Administrators. If it says Group used for deny only, you are an admin, but UAC is holding that power back.',
        'Type Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 to see the five programs that used the most CPU time.',
        'Type icacls $HOME\\Documents and read who may do what with your Documents folder.',
        'Type Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run to see what starts when you sign in.'
      ],
      look: 'These commands only read, so they change nothing. In icacls, (OI)(CI) mean the right passes down to files and subfolders. If the Run key lists something you do not recognise, look it up before you remove it.'
    },
    interview: [
      { q: 'What is the difference between a standard user and an administrator, and what does UAC do?',
        a: 'A standard user cannot install software for the whole machine or change system settings; an administrator can. UAC asks for approval before a program gets admin power, and a standard user must enter an admin\'s credentials. Daily work should use a standard account, so malware gets less power.' },
      { q: 'Where do attackers hide programs so they start again after a restart?',
        a: 'Run and RunOnce keys under HKCU and HKLM, the Startup folder, scheduled tasks, services, and WMI event subscriptions. Defenders check them with Task Manager, Autoruns, Get-ScheduledTask and Get-Service.' },
      { q: 'What do F, M and RX mean in icacls output, and what wins when rights conflict?',
        a: 'F is full control, M is modify (read, change, delete), RX is read and execute. (I) means inherited. An explicit Deny wins over an Allow, and when share and NTFS permissions both apply, the stricter one wins.' },
      { q: 'How would you find failed logons on a Windows machine?',
        a: 'Open Event Viewer, Windows Logs, Security, and filter for event ID 4625. In an admin PowerShell: Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625}. Look at the account, the source address and whether a 4624 success follows.' }
    ]
  }
});
