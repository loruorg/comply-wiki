import type { Framework } from '../types';

const soc2: Framework = {
  slug: 'soc-2',
  section: 'attest',
  designation: 'SOC 2',
  fullName: 'System and Organization Controls 2, Type 1 and Type 2',
  aka: ['SOC2', 'SOC 2 Type II', 'SSAE 18 SOC 2'],

  condition:
    'A customer or prospect has made a SOC 2 report a condition of signing, or you sell to US companies that run a vendor security review before they buy.',
  notFor:
    'Companies whose buyers have never asked. No law requires SOC 2, and a report that nobody asked for is an annual cost.',

  spec: [
    {
      key: 'instrument',
      value: 'Attestation report',
      note: 'A CPA firm tests your controls and issues an opinion. Not a certificate or a pass mark.',
    },
    {
      key: 'binds',
      value: 'Customer contracts',
      note: 'No law requires it. Enterprise procurement does.',
    },
    { key: 'issuer', value: 'A licensed CPA firm' },
    {
      key: 'certifiable',
      value: 'No',
      note: 'There is no SOC 2 certification, so nobody can sell you a certificate.',
    },
    {
      key: 'renewal',
      value: 'Annual',
      note: 'Buyers expect an unbroken series of Type 2 periods.',
    },
    {
      key: 'timeToFirst',
      value: '7 to 10 months',
      note: 'Type 2 with a three-month window, from near zero. A Type 1 alone takes 3 to 6 months.',
    },
    {
      key: 'externalCost',
      value: '$21.5k to $77k',
      note: 'Year-one cash: audit fee, compliance platform, penetration test, readiness, tooling.',
    },
    {
      key: 'internalEffort',
      value: '150 to 250 hours',
      note: 'One internal owner using a compliance platform. About $17k to $37k of loaded time.',
    },
    {
      key: 'exposure',
      value: 'Lost deals',
      note: 'No regulator fines you. Deals stall in security review or go to a competitor with a report.',
    },
  ],

  whatItIs: [
    'SOC 2 is a report a licensed CPA firm writes about your controls under the AICPA attestation standards. The firm tests whether the controls work and issues an opinion: clean, qualified or adverse. There is no certificate and no registry. A Type 1 covers design at one date; a Type 2 covers operation over a period.',
    'The examination is scoped against the Trust Services Criteria (2017, with points of focus revised in 2022). Security is mandatory: 33 Common Criteria in nine series, CC1 to CC9. CC1 to CC5 restate the 17 COSO principles; CC6 to CC9 cover access, operations, change and vendor risk. Availability adds 3 criteria, Confidentiality 2, Processing Integrity 5, Privacy 18.',
    'The criteria set outcomes, not controls. In the AICPA\'s words, "there is no specific set of processes and controls that can effectively mitigate all the unique threats, vulnerabilities, and risks that entities face". You set objectives, assess your risks and choose controls. The auditor tests what you chose.',
  ],

  milestones: [
    { date: '2017-05-01', label: 'SSAE 18 attestation standards take effect' },
    { date: '2018-12-15', label: '2017 Trust Services Criteria required' },
    { date: '2022-10-15', label: 'SOC 2 guide updated for 2022 points of focus' },
    { date: '2026-05-14', label: 'AICPA tells peer reviewers to flag template SOC 2 work' },
    { date: '2027-01-15', label: 'Comments close on the draft 2027 criteria' },
    { date: '2027-12-31', label: 'Draft 2027 criteria would take effect', tentative: true },
  ],

  schedule: {
    goal: 'Type 2 report in hand',
    phases: [
      { label: 'Scope, risk and policies', weeks: [4, 8], procedure: 'before-the-window' },
      { label: 'Access and endpoint fixes', weeks: [4, 8], procedure: 'access-control' },
      { label: 'Operations, people, vendors', weeks: [4, 8], alongside: true, procedure: 'operations' },
      { label: 'Observation window', weeks: [13, 13], procedure: 'running-the-window' },
      { label: 'Fieldwork and report', weeks: [9, 14] },
    ],
  },

  applicability: {
    body: [
      'No law makes SOC 2 mandatory. A contract does, usually the first time you sell to a company with a security team. A Type 2 takes most of a year from a standing start, so count back from the deal that will need it.',
    ],
    triggers: [
      'A prospect\'s security questionnaire or MSA asks for a SOC 2 report.',
      'You are moving upmarket to buyers with a procurement or vendor risk function.',
      'A partner, reseller or marketplace requires it before listing you.',
      'An investor or acquirer raised it in diligence.',
    ],
    exemptions: [
      'You sell only to small businesses that run no vendor security review.',
      'You are pre-product. Buyers give no weight to a report on a system that nobody uses.',
      'Your buyers accept ISO 27001 instead, which is common outside the United States.',
    ],
    callouts: [
      {
        kind: 'note',
        title: 'New criteria are a draft, not yet in force',
        body: 'The AICPA published draft 2027 Trust Services Criteria in October 2026 and takes comments until 15 January 2027. If approved, they apply to engagements that begin on or after 31 December 2027, and a firm may adopt them earlier. EY counts 20 Common Criteria in the draft against 33 now, so controls would need a new mapping. Plan a first report on the 2017 criteria, and ask your CPA firm when it will switch.',
      },
    ],
  },

  memoryItems: [
    'SOC 2 is an opinion from a CPA firm, not a certification. The opinion can be qualified.',
    'Approve and date every policy before the window opens. You cannot backdate approval.',
    'Run at least one full access review inside the window and keep the evidence. Access and offboarding cause the most exceptions.',
    'Take Security only in year one. Each extra category adds scope, cost and ways to fail.',
    'Reports land about ten weeks after the window closes, not two weeks after fieldwork. Fifteen percent take over 100 days.',
  ],

  procedures: [
    {
      id: 'before-the-window',
      title: 'Before the observation window opens',
      intro:
        'Finish all of this before day one of the window. A Type 2 tests how controls ran across the whole period; work done mid-window covers only part of it.',
      items: [
        {
          id: 'scope',
          item: 'System scope and boundary',
          response: 'Defined',
          cite: 'DC section 200',
          detail:
            'Name the product, infrastructure, processes and people in scope. Every exclusion must be defensible. Anything a buyer assumes is covered but is not will surface in a sales call.',
        },
        {
          id: 'tsc-selection',
          item: 'Trust Services categories',
          response: 'Selected',
          cite: 'TSP 100',
          detail:
            'Security is mandatory. Add Availability only for uptime commitments you want examined, and Confidentiality (two criteria, the cheapest) only if buyers ask. Privacy is the largest addition and overlaps GDPR work.',
        },
        {
          id: 'auditor',
          item: 'CPA firm engaged',
          response: 'Under contract',
          detail:
            'Ask three things before you sign: their minimum window (a house policy, usually three to six months), whether readiness and audit are separate teams, and their real average time from period end to report.',
        },
        {
          id: 'risk-assessment',
          item: 'Documented risk assessment',
          response: 'Complete',
          cite: 'CC3',
          detail:
            'Identify risks to your objectives, rate them, and map each to the controls that address it. The whole examination hangs off this document, and a generic one is obvious.',
        },
        {
          id: 'policies',
          item: 'Policy set approved',
          response: 'Signed and dated',
          cite: 'CC5',
          severity: 'warning',
          detail:
            'About twenty policies for Security only: security, access, change, incidents, continuity, vendors, risk, acceptable use and data. Approve and date them before the window opens. A policy approved mid-window is a design deficiency for the time it missed.',
        },
        {
          id: 'roles',
          item: 'Security ownership assigned',
          response: 'Named',
          cite: 'CC1',
          detail:
            'Name one person accountable for the programme, with authority to enforce it, in writing. At twenty people this is usually a founder or the first security hire.',
        },
      ],
    },
    {
      id: 'access-control',
      title: 'Access control',
      intro: 'The CC6 series generates more evidence, and more exceptions, than any other part of the examination.',
      items: [
        {
          id: 'sso-mfa',
          item: 'Single sign-on with enforced MFA',
          response: 'Deployed',
          cite: 'CC6.1',
          detail:
            'Put every system that holds customer data or production credentials behind SSO. Application coverage, not identity provider setup, takes the time. Document a compensating control for each exception.',
        },
        {
          id: 'access-reviews',
          item: 'Periodic user access reviews',
          response: 'Performed and evidenced',
          cite: 'CC6.2, CC6.3',
          severity: 'warning',
          detail:
            'Quarterly is usual. At least one full cycle must fall inside the window, with evidence of who reviewed what, when, and what was revoked. A review with no sign-off reads as one that did not happen.',
        },
        {
          id: 'least-privilege',
          item: 'Least privilege and role definitions',
          response: 'Enforced',
          cite: 'CC6.3',
          detail:
            'Limit production access to those who need it, separate admin rights from daily accounts, and record why each person holds what. Broad standing production access is the finding most likely to become a real project.',
        },
        {
          id: 'offboarding',
          item: 'Termination and offboarding',
          response: 'Within SLA',
          cite: 'CC6.2',
          severity: 'warning',
          detail:
            'Revoke access promptly on departure, with a ticket or checklist that proves the date. The usual exception is a contractor who kept a login for three weeks.',
        },
        {
          id: 'endpoints',
          item: 'Endpoint management',
          response: 'Enrolled',
          cite: 'CC6.7',
          detail:
            'Enforce disk encryption, screen lock and patching through device management. Budget two to six weeks; with contractors and personal machines this is often the critical path.',
        },
        {
          id: 'physical',
          item: 'Physical access',
          response: 'Addressed',
          cite: 'CC6.4',
          detail:
            'Your cloud provider covers its data centres as a subservice organisation. You still cover your own offices. A fully remote company should say so in the description.',
        },
      ],
    },
    {
      id: 'operations',
      title: 'Operations, monitoring and change',
      items: [
        {
          id: 'logging',
          item: 'Centralised logging and alerting',
          response: 'Operating',
          cite: 'CC7.2',
          detail:
            'Collect security events centrally, keep them for a defined period, and route alerts to someone who acts on them.',
        },
        {
          id: 'vuln-management',
          item: 'Vulnerability scanning and remediation',
          response: 'On schedule',
          cite: 'CC7.1',
          detail: 'Scan regularly, set remediation deadlines by severity, and keep evidence that you meet them.',
        },
        {
          id: 'change-management',
          item: 'Change management',
          response: 'Evidenced',
          cite: 'CC8.1',
          detail:
            'Review code before merge, separate writing from deploying where headcount allows, and link each production change to its approval. Your pull request flow usually qualifies once direct pushes to main are blocked.',
        },
        {
          id: 'incident-response',
          item: 'Incident response plan',
          response: 'Documented and tested',
          cite: 'CC7.4',
          detail:
            'A written plan with roles, severity levels and escalation paths, plus evidence you exercised it. A tabletop exercise with notes counts and takes an afternoon.',
        },
        {
          id: 'bcdr',
          item: 'Backup and recovery test',
          response: 'Executed in period',
          cite: 'CC7.5, A1.3',
          severity: 'caution',
          detail:
            'Restore from backup inside the window and keep a dated record of what you restored and how long it took. Teams often reach the last month without having run one.',
        },
        {
          id: 'monitoring-evaluation',
          item: 'Independent control evaluation',
          response: 'Performed',
          cite: 'CC4.1',
          detail:
            'An evaluation of your controls by people who do not run them: internal audit, a third-party assessment, or a penetration test. See the note below.',
        },
      ],
      callouts: [
        {
          kind: 'note',
          title: 'The criteria do not require a penetration test',
          body: 'Penetration testing appears only in a CC4.1 point of focus, seventh of eight examples after "may include", and points of focus are not mandatory. CC7.1\'s points of focus name vulnerability scans instead. Buy a test because customers ask for one.',
        },
      ],
    },
    {
      id: 'people',
      title: 'People',
      items: [
        {
          id: 'background-checks',
          item: 'Background checks',
          response: 'Completed',
          cite: 'CC1.4',
          detail:
            'Run on hire, within local employment law. Existing staff usually need checks too, which takes a week or two.',
        },
        {
          id: 'training',
          item: 'Security awareness training',
          response: '100% complete',
          cite: 'CC2.2',
          detail:
            'At onboarding and annually, with a completion record for everyone in scope. Partial completion is an exception.',
        },
        {
          id: 'agreements',
          item: 'Confidentiality agreements',
          response: 'Signed',
          cite: 'CC1.1',
          detail: 'Employees and contractors. Contractors are the ones usually missing.',
        },
        {
          id: 'onboarding',
          item: 'Onboarding checklist',
          response: 'Followed',
          cite: 'CC1.4',
          detail:
            'A record per joiner of access granted, training assigned and agreements signed. It also makes access reviews tractable.',
        },
      ],
    },
    {
      id: 'vendors',
      title: 'Vendors and subservice organisations',
      items: [
        {
          id: 'vendor-inventory',
          item: 'Vendor inventory with risk ratings',
          response: 'Maintained',
          cite: 'CC9.2',
          detail: 'Every third party touching customer data or production, rated by risk and reviewed at a set interval.',
        },
        {
          id: 'vendor-diligence',
          item: 'Vendor security review',
          response: 'On file',
          cite: 'CC9.2',
          detail: 'Collect material vendors\' SOC 2 reports and read the exceptions. Auditors notice a report filed unopened.',
        },
        {
          id: 'subservice',
          item: 'Subservice organisations identified',
          response: 'Disclosed',
          cite: 'DC 7',
          detail:
            'Name your cloud provider and other carved-out services in the report, with the controls you assume they operate.',
        },
        {
          id: 'complementary-controls',
          item: 'Complementary user entity controls',
          response: 'Stated',
          cite: 'DC 6',
          detail:
            'What your customers must do for your controls to work, such as managing their own users. Write them down before fieldwork.',
        },
      ],
    },
    {
      id: 'running-the-window',
      title: 'Running the observation window',
      intro: 'A Type 2 tests operation over the period. Controls must run, and produce evidence, every week of it.',
      items: [
        {
          id: 'window-length',
          item: 'Window length',
          response: 'Chosen',
          cite: 'SOC 2 guide, 2.54',
          detail:
            'Three months is the shortest most firms accept and the usual first choice. Six months catches quarterly controls a short window can miss. Later reports usually cover twelve. Pick three only if a deal waits on it.',
        },
        {
          id: 'evidence-collection',
          item: 'Evidence collection',
          response: 'Continuous',
          detail:
            'Heavy at the start, then a couple of hours a week. Automating this is most of what a compliance platform does.',
        },
        {
          id: 'controls-operating',
          item: 'Every control operating',
          response: 'Throughout period',
          cite: 'SOC 2 guide, 3.150',
          detail:
            'A control that starts in month two of a three-month window is tested on two months of evidence. A thin sample produces exceptions.',
        },
        {
          id: 'bridge-letter',
          item: 'Bridge letter plan',
          response: 'Understood',
          detail:
            'A bridge letter covers the gap from period end to today. Your management signs it, not the auditor, so it carries no assurance. No AICPA guidance defines it; most cover three months at most.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'incident-in-window',
      title: 'A security incident happens during the window',
      intro:
        'An incident does not ruin the audit. Handling it badly or hiding it does. The auditor tests whether your incident response worked.',
      items: [
        {
          id: 'ir-follow-plan',
          item: 'Your documented plan',
          response: 'Followed',
          cite: 'CC7.4',
          severity: 'warning',
          detail:
            'Follow your written plan, including the inconvenient parts. Departing from it is a bigger finding than the incident.',
        },
        {
          id: 'ir-record',
          item: 'Timeline and decisions',
          response: 'Recorded',
          cite: 'CC7.3, CC7.4',
          detail:
            'Detection time, who was told, decisions, actions and close time. This record is the evidence that the control operated.',
        },
        {
          id: 'ir-notify-auditor',
          item: 'Auditor informed',
          response: 'Promptly',
          cite: 'DC 4',
          detail:
            'Tell them during the window. A handled incident disclosed early is a working control; one found in fieldwork is a credibility problem. If a failed control caused it, or it broke a commitment to customers, it also goes in the system description.',
        },
        {
          id: 'ir-customer-obligations',
          item: 'Customer notification obligations',
          response: 'Checked',
          cite: 'CC2.3, CC7.4',
          detail:
            'Your contracts likely set notification deadlines shorter than anything SOC 2 asks for, and privacy law adds its own if personal data is involved. Those clocks run regardless of the audit.',
        },
        {
          id: 'ir-post-mortem',
          item: 'Post-incident review',
          response: 'Completed',
          cite: 'CC7.5',
          detail:
            'A written review with corrective actions and owners. This turns the incident into evidence that CC7.4 and CC7.5 work.',
        },
      ],
    },
    {
      id: 'exception-found',
      title: 'The auditor identifies an exception',
      intro:
        'In one 2024 benchmark, 55% of reports had at least one exception and 11% a qualified opinion. An exception is not a failed audit.',
      items: [
        {
          id: 'exc-understand',
          item: 'Scope of the exception',
          response: 'Understood',
          cite: 'SOC 2 guide, 4.20',
          detail:
            'How many instances failed out of how many tested, and over what part of the period. One missed quarterly review differs from a control that never ran.',
        },
        {
          id: 'exc-response',
          item: 'Management response',
          response: 'Drafted',
          cite: 'SOC 2 guide, 4.21, 4.103',
          detail:
            'You can include a management response in the report. State what happened, why, what you fixed and when. Buyers read these.',
        },
        {
          id: 'exc-remediate',
          item: 'Remediation',
          response: 'Evidenced before next period',
          cite: 'CC4.2',
          detail:
            'Fix it and keep the proof, so the next period tests a working control. Repeat exceptions across reports are what hurt in procurement.',
        },
        {
          id: 'exc-qualified',
          item: 'Opinion type',
          response: 'Confirmed',
          cite: 'SOC 2 guide, 4.50',
          severity: 'caution',
          detail:
            'Ask whether the exception changes the opinion. A clean opinion with disclosed exceptions sells. A qualified one needs explaining; know which you have before a customer reads it.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'Cash and internal time are listed apart; published totals differ mostly by whether they count staff time. No CPA firm publishes a rate card, so audit fees are reported ranges. Big Four firms list $65,000 to $200,000 for a Type 2 and carry no extra weight at this size.',
      'Year two drops the one-time work: policy writing, remediation, tooling rollout and readiness. The audit fee, platform and penetration test recur.',
    ],
    lines: [
      {
        label: 'CPA audit fee, Type 2, Security only',
        value: '$9k to $18k',
        note: 'Specialist firm. Fixed-fee firms quote less; ask how many auditor hours that buys.',
      },
      {
        label: 'CPA audit fee, Type 1, Security only',
        value: '$6k to $14k',
        note: 'Worth it only if you need something to show months before the Type 2.',
      },
      {
        label: 'Compliance automation platform',
        value: '$7.5k to $20k',
        note: 'Observed contracts start at $7,500 to $9,400 a year for the major vendors; medians across all buyer sizes run $20,000 to $25,000.',
      },
      {
        label: 'Penetration test',
        value: '$2k to $15k',
        note: 'Compliance-tier tests start around $2,000; a manual web app and API test runs $8,000 to $15,000. Retests should be included.',
      },
      {
        label: 'Readiness or gap assessment',
        value: '$0 to $12k',
        note: 'Often near zero with a platform, whose dashboard serves as the gap assessment.',
      },
      {
        label: 'Security tooling',
        value: '$3k to $12k',
        note: 'Device management, SSO, training, background checks, logging.',
      },
      {
        label: 'Internal time, year one',
        value: '150 to 250 hrs',
        note: 'About $17,000 to $37,000 loaded. Not cash.',
      },
      { label: 'Total cash, year one', value: '$21.5k to $77k', note: 'Sum of the cash lines, Type 2 path.' },
      { label: 'Total all in, year one', value: '$38.5k to $114k', note: 'Cash plus internal time.' },
    ],
  },

  commonFailures: [
    {
      title: 'Approvals, access reviews and terminations',
      body: 'In CBIZ\'s 2024 benchmark, business approvals (16.5%), user access reviews (15.6%), terminations (12%) and change management (11.7%) caused over half of all exceptions. All four are cheap to get right.',
    },
    {
      title: 'A board that is three founders',
      body: 'CC1.2 asks the board to show independence from management. A twenty-person company rarely has an independent board. Document the governance you do have, such as an investor observer or external advisor, instead of calling founders independent.',
    },
    {
      title: 'Never considering fraud',
      body: 'CC3.3 requires you to consider fraud when assessing risk. Teams skip it as an accounting concern. It is cheap to address and conspicuous when missing.',
    },
    {
      title: 'A template report',
      body: 'In 2026 the AICPA began looking into a compliance vendor\'s SOC practices and told peer reviewers to compare a firm\'s SOC 2 engagements. Identical risk assessments, samples and tests across clients can make the work nonconforming. A cheap template report is worth less.',
    },
    {
      title: 'Treating the platform as the programme',
      body: 'A platform automates evidence collection. It cannot set your scope, write a defensible risk assessment, or fix a broken access model. Auditors notice when nobody does that work.',
    },
  ],

  sources: [
    {
      label: 'AICPA, 2017 Trust Services Criteria (with revised points of focus, 2022), TSP Section 100',
      url: 'https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022',
      primary: true,
    },
    {
      label: 'AICPA, 2018 SOC 2 Description Criteria (with revised implementation guidance, 2022), DC section 200',
      url: 'https://www.aicpa-cima.com/resources/download/get-description-criteria-for-your-organizations-soc-2-r-report',
      primary: true,
    },
    {
      label: 'AICPA, proposed 2027 Trust Services Criteria: comment period and effective date (28 October 2026)',
      url: 'https://www.aicpa-cima.com/news/article/aicpa-proposes-update-of-soc-2-r-trust-services-criteria-to-enhance-the-relevance-usability-and-value-of-cpas-reports',
      primary: true,
    },
    {
      label: 'AICPA, exposure drafts of the 2027 Trust Services Criteria and Description Criteria',
      url: 'https://www.aicpa-cima.com/resources/download/aicpa-exposure-drafts-proposed-2027-soc-2-trust-services-criteria-and-description-criteria',
      primary: true,
    },
    {
      label: 'AICPA, SOC 2 guide, updated as of 15 October 2022',
      url: 'https://www.aicpa-cima.com/cpe-learning/publication/soc-2-reporting-on-an-examination-of-controls-at-a-service-organization-relevant-to-security-availability-processing-integrity-confidentiality-or-privacy-OPL',
      primary: true,
    },
    {
      label: 'AICPA, SOC suite of services, including its notice on a compliance vendor\'s SOC practices',
      url: 'https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services',
      primary: true,
    },
    {
      label: 'Journal of Accountancy, AICPA guides peer reviewers to address SOC 2 risks (14 May 2026)',
      url: 'https://www.journalofaccountancy.com/issues/2026/may/aicpa-guides-peer-reviewers-to-address-soc-2-risks/',
      primary: true,
    },
    {
      label: 'Journal of Accountancy, SSAE 18 issued, effective for reports dated on or after 1 May 2017',
      url: 'https://www.journalofaccountancy.com/news/2016/apr/clarified-attestation-standards-issued-201614113/',
      primary: true,
    },
    {
      label: 'ISACA, 2017 Trust Services Criteria required for periods ending on or after 15 December 2018',
      url: 'https://www.isaca.org/resources/news-and-trends/isaca-now-blog/2019/the-next-challenge-in-it-compliance-reporting-soc2-2017-trust-services-criteria',
      primary: false,
    },
    {
      label: 'EY, SOC 2 Trust Services Criteria 2027 updates, count of criteria in the draft',
      url: 'https://www.ey.com/en_us/insights/technology-risk/soc-2-trust-services-criteria-2027-updates',
      primary: false,
    },
    {
      label: 'CBIZ, 2024 SOC Benchmark Study, exceptions, opinions and issuance times',
      url: 'https://www.cbiz.com/insights/article/the-evolution-of-soc-reporting-final-insights-from-the-2024-soc-benchmark-study-part-three',
      primary: false,
    },
    {
      label: 'soc2auditors.org, SOC 2 audit fees by firm tier (updated October 2026)',
      url: 'https://soc2auditors.org/soc-2-audit-cost/',
      primary: false,
    },
    {
      label: 'Vendr, observed contract values for Vanta (Drata and Secureframe pages alike)',
      url: 'https://www.vendr.com/marketplace/vanta',
      primary: false,
    },
    {
      label: 'BARR Advisory, the five Trust Services Criteria explained',
      url: 'https://www.barradvisory.com/resource/the-5-trust-services-criteria-explained/',
      primary: false,
    },
    {
      label: 'Linford & Co, bridge (gap) letters in SOC reports',
      url: 'https://linfordco.com/blog/gap-bridge-letter/',
      primary: false,
    },
    {
      label: 'Tailscale, an engineering account of a first SOC 2 Type 2 without automation',
      url: 'https://tailscale.com/blog/soc2-type2',
      primary: false,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'SOC 2 checklist for SaaS companies: free Excel and CSV',
    description:
      'What SOC 2 Type 1 and Type 2 require, the full checklist, real costs for a 20-person SaaS, and the control failures auditors flag most. Free and ungated.',
  },
};

export default soc2;
