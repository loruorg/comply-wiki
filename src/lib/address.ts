/**
 * The choices a page keeps in its address, for sharing and for links between
 * pages: `/crosswalk#f=soc-2,gdpr`. They sit after the #, because a search
 * engine reads each query string as one more page and spends its crawl on the
 * copies. A query string from an old link still works.
 */
export function readChoice(key: string): string[] {
  const from = (s: string) => new URLSearchParams(s).get(key);
  return (from(location.hash.slice(1)) ?? from(location.search) ?? '').split(',').filter(Boolean);
}

export function writeChoice(choices: Record<string, string[]>): void {
  const url = new URL(location.href);
  for (const key of Object.keys(choices)) url.searchParams.delete(key);
  url.hash = Object.entries(choices)
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => `${key}=${values.join(',')}`)
    .join('&');
  history.replaceState(history.state, '', url);
}
