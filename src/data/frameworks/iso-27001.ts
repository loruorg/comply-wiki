import type { Framework } from '../types';

const iso27001: Framework = {
  slug: 'iso-27001',
  section: 'attest',
  designation: 'ISO 27001',
  fullName: 'ISO/IEC 27001:2022, Information security management systems, Requirements',
  aka: ['ISO/IEC 27001', 'ISO27001', 'ISMS certification'],

  condition:
    'A customer, tender or partner outside the United States has asked for an ISO 27001 certificate, or you sell into the EU, UK, APAC or public sector, where buyers expect one.',
  notFor:
    'Companies selling only in North America. Those buyers ask for SOC 2, so a second audit in year one pays for a certificate that nobody asked for.',

  spec: [
    {
      key: 'instrument',
      value: 'Certification',
      note: 'A certificate against a published international standard. SOC 2, by contrast, is an opinion in a report.',
    },
    {
      key: 'binds',
      value: 'Customer contracts',
      note: 'No law requires it. Tenders and international procurement often name it.',
    },
    {
      key: 'issuer',
      value: 'An accredited certification body',
      note: 'Accredited to ISO/IEC 17021-1 and ISO/IEC 27006-1:2024. An unaccredited certificate is worth little.',
    },
    {
      key: 'certifiable',
      value: 'Yes',
      note: 'Buyers can verify an accredited certificate on IAF CertSearch.',
    },
    {
      key: 'renewal',
      value: '3-year cycle',
      note: 'Stage 1 and Stage 2, surveillance in years one and two, then recertification.',
    },
    {
      key: 'timeToFirst',
      value: '6 to 12 months',
      note: 'From a standing start. The long pole is running the ISMS long enough to have real records.',
    },
    {
      key: 'externalCost',
      value: '$11k to $60k',
      note: 'Certification body, outsourced internal audit, optional consultant.',
    },
    {
      key: 'internalEffort',
      value: '200 to 400 hours',
      note: 'More than SOC 2. No platform writes your risk method, SoA, internal audit or management review.',
    },
    {
      key: 'exposure',
      value: 'Lost deals',
      note: 'No regulator enforces it. You lose tenders that require it to bid.',
    },
  ],

  whatItIs: [
    'ISO/IEC 27001 certifies that you run an information security management system (ISMS): a loop of risk assessment, treatment, objectives, operation, monitoring, internal audit, management review and correction. Clauses 4 to 10 hold the certifiable requirements. The certificate says the loop exists and turns, not that you run any particular control.',
    'Annex A lists 93 controls in four themes: 37 organizational, 8 people, 14 physical, 34 technological. It is a cross-check, not a to-do list. You derive controls from your own risk assessment, then compare them with Annex A at clause 6.1.3 c) to catch omissions. Two certified companies can hold different control sets and both be right.',
    'The current edition is ISO/IEC 27001:2022 with Amendment 1:2024. The amendment requires you to decide whether climate change is a relevant issue (4.1) and notes that interested parties can have climate requirements (4.2). It applied on publication, with no transition. It needs no separate project.',
  ],

  milestones: [
    { date: '2022-10-25', label: 'ISO/IEC 27001:2022 published' },
    { date: '2024-02-23', label: 'Amendment 1 adds climate change to 4.1 and 4.2' },
    { date: '2025-10-31', label: 'Certificates to the 2013 edition expire' },
    { date: '2026-01-01', label: 'IAF merges into Global Accreditation Cooperation' },
    { date: '2026-03-31', label: 'Certification bodies must apply ISO/IEC 27006-1:2024' },
  ],

  schedule: {
    goal: 'Certificate issued',
    phases: [
      { label: 'Context, scope and leadership', weeks: [3, 6], procedure: 'scope-and-context' },
      { label: 'Risk assessment and SoA', weeks: [5, 8], procedure: 'risk' },
      { label: 'Controls and ISMS operating', weeks: [10, 20], procedure: 'support-operation' },
      { label: 'Internal audit and review', weeks: [3, 6], procedure: 'evaluation' },
      { label: 'Stage 1 and fixes', weeks: [2, 6], procedure: 'certification' },
      { label: 'Stage 2 and certificate', weeks: [3, 6], procedure: 'certification' },
    ],
  },

  applicability: {
    body: [
      'No law requires ISO 27001. Buyers do, and geography predicts which buyers. North American enterprise procurement asks for SOC 2. European, British, Asia-Pacific, Middle Eastern and Latin American buyers, and most public tenders, ask for ISO 27001.',
      'If your pipeline is split, ISO first usually works better: the management system gives a later SOC 2 the governance it needs to last.',
    ],
    triggers: [
      'A tender or RFP makes ISO 27001 a condition of bidding.',
      'Most of your pipeline is EU, UK, APAC or public sector.',
      'A customer wants a certificate they can verify, not a report under NDA.',
      'A parent company, acquirer or major partner requires it.',
    ],
    exemptions: [
      'Your pipeline is entirely US, with no international plans for a year or two.',
      'You have no ISMS yet: the auditor needs real records of a system that has run.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'A 2013 certificate is void',
        body: 'The transition to the 2022 edition ended on 31 October 2025. Every certificate based on ISO/IEC 27001:2013 expired or was withdrawn then, whatever date it shows. If a vendor sends you one, it is no longer valid.',
      },
    ],
  },

  memoryItems: [
    'The ISMS is the deliverable. You can implement all 93 Annex A controls and still fail.',
    'Assess risk first (6.1.2). Check Annex A afterwards (6.1.3 c) only to catch omissions.',
    'Run an internal audit and a management review, with records, before Stage 2.',
    'Use an accredited certification body, and make sure the scope covers the product buyers purchase.',
  ],

  procedures: [
    {
      id: 'scope-and-context',
      title: 'Context and scope',
      intro:
        'Clause 4 sets the size and cost of everything after it. Too wide costs money for years; too narrow gets rejected by the buyer who asked.',
      items: [
        {
          id: 'context',
          item: 'Internal and external issues',
          response: 'Determined',
          cite: '4.1',
          detail:
            'What affects your ability to achieve the ISMS outcomes, climate change included if relevant.',
        },
        {
          id: 'interested-parties',
          item: 'Interested parties and their requirements',
          response: 'Identified',
          cite: '4.2',
          detail: 'Customers, regulators, staff, investors, and what each requires of you on information security.',
        },
        {
          id: 'isms-scope',
          item: 'ISMS scope statement',
          response: 'Documented',
          cite: '4.3',
          severity: 'caution',
          detail:
            'This text goes on your certificate and is the first thing a buyer reads. Name the product or service they buy, not just a legal entity and an office.',
        },
      ],
    },
    {
      id: 'leadership',
      title: 'Leadership and policy',
      items: [
        {
          id: 'commitment',
          item: 'Top management commitment',
          response: 'Demonstrated',
          cite: '5.1',
          detail:
            'Shown by resourcing, attending management review, and decisions on record, not by a signature on a policy.',
        },
        {
          id: 'policy',
          item: 'Information security policy',
          response: 'Approved and communicated',
          cite: '5.2',
        },
        {
          id: 'roles',
          item: 'Roles, responsibilities and authorities',
          response: 'Assigned',
          cite: '5.3',
        },
      ],
    },
    {
      id: 'risk',
      title: 'Risk assessment and treatment',
      intro:
        'What auditors probe hardest. The order is fixed: assess (6.1.2), treat (6.1.3), then compare with Annex A.',
      items: [
        {
          id: 'risk-method',
          item: 'Risk assessment methodology',
          response: 'Defined',
          cite: '6.1.2',
          detail: 'Set risk acceptance and assessment criteria in advance, so results are repeatable and comparable.',
        },
        {
          id: 'risk-results',
          item: 'Risk assessment performed',
          response: 'Documented',
          cite: '6.1.2',
          severity: 'warning',
          detail:
            'Risks identified, analysed and evaluated, each with an owner. A register written the week before Stage 2 shows, because nothing in it ever drove a decision.',
        },
        {
          id: 'risk-treatment',
          item: 'Risk treatment and control selection',
          response: 'Determined',
          cite: '6.1.3 b)',
          detail: 'Decide the controls each treatment option needs before you open Annex A.',
        },
        {
          id: 'annex-a-check',
          item: 'Comparison against Annex A',
          response: 'Verified',
          cite: '6.1.3 c)',
          detail:
            'Compare your controls with the 93 in Annex A and confirm you omitted nothing necessary. Annex A is "not exhaustive"; add controls it lacks.',
        },
        {
          id: 'soa',
          item: 'Statement of Applicability',
          response: 'Produced',
          cite: '6.1.3 d)',
          severity: 'warning',
          detail:
            'Four contents: the necessary controls, why each is included, whether each is implemented, and why any Annex A control is excluded. Controls not yet implemented may be listed as such.',
        },
        {
          id: 'rtp',
          item: 'Risk treatment plan',
          response: 'Approved by risk owners',
          cite: '6.1.3 e), f)',
          detail:
            'Risk owners approve the plan and accept the residual risks. Auditors look for a named person accepting a named risk.',
        },
        {
          id: 'objectives',
          item: 'Information security objectives',
          response: 'Measurable',
          cite: '6.2',
          detail:
            'Each with a plan: what, resources, who, when, and how results are evaluated. "Improve security posture" is not measurable; auditors ask for the last reading.',
        },
      ],
    },
    {
      id: 'support-operation',
      title: 'Support and operation',
      items: [
        {
          id: 'competence',
          item: 'Competence and awareness',
          response: 'Evidenced',
          cite: '7.2, 7.3',
          detail: 'Records that the people running the ISMS are competent, and that everyone knows the policy and their part.',
        },
        {
          id: 'documented-info',
          item: 'Documented information control',
          response: 'Operating',
          cite: '7.5',
          detail: 'Version control, approval and access control, not a shared folder anyone can overwrite.',
        },
        {
          id: 'operational-planning',
          item: 'Operational planning and control',
          response: 'In place',
          cite: '8.1',
        },
        {
          id: 'reassessment',
          item: 'Risk assessment repeated',
          response: 'At planned intervals',
          cite: '8.2, 8.3',
          detail:
            'Repeat the assessment and treatment at planned intervals and after significant change. A one-off assessment fails clause 8.',
        },
        {
          id: 'annex-controls',
          item: 'Selected Annex A controls',
          response: 'Implemented',
          cite: 'A.5 to A.8',
          detail: 'The controls your SoA calls necessary, operating, with evidence.',
        },
      ],
    },
    {
      id: 'evaluation',
      title: 'Performance evaluation and improvement',
      intro: 'Most companies coming from SOC 2 have never built these. Stage 2 cannot pass without records of each.',
      items: [
        {
          id: 'monitoring',
          item: 'Monitoring and measurement',
          response: 'Performed',
          cite: '9.1',
          detail: 'What you measure, how, when, and who evaluates the results. The objectives from 6.2 come back here.',
        },
        {
          id: 'internal-audit',
          item: 'Internal audit programme',
          response: 'Completed with records',
          cite: '9.2',
          severity: 'warning',
          detail:
            'A planned programme over the whole ISMS, run by someone objective: at twenty people, a contractor or a colleague auditing work they do not own. It must run before Stage 2.',
        },
        {
          id: 'management-review',
          item: 'Management review',
          response: 'Held and minuted',
          cite: '9.3',
          severity: 'warning',
          detail:
            'Top management reviews the ISMS against the inputs the clause lists and records decisions. Keep minutes with attendees, inputs and actions. It must happen before Stage 2.',
        },
        {
          id: 'nonconformity',
          item: 'Nonconformity and corrective action',
          response: 'Recorded',
          cite: '10.2',
          detail:
            'React, find the root cause, correct, and record the outcome. Clause 10 is reversed from 2013: 10.1 is now continual improvement.',
        },
      ],
    },
    {
      id: 'certification',
      title: 'Getting certified',
      items: [
        {
          id: 'select-cb',
          item: 'Accredited certification body',
          response: 'Engaged',
          severity: 'caution',
          detail:
            'Before you sign, check that its accreditation covers ISO/IEC 27001 and comes from a body in the international recognition arrangement. Some firms name no accreditation body at all. Buyers check.',
        },
        {
          id: 'stage-1',
          item: 'Stage 1 audit',
          response: 'Passed',
          cite: 'ISO/IEC 17021-1, 9.3.1.2',
          detail:
            'A documentation and readiness review: scope, SoA, risk assessment, internal audit and management review records. Ends with a gap list and a Stage 2 date.',
        },
        {
          id: 'stage-2',
          item: 'Stage 2 audit',
          response: 'Passed',
          cite: 'ISO/IEC 17021-1, 9.3.1.3',
          detail:
            'A full audit of clauses 4 to 10 and your SoA controls. Findings are major or minor. No certificate until every major is closed.',
        },
        {
          id: 'surveillance',
          item: 'Surveillance audits',
          response: 'Scheduled annually',
          cite: 'ISO/IEC 17021-1, 9.1.3.3',
          detail:
            'At least once each calendar year, the first within 12 months of the certification decision. Each covers internal audit, management review and corrective actions.',
        },
        {
          id: 'recert',
          item: 'Recertification',
          response: 'Before expiry',
          cite: 'ISO/IEC 17021-1, 9.6.3.2.5',
          detail:
            'A full-scope audit before the three-year certificate expires. A lapsed certificate can be restored within six months; after that you need at least a new Stage 2.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'major-nonconformity',
      title: 'The auditor raises a major nonconformity',
      items: [
        {
          id: 'mnc-understand',
          item: 'The clause that failed',
          response: 'Identified',
          cite: 'ISO/IEC 17021-1, 9.4.5.3',
          detail:
            'A major affects the ISMS\'s ability to achieve its intended results; one missing record is usually minor. Find the clause, and whether design or operation failed.',
        },
        {
          id: 'mnc-root-cause',
          item: 'Root cause analysis',
          response: 'Documented',
          cite: '10.2; ISO/IEC 17021-1, 9.4.9',
          severity: 'warning',
          detail:
            'Certification bodies will not accept a correction without a root cause. Fixing the instance but not the cause brings the same finding at surveillance.',
        },
        {
          id: 'mnc-close',
          item: 'Corrective action with evidence',
          response: 'Verified within 6 months',
          cite: 'ISO/IEC 17021-1, 9.5.3.2',
          detail:
            'Your certification body sets the deadline. If it cannot verify the fix within six months of the last Stage 2 day, it must repeat Stage 2 before certifying.',
        },
      ],
    },
    {
      id: 'significant-change',
      title: 'You make a significant change during the cycle',
      intro:
        'Acquisitions, new products, a new hosting region or a big headcount change all touch the ISMS between audits.',
      items: [
        {
          id: 'change-reassess',
          item: 'Risk assessment refreshed',
          response: 'Performed',
          cite: '8.2',
          detail: 'Required when significant changes occur, not only at planned intervals.',
        },
        {
          id: 'change-soa',
          item: 'Statement of Applicability updated',
          response: 'Revised',
          cite: '6.1.3 d)',
        },
        {
          id: 'change-notify',
          item: 'Certification body notified',
          response: 'Informed',
          cite: 'ISO/IEC 17021-1, 8.5.3',
          detail:
            'A scope change may need a special audit. Do not sell under a certificate whose scope no longer matches what you do.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'Certification body fees follow audit days. ISO/IEC 27006-1:2024 (Table C.1) starts at 7 days for Stage 1 and 2 combined at 16 to 25 people, adjusted for complexity. Surveillance takes about a third of that. Reported day rates run about $1,200 to $2,500.',
      'Practitioner-reported ranges: no certification body publishes a rate card, and quotes vary by country and bundled consulting. Get three quotes.',
    ],
    lines: [
      {
        label: 'Certification body, Stage 1 and Stage 2',
        value: '$8k to $20k',
        note: 'About 7 audit days at 16 to 25 people.',
      },
      {
        label: 'Annual surveillance audit',
        value: '$3k to $7k',
        note: 'Years one and two of the cycle.',
      },
      {
        label: 'Recertification, year three',
        value: '$6k to $15k',
        note: 'Full scope, starting a new cycle.',
      },
      {
        label: 'Consultant or ISMS implementer',
        value: '$0 to $30k',
        note: 'Optional. ISO/IEC 17021-1 bars your certification body from also consulting for you.',
      },
      {
        label: 'Internal audit, outsourced',
        value: '$3k to $10k',
        note: 'Common at small headcount, where nobody is independent enough of the work to audit it.',
      },
      { label: 'Internal effort, year one', value: '200 to 400 hrs' },
      {
        label: 'Total external, year one',
        value: '$11k to $60k',
        note: 'Stage 1 and 2, internal audit, and a consultant if used. Add a compliance platform if you buy one.',
      },
    ],
  },

  commonFailures: [
    {
      title: 'Starting from Annex A',
      body: 'Teams treat the 93 controls as a to-do list and reach Stage 2 with no risk assessment that explains them. An SoA that includes everything, with no exclusions and no reasoning, shows the auditor that this happened.',
    },
    {
      title: 'Unjustified exclusions in the SoA',
      body: 'Excluding an Annex A control is legitimate; writing "N/A" is not. Clause 6.1.3 d) requires a justification for every exclusion. Physical controls excluded because you are remote still need a sentence saying so.',
    },
    {
      title: 'A scope written to make the audit cheap',
      body: 'Narrowing scope cuts audit days, legitimately, until the certificate stops covering the product the buyer is purchasing. Then it fails vendor review and the money is wasted.',
    },
  ],

  sources: [
    {
      label: 'ISO/IEC 27001:2022, Information security management systems, Requirements (catalogue record)',
      url: 'https://www.iso.org/standard/27001',
      primary: true,
    },
    {
      label: 'ISO/IEC 27001:2022/Amd 1:2024, Climate action changes',
      url: 'https://www.iso.org/standard/88435.html',
      primary: true,
    },
    {
      label: 'ISO/IEC 27002:2022, the 93 controls in full with implementation guidance',
      url: 'https://www.iso.org/standard/75652.html',
      primary: true,
    },
    {
      label: 'ISO/IEC 27006-1:2024, requirements for bodies auditing and certifying an ISMS',
      url: 'https://www.iso.org/standard/82908.html',
      primary: true,
    },
    {
      label: 'ISO/IEC 17021-1:2015, requirements for bodies certifying management systems',
      url: 'https://www.iso.org/standard/61651.html',
      primary: true,
    },
    {
      label: 'IAF MD 26:2023, Transition Requirements for ISO/IEC 27001:2022 (sets the 31 October 2025 deadline)',
      url: 'https://iaf.nu/iaf_system/uploads/documents/IAF_MD26_Issue_2_15012023.pdf',
      primary: true,
    },
    {
      label: 'IAF MD 29:2024, Transition Requirements for ISO/IEC 27006-1:2024 (ends 31 March 2026)',
      url: 'https://iaf.nu/iaf_system/uploads/documents/IAF_MD_29_27006-1_Transition_21052024.pdf',
      primary: true,
    },
    {
      label: 'IAF, final decision on the 2024 climate change amendments (no full transition needed)',
      url: 'https://iaf.nu/wp-content/uploads/2024/02/IAF-ISO-Joint-Communique-_2024F.pdf',
      primary: true,
    },
    {
      label: 'IAF, Global Accreditation Cooperation launches and succeeds IAF and ILAC, 1 January 2026',
      url: 'https://iaf.nu/en/news/global-accreditation-cooperation-incorporated-launch-unifies-international-accreditation-organisations-and-strengthens-worldwide-trust/',
      primary: true,
    },
    {
      label: 'IAF CertSearch, database of accredited certificates',
      url: 'https://www.iafcertsearch.org/',
      primary: true,
    },
    {
      label: 'IAS, ISO/IEC 17021-1:2015 section 9 requirements quoted in full',
      url: 'https://www.iasonline.org/wp-content/uploads/2021/02/17021-1-2015-Section-9.pdf',
      primary: false,
    },
    {
      label: 'Viktar Patotski, ISO 27001 audit days, day rates and fees for SaaS (October 2026)',
      url: 'https://patotski.com/blog/iso-27001-certification-cost/',
      primary: false,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'ISO 27001 checklist for SaaS: free Excel and CSV',
    description:
      'What ISO/IEC 27001:2022 requires clause by clause, the full checklist, the Statement of Applicability rules, real costs, and what auditors raise. Free.',
  },
};

export default iso27001;
