/**
 * The scope finder on the index page: plain statements a reader ticks, each
 * pointing at the pages it pulls in and how. Every statement restates a
 * framework's own condition, so a change to a threshold there must be made
 * here too; the build checks the slugs.
 */
export type How = 'law' | 'cards' | 'buyers' | 'often' | 'organiser';

export const HOW_TAG: Record<How, string> = {
  law: 'Binds by law',
  cards: 'Card brand rules',
  buyers: 'Buyers require',
  often: 'Often asked',
  organiser: 'Organises the rest',
};

export interface Question {
  /** Short and stable: it is kept in the URL. */
  id: string;
  text: string;
  finds: { slug: string; how: How }[];
}

export const QUESTIONS: Question[] = [
  {
    id: 'eu',
    text: 'You sell to people in the EU, have an office there, or your site tracks visitors there',
    finds: [{ slug: 'gdpr', how: 'law' }],
  },
  {
    id: 'ca',
    text: 'You do business in California with over $28,488,750 in revenue, buy, sell or share data on 100,000+ Californians, or earn half your revenue from selling or sharing it',
    finds: [{ slug: 'ccpa', how: 'law' }],
  },
  {
    id: 'us-sec',
    text: 'US business buyers run a security review before they sign',
    finds: [{ slug: 'soc-2', how: 'buyers' }],
  },
  {
    id: 'intl',
    text: 'Buyers or tenders outside the US ask for a certificate',
    finds: [
      { slug: 'iso-27001', how: 'buyers' },
      { slug: 'iso-27701', how: 'often' },
    ],
  },
  {
    id: 'health',
    text: 'You handle patient data for US health plans, providers, or their vendors',
    finds: [
      { slug: 'hipaa', how: 'law' },
      { slug: 'hitrust', how: 'often' },
    ],
  },
  {
    id: 'cards',
    text: 'You take card payments, or your code serves a payment page',
    finds: [{ slug: 'pci-dss', how: 'cards' }],
  },
  {
    id: 'ai',
    text: 'You ship an AI feature that is used in the EU',
    finds: [{ slug: 'eu-ai-act', how: 'law' }],
  },
  {
    id: 'fin',
    text: 'You sell to EU banks, insurers, investment or payment firms, or to their vendors',
    finds: [{ slug: 'dora', how: 'buyers' }],
  },
  {
    id: 'fed',
    text: 'You want to sell cloud services to US federal agencies',
    finds: [{ slug: 'fedramp', how: 'buyers' }],
  },
];

/** Lit when two or more other pages are: one control set mapped to all of them. */
export const ORGANISER = 'nist-csf';
