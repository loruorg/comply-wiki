import { CONTROLS, type SharedControl } from './crosswalk';
import { bySlug } from './frameworks';
import { itemCount, type Framework, type Html, type SpecKey } from './types';
import { specValue } from '@/lib/ranges';

/**
 * Head-to-head pages at /compare/<slug>. A pair gets a page when people search
 * for it and no blog post answers it already. The text says what the nine
 * facts cannot: who asks for each, what the second one adds, which to do
 * first. Figures come from the framework files, so they never drift.
 */
export interface Comparison {
  /** Framework slugs, in the order the page names them. */
  a: string;
  b: string;
  slug: string;
  /** Date of the last change to the text, YYYY-MM-DD. Feeds the sitemap only. */
  updated: string;
  h1: string;
  seo: { title: string; description: string };
  /** The answer, before anything else. */
  answer: Html[];
  parts: { heading: string; body: Html[] }[];
  /** Situations in which one of them is the right first choice. */
  pickA: string[];
  pickB: string[];
  /** Doing both: the order, and what the second one adds. */
  both: Html[];
  faq: { q: string; a: string }[];
}

const fw = (slug: string): Framework => {
  const f = bySlug.get(slug);
  if (!f) throw new Error(`comparisons: no framework ${slug}`);
  return f;
};
const v = (slug: string, key: SpecKey) => specValue(fw(slug), key);
const items = (slug: string) => itemCount(fw(slug));

/** Controls both frameworks cite, in crosswalk order. */
export const sharedControls = (a: string, b: string): SharedControl[] =>
  CONTROLS.filter((c) => [a, b].every((s) => c.maps.some((m) => m.slug === s)));
const shared = (a: string, b: string) => sharedControls(a, b).length;
const cited = (slug: string) => CONTROLS.filter((c) => c.maps.some((m) => m.slug === slug)).length;

