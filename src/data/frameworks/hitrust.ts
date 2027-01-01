import type { Framework } from '../types';

const hitrust: Framework = {
  slug: 'hitrust',
  section: 'attest',
  designation: 'HITRUST',
  fullName: 'HITRUST CSF certification, e1, i1 and r2 assessments',
  aka: ['HITRUST CSF', 'HITRUST r2', 'HITRUST i1'],

  condition:
    'You sell software to US health systems, payers or large healthcare vendors, and one of them has made HITRUST certification a condition of the contract.',
  notFor:
    'Anyone outside US healthcare, or anyone whose contract does not name it. SOC 2 plus ISO 27001 is cheaper and more widely accepted.',

  spec: [
    {
      key: 'instrument',
      value: 'Proprietary certification',
      note: 'Owned and run by HITRUST, a private company.',
    },
    {
      key: 'binds',
      value: 'Customer contracts',
      note: 'No law requires it. Healthcare buyers require it contractually.',
    },
    {
      key: 'issuer',
      value: 'HITRUST',
      note: 'An Authorized External Assessor tests; HITRUST reviews the work and certifies.',
    },
    { key: 'certifiable', value: 'Yes' },
    {
      key: 'renewal',
      value: '1 year (e1, i1), 2 years (r2)',
      note: 'An r2 needs an interim assessment before its first anniversary.',
    },
    {
      key: 'timeToFirst',
      value: '3 to 18 months',
      note: 'e1 at the low end; a first r2 from scratch takes 9 to 18.',
    },
    {
      key: 'externalCost',
      value: '$20k to $250k+',
      note: 'e1 at the bottom, r2 at the top, HITRUST fees included.',
    },
    {
      key: 'internalEffort',
      value: '200 to 1000+ hours',
      note: 'On r2, internal effort often exceeds the assessor fees.',
    },
    {
      key: 'exposure',
      value: 'Lost deals',
      note: 'No regulator enforces it. You lose contracts that name it.',
    },
  ],

  whatItIs: [
    'HITRUST is a private company. It publishes the HITRUST CSF, a control library harmonising over 70 regulations and standards, and certifies against it. Version 11.9.0 came out on 24 September 2026.',
    'HHS has declined to create or endorse any HIPAA certification, so healthcare buyers ask vendors for HITRUST instead.',
    'There are three tiers. e1: 44 requirements in CSF v11.9, one year. i1: 182 requirements, one year. r2: tailored by scoping factors, two years with an interim assessment. Each tier contains the one below. Unlike SOC 2, your assessor does not issue the result: HITRUST reviews the submission and certifies.',
  ],

  milestones: [
    { date: '2023-01-17', label: 'e1 assessment launched with CSF v11' },
    { date: '2024-12-06', label: 'AI Security Assessment launched' },
    { date: '2026-04-15', label: 'Handbook v1.2 enforced: e1 or i1 may replace interim' },
    { date: '2026-09-10', label: 'Report Center required for new reports' },
    { date: '2026-09-24', label: 'CSF v11.9.0 released; e1 grows to 44 requirements' },
    { date: '2026-12-31', label: 'New e1 and i1 assessments must use CSF v11.9' },
  ],

  schedule: {
    goal: 'HITRUST certification issued',
    phases: [
      { label: 'Contract, tier and scope', weeks: [1, 4], procedure: 'hitrust-decide' },
      { label: 'Readiness assessment', weeks: [2, 8] },
      { label: 'Remediation', weeks: [3, 30], procedure: 'hitrust-run' },
      { label: 'Controls operate 90 days', weeks: [0, 13] },
      { label: 'Assessor fieldwork', weeks: [3, 13] },
      { label: 'HITRUST quality review', weeks: [4, 10] },
    ],
  },

  applicability: {
    body: [
      'The test is whether a buyer has asked for it. Demand comes from health systems, payers, and healthcare vendors that flow the requirement down to subcontractors. Some contracts name the tier.',
      'If you sell into healthcare and nobody has asked yet, do SOC 2 first. Its evidence transfers.',
    ],
    triggers: [
      'A health system, payer or healthcare vendor contract names HITRUST.',
      'A HITRUST-certified vendor flows the requirement down to you.',
      'You keep losing healthcare deals at security review.',
      'You want an explicit HIPAA mapping, which SOC 2 lacks.',
    ],
    exemptions: [
      'Companies outside US healthcare.',
      'Early-stage companies with no contract that requires it.',
    ],
    callouts: [
      {
        kind: 'warning',
        title: 'HITRUST certification is not HIPAA compliance',
        body: 'HHS has declined to endorse any HIPAA certification and says certified entities can still face OCR enforcement. An r2 with the HIPAA factor is evidence for a buyer, not compliance and not a defence.',
      },
    ],
  },

  memoryItems: [
    'Do not start without a contract that requires it, and read it for the tier.',
    'Every control must operate 90 days before testing, with no partial credit. Fix gaps early.',
    'HITRUST, not your assessor, certifies after its own review. Plan to that date.',
    'On r2, scoping factors set the requirement count and most of the cost.',
  ],

  procedures: [
    {
      id: 'hitrust-decide',
      title: 'Before you commit',
      items: [
        {
          id: 'ht-contract',
          item: 'Contractual requirement',
          response: 'Confirmed in writing',
          severity: 'warning',
          detail:
            'Find the clause and the tier it names. Companies often scope an r2 when an i1 would do. Ask if the clause is ambiguous.',
        },
        {
          id: 'ht-tier',
          item: 'Tier selected',
          response: 'e1, i1 or r2',
          cite: 'Assessment Handbook v1.2, 4',
          detail: 'The lowest tier the contract accepts. A higher tier later reuses this work.',
        },
        {
          id: 'ht-assessor',
          item: 'Authorized External Assessor engaged',
          response: 'Under contract',
          cite: 'Assessment Handbook v1.2, 3.2.2',
          detail:
            'Only HITRUST-authorised firms may do a validated assessment. Ask about their queue and their rework rate at quality review.',
        },
        {
          id: 'ht-mycsf',
          item: 'MyCSF access and report credit',
          response: 'Purchased',
          cite: 'Assessment Handbook v1.2, 13.1.2',
          detail:
            'Assessments run in the HITRUST MyCSF platform; submitting needs a report credit from HITRUST. Both are extra to the assessor fee.',
        },
        {
          id: 'ht-scope',
          item: 'Scope and scoping factors',
          response: 'Set',
          cite: 'Assessment Handbook v1.2, 6.7, 7.2',
          severity: 'caution',
          detail: 'On r2 these decide how many requirements you face. They are set at the start.',
        },
      ],
    },
    {
      id: 'hitrust-run',
      title: 'Running the assessment',
      items: [
        {
          id: 'ht-readiness',
          item: 'Readiness assessment',
          response: 'Completed',
          cite: 'Assessment Handbook v1.2, 4.1',
          detail: 'A self-assessment in MyCSF to find gaps while they are cheap to fix.',
        },
        {
          id: 'ht-remediate',
          item: 'Gap remediation',
          response: 'Evidenced',
          cite: 'Assessment Handbook v1.2, 11.2.8 to 11.2.11',
          detail:
            'The bulk of the work. Controls must operate 90 consecutive days before testing; policies and procedures, 60. A control short of that scores in its old state.',
        },
        {
          id: 'ht-maturity',
          item: 'Maturity levels scored',
          response: 'Understood',
          cite: 'Assessment Handbook v1.2, 9.1 to 9.3, 15.1.2',
          detail:
            'e1 and i1 score implementation only; each domain must average 83. r2 also scores policy and procedure, so undocumented controls score poorly; each domain must average 62.',
        },
        {
          id: 'ht-validated',
          item: 'Validated assessment performed',
          response: 'Submitted',
          cite: 'Assessment Handbook v1.2, 11.2.5, 13.1',
          detail:
            'Your assessor tests within a 90-day fieldwork window. Submission needs a quality review reservation, bookable a year ahead.',
        },
        {
          id: 'ht-capa',
          item: 'Corrective action plans',
          response: 'Recorded and on track',
          cite: 'Assessment Handbook v1.2, 13.9, 15.4.9, 15.4.21',
          detail:
            'HITRUST requires one for each control that scores below its thresholds: the action, an owner and a date, entered in MyCSF before you submit. On an r2, the interim checks your progress. A fixed control needs 90 days again before retesting.',
        },
        {
          id: 'ht-qa',
          item: 'HITRUST quality review',
          response: 'Passed',
          cite: 'Assessment Handbook v1.2, 14.1',
          severity: 'caution',
          detail:
            'HITRUST reviews and certifies. Rework here is the usual cause of slips. Share the report through HITRUST Report Center.',
        },
        {
          id: 'ht-interim',
          item: 'Interim assessment scheduled',
          response: 'Year one, r2 only',
          cite: 'Assessment Handbook v1.2, 15.4.8 to 15.4.10, 15.4.24',
          detail:
            'Submit in the 90 days before the first anniversary, or face suspension. By then, at least half of the corrective action plans that your report requires must be started or done. An e1 or i1 on the same scope can replace the interim if it is certified in those 90 days and there was no significant change or security event. Ask HITRUST Support to confirm that first.',
        },
      ],
    },
    {
      id: 'hitrust-adjacent',
      title: 'Adjacent HITRUST assessments',
      intro: 'These matter only if a buyer names one.',
      items: [
        {
          id: 'ht-ai-security',
          item: 'AI Security Assessment',
          response: 'If required',
          cite: 'Assessment Handbook v1.2, 15.1.12, 15.1.13',
          detail:
            'For deployed AI systems: up to 44 AI-specific requirements, now with an agentic AI factor. Valid as long as the e1, i1 or r2 it joins.',
        },
        {
          id: 'ht-ai-risk',
          item: 'AI Risk Management Assessment',
          response: 'If required',
          cite: 'Assessment Handbook v1.2, 4',
          detail: '51 controls aligned to ISO/IEC 23894 and the NIST AI RMF.',
        },
        {
          id: 'ht-nist-csf',
          item: 'NIST CSF 2.0 certification',
          response: 'If required',
          cite: 'Assessment Handbook v1.2, 15.1.9 to 15.1.11',
          detail: 'An r2 add-on that yields a NIST CSF 2.0 certification report.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'hitrust-qa-fail',
      title: 'Quality review comes back with findings',
      items: [
        {
          id: 'ht-qa-scope',
          item: 'Nature of the findings',
          response: 'Established',
          cite: 'Assessment Handbook v1.2, 14.2',
          detail: 'Separate evidence gaps, usually quick to fix, from control failures, which are not.',
        },
        {
          id: 'ht-qa-rework',
          item: 'Rework with the assessor',
          response: 'Completed',
          cite: 'Assessment Handbook v1.2, 14.1.1 to 14.1.3',
          detail: 'It goes back through the assessor and the queue, costing time and fees.',
        },
        {
          id: 'ht-qa-customer',
          item: 'Customer expectations reset',
          response: 'Communicated',
          severity: 'caution',
          detail: 'If a deal waits on the certificate, tell the customer early.',
        },
      ],
    },
    {
      id: 'hitrust-corrective',
      title: 'A control fails during the certificate period',
      items: [
        {
          id: 'ht-event-notify',
          item: 'Security event reported to HITRUST',
          response: 'On confirmation or at 60 days',
          severity: 'caution',
          cite: 'Assessment Handbook v1.2, 15.3.1',
          detail:
            'Any in-scope security event, including a breach, once confirmed or after 60 days of investigation. HITRUST may suspend or revoke. HIPAA breach duties run separately.',
        },
        {
          id: 'ht-interim-impact',
          item: 'Impact on the interim assessment',
          response: 'Assessed',
          cite: 'Assessment Handbook v1.2, 15.4.5, 15.4.6',
          detail:
            'If the interim finds a control worse than at certification, your assessor must contact HITRUST, which may suspend the certificate until you fix it, or revoke it.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'Market estimates: HITRUST and its assessors publish no rate cards. The tier changes the total about tenfold.',
      'On r2, internal effort often exceeds the assessor fee, because documenting controls that already work is a project of its own. SOC 2 evidence transfers.',
    ],
    lines: [
      { label: 'e1 assessment, all in', value: '$20k to $50k', note: 'HITRUST: as little as 4 to 6 weeks if ready.' },
      { label: 'i1 assessment, all in', value: '$40k to $100k', note: 'HITRUST: most take 6 to 12 months.' },
      { label: 'r2 assessment, all in', value: '$80k to $250k+' },
      { label: 'MyCSF access', value: '$3k to $30k', note: '90 days to a year. Vendor estimates.' },
      { label: 'HITRUST report credit', value: '$1.5k to $18k', note: 'Per assessment, by tier. Vendor estimates.' },
      { label: 'Internal effort, r2', value: '600 to 1000+ hrs' },
      { label: 'Internal effort, e1 or i1', value: '200 to 500 hrs' },
      { label: 'Interim assessment, r2 year one', value: 'Additional' },
    ],
  },

  commonFailures: [
    {
      title: 'Treating it as SOC 2 with a different logo',
      body: 'Teams from a clean SOC 2 are surprised by readiness scores: HITRUST wants controls documented as well as working.',
    },
    {
      title: 'Remediating up to the assessor\'s arrival',
      body: 'A control fixed under 90 days before testing scores in its old state. Late fixes push the assessment back a quarter.',
    },
    {
      title: 'Budgeting from the assessor quote alone',
      body: 'The quote omits MyCSF access, the report credit and internal effort, which on r2 is usually the largest.',
    },
  ],

  sources: [
    {
      label: 'HITRUST, the HITRUST CSF framework and current version',
      url: 'https://hitrustalliance.net/hitrust-framework',
      primary: true,
    },
    {
      label: 'HITRUST, assessments and certifications: e1, i1, r2, AI and NIST CSF 2.0',
      url: 'https://hitrustalliance.net/assessments-and-certifications',
      primary: true,
    },
    {
      label: 'HITRUST, HAA 2026-005: CSF v11.9.0 release (24 September 2026)',
      url: 'https://hitrustalliance.net/advisories/haa-2026-005-csf-version-11.9.0-release',
      primary: true,
    },
    {
      label: 'HITRUST, HAA 2026-006: v11.8 deadlines and the 44-requirement e1 baseline',
      url: 'https://hitrustalliance.net/advisories/haa-2026-006-csf-v11.8-creation-deadline-for-e1-and-i1-assessments',
      primary: true,
    },
    {
      label: 'HITRUST, Assessment Handbook v1.2: incubation, scoring thresholds, interim, security events',
      url: 'https://hitrustalliance.net/hubfs/Website/PDF%20Downloads/Final%20-%20HITRUST%20Assessment%20Handbook%20v1.2.pdf',
      primary: true,
    },
    {
      label: 'HITRUST, HAA 2026-001: Assessment Handbook v1.2 release and enforcement date',
      url: 'https://hitrustalliance.net/advisories/haa-2026-001',
      primary: true,
    },
    {
      label: 'HITRUST, HAA 2026-004: Report Center release',
      url: 'https://hitrustalliance.net/advisories/haa-2026-004-hitrust-report-center-release',
      primary: true,
    },
    {
      label: 'HITRUST, AI Security Assessment help: requirement counts and validity',
      url: 'https://hitrustalliance.net/help/ai-sec-assessment',
      primary: true,
    },
    {
      label: 'HHS, 2013 Omnibus Rule preamble declining to establish or endorse a HIPAA certification (78 FR 5602)',
      url: 'https://www.federalregister.gov/documents/full_text/text/2013/01/25/2013-01073.txt',
      primary: true,
    },
    {
      label: 'ComplyJet, HITRUST certification cost breakdown (MyCSF and report fees)',
      url: 'https://www.complyjet.com/blog/hitrust-certification-cost',
      primary: false,
    },
    {
      label: 'AccountableHQ, HITRUST certification cost in 2026',
      url: 'https://www.accountablehq.com/post/hitrust-certification-cost-in-2026-price-ranges-key-factors-and-how-to-budget',
      primary: false,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'HITRUST checklist and costs for SaaS: e1, i1 and r2',
    description:
      'What HITRUST CSF v11.9 requires, how e1, i1 and r2 differ in cost and controls, the 90-day incubation rule, and why it is not HIPAA compliance. Free guide.',
  },
};

export default hitrust;
