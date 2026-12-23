// INDRAJĀLA — Level 19: The Hall of Seals (Guild of the Banyan)
// IAM: AAA, password hashing & salts, MFA factors & fatigue, RBAC/ABAC, least privilege,
// separation of duties, PAM vaults, SSO with SAML / OAuth 2.0 / OIDC (JWT), Kerberos & AD,
// Entra ID / Okta, joiner-mover-leaver, access reviews. Chhāyā appears (MFA fatigue).
GAME.registerLevel({
  id: 19,
  title: 'The Hall of Seals',
  realm: 'The Hall of Seals',
  concept: 'Identity and access: authentication, MFA, SSO, Kerberos, least privilege',
  designer: 'Guild of the Banyan',
  theme: 'light',
  size: [56, 60],
  start: [0, 26],
  unlock: null,
  intro: [
    { s: 'Ānvi', t: 'The Hall of Seals, {name}. Here the Net decides WHO you are, and what you may touch.' },
    { s: 'Sīlā', t: 'Name? Seal? Purpose? Stamp, stamp, stamp. Welcome to the Hall. Please do not touch anything you are not allowed to.' },
    { s: 'Ānvi', t: 'Vritra no longer needs to break walls. It is easier to steal a seal and walk through the front door.' },
    { s: 'Ānvi', t: 'Learn how seals are checked, granted and taken away. And if a masked stranger offers help... think.' }
  ],
  outro: [
    { s: 'Sīlā', t: 'Every seal checked, every key justified, every leaver locked out. Stamp. I could cry. Stamp.' },
    { s: 'Rājan', t: 'Fewer keys on my belt. Lighter walk. I hate admitting that.' },
    { s: 'Ānvi', t: 'Next is the Archive of Whispers, {name}. Every seal you used today left a record there.' }
  ],
  entities: [
    // ---------------- Entrance ----------------
    { type: 'npc', id: 'anvi', model: 'spirit', label: 'Ānvi (in a jewel)', x: -7, z: 24,
      talk: [
        { s: 'Ānvi', t: 'Passwords are never stored as they are, {name}. A good hall keeps only a slow, salted hash: bcrypt or Argon2.' },
        { s: 'Ānvi', t: 'Real halls: Active Directory and Entra ID (Microsoft), Okta, Ping. Vaults for admin keys: CyberArk, HashiCorp Vault.' },
        { s: 'Ānvi', t: 'Cipher Sight (R) reads sealed ledgers. Echo (Q) finds notes people hid. Both matter here.' }
      ],
      again: [{ s: 'Ānvi', t: 'Who are you? Prove it. What may you do? We wrote it down. That is the whole hall.' }] },

    { type: 'npc', id: 'sila', model: 'scribe', label: 'Sīlā, Keeper of Seals', x: 7, z: 19,
      talk: [
        { s: 'Sīlā', t: 'Four stamps for every visitor, in order. Claim. Prove. Permit. Record. I do them in my sleep.' },
        { s: 'Sīlā', t: 'Also: someone left the hall yesterday. The change order is still at the steward\'s desk, north-west. Bring it?' },
        { s: 'Sīlā', t: 'A leaver who keeps their seal for a week is a gift to Vritra. Same day. Always same day.' }
      ],
      again: [{ s: 'Sīlā', t: 'Joiner, mover, leaver. Give, adjust, remove. Stamp.' }] },

    { type: 'station', id: 'aaa_seal', model: 'altar', label: 'The Four Stamps', x: 0, z: 14,
      objective: 'Stamp the four A\'s in order',
      teach: [
        { t: 'Identification: you CLAIM who you are ("I am Rājan"). Authentication: you PROVE it (password, key, face).',
          d: { type: 'seq', actors: ['Rājan', 'Hall'], msgs: [[0, 1, 'I am rajan'], [1, 0, 'Prove it'], [0, 1, 'password + code'], [1, 0, 'OK: you may read ledgers']] } },
        { t: 'Authorization: what you may DO once inside. Accounting: a record of what you did. Together: AAA. RADIUS and TACACS+ do AAA for network gear.' }
      ],
      challenge: { kind: 'order', q: 'A visitor reaches the ledger room. Put the four A\'s in the order they happen.',
        items: ['Identification: "I am Rājan"', 'Authentication: password + one-time code', 'Authorization: role allows reading ledgers', 'Accounting: "rajan read ledger 7 at 10:02"'],
        hint: 'Claim, prove, permit, record.',
        why: 'You can\'t authorize someone you haven\'t authenticated, and accounting records what the authorized person actually did.' },
      learn: { title: 'AAA', text: 'Identification (claim an identity), Authentication (prove it), Authorization (decide what it may do), Accounting (log what it did). Passwords are stored as salted slow hashes (bcrypt, Argon2), never in plain text.' } },

    // ---------------- West: the factor pillars, the steward ----------------
    { type: 'station', id: 'factor_pillars', model: 'pillar', label: 'The Factor Pillars', x: -14, z: 9,
      objective: 'Sort the seals into the three factors',
      teach: [
        { t: 'Authentication factors come in three kinds: something you KNOW, something you HAVE, something you ARE.',
          d: { type: 'table', rows: [['Factor', 'Examples'], ['Know', 'password, PIN'], ['Have', 'phone app, security key, smart card'], ['Are', 'fingerprint, face']] } },
        { t: 'MFA = two DIFFERENT kinds. Two passwords are still one factor. Strongest today: FIDO2 security keys and passkeys, which resist phishing.' }
      ],
      challenge: { kind: 'sort', q: 'Sort each seal into its factor.',
        buckets: ['Something you know', 'Something you have', 'Something you are'],
        items: [
          ['Seal-word (password)', 0],
          ['PIN for the vault door', 0],
          ['Authenticator app code on your phone', 1],
          ['FIDO2 security key', 1],
          ['Fingerprint on the reader', 2],
          ['Face scan', 2],
          ['A second, different password', 0],
          ['Smart card badge', 1]
        ],
        hint: 'Could it be told to someone? Stolen from your pocket? Or is it part of your body?',
        why: 'A second password is still something you know, so password + password is NOT MFA. Mix kinds: password + key or app.' },
      learn: { title: 'MFA factors', text: 'Know (password, PIN), Have (phone app, FIDO2 key, smart card), Are (fingerprint, face). MFA combines different kinds. SMS codes are weakest; app codes better; FIDO2 keys and passkeys resist phishing best.' } },

    { type: 'npc', id: 'rajan', model: 'elder', label: 'Rājan the Old Steward', x: -21, z: -3,
      talk: [
        { s: 'Rājan', t: 'Forty years in this hall, child! Every job I ever did, I got a key. I kept them all. Listen to them jingle.' },
        { s: 'Rājan', t: 'Armoury admin. Payment approval. The grain vault. A scribe\'s login from 2019. Handy, all of it!' },
        { s: 'Sīlā', t: 'That is privilege creep, steward. The access review is today. The courier decides your keys.' },
        { choice: { prompt: 'Rājan\'s role is Steward. What do you do with the extra keys?', options: [
          { text: 'Revoke every key the Steward role doesn\'t need', vigilance: 1, harmony: -1, set: { l19_revoked_rajan: true },
            reply: [{ s: 'Rājan', t: 'Hmph! ...Fine. I haven\'t opened the grain vault since my hair was black.' },
                    { s: 'Sīlā', t: 'Least privilege. If his seal is ever stolen, the thief gets a steward, not a king.' }] },
          { text: 'Let him keep them. Forty years earns trust.', harmony: 1, vigilance: -1, seeds: 1, set: { l19_rajan_keeps: true },
            reply: [{ s: 'Rājan', t: 'Splendid! A courier with sense. Have a seed, from my private store.' },
                    { s: 'Sīlā', t: 'Trust is a feeling. An access review is a control. Noted, in ink.' }] }
        ] } }
      ],
      again: [
        { if: 'l19_revoked_rajan',
          then: [{ s: 'Rājan', t: 'If I need the armoury, I ask, and the vault lends me a key for an hour. Like a library. Odd. Fine.' }],
          else: [{ s: 'Rājan', t: '*jingle jingle* Never know when you need the armoury!' }] }
      ] },

    { type: 'station', id: 'role_ledger', model: 'shelf', label: 'The Ledger of Roles', x: -15, z: -11,
      objective: 'Match the rules of who-may-do-what',
      teach: [
        { t: 'RBAC: access comes from your role ("Scribe" reads ledgers). ABAC: rules on attributes, like department, time, device, location.' },
        { t: 'Least privilege: only what the job needs. Separation of duties: no one person both requests AND approves a payment.' },
        { t: 'Admin keys live in a PAM vault (CyberArk, Delinea, HashiCorp Vault): checked out, rotated after use, sessions recorded.' }
      ],
      challenge: { kind: 'match', q: 'Match each idea to how the Hall uses it.',
        pairs: [
          ['RBAC', 'Your role "Scribe" grants ledger read'],
          ['ABAC', 'Only staff, on hall devices, 08:00–18:00'],
          ['Least privilege', 'Only the access the job needs, nothing more'],
          ['Separation of duties', 'The one who requests a payment can\'t approve it'],
          ['PAM vault', 'Admin password checked out, rotated, session recorded'],
          ['Access review', 'Each season, owners confirm who still needs what']
        ],
        hint: 'Roles vs attributes; how much; who checks whom; where admin keys sleep; who looks again later.',
        why: 'RBAC is simple to manage; ABAC adds context. Least privilege and SoD limit damage; PAM guards admin keys; reviews catch creep.' },
      learn: { title: 'Authorization models', text: 'RBAC grants by role; ABAC by attributes (dept, device, time, place). Least privilege, separation of duties and regular access reviews limit damage. Privileged Access Management vaults admin credentials and records sessions.' } },

    { type: 'clue', id: 'l19_role_card', model: 'scroll', label: 'Role card: Steward', x: -11, z: -17.5,
      title: 'Role card: Steward',
      text: 'The Steward role needs: Ledger (read), Granary schedule (edit), Guest list (edit). Nothing else. Payments are approved by the Treasurer.' },

    { type: 'courier', id: 'jml_run', model: 'scroll', label: 'Leaver\'s change order', x: -23, z: -21,
      objective: 'Carry the leaver\'s change order to Sīlā', item: 'Change order: Scribe Vasu has left', to: 'sila',
      learn: { title: 'Joiner-Mover-Leaver', text: 'HR is the source of truth. Joiners get access by role; movers lose the old role\'s access (or creep sets in); leavers are disabled the same day. Tools: SailPoint, Saviynt, Okta Lifecycle, Entra ID Governance.' } },

    // ---------------- East: the Kerberos road ----------------
    { type: 'sign', id: 'krb_sign', model: 'banner', label: 'The Ticket Road', x: 9, z: 6,
      text: 'Kerberos (port 88): AS-REQ/AS-REP gives you a TGT. TGS-REQ/TGS-REP trades it for a service ticket. AP-REQ shows that to the service. Your password never travels.' },

    { type: 'beacons', id: 'krb_road', label: 'The Ticket Road', points: [[15, 10], [21, 1], [15, -8]],
      ordered: true, shape: 'chain',
      prompt: 'Kerberos: touch the AS stone (get your TGT), then the TGS stone (trade it for a service ticket), then the File Hall.',
      objective: 'Walk the Kerberos ticket road',
      learn: { title: 'Kerberos', text: 'Active Directory\'s login protocol. The KDC on a domain controller issues a TGT (default 10 h), then service tickets. Clocks must agree within 5 minutes by default, so NTP matters. Attacks like Kerberoasting abuse service tickets.' } },

    { type: 'hazard', id: 'mask_a', kind: 'spoof', path: [[12, 4], [24, 4]], speed: 3, radius: 0.8 },
    { type: 'hazard', id: 'mask_b', kind: 'spoof', path: [[-8, 2], [8, 2]], speed: 2.5, radius: 0.8, chase: 5 },

    { type: 'clue', id: 'l19_skew_note', model: 'scroll', label: 'Note tucked in a lamp', x: 25, z: -4, hidden: 'echo',
      title: 'File Hall error note',
      text: 'Every ticket bounced: KRB_AP_ERR_SKEW. File Hall clock: 10:14. Domain controller clock: 10:02. "Did someone unplug the time-bell?"' },

    { type: 'station', id: 'token_reader', model: 'terminal', label: 'The Token Reader', x: 6, z: -11,
      objective: 'Read the ID token at the gate of apps',
      teach: [
        { t: 'SSO: log in once at an Identity Provider (Okta, Entra ID, Ping); apps trust it. One place to add MFA, one place to switch someone off.' },
        { t: 'SAML: signed XML assertions, classic enterprise SSO. OAuth 2.0: delegated access tokens. OIDC: login on top of OAuth, adds an ID token (a JWT).',
          d: { type: 'table', rows: [['Protocol', 'Gives you', 'Format'], ['SAML 2.0', 'Authentication (SSO)', 'XML assertion'], ['OAuth 2.0', 'Authorization (scopes)', 'Access token'], ['OIDC', 'Authentication on OAuth', 'ID token (JWT)']] } }
      ],
      challenge: { kind: 'fields', q: 'A decoded OIDC ID token reached the Ledger app. Read its claims.',
        d: { type: 'table', rows: [['Claim', 'Value'], ['iss', 'https://idp.seals.example'], ['sub', 'u-7781'], ['aud', 'ledger-app'], ['exp', '1798000000'], ['amr', '["pwd", "otp"]']] },
        fields: [
          { label: 'Who issued (signed) it', options: ['ledger-app', 'https://idp.seals.example', 'u-7781'], answer: 1 },
          { label: 'Which app must accept it', options: ['idp.seals.example', 'ledger-app'], answer: 1 },
          { label: 'The user\'s stable ID', options: ['u-7781', 'ledger-app', 'amr'], answer: 0 },
          { label: 'exp means', options: ['logins left', 'expiry time, in Unix seconds'], answer: 1 },
          { label: 'amr says the user used', options: ['a password only', 'password + one-time code (MFA)'], answer: 1 }
        ],
        hint: 'iss = issuer, aud = audience, sub = subject, exp = expiry, amr = authentication methods.',
        why: 'An app must verify the signature, that iss is its trusted IdP, that aud is itself, and that exp hasn\'t passed. sub names the user.' },
      learn: { title: 'SSO: SAML, OAuth, OIDC', text: 'SAML: XML assertions for enterprise SSO. OAuth 2.0: access tokens with scopes ("let this app read my calendar"), not identity. OIDC adds an ID token (JWT) with iss, sub, aud, exp. Always validate signature, aud and exp.' } },

    // ---------------- Chhāyā in the shadowed alcove ----------------
    { type: 'npc', id: 'chhaya', model: 'masked', label: 'A masked stranger', x: 21, z: 17,
      talk: [
        { if: 'chhaya_fooled>=1',
          then: [{ s: 'Chhāyā', t: 'Little messenger! We\'ve met. You were so helpful last time. Let\'s be helpful again.' }],
          else: [{ s: 'Chhāyā', t: 'Little messenger. You look tired. Halls of stamps are SO tiring, aren\'t they?' }] },
        { s: 'Chhāyā', t: 'Your seal-stone keeps buzzing, doesn\'t it? "Approve sign-in?" Again. And again.' },
        { s: 'Chhāyā', t: 'That\'s only me, trying to carry your seals for you. Tap Approve and the buzzing stops. Promise.' },
        { choice: { prompt: 'Your seal-stone glows: "Approve sign-in from Mount Vindhya?" for the 9th time.', options: [
          { text: 'Tap Approve, just to make it stop', vigilance: -1, add: { chhaya_fooled: 1 }, set: { l19_mfa_approved: true },
            reply: [{ s: 'Chhāyā', t: 'Thank youuu. I\'ll take very good care of your seals.' },
                    { s: 'Ānvi', t: '{name}! That was MFA fatigue. You just let a stranger in. Tell Sīlā and change your seal-word NOW.' }] },
          { text: 'Deny, report it to Sīlā, change my seal-word', vigilance: 1, set: { l19_mfa_reported: true },
            reply: [{ s: 'Chhāyā', t: 'Cold, little messenger. So very cold.' },
                    { s: 'Sīlā', t: 'Reported, stamped, password reset. And we\'re turning on number matching for everyone. Thank you.' }] },
          { text: 'Deny. Then ask why they want in so badly.', harmony: 1, add: { chhaya_kind: 1 }, set: { l19_asked_chhaya: true },
            reply: [{ s: 'Chhāyā', t: '...You are the first to ask. Most people just press Deny.' },
                    { s: 'Chhāyā', t: 'My old seal is still in this hall\'s ledger. A leaver nobody removed, and nobody answers. Never mind. Go.' }] }
        ] } }
      ],
      again: [
        { if: 'l19_mfa_approved',
          then: [{ s: 'Chhāyā', t: 'Such lovely seals you have. Had.' }],
          else: [{ s: 'Chhāyā', t: 'Number matching, phishing-proof keys... the Hall gets less fun every year.' }] }
      ] },

    { type: 'clue', id: 'l19_hash_dump', model: 'scroll', label: 'Sealed seal-ledger', x: 24, z: -24, hidden: 'sight',
      title: 'The seal-ledger (sealed)',
      text: 'rajan: 5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8 · vasu: 5e884898da28047151d0e56f8dc62927... (same!) · sila: $argon2id$v=19$m=65536,t=3,p=4$...' },

    // vault vestibule
    { type: 'wall', from: [-7, -21], to: [-3, -21], h: 2 },
    { type: 'wall', from: [3, -21], to: [7, -21], h: 2 },
    { type: 'wall', from: [-7, -21], to: [-7, -30], h: 2 },
    { type: 'wall', from: [7, -21], to: [7, -30], h: 2 },
    // side walls of the great hall
    { type: 'wall', from: [-28, 4], to: [-19, 4], h: 3 },
    { type: 'wall', from: [19, -14], to: [28, -14], h: 3 },

    // ---------------- Deco: a hall of seals by day ----------------
    { type: 'deco', model: 'statue', x: -4, z: 20 },
    { type: 'deco', model: 'statue', x: 4, z: 23 },
    { type: 'deco', model: 'banner', x: -10, z: 16 },
    { type: 'deco', model: 'banner', x: 11, z: 13 },
    { type: 'deco', model: 'pillar', x: -5, z: 8 },
    { type: 'deco', model: 'pillar', x: 4, z: 8 },
    { type: 'deco', model: 'pillar', x: -5, z: -4 },
    { type: 'deco', model: 'pillar', x: 4, z: -4 },
    { type: 'deco', model: 'chest', x: -25, z: -9 },
    { type: 'deco', model: 'chest', x: -26, z: -2 },
    { type: 'deco', model: 'bookstack', x: -19, z: -16 },
    { type: 'deco', model: 'shelf', x: -26, z: -16 },
    { type: 'deco', model: 'scroll', x: -20, z: -25 },
    { type: 'deco', model: 'server', x: 23, z: 9 },
    { type: 'deco', model: 'server', x: 25, z: -10 },
    { type: 'deco', model: 'gate', x: 11, z: -18 },
    { type: 'deco', model: 'lamp', x: 18, z: 22 },
    { type: 'deco', model: 'lamp', x: 25, z: 15 },
    { type: 'deco', model: 'bell', x: 13, z: 25 },
    { type: 'deco', model: 'mirror', x: 26, z: 22 },
    { type: 'deco', model: 'lamp', x: -8.5, z: -20 },
    { type: 'deco', model: 'lamp', x: 8.5, z: -20 },
    { type: 'deco', model: 'statue', x: -4.5, z: -27 },
    { type: 'deco', model: 'statue', x: 4.5, z: -27 },
    { type: 'deco', model: 'altar', x: 18, z: -26 },
    { type: 'deco', model: 'flag', x: -16, z: 23 },
    { type: 'deco', model: 'flag', x: 16, z: -1 },
    { type: 'deco', model: 'tree', x: -25, z: 23 },
    { type: 'deco', model: 'tree', x: 25, z: 27 }
  ],
  vault: {
    x: 0, z: -26, title: 'The Great Seal',
    intro: [{ s: 'Sīlā', t: 'The Great Seal has four locks. Each one is a decision I make every day. Today, you make them.' }],
    locks: [
      { name: 'Lock of the Review', clues: ['l19_role_card'],
        challenge: { kind: 'sort', q: 'The season\'s access review. Using the Steward role card, keep or revoke each of Rājan\'s entitlements.',
          buckets: ['Keep', 'Revoke'],
          items: [
            ['Ledger: read', 0],
            ['Ledger: approve payments', 1],
            ['Granary schedule: edit', 0],
            ['Armoury: admin', 1],
            ['Guest list: edit', 0],
            ['Login of a scribe who left in 2019', 1]
          ],
          hint: 'Only what the role card lists survives. Payments belong to the Treasurer.',
          why: 'Least privilege: keep what the role needs. Payment approval also breaks separation of duties. A leaver\'s login is an orphan: disable it.' } },
      { name: 'Lock of the Twin Hashes', clues: ['l19_hash_dump'],
        challenge: { kind: 'choice', q: 'In the sealed ledger, Rājan\'s and Vasu\'s hashes are identical. What does that tell you?',
          options: ['They use the same password, and no salt was added', 'SHA-256 is broken', 'They are secretly the same person', 'The hashes were encrypted with AES'], answer: 0,
          hint: 'With a unique random salt each, even equal passwords give different hashes.',
          why: 'Unsalted fast hash: same password → same hash, crackable from a lookup table (that one is SHA-256 of "password"). Sīlā\'s argon2id line is salted and slow.' } },
      { name: 'Lock of the Bounced Tickets', clues: ['l19_skew_note'],
        challenge: { kind: 'input', q: 'The File Hall rejects every Kerberos ticket with KRB_AP_ERR_SKEW. Which protocol do you fix?',
          answers: ['NTP', 'Network Time Protocol', 'ntp', 'time sync', 'time synchronization', 'time synchronisation', 'w32time', 'Windows Time', 'SNTP', 'NTP (UDP 123)', 'Network Time Protocol (NTP)', 'chrony'],
          placeholder: 'a protocol name',
          hint: '10:14 vs 10:02. Kerberos only tolerates 5 minutes of difference.',
          why: '12 minutes apart is more than the 5-minute default skew. Sync every clock with NTP (UDP 123) and the tickets work again.' } },
      { name: 'Lock of the Strongest Seal',
        challenge: { kind: 'order', q: 'After Chhāyā\'s push storm, Sīlā upgrades the Hall. Order these from weakest to strongest against phishing.',
          items: ['Password alone', 'Password + SMS code', 'Password + app push with number matching', 'FIDO2 security key / passkey'],
          hint: 'Which can be guessed, which can be redirected, which can be tapped blindly, which is bound to the real site?',
          why: 'SMS can be SIM-swapped or phished; number matching stops blind push approvals; FIDO2 keys and passkeys are bound to the real site, so phishing fails.' } }
    ]
  }
});
