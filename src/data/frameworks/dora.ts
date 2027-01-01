import type { Framework } from '../types';

const dora: Framework = {
  slug: 'dora',
  section: 'sector',
  designation: 'DORA',
  fullName: 'Digital Operational Resilience Act, Regulation (EU) 2022/2554',
  aka: ['Regulation (EU) 2022/2554', 'Digital Operational Resilience Act'],

  condition:
    'You sell software to EU banks, insurers, investment firms, payment institutions, or other regulated financial entities, or to vendors that serve them. Since 17 January 2025 they must put DORA terms in your contract.',
  notFor: 'You have no EU financial services customers, and no customers who serve them.',

  spec: [
    {
      key: 'instrument',
      value: 'Directly applicable law',
      note: 'An EU regulation binding financial entities. It reaches vendors through their contracts.',
    },
    {
      key: 'binds',
      value: 'Your customer contracts',
      note: 'Unless you are designated critical. Then EU supervisors oversee you directly.',
    },
    {
      key: 'issuer',
      value: 'The European Supervisory Authorities',
      note: 'EBA, EIOPA and ESMA, with national authorities supervising your customers.',
    },
    { key: 'certifiable', value: 'No' },
    {
      key: 'renewal',
      value: 'Continuous',
      note: 'Customers file their register of ICT contracts every year.',
    },
    {
      key: 'timeToFirst',
      value: '1 to 3 months',
      note: 'Until you can sign the contract terms and meet them.',
    },
    {
      key: 'externalCost',
      value: '$5k to $30k',
      note: 'Counsel on the contract annexes.',
    },
    {
      key: 'internalEffort',
      value: '80 to 250 hours',
      note: 'Mostly the exit plan, subcontractor register, and incident process.',
    },
    {
      key: 'exposure',
      value: 'Lost deals',
      note: 'No regulator fines an ordinary vendor. Customers cannot sign without the terms.',
    },
  ],

  whatItIs: [
    'DORA sets ICT risk, incident reporting, resilience testing, and third-party rules for EU financial entities. It has applied since 17 January 2025, with no grace period. It binds financial entities, not their vendors, and reaches a SaaS company by two routes.',
    'The first is contractual. Article 30 makes financial entities put set terms in every ICT contract, and more where the service supports a critical or important function. Those terms arrive with every financial services deal.',
    'The second is designation as a critical ICT third-party provider (CTPP): direct oversight by a Lead Overseer, inspections, and fees. The first list, published on 18 November 2025, named 19 providers, including AWS, Microsoft, Google Cloud, SAP, Oracle, and Bloomberg. <strong>An ordinary SaaS company will not be designated.</strong>',
  ],

  milestones: [
    { date: '2023-01-16', label: 'DORA enters into force' },
    { date: '2025-01-17', label: 'DORA applies to financial entities' },
    { date: '2025-04-30', label: 'First registers of information reach the ESAs' },
    { date: '2025-07-22', label: 'Subcontracting standards in force' },
    { date: '2025-11-18', label: 'First 19 critical ICT providers designated' },
    { date: '2027-03-31', label: 'Annual registers due at the ESAs' },
    { date: '2028-01-17', label: 'Commission review of DORA due' },
  ],

  schedule: {
    goal: 'Ready to sign DORA terms',
    phases: [
      { label: 'Customer and function mapping', weeks: [1, 2], procedure: 'dora-position' },
      { label: 'Article 30 gap review', weeks: [2, 4], procedure: 'dora-contract' },
      { label: 'Exit plan, register, incidents', weeks: [3, 9], alongside: true, procedure: 'dora-build' },
      { label: 'First annex negotiated', weeks: [1, 2] },
    ],
  },

  applicability: {
    body: [
      'Do you sell to EU-regulated financial entities, or to a vendor that does? The list runs past banks to insurers, investment firms, payment and e-money institutions, crypto-asset service providers, crowdfunding platforms, and market infrastructure. If yes, the terms apply to your deals now.',
    ],
    triggers: [
      'An EU financial entity is a customer or active prospect.',
      'You subcontract to a vendor that serves EU financial entities.',
      'A customer says your service supports a critical or important function.',
      'A prospect sends a DORA annex or ICT third-party addendum.',
    ],
    exemptions: [
      'No EU financial services customers, directly or further down the chain.',
      'A microenterprise customer may accept audits by an independent third party you appoint.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'Negotiate how a term works, not whether it exists',
        body: 'Your customer must have these terms, and dropping one would put the customer in breach. Negotiate the mechanism: existing audit reports instead of on-site visits, pooled audits, a notification window you can meet.',
      },
    ],
  },

  memoryItems: [
    'DORA binds your customers. Its contract terms bind you through them, and have since 17 January 2025.',
    'Read Article 30 before your first financial services deal. Those terms will land on you.',
    'Your customer must notify its regulator within 4 hours of classifying an incident major, and within 24 hours of becoming aware of it unless it classifies it later.',
    'Expect audit and access rights, including on-site. You can negotiate how they are met, but they must be in the contract.',
    'Write and test an exit plan with a working data export. Most SaaS vendors have none.',
  ],

  procedures: [
    {
      id: 'dora-position',
      title: 'Work out what will be asked of you',
      items: [
        {
          id: 'dora-customers',
          item: 'EU financial entity customers identified',
          response: 'Listed',
          cite: 'Art. 2(1)',
          detail: 'Include prospects, and the financial entities your own customers serve.',
        },
        {
          id: 'dora-criticality',
          item: 'Whether you support a critical or important function',
          response: 'Established per customer',
          cite: 'Art. 30(3)',
          severity: 'warning',
          detail: 'Your customer decides, and a yes triggers the stricter Article 30(3) terms. Ask early.',
        },
        {
          id: 'dora-register',
          item: 'Information for their register',
          response: 'Ready to supply',
          cite: 'Art. 28(3)',
          detail:
            'Customers file a register of every ICT contract each year. Expect requests for your service, entity, and subcontractors, and for a Legal Entity Identifier (EU providers may give an EUID).',
        },
      ],
    },
    {
      id: 'dora-contract',
      title: 'The contract terms that will land on you',
      intro:
        'Article 30(2) applies to every ICT contract. Article 30(3) adds terms where your service supports a critical or important function. Build to them once.',
      items: [
        {
          id: 'dora-audit',
          item: 'Audit and access rights',
          response: 'Granted',
          cite: 'Art. 30(3)(e)',
          severity: 'warning',
          detail:
            'Unrestricted access, inspection, and audit by the customer, its auditor, and its regulator, including on-site. Where other clients’ rights are affected, the law allows alternative assurance levels.',
        },
        {
          id: 'dora-incident',
          item: 'Incident notification commitments',
          response: 'Defined and achievable',
          cite: 'Art. 30(3)(b); 2025/301 Art. 5',
          severity: 'warning',
          detail:
            'Your customer must send its regulator an initial notification within 4 hours of classifying an incident major, and no later than 24 hours after becoming aware of it. If it classifies the incident after those 24 hours, it has 4 hours from then. Banks get no weekend extension. Agree a window on-call can meet.',
        },
        {
          id: 'dora-subcontractors',
          item: 'Subcontracting terms and chain transparency',
          response: 'Disclosed',
          cite: 'Art. 30(2)(a); 2025/532',
          detail:
            'Whether and how you may subcontract critical services. Since July 2025 the contract must also give notice of material subcontracting changes, time for the customer to object, and audit rights over your subcontractors.',
        },
        {
          id: 'dora-exit',
          item: 'Exit and transition plan',
          response: 'Written',
          cite: 'Art. 30(3)(f)',
          severity: 'caution',
          detail:
            'A transition period in which you keep providing the service, and data returned in an easily accessible format.',
        },
        {
          id: 'dora-location',
          item: 'Data location commitments',
          response: 'Stated',
          cite: 'Art. 30(2)(b)',
          detail:
            'The regions or countries where you provide the service and store and process data. Notify the customer before you change them.',
        },
        {
          id: 'dora-sla',
          item: 'Service levels tied to their function',
          response: 'Agreed',
          cite: 'Art. 30(3)(a)',
          detail: 'Precise quantitative and qualitative targets where you support a critical or important function.',
        },
        {
          id: 'dora-termination',
          item: 'Termination rights',
          response: 'Accepted',
          cite: 'Art. 28(7), 30(2)(h)',
          detail:
            'Minimum notice periods, and termination in set cases, such as when your contract stops the regulator supervising the customer.',
        },
        {
          id: 'dora-assistance',
          item: 'Assistance at no additional cost, or at a pre-agreed cost',
          response: 'Scoped',
          cite: 'Art. 30(2)(f)',
          detail: 'Help during an ICT incident affecting your service. Price it in the contract, not during an outage.',
        },
        {
          id: 'dora-tlpt',
          item: 'Threat-led penetration testing',
          response: 'Participation agreed',
          cite: 'Art. 26, 30(3)(d)',
          detail:
            'Customers named by their regulator test live production systems at least every 3 years, and the test can include your service. A pooled test can cover several customers.',
        },
        {
          id: 'dora-training',
          item: 'Security awareness training',
          response: 'Terms agreed',
          cite: 'Art. 30(2)(i)',
          detail: 'The terms on which your staff join the customer’s ICT security and resilience training.',
        },
      ],
    },
    {
      id: 'dora-build',
      title: 'What you need built to sign honestly',
      items: [
        {
          id: 'dora-ir',
          item: 'Incident detection and notification process',
          response: 'Operating to the committed window',
          cite: 'Art. 30(3)(b)',
          detail: 'Tested out of hours against the window you signed.',
        },
        {
          id: 'dora-bcp',
          item: 'Business continuity and recovery, tested',
          response: 'Evidenced',
          cite: 'Art. 30(3)(c)',
          detail: 'Contingency plans you implement and test, with recovery objectives you can evidence.',
        },
        {
          id: 'dora-subregister',
          item: 'Subcontractor register',
          response: 'Current',
          cite: '2025/532 Arts. 3(1)(b), 4(1)',
          detail: 'Who they are, what they do, where they operate, and what happens if one fails.',
        },
        {
          id: 'dora-exit-tested',
          item: 'Data export path',
          response: 'Works and is documented',
          cite: 'Arts. 28(8), 30(2)(d)',
          detail: 'Test that a customer can extract its data in a usable format.',
        },
        {
          id: 'dora-audit-pack',
          item: 'Audit response pack',
          response: 'Assembled',
          cite: 'Art. 30(3)(e)',
          detail:
            'SOC 2 or ISO 27001 report, penetration test summary, architecture and data flow documents, subcontractor list.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'dora-incident-live',
      title: 'An ICT incident affecting a financial services customer',
      items: [
        {
          id: 'dora-notify-fast',
          item: 'Customer notified inside the contractual window',
          response: 'Immediately',
          cite: 'Art. 30(3)(b); 2025/301 Art. 5',
          severity: 'warning',
          detail:
            'Before the investigation ends. Late notice can make the customer miss its regulatory deadline.',
        },
        {
          id: 'dora-info',
          item: 'Information they need to classify it',
          response: 'Supplied',
          cite: 'Art. 18(1); 2025/301 Arts. 2, 3',
          detail:
            'Scope, affected services, data, timeline, and status. The customer needs them to classify the incident.',
        },
        {
          id: 'dora-assist',
          item: 'Assistance provided',
          response: 'Per contract',
          cite: 'Art. 30(2)(f)',
          detail: 'The support you agreed under Article 30(2)(f) applies now.',
        },
        {
          id: 'dora-postmortem',
          item: 'Post-incident report',
          response: 'Delivered',
          cite: '2025/301 Arts. 4(a), 5(1)',
          detail:
            'The customer owes its regulator an intermediate report within 72 hours of the initial notification, and a final report within a month of the last one. It needs your root cause.',
        },
      ],
    },
    {
      id: 'dora-exit-invoked',
      title: 'A customer invokes the exit plan',
      items: [
        {
          id: 'dora-exit-exec',
          item: 'Data extracted in a usable format',
          response: 'Delivered',
          cite: 'Art. 30(2)(d)',
          detail: 'Within the agreed period. An export nobody can load does not meet the term.',
        },
        {
          id: 'dora-exit-support',
          item: 'Transition support',
          response: 'Provided',
          cite: 'Art. 30(3)(f)',
          detail: 'You keep providing the service through the transition period.',
        },
        {
          id: 'dora-exit-delete',
          item: 'Deletion after transition',
          response: 'Certified',
          cite: 'GDPR Art. 28(3)(g)',
          detail: 'Subject to any retention you must keep separately.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'For an ordinary vendor, DORA is legal cost on the contract terms plus engineering on what those terms assume: an exit plan, a subcontractor register, and an incident process that meets a tight window.',
      'The exit plan surprises people: it needs a data export that works, which is engineering, not drafting.',
    ],
    lines: [
      { label: 'Counsel on the contractual annexes', value: '$5k to $30k', note: 'The terms recur, so later deals cost less.' },
      { label: 'Exit and transition plan', value: '30 to 80 hrs', note: 'Including a tested data export.' },
      { label: 'Subcontractor register and disclosure', value: '10 to 30 hrs' },
      { label: 'Incident process to a tight window', value: '20 to 60 hrs', note: 'On-call, escalation, and customer notice templates.' },
      { label: 'Audit response pack', value: '10 to 30 hrs' },
      { label: 'Ongoing, per year', value: '20 to 60 hrs', note: 'Register upkeep, plan review, customer diligence.' },
    ],
  },

  commonFailures: [
    {
      title: 'Believing DORA does not apply because it binds financial entities',
      body: 'The terms reach you anyway. A vendor that cannot sign them cannot sell to EU financial services.',
    },
    {
      title: 'Signing a notification window nobody can meet',
      body: 'Windows get agreed in the contract and missed at the first out-of-hours incident. Check that on-call can hit the number before you sign.',
    },
    {
      title: 'No exit plan',
      body: 'The most common blocker in financial services negotiations. It needs a working export in a usable format, not a promise of transition assistance.',
    },
    {
      title: 'Changing a key subcontractor without notice',
      body: 'The customer can object to material subcontracting changes behind a critical function, and terminate if you go ahead anyway.',
    },
  ],

  sources: [
    {
      label: 'Regulation (EU) 2022/2554 (DORA), full text',
      url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj',
      primary: true,
    },
    {
      label: 'Commission Delegated Regulation (EU) 2025/301, time limits for major ICT incident reports',
      url: 'https://eur-lex.europa.eu/eli/reg_del/2025/301/oj',
      primary: true,
    },
    {
      label: 'Commission Delegated Regulation (EU) 2025/532, subcontracting ICT services supporting critical functions',
      url: 'https://eur-lex.europa.eu/eli/reg_del/2025/532/oj',
      primary: true,
    },
    {
      label: 'Commission Implementing Regulation (EU) 2024/2956, register of information templates',
      url: 'https://eur-lex.europa.eu/eli/reg_impl/2024/2956/oj',
      primary: true,
    },
    {
      label: 'EBA, register of information reporting FAQ (deadlines for 2025 and from 2026)',
      url: 'https://www.eba.europa.eu/sites/default/files/2025-03/31bb6e60-7d10-4405-a8c5-9f04934630ac/20250328%20-%20DORA%20RoI%20reporting%20FAQ%20(updated).pdf',
      primary: true,
    },
    {
      label: 'Commission Delegated Regulation (EU) 2024/1502, criteria for designating a critical ICT third-party provider',
      url: 'https://eur-lex.europa.eu/eli/reg_del/2024/1502/oj',
      primary: true,
    },
    {
      label: 'ESAs, designation of critical ICT third-party providers (18 November 2025)',
      url: 'https://www.eiopa.europa.eu/european-supervisory-authorities-designate-critical-ict-third-party-providers-under-digital-2025-11-18_en',
      primary: true,
    },
    {
      label: 'ESAs, list of the 19 designated critical ICT third-party providers',
      url: 'https://www.esma.europa.eu/sites/default/files/2025-11/List_of_designated_CTPPs.pdf',
      primary: true,
    },
    {
      label: 'ESMA, digital operational resilience, scope and the oversight framework',
      url: 'https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/digital-operational-resilience-act-dora',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'DORA checklist for SaaS vendors: free Excel and CSV',
    description:
      'How DORA reaches a SaaS vendor through customer contracts: the Article 30 terms, incident deadlines, the exit plan that blocks deals, and who is a CTPP. Free.',
  },
};

export default dora;
