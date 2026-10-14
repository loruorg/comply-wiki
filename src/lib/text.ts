const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
];

/**
 * Spelled-out counts for running copy, derived from the registry rather than
 * typed into a sentence. A page that says "twelve frameworks" above a table
 * listing six has already lost the reader's trust on the one thing this site
 * sells, so the number is never written by hand.
 */
export function numberWord(n: number): string {
  return WORDS[n] ?? String(n);
}

export function plural(n: number, singular: string, pluralForm = `${singular}s`): string {
  return n === 1 ? singular : pluralForm;
}

/** The first sentence of a passage, for index rows that cannot carry the whole. */
export function firstSentence(s: string): string {
  const m = s.match(/^.+?[.!?](?=\s+[A-Z]|$)/);
  return (m ? m[0] : s).trim();
}

export function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
