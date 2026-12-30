import { bySlug } from './frameworks';

/**
 * The words compliance pages use without explaining them. One definition in
 * plain language per term, taken from the framework pages it is used on, and a
 * link to where the term matters.
 */
export interface Term {
  /** Anchor on /glossary, and the last part of the term's URL. */
  id: string;
  term: string;
  /** Other names, spelled out or shortened. */
  aka?: string;
  def: string;
  /** Framework slugs the term belongs to. Empty: it is used across all of them. */
  on: string[];
  /** The best page or section for more. */
  more?: { href: string; text: string };
}

export const GLOSSARY_UPDATED = '2026-12-30';

export const TERMS: Term[] = [
  { id: 'accreditation', term: 'Accreditation', def: 'Recognition of an auditor by an authority above it. An ISO certificate is worth little to buyers unless the certification body that issued it is accredited. IAF CertSearch shows whether it is.', on: ['iso-27001', 'iso-27701'] },
  { id: 'addressable', term: 'Addressable', aka: 'addressable implementation specification', def: 'A HIPAA Security Rule item that you implement, or replace with an equivalent and write down why. It does not mean optional.', on: ['hipaa'], more: { href: '/hipaa#checklist', text: 'HIPAA checklist' } },
  { id: 'adverse-opinion', term: 'Adverse opinion', def: 'The worst result of a SOC 2 examination: the failures are so widespread that the report cannot be relied on. A qualified opinion is one step better.', on: ['soc-2'] },
  { id: 'annex-a', term: 'Annex A', def: 'The list of 93 controls at the back of ISO/IEC 27001:2022, in four themes. You compare your own controls with it to find omissions. It is not a to-do list.', on: ['iso-27001'], more: { href: '/iso-27001#checklist', text: 'ISO 27001 checklist' } },
  { id: 'annex-iii', term: 'Annex III', def: 'The closed list of high-risk uses in the EU AI Act, such as recruitment, credit scoring and education. A system outside it, and outside Annex I products, is not high risk.', on: ['eu-ai-act'] },
  { id: 'aoc', term: 'Attestation of Compliance', aka: 'AOC', def: 'The PCI DSS form you sign to state that you meet the standard, based on a self-assessment questionnaire or a report by an assessor. Customers ask for it when you are their service provider.', on: ['pci-dss'] },
  { id: 'asv', term: 'Approved Scanning Vendor', aka: 'ASV', def: 'A company on the PCI Council list that may run the quarterly external scans PCI DSS requires. Every SAQ A e-commerce merchant needs these scans.', on: ['pci-dss'] },
  { id: 'attestation', term: 'Attestation', def: 'A statement by an independent party about something you claim. SOC 2 is an attestation: a CPA firm gives an opinion, and no certificate is issued.', on: ['soc-2', 'pci-dss'] },
  { id: 'baa', term: 'Business associate agreement', aka: 'BAA', def: 'The contract HIPAA requires between a healthcare organisation and a vendor that handles its patient data, and between that vendor and its own subcontractors.', on: ['hipaa'], more: { href: '/blog/baa-with-aws', text: 'Do you need a BAA with AWS?' } },
  { id: 'bridge-letter', term: 'Bridge letter', aka: 'gap letter', def: 'A letter from your own management that says nothing material has changed since the last SOC 2 period ended. The auditor does not sign it, and most cover three months at most.', on: ['soc-2'], more: { href: '/blog/how-long-soc-2-valid', text: 'How long a SOC 2 report is valid' } },
  { id: 'business-associate', term: 'Business associate', def: 'A company that creates, receives, maintains or transmits health information on behalf of a healthcare organisation. Most SaaS companies that sell to US healthcare are one, and are directly liable to the regulator.', on: ['hipaa'] },
  { id: 'cde', term: 'Cardholder data environment', aka: 'CDE', def: 'Every system that stores, processes or transmits card data, plus the systems connected to it or able to affect its security. It is the scope of PCI DSS.', on: ['pci-dss'] },
  { id: 'certification-body', term: 'Certification body', def: 'The firm that audits you and issues an ISO certificate. It may not also consult for you on the same system.', on: ['iso-27001', 'iso-27701'] },
  { id: 'class-a-to-d', term: 'Class A to D', def: 'The levels of a FedRAMP Certification under the 2026 rules. A is for entry and non-sensitive use. B, C and D loosely match Low, Moderate and High. Most agency deals need C.', on: ['fedramp'] },
  { id: 'common-criteria', term: 'Common Criteria', aka: 'CC1 to CC9', def: 'The 33 Security criteria that every SOC 2 report covers, in nine series from governance to vendor risk.', on: ['soc-2'] },
  { id: 'conformity-assessment', term: 'Conformity assessment', def: 'The formal check that a high-risk AI system meets the EU AI Act before it is sold. It ends in a CE marking.', on: ['eu-ai-act'] },
  { id: 'controller', term: 'Controller', def: 'Under GDPR, the party that decides why and how personal data is processed. A SaaS company is the controller for its own accounts, marketing and logs.', on: ['gdpr', 'iso-27701'], more: { href: '/blog/iso-27701-controller-processor', text: 'Controller or processor: your role' } },
  { id: 'covered-entity', term: 'Covered entity', def: 'Under HIPAA, a health plan, a healthcare clearinghouse, or a provider that bills electronically. Their vendors are business associates.', on: ['hipaa'] },
  { id: 'cpa-firm', term: 'CPA firm', def: 'A licensed US accounting firm. Only a CPA firm can issue a SOC 2 report.', on: ['soc-2'] },
  { id: 'critical-function', term: 'Critical or important function', def: 'A function of an EU financial entity whose disruption would seriously harm it. The customer decides whether your service supports one, and a yes brings stricter DORA contract terms.', on: ['dora'], more: { href: '/dora#checklist', text: 'DORA checklist' } },
  { id: 'crosswalk', term: 'Crosswalk', def: 'A table that maps one set of requirements to another, so that a control you build once counts for several frameworks.', on: [], more: { href: '/crosswalk', text: 'Crosswalk of shared controls' } },
  { id: 'ctpp', term: 'Critical ICT third-party provider', aka: 'CTPP', def: 'A technology provider that EU supervisors oversee directly under DORA. The first list named 19, among them the large cloud providers. An ordinary SaaS company will not be on it.', on: ['dora'], more: { href: '/blog/dora-critical-third-party-criteria', text: 'The criteria for critical providers' } },
  { id: 'data-broker', term: 'Data broker', def: 'In California, a business that sells personal information about people it has no direct relationship with. It must register every year and process deletion requests from the state system.', on: ['ccpa'] },
  { id: 'de-identification', term: 'De-identification', def: 'Removal of what makes health data personal. HIPAA accepts two methods: Safe Harbor, which removes eighteen identifiers, and a determination by an expert. Data treated this way is outside the rules.', on: ['hipaa'] },
  { id: 'dpa', term: 'Data processing agreement', aka: 'DPA', def: 'The contract that GDPR Article 28 requires between a controller and a processor. It fixes instructions, security, sub-processors, deletion and audit.', on: ['gdpr'], more: { href: '/gdpr#checklist', text: 'GDPR checklist' } },
  { id: 'dpf', term: 'Data Privacy Framework', aka: 'DPF', def: 'An arrangement that lets certified US companies receive personal data from the EU. An appeal against it is pending, so companies sign standard contractual clauses as well.', on: ['gdpr'] },
  { id: 'dpia', term: 'Data protection impact assessment', aka: 'DPIA', def: 'A written assessment of the risk to people, made before processing starts. GDPR requires it for high-risk processing such as automated decisions with legal effects.', on: ['gdpr'] },
  { id: 'dpo', term: 'Data protection officer', aka: 'DPO', def: 'A person who monitors GDPR compliance. Required where the core activity is large-scale monitoring or large-scale special category data. Most B2B SaaS companies are below that line.', on: ['gdpr'] },
  { id: 'e1-i1-r2', term: 'e1, i1 and r2', def: 'The three HITRUST assessments. e1 has 44 requirements and i1 has 182, each valid for one year. r2 is tailored to your risks and lasts two years.', on: ['hitrust'] },
  { id: 'eu-representative', term: 'EU representative', aka: 'Article 27 representative', def: 'A person or firm in the EU that a company without an EU office appoints as its contact for regulators and individuals.', on: ['gdpr'], more: { href: '/blog/gdpr-representative-eu', text: 'Do you need a representative?' } },
  { id: 'exception', term: 'Exception', def: 'In a SOC 2 report, a control test that failed. In one 2024 benchmark, 55% of reports had at least one. An exception does not have to change the opinion.', on: ['soc-2'], more: { href: '/blog/soc-2-common-exceptions', text: 'The most common exceptions' } },
  { id: 'exit-plan', term: 'Exit plan', def: 'How a financial customer leaves your service without an outage: a transition period and its data back in a usable format. DORA makes it a contract term.', on: ['dora'] },
  { id: 'gpc', term: 'Global Privacy Control', aka: 'GPC', def: 'A browser signal that says the visitor does not want data sold or shared. Businesses under the CCPA must treat it as an opt-out, without asking who the visitor is.', on: ['ccpa'], more: { href: '/blog/ccpa-opt-out-preference-signal', text: 'Who must honour the signal' } },
  { id: 'govramp', term: 'GovRAMP', aka: 'formerly StateRAMP', def: 'A security programme for vendors to US state and local governments, with tiers from a 40-control snapshot up to full authorization.', on: ['fedramp'] },
  { id: 'internal-audit', term: 'Internal audit', def: 'A planned check of your own management system by somebody who does not run it. ISO 27001 needs one, with records, before the Stage 2 audit.', on: ['iso-27001', 'iso-27701'] },
  { id: 'isms', term: 'Information security management system', aka: 'ISMS', def: 'The loop that ISO 27001 certifies: assess risk, treat it, operate, measure, audit, review and correct. The certificate is for the loop, not for a set of controls.', on: ['iso-27001'] },
  { id: 'ksi', term: 'Key Security Indicator', aka: 'KSI', def: 'An outcome that FedRAMP 20x checks, mostly by automation, in place of long control narratives.', on: ['fedramp'] },
  { id: 'lawful-basis', term: 'Lawful basis', def: 'One of the six grounds in GDPR Article 6 that allow you to process personal data. You choose and record it for each purpose before you start.', on: ['gdpr'] },
  { id: 'legitimate-interests', term: 'Legitimate interests', def: 'The lawful basis that carries most B2B processing. It needs a written assessment that weighs your interest against the person\'s rights.', on: ['gdpr'] },
  { id: 'limited-risk', term: 'Limited risk', def: 'The EU AI Act tier for systems such as chatbots and content generators. The duty is transparency: people must know that they are dealing with AI, and generated content must be marked.', on: ['eu-ai-act'] },
  { id: 'major-nonconformity', term: 'Major nonconformity', def: 'An ISO audit finding that the management system cannot achieve its intended results. No certificate is issued until it is closed.', on: ['iso-27001', 'iso-27701'], more: { href: '/blog/iso-27001-nonconformity-examples', text: 'Examples of nonconformities' } },
  { id: 'management-review', term: 'Management review', def: 'A minuted meeting in which top management looks at how the security or privacy system performs and decides changes. ISO auditors ask for the minutes.', on: ['iso-27001', 'iso-27701'] },
  { id: 'minimum-necessary', term: 'Minimum necessary', def: 'The HIPAA rule that staff and vendors use, request and disclose only the health information a task needs.', on: ['hipaa'], more: { href: '/blog/hipaa-minimum-necessary-standard', text: 'How to meet it' } },
  { id: 'observation-window', term: 'Observation window', aka: 'audit period', def: 'The months over which a SOC 2 Type 2 tests your controls. Three months is the shortest most firms accept, and later reports usually cover twelve.', on: ['soc-2'], more: { href: '/blog/soc-2-observation-window-length', text: 'How to set the length' } },
  { id: 'phi', term: 'Protected health information', aka: 'PHI', def: 'Health information that identifies a person and is held for a healthcare organisation. It covers records, claims and eligibility data, and it stays protected when encrypted.', on: ['hipaa'] },
  { id: 'pims', term: 'Privacy information management system', aka: 'PIMS', def: 'What ISO 27701 certifies: how you manage personal data as a controller and as a processor.', on: ['iso-27701'] },
  { id: 'points-of-focus', term: 'Points of focus', def: 'Examples under each SOC 2 criterion that help you decide how to meet it. They are not requirements.', on: ['soc-2'] },
  { id: 'processor', term: 'Processor', def: 'Under GDPR, a party that processes personal data for a controller and on its instructions. A SaaS company is one for the data that customers put in the product.', on: ['gdpr', 'iso-27701'] },
  { id: 'profile', term: 'Organizational Profile', def: 'In NIST CSF 2.0, a description of which outcomes you reach today (current) or want to reach (target). The gap between the two is the work list.', on: ['nist-csf'], more: { href: '/blog/nist-csf-profile-example', text: 'An example profile' } },
  { id: 'provider-deployer', term: 'Provider and deployer', def: 'The two main roles in the EU AI Act. The provider sells an AI system under its name, also when the model comes from another company. The deployer uses it at work.', on: ['eu-ai-act'] },
  { id: 'qsa', term: 'Qualified Security Assessor', aka: 'QSA', def: 'An assessor approved by the PCI Council who tests a company and writes a Report on Compliance.', on: ['pci-dss'] },
  { id: 'qualified-opinion', term: 'Qualified opinion', def: 'A SOC 2 opinion that is clean except for a stated problem. Buyers will ask about it, so prepare the explanation before you send the report.', on: ['soc-2'] },
  { id: 'register-of-information', term: 'Register of information', def: 'The list of every ICT contract that an EU financial entity files each year under DORA. Vendors are asked for their legal details and subcontractors to fill it.', on: ['dora'] },
  { id: 'roc', term: 'Report on Compliance', aka: 'ROC', def: 'The full PCI DSS assessment by a Qualified Security Assessor. Required at Level 1 and for the customized approach.', on: ['pci-dss'] },
  { id: 'ropa', term: 'Records of processing activities', aka: 'ROPA', def: 'The written record of what you do with personal data, required by GDPR Article 30. A regulator usually asks for it first.', on: ['gdpr'], more: { href: '/templates/records-of-processing', text: 'Records of processing template' } },
  { id: 'saq', term: 'Self-assessment questionnaire', aka: 'SAQ', def: 'The PCI DSS form for companies that do not need an assessor. Your payment page decides which one: SAQ A for hosted pages, A-EP for fields on your page, D when card data reaches you.', on: ['pci-dss'], more: { href: '/blog/saq-a-vs-a-ep', text: 'SAQ A or A-EP' } },
  { id: 'scc', term: 'Standard contractual clauses', aka: 'SCCs', def: 'Contract text adopted by the European Commission that allows personal data to leave the EU. The 2021 version has four modules, one for each combination of roles.', on: ['gdpr'], more: { href: '/blog/gdpr-standard-contractual-clauses', text: 'How to complete them' } },
  { id: 'sharing', term: 'Sharing', def: 'Under the CCPA, giving personal information to a third party for cross-context behavioural advertising, paid or not. An ad pixel on your site is sharing.', on: ['ccpa'] },
  { id: 'soa', term: 'Statement of Applicability', aka: 'SoA', def: 'The ISO document that lists the controls you need, why, whether each is in place, and why any Annex A control is left out.', on: ['iso-27001', 'iso-27701'] },
  { id: 'soc-1', term: 'SOC 1', def: 'A report on controls that matter for a customer\'s financial statements, for example at a payroll provider. Security questionnaires ask for SOC 2.', on: ['soc-2'] },
  { id: 'special-category', term: 'Special category data', def: 'Personal data that GDPR protects more strictly, such as health, biometrics, religion or union membership. You need an extra legal ground to use it.', on: ['gdpr'] },
  { id: 'stage-1-2', term: 'Stage 1 and Stage 2', def: 'The two parts of a first ISO audit. Stage 1 checks the documents and readiness. Stage 2 tests the whole system and ends in the decision on the certificate.', on: ['iso-27001', 'iso-27701'] },
  { id: 'sub-processor', term: 'Sub-processor', def: 'A vendor that a processor uses to handle a customer\'s personal data. GDPR requires the customer\'s authorisation and the same contract terms down the chain.', on: ['gdpr'] },
  { id: 'subservice-organisation', term: 'Subservice organisation', def: 'A vendor, usually your cloud provider, whose controls your SOC 2 report relies on. The report names it and states what you assume it does.', on: ['soc-2'] },
  { id: 'surveillance-audit', term: 'Surveillance audit', def: 'The smaller yearly ISO audit between certification and recertification. It takes about a third of the time of the first one.', on: ['iso-27001', 'iso-27701'] },
  { id: 'tabletop', term: 'Tabletop exercise', def: 'A meeting in which the team talks through an invented incident with the real plan. The notes are evidence that the plan was tested.', on: [] },
  { id: 'tia', term: 'Transfer impact assessment', aka: 'TIA', def: 'The written check that the law of the importing country does not defeat the standard contractual clauses. Clause 14 requires it.', on: ['gdpr'] },
  { id: 'tiers', term: 'Tiers', def: 'In NIST CSF 2.0, four levels that rate how rigorous your risk governance is. They are not a security grade.', on: ['nist-csf'], more: { href: '/blog/nist-csf-maturity-levels', text: 'Tiers and maturity levels' } },
  { id: 'trust-services-criteria', term: 'Trust Services Criteria', aka: 'TSC', def: 'The AICPA criteria behind SOC 2, in five categories: Security, Availability, Confidentiality, Processing Integrity and Privacy. Only Security is mandatory.', on: ['soc-2'] },
  { id: 'type-1-type-2', term: 'Type 1 and Type 2', def: 'Two forms of a SOC 2 report. Type 1 covers the design of controls on one date. Type 2 covers how they worked over a period, and is what enterprise buyers ask for.', on: ['soc-2'], more: { href: '/blog/soc-2-type-1-example', text: 'What a Type 1 report contains' } },
  { id: 'validated-assessment', term: 'Validated assessment', def: 'A HITRUST assessment tested by an authorised external assessor and submitted to HITRUST, which reviews it and decides on certification.', on: ['hitrust'] },
];

for (const t of TERMS) for (const s of t.on) if (!bySlug.has(s)) throw new Error(`glossary ${t.id}: no framework ${s}`);

export const sortedTerms = (): Term[] => [...TERMS].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));

export const GLOSSARY = {
  path: '/glossary',
  name: 'Compliance glossary',
  title: 'Compliance glossary for SaaS: SOC 2, ISO, GDPR terms',
  description: `${TERMS.length} compliance terms in plain words, from addressable to Trust Services Criteria. What each means for a SaaS company, and which framework uses it.`,
};
