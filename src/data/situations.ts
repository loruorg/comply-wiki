import { bySlug } from './frameworks';
import { specValue } from '@/lib/ranges';
import { capitalise, numberWord } from '@/lib/text';
import type { Html, SpecKey } from './types';

/**
 * Pages at /situations/<slug>: a market or an event, and the frameworks it
 * brings, in the order to do them. Each extends a statement of the scope
 * finder (finder.ts) with what the buyer sends, what to do first and what
 * usually goes wrong. Figures come from the framework files.
 */
export interface Situation {
  slug: string;
  /** Date of the last change to the text, YYYY-MM-DD. Feeds the sitemap only. */
  updated: string;
  /** Short name for links and the hub. */
  name: string;
  h1: string;
  seo: { title: string; description: string };
  answer: Html[];
  /** The frameworks this brings, first one first. */
  stack: { slug: string; when: 'Now' | 'Next' | 'If asked'; why: string }[];
  /** What arrives in the inbox: the reader recognises the situation by it. */
  asks: string[];
  steps: { heading: string; body: Html }[];
  traps: { heading: string; body: Html }[];
  faq: { q: string; a: string }[];
}

const v = (slug: string, key: SpecKey) => {
  const f = bySlug.get(slug);
  if (!f) throw new Error(`situations: no framework ${slug}`);
  return specValue(f, key);
};

