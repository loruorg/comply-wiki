/**
 * Facts about compliance software, each from the vendor's own page or
 * repository. The page at /alternatives/vanta prints them. The weekly facts
 * routine reads every source again and moves `checked`.
 */
export interface Vendor {
  id: string;
  name: string;
  kind: string;
  /** Who runs it, and what the licence allows. */
  hosting: string;
  /** The price the vendor publishes, or that it publishes none. */
  price: string;
  /** What it is a good fit for, in one sentence. */
  fit: string;
  /** What to know before you choose it. */
  note: string;
  sources: { label: string; url: string }[];
  /** Date the sources were read, YYYY-MM-DD. */
  checked: string;
}

export const VANTA: Vendor = {
  id: 'vanta',
  name: 'Vanta',
  kind: 'Hosted platform',
  hosting: 'Hosted by the vendor, proprietary',
  price: 'None published. You get a quote after a demo.',
  fit: 'Teams that use many SaaS tools and want evidence collected from all of them.',
  note: 'Its page names integrations with more than 400 tools, and it has a directory of auditors.',
  sources: [{ label: 'Vanta, plans and pricing', url: 'https://www.vanta.com/pricing' }],
  checked: '2026-12-31',
};

export const VENDORS: Vendor[] = [
  {
    id: 'probo',
    name: 'Probo',
    kind: 'Open source platform',
    hosting: 'Self-hosted under the MIT licence, or hosted by the vendor',
    price: 'Self-hosted: free. With a compliance officer who runs the programme: from $10,000 a year.',
    fit: 'An engineering team that wants to own the data, or a small company that wants the work done for it.',
    note: 'MIT is the most permissive licence in this list. It covers risks, controls, vendors, access reviews and documents.',
    sources: [
      { label: 'Probo, pricing', url: 'https://www.probo.com/pricing' },
      { label: 'Probo, source repository', url: 'https://github.com/getprobo/probo' },
    ],
    checked: '2026-12-31',
  },
  {
    id: 'ciso-assistant',
    name: 'CISO Assistant',
    kind: 'Open source platform',
    hosting: 'Self-hosted under AGPLv3, or paid editions hosted or on your servers',
    price: 'Community: free. Pro hosted: €39 per contributor a month, billed yearly. Pro on your servers: from €2,400 a year.',
    fit: 'Teams with several frameworks, European ones included.',
    note: 'The repository lists more than 200 frameworks with mappings between them. The enterprise folder has a commercial licence.',
    sources: [
      { label: 'intuitem, CISO Assistant pricing', url: 'https://intuitem.com/pricing/' },
      { label: 'CISO Assistant, source repository', url: 'https://github.com/intuitem/ciso-assistant-community' },
    ],
    checked: '2026-12-31',
  },
  {
    id: 'comp-ai',
    name: 'Comp AI',
    kind: 'Open source and hosted platform',
    hosting: 'Community Edition self-hosted under AGPLv3. Comp AI Cloud is proprietary.',
    price: 'Community Edition: free. Cloud: none published, a quote after a call.',
    fit: 'Teams that want a hosted product close to Vanta, with a free edition to test first.',
    note: 'The Cloud product is a separate codebase. What you test in the Community Edition is not what you buy.',
    sources: [
      { label: 'Comp AI, pricing', url: 'https://www.trycomp.ai/pricing' },
      { label: 'Comp AI Community Edition, source repository', url: 'https://github.com/trycompai/comp' },
    ],
    checked: '2026-12-31',
  },
  {
    id: 'eramba',
    name: 'eramba',
    kind: 'GRC software',
    hosting: 'On your servers, or hosted in the EU or the US in the Enterprise edition',
    price: 'Community on your servers: free. Enterprise: €2,500 a year on your servers, €5,000 hosted, for unlimited users.',
    fit: 'Companies with a security team that wants a flat price.',
    note: 'The code is open to read, but the vendor says it is not open source, and the licence does not let you change it.',
    sources: [
      { label: 'eramba, editions and prices', url: 'https://www.eramba.org/' },
      { label: 'eramba, questions on licence and billing', url: 'https://www.eramba.org/faqs' },
    ],
    checked: '2026-12-31',
  },
  {
    id: 'secureframe',
    name: 'Secureframe',
    kind: 'Hosted platform',
    hosting: 'Hosted by the vendor, proprietary',
    price: 'Fundamentals from $7,500 a year with one framework. Higher plans by quote.',
    fit: 'Teams that want the same kind of product as Vanta with a published starting price.',
    note: 'Its page names more than 300 integrations. Single sign-on is in the higher plan.',
    sources: [{ label: 'Secureframe, packages', url: 'https://secureframe.com/pricing' }],
    checked: '2026-12-31',
  },
];

export const ALTERNATIVES = {
  path: '/alternatives/vanta',
  name: 'Vanta alternatives',
  title: 'Vanta alternatives: open source, prices and no platform',
  description:
    'Alternatives to Vanta for a small SaaS company, with licence, hosting and published price from each vendor\'s own page, and when a spreadsheet is enough.',
  /** Date of the last change to the page text, YYYY-MM-DD. Feeds the sitemap only. */
  updated: '2026-12-30',
};
