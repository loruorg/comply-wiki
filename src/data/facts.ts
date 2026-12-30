import { frameworks } from './frameworks';
import { itemCount } from './types';

export const TOTAL_ITEMS = frameworks.reduce((n, f) => n + itemCount(f), 0);

/**
 * The key facts, in the same words on the index, /about, llms.txt and the README. check-dist fails
 * when the README differs.
 */
export const KEY_FACTS: { label: string; text: string }[] = [
  {
    label: 'What it is',
    text: `A reference to the ${frameworks.length} compliance frameworks SaaS companies get asked for, with a full checklist for each: ${TOTAL_ITEMS} items in all.`,
  },
  { label: 'Price', text: 'Free. There is no paid plan, no account and no email form.' },
  { label: 'How to start', text: 'Open the page of the framework you were asked for. If you do not know which ones bind you, tick the statements on the index.' },
  { label: 'What is different', text: 'All framework pages have the same structure, so you can compare any two line by line. Claims cite the statute, standard or agency behind them.' },
  { label: 'What it is not', text: 'Legal advice. A finished checklist does not make a company compliant or certified.' },
];