export const SITUATIONS: Situation[] = [
  {
    slug: 'first-enterprise-deal',
    updated: '2026-12-30',
    name: 'Your first enterprise deal',
    h1: 'Compliance for your first enterprise deal',
    seo: {
      title: 'Compliance for your first enterprise SaaS deal',
      description:
        'A big prospect wants SOC 2, a DPA and a security questionnaire. What to send this week, what to promise in the contract, and how to count back from the deadline.',
    },
    answer: [
      `You cannot produce a SOC 2 Type 2 report in time for a deal that closes this quarter: the first one takes ${v('soc-2', 'timeToFirst')}. You can still close. Send what is true today, sign a dated commitment for the report, and start the observation window as early as you can.`,
      'Ask the buyer which report it accepts before you hire an auditor. US procurement usually means SOC 2, buyers elsewhere usually mean ISO 27001, and a second audit in year one pays for a document that nobody asked for.',
    ],
    stack: [
      { slug: 'soc-2', when: 'Now', why: 'US enterprise procurement asks for it by name.' },
      { slug: 'iso-27001', when: 'If asked', why: 'The same request from a buyer outside North America.' },
      { slug: 'gdpr', when: 'If asked', why: 'The buyer has staff or users in the EU, so its lawyers send a DPA.' },
    ],
    asks: [
      'A security questionnaire with a deadline.',
      'A clause that makes a SOC 2 Type 2 report a condition of signing or of renewal.',
      'A request for your latest penetration test.',
      'A data processing agreement, with notice hours for incidents.',
    ],
    steps: [
      {
        heading: 'Ask three questions before you promise anything',
        body: 'Which report does the buyer accept? Is a Type 1 or a signed letter enough to sign now, with the Type 2 to follow? What is the date after which the deal is lost? The answers decide whether you need an auditor this month.',
      },
      {
        heading: 'Answer the questionnaire with what exists',
        body: 'Write "in place", "planned by" with a date, or "not in place" for each question. A false yes becomes a contract statement. <a href="/blog/security-questionnaire-without-soc-2">How to answer without a SOC 2 report</a> has the wording.',
      },
      {
        heading: 'Fix the four controls that fail most',
        body: 'Approvals, access reviews, terminations and change management caused over half of all exceptions in one 2024 benchmark. Put every production system behind single sign-on with MFA, block direct pushes to main, and review who has access. You need these for the report and for the questionnaire.',
      },
      {
        heading: 'Sign the auditor, then open the window',
        body: 'Approve and date each policy before the window opens, because approval cannot be backdated. Take the Security category only, and a three-month window if a deal waits on it. The report lands about ten weeks after the window closes.',
      },
    ],
    traps: [
      {
        heading: 'Buying a platform and stopping there',
        body: 'A compliance platform collects evidence. It does not set your scope, write a defensible risk assessment or fix who has production access.',
      },
      {
        heading: 'Promising a date the auditor does not control',
        body: 'Issue times vary, and fifteen percent of reports take more than 100 days after the period ends. Put the start of the window in the contract, and a target month for the report.',
      },
      {
        heading: 'Agreeing to notice hours nobody can meet',
        body: 'The incident clause in the DPA or MSA is often shorter than any law. Check that your on-call team can meet it at night before you sign.',
      },
    ],
    faq: [
      {
        q: 'Can a startup close an enterprise deal without SOC 2?',
        a: 'Often, if the buyer accepts a completed questionnaire, a recent penetration test and a contractual date for the report. Ask for that in writing.',
      },
      {
        q: 'Is a SOC 2 Type 1 worth it as a bridge?',
        a: 'Only if you need something to show months before the Type 2. It costs $6k to $14k in audit fees, covers the design of controls at one date, and does not answer a request for a Type 2.',
      },
      {
        q: 'What does it cost to be ready for enterprise buyers?',
        a: `For a company of about twenty people, a first SOC 2 Type 2 costs ${v('soc-2', 'externalCost')} in cash and ${v('soc-2', 'internalEffort')} of internal time.`,
      },
    ],
  },
  {
    slug: 'healthcare-saas',
    updated: '2026-12-30',
    name: 'Selling to US healthcare',
    h1: 'Compliance for healthcare SaaS',
    seo: {
      title: 'Healthcare SaaS compliance: HIPAA, SOC 2, HITRUST',
      description:
        'A hospital or health plan wants to buy your software. HIPAA binds you on day one, SOC 2 opens the door, HITRUST waits for a contract. The order, cost and traps.',
    },
    answer: [
      'HIPAA binds you as soon as you hold patient data for a US provider, health plan or one of their vendors, even in encrypted storage and even before anyone signs a BAA. SOC 2 is what the buyer\'s security team asks for next. HITRUST is for contracts that name it.',
      'Do them in that order. A HIPAA programme gives you the risk analysis and the BAAs that every healthcare customer checks first. Most of the external cost people attribute to HIPAA is the SOC 2 report and penetration test that customers demand.',
    ],
    stack: [
      { slug: 'hipaa', when: 'Now', why: 'Federal law, from the first patient record you store.' },
      { slug: 'soc-2', when: 'Next', why: 'Healthcare buyers ask for it and HIPAA has no certificate to show.' },
      { slug: 'hitrust', when: 'If asked', why: 'Some health systems and payers write it into the contract, with a tier.' },
    ],
    asks: [
      'A business associate agreement (BAA) to sign, usually on the customer\'s paper.',
      'A request for your latest HIPAA risk analysis or a summary of it.',
      'A SOC 2 Type 2 report or HITRUST certificate.',
      'The list of vendors that can touch protected health information.',
    ],
    steps: [
      {
        heading: 'Map each place patient data can land',
        body: 'The primary database is the easy part. Look in logs, backups, error tracking, analytics, support tickets and staging copies. Remove it where you can: a vendor that holds only properly de-identified data is not a business associate.',
      },
      {
        heading: 'Write the risk analysis and date it',
        body: 'It is the first document the Office for Civil Rights asks for, and the lack of one is the most common finding in its Risk Analysis Initiative. Cover all patient data in the company, then give each risk an owner and a date.',
      },
      {
        heading: 'Get BAAs from your own vendors first',
        body: 'Hosting, error tracking, support desk, analytics, email. Never promise a customer more than your vendors promised you. For cloud hosting, see <a href="/blog/baa-with-aws">whether you need a BAA with AWS</a>.',
      },
      {
        heading: 'Start SOC 2 on the same controls',
        body: 'Access reviews, logging, training, incident response and backups serve both. If a prospect later names HITRUST, the evidence carries over again.',
      },
    ],
    traps: [
      {
        heading: 'Calling the product "HIPAA certified"',
        body: 'HHS endorses no certification. Say that you sign BAAs, and describe the programme.',
      },
      {
        heading: 'Signing "all incidents within 24 hours"',
        body: 'HIPAA counts blocked attempts as security incidents, so each port scan would qualify. Agree a short period for breaches and a periodic summary for unsuccessful attempts.',
      },
      {
        heading: 'Starting HITRUST on speculation',
        body: 'An r2 costs $80k to $250k or more and takes 9 to 18 months from scratch. Wait for a contract that names a tier.',
      },
    ],
    faq: [
      {
        q: 'Does my SaaS need to be HIPAA compliant?',
        a: 'Yes, if it creates, receives, maintains or transmits health information on behalf of a US provider that bills electronically, a health plan, a clearinghouse or one of their vendors. There is no minimum volume.',
      },
      {
        q: 'Is HIPAA enough to sell to hospitals?',
        a: 'Legally it is the requirement. In practice the security team also asks for outside evidence, normally a SOC 2 report, and some buyers ask for HITRUST.',
      },
      {
        q: 'How much does healthcare compliance cost a small SaaS company?',
        a: `In year one, ${v('hipaa', 'externalCost')} in external cost and ${v('hipaa', 'internalEffort')} of internal work for HIPAA, SOC 2 and penetration test included. HITRUST adds ${v('hitrust', 'externalCost')} if a contract requires it.`,
      },
    ],
  },
  {
    slug: 'eu-customers',
    updated: '2027-01-01',
    name: 'Selling to customers in the EU',
    h1: 'Selling SaaS to EU customers',
    seo: {
      title: 'Selling SaaS to EU customers: what you must have ready',
      description:
        'For a US SaaS company with its first European customers: the DPA, transfer documents, EU representative and certificate buyers ask for, in the order to do them.',
    },
    answer: [
      'GDPR applies the day you offer your product to people in the EU or track them there, and a free tier counts. The customer will send a data processing agreement and a transfer questionnaire before it signs. Then its security team asks for a certificate, and in Europe that is ISO 27001 more often than SOC 2.',
      `Build the GDPR baseline first. It takes ${v('gdpr', 'timeToFirst')}, needs no auditor, and answers most of what procurement and legal send.`,
    ],
    stack: [
      { slug: 'gdpr', when: 'Now', why: 'Law. It binds through your marketing site before you have a customer.' },
      { slug: 'iso-27001', when: 'Next', why: 'The certificate that EU and UK buyers and public tenders name.' },
      { slug: 'eu-ai-act', when: 'If asked', why: 'You ship an AI feature that is used in the EU.' },
      { slug: 'iso-27701', when: 'If asked', why: 'A tender asks for a certified privacy management system.' },
    ],
    asks: [
      'A data processing agreement with standard contractual clauses attached.',
      'A transfer impact assessment, or questions about US surveillance law.',
      'Your list of sub-processors with their locations.',
      'An ISO 27001 certificate, or a date for one.',
    ],
    steps: [
      {
        heading: 'Map the data and decide your roles',
        body: 'You are a processor for what customers put in the product, and a controller for your own accounts, marketing and telemetry. The records of processing are the first thing a regulator asks for. There is a <a href="/templates/records-of-processing">template</a> with both kinds of row.',
      },
      {
        heading: 'Prepare one DPA you can defend',
        body: 'It needs the Article 28 terms, a sub-processor list with notice of changes, deletion at the end, and a number of hours for breach notice. Customers commonly ask for 24 or 48 hours. Sign the 2021 standard contractual clauses as well as any Data Privacy Framework certification, because an appeal against the framework is pending.',
      },
      {
        heading: 'Appoint an EU representative',
        body: 'Without an establishment in the EU, you need one in a member state where your users are. It costs $1.5k to $6k a year. The UK needs its own.',
      },
      {
        heading: 'Fix the marketing site',
        body: 'Pixels and analytics wait for consent, and refusing must be as easy as accepting. Regulators can see this from outside, and it is where most enforcement against SaaS companies lands.',
      },
    ],
    traps: [
      {
        heading: 'Calling yourself a processor for everything',
        body: 'Your own marketing, billing and product analytics make you a controller. The privacy notice has to say so.',
      },
      {
        heading: 'Forgetting the UK',
        body: 'EU clauses alone do not cover transfers from the UK. Unless UK adequacy covers the recipient, add the UK Addendum and a transfer risk assessment. If you target the UK, you also need a UK representative.',
      },
      {
        heading: 'Buying a GDPR certificate',
        body: 'None exists that a buyer would recognise as GDPR certification. ISO 27001 shows security, and ISO 27701 shows a privacy management system.',
      },
    ],
    faq: [
      {
        q: 'Does GDPR apply to a US SaaS company with no EU office?',
        a: 'Yes, if it offers the product to people in the EU or monitors them there, for example with analytics or ad pixels on the marketing site. Being reachable from Europe is not enough on its own.',
      },
      {
        q: 'Do I need to host data in the EU?',
        a: 'GDPR does not require it. Transfers to the US need a mechanism such as the standard contractual clauses and a documented assessment. Some customers ask for EU hosting anyway, so ask early.',
      },
      {
        q: 'Do EU customers accept SOC 2?',
        a: 'Some do. ISO 27001 is the more common request in Europe. Ask your first three EU prospects before you pay for either audit.',
      },
    ],
  },
  {
    slug: 'eu-banks',
    updated: '2027-01-01',
    name: 'Selling to EU banks and insurers',
    h1: 'Selling software to EU banks',
    seo: {
      title: 'Selling software to EU banks: DORA terms for vendors',
      description:
        'EU banks and insurers must put DORA terms in your contract: audit rights, incident hours, subcontractors, exit plan. What to build first and what to negotiate.',
    },
    answer: [
      'Since 17 January 2025, EU banks, insurers, investment firms and payment institutions must put DORA terms in each ICT contract. No regulator fines an ordinary vendor for them, but the customer cannot sign without them.',
      `Prepare one annex and the four things behind it: an exit plan with a working export, a subcontractor register, an incident process with a tested window, and an audit response pack. That takes ${v('dora', 'timeToFirst')} and makes every later financial deal faster.`,
    ],
    stack: [
      { slug: 'dora', when: 'Now', why: 'The contract terms arrive with the first financial customer.' },
      { slug: 'iso-27001', when: 'Next', why: 'The evidence a bank\'s due diligence team can file.' },
      { slug: 'gdpr', when: 'Now', why: 'Bank customers are people in the EU, and the DPA comes with the DORA annex.' },
    ],
    asks: [
      'A DORA annex or ICT third-party addendum.',
      'Whether you support a "critical or important function".',
      'Your Legal Entity Identifier and subcontractor chain for the register of information.',
      'Unrestricted audit and access rights, including on-site visits by the regulator.',
    ],
    steps: [
      {
        heading: 'Ask about criticality before you read the annex',
        body: 'The customer decides whether your service supports a critical or important function. A yes brings the stricter Article 30(3) terms: service levels, tested continuity plans, exit plan, and possibly threat-led penetration tests.',
      },
      {
        heading: 'Build the export before you promise the exit',
        body: 'The exit plan is the most common blocker in these negotiations. It needs data returned in a usable format and a transition period in which you keep the service running. Test the export with a real tenant.',
      },
      {
        heading: 'Choose an incident window you can hold',
        body: 'The customer must notify its regulator within 4 hours of classifying an incident as major, and within 24 hours of becoming aware unless it classifies the incident later. It wants your notice well inside that. Test the process outside office hours, then sign the number.',
      },
      {
        heading: 'Put the evidence in one folder',
        body: 'SOC 2 or ISO 27001 report, penetration test summary, architecture and data flow documents, subcontractor list. An audit response pack turns most audit requests into a file transfer.',
      },
    ],
    traps: [
      {
        heading: 'Arguing that DORA does not apply to you',
        body: 'It binds the customer, and the customer has to bind you. Negotiate how a term is met, for example existing reports or pooled audits in place of site visits.',
      },
      {
        heading: 'Changing a subcontractor without notice',
        body: 'The customer can object to material changes behind a critical function, and terminate if you go ahead anyway.',
      },
      {
        heading: 'Giving assistance away for free by accident',
        body: 'Article 30 asks for help during an incident at no additional cost or at a cost agreed in advance. Set the price in the contract.',
      },
    ],
    faq: [
      {
        q: 'Does DORA apply to SaaS vendors?',
        a: 'Through the contract. DORA binds financial entities, and Article 30 makes them put set terms in each ICT contract. Only providers designated as critical are supervised directly.',
      },
      {
        q: 'Does DORA apply to non-EU vendors?',
        a: 'Yes, in the same way. The test is whether the customer is an EU financial entity, and your location does not change its duties.',
      },
      {
        q: 'Which certificate do EU banks accept?',
        a: 'There is no DORA certificate. An ISO 27001 certificate or a SOC 2 Type 2 report supports the due diligence, and the contract terms are still required.',
      },
    ],
  },
  {
    slug: 'us-government',
    updated: '2026-12-30',
    name: 'Selling to the US government',
    h1: 'Selling SaaS to the US government',
    seo: {
      title: 'Selling SaaS to the US government: FedRAMP or GovRAMP',
      description:
        'Federal agencies need FedRAMP, states look to GovRAMP. When a small SaaS company should start, which class to choose, what it costs and what SOC 2 gets you.',
    },
    answer: [
      'A federal agency may not use your cloud service without a FedRAMP Certification. State and local governments use GovRAMP, which has lower tiers that a small company can reach. Find out which one the buyer means before you spend anything.',
      `Do not start FedRAMP without a named agency that has budget. The first step, 20x Class A, takes ${v('fedramp', 'timeToFirst')} from near zero and costs ${v('fedramp', 'externalCost')}, and it starts with a SOC 2 Type II.`,
    ],
    stack: [
      { slug: 'soc-2', when: 'Now', why: 'A Type II from the last 12 months is the usual way into FedRAMP 20x Class A.' },
      { slug: 'fedramp', when: 'Next', why: 'Required for federal agencies, once one intends to buy.' },
      { slug: 'nist-csf', when: 'If asked', why: 'Some contracts name it, and it maps to the same NIST controls.' },
    ],
    asks: [
      'Your FedRAMP status and class, or your Marketplace listing.',
      'A prime contractor asking whether your service is certified before it bids.',
      'A state procurement form that names StateRAMP, GovRAMP or TX-RAMP.',
      'Limits on who on your team may access the system.',
    ],
    steps: [
      {
        heading: 'Confirm the buyer and the class',
        body: 'Ask the agency for the lowest class it accepts. Class A is for non-sensitive use. Most agency deals need Class C, and once an agency uses your Class A service you have 12 months to begin the move up.',
      },
      {
        heading: 'Take 20x, not Rev5',
        body: 'FedRAMP certifies 20x directly, with no agency sponsor. New Rev5 applications close on 11 June 2027, and a new Rev5 start takes 12 to 24 months, so it would miss the date.',
      },
      {
        heading: 'Draw the smallest honest boundary',
        body: 'Each component inside it is assessed and reported on every year. Build on a certified infrastructure provider and inherit its controls.',
      },
      {
        heading: 'Staff the upkeep before you apply',
        body: 'Quarterly reports, an annual independent assessment, and an initial incident report within one hour at Class C for an unrated incident. Upkeep costs $50k to $500k a year.',
      },
    ],
    traps: [
      {
        heading: 'Pursuing it on speculation',
        body: 'Without a buyer it burns a year of engineering, and the certification counts for little outside government procurement.',
      },
      {
        heading: 'Hearing "FedRAMP" when the buyer is a state',
        body: 'GovRAMP starts with a Security Snapshot of 40 controls. A GovRAMP assessment under 12 months old also qualifies you for FedRAMP 20x Class A.',
      },
    ],
    faq: [
      {
        q: 'Can a small company get FedRAMP certified?',
        a: 'Yes, but it needs several full-time roles. The 20x path removed the need for a sponsor, and Class A accepts an existing SOC 2 Type II as the base.',
      },
      {
        q: 'What is the difference between FedRAMP and GovRAMP?',
        a: 'FedRAMP is the federal programme. GovRAMP, formerly StateRAMP, serves state and local governments and has lower tiers: Security Snapshot with 40 controls, Core with 60, Ready with 80.',
      },
      {
        q: 'Is it still called a FedRAMP authorization?',
        a: 'Under the 2026 rules it is a FedRAMP Certification. Agencies still grant their own authority to operate.',
      },
    ],
  },
  {
    slug: 'ai-features',
    updated: '2026-12-30',
    name: 'Shipping an AI feature',
    h1: 'Compliance for AI features in SaaS',
    seo: {
      title: 'AI feature compliance for SaaS: EU AI Act and GDPR',
      description:
        'You added an assistant built on someone else\'s model. What the EU AI Act and GDPR ask for now, what waits until December 2027, and what buyers put in questionnaires.',
    },
    answer: [
      'If the feature is used in the EU, you are its provider under the EU AI Act, even when the model comes from another company. For most B2B products that means three things today: say that it is AI, mark generated content in a machine-readable way, and keep AI literacy records.',
      'One group has far more to do. Features that screen applicants, evaluate staff or allocate tasks are high risk from 2 December 2027. Classify each feature by itself, because one HR module can carry the full load.',
    ],
    stack: [
      { slug: 'eu-ai-act', when: 'Now', why: 'Transparency and literacy duties already apply.' },
      { slug: 'gdpr', when: 'Now', why: 'Prompts, outputs and training data usually contain personal data.' },
      { slug: 'soc-2', when: 'If asked', why: 'Enterprise buyers ask how the model vendor handles their data.' },
    ],
    asks: [
      'Does the vendor train on our data?',
      'Which model providers receive our content, and where?',
      'What is your EU AI Act role and risk class for this feature?',
      'Can we turn it off?',
    ],
    steps: [
      {
        heading: 'List each feature that calls a model',
        body: 'Vendor components included. For each one write the role (provider or deployer), the risk tier and the reason. Buyers ask for this list whether or not the Act applies to you.',
      },
      {
        heading: 'Check the two lists that change everything',
        body: 'Prohibited practices, such as emotion recognition at work, are banned already. Read <a href="/blog/eu-ai-act-prohibited-practices">all eight bans</a> and rule each one out. Annex III is a closed list of high-risk uses. Off it, you are not high risk, whatever a questionnaire implies.',
      },
      {
        heading: 'Ship the disclosure and the marking',
        body: 'Tell users at the first interaction that they are dealing with AI. Mark generated text, images and audio in a detectable format. Systems on the market before 2 August 2026 had until 2 December 2026. A line in your terms does not meet it.',
      },
      {
        heading: 'Put the model vendor through GDPR',
        body: 'Add it to the sub-processor list with a transfer mechanism, set a retention period for prompts, and state in the contract that customer data is not used for training. A processor that trains its own models on customer data becomes a controller for that use.',
      },
    ],
    traps: [
      {
        heading: 'Calling yourself a deployer of your own feature',
        body: 'You sell it under your name, so you are the provider. Your customers are the deployers.',
      },
      {
        heading: 'Planning for the old date',
        body: 'The high-risk rules moved from August 2026 to 2 December 2027 for Annex III. The transparency rules kept their date and apply.',
      },
      {
        heading: 'Treating one assessment as an answer to both laws',
        body: 'The AI Act looks at the system, GDPR at the personal data. One template can hold both sets of questions, but each has to be answered. See <a href="/compare/eu-ai-act-vs-gdpr">the two side by side</a>.',
      },
    ],
    faq: [
      {
        q: 'Does the EU AI Act apply if I only use an API from a model company?',
        a: 'Yes. If you ship the feature under your name, you are the provider of that AI system. The model company has its own duties for the general-purpose model.',
      },
      {
        q: 'What does EU AI Act compliance cost a normal SaaS product?',
        a: `Outside the high-risk list, ${v('eu-ai-act', 'externalCost')} and ${v('eu-ai-act', 'internalEffort')} of work, done in ${v('eu-ai-act', 'timeToFirst')}.`,
      },
      {
        q: 'Do I need ISO 42001 for an AI feature?',
        a: 'No law requires it. It is a voluntary certificate for an AI management system, and this site does not cover it. Wait for a buyer that names it.',
      },
    ],
  },
  {
    slug: 'card-payments',
    updated: '2026-12-30',
    name: 'Taking card payments',
    h1: 'Compliance when you take card payments',
    seo: {
      title: 'PCI compliance for SaaS that takes card payments',
      description:
        'Stripe Checkout, Elements or your own form: your payment integration decides your PCI DSS questionnaire, your cost and your scans. How to stay on the smallest one.',
    },
    answer: [
      'PCI DSS applies to you through your merchant agreement as soon as you accept cards, also when Stripe or another processor holds the card numbers. How you built the payment page decides how much of it applies.',
      'Use a hosted page or redirect if you can. That keeps you on SAQ A, which costs $1k to $5k a year. Card fields that your own page renders move you to SAQ A-EP at $10k to $40k a year, every year.',
    ],
    stack: [
      { slug: 'pci-dss', when: 'Now', why: 'The duty is in your merchant agreement already.' },
      { slug: 'soc-2', when: 'If asked', why: 'Business buyers want a report on the whole service. PCI covers card data only.' },
    ],
    asks: [
      'An email from your processor asking for a completed SAQ.',
      'A customer asking for your Attestation of Compliance, because your product touches its checkout.',
      'A scan report from an Approved Scanning Vendor.',
    ],
    steps: [
      {
        heading: 'Name the integration on every payment page',
        body: 'Hosted page or redirect, provider iframe fields, or fields that your page renders. Check the old pages too: one legacy form changes the questionnaire for the whole channel.',
      },
      {
        heading: 'Separate your two roles',
        body: 'You are a merchant for your own billing. If your product renders, embeds or redirects to a customer\'s payment page, you are also a service provider, and then SAQ A and A-EP are closed to you for that role.',
      },
      {
        heading: 'Run the quarterly scans',
        body: 'Every SAQ A e-commerce merchant needs external scans by an Approved Scanning Vendor, even with payments fully outsourced. This is the item small companies miss.',
      },
      {
        heading: 'Control the scripts on payment pages',
        body: 'An analytics tag or support widget on a checkout page is a script to authorise, integrity-check and justify in writing. The cheapest control is to load nothing there that the payment does not need.',
      },
    ],
    traps: [
      {
        heading: 'Assuming the processor is compliant for you',
        body: 'It is responsible for the card data it holds. Your page, the scripts on it and its scans are yours.',
      },
      {
        heading: 'Choosing the questionnaire first',
        body: 'Eligibility for a short form does not define your scope. Map the card data flow, then agree the form with your acquirer.',
      },
    ],
    faq: [
      {
        q: 'Is my SaaS PCI compliant if I use Stripe?',
        a: 'Not automatically. Stripe covers the card data it holds. You still complete a self-assessment each year, normally SAQ A with Checkout or Elements, and run quarterly external scans.',
      },
      {
        q: 'What happens if I ignore PCI DSS?',
        a: 'No regulator acts, but your acquirer can pass on card brand fines, raise fees, hold reserves or stop your card acceptance.',
      },
      {
        q: 'How fast must I report a card data breach?',
        a: 'Visa requires a report within 3 calendar days of a reasonable suspicion. Your merchant agreement may ask for less, so tell your acquirer at once.',
      },
    ],
  },
  {
    slug: 'us-consumer-traffic',
    updated: '2026-12-31',
    name: 'High traffic from US consumers',
    h1: 'Privacy law for US consumer traffic',
    seo: {
      title: 'CCPA for SaaS with US consumer traffic and ad pixels',
      description:
        'Ad pixels can bring a small company under the CCPA through the 100,000 consumer test. How to count, what opt-out must do, and what enforcement looks at first.',
    },
    answer: [
      'You can fall under the CCPA with little revenue. One threshold is buying, selling or sharing the personal information of 100,000 or more California consumers or households a year, and an ad pixel counts as sharing. A site with heavy California traffic from ads can cross it with a handful of customers.',
      `If you are over a threshold, make the opt-out work before anything else. It is what investigators test from outside. A working baseline takes ${v('ccpa', 'timeToFirst')} and ${v('ccpa', 'externalCost')}.`,
    ],
    stack: [
      { slug: 'ccpa', when: 'Now', why: 'Binds at any one of three thresholds.' },
      { slug: 'gdpr', when: 'If asked', why: 'The same pixels reach visitors in the EU, which counts as monitoring.' },
    ],
    asks: [
      'A deletion or opt-out request from a Californian, sometimes through an agent.',
      'A 30-day notice letter from a law firm after a breach.',
      'An inquiry from the California Privacy Protection Agency or the Attorney General about your trackers.',
    ],
    steps: [
      {
        heading: 'Count consumers, not customers',
        body: 'Count California visitors whose data goes to an ad platform in a year, by person or household. Over 100,000 you are in, and the revenue test does not matter.',
      },
      {
        heading: 'List every tracker and where it sends data',
        body: 'Marketing site, docs, blog, status page, microsites and apps. For each recipient decide: service provider, contractor or third party. Ad platforms are third parties.',
      },
      {
        heading: 'Make opt-out stop the tags',
        body: 'The "Do Not Sell or Share" link and Global Privacy Control must stop pixels and server-side feeds, for the browser and for a known account. Never ask for identity to opt out. Test in a clean browser with the network tab open.',
      },
      {
        heading: 'Give the notices',
        body: 'A notice at collection, a privacy policy updated in the last 12 months, and the same for job applicants and staff.',
      },
    ],
    traps: [
      {
        heading: 'Trusting the consent platform',
        body: 'Todd Snyder was fined after its vendor-run consent tool failed for 40 days. The duty stays with you.',
      },
      {
        heading: 'Verifying people who opt out',
        body: 'Honda, Ford and others were fined for identity checks on opt-outs. Verification is for access, deletion and correction requests only.',
      },
      {
        heading: 'Missing the 2027 and 2028 dates',
        body: 'Risk assessments for processing that began before 2026 are due by 31 December 2027, and the first filings by 1 April 2028. The <a href="/deadlines">dates board</a> has them all.',
      },
    ],
    faq: [
      {
        q: 'Does a Meta pixel count as selling data under the CCPA?',
        a: 'It counts as sharing, which means giving personal information to a third party for cross-context behavioural advertising. No payment is needed, and the opt-out rules are the same.',
      },
      {
        q: 'Do I need a cookie banner in California?',
        a: 'The CCPA requires a notice and a working opt-out, not consent before cookies. Opt-in is needed only to sell or share data of someone you know is under 16.',
      },
      {
        q: 'What are the CCPA thresholds?',
        a: 'Over $28,488,750 in annual revenue, or buying, selling or sharing data of 100,000 or more consumers or households a year, or half of annual revenue from selling or sharing personal information.',
      },
    ],
  },
];

for (const s of SITUATIONS) for (const x of s.stack) v(x.slug, 'instrument');

export const situationPath = (s: Situation): string => `/situations/${s.slug}`;
export const SITUATIONS_HUB = {
  path: '/situations',
  name: 'Start from your situation',
  title: 'SaaS compliance by situation: who asks for what',
  description: `${capitalise(numberWord(SITUATIONS.length))} events that bring compliance work to a SaaS company, from a first enterprise deal to an AI feature, with the frameworks each brings and the order to do them.`,
};
