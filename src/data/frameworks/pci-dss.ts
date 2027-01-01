import type { Framework } from '../types';

const pciDss: Framework = {
  slug: 'pci-dss',
  section: 'sector',
  designation: 'PCI DSS',
  fullName: 'Payment Card Industry Data Security Standard, version 4.0.1',
  aka: ['PCI', 'PCI DSS 4.0.1', 'PCI compliance'],

  condition:
    'Your product stores, processes, or transmits payment card data, your own site takes card payments, or you can affect the security of a payment page, even without seeing a card number.',
  notFor:
    'You take no card payments, and your product never renders, embeds, or redirects to a page where someone types a card number.',

  spec: [
    {
      key: 'instrument',
      value: 'Contractual standard',
      note: 'Enforced through your merchant agreement, not through law.',
    },
    {
      key: 'binds',
      value: 'Card brand rules',
      note: 'The brands require it of acquirers, and acquirers require it of you.',
    },
    {
      key: 'issuer',
      value: 'PCI Security Standards Council',
      note: 'The Council writes the standard. The card brands enforce it.',
    },
    {
      key: 'certifiable',
      value: 'Validated, not certified',
      note: 'You sign an Attestation of Compliance, from a self-assessment questionnaire or a QSA report.',
    },
    {
      key: 'renewal',
      value: 'Every 12 months',
      note: 'Validation is annual. Visa requires full compliance at all times.',
    },
    {
      key: 'timeToFirst',
      value: 'Days to 12 months',
      note: 'SAQ A takes days. A first service provider assessment by a QSA takes 6 to 12 months.',
    },
    {
      key: 'externalCost',
      value: '$1k to $100k',
      note: 'Set by your payment integration and your role.',
    },
    {
      key: 'internalEffort',
      value: '10 to 400 hours',
    },
    {
      key: 'exposure',
      value: 'Fines and account loss',
      note: 'Brand assessments passed on by your acquirer, higher fees, reserves, or loss of card acceptance.',
    },
  ],

  whatItIs: [
    'PCI DSS is the security standard the card brands impose on anyone who handles payment card data: 12 requirements in six groups. The PCI Security Standards Council, founded by Visa, Mastercard, American Express, Discover and JCB, writes it. It is not law. Each brand runs its own compliance programme and enforces it through your acquirer and your merchant agreement.',
    'v4.0.1 is the only active version. v4.0 retired on 31 December 2024, and its 51 future-dated requirements became mandatory on 31 March 2025. The Council began work on the next version with a request for comments that closed on 20 July 2026. It has published no draft and no date.',
    'A SaaS company often has two roles. You are a merchant for your own billing, which is usually cheap. You are a service provider if your product handles customers’ card data or can affect their payment pages. That role produces the attestation customers ask for.',
  ],

  milestones: [
    { date: '2022-03-31', label: 'PCI DSS v4.0 published' },
    { date: '2024-06-11', label: 'v4.0.1 published, no new requirements' },
    { date: '2024-12-31', label: 'v4.0 retired; v4.0.1 is the only version' },
    { date: '2025-03-31', label: '51 future-dated requirements and new SAQ A apply' },
    { date: '2026-06-03', label: 'Council opens RFC to shape the next version' },
  ],

  schedule: {
    goal: 'Attestation of Compliance signed',
    phases: [
      { label: 'Scoping and validation route', weeks: [1, 3], procedure: 'scoping' },
      { label: 'Remediation to requirements', weeks: [0, 30], procedure: 'the-twelve' },
      { label: 'Script and scan controls', weeks: [0, 12], alongside: true, procedure: 'v4-changes' },
      { label: 'ASV scans and penetration test', weeks: [1, 6] },
      { label: 'SAQ or QSA assessment', weeks: [1, 12] },
    ],
  },

  applicability: {
    body: [
      'You are in scope if you store, process, or transmit account data, or could affect the security of the cardholder data environment. A page that never sees a card number is still in scope, because a script on it can steal one. Your payment page integration then decides how much of the standard applies.',
    ],
    triggers: [
      'You take card payments on your own site or app.',
      'Your product renders, embeds, or redirects to a page where users enter card details.',
      'You store card numbers, even encrypted, even briefly, even in logs.',
      'A customer asks for your Attestation of Compliance.',
    ],
    exemptions: [
      'You take payment only by bank transfer, direct debit, or invoice.',
      'A marketplace or merchant of record takes the card payment, not you.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'Your integration picks your questionnaire',
        body: 'Hosted page or redirect, such as Stripe Checkout: SAQ A. Provider iframe fields, such as Stripe Elements: SAQ A, if your page is protected from script attacks. Card fields your own page renders: SAQ A-EP. Card data on your servers: SAQ D.',
      },
      {
        kind: 'caution',
        title: 'Service providers cannot use SAQ A or A-EP',
        body: 'Both state that they do not apply to service providers. Your options are SAQ D for Service Providers or a Report on Compliance, as your acquirer or the card brand directs.',
      },
    ],
  },

  memoryItems: [
    'No regulator enforces PCI DSS. Your acquirer does, through your merchant agreement, and can pass brand assessments on to you.',
    'Your payment page integration sets your questionnaire. A hosted page or redirect is the cheapest position.',
    'Every SAQ A e-commerce merchant needs quarterly external scans by an Approved Scanning Vendor, even with payments fully outsourced.',
    'If customers ask for your attestation, you are a service provider: SAQ D for Service Providers or a QSA report.',
    'Suspect a card data breach? Visa requires a report within 3 calendar days. Tell your acquirer at once and preserve evidence.',
  ],

  procedures: [
    {
      id: 'scoping',
      title: 'Scoping and validation route',
      items: [
        {
          id: 'roles',
          item: 'Merchant and service provider roles',
          response: 'Separated',
          cite: 'Appendix G, FAQ 1602',
          severity: 'warning',
          detail:
            'Decide which you are for each payment flow. Many SaaS companies are both, and each role validates on a different form to a different party.',
        },
        {
          id: 'cde',
          item: 'Cardholder data environment',
          response: 'Mapped',
          cite: 'Req 1.2.4, 12.5.2',
          detail:
            'Every system that stores, processes, or transmits account data, plus every system connected to it or able to affect its security. Draw a data flow for each payment channel.',
        },
        {
          id: 'integration',
          item: 'Payment page integration model',
          response: 'Confirmed',
          cite: 'SAQ A eligibility',
          severity: 'warning',
          detail:
            'Confirm the model on every payment page. Changing the integration is often cheaper than the larger questionnaire.',
        },
        {
          id: 'level',
          item: 'Merchant or service provider level',
          response: 'Confirmed with acquirer',
          cite: 'FAQ 1436',
          detail:
            'Each card brand sets levels by annual transaction volume, with its own thresholds. Ask your acquirer which level and evidence apply.',
        },
        {
          id: 'saq-type',
          item: 'Validation instrument',
          response: 'Agreed',
          cite: 'SAQ eligibility, FAQ 1602',
          detail:
            'SAQ A, SAQ A-EP, SAQ D for Merchants, SAQ D for Service Providers, or a Report on Compliance by a QSA. Agree it with your acquirer or card brand before you start.',
        },
        {
          id: 'tpsp',
          item: 'Provider attestations collected',
          response: 'On file',
          cite: 'Req 12.8',
          detail:
            'Review the Attestation of Compliance of every provider you rely on, and confirm it covers the services you use. Filing it unread does not count.',
        },
      ],
    },
    {
      id: 'the-twelve',
      title: 'The twelve requirements',
      intro:
        'SAQ A covers a handful. SAQ D for Service Providers covers nearly all of them, plus requirements for service providers only.',
      items: [
        {
          id: 'r1',
          item: 'Network security controls',
          response: 'Installed',
          cite: 'Req 1',
          detail:
            'Called firewalls before v4. Segmenting the cardholder data environment from everything else is the cheapest way to shrink scope.',
        },
        {
          id: 'r2',
          item: 'Secure configurations',
          response: 'Applied',
          cite: 'Req 2',
          detail: 'No vendor defaults, hardened builds, documented configuration standards.',
        },
        {
          id: 'r3',
          item: 'Stored account data protection',
          response: 'Enforced',
          cite: 'Req 3',
          detail:
            'The cheapest fix is to store no account data. v4 also covers sensitive authentication data held before authorisation completes.',
        },
        {
          id: 'r4',
          item: 'Strong cryptography in transit',
          response: 'Enforced',
          cite: 'Req 4',
          detail: 'Over open, public networks, with an inventory of your trusted keys and certificates.',
        },
        {
          id: 'r5',
          item: 'Malware protection',
          response: 'Deployed',
          cite: 'Req 5',
        },
        {
          id: 'r6',
          item: 'Secure systems and software',
          response: 'Maintained',
          cite: 'Req 6',
          detail: 'Patching on defined timeframes, secure development, and 6.4.3 for payment page scripts.',
        },
        {
          id: 'r7',
          item: 'Access by business need to know',
          response: 'Restricted',
          cite: 'Req 7',
        },
        {
          id: 'r8',
          item: 'Identify and authenticate users',
          response: 'Enforced',
          cite: 'Req 8',
          detail: 'v4 requires multi-factor authentication for all access into the cardholder data environment.',
        },
        {
          id: 'r9',
          item: 'Physical access',
          response: 'Restricted',
          cite: 'Req 9',
          detail: 'Usually inherited from your cloud provider and covered by its attestation.',
        },
        {
          id: 'r10',
          item: 'Logging and monitoring',
          response: 'Operating',
          cite: 'Req 10',
        },
        {
          id: 'r11',
          item: 'Security testing',
          response: 'On schedule',
          cite: 'Req 11',
          detail:
            'Quarterly external scans by an Approved Scanning Vendor, internal scans, annual internal and external penetration tests, and segmentation tests every six months for service providers.',
        },
        {
          id: 'r12',
          item: 'Policies and programmes',
          response: 'Documented',
          cite: 'Req 12',
          detail: 'Including targeted risk analyses and third-party service provider management at 12.8 and 12.9.',
        },
      ],
    },
    {
      id: 'v4-changes',
      title: 'Version 4 requirements in force since March 2025',
      items: [
        {
          id: 'script-inventory',
          item: 'Payment page script inventory',
          response: 'Maintained and justified',
          cite: '6.4.3, FAQ 1588',
          severity: 'warning',
          detail:
            'Every script on a payment page must be authorised, integrity-checked, and listed with a written justification. This covers scripts on your page that hosts a provider iframe. Scripts inside the iframe are the provider’s job. An SAQ A merchant with an iframe can instead get its provider’s confirmation that the solution, set up as instructed, protects the page from script attacks.',
        },
        {
          id: 'tamper-detection',
          item: 'Change and tamper detection',
          response: 'Deployed',
          cite: '11.6.1, FAQ 1588',
          severity: 'warning',
          detail:
            'Alerts on unauthorised changes to the HTTP headers and content of payment pages as the browser receives them. Run it at least weekly, or as often as a targeted risk analysis sets. The same provider confirmation can replace it for an SAQ A merchant with an iframe.',
        },
        {
          id: 'asv-saq-a',
          item: 'External ASV scanning',
          response: 'Quarterly',
          cite: '11.3.2, 11.3.2.1',
          severity: 'caution',
          detail:
            'In SAQ A since v4, whether you redirect or embed an iframe, because a compromised merchant page can compromise the payment. Use an ASV on the Council list.',
        },
        {
          id: 'targeted-risk',
          item: 'Targeted risk analyses',
          response: 'Documented',
          cite: '12.3.1',
          detail:
            'Where v4 lets you set your own frequency, document a targeted risk analysis that justifies it. A frequency without one fails the requirement.',
        },
      ],
      callouts: [
        {
          kind: 'note',
          title: '6.4.3 and 11.6.1 left SAQ A, not PCI DSS',
          body: 'The January 2025 SAQ A swapped them, and the risk analysis in 12.3.1, for an eligibility condition on iframe merchants: protect your page with techniques such as 6.4.3 and 11.6.1, or get the provider’s confirmation that its solution does. All three still apply in SAQ A-EP, SAQ D, and Reports on Compliance.',
        },
      ],
    },
    {
      id: 'approaches',
      title: 'Defined and customized approaches',
      items: [
        {
          id: 'defined',
          item: 'Defined approach',
          response: 'Default',
          cite: 'Section 8, Appendix B',
          detail:
            'Implement each requirement as written. Compensating controls remain available where a documented legitimate constraint exists.',
        },
        {
          id: 'customized',
          item: 'Customized approach',
          response: 'Rarely available',
          cite: 'Appendix D',
          detail:
            'Meet the objective with your own control, backed by a targeted risk analysis and your own test procedures. Only a Report on Compliance can document it, never an SAQ. Rarely worth it at twenty people.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'suspected-breach',
      title: 'A suspected compromise of card data',
      items: [
        {
          id: 'breach-acquirer',
          item: 'Acquirer and card brands notified',
          response: 'Within 3 days',
          cite: 'Visa WTDIC, A.1 to A.3',
          severity: 'warning',
          detail:
            'Visa requires a report within 3 calendar days of evidence that raises a reasonable suspicion, then an incident report within 3 more. Tell your acquirer at once. Your merchant agreement may be stricter.',
        },
        {
          id: 'breach-preserve',
          item: 'Evidence preserved',
          response: 'Intact',
          cite: 'Visa WTDIC, A.7',
          severity: 'warning',
          detail:
            'Isolate compromised systems from the network. Do not power them off, reboot them, log in, or change passwords on them, and keep every log.',
        },
        {
          id: 'breach-pfi',
          item: 'PCI Forensic Investigator',
          response: 'Engaged if required',
          cite: 'Visa WTDIC, A.5',
          detail:
            'If Visa requires a PCI Forensic Investigator, you have 5 business days to contract one from the Council list. The investigator reports directly to Visa.',
        },
        {
          id: 'breach-compliance-state',
          item: 'Compliance at time of breach',
          response: 'Evidenced',
          cite: 'Visa Core Rules, ID 0001054',
          detail:
            'Visa may waive assessments if the forensic investigation finds no evidence of non-compliance before and at the time of the breach. Only continuous evidence makes that case.',
        },
      ],
    },
    {
      id: 'scope-change',
      title: 'You change your payment integration',
      items: [
        {
          id: 'change-reassess',
          item: 'Eligibility re-checked',
          response: 'Before launch',
          cite: 'Req 6.5.2, 12.5.2',
          detail:
            'A new integration can change your questionnaire. Review payment page changes before they ship.',
        },
        {
          id: 'change-scripts',
          item: 'Script inventory updated',
          response: 'Current',
          cite: '6.4.3',
          detail:
            'An analytics or support widget on a payment page is a new script to authorise, integrity-check, and justify in writing.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'Cost turns on your payment integration and whether customers treat you as a service provider. These are market ranges: no acquirer, QSA, or the Council publishes prices.',
      '<strong>Moving card fields off your own page to a hosted page or provider iframe usually takes days of engineering and can remove most of the annual cost.</strong> Price that before you budget for SAQ A-EP.',
    ],
    lines: [
      {
        label: 'SAQ A, self-completed',
        value: '$1k to $5k a year',
        note: 'Mostly ASV scanning, plus staff time.',
      },
      {
        label: 'SAQ A-EP, self-completed',
        value: '$10k to $40k a year',
        note: 'Adds most of requirements 1, 5, 6, 10 and 11, including external penetration tests.',
      },
      {
        label: 'SAQ D for Service Providers',
        value: '$15k to $50k a year',
        note: 'Mostly penetration testing, scanning, logging and tooling.',
      },
      {
        label: 'Report on Compliance with a QSA',
        value: '$30k to $100k+',
        note: 'Required at Level 1 and for the customized approach.',
      },
      {
        label: 'ASV scanning',
        value: '$1k to $5k a year',
        note: 'Quarterly, by a vendor on the Council list.',
      },
      {
        label: 'Penetration testing',
        value: '$8k to $30k a year',
        note: 'Annual, plus six-monthly segmentation tests for service providers.',
      },
    ],
  },

  commonFailures: [
    {
      title: 'Assuming the processor carries your obligation',
      body: 'It holds the card data. You still own your payment page, the scripts on it, and its quarterly ASV scans.',
    },
    {
      title: 'Card fields built into your own page',
      body: 'Engineers pick the integration for developer experience. Card fields your page renders move you to SAQ A-EP every year. Decide at design time, not at renewal.',
    },
    {
      title: 'Using SAQ eligibility to scope',
      body: 'The Council says SAQ eligibility criteria are not a guide to which requirements apply unless your acquirer or card brand agrees. Working back from the questionnaire you want leads to a false attestation.',
    },
    {
      title: 'Treating validation as the obligation',
      body: 'The attestation is a snapshot. Visa requires full compliance at all times, and a gap found after a breach costs you the assessment waiver.',
    },
    {
      title: 'Scripts added to a payment page without review',
      body: 'A support widget, session recorder, or analytics tag on a checkout page is a new script that 6.4.3 requires you to authorise, integrity-check, and justify. Marketing tools are the usual source.',
    },
  ],

  sources: [
    {
      label: 'PCI Security Standards Council, Document Library (PCI DSS v4.0.1 and the SAQs)',
      url: 'https://www.pcisecuritystandards.org/document_library/',
      primary: true,
    },
    {
      label: 'PCI SSC, Just Published: PCI DSS v4.0.1 (v4.0 retirement, future-dated requirements)',
      url: 'https://blog.pcisecuritystandards.org/just-published-pci-dss-v4-0-1',
      primary: true,
    },
    {
      label: 'PCI SSC, the 51 future-dated requirements of PCI DSS v4.x, effective 31 March 2025',
      url: 'https://blog.pcisecuritystandards.org/now-is-the-time-for-organizations-to-adopt-the-future-dated-requirements-of-pci-dss-v4-x',
      primary: true,
    },
    {
      label: 'PCI SSC, Important Updates for Merchants Validating to SAQ A (January 2025)',
      url: 'https://blog.pcisecuritystandards.org/important-updates-announced-for-merchants-validating-to-self-assessment-questionnaire-a',
      primary: true,
    },
    {
      label: 'PCI SSC, Request for Comments on PCI DSS v4.0.1 (June 2026)',
      url: 'https://blog.pcisecuritystandards.org/request-for-comments-pci-data-security-standard-pci-dss-v4.0.1',
      primary: true,
    },
    {
      label: 'PCI SSC FAQ 1604: ASV scanning applies to SAQ A even where payment processing is fully outsourced',
      url: 'https://www.pcisecuritystandards.org/faqs/1604',
      primary: true,
    },
    {
      label: 'PCI SSC FAQ 1588: the SAQ A script eligibility criterion for iframe merchants',
      url: 'https://www.pcisecuritystandards.org/faqs/1588',
      primary: true,
    },
    {
      label: 'PCI SSC FAQ 1602: service providers validate with SAQ D for Service Providers or a Report on Compliance',
      url: 'https://www.pcisecuritystandards.org/faqs/1602',
      primary: true,
    },
    {
      label: 'PCI SSC FAQ 1331: SAQ eligibility criteria are not a scoping guide',
      url: 'https://www.pcisecuritystandards.org/faqs/1331',
      primary: true,
    },
    {
      label: 'PCI SSC FAQ 1436: each card brand runs its own compliance programme',
      url: 'https://www.pcisecuritystandards.org/faqs/1436',
      primary: true,
    },
    {
      label: 'Visa, Account Information Security programme: acquirer liability, full compliance, assessment waivers',
      url: 'https://corporate.visa.com/en/resources/security-compliance.html',
      primary: true,
    },
    {
      label: 'Visa, What To Do If Compromised: 3-day reporting, forensic investigation, evidence',
      url: 'https://usa.visa.com/dam/VCOM/download/merchants/cisp-what-to-do-if-compromised.pdf',
      primary: true,
    },
    {
      label: 'Stripe, PCI compliance guide: which Stripe integrations fit SAQ A and SAQ A-EP',
      url: 'https://stripe.com/guides/pci-compliance',
      primary: false,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'PCI DSS 4.0.1 checklist for SaaS: free Excel and CSV',
    description:
      'What PCI DSS v4.0.1 asks of a SaaS company: the full checklist, SAQ A versus A-EP, payment page script rules, breach deadlines and real costs. Free and ungated.',
  },
};

export default pciDss;
