import { CLOCKS } from './clocks';
import { CONTROLS, type Mapping } from './crosswalk';
import { bySlug } from './frameworks';
import type { Html } from './types';
import type { TableColumn } from '@/lib/xlsx';

/**
 * Working templates at /templates/<slug>, each also a CSV and an Excel file.
 * The columns follow what the cited clauses ask a record to show. The example
 * rows are invented for a small SaaS company and say so on the page.
 */
export interface Template {
  slug: string;
  /** Date of the last change, YYYY-MM-DD. Feeds the sitemap only. */
  updated: string;
  name: string;
  h1: string;
  seo: { title: string; description: string };
  answer: Html[];
  /** Name of the sheet in the workbook. */
  sheet: string;
  columns: (TableColumn & { what: string })[];
  rows: string[][];
  /** The clauses that ask for this record. */
  cites: Mapping[];
  steps: string[];
  flags: { heading: string; body: Html }[];
  faq: { q: string; a: string }[];
}

const citesOf = (controlId: string): Mapping[] => {
  const c = CONTROLS.find((x) => x.id === controlId);
  if (!c) throw new Error(`templates: no crosswalk control ${controlId}`);
  return c.maps;
};
const name = (slug: string) => {
  const f = bySlug.get(slug);
  if (!f) throw new Error(`templates: no framework ${slug}`);
  return f.designation;
};

const LEVEL = ['Low', 'Medium', 'High'];

