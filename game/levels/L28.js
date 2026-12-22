GAME.registerLevel({
  id: 28,
  title: 'The Cloud Terraces',
  realm: 'The Cloud Terraces',
  concept: 'Cloud security: you rent the sky, you still guard your garden',
  designer: 'Guild of the Garuda',
  theme: 'light',
  size: [64, 64],
  start: [0, 27],
  unlock: null,
  intro: [
    {s:'Ānvi', t:'Look down, {name}. Clouds. Above them, terraces, and every terrace is rented from the same landlady.'},
    {s:'Ānvi', t:'This is the cloud: someone else’s computers, rented by the hour. Fast, huge, and easy to misconfigure.'},
    {s:'Ānvi', t:'Vritra loves the cloud. He rarely breaks the walls. He just walks through doors that tenants left open.'},
    {s:'Ānvi', t:'Three terraces, climbing north. Watch for worms in the gardens, and read the leases.'}
  ],
  outro: [
    {if:'l28_reported', then:[{s:'Megha', t:'CloudTrail shows one download of the ledger before the fix. The customers have been warned. Well done.'}],
      else:[{s:'Kuber', t:'Nobody needs to know... right? Though CloudTrail says someone downloaded the ledger first. Hm.'}]},
    {s:'Megha', t:'The bucket is private, the key lives in the vault, the role reads only what it needs. A model tenant.'},
    {s:'Ānvi', t:'Remember: the cloud provider guards the building. You guard your doors, your keys and your data.'},
    {s:'Ānvi', t:'Now hurry. Smoke is rising from the Great Archive. Vritra has lit a fire.'}
  ],
  entities: [
    // ---------- Terrace 1: the Landlady ----------
    { type:'npc', id:'megha', model:'merchant', label:'Megha, Landlady of the Sky', x:-6, z:22,
      talk:[
        {s:'Megha', t:'Welcome to the Cloud Terraces. I own the stone, the water and the walls. You rent a plot.'},
        {s:'Megha', t:'I guard the building. You guard what you plant and who holds your keys. That is the shared responsibility model.'},
        {s:'Megha', t:'Rent a bare plot and do the gardening yourself: IaaS. Rent a planted bed: PaaS. Rent the whole harvest: SaaS.'},
        {s:'Megha', t:'And my watchtowers see everything. Read the stone by the steps before you go up.'}
      ],
      again:[{s:'Megha', t:'Read the lease, tenant. Most cloud breaches are tenants’ misconfigurations, not my walls.'}] },

    { type:'station', id:'shared', model:'altar', label:'The Lease Stone', x:8, z:22,
      objective:'Read the lease: who guards what?',
      teach:[
        {t:'The cloud is someone else’s computers. Who secures what depends on what you rent.',
          d:{type:'table', rows:[['Model','You rent','Example'],['IaaS','Virtual machines, networks','EC2, Azure VMs'],['PaaS','A platform for your code','App Service, App Engine'],['SaaS','A finished app','Microsoft 365, Salesforce']]}},
        {t:'Shared responsibility: the provider secures OF the cloud (buildings, hardware, hypervisor). You secure IN the cloud (data, identities, settings).'}
      ],
      challenge:{ kind:'sort', q:'Kuber rents a bare plot: an IaaS virtual machine. Who is responsible for each?',
        buckets:['Provider (Megha)','Customer (Kuber)'],
        items:[['Guards and locks on the data centre',0],['Physical servers and the hypervisor',0],['Cables between regions',0],
               ['Patching the VM’s operating system',1],['Security group rules',1],['Who has IAM access, with MFA',1],['Encrypting the customer ledger',1]],
        hint:'In IaaS the provider’s job stops at the hypervisor. Everything you build on top is yours.',
        why:'IaaS: from the guest OS up, plus data and identities, is yours. In SaaS far more is theirs, but who can log in and what data you put in stay yours.' },
      learn:{title:'Shared responsibility', text:'Provider: security OF the cloud (facilities, hardware, hypervisor, its network). Customer: security IN the cloud (data, IAM, configuration, OS patching in IaaS). The split shifts toward the provider from IaaS to PaaS to SaaS.'} },

    { type:'sign', id:'towers', model:'banner', label:'The Watchtowers', x:18, z:26,
      text:'CloudTrail: logs every API call (who, what, when, from where). GuardDuty: spots threats in those logs. Defender for Cloud: posture + threats. CSPM (Wiz, Prisma Cloud): hunts misconfigurations.' },

    // ---------- Terrace 2: the network gardens ----------
    { type:'pads', id:'subnet', label:'Terrace of Addresses', x:0, z:4, values:[128,64,32,16,8,4,2,1], target:251,
      prompt:'A /24 subnet holds 256 addresses. The cloud keeps 5 (network, router, DNS, reserved, broadcast). Light the usable count.',
      objective:'Count a cloud subnet’s usable addresses',
      learn:{title:'VPC & subnets', text:'A VPC is your private network in the cloud, e.g. 10.0.0.0/16, cut into subnets like 10.0.1.0/24. AWS and Azure reserve 5 addresses per subnet, so a /24 gives 251. Public subnets route to an internet gateway; private ones do not.'} },

    { type:'station', id:'gates', model:'gate', label:'Gatehouse of the VPC', x:-20, z:4,
      objective:'Name the doors and guards of a VPC',
      teach:[
        {t:'Inside a VPC: route tables decide where packets go, gateways are the doors, security groups and NACLs are the guards.',
          d:{type:'net', nodes:[{id:'in',label:'Internet',x:8,y:50,kind:'cloud'},{id:'ig',label:'Internet gateway',x:30,y:50,kind:'router'},
                                 {id:'lb',label:'Public subnet: LB',x:55,y:20,kind:'server'},{id:'ap',label:'Private: app',x:82,y:20,kind:'server'},
                                 {id:'db',label:'Private: DB',x:82,y:82,kind:'server'},{id:'nat',label:'NAT gateway',x:55,y:82,kind:'router'}],
             links:[['in','ig'],['ig','lb'],['lb','ap'],['ap','db'],['ap','nat'],['nat','ig']], pulse:['in','ig','lb','ap']}},
        {t:'Security group: stateful, on each instance, allow rules only. NACL: stateless, on the whole subnet, numbered allow AND deny rules, lowest number first.'}
      ],
      challenge:{ kind:'match', q:'Match each part of the VPC to its job.',
        pairs:[['Security group','Stateful guard on an instance; allow rules only'],
               ['Network ACL','Stateless guard on a subnet; numbered allow/deny'],
               ['Route table','Says where traffic goes next: 0.0.0.0/0 → igw'],
               ['Internet gateway','The VPC’s two-way door to the internet'],
               ['NAT gateway','Lets private subnets call out, never be called']],
        hint:'Stateful remembers the conversation; stateless judges every packet alone.',
        why:'Stateful SGs let replies back automatically. Stateless NACLs need rules for return traffic too, usually ephemeral ports 1024–65535.' },
      learn:{title:'Security groups vs NACLs', text:'Security group: instance level, stateful, allow-only, all rules evaluated. Network ACL: subnet level, stateless, allow and deny, evaluated in rule-number order. Use both: defence in depth.'} },
    { type:'clue', id:'c28_trail', model:'scroll', label:'Torn log page', x:-28, z:-5, hidden:'echo',
      title:'CloudTrail record', text:'eventName: PutBucketPolicy · userIdentity: ankur-ci · sourceIPAddress: 203.0.113.77 · eventTime: 2026-12-20T02:14:09Z · bucket: kuber-seeds' },

    { type:'npc', id:'kuber', model:'fisher', label:'Kuber, Seed-Gardener', x:20, z:7,
      talk:[
        {s:'Kuber', t:'Ahoy! Kuber, grower of the finest sky-seeds. My seed-vault is public so customers can grab the catalogue. Easy!'},
        {s:'Kuber', t:'Er. A stranger says the same vault also holds my customer ledger. And my access key is pasted in my garden script.'},
        {s:'Kuber', t:'New vaults start locked these days. All four Block Public Access switches ON. I switched them off. For convenience.'},
        {s:'Kuber', t:'Please don’t tell the Landlady. She fines tenants who leak. Help me fix it quietly?'},
        {choice:{ prompt:'Kuber’s public bucket leaked customer data. What do you do?', options:[
          {text:'Help Kuber fix it quietly: lock the bucket, rotate the key', harmony:1, vigilance:-1, set:{l28_quiet_fix:true},
            reply:[{s:'Kuber', t:'A true friend! Nobody needs to know. ...Unless someone already downloaded it, I suppose.'}]},
          {text:'Report it to Megha’s security desk, then help Kuber fix it', vigilance:1, harmony:-1, set:{l28_reported:true},
            reply:[{s:'Kuber', t:'Traitor! ...Fine. She says CloudTrail will show who downloaded what. That is useful, I admit.'}]} ]}},
        {s:'Kuber', t:'Carry my key from the crate to Guhā the Keykeeper, up top. Keys belong in a vault, not in scripts.'}
      ],
      again:[{s:'Kuber', t:'Block Public Access: four switches, all ON. Presigned links for the catalogue. I see that now.'}] },
    { type:'courier', id:'secret', model:'chest', label:'Kuber’s script crate', x:25, z:1,
      objective:'Move Kuber’s key into the Secrets Vault', item:'An access key, hard-coded in a script', to:'guha',
      learn:{title:'Secrets managers', text:'Keep passwords, API keys and certificates in a secrets manager (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault). Apps fetch them at run time, every read is logged, keys rotate. Never commit secrets to code or Git.'} },
    { type:'clue', id:'c28_sg', model:'scroll', label:'Seed-shop gate notice', x:27, z:10,
      title:'Security group sg-seedshop', text:'Linux web server, inbound: 443/tcp from 0.0.0.0/0 · 22/tcp from 0.0.0.0/0 · 3389/tcp from 0.0.0.0/0 · 5432/tcp from 0.0.0.0/0 · 22/tcp from 10.0.9.0/24 (admins)' },

    { type:'station', id:'policy', model:'terminal', label:'The Policy Press', x:12, z:-4,
      objective:'Write a least-privilege IAM policy',
      teach:[
        {t:'IAM policies are JSON: Effect (Allow/Deny), Action (which API calls), Resource (on which things). An explicit Deny always wins.',
          d:{type:'table', rows:[['{'],['  "Effect": "Allow",'],['  "Action": "s3:ListBucket",'],['  "Resource": "arn:aws:s3:::kuber-seeds"'],['}']]}},
        {t:'Roles are hats, not people: apps and services assume a role and get temporary credentials. Least privilege: only the actions and resources needed.'}
      ],
      challenge:{ kind:'fields', q:'Kuber’s catalogue app only needs to READ the files inside the kuber-seeds bucket. Build its least-privilege policy.',
        fields:[
          {label:'Effect', options:['Deny','Allow'], answer:1},
          {label:'Action', options:['s3:*','*','s3:GetObject','s3:DeleteObject'], answer:2},
          {label:'Resource', options:['*','arn:aws:s3:::kuber-seeds/*','arn:aws:s3:::*'], answer:1} ],
        hint:'Reading one object is “Get”. Objects inside a bucket are the bucket ARN followed by /*.',
        why:'Read objects = s3:GetObject; objects in one bucket = arn:aws:s3:::kuber-seeds/*. Wildcards (* or s3:*) would hand Vritra every vault.' },
      learn:{title:'IAM least privilege', text:'Policies say Effect + Action + Resource (+ optional Condition). Anything not allowed is denied; an explicit Deny beats any Allow. Prefer roles with short-lived credentials over long-lived keys, scoped to exactly what each workload needs.'} },

    // ---------- Terrace 3: blueprints and the Keykeeper ----------
    { type:'npc', id:'ankur', model:'child', label:'Ankur, Terrace-Builder', x:-18, z:-15,
      talk:[
        {s:'Ankur', t:'I build terraces from blueprints! Terraform files. Same blueprint, same terrace, every time.'},
        {s:'Ankur', t:'Last week I copied a blueprint from the market. It made the whole seed-vault public. Oops.'},
        {s:'Ankur', t:'And my builder role, ankur-ci... I gave it every permission, so the builds would stop failing. Here, look.'},
        {give:'c28_ci'},
        {s:'Ankur', t:'Now a scanner reads every blueprint before I build: Checkov, tfsec, Trivy. It caught three mistakes yesterday!'}
      ],
      again:[{s:'Ankur', t:'Shift left! That means catching the mistake in the blueprint, not in the sky.'}] },
    { type:'clue', id:'c28_ci', virtual:true, title:'Policy of role ankur-ci',
      text:'"Effect": "Allow", "Action": "*", "Resource": "*". Its only real job: upload build files into the kuber-seeds bucket.' },

    { type:'station', id:'iac', model:'loom', label:'Blueprint Loom', x:-9, z:-20,
      objective:'Catch the flaw in the blueprint',
      teach:[
        {t:'Infrastructure as Code: terraces described in text files (Terraform, CloudFormation, Bicep). Scanners read them before anything is built.',
          d:{type:'table', rows:[['ankur.tf (excerpt)'],['resource "aws_s3_bucket_acl" "seeds" {'],['  bucket = "kuber-seeds"'],['  acl    = "public-read"'],['}']]}},
        {t:'Containers pack an app with its libraries; Kubernetes runs them as pods on nodes in a cluster. Scan images, never run them privileged.'}
      ],
      challenge:{ kind:'input', q:'Ankur’s blueprint (shown) makes the bucket readable by anyone on the internet. Type the exact value that does it.',
        answers:['public-read'], placeholder:'the value after acl =',
        hint:'Look at the line that starts with acl.',
        why:'acl = "public-read" lets everyone read. Make it private (or drop ACLs and keep Block Public Access on). A scanner flags this before deploy.' },
      learn:{title:'IaC scanning & CSPM', text:'Scan Terraform and CloudFormation in the pipeline (Checkov, tfsec, Trivy, KICS) to catch misconfigurations before deploy. CSPM tools (Wiz, Prisma Cloud, Defender for Cloud) keep checking what is already running.'} },

    { type:'npc', id:'guha', model:'monk', label:'Guhā the Keykeeper', x:18, z:-18,
      talk:[
        {s:'Guhā', t:'Shh. Secrets sleep here. Passwords, API keys, certificates: never in code, never on a public shelf.'},
        {s:'Guhā', t:'Apps ask me at run time. AWS Secrets Manager, Azure Key Vault, HashiCorp Vault: same idea, different robes.'},
        {s:'Guhā', t:'I rotate them on a schedule, and I write down who asked. A leaked key that has already rotated is a dead word.'},
        {s:'Guhā', t:'Better still, a role. Roles hand out short-lived keys that expire by themselves. Nothing to leak for long.'}
      ],
      again:[{s:'Guhā', t:'Shh. Rotate, audit, never hard-code.'}] },
    { type:'clue', id:'c28_pod', model:'scroll', label:'Sealed manifest', x:28, z:-26, hidden:'sight',
      title:'Pod manifest: seed-sorter', text:'image: seeds:latest · securityContext: privileged: true · runAsUser: 0 · resources: none set' },

    // ---------- Hazards ----------
    { type:'hazard', id:'wisp', kind:'spoof', path:[[-14,-7],[24,-7]], speed:3, radius:0.8 },
    { type:'hazard', id:'worm1', kind:'worm', path:[[-26,-13],[26,-13]], speed:3.5, radius:0.9 },
    { type:'hazard', id:'worm2', kind:'worm', path:[[-27,0],[-27,10],[-12,10]], speed:2.5, radius:0.8, chase:5 },

    // ---------- Walls: terrace edges ----------
    { type:'wall', from:[-32,12], to:[-5,12], h:1.5 }, { type:'wall', from:[5,12], to:[32,12], h:1.5 },
    { type:'wall', from:[-32,-10], to:[-5,-10], h:1.5 }, { type:'wall', from:[5,-10], to:[32,-10], h:1.5 },

    // ---------- Deco ----------
    { type:'deco', model:'hut', x:-20, z:24 }, { type:'deco', model:'hut', x:24, z:18 },
    { type:'deco', model:'palm', x:-27, z:16 }, { type:'deco', model:'palm', x:-12, z:17 }, { type:'deco', model:'palm', x:12, z:15 },
    { type:'deco', model:'fence', x:-4, z:12.8 }, { type:'deco', model:'fence', x:4, z:12.8 },
    { type:'deco', model:'flag', x:-4, z:-9.2 }, { type:'deco', model:'flag', x:4, z:-9.2 },
    { type:'deco', model:'pot', x:16, z:12 }, { type:'deco', model:'pot', x:23, z:11 }, { type:'deco', model:'pot', x:15, z:9 },
    { type:'deco', model:'tree', x:-26, z:-3 }, { type:'deco', model:'tree', x:-14, z:-4 },
    { type:'deco', model:'antenna', x:-8, z:9 }, { type:'deco', model:'antenna', x:8, z:9 },
    { type:'deco', model:'router', x:-24, z:8 },
    { type:'deco', model:'cart', x:28, z:-4 },
    { type:'deco', model:'server', x:-26, z:-20 }, { type:'deco', model:'server', x:-26, z:-24 },
    { type:'deco', model:'chest', x:22, z:-23 }, { type:'deco', model:'chest', x:14, z:-24 },
    { type:'deco', model:'temple', x:24, z:-17 },
    { type:'deco', model:'stupa', x:-27, z:28 },
    { type:'deco', model:'bridge', x:0, z:-14 },
    { type:'deco', model:'banner', x:-5, z:-27 }, { type:'deco', model:'banner', x:5, z:-27 },
    { type:'deco', model:'lamp', x:-10, z:28 }, { type:'deco', model:'lamp', x:10, z:28 }
  ],
  vault: { x:0, z:-27, title:'The Landlady’s Ledger',
    intro:[{s:'Megha', t:'Five seals on my ledger. Prove you could run a terrace without leaving a single door open.'}],
    locks:[
      { name:'Seal of the Trail', clues:['c28_trail'],
        challenge:{ kind:'fields', q:'Read the CloudTrail record in your satchel. Who changed the bucket policy, from where, with which API call?',
          fields:[
            {label:'Identity', options:['kuber','ankur-ci','megha','guha'], answer:1},
            {label:'Source IP', options:['10.0.1.15','203.0.113.77','198.51.100.23'], answer:1},
            {label:'API call', options:['GetObject','PutBucketPolicy','DeleteBucket'], answer:1} ],
          hint:'Echo (Q) finds the torn log page on the west side of the middle terrace.',
          why:'CloudTrail records every API call: who (userIdentity), what (eventName), when (eventTime), from where (sourceIPAddress). First stop in any cloud incident.' } },
      { name:'Seal of the Least', clues:['c28_ci','c28_trail'],
        challenge:{ kind:'input', q:'The ankur-ci role only uploads build files into kuber-seeds. Type the one S3 action it really needs.',
          answers:['s3:PutObject'], placeholder:'service:Action',
          hint:'Reading was s3:GetObject. Uploading is its opposite.',
          why:'Upload = s3:PutObject, scoped to arn:aws:s3:::kuber-seeds/*. With "Action": "*" the role could rewrite the bucket policy, and the trail shows it did.' } },
      { name:'Seal of the Gate', clues:['c28_sg'],
        challenge:{ kind:'sort', q:'Review sg-seedshop (satchel) for the seed shop’s web server. Keep or remove each inbound rule?',
          buckets:['Keep','Remove'],
          items:[['443/tcp from 0.0.0.0/0',0],['22/tcp from 10.0.9.0/24 (admins)',0],['22/tcp from 0.0.0.0/0',1],['3389/tcp from 0.0.0.0/0',1],['5432/tcp from 0.0.0.0/0',1]],
          why:'Only the public service (HTTPS 443) faces 0.0.0.0/0. SSH only from the admin range, no RDP on a Linux web box, and a database port never faces the internet.' } },
      { name:'Seal of the Pod', clues:['c28_pod'],
        challenge:{ kind:'choice', q:'Which line of the sealed pod manifest most lets an attacker who breaks out reach the whole node?',
          options:['image: seeds:latest','privileged: true','resources: none set','runAsUser: 0'], answer:1,
          hint:'Cipher Sight (R) reads the sealed manifest in the north-east corner.',
          why:'privileged: true hands the container nearly every power of the host. Then fix the rest: pin image versions, run as non-root, set resource limits.' } },
      { name:'Seal of the Watchtowers',
        challenge:{ kind:'match', q:'Match each cloud tool to its job.',
          pairs:[['CloudTrail','Logs every API call: who, what, when, where'],['GuardDuty','Detects threats in logs, e.g. odd API use'],
                 ['CSPM (Wiz, Prisma Cloud)','Finds misconfigurations across accounts'],['Secrets Manager / Key Vault','Stores and rotates keys and passwords']],
          why:'Log it (CloudTrail), watch it (GuardDuty, Defender for Cloud), check the settings (CSPM), and lock up the secrets (Secrets Manager, Key Vault).' } }
    ] }
});
