import type { Framework } from '../types';

const nistCsf: Framework = {
  slug: 'nist-csf',
  section: 'framework',
  designation: 'NIST CSF 2.0',
  fullName: 'NIST Cybersecurity Framework 2.0, NIST CSWP 29',
  aka: ['NIST CSF', 'Cybersecurity Framework', 'CSF 2.0'],

  condition:
    'You run two or more of the frameworks on this site and want one structure beneath them, so each control is written once and mapped to everything that demands it.',
  notFor: 'You need something to show a buyer. NIST certifies nobody and there is no auditor; get SOC 2 or ISO 27001.',

  spec: [
    { key: 'instrument', value: 'Voluntary framework', note: 'A taxonomy of security outcomes, not a control set.' },
    { key: 'binds', value: 'Nothing', note: 'Only if a contract or an insurer names it.' },
    { key: 'issuer', value: 'NIST', note: 'The US National Institute of Standards and Technology.' },
    {
      key: 'certifiable',
      value: 'Not by NIST',
      note: 'HITRUST sells a private CSF 2.0 certification report as an add-on to its r2 assessment.',
    },
    { key: 'renewal', value: 'None', note: 'Revisit your profile when the business changes.' },
    { key: 'timeToFirst', value: '2 to 6 weeks', note: 'To a current profile, a target profile and a prioritised gap list.' },
    { key: 'externalCost', value: '$0 to $50k', note: 'The framework is free. Consulting is optional.' },
    {
      key: 'internalEffort',
      value: '50 to 140 hours',
      note: 'One person who knows the estate, plus interviews. Less if your SOC 2 evidence is current.',
    },
    { key: 'exposure', value: 'None', note: 'No regulator and no fine. Skipping it costs duplicated work.' },
  ],

  whatItIs: [
    'CSF 2.0, published by NIST on 26 February 2024 and still the current version, is a taxonomy of security outcomes. It says what good looks like and does not prescribe how to get there. It has 6 functions, 22 categories and 106 subcategories: GOVERN, IDENTIFY, PROTECT, DETECT, RESPOND and RECOVER.',
    'GOVERN is new in 2.0 and sits at the centre because it informs how you implement the other five. Version 2.0 also dropped critical infrastructure from the title: it is written for organisations of every size and sector.',
    'For a SaaS company the value is the Informative References: mappings from each subcategory to other standards, hosted by NIST and updated outside the PDF (Quick-Start Guide SP 1347, final August 2026). Map a control once and the same evidence answers SOC 2, ISO 27001, SP 800-53 and HIPAA. NIST hosts the SP 800-53 and ISO 27001 mappings; you write the rest.',
  ],

  milestones: [
    { date: '2014-02-12', label: 'CSF 1.0 published' },
    { date: '2018-04-16', label: 'CSF 1.1 published' },
    { date: '2024-02-26', label: 'CSF 2.0 published, GOVERN added' },
    { date: '2025-12-16', label: 'Cyber AI Profile preliminary draft' },
    { date: '2026-08-25', label: 'Informative References Quick-Start Guide final' },
    { date: '2026-10-15', label: 'Comments close on AI Quick-Start Guide draft' },
  ],

  schedule: {
    goal: 'Profiles and gap list done',
    phases: [
      { label: 'Scope and current profile', weeks: [1, 3], procedure: 'csf-scope' },
      { label: 'Target profile and gap list', weeks: [1, 3], procedure: 'csf-use' },
      { label: 'Crosswalk to other frameworks', weeks: [1, 2], alongside: true },
    ],
  },

  applicability: {
    body: [
      'Nothing makes CSF mandatory, so the question is whether it earns its keep. With one framework it rarely does. With several it does: hold SOC 2, get asked for ISO 27001, then HIPAA, and you map one control set instead of running three.',
      'Contracts, insurers and some vendor programmes name it, and community profiles build on it, such as the draft Cyber AI Profile (NIST IR 8596). If a contract names it, adoption is quick because there is nothing to pass.',
    ],
    triggers: [
      'You run or plan two or more of the other frameworks on this site.',
      'A contract, an insurer or a vendor questionnaire names NIST CSF.',
      'You want to report security posture to a board without tying it to one auditor.',
      'You are preparing for SOC 2 or ISO 27001 and want a structure for the work.',
    ],
    exemptions: ['You run exactly one framework, so there is nothing to map yet.'],
  },

  memoryItems: [
    'Unless a contract or an insurer names it, nobody will ask for CSF. Adopt it to stop duplicating work across the frameworks people do ask for.',
    'GOVERN is new in 2.0 and puts supply chain risk at GV.SC.',
    'Build the crosswalk from NIST’s live Informative References, not a copied table.',
    'Tiers rate governance rigour. Never report a Tier as a security grade.',
  ],

  procedures: [
    {
      id: 'csf-scope',
      title: 'Scope and current profile',
      items: [
        {
          id: 'csf-scope-set',
          item: 'Scope of the profile',
          response: 'Defined',
          cite: 'CSWP 29, 3.1, step 1',
          detail: 'Which systems, products and business units. One profile for the whole company is normal at small scale.',
        },
        {
          id: 'csf-current',
          item: 'Current Organizational Profile',
          response: 'Documented',
          cite: 'CSWP 29, 3.1, step 3',
          detail:
            'What you do today against each relevant subcategory, rated honestly. NIST’s draft AI Quick-Start Guide (SP 1353) offers prompts for a first draft; review every AI mapping by hand.',
        },
        {
          id: 'csf-evidence-reuse',
          item: 'Existing evidence mapped in',
          response: 'Reused',
          cite: 'CSWP 29, 3.1, step 2',
          detail: 'If you hold SOC 2 or ISO 27001, build most of the current profile from evidence you already keep.',
        },
      ],
    },
    {
      id: 'csf-functions',
      title: 'The six functions',
      items: [
        {
          id: 'csf-govern',
          item: 'GOVERN',
          response: 'Established',
          cite: 'GV',
          detail:
            'Risk strategy, expectations and policy are set, communicated and monitored. Covers context, risk strategy, roles, policy, oversight and supply chain (GV.SC).',
        },
        {
          id: 'csf-identify',
          item: 'IDENTIFY',
          response: 'Understood',
          cite: 'ID',
          detail: 'Current risks are understood: asset inventory, risk assessment, improvement. Most companies find their asset inventory is not real.',
        },
        {
          id: 'csf-protect',
          item: 'PROTECT',
          response: 'In use',
          cite: 'PR',
          detail: 'Safeguards are in use: identity and access, awareness and training, data security, platform security, technology resilience.',
        },
        {
          id: 'csf-detect',
          item: 'DETECT',
          response: 'Operating',
          cite: 'DE',
          detail:
            'Possible attacks are found and analysed: continuous monitoring, adverse event analysis. Often weakest at small companies, where logs exist and nobody analyses them.',
        },
        {
          id: 'csf-respond',
          item: 'RESPOND',
          response: 'Exercised',
          cite: 'RS',
          detail: 'Detected incidents are acted on: incident management, analysis, reporting, communication, mitigation.',
        },
        {
          id: 'csf-recover',
          item: 'RECOVER',
          response: 'Tested',
          cite: 'RC',
          detail: 'Affected assets and operations are restored: recovery plan execution and communication. Test the plan before you need it.',
        },
      ],
    },
    {
      id: 'csf-use',
      title: 'Making it useful',
      items: [
        {
          id: 'csf-target',
          item: 'Target Organizational Profile',
          response: 'Agreed',
          cite: 'CSWP 29, 3.1, step 3',
          severity: 'warning',
          detail:
            'Where you intend to be, set by risk appetite and commercial obligations. Do not set every subcategory to the maximum.',
        },
        {
          id: 'csf-gap',
          item: 'Gap analysis and prioritised action plan',
          response: 'Produced',
          cite: 'CSWP 29, 3.1, step 4',
          detail: 'The prioritised difference between the current and target profiles.',
        },
        {
          id: 'csf-tiers',
          item: 'Tiers applied to the profile',
          response: 'If useful',
          cite: 'CSWP 29, 3.2',
          detail: 'Optional. Tiers 1 to 4 (Partial, Risk Informed, Repeatable, Adaptive) rate the rigour of your risk governance and management.',
        },
        {
          id: 'csf-crosswalk',
          item: 'Crosswalk to your other frameworks',
          response: 'Built',
          cite: 'CSWP 29, 4',
          severity: 'caution',
          detail:
            'Map each control to its subcategory, then to the SOC 2, ISO 27001 and HIPAA requirements that rely on it. NIST hosts mappings to SP 800-53, ISO/IEC 27001:2022 and others, but does not test the correctness of ones it did not write.',
        },
        {
          id: 'csf-supply-chain',
          item: 'Supply chain risk under GV.SC',
          response: 'Addressed',
          cite: 'GV.SC',
          detail: 'Vendor risk is a governance outcome in 2.0. The same work covers vendor management in SOC 2, ISO 27001 and DORA contract terms.',
        },
        {
          id: 'csf-review',
          item: 'Profile reviewed on change',
          response: 'Scheduled',
          cite: 'CSWP 29, 3.1, step 5',
          detail: 'No mandated cycle. Revisit when the business, the estate or the threats change, and at least yearly.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'csf-incident',
      title: 'An incident tests the profile',
      items: [
        {
          id: 'csf-inc-respond',
          item: 'The RESPOND outcomes you claimed',
          response: 'Actually performed',
          cite: 'RS',
          detail: 'Compare what happened with what your current profile said, while it is fresh.',
        },
        {
          id: 'csf-inc-recover',
          item: 'The RECOVER outcomes you claimed',
          response: 'Actually performed',
          cite: 'RC',
          detail: 'Restoration and recovery communication. An untested recovery plan shows here.',
        },
        {
          id: 'csf-inc-profile',
          item: 'Current profile corrected',
          response: 'Updated from evidence',
          cite: 'ID.IM-03; CSWP 29, 3.1, step 5',
          detail: 'Change every rating the incident disproved.',
        },
        {
          id: 'csf-inc-crosswalk',
          item: 'Downstream frameworks notified',
          response: 'Checked',
          cite: 'GV.OC-03, RS.CO-02',
          detail:
            'Use the crosswalk in reverse: find the SOC 2, ISO 27001 and HIPAA obligations tied to the failed control. Each has its own reporting or evidence consequence.',
        },
      ],
    },
    {
      id: 'csf-audit-fail',
      title: 'A mapped control fails another audit',
      intro: 'CSF is not audited, but the controls mapped through it are.',
      items: [
        {
          id: 'csf-fail-trace',
          item: 'Traced back through the crosswalk',
          response: 'Identified',
          detail: 'Find the subcategory the failed control served, then every framework mapped to that control.',
        },
        {
          id: 'csf-fail-fix-once',
          item: 'Fixed once, at the control',
          response: 'Remediated',
          cite: 'ID.IM-01',
          detail: 'Repair the control once instead of patching each framework.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'The framework is free: no licence, no assessor, no fee. Your time is the whole cost. The consulting figure is a market estimate, and most twenty-person companies do not need it.',
    ],
    lines: [
      { label: 'The framework', value: 'Free', note: 'Published by NIST at no cost.' },
      { label: 'Current and target profile', value: '30 to 80 hrs', note: 'Internal. Lower if SOC 2 or ISO 27001 evidence is current.' },
      { label: 'Crosswalk to other frameworks', value: '20 to 60 hrs', note: 'The artefact that produces the saving.' },
      { label: 'Consulting, optional', value: '$15k to $50k', note: 'Market estimate.' },
      {
        label: 'HITRUST CSF 2.0 certification report',
        value: 'r2 add-on',
        note: 'Issued on top of a HITRUST r2 validated assessment. See the HITRUST page.',
      },
      { label: 'Ongoing, per year', value: '10 to 30 hrs', note: 'Profile review and crosswalk upkeep.' },
    ],
  },

  commonFailures: [
    {
      title: 'A current profile with no target and no gap list',
      body: 'The team documents where it stands, circulates a spreadsheet, and nothing changes. The current profile is an input; the prioritised gap list is the deliverable.',
    },
    {
      title: 'Reporting a Tier as a maturity score',
      body: 'Tiers characterise the rigour of risk governance and management practices. Presenting "Tier 3" to a board as a security grade misreads them.',
    },
    {
      title: 'Treating it as a control set',
      body: 'CSF states outcomes, not controls. Teams that implement it subcategory by subcategory invent controls a real standard would have specified. Use it to organise and map.',
    },
    {
      title: 'Using a stale crosswalk',
      body: 'Mappings change outside the PDF. A crosswalk copied from a blog post or an old deck will be wrong, and its accuracy is the whole value.',
    },
  ],

  sources: [
    {
      label: 'NIST Cybersecurity Framework 2.0 (NIST CSWP 29, 26 February 2024)',
      url: 'https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf',
      primary: true,
    },
    {
      label: 'NIST, Cybersecurity Framework home: Quick-Start Guides, profiles and open drafts',
      url: 'https://www.nist.gov/cyberframework',
      primary: true,
    },
    {
      label: 'NIST, CSF 2.0 Informative References and the OLIR catalogue',
      url: 'https://www.nist.gov/cyberframework/informative-references',
      primary: true,
    },
    {
      label: 'NIST SP 1347, Informative References Quick-Start Guide (final, 25 August 2026)',
      url: 'https://csrc.nist.gov/pubs/sp/1347/final',
      primary: true,
    },
    {
      label: 'NIST SP 1353 (draft), Quick-Start Guide for using AI for CSF analysis (August 2026)',
      url: 'https://csrc.nist.gov/pubs/sp/1353/ipd',
      primary: true,
    },
    {
      label: 'NIST IR 8596 (preliminary draft), Cyber AI Profile (16 December 2025)',
      url: 'https://csrc.nist.gov/pubs/ir/8596/iprd',
      primary: true,
    },
    {
      label: 'NIST SP 800-53 Rev 5, Release 5.2.0 (August 2025), the catalogue the References most often map into',
      url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      primary: true,
    },
    {
      label: 'HITRUST advisory HAA 2024-009, the NIST CSF 2.0 certification report',
      url: 'https://hitrustalliance.net/advisories/haa-2024-009',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'NIST CSF 2.0 checklist for SaaS: free Excel and CSV',
    description:
      'What NIST CSF 2.0 is, its 6 functions and 106 subcategories, why NIST certifies nobody, and how to map one control set across SOC 2, ISO 27001 and HIPAA.',
  },
};

export default nistCsf;
