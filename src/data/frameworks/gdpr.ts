import type { Framework } from '../types';

const gdpr: Framework = {
  slug: 'gdpr',
  section: 'privacy',
  designation: 'GDPR',
  fullName: 'General Data Protection Regulation, Regulation (EU) 2016/679',
  aka: ['EU GDPR', 'Regulation 2016/679', 'UK GDPR (separate but near-identical)'],

  condition:
    'You have an establishment in the EU, offer your product to people in the EU, or monitor their behaviour. Analytics, ad pixels and retargeting on your marketing site count as monitoring.',
  notFor:
    'You have no EU presence, do not target the EU, and run no tracking that reaches people there. Being reachable from Europe is not enough.',

  spec: [
    {
      key: 'instrument',
      value: 'Directly applicable law',
      note: 'A regulation: it binds as written, with no national transposition step.',
    },
    {
      key: 'binds',
      value: 'Statute',
      note: 'Binds once you meet the Article 3 test, whether or not a customer asks.',
    },
    {
      key: 'issuer',
      value: 'EU supervisory authorities',
      note: 'One per member state. With an EU establishment, one leads on cross-border cases.',
    },
    {
      key: 'certifiable',
      value: 'No',
      note: 'Article 42 schemes exist but are marginal. Nobody can sell you GDPR certification.',
    },
    {
      key: 'renewal',
      value: 'Continuous',
      note: 'No audit or certificate. Compliance is judged when a regulator looks.',
    },
    {
      key: 'timeToFirst',
      value: '2 to 6 months',
      note: 'To a defensible baseline: records, notices, DPAs, transfers, rights process, breach runbook.',
    },
    {
      key: 'externalCost',
      value: '$10k to $60k',
      note: 'Counsel for the DPA and transfer documents, plus an EU representative if needed.',
    },
    {
      key: 'internalEffort',
      value: '150 to 400 hours',
      note: 'Data mapping is the long pole, and only you can do it.',
    },
    {
      key: 'exposure',
      value: 'Up to 4% of turnover',
      note: 'Or 20 million euro if higher, on whole-group turnover.',
    },
  ],

  whatItIs: [
    'The GDPR governs personal data about people in the EU and reaches companies with no European presence. There is no certificate or audit cycle. Regulators judge you after a complaint or a leak, so your written records, assessments and decisions are your defence.',
    'Most SaaS companies hold two roles: processor for customer data in your tenants, and controller for account and billing records, marketing and prospect data, security logs and product telemetry. Calling yourself a processor only while running controller-grade marketing is the usual mistake.',
    'Fines have two tiers. Security, records, processor contracts, breach notification and DPIA failures: up to 10 million euro or 2% of worldwide turnover. Principles, lawful basis, consent, data subject rights and transfers: up to 20 million euro or 4%.',
  ],

  milestones: [
    { date: '2018-05-25', label: 'GDPR applies' },
    { date: '2021-06-04', label: '2021 Standard Contractual Clauses adopted' },
    { date: '2023-07-10', label: 'EU-US Data Privacy Framework adopted' },
    { date: '2025-09-03', label: 'General Court upholds the Data Privacy Framework' },
    { date: '2025-12-19', label: 'UK adequacy renewed to 27 December 2031' },
    { date: '2026-12-16', label: 'Omnibus IV, with the records relief, signed' },
    { date: '2027-04-02', label: 'Cross-border enforcement procedure rules apply' },
  ],

  schedule: {
    goal: 'Defensible baseline in place',
    phases: [
      { label: 'Data map and records', weeks: [3, 8], procedure: 'foundation' },
      { label: 'Contracts and transfers', weeks: [3, 10], procedure: 'contracts-transfers' },
      { label: 'Rights process', weeks: [2, 4], alongside: true, procedure: 'rights' },
      { label: 'Security and DPIAs', weeks: [2, 8], procedure: 'security-governance' },
      { label: 'Breach runbook', weeks: [1, 2], alongside: true, procedure: 'breach' },
    ],
  },

  applicability: {
    body: [
      'Article 3 gives three routes in: an EU establishment such as a sales entity (3(1)); offering goods or services to people in the EU, paid or free, so free tiers count (3(2)(a)); or monitoring their behaviour through cookies, ad pixels, retargeting, session replay, fingerprinting or identified product analytics (3(2)(b)). <strong>Most US SaaS companies are caught by monitoring on the marketing site.</strong>',
      'Being reachable is not targeting. Regulators look for EU languages, euro prices, EU domains, EU customer references, EU ad spend, and terms naming member states.',
    ],
    triggers: [
      'You have a subsidiary, branch, sales office or agent with stable arrangements in the EU.',
      'You run ad pixels, retargeting or analytics that reach people in the EU.',
      'You localise product or pricing for EU markets by language, currency or domain.',
      'EU customers put their staff on your product, which makes you their processor.',
      'Anyone in the EU can sign up for your free tier.',
    ],
    exemptions: [
      'Purely personal or household activity.',
      'A non-EU processor for EU-established customers only is bound through the Article 28 contract, not directly; one serving a non-EU customer that targets the EU falls under Article 3(2).',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'The under-250 records exemption almost never applies',
        body: 'Article 30(5) exempts organisations under 250 employees unless processing is likely to result in a risk, or is not occasional, or includes special category or criminal data. Any one defeats it, and continuous SaaS processing is not occasional.',
      },
      {
        kind: 'note',
        title: 'Changes that do not apply yet',
        body: 'Omnibus IV was signed on 16 December 2026 and applies from the twentieth day after its publication in the Official Journal. It limits Article 30 records, for organisations with fewer than 1,000 staff, to high-risk processing and to core activities that need a DPO. The Digital Omnibus would limit breach notice to high-risk breaches, within 96 hours. It is still in committee in Parliament.',
      },
    ],
  },

  memoryItems: [
    'The 72-hour breach clock starts at awareness, not when the investigation ends. Notify with partial facts and supplement later.',
    'You are a controller for your own marketing and account data. Most enforcement against SaaS companies lands there.',
    'If Article 3(2) catches you, appoint an EU representative. Continuous SaaS processing never meets the "occasional" exemption.',
    'Legitimate interests carries most B2B processing, but only if you documented the assessment before processing began.',
    'Processors have no 72-hour deadline, only "without undue delay". Put a number of hours in every DPA.',
  ],

  procedures: [
    {
      id: 'foundation',
      title: 'Foundations',
      items: [
        {
          id: 'ropa',
          item: 'Records of processing activities',
          response: 'Maintained',
          cite: 'Art. 30',
          severity: 'warning',
          detail:
            'Controllers record purposes, categories of data and data subjects, recipients, transfers and safeguards, retention periods and security measures. Processors keep a shorter record per controller.',
        },
        {
          id: 'roles',
          item: 'Controller and processor roles',
          response: 'Mapped per data set',
          cite: 'Art. 4(7), 4(8)',
          detail:
            'Decide role per data set, not per company. Under Article 28(10), a processor that sets purposes and means becomes a controller, for example by training its own models on customer data.',
        },
        {
          id: 'lawful-basis',
          item: 'Lawful basis per purpose',
          response: 'Determined',
          cite: 'Art. 6',
          detail:
            'Contract necessity needs a contract with the individual. In B2B the contract is with the customer company, not its users, so legitimate interests carries most processing.',
        },
        {
          id: 'lia',
          item: 'Legitimate interests assessments',
          response: 'Documented before processing',
          cite: 'Art. 6(1)(f)',
          detail:
            'Three tests: a real, lawful interest; processing that is necessary, not just convenient; and a balance against the person\'s rights and expectations. Name the interest in your privacy notice (Art. 13(1)(d)).',
        },
        {
          id: 'notices',
          item: 'Privacy notices',
          response: 'Published',
          cite: 'Arts. 13, 14',
          detail:
            'Content differs for data collected from the person and data obtained elsewhere. Bought or scraped prospect lists fall under Article 14.',
        },
        {
          id: 'retention',
          item: 'Retention schedule',
          response: 'Defined and enforced',
          cite: 'Art. 5(1)(e)',
          detail: 'A period per data category, enforced in your systems, not only written down.',
        },
      ],
    },
    {
      id: 'contracts-transfers',
      title: 'Contracts and international transfers',
      items: [
        {
          id: 'dpa',
          item: 'Article 28 processor terms',
          response: 'In every contract',
          cite: 'Art. 28(3)',
          severity: 'warning',
          detail:
            'State subject, duration, nature, purpose, data types and data subjects, then eight undertakings: documented instructions, confidentiality, Article 32 security, sub-processor rules, help with rights requests, help with Articles 32 to 36, deletion or return, and audit cooperation.',
        },
        {
          id: 'subprocessors',
          item: 'Sub-processor authorisation and flow-down',
          response: 'Operating',
          cite: 'Art. 28(2), 28(4)',
          detail:
            'Get prior written authorisation, specific or general. Under general, notify changes and allow objection. Flow the same terms down; you stay liable for sub-processors.',
        },
        {
          id: 'transfer-mechanism',
          item: 'Transfer mechanism',
          response: 'In place',
          cite: 'Chapter V',
          detail:
            'EU to US: the Data Privacy Framework if you are certified, or the 2021 SCCs with the right module. Sign SCCs anyway: certification can lapse, and an appeal against the Framework is pending (C-703/25 P).',
        },
        {
          id: 'tia',
          item: 'Transfer impact assessment',
          response: 'Documented',
          cite: 'SCC Clause 14',
          detail:
            'Required by SCC Clause 14. Record data categories, the importing country\'s surveillance laws and whether they reach the importer, supplementary measures, and your conclusion. Update it when law or data flows change.',
        },
        {
          id: 'uk',
          item: 'UK transfers',
          response: 'Mechanism in place',
          cite: 'UK GDPR Arts. 45A, 46',
          detail:
            'EU SCCs alone do not cover UK transfers. First check UK adequacy: a country the UK has approved, or a US company with an active certification under the UK Extension to the Data Privacy Framework, needs no further safeguard. Otherwise use the UK IDTA, or the SCCs with the UK Addendum, plus a transfer risk assessment. The Data (Use and Access) Act 2025 changed the UK test on 5 February 2026.',
        },
        {
          id: 'representative',
          item: 'EU representative',
          response: 'Appointed if Article 3(2) applies',
          cite: 'Art. 27',
          severity: 'caution',
          detail:
            'Appoint in writing, in a member state where your data subjects are, and name it in your notice. Targeting the UK without a UK establishment needs a UK representative too.',
        },
      ],
    },
    {
      id: 'rights',
      title: 'Data subject rights',
      intro:
        'Requests arrive by email, from anyone, in any language, in no set form. The process must work when its owner is on holiday.',
      items: [
        {
          id: 'intake',
          item: 'Request intake and identification',
          response: 'Operating',
          cite: 'Art. 12',
          detail:
            'Ask for identity proof only where you have reasonable doubt. Regulators penalise verification used as friction.',
        },
        {
          id: 'deadline',
          item: 'One month response deadline',
          response: 'Met',
          cite: 'Art. 12(3)',
          severity: 'warning',
          detail:
            'One month from receipt, extendable by two months for complex or numerous requests if you tell the person within the first month, with reasons. Free of charge.',
        },
        {
          id: 'access',
          item: 'Access requests',
          response: 'Fulfilled',
          cite: 'Art. 15',
          detail:
            'A copy of the data plus purposes, categories, recipients, retention and source. You need to extract one person\'s data from every system.',
        },
        {
          id: 'erasure',
          item: 'Erasure and rectification',
          response: 'Fulfilled',
          cite: 'Arts. 16 to 18',
          detail:
            'Propagate to sub-processors, and to backups on a defined schedule. Article 19 requires telling recipients unless impossible or disproportionate. While a dispute about the data is open, the person can ask you to restrict its use (Art. 18).',
        },
        {
          id: 'portability',
          item: 'Portability',
          response: 'Supported',
          cite: 'Art. 20',
          detail: 'Structured, commonly used, machine-readable format, for data the person provided under consent or contract.',
        },
        {
          id: 'objection',
          item: 'Objection handling',
          response: 'Operating',
          cite: 'Arts. 21, 22',
          detail:
            'For legitimate interests, continue only on compelling grounds that override the person\'s. For direct marketing, objection is absolute. A decision by software alone with a legal or similar effect, such as rejecting a job applicant, needs a contract, a law or explicit consent, and a person must be able to get a human to review it (Art. 22).',
        },
        {
          id: 'uk-complaints',
          item: 'UK data protection complaints',
          response: 'Acknowledged within 30 days',
          cite: 'DPA 2018 s. 164A',
          detail:
            'Under UK GDPR since 19 June 2026: offer an electronic complaint form, acknowledge within 30 days, and report the outcome without undue delay.',
        },
      ],
    },
    {
      id: 'security-governance',
      title: 'Security and governance',
      items: [
        {
          id: 'security',
          item: 'Technical and organisational measures',
          response: 'Appropriate to risk',
          cite: 'Art. 32',
          detail:
            'Named measures: pseudonymisation and encryption; confidentiality, integrity, availability and resilience; timely restore; and regular testing. Most companies skip the testing.',
        },
        {
          id: 'dpia',
          item: 'DPIAs where required',
          response: 'Completed before processing',
          cite: 'Art. 35',
          detail:
            'Mandatory for automated evaluation with legal or similar effects, large-scale special category data, and large-scale monitoring of public areas. Each authority also publishes its own list.',
        },
        {
          id: 'dpo',
          item: 'DPO appointed if required',
          response: 'Assessed',
          cite: 'Art. 37',
          detail:
            'Required, for processors too, where core activities are large-scale systematic monitoring or large-scale special category data. Adtech, analytics, session replay, health and HR screening often qualify. Germany adds a duty at 20 staff in automated processing, and at any size when a DPIA is mandatory (<a href="https://www.gesetze-im-internet.de/englisch_bdsg/englisch_bdsg.html">BDSG s. 38</a>).',
        },
        {
          id: 'vendor-review',
          item: 'Sub-processor due diligence',
          response: 'Performed',
          cite: 'Art. 28(1)',
          detail:
            'Use only processors with sufficient guarantees, and be able to prove it. An unread certificate does not.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'breach',
      title: 'Personal data breach',
      intro:
        'Awareness means reasonable certainty that personal data was compromised. A short verification period is allowed. Then 72 hours run, weekends included.',
      items: [
        {
          id: 'breach-assess',
          item: 'Risk to rights and freedoms',
          response: 'Assessed',
          cite: 'Art. 33(1)',
          detail:
            'Notify unless the breach is unlikely to result in a risk. The bar is low.',
        },
        {
          id: 'breach-notify-sa',
          item: 'Supervisory authority notified',
          response: 'Within 72 hours',
          cite: 'Art. 33(1)',
          severity: 'warning',
          detail: 'From awareness. If late, give reasons. Article 33(4) lets you send the facts in phases.',
        },
        {
          id: 'breach-notify-controller',
          item: 'Controllers notified, if you are a processor',
          response: 'Without undue delay',
          cite: 'Art. 33(2)',
          severity: 'caution',
          detail:
            'The law sets no hours for processors. Customer DPAs usually set 24 or 48; meet them, and set a figure for your own sub-processors.',
        },
        {
          id: 'breach-notify-individuals',
          item: 'Individuals informed if high risk',
          response: 'Without undue delay',
          cite: 'Art. 34',
          detail:
            'Required where the risk is high, unless the data was unintelligible, for example encrypted, or you removed the high risk. If individual notice takes disproportionate effort, make a public one.',
        },
        {
          id: 'breach-register',
          item: 'Internal breach register',
          response: 'Updated',
          cite: 'Art. 33(5)',
          detail:
            'Record every breach with facts, effects and remedial action, including those you did not notify. Years of empty register are not credible.',
        },
      ],
    },
    {
      id: 'regulator-contact',
      title: 'A supervisory authority makes contact',
      items: [
        {
          id: 'reg-ropa',
          item: 'Records of processing produced',
          response: 'On request',
          cite: 'Art. 30(4)',
          detail: 'Usually the first request.',
        },
        {
          id: 'reg-deadline',
          item: 'Response deadline',
          response: 'Diarised',
          cite: 'Arts. 31, 58(1)(a), 83(5)(e)',
          detail: 'Authorities set short deadlines. Missing one is a separate problem.',
        },
        {
          id: 'reg-scope',
          item: 'Scope of the enquiry',
          response: 'Established',
          cite: 'Reg. (EU) 2025/2518 Arts. 19, 24',
          detail:
            'A single complaint, a sweep and a breach follow-up need different responses. In cross-border cases opened after 2 April 2027, Regulation (EU) 2025/2518 gives you preliminary findings, file access and a right to be heard.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'No audit fee. Most cost is internal work and legal drafting, led by data mapping. Figures assume a US SaaS company starting near zero; upkeep is mostly requests and records.',
    ],
    lines: [
      { label: 'Data mapping and records', value: '60 to 150 hrs', note: 'Internal.' },
      { label: 'DPA and transfer documents', value: '$5k to $25k', note: 'Counsel: customer DPA, SCC modules, UK Addendum.' },
      { label: 'Transfer impact assessment', value: '$3k to $10k', note: 'Reusable across transfers.' },
      { label: 'EU representative', value: '$1.5k to $6k a year', note: 'Needed if Article 3(2) applies.' },
      { label: 'UK representative', value: '$1k to $4k a year', note: 'If you target the UK without an establishment there.' },
      { label: 'DPO, if required', value: '$20k to $80k a year', note: 'Usually outsourced; most B2B SaaS falls below the threshold.' },
      { label: 'Ongoing, per year', value: '80 to 200 hrs', note: 'Requests, records, sub-processor reviews.' },
    ],
  },

  commonFailures: [
    {
      title: 'No records of processing',
      body: 'The first document a regulator asks for, and an infringement on its own. Usually missing because the company relied on the under-250 exemption.',
    },
    {
      title: 'Marketing tracking without valid consent',
      body: 'Pixels that fire before consent or after refusal, or consent you cannot retrieve per user. Regulators see it from outside. Cookie consent is an ePrivacy rule, so a GDPR legitimate-interests basis does not remove it.',
    },
    {
      title: 'SCCs with no transfer impact assessment',
      body: 'Without the documented assessment of the importing country, the clauses fail Clause 14.',
    },
    {
      title: 'Retention only on paper',
      body: 'A schedule saying 24 months beside a database holding everything since launch is worse than none: it shows you knew.',
    },
  ],

  sources: [
    {
      label: 'Regulation (EU) 2016/679, consolidated text',
      url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02016R0679-20160504',
      primary: true,
    },
    {
      label: 'Regulation (EU) 2025/2518, procedural rules for cross-border GDPR enforcement',
      url: 'https://eur-lex.europa.eu/eli/reg/2025/2518/oj',
      primary: true,
    },
    {
      label: 'European Commission, Standard Contractual Clauses (Decision 2021/914 of 4 June 2021)',
      url: 'https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-scc_en',
      primary: true,
    },
    {
      label: 'European Commission, adequacy decisions, including the EU-US Data Privacy Framework and the UK renewal of 19 December 2025',
      url: 'https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en',
      primary: true,
    },
    {
      label: 'Court of Justice, press release 106/25, Latombe v Commission (T-553/23)',
      url: 'https://curia.europa.eu/jcms/upload/docs/application/pdf/2025-09/cp250106en.pdf',
      primary: true,
    },
    {
      label: 'Court of Justice, case C-703/25 P, Latombe appeal',
      url: 'https://curia.europa.eu/juris/liste.jsf?num=C-703/25&language=en',
      primary: true,
    },
    {
      label: 'ICO, the UK Extension to the EU-US Data Privacy Framework',
      url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/adequacy-regulations/how-does-the-uk-extension-to-the-eu-us-data-privacy-framework-work/',
      primary: true,
    },
    {
      label: 'ICO, the UK IDTA and the Addendum to the EU SCCs',
      url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/appropriate-safeguards/what-are-standard-data-protection-clauses-the-uk-idta-and-the-addendum/',
      primary: true,
    },
    {
      label: 'Data (Use and Access) Act 2025 (Commencement No. 6) Regulations 2026, SI 2026/82',
      url: 'https://www.legislation.gov.uk/uksi/2026/82/made',
      primary: true,
    },
    {
      label: 'Data (Use and Access) Act 2025, section 103, complaints to controllers',
      url: 'https://www.legislation.gov.uk/ukpga/2025/18/section/103',
      primary: true,
    },
    {
      label: 'Omnibus IV, text adopted by Parliament and Council, PE-CONS 49/26 (procedure 2025/0130(COD))',
      url: 'https://data.consilium.europa.eu/doc/document/PE-49-2026-INIT/en/pdf',
      primary: true,
    },
    {
      label: 'European Parliament Legislative Observatory, Digital Omnibus procedure 2025/0360(COD)',
      url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360(COD)',
      primary: true,
    },
    {
      label: 'EDPB Guidelines 3/2018 on the territorial scope of the GDPR',
      url: 'https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_3_2018_territorial_scope_after_public_consultation_en_1.pdf',
      primary: true,
    },
    {
      label: 'Germany, Federal Data Protection Act (BDSG), section 38',
      url: 'https://www.gesetze-im-internet.de/bdsg_2018/__38.html',
      primary: true,
    },
    {
      label: 'European Data Protection Board, guidelines and recommendations',
      url: 'https://www.edpb.europa.eu/',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'GDPR checklist for SaaS companies: free Excel and CSV',
    description:
      'Whether GDPR binds your US SaaS company, the full checklist, Article 28 contract terms, EU-US transfers, and the 72-hour breach clock. Free and ungated.',
  },
};

export default gdpr;
