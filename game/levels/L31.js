// NETWEAVER — Level 31: The Root Halls  (Guild of the Banyan)
// Act IV opens after the ending. Teaches: the Linux file tree, paths, pwd/ls/cd, everyday commands,
// permissions (rwx, chmod numbers), users, root and sudo, grep, pipes and logs. No new ability.
GAME.registerLevel({
  id: 31,
  title: 'The Root Halls',
  realm: 'Beneath Mount Lumen',
  concept: 'The Linux command line: the file tree, paths, commands, permissions, users, sudo, grep and pipes',
  designer: 'Guild of the Banyan',
  theme: 'dark',
  size: [64, 68],
  start: [0, 30],
  unlock: null,

  intro: [
    { s: 'Mira', t: 'The Heart beats again, {name}. But a Net is only as strong as the machines underneath it.' },
    { s: 'Mira', t: 'Below the summit lie the Root Halls. Nearly every server on the Net speaks one tongue down here: the Linux shell.' },
    { s: 'Mira', t: 'No spells. You type a command, then the Enter key, and the machine answers in plain text.' },
    { s: 'Mira', t: 'Find Ada, the root-keeper. Her apprentice is Pip. Yes, little Pip from the Still Well. Taller now, and twice as curious.' },
    { s: 'Mira', t: 'He has locked himself out of his own notes. Again.' }
  ],

  outro: [
    { s: 'Ada', t: 'pwd, ls, cd, grep, chmod, sudo. You speak shell now, {name}. The Root Door agrees.' },
    { if: 'l31_least',
      then: [{ s: 'Ada', t: 'And Pip has only the access he needs. That is how good admins sleep at night.' }],
      else: [{ s: 'Ada', t: 'And Pip used sudo once, and the log wrote it down. Kind, and still careful.' }] },
    { s: 'Mira', t: 'Every server you will ever defend, every attack you will trace, starts at a prompt like this one.' },
    { s: 'Mira', t: 'The Net keeps growing. So will you.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'ada', model: 'elder', label: 'Ada, root-keeper', x: -18, z: 22,
      talk: [
        { s: 'Ada', t: 'A new face. Good. I am Ada. I keep the machines that keep the Net.' },
        { s: 'Ada', t: 'Down here we talk to machines through the shell. You type a line, the machine runs it, and prints the answer.' },
        { s: 'Ada', t: 'A command is a verb, then options with a dash, then what to act on. ls -l /etc means: list, long form, the settings folder.' },
        { s: 'Ada', t: 'Here is my command card. Keep it in your satchel. The Root Door asks about all of it.' },
        { give: 'ada_card' }
      ],
      again: [{ s: 'Ada', t: 'Stuck on a command? Type man and its name. The manual is always there, and it never sighs at you.' }] },

    { type: 'npc', id: 'pip', model: 'child', label: 'Pip, apprentice', x: 18, z: 22,
      talk: [
        { s: 'Pip', t: 'Don\'t laugh. I ran chmod 000 on my own notes. Now I can\'t open them. Only root still could.' },
        { s: 'Pip', t: 'I left a sticky note about what I actually wanted. It is around here somewhere.' },
        { s: 'Pip', t: 'Ada says I own them, so chmod can fix it. But I\'d like root power too. Forever, ideally.' },
        { choice: { prompt: 'Pip: "Can you get me the access to fix things myself?"', options: [
          { text: 'Add Pip to the keepers group only.', vigilance: 1, seeds: 1, set: { l31_least: true },
            reply: [{ s: 'Ada', t: 'Least privilege: just the access the job needs, nothing more. Fewer keys, fewer ways to get hurt. Take a seed.' }] },
          { text: 'Let Pip use sudo for this one fix, and log it.', harmony: 1, set: { l31_sudo: true },
            reply: [{ s: 'Ada', t: 'Generous, and sudo writes every use to the auth log. Trust, with a record. I can live with that.' }] }
        ] } }
      ],
      again: [
        { if: 'l31_least',
          then: [{ s: 'Pip', t: 'Keepers group. Not exactly forever power. But I can read the shared scripts now.' }],
          else: [{ s: 'Pip', t: 'One sudo, one fix, one line in the log. Ada reads that log every morning, you know.' }] }
      ] },

    { type: 'npc', id: 'wren', model: 'scribe', label: 'Wren, log-reader', x: -24, z: -24,
      talk: [
        { s: 'Wren', t: 'Shh. I am reading. Logs are the machine\'s diary, and this one is gossiping.' },
        { s: 'Wren', t: 'Every sign-in lands in /var/log/auth.log. Someone has been knocking on root\'s door all night.' },
        { s: 'Wren', t: 'The faint lines only show to Cipher Sight (R). Echo (Q) finds torn paper. Count the failures before the door.' }
      ],
      again: [{ s: 'Wren', t: 'grep finds the lines. A pipe into wc -l counts them. That is half of my job, honestly.' }] },

    // ---------- trials ----------
    { type: 'station', id: 'file_tree', model: 'tree', label: 'The File Tree', x: 0, z: 17,
      objective: 'Learn the file tree and its folders',
      teach: [
        { t: 'Linux keeps everything in one tree. The top is / (called root). Every file has a path from there, like /home/pip/notes.txt.' },
        { t: 'A few folders matter most. You will meet them on every server you ever touch.',
          d: { type: 'table', rows: [['Folder', 'Holds'], ['/etc', 'Settings files'], ['/home', 'Each user\'s own files'], ['/var/log', 'Logs'], ['/tmp', 'Scratch files'], ['/bin', 'Commands']] } },
        { t: 'A path that starts with / is absolute. One without it is relative to where you stand. .. means the folder above.' }
      ],
      challenge: { kind: 'match', q: 'Match each folder to what lives in it.',
        pairs: [['/etc', 'System settings'], ['/home', 'Users\' own files'], ['/var/log', 'Log files'], ['/tmp', 'Scratch files, wiped often'], ['/bin', 'Basic commands like ls']],
        hint: 'Logs are variable data: they grow all the time. Settings are "et cetera", the odds and ends.',
        why: 'Settings in /etc, people in /home, logs in /var/log, scratch in /tmp, commands in /bin. Knowing the map is half of finding anything.' },
      learn: { title: 'The Linux file tree', text: 'One tree from / (root). /etc holds settings, /home holds users\' files, /var/log holds logs, /tmp holds scratch files, /bin holds commands. An absolute path starts with /. A relative path starts from where you are; .. is one folder up.' } },

    { type: 'station', id: 'walk_shell', model: 'terminal', label: 'The Walking Terminal', x: -18, z: 7,
      objective: 'Move around: pwd, ls and cd',
      teach: [
        { t: 'pwd prints where you are. ls lists what is here. ls -la also shows hidden files (names that start with a dot) and details.' },
        { t: 'cd moves you. cd /var/log goes there from anywhere. cd .. goes up one folder. cd ~ (or plain cd) takes you home.' },
        { t: 'The shell can finish a long name for you, so admins almost never type a whole path.' }
      ],
      challenge: { kind: 'input', q: 'You are in /home/pip. Type one command that moves you up to /home.',
        answers: ['cd ..', 'cd ../', 'cd /home', 'cd /home/', 'cd ~/..', 'cd ~/../'], placeholder: 'a command',
        hint: 'Two dots mean the folder above this one.',
        why: 'cd .. climbs one folder, from /home/pip to /home. cd /home works too: absolute paths work anywhere. Mind the space: cd.. is a typo.' },
      learn: { title: 'pwd, ls and cd', text: 'pwd prints your current folder. ls lists files; ls -la adds hidden dot-files, owners, sizes and permissions. cd moves: cd /var/log (absolute), cd .. (up one), cd ~ (home). Tab completes names for you.' } },

    { type: 'station', id: 'tool_rack', model: 'shelf', label: 'Ada\'s tool rack', x: 18, z: 7,
      objective: 'Match each command to its job',
      teach: [
        { t: 'Most commands do one small job well. cat shows a file. cp copies. mv moves or renames. rm deletes. mkdir makes a folder.' },
        { t: 'rm has no bin to rescue things from. rm -r deletes a folder and all of it. Read the line twice before you run it.' },
        { t: 'Lost? man ls shows the manual for ls. Most commands also explain themselves with --help.' }
      ],
      challenge: { kind: 'match', q: 'Ada\'s rack got shuffled. Match each command to its job.',
        pairs: [['cat notes.txt', 'Show the text of a file'], ['cp a b', 'Copy a to b'], ['mv a b', 'Move or rename a to b'], ['rm a', 'Delete a, with no undo'], ['mkdir logs', 'Make a new folder'], ['man ls', 'Read the manual for ls']],
        hint: 'Most names are short for the job: cp is copy, mv is move, rm is remove.',
        why: 'cat, cp, mv, rm, mkdir and man cover most daily work. Only rm cannot be taken back, so it deserves the second look.' },
      learn: { title: 'Everyday commands', text: 'cat shows a file, cp copies, mv moves or renames, rm deletes with no undo (rm -r for folders), mkdir makes a folder, man shows the manual. Small tools, each doing one job, combined as needed.' } },

    { type: 'pads', id: 'perm_plates', label: 'Plates of r, w and x', x: 0, z: 7, required: false,
      values: [4, 2, 1], target: 5,
      prompt: 'The keepers may read and run the shared scripts, but not change them: r-x. Light the plates that add up to it.',
      objective: 'Set r-x for the group on the plates',
      learn: { title: 'r w x as numbers', text: 'Each permission letter is a number: r (read) = 4, w (write) = 2, x (run) = 1. Add the ones you allow. r-x = 4 + 1 = 5, rw- = 6, rwx = 7, --- = 0.' } },

    { type: 'station', id: 'perm_gate', model: 'gate', label: 'The Permission Gate', x: 0, z: -3,
      objective: 'Read permissions and chmod numbers',
      teach: [
        { t: 'ls -l shows a file like -rw-r-----. The first character is the type (- file, d folder). Then three rwx sets: owner, group, everyone else.' },
        { t: 'Add each set: rw- is 6, r-- is 4, --- is 0. So -rw-r----- is 640. chmod 640 notes.txt sets exactly that.' },
        { t: 'chown changes the owner. chmod 777 lets anyone read, change and run: on a server, nearly always a mistake.' }
      ],
      challenge: { kind: 'fields', q: 'Pip\'s file shows -rw-r-----. Read each set of three.',
        fields: [
          { label: 'The owner, Pip, can', options: ['read only', 'read and change', 'read, change and run'], answer: 1 },
          { label: 'The keepers group can', options: ['nothing', 'read only', 'read and change'], answer: 1 },
          { label: 'Everyone else can', options: ['nothing', 'read only', 'read and run'], answer: 0 },
          { label: 'As a chmod number it is', options: ['640', '644', '755', '777'], answer: 0 } ],
        hint: 'Skip the first character, then split: rw- | r-- | ---. Then r = 4, w = 2, x = 1.',
        why: 'rw- = 6 for the owner, r-- = 4 for the group, --- = 0 for the rest: 640. Readable by the team, private from everyone else.' },
      learn: { title: 'Permissions and chmod', text: 'ls -l shows owner, group and other permissions as rwx sets. r = 4, w = 2, x = 1, added per set: -rw-r----- = 640. chmod 640 file sets it; chown changes the owner. Avoid 777: it lets anyone change and run the file.' } },

    { type: 'station', id: 'pipe_well', model: 'well', label: 'The Pipe Well', x: -18, z: -10,
      objective: 'Chain commands: grep and pipes',
      teach: [
        { t: 'grep finds the lines that contain a word. grep Failed /var/log/auth.log shows every failed sign-in.' },
        { t: 'A pipe | feeds one command\'s output into the next. grep Failed auth.log | wc -l counts them. > saves output to a file; >> adds to the end.' },
        { t: 'tail -f follows a log live as lines arrive. Analysts spend whole days in grep, tail, sort and uniq.' }
      ],
      challenge: { kind: 'input', q: 'Type one line that counts how many lines of auth.log contain Failed. Use grep, a pipe and wc -l.',
        answers: ['grep Failed auth.log | wc -l', 'cat auth.log | grep Failed | wc -l', 'grep -c Failed auth.log', 'grep -i Failed auth.log | wc -l', 'grep -ic Failed auth.log', 'grep Failed /var/log/auth.log | wc -l', 'grep -c Failed /var/log/auth.log', 'grep "Failed password" auth.log | wc -l', 'grep -c "Failed password" auth.log'], placeholder: 'a command line',
        hint: 'First grep Failed auth.log, then a | and wc -l.',
        why: 'grep picks the lines, | hands them on, wc -l counts them. grep -c does both at once. grep is case-sensitive: failed would not match Failed.' },
      learn: { title: 'grep, pipes and redirects', text: 'grep word file prints matching lines (-i ignores case, -c counts). A pipe | sends output to the next command: grep Failed auth.log | wc -l. > writes output to a file, >> appends. tail -f watches a log live.' } },

    { type: 'station', id: 'user_shrine', model: 'altar', label: 'The Shrine of Users', x: 18, z: -10,
      objective: 'Learn users, root and sudo',
      teach: [
        { t: 'Every program runs as some user. whoami tells you who you are. id shows your groups. root, user 0, can do anything at all.' },
        { t: 'So admins do not sit logged in as root. They run one command with sudo. It asks for their own password and writes the use to a log.' },
        { t: '/etc/passwd lists the users. Their password hashes hide in /etc/shadow, which normal users cannot read.' }
      ],
      challenge: { kind: 'choice', q: 'Pip must restart the web server just once. What is the safest way?',
        options: ['Log in as root and stay there', 'sudo systemctl restart nginx', 'chmod 777 the whole server', 'Share the root password with Pip'], answer: 1,
        hint: 'You want the smallest power, for the shortest time, with a record.',
        why: 'sudo gives root power for one command, checks Pip\'s own password and logs it. Staying root, 777 and shared passwords all remove the safety net.' },
      learn: { title: 'Users, root and sudo', text: 'Every process runs as a user. whoami and id show yours. root (UID 0) can do anything. sudo runs one command as root, asks your own password and logs it. /etc/passwd lists users; /etc/shadow holds password hashes, unreadable to normal users.' } },

    { type: 'beacons', id: 'path_lamps', label: 'Lamps of /var/log/auth.log', ordered: true, shape: 'chain', required: false,
      points: [[-28, 2], [-9, -15], [9, -15], [28, 2]],
      prompt: 'Walk the path /var/log/auth.log the way the machine reads it: root first, then var, log and auth.log. West to east.',
      objective: 'Walk /var/log/auth.log, root first',
      learn: { title: 'Reading a path', text: 'A path is read left to right, one folder at a time: / (root), then var, then log, then the file auth.log. Each / between names steps one level deeper into the tree.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'ada_card', virtual: true, title: 'Ada\'s command card',
      text: 'pwd: where am I. ls -la: what is here. cd: go. cat: read. grep: find. | pass it on. chmod: who may do what. sudo: ask, and be logged.' },
    { type: 'clue', id: 'tree_chalk', model: 'scroll', label: 'Chalk on the roots', x: 5, z: 21,
      title: 'Chalk on the roots', text: 'You stand in /home/pip. The door key is in /etc/vault. Climb up twice to reach /, then go down.' },
    { type: 'clue', id: 'pip_note', model: 'scroll', label: 'Pip\'s sticky note', x: 24, z: 16,
      title: 'Pip\'s sticky note', text: 'What I wanted for my notes: I can read and change them. Nobody else can do anything with them, not even the keepers. — Pip' },
    { type: 'clue', id: 'ls_scrap', model: 'scroll', label: 'A torn printout', x: 28, z: -27, hidden: 'echo',
      title: 'A torn ls -l printout', text: '-rwxr-x---  ada  keepers  backup.sh     (Pip is in the keepers group. Pip is not Ada.)' },
    { type: 'clue', id: 'auth_tail', model: 'scroll', label: 'Faint log lines', x: -28, z: -29, hidden: 'sight',
      title: 'Faint lines of auth.log', text: 'Failed password for root from 10.0.0.66 (3 times). Accepted password for ada. Failed password for root from 10.0.0.66 (2 times). Failed password for pip from 10.0.0.9.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'fork_worm', kind: 'worm', path: [[-10, -24], [10, -24]], speed: 2.2, radius: 0.9 },
    { type: 'hazard', id: 'hall_noise', kind: 'noise', path: [[-7, -9], [7, -9]], speed: 2.4, radius: 0.8 },
    { type: 'hazard', id: 'west_flood', kind: 'flood', path: [[-30, -6], [-22, -6]], speed: 2, radius: 0.9, chase: 5 },

    // ---------- signs ----------
    { type: 'sign', id: 'prompt_sign', model: 'banner', label: 'Ada\'s sign', x: -7, z: 27,
      text: 'pip@roots:~$  Before the @ is who you are, after it the machine. ~ is your home folder. $ means a normal user; # means root.' },

    // ---------- walls ----------
    { type: 'wall', from: [-32, 12], to: [-9, 12], h: 2.5 },
    { type: 'wall', from: [9, 12], to: [32, 12], h: 2.5 },
    { type: 'wall', from: [-32, -20], to: [-5, -20], h: 2.5 },
    { type: 'wall', from: [5, -20], to: [32, -20], h: 2.5 },

    // ---------- deco ----------
    { type: 'deco', model: 'server', x: -28, z: 30 }, { type: 'deco', model: 'server', x: -25, z: 30 },
    { type: 'deco', model: 'server', x: 25, z: 30 }, { type: 'deco', model: 'server', x: 28, z: 30 },
    { type: 'deco', model: 'lamp', x: -3, z: 13.5 }, { type: 'deco', model: 'lamp', x: 3, z: 13.5 },
    { type: 'deco', model: 'cable', x: -10, z: 25 }, { type: 'deco', model: 'cable', x: 10, z: 25 },
    { type: 'deco', model: 'bookstack', x: -24, z: 19 }, { type: 'deco', model: 'terminal', x: 13, z: 17 },
    { type: 'deco', model: 'router', x: -27, z: 8 }, { type: 'deco', model: 'switch', x: 27, z: 8 },
    { type: 'deco', model: 'pillar', x: -7, z: 2 }, { type: 'deco', model: 'pillar', x: 7, z: 2 },
    { type: 'deco', model: 'rock', x: -14, z: 0 }, { type: 'deco', model: 'rock', x: 14, z: 0, scale: 1.2 },
    { type: 'deco', model: 'crystal', x: -27, z: -14 }, { type: 'deco', model: 'crystal', x: 27, z: -14, scale: 1.2 },
    { type: 'deco', model: 'chest', x: 24, z: -6 }, { type: 'deco', model: 'antenna', x: -24, z: -2 },
    { type: 'deco', model: 'server', x: -14, z: -28 }, { type: 'deco', model: 'server', x: 14, z: -28 },
    { type: 'deco', model: 'statue', x: -6, z: -31 }, { type: 'deco', model: 'statue', x: 6, z: -31 },
    { type: 'deco', model: 'lamp', x: -4, z: -21.5 }, { type: 'deco', model: 'lamp', x: 4, z: -21.5 },
    { type: 'deco', model: 'bookstack', x: -20, z: -29 }, { type: 'deco', model: 'tree', x: -30, z: 22, scale: 1.3 },
    { type: 'deco', model: 'tree', x: 30, z: 22, scale: 1.3 }
  ],

  vault: {
    x: 0, z: -29, title: 'The Root Door',
    intro: [
      { s: 'Ada', t: 'The Root Door. It only opens for someone who can read the machine.' },
      { s: 'Wren', t: 'Did you count the failures? The door will ask. Doors always ask.' }
    ],
    locks: [
      { name: 'The Path Lock', clues: ['tree_chalk'],
        challenge: { kind: 'choice', q: 'From the chalk: you are in /home/pip. Which single command takes you to /etc/vault?',
          options: ['cd ../../etc/vault', 'cd etc/vault', 'cd ../etc/vault', 'cd /home/etc/vault'], answer: 0,
          hint: 'From /home/pip, one .. reaches /home and a second reaches /.',
          why: '../.. climbs from /home/pip to /, then etc/vault goes down. cd /etc/vault would also work: absolute paths work from anywhere.' } },
      { name: 'The Permission Lock', clues: ['pip_note'],
        challenge: { kind: 'input', q: 'Pip\'s note says what he wanted for his notes. Which chmod number gives exactly that?',
          answers: ['600', '0600', 'chmod 600', 'chmod 0600', 'chmod 600 notes.txt', 'chmod 0600 notes.txt', 'chmod 600 notes', 'rw-------', 'chmod u=rw,go= notes.txt'], placeholder: 'three digits',
          hint: 'Owner: read and change (4 + 2). Group: nothing. Everyone else: nothing.',
          why: 'rw- for the owner = 6, --- for the group = 0, --- for others = 0. chmod 600 is the usual setting for private files like SSH keys.' } },
      { name: 'The Log Lock', clues: ['auth_tail'],
        challenge: { kind: 'input', q: 'From the faint auth.log lines: how many failed sign-ins for root came from 10.0.0.66?',
          answers: ['5', 'five'], placeholder: 'a number',
          hint: 'Only root, only 10.0.0.66. Pip\'s failure came from somewhere else.',
          why: '3 + 2 = 5 failures for root, all from 10.0.0.66: that address is guessing passwords. Next steps: block it, and turn off root sign-in over SSH.' } },
      { name: 'The Group Lock', clues: ['ls_scrap'],
        challenge: { kind: 'choice', q: 'From the torn ls -l line: what can Pip do with backup.sh?',
          options: ['Read it, change it and run it', 'Read it and run it, but not change it', 'Nothing at all', 'Only change it'], answer: 1,
          hint: 'Pip is not the owner, so skip the first set. Pip is in keepers, so read the middle set.',
          why: 'rwx | r-x | ---. Pip falls in the group set, r-x: he can read and run backup.sh but not change it. Everyone else gets nothing.' } }
    ]
  },

  lesson: {
    title: 'The Linux command line',
    phase: 'Roadmap: Linux and the shell',
    idea: [
      'Most servers, cloud machines and security tools run Linux, and you control them by typing commands in a shell such as bash.',
      'Everything sits in one file tree from /. Know /etc (settings), /home (users), /var/log (logs) and /tmp (scratch), and you can find almost anything.',
      'Permissions decide who may read (4), write (2) and run (1) a file, for the owner, the group and everyone else. chmod sets them.',
      'Small commands chain together with pipes: grep finds lines, wc counts them, sort and uniq group them. That is how analysts read logs fast.'
    ],
    terms: [
      ['Shell', 'The program that reads your commands and runs them, such as bash or zsh'],
      ['Path', 'Where a file lives in the tree, like /var/log/auth.log'],
      ['root', 'The all-powerful user, UID 0'],
      ['sudo', 'Run one command as root, using your own password, with a log entry'],
      ['chmod', 'Change who may read, write and run a file'],
      ['Pipe', 'The | sign: send one command\'s output into the next']
    ],
    world: 'On a real security team, a failed-login alert often ends with someone on a Linux server typing grep "Failed password" /var/log/auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -rn to see which address is guessing passwords. Linux skills come up in nearly every SOC, cloud and pentest interview.',
    tryIt: {
      title: 'Open a real Linux shell for free',
      steps: [
        'On Windows, install WSL with one command in PowerShell (wsl --install). On a Mac, open Terminal. Or use any free online Linux terminal.',
        'Type pwd, then ls -la, then cd /etc and ls. Notice the settings files.',
        'Make a file: echo hello > test.txt, then ls -l test.txt and read its permissions.',
        'Run chmod 600 test.txt and ls -l again. Watch the letters change to -rw-------.',
        'Try grep: grep root /etc/passwd shows the root user\'s line.'
      ],
      look: 'Every line you type is a real admin skill. If ls -l shows -rw-------, you just made a file only you can read, the same way SSH keys are protected.'
    },
    interview: [
      { q: 'What does chmod 755 mean, and when would you use it?',
        a: 'Owner rwx (7), group r-x (5), others r-x (5). The owner can change and run it; everyone can read and run it. It is common for scripts and program folders. For a private file you would use 600 instead.' },
      { q: 'Why use sudo instead of logging in as root?',
        a: 'Least privilege and accountability. sudo gives root power for one command, checks your own password, and logs who ran what. A root login is shared, unlogged by person and stays all-powerful, so one mistake or stolen session does far more damage.' },
      { q: 'How would you find failed SSH logins on a Linux server?',
        a: 'Look in /var/log/auth.log (or /var/log/secure on Red Hat, or journalctl -u ssh on Ubuntu, -u sshd on Red Hat). grep "Failed password" picks the lines, and piping into sort and uniq -c shows which addresses fail most, so you can block them.' },
      { q: 'Name some key Linux folders and what they hold.',
        a: '/etc holds system settings, /home holds users\' files, /var/log holds logs, /tmp holds temporary files, /bin and /usr/bin hold commands, and /root is the root user\'s home.' }
    ]
  }
});
