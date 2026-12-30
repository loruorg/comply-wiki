import { CONTROLS } from './crosswalk';
import { QUESTIONS } from './finder';
import { frameworks } from './frameworks';
import { SPEC_LABELS } from './types';
import { numberWord } from '@/lib/text';

export interface Question {
  question: string;
  /** Plain text. */
  answer: string;
  /** The page with more on it. */
  link?: { href: string; label: string };
}

const names = frameworks.map((f) => f.designation);
const facts = numberWord(Object.keys(SPEC_LABELS).length);

/** The questions at the foot of the index. */
export const FAQ: Question[] = [
  {
    question: 'What is comply.wiki?',
    answer: `A free reference to ${frameworks.length} compliance frameworks. Each has one page that says whether it binds you, how long the work takes, what it costs, and every item you have to finish.`,
  },
  {
    question: 'Who is it for?',
    answer: 'Founders, engineering leads and first security hires at SaaS companies whose customer has asked for a SOC 2 report, an ISO certificate, a BAA or a DPA. Costs and times are ranges for a company of about twenty people that starts near zero.',
  },
  { question: 'Which frameworks does it cover?', answer: `${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`, link: { href: '#index-h', label: 'See the index' } },
  { question: 'How do I find out which frameworks bind my company?', answer: `The index has ${numberWord(QUESTIONS.length)} statements about a company. Tick what is true of yours, and it marks the frameworks that follow and says whether a law, a card brand or a buyer asks for each.` },
  { question: 'What does it cost?', answer: 'Nothing. There is no paid plan, no account and no email form, and the full checklists are on the pages.' },
  { question: 'How do I use a checklist?', answer: 'Each item names a thing that must exist and the state it must be in. Tick an item when it is in that state. Your browser keeps the progress, so another device shows the list unticked.', link: { href: '/soc-2#checklist', label: 'Open the SOC 2 checklist' } },
  { question: 'Can I compare two frameworks?', answer: `Yes. Choose any two and see the same ${facts} facts side by side, among them the time to a first result and the cost in the first year.`, link: { href: '/compare', label: 'Compare frameworks' } },
  { question: 'I need more than one framework. Is any work shared?', answer: `The crosswalk lists ${CONTROLS.length} controls that several frameworks ask for, with the clause each one cites. You build such a control once.`, link: { href: '/crosswalk', label: 'Open the crosswalk' } },
  { question: 'How do I follow the deadlines?', answer: 'One board has the dates from all framework pages. Subscribe to its calendar feed, and your calendar follows when a date moves.', link: { href: '/deadlines', label: 'See the dates' } },
  { question: 'Is this a replacement for compliance software?', answer: 'No. Compliance software connects to your systems and collects evidence for an audit. comply.wiki does neither. It tells you what the work is, so you can decide what to buy and what to do yourself.' },
  { question: 'Where do the facts come from?', answer: 'From the statute, the standards body or the enforcing agency. Each framework page lists its sources and marks the primary ones. Audit firms publish no price lists, so most cost figures come from practitioners, and the pages say so.', link: { href: '/about', label: 'How the site is maintained' } },
  { question: 'Is it legal advice?', answer: 'No. Whether a framework binds you depends on facts about your company that a page cannot know. Ask a lawyer, auditor or assessor before you act on something that matters.' },
  { question: 'Can my coding agent read it?', answer: 'Yes. Connect it to the MCP server at https://comply.wiki/mcp, which needs no key. Without MCP, add .md to the address of any page to get it as Markdown, for example /soc-2.md. The web page of each framework also has a prompt to copy. It tells an agent to check your repository against the checklist.', link: { href: '/integrations/mcp', label: 'Connect your assistant' } },
];
