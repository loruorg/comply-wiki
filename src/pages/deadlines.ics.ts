import type { APIRoute } from 'astro';
import { BOOK_DATES } from '@/lib/timeline';
import { SITE } from '@/lib/site';

/**
 * Every date in the book as a calendar feed. Subscribe once; each event is an
 * all-day entry that links back to its page. RFC 5545: CRLF line ends, lines
 * folded at 75 octets, text escaped.
 */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line: string) => {
  const out: string[] = [];
  let rest = Buffer.from(line, 'utf8');
  while (rest.length > 75) {
    let cut = out.length ? 74 : 75;
    while (cut > 0 && (rest[cut]! & 0xc0) === 0x80) cut--;
    out.push(rest.subarray(0, cut).toString('utf8'));
    rest = rest.subarray(cut);
  }
  out.push(rest.toString('utf8'));
  return out.join('\r\n ');
};
const day = (iso: string) => iso.replaceAll('-', '');
const next = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

export const GET: APIRoute = () => {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${SITE.name}//Dates ahead//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${SITE.name} compliance dates`,
    'X-WR-CALDESC:Dates from every framework page on comply.wiki',
    'REFRESH-INTERVAL;VALUE=DURATION:P1D',
    'X-PUBLISHED-TTL:P1D',
  ];
  for (const d of BOOK_DATES) {
    const url = `${SITE.url}/${d.slug}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${d.slug}-${day(d.date)}-${Buffer.from(d.label).toString('base64url').slice(0, 16)}@${SITE.name}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(d.date)}`,
      `DTEND;VALUE=DATE:${day(next(d.date))}`,
      `SUMMARY:${esc(`${d.designation}: ${d.label}${d.tentative ? ' (proposed)' : ''}`)}`,
      `DESCRIPTION:${esc(`${d.code}, ${d.designation}. ${d.tentative ? 'Proposed, not yet fixed. ' : ''}Full page: ${url}`)}`,
      `URL:${url}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return new Response(lines.map(fold).join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
