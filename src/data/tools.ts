import { CLOCKS } from './clocks';
import { CONTROLS } from './crosswalk';
import { frameworks } from './frameworks';
import { numberWord, capitalise } from '@/lib/text';

/** The free tools: two with their own page under /tools, the rest on the pages they belong to. */
export interface Tool {
  path: string;
  name: string;
  title: string;
  description: string;
  /** Date of the last change, YYYY-MM-DD. Feeds the sitemap only. */
  updated: string;
}

export const BREACH_TOOL: Tool = {
  path: '/tools/breach-notification-deadlines',
  name: 'Breach notification deadline calculator',
  title: 'Breach notification deadline calculator: GDPR, HIPAA',
  description: `Enter when you became aware of an incident and see ${numberWord(CLOCKS.length)} notification deadlines in your time zone: GDPR, HIPAA, PCI DSS, DORA, California and more, with the clause.`,
  updated: '2027-01-01',
};

export const COST_TOOL: Tool = {
  path: '/tools/compliance-cost-calculator',
  name: 'Compliance cost calculator',
  title: 'Compliance cost calculator: SOC 2, ISO 27001 and more',
  description: `Pick the frameworks you need and see first-year cost, hours and months for a 20-person SaaS company. Counts shared work once. Covers ${frameworks.length} frameworks, no email needed.`,
  updated: '2026-12-30',
};

export const TOOL_PAGES: Tool[] = [COST_TOOL, BREACH_TOOL];

export const TOOLS_HUB = {
  path: '/tools',
  name: 'Free compliance tools',
  title: 'Free compliance tools for SaaS companies | comply.wiki',
  description:
    'Work out which frameworks bind you, what they cost, how much work they share and when each deadline falls. Free tools in the browser, with no account and no email.',
};

/** Tools that live on another page. */
export const TOOLS_ELSEWHERE: { href: string; name: string; text: string }[] = [
  { href: '/#fd-h', name: 'Scope finder', text: 'Tick what is true of your company and see which frameworks bind you, and whether a law or a buyer asks.' },
  { href: '/compare', name: 'Framework comparison', text: `Any two of ${frameworks.length} frameworks on the same facts, side by side.` },
  { href: '/crosswalk', name: 'Shared controls crosswalk', text: `${capitalise(numberWord(CONTROLS.length))} controls that several frameworks ask for, in the order to build them, with every clause.` },
  { href: '/deadlines', name: 'Deadline board and calendar', text: 'Every compliance date ahead, with the days left, and a feed your calendar can follow.' },
  { href: '/soc-2#checklist', name: 'Schedule planner', text: 'On each framework page: enter the date you need the result and see if starting today makes it.' },
];
