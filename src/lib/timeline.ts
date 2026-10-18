import { frameworks, codeOf } from '@/data/frameworks';
import type { SectionKey } from '@/data/types';

/** Every milestone in the book, oldest first, with the page it comes from. */
export interface BookDate {
  date: string;
  label: string;
  tentative: boolean;
  slug: string;
  designation: string;
  code: string;
  section: SectionKey;
}

export const BOOK_DATES: BookDate[] = frameworks
  .flatMap((f) =>
    f.milestones.map((m) => ({
      date: m.date,
      label: m.label,
      tentative: !!m.tentative,
      slug: f.slug,
      designation: f.designation,
      code: codeOf(f),
      section: f.section,
    })),
  )
  .sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));
