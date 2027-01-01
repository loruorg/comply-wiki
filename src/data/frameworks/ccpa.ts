import type { Framework } from '../types';

const ccpa: Framework = {
  slug: 'ccpa',
  section: 'privacy',
  designation: 'CCPA',
  fullName: 'California Consumer Privacy Act, as amended by the CPRA',
  aka: ['CPRA', 'CCPA/CPRA', 'California privacy law'],

  condition:
    'You do business in California and have over $28,488,750 in annual revenue, buy, sell or share data on 100,000+ consumers or households a year, or earn half your revenue from selling or sharing it.',
  notFor:
    'Companies under all three thresholds. The 100,000 test counts consumers and households, not customers: ad pixels on a busy site can cross it.',

  spec: [
    {
      key: 'instrument',
      value: 'State statute plus regulations',
      note: 'Civil Code 1798.100 onward and 11 CCR 7000 onward.',
    },
    {
      key: 'binds',
      value: 'Statute',
      note: 'Meeting any one threshold binds you. No customer needs to ask.',
    },
    {
      key: 'issuer',
      value: 'CPPA and the California AG',
      note: 'The CPPA now calls itself CalPrivacy. Both bring cases.',
    },
    { key: 'certifiable', value: 'No' },
    {
      key: 'renewal',
      value: 'Continuous',
      note: 'Plus risk assessments and cybersecurity audits from 2026.',
    },
    {
      key: 'timeToFirst',
      value: '1 to 3 months',
      note: 'To a working baseline. Audit and assessment deadlines run to 2030.',
    },
    {
      key: 'externalCost',
      value: '$5k to $40k',
      note: 'Counsel and a consent platform. Cybersecurity audits cost more.',
    },
    {
      key: 'internalEffort',
      value: '80 to 250 hours',
      note: 'Mostly finding every tracker and making opt-out stop it.',
    },
    {
      key: 'exposure',
      value: '$2,849 per violation',
      note: '$8,547 if intentional or involving a known minor under 16. Rates from 1 January 2027.',
    },
  ],

  whatItIs: [
    'The CCPA gives California residents rights over their personal information and puts notice, contract and opt-out duties on businesses. The CPRA amendments, in force since 1 January 2023, added a right to correct, sensitive personal information, "sharing", and a regulator, the California Privacy Protection Agency (CPPA).',
    'For a SaaS company the key concept is sharing: giving personal information to a third party for cross-context behavioural advertising, paid or not. A Meta pixel, Google Ads tag, LinkedIn Insight Tag or server-side conversions feed is a share. Ad platforms will not accept service provider terms that bar combining data, so they stay third parties.',
    'Enforcement targets what investigators see from outside: broken opt-outs, identity checks on opt-outs, ignored Global Privacy Control and missing contract terms. In May 2026 General Motors agreed to pay $12.75 million, subject to court approval: the largest CCPA penalty yet and the first data minimisation case.',
  ],

  milestones: [
    { date: '2020-01-01', label: 'CCPA takes effect' },
    { date: '2023-01-01', label: 'CPRA amendments apply; HR and B2B exemptions end' },
    { date: '2025-01-01', label: 'Thresholds and fines adjusted for inflation' },
    { date: '2026-01-01', label: 'Risk assessment, audit and ADMT rules take effect' },
    { date: '2027-01-01', label: 'New thresholds and fines; ADMT, wider deletion apply' },
    { date: '2028-04-01', label: 'First assessment filings and $100m+ audits due' },
    { date: '2030-04-01', label: 'Audits due for companies under $50m' },
  ],

  schedule: {
    goal: 'Opt-outs and notices working',
    phases: [
      { label: 'Tracker and data inventory', weeks: [1, 4], procedure: 'inventory' },
      { label: 'Notices and links', weeks: [1, 3], procedure: 'notices-links' },
      { label: 'Request handling and GPC', weeks: [1, 4], alongside: true, procedure: 'rights-mechanics' },
      { label: 'Contracts with recipients', weeks: [2, 6], alongside: true, procedure: 'contracts' },
      { label: 'Test from a clean browser', weeks: [1, 2] },
    ],
  },

  applicability: {
    body: [
      'You are a business if you are for-profit, do business in California, decide why and how personal information is processed, and meet one threshold. There is no employee count or small-business exemption.',
      'Ignore the $25 million in the statute and the Attorney General FAQ. The adjusted figure is $28,488,750 from 1 January 2027. It was $26,625,000 in 2025 and 2026. The next adjustment takes effect in January 2029.',
    ],
    triggers: [
      'Over $28,488,750 gross revenue in the preceding calendar year.',
      'Buying, selling or sharing personal information of 100,000+ consumers or households a year.',
      'Half or more of annual revenue from selling or sharing personal information.',
      'Common control and branding with a business that meets a threshold.',
    ],
    exemptions: [
      'Data regulated under GLBA, HIPAA, FCRA and certain driver-privacy laws is carved out.',
      'Nonprofits and government agencies are not businesses under the Act.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'The HR and B2B exemptions are gone',
        body: 'Both expired on 1 January 2023. Employees, contractors, job applicants and B2B contacts have full rights, including notices at collection and opt-out of sharing. Tractor Supply was the first fine over job applicant notices.',
      },
      {
        kind: 'note',
        title: 'Selling data about strangers makes you a data broker',
        body: 'If you sell personal information about people you have no direct relationship with, such as B2B contact data, register with the CPPA yearly. Since 1 August 2026, process its DROP deletion requests every 45 days; from 2027, every 30.',
      },
    ],
  },

  memoryItems: [
    'Ad pixels are a "share" even when nobody pays you.',
    'Honour Global Privacy Control automatically, for the browser and any linked profile or account.',
    'Never require identity verification to opt out of sale or sharing.',
    'Your consent platform does not carry your liability. Test that opt-out stops the tags.',
  ],

  procedures: [
    {
      id: 'inventory',
      title: 'Know what leaves your properties',
      items: [
        {
          id: 'tracker-inventory',
          item: 'Tracker and pixel inventory',
          response: 'Complete',
          severity: 'warning',
          detail:
            'Every property: marketing site, docs, blog, status page, microsites, apps. Scan them again at least quarterly, the interval that the CPPA set in its order against Tractor Supply.',
        },
        {
          id: 'sale-share-determination',
          item: 'Sale and share determination',
          response: 'Documented per recipient',
          cite: '1798.140(j), (ad), (ag) to (ai)',
          detail:
            'Per recipient: service provider, contractor or third party; and sale, share or neither.',
        },
        {
          id: 'sensitive-data',
          item: 'Sensitive personal information identified',
          response: 'Mapped',
          cite: '1798.140(ae)',
          detail:
            'Precise geolocation, government IDs, account credentials, racial or ethnic origin, religion, union membership, message contents, genetic, biometric, neural and health data, sex life and sexual orientation.',
        },
        {
          id: 'minors',
          item: 'Under-16 handling',
          response: 'Determined',
          cite: '1798.120(c), (d); CCR 7070, 7071',
          detail:
            'Selling or sharing data of a consumer you know is under 16 needs opt-in: from the consumer at 13 to 15, from a parent under 13. Wilful disregard of age counts as knowing.',
        },
      ],
    },
    {
      id: 'notices-links',
      title: 'Notices and links',
      items: [
        {
          id: 'notice-at-collection',
          item: 'Notice at collection',
          response: 'Displayed at or before collection',
          cite: '1798.100(a); CCR 7012',
          detail:
            'Separate from the privacy policy: categories, purposes, whether sold or shared, retention. Applicants and employees need one too.',
        },
        {
          id: 'privacy-policy',
          item: 'Privacy policy',
          response: 'Updated in last 12 months',
          cite: '1798.130(a)(5); CCR 7011',
          detail: 'Full disclosures, and how to exercise each right.',
        },
        {
          id: 'dnss-link',
          item: 'Do Not Sell or Share link',
          response: 'On the homepage',
          cite: '1798.135(a); CCR 7013 to 7015',
          severity: 'warning',
          detail:
            '"Do Not Sell or Share My Personal Information", plus "Limit the Use of My Sensitive Personal Information" if needed, or one "Your Privacy Choices" link with the prescribed icon.',
        },
        {
          id: 'admt-notice',
          item: 'ADMT pre-use notice',
          response: 'Prepared if in scope',
          cite: 'CCR 7220',
          detail:
            'Required before using automated decisionmaking technology (ADMT) for a significant decision. It may sit in the notice at collection.',
        },
      ],
    },
    {
      id: 'rights-mechanics',
      title: 'Request handling',
      items: [
        {
          id: 'gpc',
          item: 'Global Privacy Control honoured',
          response: 'Automatically',
          cite: '1798.135(e); CCR 7025(c)',
          severity: 'warning',
          detail:
            'Treat it as an opt-out of sale and sharing for that browser or device, any linked profile, and the consumer if known. It overrides a conflicting account setting. Since 2026, show on your site that you honoured it.',
        },
        {
          id: 'optout-no-verification',
          item: 'Opt-out without identity verification',
          response: 'Enforced',
          cite: 'CCR 7026(d), 7026(f)',
          severity: 'warning',
          detail:
            'Not a verifiable consumer request: never ask for identity proof. Act as soon as feasible, within 15 business days.',
        },
        {
          id: 'know-delete-correct',
          item: 'Know, delete, and correct requests',
          response: 'Within 45 days',
          cite: '1798.130(a)(1), (2); CCR 7021',
          detail:
            'Verification time counts; you may extend once by 45 days with notice. From 1 January 2027, deletion covers data about the consumer from any source, and online-only businesses must offer an online method, such as a web form, as well as an email address.',
        },
        {
          id: 'limit-sensitive',
          item: 'Limit use of sensitive information',
          response: 'Within 15 business days',
          cite: '1798.121; CCR 7027(g)',
          detail: 'Tell your service providers and contractors to stop the non-permitted uses too.',
        },
        {
          id: 'agents',
          item: 'Authorized agent requests',
          response: 'Accepted',
          cite: '1798.135(e); CCR 7063',
          detail: 'Do not obstruct agents acting for consumers.',
        },
        {
          id: 'symmetry',
          item: 'Symmetrical choices',
          response: 'Verified',
          cite: 'CCR 7004(a)(2)',
          detail: 'Opting out must be no harder than opting in.',
        },
      ],
    },
    {
      id: 'contracts',
      title: 'Contracts with everyone who receives data',
      intro:
        'Omit a required term and the recipient is a third party, so your disclosure becomes a sale or share. Honda, Tractor Supply and Healthline were all cited for missing terms.',
      items: [
        {
          id: 'sp-contracts',
          item: 'Service provider contracts',
          response: 'Compliant',
          cite: '1798.100(d); CCR 7051(a)',
          detail:
            'Bar selling or sharing, use outside the direct relationship, and combining your data with other data. Name the specific business purposes.',
        },
        {
          id: 'third-party-contracts',
          item: 'Third-party contracts',
          response: 'In place',
          cite: '1798.100(d); CCR 7053(a)',
          detail:
            'Required whenever you sell or share: limited purposes, equal protection, your right to stop misuse, and notice if the recipient can no longer comply.',
        },
        {
          id: 'diligence',
          item: 'Due diligence performed',
          response: 'Evidenced',
          cite: 'CCR 7051(c), 7053(b)',
          detail:
            'Never checking compliance can cost you the defence that you had no reason to suspect misuse.',
        },
      ],
    },
    {
      id: 'new-obligations',
      title: 'The 2026 to 2030 obligations',
      items: [
        {
          id: 'risk-assessments',
          item: 'Risk assessments',
          response: 'Before processing begins',
          cite: 'CCR 7150, 7155(a)',
          severity: 'caution',
          detail:
            'Required before selling or sharing, processing sensitive data, using ADMT for a significant decision, profiling workers or students, or training certain AI. Review every three years; update within 45 days of a material change.',
        },
        {
          id: 'legacy-assessments',
          item: 'Assessments for pre-existing processing',
          response: 'By 31 Dec 2027',
          cite: 'CCR 7155(b)',
          detail: 'Processing begun before 2026 that continues needs an assessment by this date.',
        },
        {
          id: 'assessment-submission',
          item: 'Submission to the Agency',
          response: 'By 1 Apr 2028',
          cite: 'CCR 7157',
          detail:
            'Summary information and an executive attestation under penalty of perjury, not the assessments. 2026 and 2027 assessments are due together; later years by 1 April. Full reports on demand within 30 days.',
        },
        {
          id: 'cyber-audit',
          item: 'Independent cybersecurity audit',
          response: 'On the revenue schedule',
          cite: 'CCR 7120, 7121',
          detail:
            'Due if half your revenue is from selling or sharing, or you pass the revenue threshold and process data of 250,000+ consumers or sensitive data of 50,000+. First report by 1 April 2028, 2029 or 2030 for revenue over $100m, $50m to $100m, or less.',
        },
        {
          id: 'admt',
          item: 'ADMT obligations',
          response: 'By 1 Jan 2027',
          cite: 'CCR 7200',
          detail:
            'Only where ADMT makes a significant decision on lending, housing, education, employment or pay, or healthcare. HR tech, fintech, proptech, edtech and health tech are exposed; most B2B SaaS is not.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'breach-pra',
      title: 'A breach that triggers the private right of action',
      intro:
        'Consumers can sue, including in class actions, when unreasonable security exposes certain unencrypted data. No proof of harm is needed.',
      items: [
        {
          id: 'pra-scope',
          item: 'Whether the data was in scope',
          response: 'Determined',
          cite: '1798.150(a)',
          detail:
            'Non-encrypted, non-redacted data defined in 1798.81.5, such as a name with an SSN, card details or medical information, or an email with its password. Encryption is the defence.',
        },
        {
          id: 'pra-cure',
          item: '30-day cure notice',
          response: 'Handled',
          cite: '1798.150(b)',
          detail:
            'A consumer must give 30 days written notice before suing for statutory damages, and an actual cure blocks them. Adding security after the breach is not a cure.',
        },
        {
          id: 'pra-damages',
          item: 'Statutory damages exposure',
          response: 'Calculated',
          cite: '1798.150(a)(1)(A)',
          severity: 'warning',
          detail:
            '$114 to $855 per consumer per incident, or actual damages if greater. For 2025 and 2026 the range is $107 to $799. Across a breached user table, this usually exceeds any fine.',
        },
        {
          id: 'pra-notify',
          item: 'State breach notification',
          response: 'Filed',
          cite: '1798.82',
          detail:
            'Separate from the CCPA. Since 1 January 2026, notify affected residents within 30 calendar days of discovery, and above 500 residents send the Attorney General a sample within 15 days. Holding data for a customer? Tell it immediately.',
        },
      ],
    },
    {
      id: 'regulator-contact-ccpa',
      title: 'The CPPA or the Attorney General makes contact',
      items: [
        {
          id: 'ccpa-no-cure',
          item: 'Cure expectations',
          response: 'Understood',
          cite: '1798.199.45(a), 1798.199.100',
          severity: 'caution',
          detail:
            'The CPRA removed the 30-day cure period. Good-faith cooperation can reduce a fine, but you have no right to fix the violation first.',
        },
        {
          id: 'ccpa-evidence',
          item: 'Evidence of working mechanisms',
          response: 'Produced',
          cite: 'CCR 7101, 7304',
          detail:
            'Screenshots and logs proving opt-outs worked, signals were honoured and requests were answered on time.',
        },
        {
          id: 'ccpa-contracts',
          item: 'Third-party contracts produced',
          response: 'On request',
          cite: '1798.100(d); CCR 7304',
          detail: 'Have every recipient contract ready, with the required terms.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'The baseline is mostly configuration and drafting. Audits and assessment filings arrive from 2028 to 2030.',
      'The hidden cost is engineering: making opt-out stop every tag on every property, and keeping it so as marketing adds tools.',
    ],
    lines: [
      { label: 'Consent management platform', value: '$0 to $15k a year', note: 'Free tiers are adequate at small scale.' },
      { label: 'Counsel for notices and contracts', value: '$5k to $25k', note: 'Privacy policy, notice at collection, recipient contract terms.' },
      { label: 'Tracker audit and remediation', value: '40 to 120 hrs', note: 'Engineering and marketing time. Recurring.' },
      { label: 'Request handling', value: '20 to 60 hrs a year', note: 'More with consumer-facing volume.' },
      { label: 'Risk assessments', value: '$5k to $20k', note: 'First cycle. Reuse GDPR DPIAs where processing matches.' },
      { label: 'Independent cybersecurity audit', value: '$25k to $100k', note: 'Only above the triggers. Due 2028 to 2030.' },
    ],
  },

  commonFailures: [
    {
      title: 'An opt-out that does not stop the tags',
      body: 'The banner records a choice but pixels keep firing, or it never reaches server-side feeds. Todd Snyder was fined after its vendor-run consent tool failed for 40 days. Test from a clean browser and watch the network tab.',
    },
    {
      title: 'Identity checks on opt-outs',
      body: 'Honda, Todd Snyder, Ford and LocateSmarter were fined for demanding identity checks, or data such as SSN digits, before an opt-out. Honda also obstructed authorized agents and offered asymmetric choices.',
    },
    {
      title: 'Opt-outs that stop at one device or app',
      body: 'Disney paid $2.75 million in 2026 partly because opt-outs, Global Privacy Control included, covered one device or service, not the account. Sling TV and Jam City had no opt-out in their TV or mobile apps.',
    },
  ],

  sources: [
    {
      label: 'California Civil Code, Title 1.81.5, the CCPA as amended',
      url: 'https://leginfo.legislature.ca.gov/faces/codes_displayText.xhtml?division=3.&part=4.&lawCode=CIV&title=1.81.5',
      primary: true,
    },
    {
      label: 'CPPA, monetary thresholds and penalties effective 1 January 2027, with the earlier amounts',
      url: 'https://cppa.ca.gov/regulations/cpi_adjustment.html',
      primary: true,
    },
    {
      label: 'CPPA, text of the CCPA regulations in effect since 29 October 2026',
      url: 'https://cppa.ca.gov/regulations/pdf/ccpa_regs_coic.pdf',
      primary: true,
    },
    {
      label: 'CPPA, approved regulations on CCPA updates, cybersecurity audits, risk assessments and ADMT',
      url: 'https://cppa.ca.gov/regulations/ccpa_updates.html',
      primary: true,
    },
    {
      label: 'SB 923 (2026), wider deletion right and online request methods from 1 January 2027',
      url: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB923',
      primary: true,
    },
    {
      label: 'California Civil Code 1798.82, breach notification as amended by SB 446',
      url: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.82',
      primary: true,
    },
    {
      label: 'CalPrivacy, data broker registration and DROP',
      url: 'https://privacy.ca.gov/drop-for-data-brokers/',
      primary: true,
    },
    {
      label: 'AB 883 (2026), DROP processing every 30 days',
      url: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260AB883',
      primary: true,
    },
    {
      label: 'CPPA enforcement: American Honda, $632,500',
      url: 'https://cppa.ca.gov/announcements/2025/20250312.html',
      primary: true,
    },
    {
      label: 'CPPA enforcement: Todd Snyder, $345,178',
      url: 'https://cppa.ca.gov/announcements/2025/20250506.html',
      primary: true,
    },
    {
      label: 'CPPA enforcement: Tractor Supply Company, $1,350,000',
      url: 'https://cppa.ca.gov/announcements/2025/20250930.html',
      primary: true,
    },
    {
      label: 'CalPrivacy enforcement: Ford, $375,703',
      url: 'https://privacy.ca.gov/2026/03/ford-to-change-practices-pay-fine-for-adding-unnecessary-friction-to-opt-out-process/',
      primary: true,
    },
    {
      label: 'CalPrivacy enforcement: LocateSmarter, $116,490',
      url: 'https://privacy.ca.gov/2026/08/calprivacy-brings-first-action-against-a-data-broker-under-both-the-ccpa-and-delete-act/',
      primary: true,
    },
    {
      label: 'Attorney General: Healthline, $1.55 million',
      url: 'https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-largest-ccpa-settlement-date-secures-155',
      primary: true,
    },
    {
      label: 'Attorney General: Sling TV, $530,000',
      url: 'https://oag.ca.gov/news/press-releases/attorney-general-bonta-secures-530000-settlement-sling-tv-first-enforcement',
      primary: true,
    },
    {
      label: 'Attorney General: Jam City, $1.4 million',
      url: 'https://oag.ca.gov/news/press-releases/attorney-general-bonta-secures-14-million-settlement-mobile-app-gaming-company',
      primary: true,
    },
    {
      label: 'Attorney General: Disney, $2.75 million',
      url: 'https://oag.ca.gov/news/press-releases/california-wont-let-it-go-attorney-general-bonta-announces-275-million',
      primary: true,
    },
    {
      label: 'Attorney General: General Motors, $12.75 million',
      url: 'https://oag.ca.gov/news/press-releases/when-it-comes-data-privacy-consumers-must-be-driver%E2%80%99s-seat-attorney-general',
      primary: true,
    },
    {
      label: 'California Attorney General, CCPA overview and enforcement',
      url: 'https://oag.ca.gov/privacy/ccpa',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'CCPA and CPRA checklist for SaaS: free Excel and CSV',
    description:
      'Current CCPA thresholds, why ad pixels count as sharing, the full checklist, Global Privacy Control, and the 2026 to 2030 deadlines. Free and ungated.',
  },
};

export default ccpa;
