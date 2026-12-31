import { frameworks } from './frameworks';
import type { SpecKey } from './types';
import { specValue } from '@/lib/ranges';

/**
 * The questions people type into a search engine about each framework, with a
 * short answer from the same page. Plain text. Figures come from the nine
 * facts, so an answer never disagrees with the page it stands on.
 */
export interface Asked {
  q: string;
  a: string;
}

const facts = (slug: string) => {
  const f = frameworks.find((x) => x.slug === slug);
  if (!f) throw new Error(`questions: no framework ${slug}`);
  return (key: SpecKey) => specValue(f, key);
};
const soc2 = facts('soc-2');
const iso = facts('iso-27001');
const pims = facts('iso-27701');
const hitrust = facts('hitrust');
const fedramp = facts('fedramp');
const gdpr = facts('gdpr');
const ccpa = facts('ccpa');
const hipaa = facts('hipaa');
const pci = facts('pci-dss');
const ai = facts('eu-ai-act');
const dora = facts('dora');
const csf = facts('nist-csf');

export const ASKED: Record<string, Asked[]> = {
  'soc-2': [
    { q: 'Is SOC 2 a certification?', a: 'No. It is an attestation: a licensed CPA firm gives an opinion on your controls in a report. There is no certificate and no public registry, so "SOC 2 certified" is common but wrong.' },
    { q: 'How long does SOC 2 take?', a: `${soc2('timeToFirst')} to a first Type 2 report, from near zero and with a three-month observation window. A Type 1 alone takes 3 to 6 months.` },
    { q: 'How much does SOC 2 cost?', a: `${soc2('externalCost')} in cash in the first year for a company of about twenty people. That covers the audit, a compliance platform, a penetration test and tooling. Your own time is ${soc2('internalEffort')} on top.` },
    { q: 'How long is a SOC 2 report valid?', a: 'A report has no expiry date. It covers a stated period, and buyers expect a new one every year with no gap. A bridge letter from your management covers the months since the period ended, three at most.' },
    { q: 'Can you fail a SOC 2 audit?', a: 'There is no pass mark. The opinion can be clean, qualified or adverse. A report with some exceptions can still have a clean opinion, and in one 2024 benchmark 55% of reports had at least one exception.' },
    { q: 'Does SOC 2 require penetration testing?', a: 'No. A test is one of several examples in a point of focus, and points of focus are not mandatory. Customers often ask for one, so most companies buy it.' },
    { q: 'Are the SOC 2 criteria changing in 2027?', a: 'A draft of new Trust Services Criteria is open for comment until 15 January 2027. If the AICPA approves it, it applies to engagements that begin on or after 31 December 2027, and a CPA firm may use it earlier. Until then, reports use the 2017 criteria.' },
    { q: 'Who needs SOC 2?', a: 'Companies that sell to US businesses with a vendor security review. No law requires it. If your buyers have never asked, wait.' },
  ],
  'iso-27001': [
    { q: 'Is ISO 27001 mandatory?', a: 'No law requires it. Tenders and buyers outside North America often make it a condition, which has the same effect on a deal.' },
    { q: 'How long does ISO 27001 certification take?', a: `${iso('timeToFirst')} from a standing start. The slow part is running the management system long enough to have real records before the Stage 2 audit.` },
    { q: 'How much does ISO 27001 certification cost?', a: `${iso('externalCost')} in the first year for the certification body, an outsourced internal audit and a consultant if you use one. Plan ${iso('internalEffort')} of your own time.` },
    { q: 'How many ISO 27001 controls are there?', a: 'Annex A lists 93, in four themes: 37 organizational, 8 people, 14 physical and 34 technological. You do not have to implement all of them. You justify each one that you leave out.' },
    { q: 'Can you self-certify ISO 27001?', a: 'You can work to the standard without a certificate, but buyers do not accept your own statement as one. A certificate counts when an accredited certification body issued it.' },
    { q: 'Does ISO 27001 require penetration testing?', a: 'The standard does not name it. It asks for management of technical vulnerabilities (A.8.8) and lets your risk assessment decide how. Many buyers ask for a test anyway.' },
  ],
  'iso-27701': [
    { q: 'Can you be certified to ISO 27701 without ISO 27001?', a: 'Yes, since the edition published on 14 October 2025. It is now a management system standard of its own. An audit together with ISO 27001 is still cheaper.' },
    { q: 'Does ISO 27701 cover GDPR?', a: 'It covers how you manage personal data, which overlaps with GDPR work. It is not proof of GDPR compliance, and no regulator is bound by the certificate.' },
    { q: 'How much does ISO 27701 certification cost?', a: `${pims('externalCost')} in external cost by practitioner estimates, and ${pims('internalEffort')} of internal work. It takes ${pims('timeToFirst')}.` },
    { q: 'What happens to ISO 27701:2019 certificates?', a: 'They have to move to the 2025 edition by 31 October 2028. Certification bodies move earlier, so ask yours for its own date.' },
    { q: 'What is a PIMS?', a: 'A privacy information management system: the roles, records, risk assessments and reviews with which a company runs its handling of personal data. ISO 27701 certifies it.' },
  ],
  hitrust: [
    { q: 'Is HITRUST only for healthcare?', a: 'The certificate can be used anywhere, but the demand comes from US health systems, payers and their vendors. Outside US healthcare, SOC 2 and ISO 27001 are cheaper and more widely accepted.' },
    { q: 'How long does HITRUST certification take?', a: `${hitrust('timeToFirst')}. An e1 is at the low end, and a first r2 from scratch takes 9 to 18 months. Each control has to run for 90 days before the assessor tests it.` },
    { q: 'How much does HITRUST certification cost?', a: `${hitrust('externalCost')} with the HITRUST fees. An e1 costs $20k to $50k, an i1 $40k to $100k, and an r2 $80k to $250k or more.` },
    { q: 'How long is a HITRUST certification good for?', a: 'One year for an e1 or an i1. Two years for an r2, with an interim assessment before the first anniversary.' },
    { q: 'How many HITRUST controls are there?', a: 'An e1 has 44 requirements in CSF v11.9 and an i1 has 182. For an r2 the number follows from your scoping factors.' },
    { q: 'Does HITRUST cover HIPAA?', a: 'An r2 can include HIPAA as a factor, which gives a buyer evidence. It does not make you compliant with HIPAA, and HHS endorses no HIPAA certification.' },
  ],
  fedramp: [
    { q: 'Does FedRAMP 20x require a sponsor?', a: 'No. FedRAMP certifies 20x directly. The older Rev5 path needs an agency that sponsors you, and it takes no new applications after 11 June 2027.' },
    { q: 'How long does FedRAMP take?', a: `${fedramp('timeToFirst')} from near zero to 20x Class A, most of it for the SOC 2 Type II that Class A builds on. A new Rev5 certification takes 12 to 24 months.` },
    { q: 'How much does FedRAMP cost?', a: `${fedramp('externalCost')} for SOC 2 and 20x Class A, by vendor estimates. A first Rev5 Moderate costs $500k to $2m. Upkeep is $50k to $500k a year.` },
    { q: 'What are the FedRAMP levels?', a: 'Under the 2026 rules they are Classes A to D. A is for entry and non-sensitive use. B, C and D loosely match Low, Moderate and High. Most agency deals need Class C.' },
    { q: 'Who needs FedRAMP?', a: 'Cloud services that US federal agencies use. Without a federal buyer it counts for little. State and local governments look to GovRAMP.' },
    { q: 'Is FedRAMP the same as GovRAMP?', a: 'No. FedRAMP is the federal programme. GovRAMP, formerly StateRAMP, is for state and local governments and has lower tiers. A GovRAMP assessment less than 12 months old qualifies you for FedRAMP 20x Class A.' },
  ],
  gdpr: [
    { q: 'Does GDPR apply to US companies?', a: 'Yes, when they have an establishment in the EU, offer their product to people there, or monitor them there. Analytics and ad pixels on a marketing site count as monitoring.' },
    { q: 'Can you get GDPR certified?', a: 'Not in a way that buyers or regulators treat as proof. Article 42 schemes exist but are marginal. Your records, contracts and assessments are the evidence.' },
    { q: 'How much can a GDPR fine be?', a: 'Up to 20 million euro or 4% of worldwide group turnover, whichever is higher, for breaches of the principles, consent, rights or transfer rules. Security, records and breach notice failures have a lower tier: 10 million euro or 2%.' },
    { q: 'How long do you have to answer a GDPR request?', a: 'One month from receipt. You can take two more months for complex or numerous requests if you tell the person within the first month. The answer is free of charge.' },
    { q: 'Do small companies need to comply with GDPR?', a: 'Yes. No size is exempt from the law as a whole. Only the duty to keep records of processing has a size rule.' },
    { q: 'How long does GDPR compliance take?', a: `${gdpr('timeToFirst')} to a defensible baseline, with ${gdpr('externalCost')} for counsel and a representative and ${gdpr('internalEffort')} of your own time. Mapping the data takes the longest.` },
  ],
  ccpa: [
    { q: 'Who has to comply with the CCPA?', a: 'For-profit companies that do business in California and pass one threshold: over $28,488,750 in annual revenue, data of 100,000 or more consumers or households a year bought, sold or shared, or half of revenue from selling or sharing data.' },
    { q: 'Does the CCPA apply to employee data?', a: 'Yes. The exemptions for staff and business contacts ended on 1 January 2023. Employees, applicants and contractors have the same rights, and they need a notice at collection.' },
    { q: 'Does the CCPA require a cookie banner?', a: 'No. It requires a notice and an opt-out that works, not consent before cookies. A "Do Not Sell or Share" link and Global Privacy Control have to stop the ad tags.' },
    { q: 'What is the fine for a CCPA violation?', a: `${ccpa('exposure')}, or $8,547 if it is intentional or involves a minor you know is under 16. The count is per violation, so it grows with the number of people.` },
    { q: 'Is the CPRA a separate law?', a: 'No. It amended the CCPA from 1 January 2023, and the two are read as one law.' },
    { q: 'Does the CCPA apply to nonprofits?', a: 'No. Nonprofits and government agencies are not businesses under the Act.' },
  ],
  hipaa: [
    { q: 'Can you be HIPAA certified?', a: 'No. HHS endorses no certification. Healthcare buyers ask for a signed BAA, and often for a SOC 2 report or HITRUST as outside evidence.' },
    { q: 'Who needs to comply with HIPAA?', a: 'US health plans, clearinghouses and providers that bill electronically, and every vendor that handles protected health information for them. Storage alone is enough, also when the data is encrypted.' },
    { q: 'Does HIPAA require encryption?', a: 'Encryption is addressable: implement it, or write down why an alternative is reasonable. For an internet-facing product there is no good reason to skip it, and the loss of properly encrypted data is not a notifiable breach.' },
    { q: 'Does HIPAA require multi-factor authentication?', a: 'The rule in force does not name it. It requires that you verify who a person is. A 2025 proposal would make multi-factor authentication mandatory, and it is not final.' },
    { q: 'How much does HIPAA compliance cost?', a: `${hipaa('externalCost')} in external cost in the first year, mostly for the SOC 2 report and penetration test that customers ask for, and ${hipaa('internalEffort')} of internal work.` },
    { q: 'Do I need a BAA with my cloud provider?', a: 'Yes, if protected health information is stored there, encrypted or not. The same is true for error tracking, support desks and email that can hold it.' },
  ],
  'pci-dss': [
    { q: 'Is PCI DSS a law?', a: 'No. It is a standard that the card brands enforce through your acquirer and your merchant agreement. The effect of ignoring it is fines passed on to you, higher fees or the loss of card acceptance.' },
    { q: 'Do I need PCI compliance if I use Stripe?', a: 'Yes. With a hosted page or provider iframe fields you normally complete SAQ A and run quarterly external scans. Card fields that your own page renders bring a much longer form.' },
    { q: 'How long is a PCI attestation valid?', a: 'You validate every 12 months. Visa expects full compliance at all times, so the date on the form is not a period of cover.' },
    { q: 'How much does PCI compliance cost?', a: `${pci('externalCost')} a year, set by your payment page and your role. SAQ A costs $1k to $5k, and a report by an assessor $30k to $100k or more.` },
    { q: 'How many PCI DSS requirements are there?', a: 'Twelve, in six groups. How many of their parts apply to you depends on the questionnaire. Version 4.0.1 is the only active one.' },
    { q: 'Can I do PCI compliance myself?', a: 'Yes, with a self-assessment questionnaire, unless your card volume or your customers require a report by a Qualified Security Assessor. Your acquirer decides which form it accepts.' },
  ],
  'eu-ai-act': [
    { q: 'Is the EU AI Act in force?', a: 'Yes, in steps. Prohibitions and AI literacy apply since 2 February 2025, transparency under Article 50 since 2 August 2026. The high-risk rules for Annex III start on 2 December 2027.' },
    { q: 'Does the EU AI Act apply to companies outside the EU?', a: 'Yes, when the AI system is sold in the EU or its output is used there. That includes companies in the US and the UK.' },
    { q: 'Does the EU AI Act apply if I use a model from another company?', a: 'Yes. If you ship the feature under your own name, you are the provider of that AI system. The model company has separate duties.' },
    { q: 'What does Article 50 require?', a: 'Tell people that they are dealing with AI, at the latest at their first interaction, and mark generated text, images, audio and video in a machine-readable way. Deepfakes need a visible label.' },
    { q: 'How much work is the EU AI Act for a SaaS company?', a: `Outside the high-risk list, ${ai('timeToFirst')} and ${ai('internalEffort')}, with ${ai('externalCost')} for advice. A feature for recruitment or staff evaluation is high risk and takes far more.` },
  ],
  dora: [
    { q: 'Who needs to be DORA compliant?', a: 'EU banks, insurers, investment firms, payment and e-money institutions, crypto-asset service providers and other financial entities. Their software vendors meet DORA through the contract.' },
    { q: 'When did DORA start to apply?', a: 'On 17 January 2025, without a grace period.' },
    { q: 'Is there a DORA certification?', a: 'No. A bank may accept an ISO 27001 certificate or a SOC 2 report as evidence, and the contract terms of Article 30 are still required.' },
    { q: 'Does DORA apply to vendors outside the EU?', a: 'Yes, through the contract. The financial customer has to put the terms in place wherever the vendor is.' },
    { q: 'How long does a vendor need to get ready for DORA?', a: `${dora('timeToFirst')} until you can sign the terms and meet them, with ${dora('externalCost')} for counsel and ${dora('internalEffort')} of your own time. The exit plan with a working export is the largest part.` },
  ],
  'nist-csf': [
    { q: 'Is NIST CSF mandatory?', a: 'Not for private companies. It binds you only when a contract or an insurer names it.' },
    { q: 'Can you be certified to NIST CSF?', a: 'NIST certifies nobody. HITRUST sells a private NIST CSF 2.0 certification report as an addition to its r2 assessment.' },
    { q: 'How many controls are in NIST CSF 2.0?', a: 'None: it lists outcomes. There are 6 functions, 22 categories and 106 subcategories. You choose the controls that reach each outcome, for example from ISO 27001 or NIST SP 800-53.' },
    { q: 'What is new in NIST CSF 2.0?', a: 'The GOVERN function, which puts risk strategy, policy and supply chain risk at the centre, and a scope for organisations of every size, not only critical infrastructure. It was published on 26 February 2024.' },
    { q: 'How long does it take to adopt NIST CSF?', a: `${csf('timeToFirst')} to a current profile, a target profile and a list of gaps, with ${csf('internalEffort')} of work. The framework is free.` },
  ],
};

for (const f of frameworks) if (!ASKED[f.slug]?.length) throw new Error(`questions: none for ${f.slug}`);
