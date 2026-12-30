/**
 * The Worker in front of the static files. It answers pages from dist/ in the
 * form that the reader asks for (readers.ts), and takes two kinds of POST: a
 * visit count of 2 KB at most (visits.ts) and the messages of AI assistants to
 * /mcp (mcp.ts).
 * `run_worker_first` in wrangler.jsonc names the paths that go through it.
 */
import { withSearchHeaders } from './files.ts';
import { serveMcp } from './mcp.ts';
import { forReader } from './readers.ts';
import { countAgent, countVisit } from './visits.ts';

export interface Assets {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: Assets;
  /** Secret. Signs the counts for Micaforge. Without it, nothing is counted. */
  MICAFORGE_INGEST_KEY?: string;
}

interface Context {
  waitUntil(work: Promise<unknown>): void;
}

/**
 * The asset layer moves /page/ and /page.html to /page with a 307. The short
 * address is the only one, so the move is permanent.
 */
function permanentMove(response: Response): Response {
  return response.status === 307 ? new Response(null, { status: 308, headers: response.headers }) : response;
}

export default {
  async fetch(request: Request, env: Env, context: Context): Promise<Response> {
    const startedAt = Date.now();
    const waitUntil = context.waitUntil.bind(context);
    const counted = await countVisit(request, env.MICAFORGE_INGEST_KEY, waitUntil);
    if (counted) return counted;
    const response = (await serveMcp(request, env.ASSETS)) ?? (await forReader(request, withSearchHeaders(request, permanentMove(await env.ASSETS.fetch(request))), env.ASSETS));
    countAgent(request, response, startedAt, env.MICAFORGE_INGEST_KEY, waitUntil);
    return response;
  },
};
