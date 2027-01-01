import type { Framework } from '../types';

const hipaa: Framework = {
  slug: 'hipaa',
  section: 'sector',
  designation: 'HIPAA',
  fullName: 'Health Insurance Portability and Accountability Act, 45 CFR Parts 160, 162 and 164',
  aka: ['HIPAA Security Rule', 'HIPAA Privacy Rule', 'BAA'],

  condition:
    'Your product creates, receives, maintains or transmits protected health information for a health plan, clearinghouse, provider that bills electronically, or a vendor serving one. Storing it counts, even encrypted without the key.',
  notFor:
    'Products that hold only properly de-identified data, or health data from consumers rather than covered entities. Those may fall under the FTC Health Breach Notification Rule and state health-privacy laws.',

  spec: [
    {
      key: 'instrument',
      value: 'Federal law',
      note: 'Three rules matter here: Privacy, Security, and Breach Notification.',
    },
    {
      key: 'binds',
      value: 'Statute',
      note: 'Business associates are directly liable to the regulator under HITECH, with or without a BAA.',
    },
    {
      key: 'issuer',
      value: 'HHS Office for Civil Rights',
      note: 'The Department of Justice handles criminal cases.',
    },
    {
      key: 'certifiable',
      value: 'No',
      note: 'HHS endorses no HIPAA certification. "HIPAA certified" means nothing.',
    },
    {
      key: 'renewal',
      value: 'Continuous',
      note: 'No audit cycle. Refresh the risk analysis periodically and on material change.',
    },
    {
      key: 'timeToFirst',
      value: '3 to 6 months',
      note: 'To a defensible programme: risk analysis, policies, controls, BAAs both ways.',
    },
    {
      key: 'externalCost',
      value: '$30k to $120k',
      note: 'Mostly the SOC 2 and penetration test customers demand. HIPAA requires neither. If your SOC 2 budget already has them, add only $5k to $20k.',
    },
    {
      key: 'internalEffort',
      value: '400 to 700 hours',
      note: 'First year. The technical safeguards are real engineering.',
    },
    {
      key: 'exposure',
      value: 'Up to $2.19m a year',
      note: 'Per violation type. Wrongful disclosure for gain or malice can bring ten years in prison.',
    },
  ],

  whatItIs: [
    'HIPAA regulates protected health information (PHI) held by covered entities, meaning health plans, clearinghouses and providers that bill electronically, and by their business associates. A SaaS company is almost always a business associate, or a subcontractor business associate when its customer is itself a vendor.',
    'The test is mechanical. If you create, receive, maintain, or transmit PHI on behalf of a covered entity, you are a business associate. Storage alone qualifies, with no volume threshold, and HHS says a cloud provider holding only encrypted PHI without the key is still one.',
    'Business associates are directly liable to the Office for Civil Rights for ten listed duties, including the whole Security Rule, breach notification and impermissible disclosures, with or without a BAA. A BAA allocates risk between the parties and shelters neither from the regulator.',
  ],

  milestones: [
    { date: '2005-04-20', label: 'Security Rule compliance date' },
    { date: '2013-09-23', label: 'Omnibus Rule: business associates directly liable' },
    { date: '2025-01-06', label: 'Security Rule overhaul proposed' },
    { date: '2025-06-18', label: 'Court vacates 2024 reproductive health privacy rule' },
    { date: '2026-02-16', label: 'Part 2 rule and privacy notice changes apply' },
    { date: '2027-07-01', label: 'Final Security Rule projected', tentative: true },
  ],

  schedule: {
    goal: 'Defensible programme in place',
    phases: [
      { label: 'Scope and PHI map', weeks: [2, 4], procedure: 'scoping-hipaa' },
      { label: 'Risk analysis and policies', weeks: [4, 8], procedure: 'administrative' },
      { label: 'Technical safeguards', weeks: [6, 12], procedure: 'technical' },
      { label: 'BAAs in both directions', weeks: [2, 6], alongside: true, procedure: 'baas' },
      { label: 'Training and evaluation', weeks: [1, 2] },
    ],
  },

  applicability: {
    body: [
      'Answer two questions: is the data PHI, and do you handle it on behalf of a covered entity or another business associate?',
      'Avoid the question where you can. A vendor holding only properly de-identified data is not a business associate. For analytics, model training and telemetry, keep a small identified core under full controls and de-identify the rest.',
    ],
    triggers: [
      'A hospital, clinic, health plan or billing company asks you to sign a BAA.',
      'Your product stores, processes or transmits patient records, claims, eligibility or clinical data.',
      'You are a subcontractor to a health-tech vendor, which makes you a business associate in your own right.',
      'You transmit PHI and need routine access to it.',
      'You offer a personal health record on behalf of a covered entity.',
      'You handle substance use disorder treatment records, which also fall under 42 CFR Part 2, enforced by OCR since 16 February 2026.',
    ],
    exemptions: [
      'Data de-identified by Safe Harbor or expert determination is outside the rules.',
      'Employment records a covered entity holds as employer are not PHI, nor is information about a person dead more than fifty years.',
      'Pure transmission with only transient storage may qualify as a conduit. Persistent storage defeats it.',
    ],
    callouts: [
      {
        kind: 'note',
        title: 'The Security Rule overhaul is not law',
        body: 'A January 2025 proposal would end "addressable" and mandate encryption, multi-factor authentication, asset inventories, network segmentation, six-monthly vulnerability scans and annual penetration tests. It is not final. The 2026 HHS regulatory agenda moved it to long-term actions, projecting July 2027.',
      },
      {
        kind: 'caution',
        title: 'Holding PHI without a BAA is already a violation',
        body: 'You must comply whether or not a BAA exists. If you find PHI you did not expect, bring it under your programme or securely return or destroy it, and record the date.',
      },
    ],
  },

  memoryItems: [
    'Addressable does not mean optional: implement it, or document why not and implement an equivalent.',
    'Have a written, dated, organisation-wide risk analysis. OCR asks for it first.',
    'The breach clock starts when any workforce member or agent knew or should have known, not when legal finds out.',
    'Your BAA, not the rule, sets your breach deadline. Expect days, not 60.',
  ],

  procedures: [
    {
      id: 'scoping-hipaa',
      title: 'Scope and status',
      items: [
        {
          id: 'status',
          item: 'Business associate status',
          response: 'Determined',
          cite: '160.103',
          detail:
            'Covered entity or another business associate? It decides who you sign with, not what you must do.',
        },
        {
          id: 'phi-map',
          item: 'Everywhere PHI can land',
          response: 'Mapped',
          cite: '164.308(a)(1)(ii)(A)',
          severity: 'warning',
          detail:
            'Not just the primary datastore: logs, backups, error tracking, analytics, warehouses, support tickets, and staging copied from production.',
        },
        {
          id: 'deident',
          item: 'De-identification boundary',
          response: 'Designed',
          cite: '164.514(b)',
          detail:
            'Safe Harbor removes all eighteen identifiers and their derivatives, including IP addresses, URLs, dates finer than the year and ages over 89, so hashed IDs fail it. Expert determination can accept keyed hashes.',
        },
        {
          id: 'clearinghouse',
          item: 'Clearinghouse check',
          response: 'Ruled out',
          cite: '160.103',
          detail:
            'If you convert non-standard data to standard transactions or back, as claims-scrubbing, eligibility and EDI vendors do, you may be a clearinghouse and so a covered entity.',
        },
      ],
    },
    {
      id: 'administrative',
      title: 'Administrative safeguards',
      intro: 'Nine standards at 164.308. Enforcement concentrates on the first.',
      items: [
        {
          id: 'risk-analysis',
          item: 'Security risk analysis',
          response: 'Written, dated, organization-wide',
          cite: '164.308(a)(1)(ii)(A)',
          severity: 'warning',
          detail:
            'Required. Assess the risks to the confidentiality, integrity and availability of all your PHI.',
        },
        {
          id: 'risk-management',
          item: 'Risk management plan',
          response: 'Implemented',
          cite: '164.308(a)(1)(ii)(B)',
          severity: 'warning',
          detail:
            'Required separately. A risk analysis filed away violates this one. Give every risk a dated remediation and an owner.',
        },
        {
          id: 'sanction',
          item: 'Sanction policy',
          response: 'Documented',
          cite: '164.308(a)(1)(ii)(C)',
        },
        {
          id: 'activity-review',
          item: 'Information system activity review',
          response: 'Performed regularly',
          cite: '164.308(a)(1)(ii)(D)',
          detail:
            'Review logs, access reports and incidents regularly. A breach sitting in logs you had to review may count as discovered when you should have seen it.',
        },
        {
          id: 'security-official',
          item: 'Named security official',
          response: 'Assigned',
          cite: '164.308(a)(2)',
          detail: 'Need not be full time. At twenty people it is usually a technical founder or head of engineering.',
        },
        {
          id: 'workforce',
          item: 'Workforce security and termination',
          response: 'Operating',
          cite: '164.308(a)(3)',
        },
        {
          id: 'access-mgmt',
          item: 'Information access management',
          response: 'Operating',
          cite: '164.308(a)(4)',
        },
        {
          id: 'training',
          item: 'Security awareness training',
          response: 'Delivered',
          cite: '164.308(a)(5)',
        },
        {
          id: 'incident-procedures',
          item: 'Security incident procedures',
          response: 'Documented',
          cite: '164.308(a)(6)',
        },
        {
          id: 'contingency',
          item: 'Contingency plan',
          response: 'Written and tested',
          cite: '164.308(a)(7)',
          detail:
            'Backup, disaster recovery and emergency mode operation are required. Testing and criticality analysis are addressable.',
        },
        {
          id: 'evaluation',
          item: 'Periodic evaluation',
          response: 'Performed',
          cite: '164.308(a)(8)',
          detail:
            'Required periodically and after environmental or operational change. Do it at least yearly and after material changes.',
        },
      ],
    },
    {
      id: 'technical',
      title: 'Technical and physical safeguards',
      items: [
        {
          id: 'unique-id',
          item: 'Unique user identification',
          response: 'Enforced',
          cite: '164.312(a)(2)(i)',
          detail: 'Required. Shared accounts that touch PHI are a violation.',
        },
        {
          id: 'emergency-access',
          item: 'Emergency access procedure',
          response: 'Documented',
          cite: '164.312(a)(2)(ii)',
        },
        {
          id: 'encryption',
          item: 'Encryption at rest and in transit',
          response: 'Implemented',
          cite: '164.312(a)(2)(iv), 164.312(e)(2)(ii)',
          severity: 'caution',
          detail:
            'Both addressable, but an internet-facing SaaS has no defensible reason to skip either. Data encrypted to HHS guidance is not "unsecured", so losing it is not a notifiable breach.',
        },
        {
          id: 'audit-controls',
          item: 'Audit controls',
          response: 'Recording and examined',
          cite: '164.312(b)',
          severity: 'warning',
          detail: 'Required. The text says "record and examine". Logs nobody reads fail this and the activity review.',
        },
        {
          id: 'authentication',
          item: 'Person or entity authentication',
          response: 'Implemented',
          cite: '164.312(d)',
          detail:
            'Required: verify that a person is who they claim to be. The current rule does not mandate multi-factor authentication. Use it anyway.',
        },
        {
          id: 'integrity',
          item: 'Integrity controls',
          response: 'Addressed',
          cite: '164.312(c), 164.312(e)(2)(i)',
        },
        {
          id: 'workstation',
          item: 'Workstation and device controls',
          response: 'Operating',
          cite: '164.310(b), (c), (d)',
          detail:
            'Your cloud provider covers facilities. Employee laptops and phones, and disposal and re-use of media, are yours.',
        },
        {
          id: 'addressable-rationale',
          item: 'Written rationale for every addressable item skipped',
          response: 'On file',
          cite: '164.306(d)(3)(ii)(B)',
          severity: 'warning',
          detail:
            'Document why the specification is not reasonable and appropriate, and implement an equivalent alternative where one is. An unwritten decision, or a bare "not applicable", is a violation.',
        },
      ],
    },
    {
      id: 'baas',
      title: 'Business associate agreements, in both directions',
      intro:
        'Assurances flow one link at a time. Your customer need not get them from your subcontractors; you must.',
      items: [
        {
          id: 'customer-baa',
          item: 'BAA with every covered entity customer',
          response: 'Executed',
          cite: '164.502(e), 164.504(e)',
          severity: 'warning',
          detail: 'It must contain the Privacy Rule terms in 164.504(e) and the Security Rule terms in 164.314(a).',
        },
        {
          id: 'vendor-baas',
          item: 'BAA with every subcontractor',
          response: 'Executed',
          cite: '164.308(b)(2), 164.502(e)(1)(ii)',
          severity: 'warning',
          detail:
            'Hosting, error tracking, analytics, support tools and contractors that can touch PHI. Never promise a customer more than your vendors have promised you.',
        },
        {
          id: 'permitted-uses',
          item: 'Permitted uses defined',
          response: 'In the contract',
          cite: '164.502(a)(3)',
          detail:
            'You have no independent permissions: use PHI only as the BAA permits or law requires. Analytics, benchmarking and model training need contract terms, including any use for your own management or data aggregation.',
        },
        {
          id: 'incident-tiering',
          item: 'Security incident reporting tiered',
          response: 'Negotiated',
          cite: '164.314(a)(2)(i)(C)',
          severity: 'caution',
          detail:
            'Security incidents include attempted unauthorized access, so every blocked port scan counts. The rule sets no format or frequency: agree periodic aggregate reports for unsuccessful attempts. Never sign "all incidents within 24 hours".',
        },
        {
          id: 'termination-terms',
          item: 'Return or destruction at termination',
          response: 'Realistic',
          cite: '164.504(e)(2)(ii)(J)',
          detail:
            'Required only "if feasible"; otherwise the protections extend to what you keep. Say so for backups and immutable logs.',
        },
        {
          id: 'vendor-pattern',
          item: 'Subcontractor breaches acted on',
          response: 'Cure, end, or terminate',
          cite: '164.504(e)(1)(iii)',
          detail:
            'If you know a subcontractor is in material breach, take reasonable steps to cure it or end the violation, and terminate if that fails and termination is feasible.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'breach-hipaa',
      title: 'A suspected breach of unsecured PHI',
      intro:
        'An impermissible use or disclosure is presumed a breach unless you show a low probability that the PHI was compromised. The burden is yours.',
      items: [
        {
          id: 'breach-secured',
          item: 'Whether the data was secured',
          response: 'Established first',
          cite: '164.402',
          detail: 'PHI encrypted or destroyed to HHS guidance is not "unsecured", and the rule does not apply.',
        },
        {
          id: 'breach-four-factor',
          item: 'Four-factor risk assessment',
          response: 'Documented',
          cite: '164.402(2)',
          severity: 'warning',
          detail:
            'The nature and extent of the PHI, including re-identification risk; who received it; whether it was actually acquired or viewed; and how far the risk was mitigated. The test is low probability of compromise, not absence of harm.',
        },
        {
          id: 'breach-discovery',
          item: 'Discovery date fixed',
          response: 'Recorded',
          cite: '164.410(a)(2)',
          severity: 'warning',
          detail:
            'The first day the breach is known, or would have been known with reasonable diligence, to any workforce member or agent other than the person who caused it.',
        },
        {
          id: 'breach-notify-ce',
          item: 'Covered entity notified',
          response: 'Without unreasonable delay',
          cite: '164.410(b)',
          severity: 'warning',
          detail:
            '60 calendar days from discovery is the outer limit, and a delay without a reason breaks the rule before that. BAAs commonly set 24 hours to 15 days, and then that is your deadline. If you act as agent of the customer, your discovery is its discovery, so each day you take comes off its own 60.',
        },
        {
          id: 'breach-identify',
          item: 'Affected individuals identified',
          response: 'Provided',
          cite: '164.410(c)',
          detail:
            'Give the covered entity each affected individual and whatever else it needs for its own notices, as the information becomes available.',
        },
        {
          id: 'breach-log',
          item: 'Internal breach log',
          response: 'Updated',
          cite: '164.414(b), 164.316(b)(2)(i)',
          detail:
            'Include incidents you assessed as not breaches. The assessment proves your judgement. Keep it six years.',
        },
      ],
    },
    {
      id: 'ocr-contact',
      title: 'The Office for Civil Rights makes contact',
      items: [
        {
          id: 'ocr-risk-analysis',
          item: 'Risk analysis produced',
          response: 'Immediately',
          cite: '160.310(c), 164.308(a)(1)(ii)(A)',
          severity: 'warning',
          detail: 'The opening request in almost every investigation. Have the dated, scoped document ready.',
        },
        {
          id: 'ocr-30-day',
          item: '30-day correction window',
          response: 'Considered',
          cite: '160.410(c)',
          detail:
            'OCR may not impose a civil penalty if the violation was not due to willful neglect and you corrected it within 30 days of when you knew or should have known. Record the correction date.',
        },
        {
          id: 'ocr-cooperate',
          item: 'Records made available',
          response: 'As required',
          cite: '160.310(b)',
          detail: 'Failing to cooperate with an investigation is itself a direct liability.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'HIPAA has no audit, so no audit fee. Most external spend goes on what healthcare customers demand and HIPAA does not: a SOC 2 report and a penetration test.',
      'Internal effort is high because the technical safeguards are engineering. The figures assume twenty people, about ten engineers, a modern cloud stack, PHI in the primary datastore, and no prior programme.',
    ],
    lines: [
      { label: 'Risk analysis and data flow mapping', value: '60 to 120 hrs', note: 'Internal. Do this before buying tools.' },
      { label: 'Remediation of what the analysis finds', value: '80 to 200 hrs' },
      { label: 'Policies and procedures across 22 standards', value: '60 to 120 hrs' },
      { label: 'Technical controls', value: '80 to 200 hrs', note: 'Unique IDs, audit logging and review, encryption, automatic logoff, emergency access.' },
      { label: 'BAA programme, both directions', value: '30 to 60 hrs' },
      { label: 'SOC 2 Type 2', value: '$15k to $50k', note: 'Not required by HIPAA. Required by your customers. The SOC 2 page has its cost line by line.' },
      { label: 'Penetration test', value: '$10k to $30k', note: 'Not required today. The 2025 proposal would make it annual.' },
      { label: 'Counsel for the BAA template', value: '$5k to $20k' },
      { label: 'HITRUST, only if contractually required', value: '$20k to $250k+', note: 'An e1 at the bottom, an r2 at the top. Disproportionate at this size unless a large payer or health system mandates it.' },
      { label: 'Ongoing, per year', value: '150 to 300 hrs plus $30k to $80k' },
    ],
  },

  commonFailures: [
    {
      title: 'No risk analysis, or one that covers only part of the company',
      body: 'The core finding of the OCR Risk Analysis Initiative, which reached its 14th enforcement action in June 2026. Cover all PHI across the organisation, not one product, and act on what you find.',
    },
    {
      title: 'Logging without reviewing',
      body: 'Audit controls and activity review are both required. A pipeline nobody reads fails both and delays breach discovery, which shortens your real notice window.',
    },
    {
      title: 'Not telling customers about a breach',
      body: 'MMG Fusion, a dental software vendor, never told its customers about a 2020 breach of 15 million records. OCR settled in March 2026, also citing no risk analysis.',
    },
    {
      title: 'No BAA with a vendor that holds PHI',
      body: 'Error trackers, support desks and analytics tools often hold PHI with no BAA. Each is an impermissible disclosure, and a missing subcontractor BAA is a direct liability for you.',
    },
    {
      title: 'Quoting stale penalty figures',
      body: 'The amounts printed in 160.404 are 2009 baselines. Since 28 January 2026, 45 CFR 102.3 sets $145 to $73,011 per violation ($2,190,294 for uncorrected willful neglect) and a $2,190,294 yearly cap. A 2019 notice applies lower caps to less culpable tiers.',
    },
  ],

  sources: [
    {
      label: '45 CFR Part 164, the Privacy, Security and Breach Notification Rules',
      url: 'https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164',
      primary: true,
    },
    {
      label: '45 CFR Part 160, definitions and enforcement including the penalty tiers',
      url: 'https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-160',
      primary: true,
    },
    {
      label: 'OCR, Guidance on HIPAA and Cloud Computing (the conduit exception and no-view services)',
      url: 'https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html',
      primary: true,
    },
    {
      label: 'OCR, Direct Liability of Business Associates',
      url: 'https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/business-associates/factsheet/index.html',
      primary: true,
    },
    {
      label: 'HHS, proposed Security Rule update, 90 FR 898 (a proposal, not law)',
      url: 'https://www.federalregister.gov/documents/2025/01/06/2024-30983/hipaa-security-rule-to-strengthen-the-cybersecurity-of-electronic-protected-health-information',
      primary: true,
    },
    {
      label: '2026 Unified Agenda, Security Rule (RIN 0945-AA22): long-term action, final July 2027',
      url: 'https://www.reginfo.gov/public/do/eAgendaViewRule?pubId=202510&RIN=0945-AA22',
      primary: true,
    },
    {
      label: 'HHS, current civil monetary penalty amounts, 91 FR 3665 (published 28 January 2026)',
      url: 'https://www.federalregister.gov/documents/2026/01/28/2026-01688/annual-civil-monetary-penalties-inflation-adjustment',
      primary: true,
    },
    {
      label: 'HHS, Notification of Enforcement Discretion on HIPAA penalty caps, 84 FR 18151 (2019)',
      url: 'https://www.federalregister.gov/documents/2019/04/30/2019-08530/notification-of-enforcement-discretion-regarding-hipaa-civil-money-penalties',
      primary: true,
    },
    {
      label: 'OCR, guidance on de-identification methods',
      url: 'https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html',
      primary: true,
    },
    {
      label: 'OCR, Part 2 enforcement program from 16 February 2026',
      url: 'https://www.hhs.gov/press-room/hhs-announce-civil-enforcement-program-sud-patient-records.html',
      primary: true,
    },
    {
      label: 'OCR, MMG Fusion settlement (business associate, March 2026)',
      url: 'https://www.hhs.gov/press-room/ocr-mmg-fusion-hipaa-agreement.html',
      primary: true,
    },
    {
      label: 'OCR, 14th Risk Analysis Initiative action (June 2026)',
      url: 'https://www.hhs.gov/press-room/ocr-settles-ransomware-investigation-health-plan.html',
      primary: true,
    },
    {
      label: 'NIST SP 800-66 Rev. 2, implementing the HIPAA Security Rule',
      url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-66r2.pdf',
      primary: true,
    },
    {
      label: 'OCR breach portal, reported breaches under investigation',
      url: 'https://ocrportal.hhs.gov/ocr/breach/breach_frontpage.jsf',
      primary: true,
    },
    {
      label: '16 CFR Part 318, FTC Health Breach Notification Rule',
      url: 'https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-318',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'HIPAA checklist for SaaS companies: free Excel and CSV',
    description:
      'When a SaaS company is a HIPAA business associate, the full Security Rule checklist, what addressable means, BAA terms, breach clocks. Free and ungated.',
  },
};

export default hipaa;