export const COMPARISONS: Comparison[] = [
  {
    a: 'soc-2',
    b: 'iso-27001',
    slug: 'soc-2-vs-iso-27001',
    updated: '2026-12-30',
    h1: 'SOC 2 vs ISO 27001',
    seo: {
      title: 'SOC 2 vs ISO 27001: differences, cost and which first',
      description:
        'US buyers ask for a SOC 2 report, most others for an ISO 27001 certificate. Compare cost, time, renewal and the 21 controls that one build covers for both.',
    },
    answer: [
      'Take the one your buyers name. Enterprise procurement in North America asks for a SOC 2 report. Buyers in the EU, the UK and Asia-Pacific, and most public tenders, ask for an ISO 27001 certificate. No law requires either.',
      'SOC 2 is a CPA firm\'s opinion on the controls you chose. ISO 27001 is a certificate that you run a security management system. If your pipeline is split, ISO 27001 first usually works better, because the management system gives a later SOC 2 the governance it needs to last.',
    ],
    parts: [
      {
        heading: 'What the buyer receives',
        body: [
          'A SOC 2 report describes your system, your controls, the auditor\'s tests and the results. The opinion is clean, qualified or adverse, and a clean one can still list exceptions. There is no public registry, so buyers read the report itself, usually under an NDA.',
          'An ISO 27001 certificate is a short document with a scope statement. It shows no test results. A buyer can check an accredited certificate on IAF CertSearch, and reads the scope first: if it leaves out the product they are buying, the certificate does not help you.',
        ],
      },
      {
        heading: 'What the auditor tests',
        body: [
          'SOC 2 is scoped against the Trust Services Criteria. Security is mandatory and has 33 Common Criteria. They set outcomes, you choose the controls, and a Type 2 tests how those controls ran across a period of three months or more.',
          'ISO 27001 tests clauses 4 to 10: scope, risk assessment, treatment, objectives, internal audit, management review and correction. The 93 controls in Annex A are a cross-check on your own risk assessment. A company can implement all 93 and still fail, because the certificate is for the system that chose them.',
        ],
      },
      {
        heading: 'Time, cost and renewal',
        body: [
          `A first SOC 2 Type 2 takes ${v('soc-2', 'timeToFirst')} and ${v('soc-2', 'externalCost')} in cash. A first ISO 27001 certificate takes ${v('iso-27001', 'timeToFirst')} and ${v('iso-27001', 'externalCost')}. ISO needs more of your own time: ${v('iso-27001', 'internalEffort')} against ${v('soc-2', 'internalEffort')}, because no platform writes your risk method, Statement of Applicability, internal audit or management review.`,
          'SOC 2 repeats every year, and buyers expect periods with no gap between them. ISO 27001 runs on a three-year cycle: Stage 1 and Stage 2, a surveillance audit in years one and two, then recertification.',
        ],
      },
    ],
    pickA: [
      'Your prospects are US companies with a vendor security review.',
      'The contract or the questionnaire names SOC 2.',
      'You need something to show in 3 to 6 months: a Type 1 is possible in that time.',
    ],
    pickB: [
      'A tender makes the certificate a condition of bidding.',
      'Most of your pipeline is in the EU, the UK, Asia-Pacific or the public sector.',
      'A buyer wants a certificate it can verify without signing an NDA.',
    ],
    both: [
      `The control work is almost the same: of the ${CONTROLS.length} controls in our crosswalk, SOC 2 cites ${cited('soc-2')}, ISO 27001 cites ${cited('iso-27001')}, and ${shared('soc-2', 'iso-27001')} are common to both. You still pay two audits, because a CPA firm issues one and an accredited certification body the other.`,
      'After SOC 2, ISO 27001 adds a scope statement, a risk method with acceptance criteria, a Statement of Applicability, an internal audit and a management review. After ISO 27001, SOC 2 adds a system description, an observation window and evidence from every week of it.',
    ],
    faq: [
      {
        q: 'Is ISO 27001 harder than SOC 2?',
        a: `It takes more internal work: ${v('iso-27001', 'internalEffort')} against ${v('soc-2', 'internalEffort')} in year one for a company of about twenty people. The cash ranges overlap. SOC 2 is harder to hurry, because a Type 2 needs an observation window of at least three months.`,
      },
      {
        q: 'Will a US buyer accept ISO 27001 in place of SOC 2?',
        a: 'Some do, and it is common outside the United States. The buyer decides, so ask in writing before you commit to an audit.',
      },
      {
        q: 'Does either one require a penetration test?',
        a: 'Neither names one as a requirement. In SOC 2 it is an example in a CC4.1 point of focus, and points of focus are not mandatory. Buyers often ask for a test anyway.',
      },
      {
        q: 'Can you fail SOC 2 or ISO 27001?',
        a: 'A SOC 2 examination always ends in an opinion, which can be qualified or adverse. ISO 27001 certification is withheld until every major nonconformity is closed. If the fix cannot be verified within six months of Stage 2, the certification body must repeat Stage 2.',
      },
    ],
  },
  {
    a: 'gdpr',
    b: 'ccpa',
    slug: 'gdpr-vs-ccpa',
    updated: '2026-12-31',
    h1: 'GDPR vs CCPA',
    seo: {
      title: 'GDPR vs CCPA: who each binds and what differs',
      description:
        'GDPR needs a lawful basis before you process, CCPA lets people opt out after. Compare who is bound, response deadlines, fines and what one build covers.',
    },
    answer: [
      'GDPR binds you when you have an EU establishment, offer your product to people in the EU or monitor them there. It has no size threshold. CCPA binds for-profit companies that do business in California and pass one of three thresholds on revenue or data volume.',
      'The working difference: GDPR asks for a lawful basis before you process anything. CCPA lets you process with notice, and gives people a right to stop the sale or sharing of their data. A SaaS company with EU and Californian traffic often owes both, and a GDPR programme covers most of the CCPA paperwork but not the opt-out.',
    ],
    parts: [
      {
        heading: 'Who is bound',
        body: [
          'GDPR has three routes in: an establishment in the EU, offering goods or services to people there (a free tier counts), or monitoring their behaviour. Analytics, ad pixels and retargeting on a marketing site are monitoring, which is how most US SaaS companies are caught.',
          'CCPA has three thresholds, and one is enough. The first is over $28,488,750 in annual revenue. The second is buying, selling or sharing the data of 100,000 or more consumers or households a year. The third is half of revenue from selling or sharing. Visitors tracked by ad pixels count toward the 100,000, so a busy site can cross it with few customers.',
        ],
      },
      {
        heading: 'Consent, opt-out and trackers',
        body: [
          'Under GDPR you name a lawful basis for each purpose before processing starts. Cookies and pixels also fall under the ePrivacy rules, so they wait for consent.',
          'Under CCPA an ad pixel is a "share" even when nobody pays you. It may fire by default for adults, but you need a link to opt out, and you must honour Global Privacy Control as an opt-out without asking who the visitor is. Sharing the data of someone you know is under 16 needs opt-in.',
        ],
      },
      {
        heading: 'Requests and deadlines',
        body: [
          'GDPR gives one month to answer an access, erasure or correction request, and two more for complex ones if you say so in the first month. CCPA gives 45 days, with one extension of 45, and 15 business days for an opt-out.',
          'A personal data breach has a 72-hour clock to the supervisory authority under GDPR, from awareness. CCPA itself sets no breach clock. A separate California statute does: since 1 January 2026, notify affected residents within 30 calendar days of discovery, and send the Attorney General a sample notice when more than 500 residents are affected.',
        ],
      },
      {
        heading: 'What it costs to get wrong',
        body: [
          'GDPR fines reach 20 million euro or 4% of worldwide group turnover, whichever is higher. CCPA fines are counted per violation: $2,849, or $8,547 if intentional or involving a known minor. Californians can also sue after a breach of certain unencrypted data, for $114 to $855 each per incident.',
        ],
      },
    ],
    pickA: [
      'You have an EU office, EU pricing or EU customers.',
      'Your marketing site runs analytics or pixels that reach people in the EU.',
      'A customer has sent you a data processing agreement to sign.',
    ],
    pickB: [
      'You pass a California threshold and have no EU customers or tracking.',
      'Your traffic is consumer traffic from ads, which counts toward 100,000 fast.',
      'You sell or share data, or you are paid for audience data.',
    ],
    both: [
      `Start with GDPR if both bind you. All ${shared('gdpr', 'ccpa')} of the crosswalk controls that CCPA cites are also GDPR controls: contracts with recipients, retention, requests, the privacy notice and impact assessments.`,
      'Then add what only California asks for: the "Do Not Sell or Share" link, Global Privacy Control, a separate notice at collection, service provider terms with the CCPA wording, and notices for job applicants, staff and business contacts.',
    ],
    faq: [
      {
        q: 'If I comply with GDPR, do I comply with CCPA?',
        a: 'No. GDPR work covers most of the notices, contracts and request handling, but it has no "Do Not Sell or Share" link, no duty to honour Global Privacy Control and no notice at collection in the CCPA form.',
      },
      {
        q: 'What is the difference between CCPA and CPRA?',
        a: 'They are one law. The CPRA amended the CCPA from 1 January 2023. It added the right to correct, sensitive personal information, the concept of sharing for advertising, and a regulator, the California Privacy Protection Agency.',
      },
      {
        q: 'Does CCPA apply to B2B SaaS?',
        a: 'Yes, once you pass a threshold. The exemptions for business contacts and employees expired on 1 January 2023, so B2B contacts have full rights.',
      },
      {
        q: 'Do I need a separate privacy policy for each?',
        a: 'One policy can carry both sets of disclosures. CCPA also wants a notice at or before the point of collection, and an update of the policy at least every 12 months.',
      },
    ],
  },
  {
    a: 'gdpr',
    b: 'hipaa',
    slug: 'gdpr-vs-hipaa',
    updated: '2027-01-01',
    h1: 'GDPR vs HIPAA',
    seo: {
      title: 'GDPR vs HIPAA: differences for a SaaS company',
      description:
        'GDPR covers all personal data of people in the EU. HIPAA covers US health data held for providers and plans. Compare scope, contracts, breach clocks and fines.',
    },
    answer: [
      'GDPR follows the person: it covers any personal data about people in the EU, from an email address to a diagnosis. HIPAA follows the customer: it covers health information that you hold for a US health plan, provider or clearinghouse, or for one of their vendors.',
      'You owe both only when you do both things, for example when a US health-tech product opens to European clinics. Neither one satisfies the other, but the security work and the contract process carry over.',
    ],
    parts: [
      {
        heading: 'Which data, and in what role',
        body: [
          'Under GDPR most SaaS companies hold two roles: processor for the data in customer tenants, and controller for their own accounts, marketing and logs. Health data is a special category that needs an extra legal ground and often a DPIA.',
          'Under HIPAA a SaaS company is almost always a business associate. The test has no volume threshold, and storage alone meets it, even of encrypted data without the key. Health data that consumers type into your own app, with no covered entity behind it, is outside HIPAA, though the FTC Health Breach Notification Rule can apply.',
        ],
      },
      {
        heading: 'The contract you sign',
        body: [
          'GDPR asks for a data processing agreement with the eight Article 28 undertakings. HIPAA asks for a business associate agreement with the terms in 45 CFR 164.504(e) and 164.314(a). A customer that owes both will send you both, and each has to flow down to the vendors that touch the data.',
          'Without the contract you are still bound. Business associates are directly liable to the Office for Civil Rights with or without a BAA.',
        ],
      },
      {
        heading: 'Breach clocks',
        body: [
          'GDPR gives a controller 72 hours from awareness to notify the supervisory authority. A processor has no number in the law, only "without undue delay", so the number sits in the contract.',
          'HIPAA makes a business associate tell the covered entity without unreasonable delay, and at most 60 calendar days after discovery. Discovery includes the day somebody on your team should have known. BAAs commonly shorten that to a period between 24 hours and 15 days.',
        ],
      },
      {
        heading: 'Rights and deletion',
        body: [
          'GDPR gives people a right to erasure, portability and objection, which you must be able to carry out in each system. HIPAA has no general right to erasure for a vendor to fulfil. At the end of a contract you return or destroy the health information if that is feasible, and protect what you keep if not.',
        ],
      },
    ],
    pickA: [
      'You have users, customers or tracked visitors in the EU.',
      'You hold no health data for US healthcare organisations.',
    ],
    pickB: [
      'A US hospital, clinic, health plan or billing company asks you to sign a BAA.',
      'Patient records, claims or eligibility data pass through your product.',
    ],
    both: [
      `${shared('gdpr', 'hipaa')} controls in our crosswalk serve both, including the risk assessment, encryption, processor contracts, breach clocks, backups and the continuity plan. Build those once, to the stricter wording.`,
      'HIPAA then adds a written risk analysis of all health data, activity review of logs, unique user IDs, training and a reason on file for each addressable item you skip. GDPR adds records of processing, a lawful basis per purpose, rights handling, transfer mechanisms and, without an EU establishment, a representative.',
    ],
    faq: [
      {
        q: 'Does GDPR replace HIPAA for EU patients?',
        a: 'They apply on separate tests. A US product that stores records for a US clinic is under HIPAA wherever the patient is from. If you offer the service to people in the EU, GDPR applies to their data as well.',
      },
      {
        q: 'Is there a certificate for GDPR or HIPAA?',
        a: 'No. HHS endorses no HIPAA certification, and GDPR certification schemes under Article 42 are marginal. Healthcare buyers often ask for HITRUST or SOC 2 as evidence.',
      },
      {
        q: 'Does encryption remove the duty to notify a breach?',
        a: 'Often. Health information encrypted to HHS guidance is not "unsecured", so its loss is not a notifiable HIPAA breach. Under GDPR, encryption can remove the duty to tell individuals, and a breach that is unlikely to result in a risk need not be notified to the authority.',
      },
    ],
  },
  {
    a: 'eu-ai-act',
    b: 'gdpr',
    slug: 'eu-ai-act-vs-gdpr',
    updated: '2026-12-30',
    h1: 'EU AI Act vs GDPR',
    seo: {
      title: 'EU AI Act vs GDPR: what each asks of a SaaS company',
      description:
        'The AI Act regulates the system by risk tier, GDPR regulates the personal data in it. See where they overlap, which dates apply, and what to do for one AI feature.',
    },
    answer: [
      'GDPR regulates personal data. The EU AI Act regulates AI systems, by risk tier and by your role, whether or not they touch personal data. An AI feature that reads customer records in the EU owes both, and controls written for one do not answer the other.',
      'For most B2B SaaS the AI Act part is small today: tell users they are dealing with AI, mark generated content, and keep AI literacy records. The GDPR part of the same feature is larger, because prompts and outputs usually contain personal data.',
    ],
    parts: [
      {
        heading: 'What triggers each',
        body: [
          'GDPR starts with a person in the EU whose data you process, or an EU establishment. The AI Act starts with an AI system that is sold in the EU or whose output is used there, wherever you are based.',
          'Using a third-party model behind an API does not move the duty. If you ship the feature under your own name you are its provider under the AI Act, and your customers are its deployers. Under GDPR the model vendor is normally your sub-processor.',
        ],
      },
      {
        heading: 'Tiers against principles',
        body: [
          'The AI Act bans some practices, puts heavy duties on a closed list of high-risk uses in Annex III, asks for transparency on chatbots and generated content, and leaves the rest alone. HR features such as CV screening and performance evaluation are on the list.',
          'GDPR has no tiers. Lawful basis, minimisation, retention and rights apply to all processing. A DPIA is mandatory when automated evaluation has legal or similar effects on people.',
        ],
      },
      {
        heading: 'Dates and fines',
        body: [
          'GDPR has applied in full since 25 May 2018. The AI Act arrives in steps: prohibitions and literacy since 2 February 2025, Article 50 transparency since 2 August 2026, Annex III high-risk rules from 2 December 2027.',
          'The AI Act ceiling is 35 million euro or 7% of turnover for prohibited practices, and 15 million euro or 3% for most other breaches. The GDPR ceiling is 20 million euro or 4%. In both, the higher of the two counts, except for SMEs and startups under the AI Act: there it is the lower.',
        ],
      },
      {
        heading: 'One feature, both laws',
        body: [
          'Take an assistant that summarises support tickets. Under the AI Act: inventory entry, role (provider), tier (limited risk), a visible notice, machine-readable marking of the text it generates. Under GDPR: a purpose and lawful basis, the model vendor on the sub-processor list with a transfer mechanism, retention for prompts, and a record of whether anything trains on customer data. A processor that trains its own models on customer data becomes a controller for that.',
        ],
      },
    ],
    pickA: [
      'You ship an AI feature that is used in the EU, with or without personal data.',
      'Your product screens, ranks or evaluates job applicants or staff.',
    ],
    pickB: [
      'You process personal data of people in the EU and have no AI feature.',
      'Your open question is about training data, prompts, retention or transfers.',
    ],
    both: [
      'Do the GDPR work first if it is not in place, because the AI inventory builds on the data map. Then add a role and a risk tier to each AI entry.',
      `The crosswalk has ${shared('eu-ai-act', 'gdpr')} controls in common, impact assessments and incident notification. One assessment template can answer a DPIA and the rights impact questions of the AI Act together. The clocks stay separate: 72 hours for a data breach, 15 days for a serious incident of a high-risk system.`,
    ],
    faq: [
      {
        q: 'Does the EU AI Act replace GDPR for AI systems?',
        a: 'No. Personal data in training sets, prompts and outputs stays under GDPR. The AI Act adds duties on the system itself.',
      },
      {
        q: 'Do I need a DPIA for an AI feature?',
        a: 'When it makes automated evaluations with legal or similar effects on people, uses special category data at large scale, or is on your authority\'s list. Many AI features fall below that. Record why.',
      },
      {
        q: 'Is a chatbot high risk under the AI Act?',
        a: 'A support or product chatbot is normally limited risk: users must be told they are dealing with AI. It becomes high risk only if it is used for something on the Annex III list, such as recruitment decisions.',
      },
    ],
  },
  {
    a: 'hipaa',
    b: 'hitrust',
    slug: 'hipaa-vs-hitrust',
    updated: '2026-12-30',
    h1: 'HIPAA vs HITRUST',
    seo: {
      title: 'HIPAA vs HITRUST: the law and the certificate',
      description:
        'HIPAA is federal law with no certificate. HITRUST is a private certification healthcare buyers ask for. See what each costs, and when you need one or both.',
    },
    answer: [
      'HIPAA is US federal law. It binds you from the moment you hold protected health information for a healthcare organisation, and no certificate exists for it. HITRUST is a private certification that some health systems and payers require in their contracts.',
      'You cannot choose HITRUST in place of HIPAA. HHS has declined to endorse any HIPAA certification and says certified companies can still face enforcement. Do the HIPAA work because the law binds you, and HITRUST only when a contract names it.',
    ],
    parts: [
      {
        heading: 'Why buyers ask for HITRUST',
        body: [
          'A hospital cannot check a vendor\'s HIPAA compliance on a public register, because there is none. HITRUST fills that gap: an authorised external assessor tests you against the HITRUST CSF, HITRUST reviews the work, and the certificate goes to the buyer. An r2 can include HIPAA as a factor.',
          'If you sell into healthcare and nobody has asked for HITRUST yet, do SOC 2 first. Its evidence transfers.',
        ],
      },
      {
        heading: 'What each one asks for',
        body: [
          'HIPAA states what must be true and leaves the method to your risk analysis: safeguards in the Security Rule, limits on use in the Privacy Rule, and breach notification. Some specifications are addressable, which means implement them or write down why an alternative is reasonable.',
          'HITRUST gives fixed requirement statements. An e1 has 44, an i1 has 182, and an r2 is tailored by scoping factors. Every control must operate for 90 days before the assessor tests it, with no partial credit.',
        ],
      },
      {
        heading: 'Cost and time',
        body: [
          `A HIPAA programme takes ${v('hipaa', 'timeToFirst')} and ${v('hipaa', 'internalEffort')} of internal work. Most of the external ${v('hipaa', 'externalCost')} pays for the SOC 2 report and penetration test that customers demand and HIPAA does not require.`,
          `HITRUST runs from ${v('hitrust', 'externalCost')}, with an e1 at the bottom and an r2 at the top, and takes ${v('hitrust', 'timeToFirst')}. An e1 or i1 lasts one year, an r2 two years with an interim assessment.`,
        ],
      },
    ],
    pickA: [
      'You handle health information for a US provider, plan or one of their vendors. You have no choice here.',
      'Customers ask for a BAA and a security questionnaire, and nothing more.',
    ],
    pickB: [
      'A signed or pending contract names HITRUST, and you know the tier.',
      'You keep losing healthcare deals at security review with a SOC 2 report in hand.',
    ],
    both: [
      `HIPAA first, always. ${shared('hipaa', 'hitrust')} of the ${cited('hipaa')} crosswalk controls that HIPAA cites also count toward HITRUST, so the risk analysis, access rules, logging, training, BAAs and incident plan are not repeated.`,
      'HITRUST then asks for what HIPAA leaves open: asset inventory, scheduled access reviews, vulnerability management, change management, secure development and background checks, each documented as well as working.',
    ],
    faq: [
      {
        q: 'Does HITRUST certification make you HIPAA compliant?',
        a: 'No. It is evidence for a buyer. HHS says a certified entity can still face enforcement by the Office for Civil Rights, and the certificate is not a defence.',
      },
      {
        q: 'Is HITRUST required by law?',
        a: 'No. It is owned by a private company and binds you only through a contract that names it.',
      },
      {
        q: 'Which HITRUST tier covers HIPAA?',
        a: 'An r2 can include HIPAA as a scoping factor. Read the contract for the tier first, because an r2 costs several times as much as an e1.',
      },
      {
        q: 'Can I say my product is HIPAA certified?',
        a: 'There is no such certification. State that you sign BAAs and describe your programme, and offer a SOC 2 or HITRUST report as evidence.',
      },
    ],
  },
  {
    a: 'soc-2',
    b: 'pci-dss',
    slug: 'soc-2-vs-pci-dss',
    updated: '2026-12-30',
    h1: 'SOC 2 vs PCI DSS',
    seo: {
      title: 'SOC 2 vs PCI DSS: do you need both?',
      description:
        'SOC 2 answers buyers about your whole service. PCI DSS answers card brands about card data only. Compare scope, evidence and cost, and see which binds you.',
    },
    answer: [
      'They answer different people. SOC 2 is for customers who want to know how you protect their data, and covers the system you put in scope. PCI DSS is for the card brands and your acquirer, and covers card data and the pages where people type it.',
      'If you take card payments, PCI DSS applies through your merchant agreement and you cannot opt out. SOC 2 applies when a customer asks. With a hosted payment page your PCI part may be a short self-assessment, while a SOC 2 is the bigger project.',
    ],
    parts: [
      {
        heading: 'Scope decides the size',
        body: [
          'PCI DSS scope is the cardholder data environment: each system that stores, processes or transmits account data, or can affect its security. Your payment integration sets the rest. Redirect to a hosted page and you validate with SAQ A. Render card fields yourself and you are on SAQ A-EP. Let card data reach your servers and it is SAQ D.',
          'SOC 2 scope is yours to define, and must be defensible. Buyers expect it to cover the product they use.',
        ],
      },
      {
        heading: 'Prescribed controls against chosen ones',
        body: [
          'PCI DSS prescribes. It has 12 requirements with stated frequencies: quarterly external scans by an Approved Scanning Vendor, an annual penetration test, multi-factor authentication for all access to the card environment, an inventory of every script on the payment page.',
          'SOC 2 sets criteria and lets you choose the control. A penetration test is an example in the criteria and is not required.',
        ],
      },
      {
        heading: 'Who signs what',
        body: [
          'For PCI DSS you sign an Attestation of Compliance, based on your own questionnaire or on a report by a Qualified Security Assessor. For SOC 2 a CPA firm signs, always. Neither is a certificate.',
          'Customers ask for your PCI attestation when your product can affect their payment pages. Then you are a service provider, SAQ A and A-EP are closed to you, and the choice is SAQ D for Service Providers or a full report.',
        ],
      },
    ],
    pickA: [
      'Business customers run a security review before they buy.',
      'You bill by invoice or through a merchant of record, so card data never reaches you.',
    ],
    pickB: [
      'You take card payments on your own site.',
      'Your product renders, embeds or redirects to a page where people enter card details.',
      'A customer asks for your Attestation of Compliance.',
    ],
    both: [
      `${shared('soc-2', 'pci-dss')} of the ${CONTROLS.length} crosswalk controls serve both: access, logging, scanning, change management, encryption, training and vendor reviews. If you do both, run the stricter PCI frequency and reuse the evidence for SOC 2.`,
      'PCI DSS adds the card-specific work: the data flow diagram for each payment channel, script inventory and tamper detection on payment pages, and ASV scans. SOC 2 adds the risk assessment, board and governance evidence, backup tests and the observation window.',
    ],
    faq: [
      {
        q: 'Does SOC 2 cover PCI DSS?',
        a: 'No. A SOC 2 report is not accepted as PCI validation. The controls overlap, so the evidence helps, but your acquirer wants an Attestation of Compliance.',
      },
      {
        q: 'If I use Stripe, do I still need PCI DSS?',
        a: 'Yes, at the smallest size. With a hosted page or provider iframe fields you normally complete SAQ A and run quarterly external scans.',
      },
      {
        q: 'Which is more expensive, SOC 2 or PCI DSS?',
        a: `It depends on your payment integration. SAQ A costs $1k to $5k a year. A PCI report by an assessor starts at about $30k. A first SOC 2 Type 2 runs ${v('soc-2', 'externalCost')}.`,
      },
    ],
  },
  {
    a: 'soc-2',
    b: 'gdpr',
    slug: 'soc-2-vs-gdpr',
    updated: '2026-12-30',
    h1: 'SOC 2 vs GDPR',
    seo: {
      title: 'SOC 2 vs GDPR: does one cover the other?',
      description:
        'SOC 2 is a voluntary security report. GDPR is a law on personal data with fines. See what a SOC 2 proves about GDPR, what it leaves out, and what to do first.',
    },
    answer: [
      'A SOC 2 report does not make you GDPR compliant. It shows that security controls ran, which supports one part of GDPR, Article 32. It says nothing about lawful basis, privacy notices, people\'s rights, transfers or the 72-hour clock.',
      'GDPR comes first when it binds you, because it is law and a regulator can act without any customer asking. SOC 2 comes when a buyer makes the report a condition of signing.',
    ],
    parts: [
      {
        heading: 'What a SOC 2 proves to a GDPR customer',
        body: [
          'Your European customers must use only processors with sufficient guarantees, and be able to prove it. A SOC 2 Type 2 report is good evidence for that, next to your data processing agreement. It covers access control, encryption, vendor reviews, backups and incident response over a period.',
          'The customer will still ask for the sub-processor list, the transfer mechanism, the retention periods and the breach notice time. None of those is in a report scoped to Security.',
        ],
      },
      {
        heading: 'The Privacy category in SOC 2',
        body: [
          'SOC 2 has an optional Privacy category with 18 criteria on notice, choice, collection, use, retention and disclosure. It overlaps GDPR work, but the criteria come from the AICPA, and passing them is not a finding on GDPR. For a first report, take Security only. Each extra category adds cost and ways to fail.',
        ],
      },
      {
        heading: 'Who checks, and what happens if you fail',
        body: [
          'Nobody audits GDPR on a schedule. A supervisory authority looks after a complaint or a leak, and your records are the defence. Fines reach 20 million euro or 4% of worldwide turnover.',
          'A CPA firm examines SOC 2 every year. A bad result costs you deals. No regulator is involved.',
        ],
      },
    ],
    pickA: [
      'US enterprise buyers ask for a report, and you have no EU users or tracking.',
      'You already have a working GDPR file, and buyers want proof of the security half.',
    ],
    pickB: [
      'You have EU customers, EU sign-ups or trackers that reach people in the EU.',
      'A European customer has sent a DPA and a transfer questionnaire.',
    ],
    both: [
      `${shared('soc-2', 'gdpr')} crosswalk controls serve both: risk assessment, internal review, encryption, vendor reviews, retention, backups and the continuity plan.`,
      'A practical order for a small team: data map, processor contracts and the breach runbook first (GDPR), then policies, access reviews and logging (SOC 2). Include the DPA promises you made, such as deletion periods and notice hours, in the controls you ask the auditor to test.',
    ],
    faq: [
      {
        q: 'Is SOC 2 required for GDPR?',
        a: 'No. GDPR names no report. Article 32 asks for security appropriate to the risk, and a SOC 2 report is one way to show it.',
      },
      {
        q: 'Do European customers accept SOC 2?',
        a: 'Some do. European buyers more often ask for ISO 27001, and a buyer that wants privacy assurance may name ISO 27701. Ask before you choose the audit.',
      },
      {
        q: 'Does the SOC 2 Privacy category cover GDPR?',
        a: 'It covers related ground with 18 criteria, but it is the AICPA\'s own set. It does not test lawful basis, EU transfers or the appointment of an EU representative.',
      },
    ],
  },
  {
    a: 'soc-2',
    b: 'nist-csf',
    slug: 'soc-2-vs-nist-csf',
    updated: '2026-12-30',
    h1: 'SOC 2 vs NIST CSF 2.0',
    seo: {
      title: 'SOC 2 vs NIST CSF 2.0: report or framework?',
      description:
        'SOC 2 gives buyers a signed report. NIST CSF 2.0 gives you a free structure and nothing to show. When to use each, and how one control set can serve both.',
    },
    answer: [
      'If a buyer is waiting, you need SOC 2. It ends in a report signed by a CPA firm. NIST CSF 2.0 ends in a profile and a gap list that you wrote yourself. NIST certifies nobody, so there is nothing to send.',
      'Use the CSF underneath when you run two or more frameworks. It lets you write each control once and map it to SOC 2, ISO 27001 or HIPAA. With SOC 2 alone it rarely earns its keep.',
    ],
    parts: [
      {
        heading: 'What each one is made of',
        body: [
          'The CSF is a list of outcomes: 6 functions, 22 categories and 106 subcategories, from GOVERN to RECOVER. It says what good looks like and does not say how to get there.',
          'SOC 2 has criteria, 33 of them for Security, and an examiner who tests the controls you picked for each. The difference in practice is evidence. For the CSF you decide what is enough. For SOC 2 the auditor samples it.',
        ],
      },
      {
        heading: 'Effort and cost',
        body: [
          `A CSF profile takes ${v('nist-csf', 'timeToFirst')} and ${v('nist-csf', 'internalEffort')}. The framework is free. A first SOC 2 Type 2 takes ${v('soc-2', 'timeToFirst')} and ${v('soc-2', 'externalCost')}.`,
          'If your SOC 2 evidence is current, most of the CSF profile can be filled from it.',
        ],
      },
      {
        heading: 'Reporting to a board',
        body: [
          'The CSF is the better language for a board, because it names outcomes and is not tied to one auditor. Do not present its Tiers as a grade: they rate how rigorous your risk governance is, not how secure you are.',
        ],
      },
    ],
    pickA: [
      'A contract or a security review asks for a report.',
      'You have one framework to satisfy and a date to meet.',
    ],
    pickB: [
      'You already run SOC 2 and the next framework has arrived.',
      'An insurer, a contract or a questionnaire names NIST CSF.',
      'You want a gap list this month, before you pay an auditor.',
    ],
    both: [
      `${shared('soc-2', 'nist-csf')} crosswalk controls are common to both. Start from the SOC 2 control list, tag each control with its CSF subcategory from NIST's live Informative References, and keep the tag when you add ISO 27001 or HIPAA.`,
      'The CSF then shows what SOC 2 does not ask for by name, such as supply chain governance under GV.SC and an inventory of data under ID.AM.',
    ],
    faq: [
      {
        q: 'Can I send a NIST CSF assessment instead of a SOC 2 report?',
        a: 'You can offer it, but it is your own assessment. A buyer that asked for SOC 2 wants the opinion of an outside firm.',
      },
      {
        q: 'Is NIST CSF mandatory?',
        a: 'Not for private companies. It binds you only if a contract or an insurer names it.',
      },
      {
        q: 'Is there a NIST CSF certification?',
        a: 'NIST offers none. HITRUST sells a private NIST CSF 2.0 certification report as an add-on to its r2 assessment.',
      },
    ],
  },
  {
    a: 'soc-2',
    b: 'fedramp',
    slug: 'soc-2-vs-fedramp',
    updated: '2027-01-01',
    h1: 'SOC 2 vs FedRAMP',
    seo: {
      title: 'SOC 2 vs FedRAMP: what changes for federal buyers',
      description:
        'A SOC 2 Type 2 opens FedRAMP 20x Class A but replaces nothing after it. Compare cost, time and upkeep, and see when a SaaS company should start FedRAMP.',
    },
    answer: [
      'Companies buy on SOC 2. Federal agencies cannot: they may not use a cloud service without a FedRAMP Certification. SOC 2 is still the way in, because a Type II report completed in the last 12 months qualifies you for FedRAMP 20x Class A.',
      `Start FedRAMP only with a named agency that intends to buy. From near zero to Class A takes ${v('fedramp', 'timeToFirst')} and ${v('fedramp', 'externalCost')}, and the reporting never stops.`,
    ],
    parts: [
      {
        heading: 'Private opinion, public listing',
        body: [
          'A SOC 2 report is a private document that you share with each buyer. A FedRAMP Certification is granted by FedRAMP, or on the older Rev5 path through an agency, and is listed in a public Marketplace. Each agency then grants its own authority to operate.',
        ],
      },
      {
        heading: 'Classes, and where SOC 2 fits',
        body: [
          'FedRAMP certifies in Classes A to D. Class A is for entry and non-sensitive use, and needs an existing assessment plus 8 Key Security Indicators. Classes B, C and D loosely match Low, Moderate and High. Most agency deals need Class C.',
          'Once an agency uses your Class A service you have 12 months to begin the move to Class B or higher, so budget for the second step before you take the first. New Rev5 applications close on 11 June 2027.',
        ],
      },
      {
        heading: 'Upkeep',
        body: [
          'SOC 2 repeats once a year. FedRAMP asks for an Ongoing Certification Report every three months and an independent assessment every year. An unrated incident at Class C must be reported within one hour. That needs people on call, which is why most companies that succeed hire for it.',
        ],
      },
    ],
    pickA: [
      'Your buyers are companies, including those that sell to the government.',
      'You are interested in federal sales but no agency has asked.',
    ],
    pickB: [
      'An agency has budget and has asked for your FedRAMP status.',
      'A prime contractor needs a certified service for a federal contract.',
    ],
    both: [
      `SOC 2 comes first on the timeline and in our schedule. ${shared('soc-2', 'fedramp')} of the crosswalk controls serve both, and the FedRAMP cites are NIST SP 800-53 controls, so number your SOC 2 controls with those from the start.`,
      'FedRAMP then adds the boundary definition, a Security Decision Record as text and as JSON, automated checks of Key Security Indicators, and incident reports on a class clock.',
    ],
    faq: [
      {
        q: 'Does SOC 2 count toward FedRAMP?',
        a: 'Yes, for entry. A SOC 2 Type II completed in the last 12 months is one of the assessments that FedRAMP 20x Class A accepts. Class B and above need an assessment by a FedRAMP Recognized assessor.',
      },
      {
        q: 'Do I need FedRAMP to sell to state governments?',
        a: 'Usually not. State and local buyers look to GovRAMP, formerly StateRAMP, and some states run their own programme, such as TX-RAMP in Texas.',
      },
      {
        q: 'Do I need an agency sponsor?',
        a: 'Not on 20x, which FedRAMP certifies directly. The Rev5 path still needs an agency to sponsor you.',
      },
    ],
  },
  {
    a: 'iso-27001',
    b: 'pci-dss',
    slug: 'iso-27001-vs-pci-dss',
    updated: '2026-12-30',
    h1: 'ISO 27001 vs PCI DSS',
    seo: {
      title: 'ISO 27001 vs PCI DSS: overlap and differences',
      description:
        'ISO 27001 certifies how you manage security. PCI DSS prescribes how you protect card data. Compare scope, evidence and cost, and see the controls they share.',
    },
    answer: [
      'ISO 27001 certifies a management system that you design around your own risks. PCI DSS is a fixed list of requirements for anyone who handles card data or can affect a payment page. A certificate for one is not accepted in place of the other.',
      'The usual case for a SaaS company is a small PCI DSS self-assessment because you take cards, and ISO 27001 later because international buyers ask for it.',
    ],
    parts: [
      {
        heading: 'Risk-based against prescribed',
        body: [
          'In ISO 27001 you assess risk, choose controls, and justify each Annex A control you leave out. The auditor asks whether the choice follows from the risk assessment.',
          'PCI DSS leaves little to choose. Version 4.0.1 has 12 requirements with fixed test methods, and the customized approach is open only to companies that pay for a full Report on Compliance. You reduce the work by shrinking scope: move the card fields to a hosted page, or segment the card environment away from everything else.',
        ],
      },
      {
        heading: 'Where the scope lines fall',
        body: [
          'An ISO 27001 scope statement can cover the whole company, and buyers want it to name the product. PCI DSS scope is a map of card data. An ISO scope that includes the payment systems is useful, but it does not reduce what PCI DSS asks for.',
        ],
      },
      {
        heading: 'Cycle and cost',
        body: [
          `PCI DSS validates every 12 months, and Visa requires full compliance at all times. It costs ${v('pci-dss', 'externalCost')} depending on your integration and role. ISO 27001 runs in three-year cycles and costs ${v('iso-27001', 'externalCost')} in year one.`,
        ],
      },
    ],
    pickA: [
      'Tenders or buyers outside the US ask for the certificate.',
      'You take no card payments, or a merchant of record takes them for you.',
    ],
    pickB: [
      'You accept cards today. The obligation already exists in your merchant agreement.',
      'Your product can affect the security of customers\' payment pages.',
    ],
    both: [
      `${shared('iso-27001', 'pci-dss')} crosswalk controls serve both. Put the PCI frequencies into the ISMS as control parameters, for example quarterly external scans and access reviews every six months, so one record answers both audits.`,
      'The ISMS also gives PCI DSS what small teams lose first: owners, dates and a review that notices when a quarterly scan was missed.',
    ],
    faq: [
      {
        q: 'Does ISO 27001 satisfy PCI DSS?',
        a: 'No. Your acquirer asks for a PCI Attestation of Compliance. ISO evidence can support it where the control is the same.',
      },
      {
        q: 'Is PCI DSS a law?',
        a: 'No. The card brands enforce it through acquirers and your merchant agreement. The result of ignoring it is fines passed on by the acquirer, higher fees or loss of card acceptance.',
      },
      {
        q: 'Which one should a startup do first?',
        a: 'PCI DSS, if you take cards, because it already applies. With a hosted payment page it can take days. Start ISO 27001 when a buyer or a tender asks.',
      },
    ],
  },
  {
    a: 'iso-27701',
    b: 'gdpr',
    slug: 'iso-27701-vs-gdpr',
    updated: '2026-12-30',
    h1: 'ISO 27701 vs GDPR',
    seo: {
      title: 'ISO 27701 vs GDPR: what the certificate proves',
      description:
        'ISO 27701 certifies a privacy management system. It is not GDPR certification and no regulator is bound by it. See what it adds, and when it is worth paying for.',
    },
    answer: [
      'GDPR is the law. ISO 27701 is a voluntary certificate that you run a privacy management system. The certificate is not a finding that your processing is lawful, no supervisory authority is bound by it, and nobody can sell you GDPR certification through it.',
      'It is worth having when buyers ask the same privacy questions again and again, or when a tender names it. Build the GDPR file first, because the certificate documents a working programme and cannot replace one.',
    ],
    parts: [
      {
        heading: 'What the standard covers',
        body: [
          'ISO 27701 has separate controls for controllers and processors: lawful basis, notices, individual rights, minimisation, retention, transfers and sub-processors. If you have mapped roles for GDPR, the structure will be familiar.',
          'Since the 2025 edition it is a standalone management system standard. You no longer need ISO 27001 underneath it, though an integrated audit is cheaper. Vendor pages that say otherwise describe the withdrawn 2019 edition.',
        ],
      },
      {
        heading: 'What only GDPR asks for',
        body: [
          'An EU representative, a data protection officer where the test is met, notification to an authority within 72 hours, and answers to data subjects within one month are legal duties with their own deadlines. The certificate checks that you have a process. The law judges each case.',
        ],
      },
      {
        heading: 'What only the certificate gives you',
        body: [
          'An outside auditor, a Stage 1 and Stage 2 audit, surveillance each year and a document you can send. GDPR has no audit cycle, so without the standard nobody checks your records until a complaint arrives.',
          `Expect ${v('iso-27701', 'timeToFirst')}, ${v('iso-27701', 'externalCost')} and ${v('iso-27701', 'internalEffort')} of internal work. Demand is far thinner than for ISO 27001 or SOC 2, so wait until somebody asks.`,
        ],
      },
    ],
    pickA: [
      'A tender or an enterprise customer names ISO 27701 or a certified PIMS.',
      'You are a processor that answers the same privacy diligence for many controllers.',
    ],
    pickB: [
      'GDPR binds you and the file is incomplete. Nothing else comes first.',
      'Your buyers ask for a DPA and a security report, and no privacy certificate.',
    ],
    both: [
      `${shared('iso-27701', 'gdpr')} crosswalk controls serve both. Records of processing, DPIAs, processor contracts and the request log are the evidence the ISO auditor asks for, so keep them current and dated.`,
      'What the standard adds on top is management system work: a scope, a privacy risk assessment that looks at harm to people, a statement of applicability, internal audit and management review.',
    ],
    faq: [
      {
        q: 'Does ISO 27701 make you GDPR compliant?',
        a: 'No. It shows that you run a privacy management system. GDPR duties and the powers of regulators stay the same.',
      },
      {
        q: 'Do I need ISO 27001 before ISO 27701?',
        a: 'Not since the 2025 edition, published on 14 October 2025. Certificates on the 2019 edition must move to it by 31 October 2028.',
      },
      {
        q: 'Is there an official GDPR certification?',
        a: 'Article 42 allows certification schemes, but they are marginal. ISO 27701 is not one of them.',
      },
    ],
  },
  {
    a: 'dora',
    b: 'iso-27001',
    slug: 'dora-vs-iso-27001',
    updated: '2027-01-01',
    h1: 'DORA vs ISO 27001',
    seo: {
      title: 'DORA vs ISO 27001: what a certificate leaves open',
      description:
        'ISO 27001 helps a SaaS vendor answer EU banks but does not cover the DORA contract terms: audit rights, exit plan, subcontractors, incident hours. The gap list.',
    },
    answer: [
      'DORA is an EU law that binds banks, insurers and other financial entities. It reaches you, their software vendor, through the contract. ISO 27001 is a certificate you can show them. It answers many of their security questions and none of the contract terms.',
      'A vendor with ISO 27001 still has to sign audit and access rights, an incident notice period, subcontractor transparency and an exit plan. Those are the terms that delay deals.',
    ],
    parts: [
      {
        heading: 'What ISO 27001 already answers',
        body: [
          'Your policy set, risk process, supplier management, incident plan, training and continuity plan. A DORA customer has to assess these before it signs, and an accredited certificate with a scope that covers the product shortens that work. Put it in an audit response pack with the penetration test summary, the data flow diagram and the subcontractor list.',
        ],
      },
      {
        heading: 'What it leaves open',
        body: [
          'Article 30 of DORA sets contract terms for every ICT service, and more where you support a critical or important function. The ISO auditor does not look for them.',
          'These are the usual gaps. The customer and its regulator need unrestricted audit and access, on site included. The incident window has to let the customer meet its own 4-hour and 24-hour reports. Material subcontracting changes need notice and time to object. Data locations are stated by country. And the exit plan needs an export that works.',
        ],
      },
      {
        heading: 'Voluntary certificate, mandatory terms',
        body: [
          'You can decide not to certify. You cannot remove the DORA terms, because the customer would be in breach without them. Negotiate how each is met: existing reports in place of some on-site visits, pooled audits, a notice period your on-call team can hold.',
        ],
      },
    ],
    pickA: [
      'An EU financial entity is a customer or a live prospect. The terms apply to that contract now.',
      'A vendor that serves EU banks wants to subcontract to you.',
    ],
    pickB: [
      'Several EU buyers, financial or not, ask for the certificate.',
      'You have no financial customers in the EU.',
    ],
    both: [
      `Of the ${cited('dora')} crosswalk controls that DORA cites for vendors, ${shared('dora', 'iso-27001')} are also in ISO 27001. If you have the certificate, a DORA gap review takes weeks: ${v('dora', 'timeToFirst')} until you can sign and meet the terms.`,
      'If you have neither and a bank is waiting, do the DORA terms first. They are cheaper and the deal depends on them.',
    ],
    faq: [
      {
        q: 'Does ISO 27001 make you DORA compliant?',
        a: 'No. DORA binds the financial entity, and an ordinary vendor is not certified against it. The certificate is evidence in the customer\'s due diligence.',
      },
      {
        q: 'Is there a DORA certification for vendors?',
        a: 'No. Ordinary vendors meet DORA through contract terms. Only providers designated as critical are overseen directly, and the first list named 19.',
      },
      {
        q: 'How fast must a vendor report an incident under DORA?',
        a: 'The contract sets it. The customer must send its regulator an initial notification within 4 hours of classifying an incident as major, and within 24 hours of becoming aware unless it classifies the incident later, so your window has to be shorter.',
      },
    ],
  },
];

for (const c of COMPARISONS) {
  fw(c.a);
  fw(c.b);
  if (c.slug !== `${c.a}-vs-${c.b}`) throw new Error(`comparisons: slug ${c.slug} does not match its pair`);
}

export const comparisonPath = (c: Comparison): string => `/compare/${c.slug}`;
