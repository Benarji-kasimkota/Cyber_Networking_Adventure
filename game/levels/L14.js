GAME.registerLevel({
  id: 14,
  title: 'The Scroll Courts',
  realm: 'The Scroll Courts',
  concept: 'The web: URLs, HTTP methods & status codes, cookies, REST/JSON, proxies, load balancers, CDNs',
  designer: 'Guild of the Peacock',
  theme: 'light',
  size: [60, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Scroll Courts, {name}. Every web page you\'ve ever opened was a petition filed in a court like this.' },
    { s: 'Ānvi', t: 'You ask with a method and a path. The court answers with a status code and a scroll.' },
    { s: 'Ānvi', t: 'A bailiff at the door, a clerk who stamps, a cookie stall, three courtrooms.' },
    { s: 'Ānvi', t: 'Learn the procedure, and the High Court\'s archive in the north will open for you.' }
  ],
  outro: [
    { s: 'Vidur', t: 'Case closed: 200 OK. You may stamp your own scrolls now, courier.' },
    { if: 'l14_unlimited',
      then: [{ s: 'Bhim', t: 'Next time: keep a limit, with one kind exception. Floods often come dressed as farmers.' }],
      else: [{ s: 'Bhim', t: 'The court still stands, and nobody drowned. Good petitioning.' }] },
    { s: 'Ānvi', t: 'Every petition today crossed the street readable by anyone. Next: the Hall of Ciphers, where HTTPS gets its seal.' }
  ],
  entities: [
    // ---------- the street (south) ----------
    { type: 'sign', id: 'court_sign', model: 'banner', label: 'Court rules', x: 6, z: 22,
      text: 'RULES OF THE COURT: 1. State your method. 2. Name your path. 3. Show your cookie. 4. Accept the stamp. 5. Do not argue with a 403.' },

    { type: 'npc', id: 'gudiya', model: 'child', label: 'Gudiya, cookie-seller', x: -14, z: 19,
      talk: [
        { s: 'Gudiya', t: 'Cookies! Fresh cookies! ...not the eating kind, sorry.' },
        { s: 'Gudiya', t: 'HTTP forgets you after every request. It\'s stateless. So after you log in, the court hands you a cookie.' },
        { s: 'Gudiya', t: 'The reply says Set-Cookie: session=7f3a. Your browser sends Cookie: session=7f3a every time after. "Ah, it\'s you!"' },
        { s: 'Gudiya', t: 'Steal someone\'s session cookie and you ARE them. So we bake ours HttpOnly, Secure and SameSite.' },
        { s: 'Gudiya', t: 'Take your cookie from my jar to Clerk Vidur. He won\'t remember you without it!' }
      ],
      again: [{ s: 'Gudiya', t: 'HttpOnly: scripts can\'t read it. Secure: HTTPS only. SameSite: other sites can\'t easily make you send it.' }] },

    { type: 'courier', id: 'session_cookie', model: 'pot', label: 'Gudiya\'s cookie jar', x: -21, z: 15,
      objective: 'Bring your session cookie to Vidur', item: 'Cookie: session=7f3a', to: 'vidur',
      learn: { title: 'Cookies & sessions', text: 'HTTP is stateless. After login the server sends Set-Cookie: session=...; the browser returns it with every request so the server knows you. Flags: HttpOnly (scripts can\'t read it), Secure (HTTPS only), SameSite (limits cross-site sends).' } },

    { type: 'station', id: 'url_desk', model: 'terminal', label: 'The Petition Desk', x: 13, z: 16,
      objective: 'Take a URL apart',
      teach: [
        { t: 'A URL is the full address of one resource. Read it left to right, like an envelope. The #fragment never leaves your browser.',
          d: { type: 'frame', parts: [['https', 'scheme'], ['courts.meru', 'host'], [':8443', 'port'], ['/scrolls/42', 'path'], ['?lang=sa', 'query'], ['#seal', 'fragment']] } },
        { t: 'The browser connects and sends a request: method, path, headers. The court replies with a status code, headers and a body.',
          d: { type: 'seq', actors: ['Browser', 'Court'], msgs: [[0, 1, 'GET /scrolls/42  Host: courts.meru'], [1, 0, '200 OK  Content-Type: text/html'], [0, 1, 'GET /seal.png  Cookie: session=7f3a']] } }
      ],
      challenge: { kind: 'fields', q: 'Split https://courts.meru:8443/scrolls/42?lang=sa#seal into its parts.',
        fields: [
          { label: 'Scheme', options: ['https', 'courts', '8443'], answer: 0 },
          { label: 'Host', options: ['scrolls', 'courts.meru', 'meru'], answer: 1 },
          { label: 'Port', options: ['443', '8443', '42'], answer: 1 },
          { label: 'Path', options: ['/scrolls/42', '?lang=sa', 'courts.meru/scrolls'], answer: 0 },
          { label: 'Part never sent to the server', options: ['?lang=sa', '#seal', '/scrolls/42'], answer: 1 }
        ],
        why: 'Without :8443 the browser would assume 443 for https (80 for http). The #fragment stays in the browser; it only jumps within the page.' },
      learn: { title: 'URLs & HTTP requests', text: 'scheme://host:port/path?query#fragment. Default ports: http 80, https 443. A request = method + path + headers (Host, User-Agent, Cookie). A response = status code + headers (Content-Type, Set-Cookie, Location) + body.' } },

    { type: 'npc', id: 'bhim', model: 'guard', label: 'Bhim, the bailiff', x: 6, z: 11,
      talk: [
        { s: 'Bhim', t: 'Halt. I am Bhim, the Bailiff. Every petition passes me before any judge sees it.' },
        { s: 'Bhim', t: 'The judges never face the street. I check, I cache, I forward. Folk call me a reverse proxy.' },
        { s: 'Bhim', t: 'This farmer sent 300 petitions in one minute. I answer him "429 Too Many Requests".' },
        { s: 'Bhim', t: 'He swears his field floods tonight and the judges must hear him. Rules are rules... aren\'t they?' },
        { choice: { prompt: 'The farmer is rate-limited (429). What do you tell Bhim?', options: [
          { text: 'Lift the limit for him. He\'s desperate.', harmony: 1, vigilance: -1, set: { l14_unlimited: true },
            reply: [{ s: 'Bhim', t: 'Through he goes. ...And now forty others say they\'re "desperate farmers" too.' }] },
          { text: 'Keep the limit. Petition floods drown courts.', vigilance: 1, harmony: -1,
            reply: [{ s: 'Bhim', t: 'The limit holds. The farmer waits outside, soaked and cross.' }] },
          { text: 'Keep the limit, but file ONE clean petition for him', harmony: 1, seeds: -1, set: { l14_helped_farmer: true },
            reply: [{ s: 'Bhim', t: 'One petition, one answer: 201 Created. The judges are sending boats. That cost you a seed.' }] }
        ] } }
      ],
      again: [{ s: 'Bhim', t: 'A reverse proxy also wears the court\'s TLS seal and caches popular scrolls. Saves the judges\' legs.' }] },

    { type: 'clue', id: 'clue_proxylog', model: 'scroll', label: 'Bailiff\'s log', x: 20, z: 11,
      title: 'Bailiff\'s log', text: '203.0.113.9 GET /cases 200 | 203.0.113.9 GET /admin 403 | 198.51.100.4 GET /cases/99 404 | 203.0.113.9 POST /cases 201 | 198.51.100.4 GET /cases 502' },

    // ---------- the court front wall ----------
    { type: 'wall', from: [-28, 8], to: [-3, 8], h: 2.5 },
    { type: 'wall', from: [3, 8], to: [28, 8], h: 2.5 },

    // ---------- the hall ----------
    { type: 'station', id: 'verbs', model: 'bell', label: 'The Bell of Verbs', x: -13, z: 2,
      objective: 'Learn the five verbs of the court',
      teach: [
        { t: 'This court is a REST API: every scroll is a resource with a path, and the HTTP method says what to do with it.',
          d: { type: 'table', rows: [['Request', 'Means'], ['GET /scrolls', 'List the scrolls'], ['GET /scrolls/42', 'Read scroll 42'], ['POST /scrolls', 'File a new scroll'], ['PUT / PATCH /scrolls/42', 'Replace it whole / edit part of it'], ['DELETE /scrolls/42', 'Remove scroll 42']] } },
        { t: 'APIs answer in JSON: {"id":42,"status":"sealed","judges":["Aditi","Varun"]}. Keys in quotes, lists in [ ], objects in { }.' }
      ],
      challenge: { kind: 'match', q: 'Ring each verb with its meaning.',
        pairs: [['GET', 'Read a resource, change nothing'], ['POST', 'Create something new'], ['PUT', 'Replace a resource entirely'], ['PATCH', 'Change part of a resource'], ['DELETE', 'Remove a resource']],
        why: 'GET must never change data. PUT replaces the whole thing; PATCH edits a part. Methods + paths + JSON = a REST API, how apps and scripts talk to servers.' },
      learn: { title: 'HTTP methods & REST', text: 'GET reads, POST creates, PUT replaces, PATCH modifies, DELETE removes. REST APIs name resources by path (/scrolls/42) and usually speak JSON. Phones, web apps and scripts all talk to servers this way.' } },

    { type: 'npc', id: 'vidur', model: 'scribe', label: 'Vidur, clerk', x: -16, z: -9,
      talk: [
        { s: 'Vidur', t: 'Vidur, Clerk of the Courts. I stamp every reply with a three-digit code. Every. Single. One.' },
        { s: 'Vidur', t: '2xx: granted. 3xx: go elsewhere. 4xx: your petition is wrong. 5xx: our court failed you.' },
        { s: 'Vidur', t: '404: no such scroll. 403: you may not. 500: a judge fell off his chair mid-ruling.' },
        { s: 'Vidur', t: 'And bring your cookie. Without it I forget you between every petition. Stateless, you see.' }
      ],
      again: [{ s: 'Vidur', t: 'A log full of 404s from one visitor? Someone is guessing paths. Note it.' }] },

    { type: 'clue', id: 'clue_api', model: 'scroll', label: 'API notice', x: -22, z: -4,
      title: 'Court API notice', text: 'Court API: resources live at /cases/{id}. Read with GET, edit with PATCH, remove with DELETE. All replies are JSON.' },

    { type: 'station', id: 'stamps', model: 'altar', label: 'Vidur\'s Stamp Table', x: 13, z: 2,
      objective: 'Sort replies by status class',
      teach: [
        { t: 'Every reply starts with a 3-digit status code. The first digit tells you the story.',
          d: { type: 'table', rows: [['Class', 'Meaning', 'Examples'], ['2xx', 'Success', '200 OK, 201 Created'], ['3xx', 'Go elsewhere', '301 Moved, 302 Found'], ['4xx', 'Client error', '401, 403, 404, 429'], ['5xx', 'Server error', '500, 502, 503']] } }
      ],
      challenge: { kind: 'sort', q: 'Stamp each court reply with the right class.',
        buckets: ['2xx Success', '3xx Redirect', '4xx Client error', '5xx Server error'],
        items: [['Here is your scroll', 0], ['Your new case was created', 0], ['Moved for good; see the Location header', 1], ['You lack permission', 2], ['No such scroll exists', 2], ['Too many requests, slow down', 2], ['A judge crashed mid-ruling', 3], ['Proxy got no valid reply from upstream', 3]],
        hint: 'Ask: was the petition the problem (4xx), or did the court itself fail (5xx)?',
        why: '4xx means the request was the problem (403, 404, 429). 5xx means the server side failed (500, 502, 503), even if the request was fine.' },
      learn: { title: 'HTTP status codes', text: '2xx success (200 OK, 201 Created). 3xx redirect (301, 302 + Location). 4xx client error (400, 401, 403, 404, 429). 5xx server error (500, 502 Bad Gateway, 503 Unavailable). Many 401s or 404s from one IP can mean probing.' } },

    { type: 'npc', id: 'lakshmi', model: 'sage', label: 'Lakshmi, dispatcher', x: 0, z: -2,
      talk: [
        { s: 'Lakshmi', t: 'I am Lakshmi. Three courtrooms, identical judges, one queue. I share the load.' },
        { s: 'Lakshmi', t: 'Round robin: room one, two, three, then one again. If a room fails my health check, I skip it.' },
        { s: 'Lakshmi', t: 'Petitioners see one address. Behind me stand many servers. That is a load balancer.' },
        { s: 'Lakshmi', t: 'Far villages? A CDN keeps copies of our popular scrolls at the edge, near them. Less walking.' }
      ],
      again: [{ s: 'Lakshmi', t: 'One, two, three. West to east. Light the courtrooms in order.' }] },

    { type: 'beacons', id: 'balance', label: 'Courtroom lamps', points: [[-7, -16], [0, -16], [7, -16]], ordered: true, shape: 'star', hub: [0, -8],
      prompt: 'Be Lakshmi\'s load balancer: send petitions round robin. Light courtroom 1, then 2, then 3 (west to east).',
      objective: 'Balance the load: rooms 1, 2, 3',
      learn: { title: 'Load balancers & CDNs', text: 'A load balancer spreads requests over identical servers (round robin, least connections) and skips any that fail health checks. A reverse proxy is the one front door. A CDN caches content on edge servers near users.' } },

    // courtrooms and the back corridor
    { type: 'wall', from: [-10, -13], to: [-10, -20], h: 2 },
    { type: 'wall', from: [-4, -13], to: [-4, -20], h: 2 },
    { type: 'wall', from: [4, -13], to: [4, -20], h: 2 },
    { type: 'wall', from: [10, -13], to: [10, -20], h: 2 },
    { type: 'wall', from: [-28, -20], to: [-14, -20], h: 2.5 },
    { type: 'wall', from: [-10, -20], to: [10, -20], h: 2.5 },
    { type: 'wall', from: [14, -20], to: [28, -20], h: 2.5 },

    { type: 'clue', id: 'clue_case', model: 'scroll', label: 'Sealed reply', x: 0, z: -23, hidden: 'echo',
      title: 'Sealed JSON reply', text: '{"case":17,"status":"struck","order":"remove case from the record","by":"High Court"}' },
    { type: 'clue', id: 'clue_trail', model: 'scroll', label: 'Redirect trail', x: 21, z: -14, hidden: 'echo',
      title: 'Redirect trail', text: 'GET /old-hall → 301, Location: /east-wing | GET /east-wing → 302, Location: /hall-of-seals | GET /hall-of-seals → 200 OK' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'petition_flood', kind: 'flood', path: [[-24, -4], [24, -4]], speed: 3, radius: 1 },
    { type: 'hazard', id: 'forger', kind: 'spoof', path: [[-25, 25], [-25, 11], [-8, 11]], speed: 2.5, radius: 0.8, chase: 5 },
    { type: 'hazard', id: 'back_noise', kind: 'noise', path: [[-24, -24], [24, -24]], speed: 2.5, radius: 0.9 },

    // ---------- deco ----------
    { type: 'deco', model: 'temple', x: 22, z: 23, scale: 0.8 },
    { type: 'deco', model: 'cart', x: -8, z: 23 },
    { type: 'deco', model: 'tree', x: -26, z: 26 },
    { type: 'deco', model: 'tree', x: 26, z: 14 },
    { type: 'deco', model: 'palm', x: -4, z: 18 },
    { type: 'deco', model: 'pot', x: -18, z: 13 },
    { type: 'deco', model: 'pot', x: -24, z: 18 },
    { type: 'deco', model: 'flag', x: -3.8, z: 9 },
    { type: 'deco', model: 'flag', x: 3.8, z: 9 },
    { type: 'deco', model: 'arch', x: 0, z: 13 },
    { type: 'deco', model: 'pillar', x: -20, z: 5 },
    { type: 'deco', model: 'pillar', x: 20, z: 5 },
    { type: 'deco', model: 'pillar', x: -20, z: -12 },
    { type: 'deco', model: 'pillar', x: 20, z: -9 },
    { type: 'deco', model: 'shelf', x: -25, z: -9 },
    { type: 'deco', model: 'bookstack', x: -22, z: -14 },
    { type: 'deco', model: 'bookstack', x: -12, z: -4 },
    { type: 'deco', model: 'scroll', x: 24, z: -1 },
    { type: 'deco', model: 'statue', x: -7, z: -18.5 },
    { type: 'deco', model: 'statue', x: 0, z: -18.5 },
    { type: 'deco', model: 'statue', x: 7, z: -18.5 },
    { type: 'deco', model: 'lamp', x: -12, z: -22 },
    { type: 'deco', model: 'lamp', x: 12, z: -22 },
    { type: 'deco', model: 'server', x: 24, z: -17 },
    { type: 'deco', model: 'server', x: -25, z: -17 },
    { type: 'deco', model: 'banner', x: -6, z: -27 },
    { type: 'deco', model: 'banner', x: 6, z: -27 },
    { type: 'deco', model: 'drum', x: 9, z: 5 }
  ],
  vault: {
    x: 0, z: -27, title: 'The High Court Archive',
    intro: [
      { s: 'Vidur', t: 'The Archive opens only to a well-formed petition. Four locks. Do not make me stamp you 400.' },
      { s: 'Ānvi', t: 'Bhim\'s log, the API notice, and whatever your Echo found behind the courtrooms.' }
    ],
    locks: [
      { name: 'The Strike Lock', clues: ['clue_api', 'clue_case'],
        challenge: { kind: 'input', q: 'The High Court ordered a case struck from the record. Type the exact request line: METHOD /path',
          answers: ['DELETE /cases/17', 'DELETE cases/17', 'DELETE /cases/17/'], placeholder: 'METHOD /path',
          hint: 'The case number is in the sealed JSON reply (Echo, behind the middle courtroom). The path pattern is on Vidur\'s API notice.',
          why: 'The JSON says case 17 must be removed, the API keeps cases at /cases/{id}, and removing is DELETE. So: DELETE /cases/17.' } },
      { name: 'The Bailiff\'s Lock', clues: ['clue_proxylog'],
        challenge: { kind: 'choice', q: 'One line in Bhim\'s log means the reverse proxy got no valid answer from the courtroom behind it. Which?',
          options: ['GET /admin 403', 'GET /cases/99 404', 'POST /cases 201', 'GET /cases 502'], answer: 3,
          why: '502 Bad Gateway: the proxy itself is fine, but the upstream server failed it. 403 and 404 are about the request; 201 means a case was created.' } },
      { name: 'The Wandering Lock', clues: ['clue_trail'],
        challenge: { kind: 'input', q: 'Follow the redirect trail. Which path finally answered 200?',
          answers: ['/hall-of-seals', 'hall-of-seals'], placeholder: '/path',
          hint: 'Echo near the east end of the back corridor. Each 3xx names the next stop in its Location header.',
          why: 'A 3xx reply carries a Location header, and browsers follow it automatically. 301 means moved for good, 302 means moved for now.' } },
      { name: 'The Edge Lock', clues: [],
        challenge: { kind: 'match', q: 'Match each part of a big website to its job.',
          pairs: [['Reverse proxy', 'One front door that shields the servers'], ['Load balancer', 'Spreads requests over identical servers'], ['CDN', 'Caches copies near distant users'], ['Session cookie', 'Tells a stateless server who you are']],
          why: 'A big site is a chain: CDN edge, reverse proxy / load balancer, many app servers. A cookie carries your session through all of it.' } }
    ]
  }
});
