import { bySlug } from './frameworks';

/**
 * Every notification deadline on the site, in one list: who has to be told,
 * from which moment the clock runs and how long it is. The calculator at
 * /tools/breach-notification-deadlines adds a start time; the template at
 * /templates/breach-notification-table is the same list to keep. Each rule
 * names the checklist item it comes from, and the build checks that item.
 */
export interface Clock {
  id: string;
  /** Framework slug. */
  slug: string;
  /** Checklist item that carries the rule. */
  item: string;
  /** The reader's position under which the rule applies. */
  applies: string;
  /** Who has to be told. */
  tell: string;
  /** What starts the clock. */
  from: string;
  /** The limit in words. */
  limit: string;
  /** The limit as a number, where the rule sets one. Days are calendar days. */
  length?: { n: number; unit: 'minutes' | 'hours' | 'days' };
  cite: string;
  note?: string;
}

export const CLOCKS: Clock[] = [
  {
    id: 'fedramp-d',
    slug: 'fedramp',
    item: 'fr-inc-report',
    applies: 'FedRAMP Class D service, incident not yet rated',
    tell: 'FedRAMP and each agency customer',
    from: 'Incident identified',
    limit: '15 minutes',
    length: { n: 15, unit: 'minutes' },
    cite: 'IEC-CSO-IIR',
    note: 'An unrated reportable incident counts as PAIN-5.',
  },
  {
    id: 'fedramp-c',
    slug: 'fedramp',
    item: 'fr-inc-report',
    applies: 'FedRAMP Class C service, incident not yet rated',
    tell: 'FedRAMP and each agency customer',
    from: 'Incident identified',
    limit: '1 hour',
    length: { n: 1, unit: 'hours' },
    cite: 'IEC-CSO-IIR',
  },
  {
    id: 'fedramp-b',
    slug: 'fedramp',
    item: 'fr-inc-report',
    applies: 'FedRAMP Class B service, incident not yet rated',
    tell: 'FedRAMP and each agency customer',
    from: 'Incident identified',
    limit: '6 hours',
    length: { n: 6, unit: 'hours' },
    cite: 'IEC-CSO-IIR',
  },
  {
    id: 'dora-customer',
    slug: 'dora',
    item: 'dora-incident',
    applies: 'You serve an EU bank, insurer or other financial entity',
    tell: 'The customer\'s regulator, by the customer',
    from: 'Customer becomes aware',
    limit: '24 hours at the latest',
    length: { n: 24, unit: 'hours' },
    cite: '2025/301 Art. 5',
    note: 'And within 4 hours of classifying the incident as major, if that comes first. If it classifies the incident after the 24 hours, it has 4 hours from then. Your contract sets your own, earlier window.',
  },
  {
    id: 'gdpr-authority',
    slug: 'gdpr',
    item: 'breach-notify-sa',
    applies: 'You are the controller of the personal data',
    tell: 'The supervisory authority',
    from: 'Awareness',
    limit: '72 hours',
    length: { n: 72, unit: 'hours' },
    cite: 'Art. 33(1)',
    note: 'Weekends count. Not needed if a risk to people is unlikely. Give reasons if you are late.',
  },
  {
    id: 'gdpr-controller',
    slug: 'gdpr',
    item: 'breach-notify-controller',
    applies: 'You are a processor of the personal data',
    tell: 'Each affected customer (the controller)',
    from: 'Awareness',
    limit: 'Without undue delay',
    cite: 'Art. 33(2)',
    note: 'The law gives no number. Customer DPAs usually set 24 or 48 hours.',
  },
  {
    id: 'gdpr-people',
    slug: 'gdpr',
    item: 'breach-notify-individuals',
    applies: 'You are the controller and the risk to people is high',
    tell: 'The affected people',
    from: 'Awareness',
    limit: 'Without undue delay',
    cite: 'Art. 34',
    note: 'Not needed if the data was unintelligible, for example encrypted.',
  },
  {
    id: 'pci-visa',
    slug: 'pci-dss',
    item: 'breach-acquirer',
    applies: 'Card data may be compromised',
    tell: 'Your acquirer and Visa',
    from: 'Reasonable suspicion',
    limit: '3 calendar days',
    length: { n: 3, unit: 'days' },
    cite: 'Visa WTDIC',
    note: 'An incident report follows within 3 more days. Tell your acquirer at once, because the merchant agreement can be stricter.',
  },
  {
    id: 'ai-incident',
    slug: 'eu-ai-act',
    item: 'ai-incident-report',
    applies: 'You provide a high-risk AI system in the EU (Annex III from 2 December 2027)',
    tell: 'The market surveillance authority',
    from: 'Awareness of a serious incident',
    limit: '15 days',
    length: { n: 15, unit: 'days' },
    cite: 'Art. 73',
    note: '10 days after a death. 2 days for a widespread infringement or a disruption of critical infrastructure.',
  },
  {
    id: 'ai-incident-deployer',
    slug: 'eu-ai-act',
    item: 'ai-incident-report',
    applies: 'You deploy a high-risk AI system in the EU (Annex III from 2 December 2027)',
    tell: 'The provider first, then the importer or distributor and the authority',
    from: 'Serious incident identified',
    limit: 'Immediately',
    cite: 'Art. 26(5)',
    note: 'If you cannot reach the provider, its deadlines apply to you.',
  },
  {
    id: 'ca-residents',
    slug: 'ccpa',
    item: 'pra-notify',
    applies: 'Unencrypted personal data of California residents',
    tell: 'The affected residents',
    from: 'Discovery',
    limit: '30 calendar days',
    length: { n: 30, unit: 'days' },
    cite: 'Civ. Code 1798.82',
    note: 'Above 500 residents, the Attorney General also gets a sample within 15 days. If you hold the data for a customer, tell the customer immediately.',
  },
  {
    id: 'hipaa-ce',
    slug: 'hipaa',
    item: 'breach-notify-ce',
    applies: 'You are a business associate and the health data was not encrypted to HHS guidance',
    tell: 'The covered entity, your customer',
    from: 'Discovery, or when you should have known',
    limit: 'Without unreasonable delay, 60 calendar days at most',
    length: { n: 60, unit: 'days' },
    cite: '164.410(b)',
    note: 'BAAs commonly set 24 hours to 15 days. That is the deadline you are held to.',
  },
  {
    id: 'hitrust-event',
    slug: 'hitrust',
    item: 'ht-event-notify',
    applies: 'You hold a HITRUST certificate and the event is in scope',
    tell: 'HITRUST',
    from: 'Start of the investigation',
    limit: 'On confirmation, or after 60 days',
    length: { n: 60, unit: 'days' },
    cite: 'Assessment Handbook v1.2, 15.3.1',
  },
];

for (const c of CLOCKS) {
  const f = bySlug.get(c.slug);
  const ids = f ? [...f.procedures, ...(f.nonNormal ?? [])].flatMap((p) => p.items.map((i) => i.id)) : [];
  if (!ids.includes(c.item)) throw new Error(`clocks ${c.id}: ${c.slug} has no item ${c.item}`);
}
