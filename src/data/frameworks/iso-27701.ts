import type { Framework } from '../types';

const iso27701: Framework = {
  slug: 'iso-27701',
  section: 'attest',
  designation: 'ISO 27701',
  fullName: 'ISO/IEC 27701:2025, Privacy information management systems, Requirements and guidance',
  aka: ['ISO/IEC 27701', 'PIMS', 'privacy information management system'],

  condition:
    'A customer or tender wants independent assurance about how you handle personal data, not just security. It usually comes from an EU or UK buyer who already accepts your ISO 27001 certificate.',
  notFor:
    'Your buyers ask only about security. Demand for ISO 27701 is far thinner than for ISO 27001 or SOC 2, so do not build one speculatively.',

  spec: [
    {
      key: 'instrument',
      value: 'Certification',
      note: 'A standalone management system standard since the 2025 edition.',
    },
    {
      key: 'binds',
      value: 'Customer contracts',
      note: 'No law requires it. It is not a GDPR defence.',
    },
    {
      key: 'issuer',
      value: 'An accredited certification body',
      note: 'Audited under ISO/IEC 27706:2025, which replaced ISO/IEC TS 27006-2.',
    },
    { key: 'certifiable', value: 'Yes' },
    {
      key: 'renewal',
      value: '3-year cycle',
      note: 'Stage 1 and Stage 2, annual surveillance, then recertification, as for ISO 27001.',
    },
    {
      key: 'timeToFirst',
      value: '4 to 9 months',
      note: 'Shorter if you extend an existing ISO 27001 management system.',
    },
    {
      key: 'externalCost',
      value: '$12k to $35k',
      note: 'Practitioner estimates. Cheaper when audited alongside ISO 27001.',
    },
    {
      key: 'internalEffort',
      value: '150 to 350 hours',
      note: 'Lower if your GDPR records, DPIAs and processor contracts are current.',
    },
    {
      key: 'exposure',
      value: 'Lost deals',
      note: 'No regulator enforces it. You lose tenders that name it.',
    },
  ],

  whatItIs: [
    'ISO 27701 certifies a privacy information management system (PIMS). ISO 27001 asks whether you manage information security; this asks whether you manage personal data: your role as controller or processor, lawful basis, individual rights, transfers and processors.',
    'The 2019 edition was an extension: you could certify to it only on top of ISO 27001. The second edition, published 14 October 2025, was redrafted as a standalone management system standard. Its only normative reference is ISO/IEC 29100. It lets you integrate the PIMS with ISO 27001 but does not require it.',
    'A PIMS is now audited as its own management system under ISO/IEC 27706:2025, published the same day, which sets audit time by controller and processor role. Budget a full audit, not a small add-on to your ISO 27001 audit.',
  ],

  milestones: [
    { date: '2019-08-05', label: 'First edition published as an ISO 27001 extension' },
    { date: '2025-10-14', label: '2025 edition and ISO/IEC 27706 out; 2019 withdrawn' },
    { date: '2026-10-31', label: 'ANAB deadline for certification bodies' },
    { date: '2027-10-31', label: 'UKAS deadline for certification bodies' },
    { date: '2028-10-31', label: 'All certificates on the 2025 edition' },
  ],

  schedule: {
    goal: 'PIMS certificate in hand',
    phases: [
      { label: 'Scope, roles and risk', weeks: [4, 8], procedure: 'pims-foundation' },
      { label: 'Privacy controls', weeks: [6, 14], procedure: 'pims-controls' },
      { label: 'Internal audit and review', weeks: [4, 8] },
      { label: 'Stage 1 audit', weeks: [1, 3], procedure: 'pims-certification' },
      { label: 'Stage 2 and certificate', weeks: [3, 6], procedure: 'pims-certification' },
    ],
  },

  applicability: {
    body: [
      'This is the least demanded certificate on this site, so wait until somebody asks. Its natural buyers are European and British enterprises and public bodies that treat ISO 27001 as a given and want privacy assurance on the same footing.',
    ],
    triggers: [
      'A tender or RFP names ISO 27701 or a certified PIMS.',
      'You are a processor answering the same privacy diligence from many controllers.',
      'You hold ISO 27001 and a buyer asks what you do about privacy.',
      'You process special category data at scale and want independent assurance.',
    ],
    exemptions: [
      'Your buyers have never asked for privacy certification.',
      'You have no working GDPR programme, since the certificate documents a system and cannot replace one.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'Transition deadlines for 2019 certificates',
        body: 'ISO withdrew the 2019 edition on 14 October 2025. ANAB and UKAS require all certificates to be on the 2025 edition by 31 October 2028. Certification bodies transition first: ANAB by 31 October 2026, UKAS by 31 October 2027. Ask yours for its own cut-off.',
      },
    ],
  },

  memoryItems: [
    'Since the 2025 edition this is a standalone certificate. ISO 27001 is optional, though integrating the two is cheaper.',
    'Decide your role, controller or processor, for each processing activity first. The standard branches on it.',
    '2019 certificates must move to the 2025 edition by 31 October 2028. Ask your certification body for its date.',
    'Certification is not a legal defence. GDPR duties and regulator powers are unchanged.',
  ],

  procedures: [
    {
      id: 'pims-foundation',
      title: 'Establishing the PIMS',
      intro:
        'The clauses follow the ISO 27001 shape, so an existing ISMS gives the most reuse here.',
      items: [
        {
          id: 'pims-scope',
          item: 'PIMS scope',
          response: 'Documented',
          cite: '4.3',
          detail:
            'Which processing, which personal data, which parts of the organisation. It goes on the certificate, and buyers read it first.',
        },
        {
          id: 'pims-role',
          item: 'Controller or processor role',
          response: 'Determined per activity',
          cite: '4.1',
          severity: 'warning',
          detail:
            'Most SaaS companies are both: processor for tenant data, controller for account, billing and marketing data. The standard sets separate controls for each role.',
        },
        {
          id: 'pims-risk',
          item: 'Privacy risk assessment',
          response: 'Performed',
          cite: '6.1.2, 8.2',
          detail: 'Assess risk to individuals, not only to the company. Auditors catch a security risk register reused unchanged.',
        },
        {
          id: 'pims-soa',
          item: 'Statement of applicability',
          response: 'Produced',
          cite: '6.1.3',
          detail:
            'Justify inclusions and exclusions across Annex A. The 2025 edition restructured and renumbered the controls, so a 2019 statement needs rework.',
        },
        {
          id: 'pims-integration',
          item: 'Integration with an existing ISMS',
          response: 'Decided',
          detail:
            'Optional, and usually worth it: one audit programme, management review and corrective action process costs less than two.',
        },
      ],
    },
    {
      id: 'pims-controls',
      title: 'Privacy controls',
      intro:
        'Annex A lists the controls by role, and the standard maps them to the GDPR.',
      items: [
        {
          id: 'pims-basis',
          item: 'Lawful basis identified and recorded',
          response: 'Per purpose',
          cite: 'A.1.2.3',
          detail: 'For controller processing: the basis, the reasoning, and where you tell individuals.',
        },
        {
          id: 'pims-notice',
          item: 'Notices to individuals',
          response: 'Published and accurate',
          cite: 'A.1.3.3, A.1.3.4',
          detail: 'Purposes, recipients, retention, and how to exercise rights.',
        },
        {
          id: 'pims-rights',
          item: 'Individual rights process',
          response: 'Operating with records',
          cite: 'A.1.3.2, A.1.3.6 to A.1.3.10',
          detail: 'Access, correction, erasure, objection and portability, with evidence you met your own deadlines.',
        },
        {
          id: 'pims-minimisation',
          item: 'Collection limitation and minimisation',
          response: 'Enforced',
          cite: 'A.1.4.2, A.1.4.5',
          detail: 'Documented decisions on what you collect and why, not a policy line saying you minimise.',
        },
        {
          id: 'pims-retention',
          item: 'Retention and disposal',
          response: 'Scheduled and executed',
          cite: 'A.1.4.8, A.1.4.9',
          detail:
            'A schedule you run. Auditors compare the oldest record of a type against it.',
        },
        {
          id: 'pims-processors',
          item: 'Processor and subprocessor obligations',
          response: 'Contracted',
          cite: 'A.1.2.7, A.2.2.2, A.2.4.3, A.2.5.8',
          detail:
            'Instructions, confidentiality, subprocessor approval, rights assistance, and return or deletion at the end. Your GDPR DPAs usually cover this.',
        },
        {
          id: 'pims-transfers',
          item: 'International transfers',
          response: 'Documented with safeguards',
          cite: 'A.1.5.2, A.1.5.3, A.2.5.2, A.2.5.3',
          detail: 'The mechanism, the assessment behind it, and the countries involved.',
        },
        {
          id: 'pims-pia',
          item: 'Privacy impact assessments',
          response: 'Performed where required',
          cite: 'A.1.2.6',
          detail: 'Current GDPR DPIAs that cover the processing in scope usually satisfy this.',
        },
      ],
    },
    {
      id: 'pims-certification',
      title: 'Getting certified',
      items: [
        {
          id: 'pims-cb',
          item: 'Accredited certification body engaged',
          response: 'Confirmed',
          severity: 'caution',
          detail:
            'Confirm accreditation for ISO/IEC 27701:2025 and ask its transition cut-off. After it transitions, ANAB requires all its initial audits on the 2025 edition.',
        },
        {
          id: 'pims-stage1',
          item: 'Stage 1 audit',
          response: 'Passed',
          cite: 'ISO/IEC 17021-1, 9.3.1.2',
          detail:
            'Documentation review: scope, statement of applicability, and evidence that internal audit and management review have happened.',
        },
        {
          id: 'pims-stage2',
          item: 'Stage 2 audit',
          response: 'Passed',
          cite: 'ISO/IEC 17021-1, 9.3.1.3',
          detail: 'Full conformity audit. ISO/IEC 27706 sets the audit time.',
        },
        {
          id: 'pims-surveillance',
          item: 'Surveillance and recertification',
          response: 'Scheduled',
          cite: 'ISO/IEC 17021-1, 9.1.3.3, 9.6.3',
          detail: 'Surveillance in years one and two, recertification before the three-year certificate lapses.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'pims-incident',
      title: 'A privacy incident during the certification cycle',
      items: [
        {
          id: 'pims-inc-law',
          item: 'Statutory clocks checked first',
          response: 'Immediately',
          severity: 'warning',
          cite: 'GDPR Art. 33',
          detail:
            'As controller, notify the supervisory authority within 72 hours of becoming aware, unless the breach is unlikely to risk individuals. As processor, tell the controller without undue delay.',
        },
        {
          id: 'pims-inc-record',
          item: 'Incident recorded in the PIMS',
          response: 'Documented',
          cite: '10.2, A.3.12',
          detail: 'The next surveillance audit tests the record and the corrective action.',
        },
        {
          id: 'pims-inc-cb',
          item: 'Certification body informed if required',
          response: 'Per your agreement',
          cite: 'ISO/IEC 17021-1, 8.5.3',
          detail: 'Check your certification agreement for a duty to report incidents or changes that affect the scope.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'These are practitioner estimates; no accredited certification body publishes a rate card. The biggest variable is ISO 27001: an integrated audit costs less than a standalone PIMS.',
      'The second is your GDPR file. With current records of processing, DPIAs and processor contracts, this is a structuring exercise. Without them, you build a GDPR programme first.',
    ],
    lines: [
      {
        label: 'Certification body, with an ISO 27001 audit',
        value: '$8k to $20k',
        note: 'The common path.',
      },
      {
        label: 'Certification body, standalone PIMS',
        value: '$12k to $35k',
        note: 'Possible since the 2025 edition.',
      },
      { label: 'Annual surveillance', value: '$4k to $10k' },
      {
        label: 'Consultant or implementer',
        value: '$0 to $30k',
        note: 'Optional. Your certification body cannot also consult for you.',
      },
      { label: 'Internal effort, year one', value: '150 to 350 hrs' },
    ],
  },

  commonFailures: [
    {
      title: 'Working from the 2019 extension model',
      body: 'Vendor pages still say ISO 27701 needs ISO 27001 and cannot be certified alone. That has been wrong since October 2025, and a 2019 statement of applicability needs rework.',
    },
    {
      title: 'Reusing the security risk register',
      body: 'A register about availability and breach cost, with nothing on intrusion into private life or loss of control over personal data, shows the privacy layer was never built.',
    },
    {
      title: 'Getting the controller and processor split wrong',
      body: 'Treating the whole company as a processor leaves your own marketing, billing and account data unaddressed.',
    },
    {
      title: 'Treating the certificate as a GDPR defence',
      body: 'It shows you run a system. It is not a regulator finding that your processing is lawful, and no supervisory authority is bound by it.',
    },
  ],

  sources: [
    {
      label: 'ISO/IEC 27701:2025, privacy information management systems, requirements and guidance',
      url: 'https://www.iso.org/standard/27701',
      primary: true,
    },
    {
      label: 'ISO/IEC 27701:2019, record showing withdrawal on 14 October 2025',
      url: 'https://www.iso.org/standard/71670.html',
      primary: true,
    },
    {
      label: 'ISO/IEC 27706:2025, requirements for bodies providing audit and certification of a PIMS',
      url: 'https://www.iso.org/standard/27706',
      primary: true,
    },
    {
      label: 'ISO/IEC 17021-1:2015, requirements for bodies certifying management systems',
      url: 'https://www.iso.org/standard/61651.html',
      primary: true,
    },
    {
      label: 'ISO/IEC 29100, privacy framework, the sole normative reference of ISO 27701:2025',
      url: 'https://www.iso.org/standard/85938.html',
      primary: true,
    },
    {
      label: 'UKAS, Technical Bulletin: transition arrangements for PIMS (revision 1, 18 August 2026)',
      url: 'https://www.ukas.com/resources/technical-bulletins/transition-arrangements-for-pims/',
      primary: true,
    },
    {
      label: 'ANAB, Heads Up 550: transition process for ISO/IEC 27701:2025 and ISO/IEC 27706:2025',
      url: 'https://anab.qualtraxcloud.com/showdocument.aspx?ID=47674',
      primary: true,
    },
    {
      label: 'GDPR, Regulation (EU) 2016/679, Article 33',
      url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'ISO 27701 checklist and costs: free Excel and CSV',
    description:
      'What ISO/IEC 27701:2025 requires now that it certifies standalone, the 2028 transition deadline for 2019 certificates, the full checklist, and costs. Free.',
  },
};

export default iso27701;
