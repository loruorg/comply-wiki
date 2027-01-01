import type { Framework } from '../types';

const fedramp: Framework = {
  slug: 'fedramp',
  section: 'attest',
  designation: 'FedRAMP',
  fullName: 'Federal Risk and Authorization Management Program',
  aka: ['FedRAMP 20x', 'FedRAMP Moderate', 'FedRAMP Certification', 'agency ATO'],

  condition:
    'You want to sell your cloud service to US federal agencies, which may not use one without a FedRAMP Certification.',
  notFor: 'Companies without a named federal buyer. Pursued on spec, this burns a year of engineering.',

  spec: [
    { key: 'instrument', value: 'Government certification', note: 'Statutory since December 2022. OMB memo M-24-15 sets policy.' },
    { key: 'binds', value: 'Federal procurement', note: 'Agencies cannot use an uncertified cloud service.' },
    { key: 'issuer', value: 'FedRAMP, or an agency on Rev5', note: 'Each agency still grants its own authority to operate.' },
    { key: 'certifiable', value: 'Yes, Classes A to D', note: 'Formerly called authorization.' },
    { key: 'renewal', value: 'Ongoing certification', note: 'Quarterly reports and an annual independent assessment.' },
    {
      key: 'timeToFirst',
      value: '11 to 16 months',
      note: 'Near zero to 20x Class A: SOC 2 Type II, then readiness and FedRAMP review.',
    },
    { key: 'externalCost', value: '$110k to $380k', note: 'SOC 2 plus Class A, from vendor estimates. Class C costs more.' },
    { key: 'internalEffort', value: 'Multiple full-time roles', note: 'Not a part-time project. Most who succeed hire for it.' },
    { key: 'exposure', value: 'No federal sales', note: 'No fines and no regulator.' },
  ],

  whatItIs: [
    'FedRAMP lets one security review serve every federal agency. Under the Consolidated Rules for 2026 it issues a FedRAMP Certification, formerly an authorization, in Classes A to D. Class A is for entry and non-sensitive use; B, C and D loosely match Low, Moderate and High. Most agency deals need Class C.',
    'FedRAMP 20x is certified by FedRAMP directly, without an agency sponsor, and checks Key Security Indicators (KSIs) by automation. Rev5, the legacy type, needs an agency to authorize you against the NIST SP 800-53 Rev 5 baseline and sponsor you.',
    '20x Classes A, B and C are open. A Class D (High) pilot is planned for January to June 2027, for 10 services that have already applied for Class C. FedRAMP plans the final Class D rules by the end of July 2027. The 2026 rules bind every provider from 1 January 2027. In December 2026 the Marketplace lists 581 certified services, 51 of them 20x.',
  ],

  milestones: [
    { date: '2022-12-23', label: 'FedRAMP Authorization Act signed' },
    { date: '2024-07-25', label: 'OMB M-24-15 sets the modernisation policy' },
    { date: '2026-06-24', label: 'Consolidated Rules for 2026 published' },
    { date: '2026-08-31', label: '20x Classes B and C open to all providers' },
    { date: '2027-01-01', label: '2026 rules mandatory for all providers' },
    { date: '2027-01-07', label: 'Class D (High) pilot applications close', tentative: true },
    { date: '2027-06-11', label: 'New Rev5 applications no longer accepted' },
  ],

  schedule: {
    goal: '20x Class A in hand',
    phases: [
      { label: 'Buyer and class confirmed', weeks: [2, 4], procedure: 'fr-decide' },
      { label: 'SOC 2 Type II report', weeks: [30, 43] },
      { label: 'Marketplace listing', weeks: [1, 4], alongside: true },
      { label: 'Class A readiness and KSIs', weeks: [13, 17], procedure: 'fr-build' },
      { label: 'FedRAMP review', weeks: [2, 5], procedure: 'fr-authorize' },
    ],
  },

  applicability: {
    body: [
      'The test is commercial: an agency wants to use your service. Class A needs a SOC 2 Type II, GovRAMP or Rev5 assessment completed in the last 12 months. Once an agency uses your Class A service, you have 12 months to begin moving to Class B or higher.',
    ],
    triggers: [
      'A federal agency intends to buy and has asked for your FedRAMP status.',
      'A prime contractor needs a certified service for a federal contract.',
    ],
    exemptions: [
      'Companies with no federal buyer: the certification counts for little outside US government procurement.',
      'Companies selling only to state or local government, where GovRAMP is usually the right target.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'New Rev5 applications close on 11 June 2027',
        body: 'FedRAMP tells providers without significant Rev5 progress and a guaranteed sponsor to pivot to 20x immediately. Rev5 takes 12 to 24 months, so a new start will miss the date. Existing Rev5 certifications stay active until at least 31 December 2028.',
      },
    ],
  },

  memoryItems: [
    'New Rev5 applications close 11 June 2027. Start on 20x.',
    '20x needs no agency sponsor. FedRAMP aims to decide within 30 days of application.',
    'Start at the lowest class your buyer accepts.',
    'An unrated incident is PAIN-5: initial report within 1 hour at Class C, 15 minutes at Class D.',
    'Ongoing certification never ends: quarterly reports and a yearly independent assessment.',
    'State buyers mean GovRAMP, formerly StateRAMP, not FedRAMP.',
  ],

  procedures: [
    {
      id: 'fr-decide',
      title: 'Before you commit',
      items: [
        {
          id: 'fr-pipeline',
          item: 'Real federal demand',
          response: 'Confirmed',
          cite: 'MKT-IIP-AGU',
          severity: 'warning',
          detail:
            'A named agency with budget and intent. FedRAMP itself asks you to show an agency use, direct or inside another cloud service.',
        },
        {
          id: 'fr-path',
          item: 'Certification type',
          response: 'Chosen',
          cite: 'FRC-CSO-FCP, FRC-CSO-POP',
          detail: '20x, unless your Rev5 effort is well under way with a guaranteed sponsor.',
        },
        {
          id: 'fr-class',
          item: 'Class',
          response: 'Lowest the buyer accepts',
          cite: 'FRC-CSO-FCP, FRC-CLA-KSI',
          detail:
            'A: non-sensitive use, on an existing assessment plus 8 KSIs, 3 of them fixed and 5 of your choice. B: most Low use. C: most Low and Moderate use. D: not yet open on 20x.',
        },
        {
          id: 'fr-sponsor',
          item: 'Agency sponsor',
          response: 'Rev5 only',
          cite: 'FRC-APS-ATO, NTC-0020',
          detail:
            'Lost Sponsor and Ready Conversion certify without one, but only providers that qualified between January 2025 and December 2026. Apply by 26 March 2027. Lost Sponsor also needs a pre-application by 26 January.',
        },
        {
          id: 'fr-3pao',
          item: 'Independent assessor',
          response: 'Under contract',
          cite: 'REC-FRP-RAO, REC-IAS-ACC',
          detail: 'FedRAMP Recognized and accredited through A2LA; the 2026 name for a 3PAO. Required for Class B and up.',
        },
      ],
    },
    {
      id: 'fr-build',
      title: 'Building toward certification',
      items: [
        {
          id: 'fr-listing',
          item: 'Marketplace listing',
          response: 'Live before you apply',
          cite: 'MKT-IIP-DLA',
          detail:
            'An Initial Implementation listing, with progress updated at least quarterly. Schedule a Class B, C or D assessment within 2 years or lose it.',
        },
        {
          id: 'fr-boundary',
          item: 'Boundary',
          response: 'Defined',
          cite: 'MAS-CSO-IIR, MAS-CSO-FLO',
          severity: 'caution',
          detail:
            'Every component, data flow and external connection that handles federal customer data or can affect it. It drives cost more than any other decision.',
        },
        {
          id: 'fr-ssp',
          item: 'Security Decision Record',
          response: 'Written',
          cite: 'SDR-CSO-FRR, FRC-CSO-JSN',
          detail:
            'Replaces the system security plan. Supply your security decisions twice: as readable text, and as JSON that validates against the FedRAMP schema.',
        },
        {
          id: 'fr-controls',
          item: 'Baseline controls',
          response: 'Operating, on Rev5',
          cite: 'FRC-CSF-BSL, FRC-CSF-ACP',
          detail: 'The SP 800-53 Rev 5 baseline for your class. The 2026 rules dropped most FedRAMP-set requirements; you define your own.',
        },
        {
          id: 'fr-ksi',
          item: 'Key Security Indicators',
          response: 'Automated, on 20x',
          cite: 'FRC-CSX-VVK',
          detail: 'Outcome checks in 10 themes. Class B should validate each by at least 1 automated method; Class C must use 2, Class D 4.',
        },
        {
          id: 'fr-inheritance',
          item: 'Inherited controls',
          response: 'Mapped',
          cite: 'MAS-CSO-TPR',
          detail:
            'From a certified infrastructure provider. The largest legitimate scope reduction available. Document each third-party service that can affect federal customer data.',
        },
        {
          id: 'fr-personnel',
          item: 'Personnel screening',
          response: 'Completed',
          cite: 'PS-3',
          detail: 'Agency contracts can restrict who may access the system.',
        },
      ],
    },
    {
      id: 'fr-authorize',
      title: 'Assessment and certification',
      items: [
        {
          id: 'fr-sar',
          item: 'Independent assessment',
          response: 'Complete',
          cite: 'FRC-APP-FIA',
          detail: 'For Class B and up, within the 3 months before you apply.',
        },
        {
          id: 'fr-poam',
          item: 'Accepted weaknesses',
          response: 'Listed',
          cite: 'VER-RPT-AVI, CCM-OCR-AVL',
          detail: 'They replace the POA&M. Report them in each Ongoing Certification Report.',
        },
        {
          id: 'fr-ato',
          item: 'FedRAMP Certification',
          response: 'Granted',
          cite: 'FRC-APP-AFC, AGU-USE-ABU',
          detail: 'FedRAMP lists you in the Marketplace. Agencies then grant their own authority to operate.',
        },
        {
          id: 'fr-conmon',
          item: 'Ongoing certification',
          response: 'Operating',
          cite: 'CCM-OCR-AVL, CCM-QTR-MTG, IVV-CSO-FIA, VER-TFR-MHR',
          severity: 'warning',
          detail:
            'An Ongoing Certification Report every 3 months, a quarterly review (required at Class C and D), an annual independent assessment and vulnerability reporting. Lapses cost the certification.',
        },
      ],
    },
    {
      id: 'fr-state',
      title: 'If your buyers are states, not agencies',
      intro: 'A cheaper programme applies. StateRAMP announced its rename to GovRAMP in February 2025.',
      items: [
        {
          id: 'fr-govramp',
          item: 'GovRAMP verification level',
          response: 'Selected',
          detail: 'Security Snapshot (40 controls), Core (60), Ready (80), Authorized (300 plus). The lower tiers suit a small company.',
        },
        {
          id: 'fr-reciprocity',
          item: 'Reciprocity considered',
          response: 'Assessed',
          cite: 'FRC-CLA-ASF',
          detail: 'Since July 2026 a GovRAMP assessment under 12 months old qualifies you for 20x Class A.',
        },
        {
          id: 'fr-state-specific',
          item: 'State-specific programmes',
          response: 'Checked',
          detail: 'Some states run their own, such as Texas with TX-RAMP.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'fr-incident',
      title: 'A security incident in a certified system',
      items: [
        {
          id: 'fr-inc-report',
          item: 'FedRAMP Reportable Incident',
          response: 'Initial report on time',
          severity: 'warning',
          cite: 'IEC-CSO-IIR',
          detail:
            'One that affects, or is likely to affect, the confidentiality or integrity of federal customer data. Unrated counts as PAIN-5: 6 hours at Class B, 1 hour at C, 15 minutes at D.',
        },
        {
          id: 'fr-inc-uscert',
          item: 'Report recipients',
          response: 'All notified',
          cite: 'IEC-CSO-IIR',
          detail:
            'Email fedramp_security@fedramp.gov and use each agency customer’s own procedure. A Trust Center update is optional. FedRAMP no longer expects direct CISA reports; some contracts still do. Rev5 providers on legacy rules: 1 hour, CISA included.',
        },
        {
          id: 'fr-inc-conmon',
          item: 'Ongoing and final reports',
          response: 'On the class clock',
          cite: 'IEC-CSO-OIR, IEC-CSO-FIR, CCM-OCR-AVL',
          detail:
            'Each has its own clock. Updates during the incident: every business day at Class B, every 6 hours at C, every 3 at D. Final report once you have recovered: 3 business days at B, 6 hours at C, 3 at D. At C and D, incidents rated PAIN-1 or PAIN-2 get longer. List the incident in the next Ongoing Certification Report.',
        },
      ],
    },
    {
      id: 'fr-change',
      title: 'A significant change to the system',
      items: [
        {
          id: 'fr-sig-change',
          item: 'Significant change notification',
          response: 'Sent on time',
          severity: 'caution',
          cite: 'SCN-TRF-NIP, SCN-TRF-NFP, SCN-TRF-NAF, SCN-TRF-NAV, SCN-ADP-NTF',
          detail:
            'Transformative: notify 30 business days before you start, again 10 before, within 5 after you finish, and within 5 after you verify the result. Adaptive: within 10 business days after. Routine patching: no notice.',
        },
        {
          id: 'fr-boundary-drift',
          item: 'Boundary drift checked',
          response: 'Reviewed',
          cite: 'SCN-CSO-EVA',
          detail: 'New subprocessors, regions and integrations move the boundary quietly.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'FedRAMP puts Class A at under $10,000 and under two months once you hold a SOC 2 Type II, Class B at about $100,000 and Class C at about $200,000. The 20x figures below are vendor estimates from a SOC 2 baseline, and they disagree, so get quotes. The Rev5 Moderate figure is the ceiling.',
    ],
    lines: [
      { label: 'SOC 2 Type II, the usual Class A entry', value: '$21.5k to $77k', note: 'Year one from near zero. See the SOC 2 page.' },
      { label: '20x Class A, from SOC 2', value: '$90k to $300k', note: 'Readiness takes 90 to 120 days.' },
      { label: '20x Class C, from SOC 2', value: 'From $170k', note: 'Little real data yet.' },
      { label: 'Rev5 Moderate, first certification', value: '$500k to $2m', note: 'Assessment, advisory, remediation and tooling.' },
      { label: 'Ongoing certification, per year', value: '$50k to $500k', note: 'Class A at the bottom, Rev5 Moderate at the top.' },
      { label: 'GovRAMP, lower tiers', value: 'Far less', note: 'A 40-control Security Snapshot suits a small company.' },
    ],
  },

  commonFailures: [
    {
      title: 'Starting at a higher class than the buyer needs',
      body: 'FedRAMP advises against starting at Class C or D unless an agency contract requires it. Each class up adds assessment, automation and reporting work.',
    },
    {
      title: 'Drawing the boundary too wide',
      body: 'Everything inside it is assessed and reported on every year, and narrowing it later means new assessment work.',
    },
    {
      title: 'Budgeting the certification, not the upkeep',
      body: 'Ongoing certification costs money every year. A plan that treats year two as maintenance underfunds the programme.',
    },
  ],

  sources: [
    { label: 'FedRAMP, programme home and Marketplace counts', url: 'https://www.fedramp.gov/', primary: true },
    { label: 'FedRAMP 20x, phases, classes and cost estimates', url: 'https://www.fedramp.gov/20x/', primary: true },
    { label: 'Consolidated Rules for 2026, important dates', url: 'https://www.fedramp.gov/2026/timeline/', primary: true },
    { label: 'Consolidated Rules for 2026, what is changing', url: 'https://www.fedramp.gov/2026/providers/updating/changes/', primary: true },
    { label: 'Consolidated Rules for 2026, certification paths and sponsors', url: 'https://www.fedramp.gov/2026/providers/start/path/', primary: true },
    { label: 'Consolidated Rules for 2026, choosing a class', url: 'https://www.fedramp.gov/2026/providers/start/class/', primary: true },
    {
      label: 'Consolidated Rules for 2026, every ruleset with its rule IDs',
      url: 'https://www.fedramp.gov/2026/reference/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, Security Decision Record',
      url: 'https://www.fedramp.gov/2026/reference/security-decision-record/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, Class A certification rules',
      url: 'https://www.fedramp.gov/2026/providers/20x/a/fedramp-certification/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, Marketplace listing rules',
      url: 'https://www.fedramp.gov/2026/reference/marketplace-listing/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, incident evaluation and communication (Class C)',
      url: 'https://www.fedramp.gov/2026/providers/20x/c/incident-evaluation-and-communication/',
      primary: true,
    },
    { label: 'FedRAMP notice NTC-0012, incident rules and CISA reporting (3 June 2026)', url: 'https://www.fedramp.gov/notices/0012/', primary: true },
    {
      label: 'Consolidated Rules for 2026, significant change notification',
      url: 'https://www.fedramp.gov/2026/reference/significant-change-notification/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, collaborative continuous monitoring',
      url: 'https://www.fedramp.gov/2026/reference/collaborative-continuous-monitoring/',
      primary: true,
    },
    {
      label: 'Consolidated Rules for 2026, annual independent assessment',
      url: 'https://www.fedramp.gov/2026/reference/independent-verification-and-validation/',
      primary: true,
    },
    {
      label: 'FedRAMP, FY26 results and FY27 plans (8 October 2026)',
      url: 'https://www.fedramp.gov/2026-10-08-from-foundation-to-implementation/',
      primary: true,
    },
    {
      label: 'FedRAMP, certification paths and the Class A 12-month rule (30 July 2026)',
      url: 'https://www.fedramp.gov/2026-07-30-fedramp-certification-paths-are-heating-up/',
      primary: true,
    },
    { label: 'FedRAMP notice NTC-0023, the Class D pilot (8 December 2026)', url: 'https://www.fedramp.gov/notices/0023/', primary: true },
    { label: 'FedRAMP 20x Phase 4, Class D pilot schedule', url: 'https://www.fedramp.gov/20x/phase4/d/schedule/', primary: true },
    { label: 'FedRAMP notice NTC-0020, Rev5 closeout routes and deadlines (1 December 2026)', url: 'https://www.fedramp.gov/notices/0020/', primary: true },
    { label: 'FedRAMP Authorization Act, Public Law 117-263', url: 'https://www.fedramp.gov/2026/authority/law/', primary: true },
    {
      label: 'OMB Memorandum M-24-15, modernising FedRAMP (July 2024)',
      url: 'https://www.whitehouse.gov/wp-content/uploads/2024/07/M-24-15-Modernizing-the-Federal-Risk-and-Authorization-Management-Program.pdf',
      primary: true,
    },
    {
      label: 'NIST SP 800-53 Rev 5, the Rev5 control catalogue',
      url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      primary: true,
    },
    { label: 'GovRAMP, verification pathways', url: 'https://govramp.org/', primary: true },
    {
      label: 'GovRAMP, FedRAMP recognises GovRAMP for Class A (15 July 2026)',
      url: 'https://govramp.org/news/fedramp-recognizes-govramp-in-updated-class-a-rules',
      primary: false,
    },
    { label: 'Texas DIR, TX-RAMP certified cloud products', url: 'https://dir.texas.gov/resource-library-item/tx-ramp-certified-cloud-products', primary: true },
    { label: 'Workstreet, FedRAMP 20x cost from a SOC 2 baseline (August 2026)', url: 'https://www.workstreet.com/blog/fedramp-20x-cost', primary: false },
    { label: 'Paramify, FedRAMP certification cost estimates (2026)', url: 'https://www.paramify.com/blog/fedramp-cost', primary: false },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'FedRAMP checklist and costs for SaaS: 20x Classes A to D',
    description:
      'What FedRAMP 20x requires, Classes A to D, why new Rev5 applications close on 11 June 2027, what it costs, and when GovRAMP is the better target. Free.',
  },
};

export default fedramp;