export const TEMPLATES: Template[] = [
  {
    slug: 'risk-register',
    updated: '2026-12-30',
    name: 'Risk register',
    h1: 'Risk register template',
    seo: {
      title: 'Risk register template for SaaS (Excel and CSV)',
      description:
        'A free risk register for a small SaaS company, with the columns SOC 2, ISO 27001 and HIPAA auditors look for: owner, treatment, residual risk and acceptance.',
    },
    answer: [
      'One register can serve SOC 2, ISO 27001, HIPAA and the security part of GDPR, if each row has an owner, a treatment decision and a named person who accepted what is left. The auditor looks for signs that the register drove decisions, so dates and acceptances matter more than the number of rows.',
    ],
    sheet: 'Risk register',
    columns: [
      { name: 'ID', width: 8, what: 'A number that never changes, so tickets and minutes can refer to it.' },
      { name: 'Risk', width: 44, what: 'What can happen, to which system or data, and the effect. One sentence.' },
      { name: 'Asset or data', width: 26, what: 'The system in your inventory that the risk is about.' },
      { name: 'Likelihood', width: 12, options: LEVEL, what: 'On a scale that you defined before you scored anything.' },
      { name: 'Impact', width: 12, options: LEVEL, what: 'On the business and on the people in the data. ISO 27701 and GDPR ask for the second one.' },
      { name: 'Rating', width: 12, options: LEVEL, what: 'From your own table of likelihood and impact.' },
      { name: 'Treatment', width: 14, options: ['Reduce', 'Accept', 'Avoid', 'Transfer'], what: 'The decision.' },
      { name: 'Controls', width: 40, what: 'What reduces it, by the name in your control list.' },
      { name: 'Residual risk', width: 14, options: LEVEL, what: 'What is left with the controls working.' },
      { name: 'Owner', width: 20, what: 'One person.' },
      { name: 'Accepted by', width: 20, what: 'The risk owner who accepts the residual risk. ISO 27001 clause 6.1.3 f) asks for it.' },
      { name: 'Due', width: 13, what: 'Date for the open treatment.' },
      { name: 'Last reviewed', width: 14, what: 'At least yearly, and after a significant change.' },
    ],
    rows: [
      ['R-01', 'A contractor keeps production access after the contract ends and exports customer data', 'Production database', 'Medium', 'High', 'High', 'Reduce', 'SSO for all systems; same-day offboarding ticket; quarterly access review', 'Low', 'Head of engineering', 'CEO', '2027-02-15', '2026-12-15'],
      ['R-02', 'A restore from backup fails after data corruption, and the service is down for more than a day', 'Production database', 'Low', 'High', 'Medium', 'Reduce', 'Daily encrypted backups in a second account; restore test each quarter', 'Low', 'Head of engineering', 'CEO', '2027-03-31', '2026-12-15'],
      ['R-03', 'A support tool with customer emails has a breach', 'Support desk', 'Medium', 'Medium', 'Medium', 'Transfer', 'DPA with 24-hour notice; yearly vendor review; no attachments with health data', 'Medium', 'Operations lead', 'CEO', '', '2026-12-15'],
      ['R-04', 'Staff laptops without disk encryption are lost', 'Laptops', 'Low', 'Medium', 'Low', 'Reduce', 'Device management enforces encryption and screen lock', 'Low', 'Operations lead', 'Operations lead', '', '2026-12-15'],
    ],
    cites: citesOf('risk-assessment'),
    steps: [
      'Write the method first: the scales, the table that turns likelihood and impact into a rating, and the rating above which you must act. ISO 27001 asks for these criteria before the assessment.',
      'Go through your system inventory and ask what can happen to each system that holds customer data.',
      'Choose a treatment for each row, name the controls, and set a date for what is open.',
      'Have each risk owner accept the residual risk by name and date.',
      'Repeat it every year and after a significant change, and keep the old versions.',
    ],
    flags: [
      { heading: 'A register written the week before the audit', body: 'Nothing in it ever drove a decision, and the dates show it. Start it early and change it when things change.' },
      { heading: 'A generic list', body: 'The SOC 2 examination hangs off this document. Rows such as "natural disaster" with no asset and no owner are easy to spot.' },
      { heading: 'No fraud risk', body: 'SOC 2 criterion CC3.3 asks you to consider fraud. One or two rows are enough, for example payout or invoice fraud.' },
    ],
    faq: [
      { q: 'How many risks should a small company list?', a: 'As many as there are real ones for the systems in scope. Auditors do not count rows. They check that each has an owner, a decision and evidence that the decision was carried out.' },
      { q: 'Can one register cover SOC 2 and ISO 27001?', a: 'Yes. Both ask for identified, rated and treated risks. ISO 27001 adds written criteria, risk owners who approve the treatment plan, and acceptance of the residual risk.' },
      { q: 'Does HIPAA accept a risk register as the risk analysis?', a: 'It is a part of it. The HIPAA risk analysis must be written, dated and cover all protected health information in the organisation, so add the places where that data is stored and moved.' },
    ],
  },
  {
    slug: 'vendor-risk-assessment',
    updated: '2026-12-30',
    name: 'Vendor risk assessment',
    h1: 'Vendor risk assessment template',
    seo: {
      title: 'Vendor risk assessment template (Excel and CSV)',
      description:
        'A free vendor register and yearly review sheet for a SaaS company. Tracks data, risk rating, SOC 2 report, DPA or BAA and next review, with the clauses it answers.',
    },
    answer: [
      'Auditors ask two things about vendors: did you check them before you signed, and do you look again each year. One sheet answers both if it records what data each vendor touches, what evidence you read and what you decided.',
    ],
    sheet: 'Vendor register',
    columns: [
      { name: 'Vendor', width: 24, what: 'The legal name, as in the contract.' },
      { name: 'Service', width: 28, what: 'What you use it for.' },
      { name: 'Data it can see', width: 32, what: 'Customer content, account data, card data, health data, or none.' },
      { name: 'Country', width: 16, what: 'Where it stores and processes the data. You need it for GDPR transfers and DORA.' },
      { name: 'Risk', width: 11, options: LEVEL, what: 'High when it holds customer data or can stop your service.' },
      { name: 'Evidence read', width: 34, what: 'SOC 2 report with its period, ISO certificate with its scope, or answers to your questions.' },
      { name: 'Exceptions found', width: 34, what: 'What the report says went wrong, and why that is acceptable.' },
      { name: 'Contract', width: 20, options: ['DPA', 'BAA', 'DPA and BAA', 'None needed', 'Missing'], what: 'The data contract that is signed.' },
      { name: 'Incident notice', width: 17, what: 'Hours promised to you. It has to be shorter than what you promise customers.' },
      { name: 'Decision', width: 18, options: ['Approved', 'Approved with actions', 'Rejected', 'In review'], what: 'The outcome.' },
      { name: 'Owner', width: 20, what: 'Who reviewed it.' },
      { name: 'Reviewed', width: 13, what: 'Date of the last review.' },
      { name: 'Next review', width: 13, what: 'One year later for high risk vendors.' },
    ],
    rows: [
      ['Example Cloud Inc.', 'Hosting', 'All customer content, encrypted', 'Germany', 'High', 'SOC 2 Type 2, Oct 2025 to Sep 2026; ISO 27001 certificate', 'None', 'DPA and BAA', '72 hours', 'Approved', 'Head of engineering', '2026-11-10', '2027-11-10'],
      ['Example Desk Ltd', 'Support tickets', 'Names, emails, ticket text', 'United States', 'Medium', 'SOC 2 Type 2, Jan to Dec 2025', 'One late access review, fixed', 'DPA', '48 hours', 'Approved with actions', 'Operations lead', '2026-10-02', '2027-10-02'],
      ['Example Fonts', 'Design files', 'None', 'France', 'Low', 'Not needed', '', 'None needed', '', 'Approved', 'Design lead', '2026-09-20', ''],
    ],
    cites: citesOf('vendor-risk'),
    steps: [
      'List each vendor from the card statement and the single sign-on list. The two lists differ, and the difference is what auditors find.',
      'Rate each by the data it can see and by what happens if it stops.',
      'For high and medium vendors, get the SOC 2 report or ISO certificate and read the exceptions and the scope. Write one line on what you found.',
      'Check that the data contract is signed and that the notice hours fit inside the hours you promise to your customers.',
      'Set the next review date, and put it in the calendar of the owner.',
    ],
    flags: [
      { heading: 'A report filed unopened', body: 'Auditors ask what the exceptions were. PCI DSS and GDPR also expect you to know what the attestation covers.' },
      { heading: 'Certificates that do not cover the service', body: 'Read the scope. A vendor can be certified for one product and sell you another.' },
      { heading: 'No contract with a vendor that holds health data', body: 'A missing BAA is a direct HIPAA liability for you, even if nothing ever leaks. Error trackers and support desks are the usual gap.' },
    ],
    faq: [
      { q: 'Which vendors need a security review?', a: 'Every vendor that touches customer data or that your service depends on. For the others a line in the register with the rating "Low" is enough.' },
      { q: 'What if a vendor has no SOC 2 report?', a: 'Ask for an ISO 27001 certificate, a penetration test summary or written answers to a short questionnaire. Record what you received and who accepted the risk.' },
      { q: 'Is this the same as a GDPR sub-processor list?', a: 'No. The public sub-processor list has only the vendors that process customers\' personal data. It is a subset of this register, so keep one source and publish from it.' },
    ],
  },
  {
    slug: 'user-access-review',
    updated: '2026-12-30',
    name: 'User access review',
    h1: 'User access review template',
    seo: {
      title: 'User access review template (Excel and CSV)',
      description:
        'A free access review sheet that produces audit evidence: who has access, who approved it, what was revoked and when. For SOC 2, ISO 27001, PCI DSS and HITRUST.',
    },
    answer: [
      'User access reviews caused 15.6% of SOC 2 exceptions in one 2024 benchmark, and a review with no sign-off reads as one that did not happen. This sheet records the reviewer, the date, the decision for each account and the ticket that carried it out.',
    ],
    sheet: 'Access review',
    columns: [
      { name: 'System', width: 24, what: 'From your inventory. Start with production, the code host, the cloud account and the identity provider.' },
      { name: 'Account', width: 28, what: 'The user name or service account, from an export of the system.' },
      { name: 'Person', width: 24, what: 'Who uses it. A blank here is a finding.' },
      { name: 'Role', width: 20, what: 'The access level in the system.' },
      { name: 'Reason', width: 34, what: 'Why this person needs this level.' },
      { name: 'MFA', width: 9, options: ['Yes', 'No'], what: 'Enforced, not optional.' },
      { name: 'Last used', width: 13, what: 'Unused accounts are the easy ones to remove.' },
      { name: 'Decision', width: 14, options: ['Keep', 'Reduce', 'Remove'], what: 'One for each account.' },
      { name: 'Reviewer', width: 20, what: 'The system owner, and not the person reviewed.' },
      { name: 'Reviewed on', width: 13, what: 'Date of the decision.' },
      { name: 'Change ticket', width: 18, what: 'The ticket that removed or reduced the access.' },
      { name: 'Done on', width: 13, what: 'Date the change was made.' },
    ],
    rows: [
      ['Cloud console', 'anna@example.com', 'Anna Example', 'Administrator', 'On-call engineer', 'Yes', '2026-12-10', 'Keep', 'Head of engineering', '2026-12-12', '', ''],
      ['Cloud console', 'ben@example.com', 'Ben Example', 'Administrator', 'Moved to product in October', 'Yes', '2026-09-28', 'Reduce', 'Head of engineering', '2026-12-12', 'SEC-141', '2026-12-12'],
      ['Code host', 'ci-deploy', 'Service account', 'Write', 'Deploys from the pipeline', 'No', '2026-12-12', 'Keep', 'Head of engineering', '2026-12-12', '', ''],
      ['Support desk', 'carl@agency.example', 'Carl Example', 'Agent', 'Contract ended 30 November', 'Yes', '2026-11-29', 'Remove', 'Operations lead', '2026-12-12', 'SEC-142', '2026-12-12'],
    ],
    cites: citesOf('access-reviews'),
    steps: [
      'Export the user list from each system on the same day. Keep the exports, because the auditor tests whether the list was complete.',
      'Give each list to the owner of the system. Nobody reviews their own access.',
      'Decide for each account: keep, reduce or remove, with a reason.',
      'Open a ticket for each change, do it the same day, and write the ticket number and date back into the sheet.',
      'Sign it off and put the next one in the calendar. Quarterly is usual for SOC 2. PCI DSS asks for at least every six months.',
    ],
    flags: [
      { heading: 'No sign-off', body: 'A review without a name and a date reads as one that did not happen.' },
      { heading: 'A review outside the audit period', body: 'For a SOC 2 Type 2, at least one full review has to fall inside the observation window.' },
      { heading: 'Contractors and service accounts left out', body: 'They are not in the HR system, so nobody sees them leave. Start from the system export.' },
    ],
    faq: [
      { q: 'How often should user access reviews happen?', a: 'Quarterly is the common choice for SOC 2. PCI DSS requires at least every six months for accounts in the card environment. Pick one interval, write it in the policy and keep it.' },
      { q: 'Is a screenshot enough evidence?', a: 'A screenshot shows the access at one moment. The auditor also needs who reviewed it, when, what was decided and proof that removals were made.' },
      { q: 'Who should do the review?', a: 'The owner of each system, because that person knows who needs what. For the owner\'s own account, a second person signs.' },
    ],
  },
  {
    slug: 'records-of-processing',
    updated: '2026-12-30',
    name: 'Records of processing (ROPA)',
    h1: 'Records of processing template',
    seo: {
      title: 'GDPR records of processing (ROPA) template, Excel',
      description:
        'A free Article 30 record for a SaaS company, with controller and processor rows filled in as examples. The first document a GDPR regulator asks for.',
    },
    answer: [
      'Article 30 asks controllers and processors to keep a written record of what they do with personal data. It is the first thing a supervisory authority asks for, and not having one is an infringement on its own.',
      'Small companies are not exempt today: the exemption for fewer than 250 people falls away when processing is continuous, as it is in a SaaS product. A change signed on 16 December 2026 will limit the duty, below 1,000 staff, to high-risk processing and to core activities that need a data protection officer. It applies from the twentieth day after publication. Customers will still ask what you do with their data, so the table stays useful.',
    ],
    sheet: 'Records of processing',
    columns: [
      { name: 'Activity', width: 30, what: 'One business purpose for each row, for example "Support" or "Product analytics".' },
      { name: 'Our role', width: 13, options: ['Controller', 'Processor'], what: 'Decide for each activity. Most SaaS companies have both.' },
      { name: 'Purpose', width: 34, what: 'Why you do it. For a processor row: the service for the customer.' },
      { name: 'Lawful basis', width: 22, options: ['Contract', 'Legitimate interests', 'Consent', 'Legal obligation', 'Customer decides'], what: 'For controller rows. Article 30 does not list it, but every answer to a regulator needs it.' },
      { name: 'People', width: 24, what: 'Customers\' users, prospects, applicants, staff.' },
      { name: 'Data', width: 34, what: 'Categories, with special category data marked.' },
      { name: 'Recipients', width: 30, what: 'Vendors and others that receive it.' },
      { name: 'Transfers outside the EU', width: 34, what: 'Country and mechanism, for example standard contractual clauses.' },
      { name: 'Kept for', width: 26, what: 'A period that your systems enforce.' },
      { name: 'Security', width: 34, what: 'A general description of the measures.' },
      { name: 'System', width: 22, what: 'Where it is, so an access request can be answered.' },
      { name: 'Checked', width: 13, what: 'Date of the last check.' },
    ],
    rows: [
      ['Customer workspaces', 'Processor', 'Provide the product', 'Customer decides', 'Customers\' users and contacts', 'Names, emails, content they upload', 'Hosting, error tracking', 'United States: standard contractual clauses, module 3', 'Contract term plus 30 days', 'Encryption, SSO with MFA, access reviews', 'Production database', '2026-12-01'],
      ['Accounts and billing', 'Controller', 'Contracts and invoices', 'Contract', 'Account owners', 'Name, email, company, invoices', 'Payment provider, accounting', 'United States: standard contractual clauses, module 1', '7 years for invoices', 'Encryption, limited roles', 'Billing system', '2026-12-01'],
      ['Website analytics', 'Controller', 'Measure campaigns', 'Consent', 'Site visitors', 'Online identifiers, pages viewed', 'Analytics vendor', 'None', '13 months', 'Loads only after consent', 'Marketing site', '2026-12-01'],
      ['Hiring', 'Controller', 'Assess applicants', 'Legitimate interests', 'Applicants', 'CV, notes from interviews', 'Applicant tracking vendor', 'None', '6 months after the decision', 'Hiring team only', 'Applicant tracking', '2026-12-01'],
    ],
    cites: citesOf('data-inventory'),
    steps: [
      'Walk through the company by team and ask what personal data each one uses and in which tool.',
      'Decide the role for each activity. If you set the purpose, you are the controller, also inside your own product.',
      'Fill in recipients from the vendor register, so the two agree.',
      'Write a retention period only if a system enforces it. A period on paper beside old data is worse than none.',
      'Check it when you add a vendor or a feature, and at least once a year.',
    ],
    flags: [
      { heading: 'Processor rows only', body: 'Your marketing, billing and product analytics make you a controller. Most enforcement against SaaS companies lands there.' },
      { heading: 'No transfer column', body: 'A US vendor is a transfer. The record has to name the country and the safeguard.' },
      { heading: 'One row for "customer data"', body: 'A regulator reads by purpose. Split rows until each has one purpose and one retention period.' },
    ],
    faq: [
      { q: 'Do companies under 250 employees need records of processing?', a: 'Until the Omnibus IV change applies, nearly always, because running a SaaS product is not occasional processing. After it, organisations with fewer than 1,000 staff need records only for high-risk processing and for core activities that require a data protection officer.' },
      { q: 'What does a processor have to record?', a: 'Less than a controller: the names and contacts of each controller, the categories of processing done for them, transfers with safeguards, and a general description of security.' },
      { q: 'In which format must the record be?', a: 'In writing, which includes electronic form. A spreadsheet is fine if you can hand it over on request.' },
    ],
  },
  {
    slug: 'breach-notification-table',
    updated: '2026-12-30',
    name: 'Breach notification table',
    h1: 'Breach notification table template',
    seo: {
      title: 'Data breach notification table template (Excel)',
      description:
        'A filled-in table of who must be told, by when and under which clause: GDPR, HIPAA, PCI DSS, DORA, FedRAMP, California. Add your contract hours and contacts.',
    },
    answer: [
      'In an incident nobody has time to read a regulation. Keep one table in the incident plan with each party you owe a notice, the hours, the contact and who sends it. The legal deadlines are filled in. You add the ones from your contracts, which are usually shorter.',
      'To turn it into dates during an incident, use the <a href="/tools/breach-notification-deadlines">deadline calculator</a>.',
    ],
    sheet: 'Notification table',
    columns: [
      { name: 'Source', width: 18, what: 'The law, standard or contract that sets the deadline.' },
      { name: 'Applies when', width: 42, what: 'The condition. Delete the rows that can never apply to you.' },
      { name: 'Who to tell', width: 34, what: 'The party that must receive the notice.' },
      { name: 'Clock starts', width: 28, what: 'The moment you count from. Write it down in the incident.' },
      { name: 'Deadline', width: 26, what: 'From the rule, or from your contract.' },
      { name: 'Clause', width: 28, what: 'For the notice itself, and for the auditor.' },
      { name: 'Contact', width: 30, what: 'Portal, address or phone number, checked twice a year.' },
      { name: 'Who sends it', width: 20, what: 'A role on your team, with a deputy.' },
      { name: 'Notes', width: 60, what: 'Exceptions and follow-up reports.' },
    ],
    rows: [
      ...CLOCKS.map((c) => [name(c.slug), c.applies, c.tell, c.from, c.limit, c.cite, '', '', c.note ?? '']),
      ['Customer DPA', 'Personal data of that customer is affected', 'The customer\'s security contact', 'Awareness', 'Hours in the contract', 'Your DPA', '', '', 'List each customer whose contract is shorter than your standard.'],
      ['Customer MSA', 'Any security incident that affects the service', 'The customer', 'As the contract says', 'Hours in the contract', 'Your MSA', '', '', ''],
      ['Cyber insurance', 'Any incident that may lead to a claim', 'Your insurer', 'As the policy says', 'Hours in the policy', 'Your policy', '', '', 'Read the notice clause before you need it.'],
    ],
    cites: citesOf('incident-notification'),
    steps: [
      'Delete the rows that cannot apply to you, for example FedRAMP without a federal customer.',
      'Go through your signed DPAs, BAAs and MSAs and add each notice period that differs from your standard.',
      'Fill in the contacts and the person who sends each notice. Test the links and numbers.',
      'Sort by deadline. The first row is the clock your incident plan has to meet at night.',
      'Use it in the yearly tabletop exercise and note what was missing.',
    ],
    flags: [
      { heading: 'Counting from the end of the investigation', body: 'Most clocks start at awareness, discovery or suspicion. Under HIPAA it is the day somebody should have known.' },
      { heading: 'Only the law, without the contracts', body: 'GDPR gives a processor no number, and the customer\'s DPA gives 24 or 48 hours. The contract is the deadline you will miss first.' },
    ],
    faq: [
      { q: 'What is the difference between an incident and a breach?', a: 'An incident is any event that harms or threatens your systems. A breach is an incident in which protected data was lost, altered or disclosed. The notification duties mostly attach to breaches, though DORA also covers outages.' },
      { q: 'Do I have to notify if the data was encrypted?', a: 'Often not. HIPAA excludes data secured to HHS guidance, California covers unencrypted data, and GDPR lets you skip notice to individuals if the data was unintelligible. Record why you decided so.' },
    ],
  },
  {
    slug: 'offboarding-checklist',
    updated: '2026-12-30',
    name: 'Offboarding checklist',
    h1: 'Employee offboarding checklist',
    seo: {
      title: 'Employee offboarding security checklist (Excel)',
      description:
        'A free offboarding checklist that leaves audit evidence: access removed the same day, devices returned, shared secrets changed. For SOC 2, ISO 27001 and HIPAA.',
    },
    answer: [
      'Late terminations are one of the four most common SOC 2 exceptions. The usual case is a contractor who kept a login for three weeks. Use one copy of this list for each person who leaves, contractors included, and keep it with the date each step was done.',
    ],
    sheet: 'Offboarding',
    columns: [
      { name: 'Step', width: 50, what: 'What has to be done.' },
      { name: 'When', width: 24, what: 'In relation to the last working hour.' },
      { name: 'Who', width: 20, what: 'The role that does it.' },
      { name: 'Applies', width: 11, options: ['Yes', 'No'], what: 'Mark "No" with a reason. Do not delete the row.' },
      { name: 'Done on', width: 18, what: 'Date and time.' },
      { name: 'Evidence', width: 34, what: 'Ticket, log export or screenshot.' },
    ],
    rows: [
      ['Leaving date and hour confirmed in writing', 'On notice', 'HR or manager', '', '', ''],
      ['Identity provider account disabled, sessions ended', 'At the last hour', 'IT', '', '', ''],
      ['Systems outside single sign-on: account removed (list each)', 'Same day', 'IT', '', '', ''],
      ['Cloud, database and code host access removed', 'Same day', 'Engineering', '', '', ''],
      ['Personal access tokens, SSH keys and API keys revoked', 'Same day', 'Engineering', '', '', ''],
      ['Shared passwords and secrets the person knew changed', 'Within a week', 'Engineering', '', '', ''],
      ['Email forwarded or closed, out-of-office set', 'Same day', 'IT', '', '', ''],
      ['Laptop, phone and security keys returned', 'Within a week', 'Manager', '', '', ''],
      ['Device wiped and removed from device management', 'After return', 'IT', '', '', ''],
      ['Files and accounts owned by the person given to a new owner', 'Before the last day', 'Manager', '', '', ''],
      ['Reminder of the confidentiality agreement sent', 'Last day', 'HR or manager', '', '', ''],
      ['Removed from on-call, incident contacts and vendor accounts', 'Same day', 'Engineering', '', '', ''],
      ['Checklist reviewed and signed', 'Within a week', 'Security owner', '', '', ''],
    ],
    cites: citesOf('joiners-leavers'),
    steps: [
      'Fill in the systems that are not behind single sign-on once, in the master copy. That list is why offboarding takes long, and the reason to move systems to SSO.',
      'Open a copy as soon as somebody gives notice, with the leaving hour.',
      'Do the access steps in the last working hour, in one session.',
      'Write the time of each step. The auditor compares it with the leaving date.',
      'Use the same list for a change of role, and remove the old access.',
    ],
    flags: [
      { heading: 'Contractors', body: 'HR may not know that they left. Give each contract an end date in the identity provider, so access ends without a ticket.' },
      { heading: 'Tokens that outlive the account', body: 'Disabling the login does not always revoke keys made with it. Check the code host and the cloud account.' },
    ],
    faq: [
      { q: 'How fast must access be removed when someone leaves?', a: 'As fast as your own policy says, because the auditor tests you against it. HIPAA asks for termination procedures, and PCI DSS for immediate revocation. The same day is a rule that most small teams can keep.' },
      { q: 'What evidence do auditors want for offboarding?', a: 'For a sample of leavers: the leaving date from HR, and the time each access was removed. A dated checklist or ticket for each person covers it.' },
    ],
  },
  {
    slug: 'ai-system-inventory',
    updated: '2026-12-30',
    name: 'AI system inventory',
    h1: 'AI system inventory template',
    seo: {
      title: 'AI system inventory template for the EU AI Act',
      description:
        'A free inventory of AI features with role, risk tier, model vendor, data and transparency duties, for the EU AI Act and for the AI questions in security reviews.',
    },
    answer: [
      'The EU AI Act does not order most companies to keep an AI inventory, but you cannot decide your role or risk tier without one, and enterprise buyers ask for it anyway. Give each feature its own row, because one recruitment module can be high risk while the rest of the product is not.',
    ],
    sheet: 'AI inventory',
    columns: [
      { name: 'Feature or tool', width: 30, what: 'One row for each use, including internal tools.' },
      { name: 'What it does', width: 38, what: 'Input, output, and who acts on the output.' },
      { name: 'Model and vendor', width: 28, what: 'Your own model or the vendor behind the API.' },
      { name: 'Our role', width: 13, options: ['Provider', 'Deployer'], what: 'Provider of what you sell under your name. Deployer of vendor tools you use.' },
      { name: 'Used in the EU', width: 14, options: ['Yes', 'No'], what: 'Sold there, or output used there.' },
      { name: 'Annex III area', width: 28, what: 'Employment, education, credit, essential services and the others, or "None".' },
      { name: 'Tier', width: 14, options: ['Prohibited', 'High risk', 'Limited risk', 'Minimal'], what: 'The result.' },
      { name: 'Why', width: 40, what: 'The reasoning in one sentence. This is what you show when asked.' },
      { name: 'Personal data', width: 28, what: 'What goes into prompts or training.' },
      { name: 'Trains on customer data', width: 14, options: ['Yes', 'No'], what: 'The first question of every buyer.' },
      { name: 'Transparency', width: 34, what: 'Where users are told, and how output is marked.' },
      { name: 'Owner', width: 20, what: 'One person.' },
      { name: 'Checked', width: 13, what: 'Again when the feature or the model changes.' },
    ],
    rows: [
      ['Support assistant', 'Answers product questions from the help centre; user reads the answer', 'Vendor model by API', 'Provider', 'Yes', 'None', 'Limited risk', 'Interacts with people; no decision about them', 'Question text, account name', 'No', 'Label in the chat window; machine-readable marking of answers', 'Product lead', '2026-12-10'],
      ['CV ranking', 'Orders applicants for a recruiter', 'Vendor model by API', 'Provider', 'Yes', 'Employment', 'High risk', 'Annex III lists recruitment and selection', 'CV, answers', 'No', 'Notice to applicants; oversight by the recruiter', 'Product lead', '2026-12-10'],
      ['Code completion', 'Suggests code to our engineers', 'Vendor tool', 'Deployer', 'Yes', 'None', 'Minimal', 'Internal aid; engineer reviews all code', 'None', 'No', 'Not needed', 'Head of engineering', '2026-12-10'],
    ],
    cites: [{ slug: 'eu-ai-act', cite: 'Arts. 3, 5, 6, Annexes I and III', item: 'ai-systems' }],
    steps: [
      'List each feature that calls a model and each AI tool your staff uses.',
      'Set the role. If you sell the feature under your name you are the provider, whoever trained the model.',
      'Rule out prohibited practices, then check the closed list in Annex III. Record the reason in one sentence.',
      'For limited risk, write where the disclosure and the marking are. For high risk, plan for 2 December 2027.',
      'Update the row before a new feature ships.',
    ],
    flags: [
      { heading: 'One row for "our AI"', body: 'The tier belongs to the use. Split by feature.' },
      { heading: 'Deployer of your own product', body: 'Your customers are the deployers. You are the provider of what you sell.' },
      { heading: 'The HR module forgotten', body: 'Companies that are sure they are outside Annex III often have one recruitment or performance feature inside it.' },
    ],
    faq: [
      { q: 'Does the EU AI Act require an AI inventory?', a: 'Not by name for most companies. You need the information to know your role and risk tier, and to answer customers, so the inventory is the practical first step.' },
      { q: 'Should internal tools be in it?', a: 'Yes, in short form. You are their deployer, the literacy duty covers the people who use them, and a tool that evaluates staff can be high risk.' },
    ],
  },
];

for (const t of TEMPLATES) {
  for (const r of t.rows) if (r.length !== t.columns.length) throw new Error(`templates ${t.slug}: a row has ${r.length} cells for ${t.columns.length} columns`);
  for (const c of t.cites) {
    const f = bySlug.get(c.slug);
    if (!f) throw new Error(`templates ${t.slug}: no framework ${c.slug}`);
    const ids = [...f.procedures, ...(f.nonNormal ?? [])].flatMap((p) => p.items.map((i) => i.id));
    if (c.item && !ids.includes(c.item)) throw new Error(`templates ${t.slug}: ${c.slug} has no item ${c.item}`);
  }
}

export const templatePath = (t: Template): string => `/templates/${t.slug}`;
export const templateFiles = (t: Template) => ({ csv: `/templates/${t.slug}.csv`, xlsx: `/templates/${t.slug}.xlsx` });

export const TEMPLATES_HUB = {
  path: '/templates',
  name: 'Compliance templates',
  title: 'Free compliance checklists and templates (Excel, CSV)',
  description:
    'Free Excel and CSV downloads for SaaS companies: SOC 2, ISO 27001, GDPR, HIPAA and more as checklists, plus a risk register, access review and other working records.',
};
