GAME.registerLevel({
  id: 15,
  title: 'The Hall of Ciphers',
  realm: 'The Hall of Ciphers',
  concept: 'Cryptography: AES vs RSA/ECC, Diffie-Hellman, SHA-256 & salts, signatures, PKI, TLS/HTTPS',
  designer: 'Guild of the Peacock',
  theme: 'dark',
  size: [60, 60],
  start: [0, 26],
  unlock: 'sight',
  intro: [
    { s: 'Ānvi', t: 'The Hall of Ciphers, {name}. Until now, everything you sent crossed the Net readable by anyone.' },
    { s: 'Ānvi', t: 'Here they turn messages into gibberish that only the right key can read again.' },
    { s: 'Ānvi', t: 'The Lock-Mother, Yantri, has a gift for you: Cipher Sight. Find her by the entrance.' },
    { s: 'Ānvi', t: 'Vritra\'s coil creeps through these halls. He hates whatever he cannot read. Keep moving.' }
  ],
  outro: [
    { s: 'Yantri', t: 'Keys, hashes, signatures, chains. You carry the whole craft now, little one.' },
    { s: 'Ānvi', t: 'Every padlock in a browser bar is this hall, done in a blink. Remember the twins and their paint.' },
    { if: 'l15_gave_key', then: [{ s: 'Ānvi', t: 'And revoke the key Chhāyā holds. A leaked private key is a stolen signature.' }] },
    { s: 'Ānvi', t: 'Next, the Fortress of Walls. Ciphers hide what we say; walls decide who may even knock.' }
  ],
  entities: [
    // ---------- the entrance (south) ----------
    { type: 'npc', id: 'yantri', model: 'elder', label: 'Yantri, the Lock-Mother', x: -5, z: 20,
      talk: [
        { s: 'Yantri', t: 'I am Yantri, Lock-Mother. Every door in this hall is a cipher, and every cipher has a key.' },
        { s: 'Yantri', t: 'Ānvi asked me to give you Cipher Sight. Press R, and see what only the right key reveals.' },
        { s: 'Yantri', t: 'In the real Net that is decryption: unreadable ciphertext becomes plaintext, if you hold the key.' },
        { s: 'Yantri', t: 'Some here hide secrets in "invisible ink" and call it safe. Hiding is not encrypting, child.' },
        { s: 'Yantri', t: 'Try it yourself: openssl is the real locksmith\'s toolbox. Hashes, keys, certificates, all of it.' }
      ],
      again: [{ s: 'Yantri', t: 'R for Cipher Sight. And never let anyone hold your private key "for safekeeping".' }] },

    { type: 'station', id: 'two_chests', model: 'chest', scale: 1.4, label: 'The Two Chests', x: -15, z: 17,
      objective: 'Sort symmetric from asymmetric',
      teach: [
        { t: 'Symmetric: ONE shared key locks and unlocks. AES (and ChaCha20) are the workhorses: fast enough for whole films, with 128- or 256-bit keys.',
          d: { type: 'net', nodes: [{ id: 'a', label: 'Ida', x: 15, y: 50, kind: 'pc' }, { id: 'b', label: 'Pingala', x: 85, y: 50, kind: 'pc' }], links: [['a', 'b', 'same AES key on both sides']], pulse: ['a', 'b'] } },
        { t: 'Asymmetric: a key PAIR. Anyone may lock with your public key; only your private key unlocks. RSA and ECC work this way.' },
        { t: 'Real systems use both: asymmetric to agree a key safely, then fast symmetric AES for the data. That is TLS in one breath.' }
      ],
      challenge: { kind: 'sort', q: 'Which chest does each belong in?',
        buckets: ['Symmetric', 'Asymmetric'],
        items: [['AES-256', 0], ['ChaCha20', 0], ['RSA-2048', 1], ['ECC (Curve25519, P-256)', 1], ['One shared key does both jobs', 0], ['Public key locks, private key opens', 1], ['Fast enough for a whole video stream', 0]],
        why: 'AES and ChaCha20 share one secret key and are very fast. RSA and ECC use public/private pairs: slower, but nobody has to share a secret first.' },
      learn: { title: 'Symmetric vs asymmetric', text: 'Symmetric (AES, ChaCha20): one shared key, very fast, but how do you share the key? Asymmetric (RSA, ECC): public key to encrypt or verify, private key to decrypt or sign. TLS uses asymmetric to set up, symmetric for data.' } },

    { type: 'npc', id: 'chhaya', model: 'masked', label: 'A masked stranger', x: 17, z: 18,
      talk: [
        { s: 'Chhāyā', t: 'Such heavy keys you carry now, messenger. Private ones, even.' },
        { if: 'chhaya_kind>=1',
          then: [{ s: 'Chhāyā', t: 'You asked after me once, kindly. I almost answered.' }],
          else: [{ if: 'chhaya_fooled>=1',
            then: [{ s: 'Chhāyā', t: 'You trusted me before. It went... well enough, didn\'t it?' }],
            else: [{ s: 'Chhāyā', t: 'We keep meeting, you and I. Fate, surely.' }] }] },
        { s: 'Chhāyā', t: 'Give me a copy of your private key. I\'ll keep a backup, safe behind my mask.' },
        { s: 'Ānvi', t: '{name}. A private key that leaves you is no longer private. Whoever holds it can sign as you.' },
        { choice: { prompt: 'Chhāyā wants a "backup" of your private key.', options: [
          { text: 'Fine. A backup can\'t hurt.', vigilance: -1, seeds: 1, add: { chhaya_fooled: 1 }, set: { l15_gave_key: true },
            reply: [{ s: 'Chhāyā', t: 'Lovely. Now I can sign letters as you. I\'m sure I won\'t. Here, a seed.' }, { s: 'Ānvi', t: 'Then that key must be revoked and replaced. CAs publish revocations (CRL, OCSP) for exactly this.' }] },
          { text: 'Never. My private key stays with me.', vigilance: 1,
            reply: [{ s: 'Chhāyā', t: 'Hm. The Lock-Mother taught you well. Pity.' }] },
          { text: 'No. But who taught you to carry other people\'s keys?', harmony: 1, add: { chhaya_kind: 1 },
            reply: [{ s: 'Chhāyā', t: 'The Net did, once. I was its key-bearer. Then it forgot me in the dark.' }, { s: 'Chhāyā', t: 'Don\'t look at me like that. Go open your door.' }] }
        ] } }
      ],
      again: [{ s: 'Chhāyā', t: 'Keys are only heavy until someone else carries them.' }] },

    // ---------- the paint wall (centre) ----------
    { type: 'npc', id: 'twins', model: 'scribe', label: 'Ida & Pingala, twin scribes', x: -8, z: 9,
      talk: [
        { s: 'Ida', t: 'I\'m Ida. That\'s Pingala, my twin. We need a shared secret to lock our scroll room.' },
        { s: 'Pingala', t: 'And this hall is full of listening ghosts. Shouting the secret across is out.' },
        { s: 'Ida', t: 'So we mix paints! A public colour everyone knows, plus a secret colour each of us keeps.' },
        { s: 'Pingala', t: 'We swap only the mixes. Each adds their own secret again... and we land on the same final colour!' },
        { s: 'Pingala', t: 'I wrote my secret in invisible ink so I won\'t forget it. Clever, right?' },
        { s: 'Ida', t: 'Pingala. No.' }
      ],
      again: [{ s: 'Ida', t: 'My public mix is pinned on the wall. Pingala\'s secret is... somewhere glowing. Sigh.' }] },

    { type: 'station', id: 'paint_wall', model: 'pillar', scale: 1.3, label: 'The Paint Wall', x: 1, z: 8,
      objective: 'Learn how strangers share a secret',
      teach: [
        { t: 'The twins agree a secret across a hall of listeners: each mixes the public colour with a secret colour, then they swap mixes.',
          d: { type: 'seq', actors: ['Ida (secret 4)', 'Pingala (secret 3)'], msgs: [[0, 1, 'public: p = 23, g = 5'], [0, 1, 'sends 5^4 mod 23 = 4'], [1, 0, 'sends 5^3 mod 23 = 10']] } },
        { t: 'Ida: 10^4 mod 23 = 18. Pingala: 4^3 mod 23 = 18. Same secret, never sent! That is Diffie-Hellman.',
          d: { type: 'table', rows: [['', 'Ida', 'Pingala'], ['Secret', '4', '3'], ['Sends', '4', '10'], ['Computes', '10^4 mod 23', '4^3 mod 23'], ['Shared secret', '18', '18']] } },
        { t: 'Real exchanges use 2048-bit numbers or elliptic curves (ECDHE). TLS makes fresh ones per session: forward secrecy.' }
      ],
      challenge: { kind: 'choice', q: 'Vritra overheard 23, 5, 4 and 10. Why can\'t he compute the shared secret?',
        options: ['He needs a secret (4 or 3), and undoing a mix is infeasible at real sizes', 'The numbers were first encrypted with AES', 'He can: Diffie-Hellman is just a party trick', 'The twins secretly used different values of p'], answer: 0,
        why: 'Getting a secret back from its mix (the discrete log) is easy with 23 but infeasible with huge numbers. DH alone can\'t prove WHO you talk to, though. Certificates do that.' },
      learn: { title: 'Diffie-Hellman key exchange', text: 'Two sides agree a shared secret over an open channel: each keeps a private value, sends a public mix, and combines the other\'s mix with its own secret. TLS uses ephemeral ECDHE, so each session has a fresh key (forward secrecy).' } },

    { type: 'clue', id: 'clue_dh_public', model: 'scroll', label: 'Ida\'s pinned note', x: 7, z: 12,
      title: 'Ida\'s pinned note', text: 'Door code = our shared secret. Public: p = 23, g = 5. My public mix: A = 4. (Pingala, DO NOT write your secret down.)' },

    { type: 'station', id: 'tls_bridge', model: 'bridge', label: 'The Handshake Bridge', x: 18, z: 9,
      objective: 'Walk the TLS 1.3 handshake',
      teach: [
        { t: 'HTTPS = HTTP inside TLS. TLS 1.3 sets up in one round trip: hello, hello with key share, proof, finished.',
          d: { type: 'seq', actors: ['Browser', 'hall.meru'], msgs: [[0, 1, 'ClientHello + key share'], [1, 0, 'ServerHello + key share'], [1, 0, 'Certificate, Verify, Finished'], [0, 1, 'Finished'], [0, 1, 'GET / (encrypted)']] } },
        { t: 'Peek yourself: openssl s_client -connect hall.meru:443 shows the TLS version and the certificate chain a server sends.' }
      ],
      challenge: { kind: 'order', q: 'Put the TLS 1.3 handshake in order.',
        items: ['ClientHello: versions, ciphers, key share', 'ServerHello: chosen cipher, its key share', 'Both derive keys from the ECDHE shares', 'Server sends certificate + signed proof', 'Client verifies the chain to a trusted root', 'Finished messages, then encrypted HTTP'],
        why: 'Key shares first, so in TLS 1.3 even the certificate travels encrypted. The signature proves the server owns the certificate\'s private key; then data flows under AES-GCM or ChaCha20.' },
      learn: { title: 'TLS & HTTPS', text: 'TLS 1.3: ClientHello and ServerHello swap ECDHE key shares; the server proves its identity with a certificate and signature; both send Finished; then data is encrypted. The padlock means "encrypted to this named site", not "safe site".' } },

    // ---------- west room: the hash mill ----------
    { type: 'wall', from: [-28, 4], to: [-12, 4], h: 2.5 },
    { type: 'wall', from: [-12, 4], to: [-12, -3], h: 2.5 },
    { type: 'wall', from: [-12, -9], to: [-12, -16], h: 2.5 },
    { type: 'wall', from: [-28, -16], to: [-12, -16], h: 2.5 },

    { type: 'station', id: 'hash_mill', model: 'wheel', scale: 1.4, label: 'The Hash Mill', x: -20, z: -2,
      objective: 'Feed the hash mill',
      teach: [
        { t: 'A hash is a fingerprint: any input in, fixed-size output out. Same input, same hash. You cannot run it backwards.' },
        { t: 'Change one letter and the whole hash changes. Try: openssl dgst -sha256 scroll.txt (or sha256sum scroll.txt).',
          d: { type: 'table', rows: [['Input', 'SHA-256 (first 16 hex digits)'], ['lotus', '6013de0381f648b7…'], ['Lotus', 'a1fa80d417690a4d…']] } },
        { t: 'Passwords: store slow, salted hashes (bcrypt, scrypt, Argon2). A unique random salt per user gives equal passwords different hashes.' }
      ],
      challenge: { kind: 'input', q: 'SHA-256 makes 256 bits. One hex digit is 4 bits (remember the Echo Caves). How many hex characters long is every SHA-256 hash?',
        answers: ['64'], placeholder: 'a number',
        hint: '256 bits, 4 bits per hex digit.',
        why: '256 ÷ 4 = 64 hex characters, whether you hash one word or a whole library. MD5 and SHA-1 are broken for collisions; use SHA-256 or better.' },
      learn: { title: 'Hashing & salts', text: 'A hash (SHA-256) is a one-way, fixed-size fingerprint used for integrity checks and signatures. For passwords use a slow hash (bcrypt, scrypt, Argon2) with a unique salt per user, so rainbow tables and copy-cat hashes fail.' } },

    { type: 'clue', id: 'clue_hash_table', model: 'scroll', label: 'Leaked ledger', x: -24, z: -12,
      title: 'Leaked password rows', text: 'asha: salt=9f2c hash=3c1e…a07 | bhola: salt=a71d hash=77d0…e15 | chandra: salt=9f2c hash=3c1e…a07' },

    { type: 'courier', id: 'csr_scroll', model: 'server', label: 'Hall server (CSR)', x: -17, z: -12,
      objective: 'Take the CSR to Notary Shankha', item: 'CSR for hall.meru', to: 'shankha',
      learn: { title: 'Certificates & CAs', text: 'A certificate binds a name (hall.meru) to a public key, signed by a Certificate Authority. You send a CSR (public key + name); the CA checks you control the name, then signs. Tools: openssl req, Let\'s Encrypt (ACME).' } },

    // ---------- east room: the notary ----------
    { type: 'wall', from: [12, 4], to: [28, 4], h: 2.5 },
    { type: 'wall', from: [12, 4], to: [12, -2], h: 2.5 },
    { type: 'wall', from: [12, -8], to: [12, -16], h: 2.5 },
    { type: 'wall', from: [12, -16], to: [28, -16], h: 2.5 },

    { type: 'npc', id: 'shankha', model: 'guard', label: 'Shankha, the notary', x: 20, z: -6,
      talk: [
        { s: 'Shankha', t: 'Notary Shankha, Certificate Authority. My stamp says "this public key truly belongs to this name".' },
        { s: 'Shankha', t: 'Before I stamp, you prove you control the name: a token on your website, or a record in your DNS.' },
        { s: 'Shankha', t: 'Now. Kesar, the mask-maker from the market, wants a seal for market.meru. His proof failed: his DNS is down.' },
        { s: 'Shankha', t: 'He\'s honest, I think. Shall I stamp it anyway, on your word?' },
        { choice: { prompt: 'Stamp Kesar\'s certificate without proof that he controls market.meru?', options: [
          { text: 'Stamp it. I know Kesar. He\'s honest.', harmony: 1, vigilance: -1, set: { l15_vouched: true },
            reply: [{ s: 'Shankha', t: 'Stamped. ...Though if I do this for friends, a forger only needs to look friendly.' }] },
          { text: 'No proof, no seal. Even for friends.', vigilance: 1, harmony: -1, set: { l15_strict: true },
            reply: [{ s: 'Shankha', t: 'Correct. CAs that skipped checks have been thrown out of browsers\' trust stores.' }] },
          { text: 'No seal yet, but I\'ll help Kesar fix his DNS (a seed)', harmony: 1, seeds: -1, set: { l15_helped_kesar: true },
            reply: [{ s: 'Shankha', t: 'His record is back, his proof passed. Stamped, properly. That\'s how it should go.' }] }
        ] } }
      ],
      again: [{ s: 'Shankha', t: 'A CSR holds a public key and a name. Never the private key. That stays home.' }] },

    { type: 'clue', id: 'clue_pingala_secret', model: 'scroll', label: 'Glowing ink', x: 25, z: -13, hidden: 'sight',
      title: 'Pingala\'s invisible ink', text: 'My secret colour, so I don\'t forget: b = 2. (Ida says never write this down. Ida worries too much.) - Pingala' },

    // ---------- north: the chain of trust ----------
    { type: 'beacons', id: 'chain', label: 'The Chain of Trust', points: [[7, -12], [2, -19], [-6, -22]], ordered: true, shape: 'chain',
      prompt: 'Climb the chain of trust: the hall.meru leaf, then the Intermediate CA that signed it, then the Root CA in the trust store.',
      objective: 'Climb the chain of trust',
      learn: { title: 'Chain of trust (PKI)', text: 'Browsers trust a few root CAs in their trust store. Roots sign intermediates; intermediates sign server (leaf) certificates. The server sends leaf + intermediate; the browser checks each signature up to a trusted root, plus name and dates.' } },

    { type: 'clue', id: 'clue_sclient', model: 'scroll', label: 'Locksmith\'s scrap', x: -21, z: -22, hidden: 'echo',
      title: 'openssl s_client output', text: '$ openssl s_client -connect hall.meru:443 | depth=2 CN = Meru Root CA | depth=1 CN = Meru Issuing CA 2 | depth=0 CN = hall.meru | Verify return code: 0 (ok)' },

    // ---------- hazards ----------
    { type: 'hazard', id: 'coil', kind: 'serpent', path: [[-9, -6], [9, -6]], speed: 2.5, radius: 1.2 },
    { type: 'hazard', id: 'forged_seal', kind: 'spoof', path: [[11, 23], [26, 23], [26, 13]], speed: 2.5, radius: 0.8, chase: 5 },
    { type: 'hazard', id: 'eaves', kind: 'noise', path: [[-26, -20], [-10, -20], [-10, -26]], speed: 2.5, radius: 0.9 },

    // ---------- deco ----------
    { type: 'deco', model: 'arch', x: -3, z: 24 },
    { type: 'deco', model: 'arch', x: 3, z: 24 },
    { type: 'deco', model: 'lamp', x: -3, z: 14 },
    { type: 'deco', model: 'lamp', x: 3, z: 15 },
    { type: 'deco', model: 'crystal', x: -24, z: 24 },
    { type: 'deco', model: 'crystal', x: 24, z: 26 },
    { type: 'deco', model: 'statue', x: -25, z: 12 },
    { type: 'deco', model: 'chest', x: -20, z: 21 },
    { type: 'deco', model: 'mirror', x: 9, z: 20 },
    { type: 'deco', model: 'mirror', x: 25, z: 9 },
    { type: 'deco', model: 'jewel', x: -6, z: 2 },
    { type: 'deco', model: 'jewel', x: 6, z: 2 },
    { type: 'deco', model: 'pillar', x: -9, z: -11 },
    { type: 'deco', model: 'pillar', x: 9, z: -17 },
    { type: 'deco', model: 'wheel', x: -25, z: 0 },
    { type: 'deco', model: 'pot', x: -16, z: 1 },
    { type: 'deco', model: 'bookstack', x: -25, z: -8 },
    { type: 'deco', model: 'altar', x: 24, z: -2 },
    { type: 'deco', model: 'bookstack', x: 16, z: -12 },
    { type: 'deco', model: 'shelf', x: 25, z: -9 },
    { type: 'deco', model: 'stupa', x: 22, z: -24 },
    { type: 'deco', model: 'statue', x: -4, z: -26 },
    { type: 'deco', model: 'statue', x: 4, z: -26 },
    { type: 'deco', model: 'crystal', x: 7, z: -24 },
    { type: 'deco', model: 'lamp', x: -14, z: -24 },
    { type: 'deco', model: 'rock', x: -26, z: -27 },
    { type: 'deco', model: 'banner', x: 0, z: -15 },
    { type: 'deco', model: 'jewel', x: -10, z: 26 }
  ],
  vault: {
    x: 0, z: -27, title: 'The Lock-Mother\'s Cipher Door',
    intro: [
      { s: 'Yantri', t: 'My door has four locks: a shared secret, a chain, a leak and a seal.' },
      { s: 'Ānvi', t: 'Some of your clues only showed under Cipher Sight (R) or Echo (Q). Check the Satchel.' }
    ],
    locks: [
      { name: 'The Twin-Paint Lock', clues: ['clue_dh_public', 'clue_pingala_secret'],
        challenge: { kind: 'input', q: 'The door code is the twins\' shared secret. p = 23, g = 5, Ida sent 4. Use Pingala\'s secret. What is the shared number?',
          answers: ['16'], placeholder: 'a number',
          hint: 'Shared = (Ida\'s public mix) ^ (Pingala\'s secret) mod 23. Cipher Sight (R) shows Pingala\'s ink in the notary\'s room.',
          why: 'Pingala computes 4^2 mod 23 = 16. Ida gets the same from Pingala\'s mix (5^2 mod 23 = 2): 2^4 mod 23 = 16. And never write secrets in "invisible ink".' } },
      { name: 'The Chain Lock', clues: ['clue_sclient'],
        challenge: { kind: 'fields', q: 'Read the openssl s_client scrap. Seat each certificate of the chain.',
          fields: [
            { label: 'Leaf certificate (depth 0)', options: ['hall.meru', 'Meru Issuing CA 2', 'Meru Root CA'], answer: 0 },
            { label: 'Signed the leaf', options: ['hall.meru', 'Meru Issuing CA 2', 'Meru Root CA'], answer: 1 },
            { label: 'Self-signed, in the trust store', options: ['hall.meru', 'Meru Issuing CA 2', 'Meru Root CA'], answer: 2 },
            { label: '"Verify return code: 0 (ok)" means', options: ['Chain verified to a trusted root', 'The site has no bugs', 'Traffic is not encrypted'], answer: 0 }
          ],
          hint: 'Echo in the north-west corner finds the scrap. depth counts up from the leaf (0) to the root.',
          why: 'depth=0 is the server\'s leaf, depth=1 the intermediate that signed it, depth=2 the root the client already trusts. Return code 0 means every signature checked out.' } },
      { name: 'The Salt Lock', clues: ['clue_hash_table'],
        challenge: { kind: 'choice', q: 'Two leaked rows share both salt and hash. What do you conclude?',
          options: ['Asha and Chandra have the same password, and a salt was reused', 'SHA-256 suffered a collision', 'Bhola has the weakest password', 'Nothing leaked: hashes are encrypted'], answer: 0,
          why: 'Same salt + same password = same hash. Salts must be unique per user, so equal passwords still look different. Real SHA-256 collisions have never been found.' } },
      { name: 'The Seal Lock', clues: [],
        challenge: { kind: 'sort', q: 'Which key does each job: your private key, or a public key?',
          buckets: ['Private key', 'Public key'],
          items: [['Sign a scroll', 0], ['Verify Ida\'s signature (hers)', 1], ['Encrypt a note to Ida (hers)', 1], ['Decrypt a note sent to you', 0], ['Goes inside your certificate', 1], ['Never leaves your hall', 0]],
          why: 'You sign and decrypt with your private key; others verify and encrypt with your public one. A digital signature is the scroll\'s hash, signed with the private key.' } }
    ]
  }
});
