// NETWEAVER — Level 1: The Still Well  (Guild of the Conch)
// Teaches: what a network is (nodes, links, messages), sender/receiver, client & server, protocol.
GAME.registerLevel({
  id: 1,
  title: 'The Still Well',
  realm: 'Village of the Still Well',
  concept: 'What is a network?',
  designer: 'Guild of the Conch',
  theme: 'light',
  size: [56, 60],
  start: [0, 23],
  unlock: 'dash',

  // The lesson that follows the level: plain words, the real world, a hands-on try, and an interview check.
  lesson: {
    title: 'What a network is',
    phase: 'Roadmap phase 1: Foundations',
    idea: [
      'A network is devices that can talk, joined by paths that carry what they say.',
      'Every exchange has the same four parts: a sender, a receiver, a message, and the link it travels over.',
      'Devices take roles. A client starts by asking; a server waits and answers. The role is about behaviour, so one machine can be both.',
      'They only understand each other because they follow shared rules for the conversation. Those rules are a protocol.'
    ],
    terms: [
      ['Node', 'Anything that sends or receives: a laptop, a phone, a printer, a server, a smart bulb.'],
      ['Link', 'The path a message travels: copper cable, fibre-optic glass, or Wi-Fi radio waves.'],
      ['Client', 'The side that starts the conversation with a request, like your web browser.'],
      ['Server', 'The side that listens and sends a response, like the computer that hosts a website.'],
      ['Protocol', 'Shared rules for talking: who starts, what each message means, the order, and how to finish. HTTP and SMTP are protocols.']
    ],
    world: 'When you open a website, your browser (the client, a node) sends an HTTP request over Wi-Fi and cables (the links) to a web server, which sends the page back as an HTTP response. If that web server then asks a database for your account, it is acting as a client too.',
    tryIt: {
      title: 'Watch your own browser be a client',
      steps: [
        'On a laptop, open any website in Chrome, Edge or Firefox.',
        'Open the developer tools (F12, or Cmd+Option+I on a Mac) and pick the Network tab.',
        'Reload the page. Each row is one request your client sent and the response a server sent back.',
        'Click the first row and find the Status (200 means OK) and the Method (usually GET).',
        'Count how many different servers (the Domain column) answered for one page.'
      ],
      look: 'Most pages need dozens of requests, many of them to servers other than the site itself, like font, image and analytics servers.'
    },
    interview: [
      { q: 'What is a computer network?',
        a: 'A set of devices, called nodes, connected by links so they can share data and resources such as files, printers and Internet access. For example, my home Wi-Fi joins my laptop, phone and printer to a router, which links them to the Internet.' },
      { q: 'Explain the client-server model. Can one machine be both?',
        a: 'The client starts the exchange by sending a request, and the server listens and returns a response. Yes: the roles describe behaviour, not hardware. A web server is a server to browsers, but a client when it queries a database or calls another API.' },
      { q: 'What is a protocol? Give two examples.',
        a: 'A protocol is an agreed set of rules for the format, order and meaning of messages, including how to start, acknowledge and end a conversation. Examples are HTTP for web pages, SMTP for sending email, and TCP for reliable delivery.' }
    ]
  },

  intro: [
    { s: 'Mira', t: '{name}! Wake up, little messenger. Yes, you. Hello. I am the voice in the glowing stone. Don\'t panic.' },
    { s: 'Mira', t: 'I am Mira, last weaver of the Jewel Net: a web of jewels that lets every village on Mount Lumen talk to every other.' },
    { s: 'Mira', t: 'Last night the serpent Hush tightened his coil of silence. Our village jewel went dark. Nobody can hear anybody.' },
    { s: 'Mira', t: 'You are a Runner, a messenger. Until the jewels wake, YOU carry the words. Start with little Pip, west of the gate.' },
    { s: 'Mira', t: 'Arrow keys to walk. Space to talk or use things. Hold Shift to Dash past the grey noise-wisps.' },
    { s: 'Mira', t: 'Saving the world goes better if you enjoy it. Off you go.' }
  ],

  outro: [
    { s: 'Rosa', t: 'Listen... gossip bubbling up the well! Forty years, and I\'ve never been so glad to hear Bruno complain.' },
    { if: 'l01_told_bhola',
      then: [{ s: 'Pip', t: 'Grandma got a BLUE POT for her birthday?! Who told Bruno? ...Never mind. It\'s perfect.' }],
      else: [{ s: 'Pip', t: 'Grandma read my letter and nobody else did. Very professional, Runner. Ten out of ten.' }] },
    { s: 'Mira', t: 'One knot re-tied. A thousand more up the mountain. Next: the Echo Caves, where jewels speak only in light and dark.' },
    { s: 'Mira', t: 'Keep that Dash ready, {name}. Hush\'s wisps get bolder the higher we climb.' }
  ],

  entities: [
    // ---------- people ----------
    { type: 'npc', id: 'tiku', model: 'child', label: 'Pip', x: -10, z: 15,
      talk: [
        { s: 'Pip', t: '{name}! RUNNER! The jewel went dark and Grandma Rosa can\'t hear me shouting from up here!' },
        { s: 'Pip', t: 'I wrote her a letter. It\'s on my doorstep. Carry it to the well? You\'ll be the link! A walking link!' },
        { s: 'Pip', t: 'Me = sender. Grandma = receiver. Letter = message. See? I\'m basically a network already.' }
      ],
      again: [{ s: 'Pip', t: 'Go go GO! Hold Shift to zoom. Zooming is allowed for messengers. I checked.' }] },

    { type: 'npc', id: 'kamala', model: 'elder', label: 'Rosa, well-keeper', x: 4, z: 8.5,
      talk: [
        { s: 'Rosa', t: 'Forty years I\'ve kept this well. Forty years of gossip rising out of it. Now? Not one ripple.' },
        { s: 'Rosa', t: 'The well was how every hut talked. Cut the ties between us and we\'re not a village. Just houses.' },
        { s: 'Rosa', t: 'That\'s all a network is, child: things that can talk, joined by paths. Re-light the lamp path and you\'ll see.' }
      ],
      again: [{ s: 'Rosa', t: 'The well won\'t fix itself. Well. It might. I wouldn\'t bet my bucket on it.' }] },

    { type: 'npc', id: 'bhola', model: 'merchant', label: 'Bruno the potter', x: 12, z: 9,
      talk: [
        { s: 'Bruno', t: 'A customer! No? A messenger! Even better. Messengers carry gossip.' },
        { s: 'Bruno', t: 'I make pots when people ask. Rosa asks, I answer. Pip asks, I answer. I never ask anybody anything.' },
        { s: 'Bruno', t: 'My wife says that makes me a "server". I say it makes me polite.' },
        { choice: { prompt: 'Bruno leans in: "What did little Pip write to Rosa? Tell me and I\'ll give you a lotus seed."', options: [
          { text: 'Tell him. It\'s only village news.', harmony: 1, vigilance: -1, seeds: 1, set: { l01_told_bhola: true },
            reply: [{ s: 'Bruno', t: 'A blue pot for her BIRTHDAY? Oh, I\'ll fire one tonight! ...Does Pip know that I know?' },
                    { s: 'Mira', t: 'Kind result, {name}. But a message belongs to its sender. Remember who you carry for.' }] },
          { text: 'A Runner never reads the letters.', vigilance: 1, set: { l01_sealed: true },
            reply: [{ s: 'Bruno', t: 'Hmph. Loyal. Fine, fine. Loyal messengers make good customers. Mostly.' }] }
        ] } }
      ],
      again: [
        { if: 'l01_told_bhola',
          then: [{ s: 'Bruno', t: 'Shh. The bluest pot on Lumen is drying in my kiln. Not a word.' }],
          else: [{ s: 'Bruno', t: 'Ask me for a pot, I answer with a pot. That\'s the whole job of a server.' }] }
      ] },

    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Mira (in the jewel)', x: -4, z: -4,
      talk: [
        { s: 'Mira', t: 'Yes, it\'s me, in the jewel. Weavers don\'t need bodies. Saves a fortune on sandals.' },
        { s: 'Mira', t: 'Anything that sends or receives is a NODE. Any path between them is a LINK. Nodes plus links: a network.' },
        { s: 'Mira', t: 'Wake this jewel, help the potter, read the drum, light the lamp path. Any order. Poke at things!' }
      ],
      again: [{ s: 'Mira', t: 'Press Tab for your Satchel (clues) and Codex (lessons). The well\'s seal will want both.' }] },

    // ---------- trials ----------
    { type: 'courier', id: 'tiku_letter', model: 'scroll', label: 'Pip\'s letter', x: -11, z: 19.5,
      objective: 'Carry Pip\'s letter to Rosa', item: 'Pip\'s letter', to: 'kamala',
      learn: { title: 'Sender, receiver, message', text: 'Every exchange has a sender (Pip), a receiver (Rosa), a message (the letter) and a link it travels (you!). Moving a message from one node to another is the whole job of a network.' } },

    { type: 'station', id: 'village_jewel', model: 'jewel', label: 'The silent jewel', x: 0, z: -6,
      objective: 'Wake the silent village jewel',
      teach: [
        { t: 'A network is things that can talk, joined by paths. Each talker is a NODE. Each path is a LINK.',
          d: { type: 'net', nodes: [
            { id: 't', label: 'Pip', x: 12, y: 25, kind: 'phone' }, { id: 'k', label: 'Rosa', x: 12, y: 80, kind: 'pc' },
            { id: 'j', label: 'Village jewel', x: 50, y: 50, kind: 'jewel' }, { id: 'b', label: 'Bruno', x: 88, y: 25, kind: 'pc' },
            { id: 'p', label: 'Printer', x: 88, y: 80, kind: 'pc' } ],
            links: [['t', 'j'], ['k', 'j'], ['b', 'j'], ['p', 'j']], pulse: ['t', 'j', 'k'] } },
        { t: 'Phones, laptops, printers, even smart light bulbs are nodes. Copper cable, glass fibre and Wi-Fi radio waves are links.' },
        { t: 'Why connect? To share: messages, files, printers, the whole Internet. A node with no links is just a lonely box.' }
      ],
      challenge: { kind: 'sort', q: 'Sort these real-world things. Does it talk (a node) or carry the talk (a link)?',
        buckets: ['Node', 'Link'],
        items: [['Laptop', 0], ['Phone', 0], ['Printer', 0], ['Smart light bulb', 0],
                ['Copper network cable', 1], ['Wi-Fi radio waves', 1], ['Fibre-optic glass strand', 1]],
        hint: 'Could it send or receive a message by itself? Node. Is it the road the message travels? Link.',
        why: 'Nodes send or receive; links carry. A link need not be a wire: radio waves through the air count too.' },
      learn: { title: 'Node & link', text: 'A network is nodes (devices that send or receive: laptops, phones, servers, printers) joined by links (paths that carry messages: copper cable, fibre-optic glass, Wi-Fi radio). We connect to share.' } },

    { type: 'station', id: 'potter_window', model: 'shelf', label: 'Bruno\'s pot window', x: 13, z: 4,
      objective: 'Learn the potter\'s trade: client & server',
      teach: [
        { t: 'You ask Bruno: "One pot, please." He answers with a pot. The one who asks is the CLIENT. The one who answers is the SERVER.',
          d: { type: 'seq', actors: ['You (client)', 'Bruno (server)'], msgs: [[0, 1, 'Request: one pot?'], [1, 0, 'Response: here!']] } },
        { t: 'Your web browser is a client. Open a website and it sends a request; a web server far away sends back the page.',
          d: { type: 'net', nodes: [
            { id: 'c', label: 'Browser', x: 12, y: 50, kind: 'pc' }, { id: 'i', label: 'Internet', x: 50, y: 50, kind: 'cloud' },
            { id: 's', label: 'Web server', x: 88, y: 50, kind: 'server' } ],
            links: [['c', 'i'], ['i', 's']], pulse: ['c', 'i', 's', 'i', 'c'] } }
      ],
      challenge: { kind: 'match', q: 'Match each word to what it does.',
        pairs: [['Client', 'Starts by asking for something'], ['Server', 'Waits, then answers requests'],
                ['Request', '"Please send me the page"'], ['Response', '"Here is your page"']],
        why: 'Clients start the conversation; servers listen and reply. One machine can do both jobs at different moments.' },
      learn: { title: 'Client & server', text: 'A client sends a request; a server listens and sends a response. Your browser is a client, a website\'s computer is a server. Roles are about behaviour: one device can be a client and a server.' } },

    { type: 'station', id: 'village_drum', model: 'drum', label: 'The village drum', x: -14, z: -2,
      objective: 'Learn the drum\'s rules (protocol)',
      teach: [
        { t: 'Two drummers using different beat-codes just make noise. First they must agree on rules. Shared rules = a PROTOCOL.' },
        { t: 'A protocol says who speaks first, what each signal means, the order, and how to finish. HTTP (web) and SMTP (email) are protocols.',
          d: { type: 'seq', actors: ['Bruno', 'Rosa'], msgs: [[0, 1, 'Hello?'], [1, 0, 'I hear you'], [0, 1, 'Message'], [1, 0, 'Got it'], [0, 1, 'Goodbye']] } }
      ],
      challenge: { kind: 'order', q: 'Put this polite drum conversation into protocol order.',
        items: ['Hello, are you there?', 'Yes, I hear you. Go on.', 'The well is full today.', 'Got it, thank you.', 'Goodbye!'],
        why: 'Open, confirm, send, acknowledge, close. Real protocols like TCP do this same dance (you\'ll meet it at the Twin Ferries).' },
      learn: { title: 'Protocol', text: 'A protocol is a set of shared rules for talking: who starts, what each message means, the order, how to say "got it" and how to finish. Without one, nodes just make noise. Examples: HTTP for web pages, SMTP for email.' } },

    { type: 'beacons', id: 'lamp_path', label: 'Lamp path to the shrine', ordered: true, shape: 'chain',
      points: [[6, 0], [9.5, -5], [13, -10], [16.5, -14.5], [20, -18.5]],
      prompt: 'Touch the five lamps from the well to the shrine, in order, to re-tie the path. Miss one and the chain resets.',
      objective: 'Re-light the lamp path to the shrine',
      learn: { title: 'A chain of links', text: 'Each lamp passes light to the next: one hop at a time. Five lamps in a line need only four links, but break any one and everything beyond it goes dark. Keep that weakness in mind.' } },

    // ---------- clues ----------
    { type: 'clue', id: 'last_whisper', model: 'scroll', label: 'Note by the rope bridge', x: -22, z: -11,
      title: 'The last whisper', text: 'Scratched by a sleepless goat-herd: "Just before the dark I heard Bruno call to Rosa along the LAMP PATH: Is the well water ready?"' },
    { type: 'clue', id: 'shrine_slate', model: 'scroll', label: 'Shrine bell-slate', x: 24, z: -14,
      title: 'Shrine bell-slate', text: 'Today: Well asked Shrine the hour; Shrine answered. Loom asked Shrine the hour; Shrine answered. Well asked Loom for rope; Loom answered.' },
    { type: 'clue', id: 'drum_tablet', model: 'scroll', label: 'Drum-rule tablet', x: -18, z: -6,
      title: 'Drum-rule tablet', text: 'Village drum protocol: 1 beat = I wish to speak. 2 beats = I hear you, go on. 3 beats = my message is done. 4 beats = goodbye.' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'wisp_a', kind: 'noise', path: [[-10, -11], [9, -11]], speed: 2.5, radius: 0.8 },
    { type: 'hazard', id: 'wisp_b', kind: 'noise', path: [[8, -13], [17, -6]], speed: 3.2, radius: 0.8 },

    // ---------- signs ----------
    { type: 'sign', id: 'sign_gate', model: 'banner', label: 'Village sign', x: 4, z: 21,
      text: 'Village of the Still Well. Population: 5 nodes (and one very chatty well). Shift = Dash. Space = talk. Tab = Satchel. C = change your look. H = help.' },

    // ---------- walls (the shrine courtyard) ----------
    { type: 'wall', from: [-16, -20], to: [-3, -20], h: 2 },
    { type: 'wall', from: [3, -20], to: [14, -20], h: 2 },
    { type: 'wall', from: [-16, -20], to: [-16, -27], h: 2 },
    { type: 'wall', from: [14, -20], to: [14, -27], h: 2 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: 0, z: 27 },
    { type: 'deco', model: 'fence', x: -6, z: 26.5 }, { type: 'deco', model: 'fence', x: 6, z: 26.5 },
    { type: 'deco', model: 'banner', x: -2.5, z: 26 }, { type: 'deco', model: 'banner', x: 2.5, z: 26 },
    { type: 'deco', model: 'hut', x: -15, z: 18 },
    { type: 'deco', model: 'hut', x: 17, z: 13 },
    { type: 'deco', model: 'hut', x: -18, z: 5 },
    { type: 'deco', model: 'well', x: 0, z: 6 },
    { type: 'deco', model: 'lamp', x: -3, z: 10 }, { type: 'deco', model: 'lamp', x: 3, z: 13 },
    { type: 'deco', model: 'cart', x: -5, z: 15 },
    { type: 'deco', model: 'pot', x: 15, z: 8.5 }, { type: 'deco', model: 'pot', x: 16.5, z: 6.5 }, { type: 'deco', model: 'pot', x: 10, z: 2 },
    { type: 'deco', model: 'tree', x: -7, z: 22 }, { type: 'deco', model: 'tree', x: 8, z: 22 },
    { type: 'deco', model: 'palm', x: -23, z: 22 }, { type: 'deco', model: 'palm', x: 23, z: 22 },
    { type: 'deco', model: 'tree', x: -21, z: 12 }, { type: 'deco', model: 'tree', x: 24, z: 2 },
    { type: 'deco', model: 'tree', x: -24, z: -3 },
    { type: 'deco', model: 'rock', x: 24, z: -8 },
    { type: 'deco', model: 'bridge', x: -20, z: -15, rot: 0.6 },
    { type: 'deco', model: 'rock', x: -24, z: -19 },
    { type: 'deco', model: 'loom', x: -8, z: -14 },
    { type: 'deco', model: 'stupa', x: 22, z: -24, scale: 0.8 },
    { type: 'deco', model: 'flag', x: -4.5, z: -21 }, { type: 'deco', model: 'flag', x: 4.5, z: -21 },
    { type: 'deco', model: 'pillar', x: -4, z: -26 }, { type: 'deco', model: 'pillar', x: 4, z: -26 },
    { type: 'deco', model: 'statue', x: -11, z: -24 },
    { type: 'deco', model: 'bell', x: 9, z: -24 }
  ],

  vault: {
    x: 0, z: -25, title: 'The Well-Keeper\'s Seal',
    intro: [
      { s: 'Mira', t: 'The well\'s seal. Four locks, and each asks what the village taught you.' },
      { s: 'Mira', t: 'Your Satchel (Tab) holds the notes you found. Read them like a detective.' }
    ],
    locks: [
      { name: 'The Envelope Lock', clues: ['last_whisper'],
        challenge: { kind: 'fields', q: 'Who sent the very last message before the silence? Fill in its envelope.',
          fields: [
            { label: 'Sender', options: ['Pip', 'Rosa', 'Bruno'], answer: 2 },
            { label: 'Receiver', options: ['Pip', 'Rosa', 'Bruno'], answer: 1 },
            { label: 'Link it travelled', options: ['Rope bridge', 'Lamp path', 'Village drum'], answer: 1 },
            { label: 'Message', options: ['Bring the blue pot', 'Is the well water ready?', 'Goodbye!'], answer: 1 } ],
          hint: 'The goat-herd by the rope bridge heard everything. Check that note in your Satchel.',
          why: 'Sender, receiver, link, message: the four parts of every exchange, from village gossip to a packet crossing the planet.' } },
      { name: 'The Asker\'s Lock', clues: ['shrine_slate'],
        challenge: { kind: 'choice', q: 'Read the shrine bell-slate. Which one acted ONLY as a server, never asking anyone for anything?',
          options: ['The Well', 'The Shrine', 'The Loom'], answer: 1,
          hint: 'A server only answers. Who never asked a single question on the slate?',
          why: 'The Shrine only answered: a pure server. The Loom asked AND answered, so it was client and server. Roles are behaviour.' } },
      { name: 'The Drum Lock', clues: ['drum_tablet'],
        challenge: { kind: 'order', q: 'The Well must call Bruno, send ONE message, then hang up. What does the village hear, in order?',
          items: ['1 beat, from the Well', '2 beats, from Bruno', 'The Well speaks its message', '3 beats, from the Well', '4 beats: goodbye'],
          hint: 'The drum-rule tablet says what each number of beats means.',
          why: 'Because both sides share the tablet\'s rules, a few beats carry a whole conversation. That is exactly what a protocol is.' } },
      { name: 'The Lamp Count',
        challenge: { kind: 'input', q: 'Mira plans a chain of 12 lamps up the mountain, each tied only to the next. How many links must be tied?',
          answers: ['11', 'eleven'], placeholder: 'a number',
          hint: 'Your lamp path had 5 lamps. Count the beams between them.',
          why: 'A chain of N nodes needs N − 1 links. Cheap, but break any one link and everything past it goes silent.' } }
    ]
  }
});
