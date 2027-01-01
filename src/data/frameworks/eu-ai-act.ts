import type { Framework } from '../types';

const euAiAct: Framework = {
  slug: 'eu-ai-act',
  section: 'sector',
  designation: 'EU AI Act',
  fullName: 'Regulation (EU) 2024/1689 laying down harmonised rules on artificial intelligence',
  aka: ['AI Act', 'Regulation 2024/1689', 'Artificial Intelligence Act', 'Digital Omnibus on AI'],

  condition:
    'You ship an AI feature in the EU, or its output is used there. Most B2B SaaS owes Article 50 transparency and AI literacy now; HR features turn high risk on 2 December 2027.',
  notFor:
    'Products with no AI feature. A third-party model behind an API still counts: if you ship the feature under your name, you are its provider.',

  spec: [
    {
      key: 'instrument',
      value: 'Directly applicable law',
      note: 'A regulation, phased in from February 2025 to August 2028.',
    },
    {
      key: 'binds',
      value: 'Statute',
      note: 'Applies where your AI is sold or its output used in the EU, wherever you are based.',
    },
    {
      key: 'issuer',
      value: 'AI Office and national authorities',
      note: 'Enforcement powers, including fines on general-purpose model providers, apply since 2 August 2026.',
    },
    {
      key: 'certifiable',
      value: 'Only for high risk',
      note: 'High-risk systems need conformity assessment and CE marking. Nothing else is certifiable.',
    },
    { key: 'renewal', value: 'Continuous' },
    {
      key: 'timeToFirst',
      value: '2 to 8 weeks',
      note: 'Outside Annex III: inventory, role and tier, transparency changes, literacy records.',
    },
    {
      key: 'externalCost',
      value: '$0 to $20k',
      note: 'Counsel on role and risk tier. A high-risk feature changes this entirely.',
    },
    {
      key: 'internalEffort',
      value: '25 to 85 hours',
      note: 'Outside Annex III. High-risk providers should expect ten times more.',
    },
    {
      key: 'exposure',
      value: 'Up to 7% of turnover',
      note: 'For prohibited practices, or 35 million euro if higher. Most other breaches: 3% or 15 million euro. For SMEs and startups, the lower of the two is the cap (Art. 99(6)).',
    },
  ],

  whatItIs: [
    'The Act regulates AI by risk tier. Prohibited practices are banned. High-risk systems need risk management, data governance, documentation, logging, human oversight and conformity assessment. Limited-risk systems owe transparency. The rest is unregulated. General-purpose AI models have their own track.',
    'Duties follow your role. You are the provider of any AI feature you build and sell under your name, even on a third-party model; your customers are its deployers. You provide a general-purpose model only if you release one, or modify one with over a third of its training compute.',
    'The Digital Omnibus on AI, Regulation (EU) 2026/1744, moved the high-risk rules to 2 December 2027 (Annex III) and 2 August 2028 (Annex I). Article 50 transparency kept its 2 August 2026 start.',
  ],

  milestones: [
    { date: '2025-02-02', label: 'Prohibitions and AI literacy apply' },
    { date: '2025-08-02', label: 'General-purpose AI model duties apply' },
    { date: '2026-07-27', label: 'Digital Omnibus on AI in force' },
    { date: '2026-08-02', label: 'Article 50 transparency and enforcement begin' },
    { date: '2026-12-02', label: 'Nudification ban; marking due for older systems' },
    { date: '2027-12-02', label: 'Annex III high-risk rules apply' },
    { date: '2028-08-02', label: 'Annex I high-risk rules apply' },
  ],

  schedule: {
    goal: 'Transparency and literacy in place',
    phases: [
      { label: 'Inventory and classification', weeks: [1, 3], procedure: 'ai-inventory' },
      { label: 'Transparency changes', weeks: [1, 5], procedure: 'live-now' },
      { label: 'AI literacy records', weeks: [1, 2], alongside: true, procedure: 'live-now' },
    ],
  },

  applicability: {
    body: [
      'Ask two questions per AI feature: is it prohibited or on the closed Annex III high-risk list, and are you its provider or deployer? Productivity, analytics, CRM and developer tools are not on Annex III. HR features usually are.',
    ],
    triggers: [
      'You ship recruitment, CV screening, performance evaluation, task allocation, or promotion and termination features.',
      'Your product does biometric identification or categorisation, or emotion recognition.',
      'You serve education, critical infrastructure, credit scoring, life or health insurance pricing, other essential services, law enforcement, migration or justice.',
      'You rebrand or substantially modify a high-risk system someone else placed on the market.',
      'You repurpose a system so that it becomes high risk.',
    ],
    exemptions: [
      'Non-EU companies whose AI is not sold in the EU and whose output is not used there.',
      'AI systems released under free and open-source licences, unless high risk, prohibited, or covered by Article 50.',
      'AI developed and used solely for scientific research and development.',
    ],
  },

  memoryItems: [
    'If you ship an AI feature under your name, you are its provider, even on a third-party model.',
    'Article 50 applies now: disclose AI interaction and mark generated output machine-readably. Pre-August 2026 systems must mark by 2 December 2026.',
    'Article 4 AI literacy has applied since February 2025: train staff who build or run AI, and keep records.',
    'Annex III is a closed list. Off it, you are not high risk, whatever a questionnaire implies.',
  ],

  procedures: [
    {
      id: 'ai-inventory',
      title: 'Inventory and classification',
      items: [
        {
          id: 'ai-systems',
          item: 'AI system inventory',
          response: 'Complete',
          detail:
            'Every feature that uses a model, including vendor components. Buyers ask for it regardless of scope.',
        },
        {
          id: 'role',
          item: 'Provider or deployer, per system',
          response: 'Determined',
          cite: 'Arts. 3, 25',
          severity: 'warning',
          detail:
            'You provide what you build and sell under your name, and deploy vendor tools you use. You also become provider of a high-risk system you rebrand, substantially modify, or repurpose into high risk.',
        },
        {
          id: 'risk-tier',
          item: 'Risk tier, per system',
          response: 'Classified',
          cite: 'Art. 5, Art. 6, Annexes I and III',
          detail:
            'Prohibited, high risk, limited risk, or minimal. Record the reasoning.',
        },
        {
          id: 'prohibited-check',
          item: 'Prohibited practices ruled out',
          response: 'Confirmed',
          cite: 'Art. 5',
          detail:
            'Since 2 February 2025, bans include manipulation, social scoring, untargeted facial scraping, and emotion recognition at work or school. From 2 December 2026, media generators need safeguards that reliably prevent sexual deepfakes of real people and child abuse material.',
        },
      ],
    },
    {
      id: 'live-now',
      title: 'What applies today',
      items: [
        {
          id: 'literacy',
          item: 'AI literacy',
          response: 'In place since Feb 2025',
          cite: 'Art. 4',
          detail:
            'Train staff who build or run AI. Since 27 July 2026 no set level is required. Record who was trained and when.',
        },
        {
          id: 'chatbot-disclosure',
          item: 'Interactive AI disclosed',
          response: 'Implemented',
          cite: 'Art. 50(1)',
          severity: 'warning',
          detail:
            'Tell users they are dealing with AI by their first interaction, unless obvious. In practice, a visible statement on chat and assistant surfaces.',
        },
        {
          id: 'content-marking',
          item: 'Generated content marked and labelled',
          response: 'Implemented',
          cite: 'Art. 50(2), 50(4)',
          severity: 'warning',
          detail:
            'Providers mark synthetic audio, image, video and text in a machine-readable, detectable format; systems on the market before 2 August 2026 have until 2 December 2026. Deployers label deepfakes. The Commission\'s code of practice is one accepted route.',
        },
      ],
    },
    {
      id: 'high-risk-prep',
      title: 'If you are high risk, or will be',
      intro: 'Applies from 2 December 2027 for Annex III systems.',
      items: [
        {
          id: 'risk-mgmt',
          item: 'Risk management system',
          response: 'Established',
          cite: 'Art. 9',
          detail: 'Across the whole lifecycle, not a one-off assessment.',
        },
        {
          id: 'data-governance',
          item: 'Data and data governance',
          response: 'Documented',
          cite: 'Art. 10',
          detail: 'Training, validation and test data examined for relevance, representativeness and bias.',
        },
        {
          id: 'tech-docs',
          item: 'Technical documentation',
          response: 'Maintained',
          cite: 'Art. 11',
          detail: 'SMEs and small mid-caps may use a simplified form.',
        },
        {
          id: 'logging',
          item: 'Automatic logging',
          response: 'Enabled',
          cite: 'Art. 12',
          detail: 'Records over the system lifetime, enough to trace how a result was produced.',
        },
        {
          id: 'human-oversight',
          item: 'Human oversight designed in',
          response: 'Implemented',
          cite: 'Art. 14',
          detail: 'A person who understands the output and can override it.',
        },
        {
          id: 'conformity',
          item: 'Conformity assessment and CE marking',
          response: 'Before market placement',
          cite: 'Arts. 43, 48',
          severity: 'caution',
          detail:
            'A formal process with lead time, and the largest cost in the Act. Since 14 October 2026, meeting EN 18286:2026 presumes conformity for the Article 17 quality management system. No other harmonised standard is cited yet.',
        },
      ],
    },
  ],

  nonNormal: [
    {
      id: 'ai-serious-incident',
      title: 'A serious incident or malfunction',
      intro: 'For providers and deployers of high-risk systems, once high-risk rules apply.',
      items: [
        {
          id: 'ai-incident-assess',
          item: 'Whether it is a serious incident',
          response: 'Assessed',
          cite: 'Art. 3(49)',
          detail:
            'Death or serious harm to health, serious and irreversible disruption of critical infrastructure, breach of EU fundamental-rights law, or serious harm to property or the environment.',
        },
        {
          id: 'ai-incident-report',
          item: 'Serious incident reported',
          response: 'Immediately, 15 days at most',
          cite: 'Arts. 26(5), 73',
          severity: 'warning',
          detail:
            'As provider, tell the market surveillance authority as soon as a causal link is established or reasonably likely, and within 15 days of awareness. Two days for a widespread infringement or critical infrastructure disruption; ten days after a death. An incomplete first report is allowed. As deployer, immediately tell the provider first, then the importer or distributor and the authority. If you cannot reach the provider, its deadlines apply to you.',
        },
        {
          id: 'ai-incident-corrective',
          item: 'Corrective action',
          response: 'Taken',
          cite: 'Arts. 20(1), 73(6)',
          detail:
            'Tell the authority before you change the system in a way that could affect finding the cause. Withdraw, disable or recall a non-conforming system and inform deployers.',
        },
        {
          id: 'ai-incident-record',
          item: 'Logs preserved',
          response: 'Retained',
          cite: 'Arts. 19(1), 26(6)',
          detail:
            'The automatic logs are your evidence of what the system did. Provider and deployer each keep the logs they control for at least six months, unless another law, such as data protection law, sets a different period.',
        },
      ],
    },
  ],

  cost: {
    body: [
      'Outside Annex III the Act is cheap: an inventory, a role and tier record per feature, literacy records and transparency changes. The same documents answer buyer questionnaires.',
      'High-risk providers face conformity assessment and a quality management system. No reliable published cost figures exist for that path yet.',
    ],
    lines: [
      { label: 'AI inventory and classification', value: '10 to 30 hrs' },
      { label: 'Role and tier review, with counsel', value: '$0 to $15k' },
      { label: 'Transparency implementation', value: '10 to 40 hrs', note: 'Disclosure surfaces plus machine-readable marking.' },
      { label: 'AI literacy training and records', value: '5 to 15 hrs' },
      { label: 'High-risk conformity assessment', value: 'Not estimated', note: 'Get quotes.' },
    ],
  },

  commonFailures: [
    {
      title: 'Planning against the old high-risk dates',
      body: 'Teams still plan for an August 2026 high-risk deadline that no longer exists, or treat December 2027 as ample time for conformity assessment.',
    },
    {
      title: 'Calling yourself a deployer of your own feature',
      body: 'For most features, being provider adds only Article 50 duties. For an HR feature it means the full high-risk load, whoever built the model.',
    },
    {
      title: 'Missing the HR module',
      body: 'Companies sure they are outside Annex III often have a recruitment or performance feature inside it. Classify per feature.',
    },
    {
      title: 'Treating Article 50 as a policy change',
      body: 'Machine-readable marking is engineering work with a deadline. A sentence in your terms does not satisfy it.',
    },
    {
      title: 'Confusing this with GDPR',
      body: 'Personal data in prompts is still a GDPR question. Controls for one law do not answer the other.',
    },
  ],

  sources: [
    {
      label: 'Regulation (EU) 2024/1689, the AI Act',
      url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
      primary: true,
    },
    {
      label: 'Regulation (EU) 2026/1744, the Digital Omnibus on AI',
      url: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj',
      primary: true,
    },
    {
      label: 'Commission Implementing Decision (EU) 2026/2274, harmonised standard EN 18286:2026 (14 October 2026)',
      url: 'https://eur-lex.europa.eu/eli/dec_impl/2026/2274/oj',
      primary: true,
    },
    {
      label: 'European Commission, AI Act policy page and application timeline',
      url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
      primary: true,
    },
    {
      label: 'European Commission, enforcement and transparency requirements from 2 August 2026',
      url: 'https://digital-strategy.ec.europa.eu/en/news/commission-starts-enforcing-ai-act-rules-and-new-transparency-requirements-2-august',
      primary: true,
    },
    {
      label: 'European Commission, quick facts on the Article 50 transparency rules',
      url: 'https://digital-strategy.ec.europa.eu/en/factpages/quick-facts-transparency-rules-ai-systems',
      primary: true,
    },
    {
      label: 'European Commission, Code of Practice on transparency of AI-generated content',
      url: 'https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content',
      primary: true,
    },
    {
      label: 'European Commission, guidelines on obligations for general-purpose AI providers',
      url: 'https://digital-strategy.ec.europa.eu/en/faqs/guidelines-obligations-general-purpose-ai-providers',
      primary: true,
    },
  ],

  reviewed: '2027-01-01',

  seo: {
    title: 'EU AI Act checklist for SaaS: free Excel and CSV',
    description:
      'What the EU AI Act requires of B2B SaaS: provider or deployer, Article 50 transparency now, and high-risk rules from December 2027 after the Omnibus. Free.',
  },
};

export default euAiAct;
