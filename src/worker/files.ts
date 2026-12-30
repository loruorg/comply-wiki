/**
 * What search engines do with the files next to the pages. A spreadsheet names
 * its page as the original, so the page ranks and the file does not compete
 * with it. Feeds and JSON are for programs and stay out of search.
 */
const SITE = 'https://comply.wiki';

/** The page a spreadsheet belongs to: /soc-2-checklist.xlsx to /soc-2, /templates/risk-register.csv to /templates/risk-register. */
export function pageOfFile(path: string): string | undefined {
  const [, checklist] = /^(\/[a-z0-9-]+)-checklist\.(?:xlsx|csv)$/.exec(path) ?? [];
  const [, other] = /^(\/(?:templates|research)\/[a-z0-9-]+)\.(?:xlsx|csv)$/.exec(path) ?? [];
  return checklist ?? other;
}

export const forProgramsOnly = (path: string): boolean => path.startsWith('/api/') || path.endsWith('.ics') || path === '/blog/rss.xml';

export function withSearchHeaders(request: Request, response: Response): Response {
  const path = new URL(request.url).pathname;
  const page = pageOfFile(path);
  if (!response.ok || (!page && !forProgramsOnly(path))) return response;
  const headers = new Headers(response.headers);
  if (page) headers.set('link', `<${SITE}${page}>; rel="canonical"`);
  else headers.set('x-robots-tag', 'noindex');
  return new Response(response.body, { status: response.status, headers });
}
