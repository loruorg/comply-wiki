/**
 * Model Context Protocol server at /mcp: the book as tools for an AI assistant.
 * Read only, no key. Each tool reads the same static JSON under /api/ that every
 * other program gets, so the answers cannot differ.
 *
 * Two generations of the protocol share the address. From 2026-07-28 on, each
 * request carries its version in `_meta` and there is no handshake. Before that,
 * a client opens with `initialize`. Nothing is kept between requests.
 */
import { HOW_TAG, ORGANISER, QUESTIONS, type How } from '../data/finder.ts';

interface Assets {
  fetch(request: Request): Promise<Response>;
}

type Json = Record<string, unknown>;

const STATELESS_VERSION = '2026-07-28';
const HANDSHAKE_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const VERSIONS = [STATELESS_VERSION, ...HANDSHAKE_VERSIONS];
const META = 'io.modelcontextprotocol';

const MAX_BYTES = 64 * 1024;
const MAX_BATCH = 20;
const LIST_TTL_MS = 3_600_000;

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const HEADER_MISMATCH = -32020;
const UNSUPPORTED_VERSION = -32022;

const COVERAGE = 'comply.wiki covers only these 12 frameworks. No result here does not mean that no law applies: other laws, such as the privacy and health laws of US states, are not in it.';
const SERVER = { name: 'comply.wiki', title: 'comply.wiki', version: '1.0.0', websiteUrl: 'https://comply.wiki' };
const INSTRUCTIONS =
  'Reference to 12 compliance frameworks for SaaS companies: SOC 2, ISO 27001, ISO 27701, HITRUST, FedRAMP, GDPR, CCPA, HIPAA, PCI DSS, EU AI Act, DORA and NIST CSF 2.0. ' +
  'Start with find_frameworks when it is not clear which ones apply. get_checklist has the full work list of one framework, with the state each item must be in and its clause. ' +
  'search_items finds a topic, such as encryption or breach notice, in every checklist. shared_controls shows the work that several frameworks share. ' +
  'The notes of a section change how its items apply, so read them. Give the user the url of what you use. ' +
  `${COVERAGE} It is a reference, not legal advice: do not tell a user that they are compliant.`;

/** What the static JSON holds, as far as the tools read it. src/lib/export.ts writes it. */
interface Summary extends Json {
  slug: string;
  designation: string;
  condition: string;
  itemCount: number;
  url: string;
}
interface Item extends Json {
  id: string;
  item: string;
  response: string;
  cite?: string;
  severity?: string;
  detail?: string;
  url: string;
}
interface Procedure {
  id: string;
  title: string;
  kind: 'checklist' | 'incident';
  intro?: string;
  items: Item[];
}
interface Framework extends Summary {
  aka: string[];
  facts: { key: string; label: string; value: string; note?: string }[];
  procedures: Procedure[];
}
interface Control {
  id: string;
  label: string;
  family: string;
  gloss: string;
  frameworks: { slug: string; cite: string; item?: string }[];
}
interface BookDate {
  date: string;
  label: string;
  tentative: boolean;
  slug: string;
  designation: string;
  url: string;
}

/** A mistake of the caller. The text says what to send instead. */
class ToolError extends Error {}

class Book {
  readonly #assets: Assets;
  readonly #origin: string;

  constructor(assets: Assets, origin: string) {
    this.#assets = assets;
    this.#origin = origin;
  }

  async read<T>(name: string): Promise<T> {
    const response = await this.#assets.fetch(new Request(`${this.#origin}/api/${name}.json`));
    if (!response.ok) throw new Error(`/api/${name}.json answers ${response.status}`);
    return (await response.json()) as T;
  }

  async index(): Promise<Summary[]> {
    return (await this.read<{ frameworks: Summary[] }>('frameworks')).frameworks;
  }

  /** The slugs for the names a caller gave: "SOC 2", "soc2" and "soc-2" are the same. */
  async slugs(names: string[]): Promise<string[]> {
    const index = await this.index();
    const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return names.map((name) => {
      const wanted = plain(name);
      const found =
        index.find((f) => plain(f.slug) === wanted || plain(f.designation) === wanted) ??
        index.find((f) => wanted.length >= 3 && (plain(f.designation).startsWith(wanted) || wanted.startsWith(plain(f.slug))));
      if (!found) throw new ToolError(`There is no framework "${name}". Use one of: ${index.map((f) => f.slug).join(', ')}.`);
      return found.slug;
    });
  }

  async framework(name: string): Promise<Framework> {
    const [slug] = await this.slugs([name]);
    return this.read<Framework>(String(slug));
  }
}

const framework = { type: 'string', description: 'The slug or the name, for example soc-2, iso-27001, gdpr, hipaa, pci-dss, eu-ai-act, dora, nist-csf.' };
const frameworksArg = (description: string) => ({ type: 'array', items: { type: 'string' }, description });

interface Tool {
  title: string;
  description: string;
  properties: Record<string, Json>;
  required?: string[];
  run(book: Book, args: Json): Promise<Json>;
}

const text = (args: Json, name: string): string | undefined => {
  const value = args[name];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string' || !value.trim()) throw new ToolError(`${name} must be a text that is not empty.`);
  return value.trim();
};
const texts = (args: Json, name: string): string[] | undefined => {
  const value = args[name];
  if (value === undefined || value === null) return undefined;
  const list = typeof value === 'string' ? value.split(',').map((s) => s.trim()) : value;
  if (!Array.isArray(list) || list.length === 0 || !list.every((s) => typeof s === 'string' && s !== '')) throw new ToolError(`${name} must be a list of texts, for example ["soc-2", "gdpr"].`);
  return list as string[];
};
const need = <T>(value: T | undefined, name: string, tool: string): T => {
  if (value === undefined) throw new ToolError(`${tool} needs ${name}. Call list_frameworks to see the frameworks.`);
  return value;
};
const whole = (args: Json, name: string, fallback: number, max: number): number => {
  const value = args[name] ?? fallback;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > max) throw new ToolError(`${name} must be a whole number from 1 to ${max}.`);
  return value;
};

/** Text for the search: "sub-processor" is "subprocessor". Hyphens in a clause stay: CC6-1, AC-2. */
const searchable = (s: string): string => s.toLowerCase().replace(/([a-z])-(?=[a-z])/g, '$1');
/** The part of a word that its other forms share: "notification" and "notified" have "notif". */
const stem = (word: string): string => (/^[a-z]{6,}$/.test(word) ? word.replace(/(ications?|ations?|ions?|ing|ed|ies|es|e|s|y)$/, '') : word);
/** Finds a word at its start, and a short one only whole: "sso" is not in "processor". */
const atWordStart = (word: string): RegExp => new RegExp(`(?<![a-z0-9])${RegExp.escape(word)}${word.length <= 3 ? '(?![a-z0-9])' : ''}`);
/** Terms of several words, as the one word that SAME has. */
const PHRASES: [RegExp, string][] = [
  [/\b(multi|two) ?factor( auth(entication)?)?\b|\b2fa\b/g, 'mfa'],
  [/\bsingle sign ?on\b/g, 'sso'],
  [/\bpen(etration)? ?test(s|ing)?\b/g, 'pentest'],
  [/\bbusiness associate (agreement|contract)s?\b/g, 'baa'],
];
/** Words that a question and a checklist use for the same thing. */
const SAME = [
  ['mfa', 'multifactor'],
  ['sso', 'single signon'],
  ['pentest', 'penetration test'],
  ['baa', 'business associate'],
  ['dpia', 'impact assessment'],
  ['encryption', 'cryptography'],
  ['laptop', 'device', 'workstation', 'endpoint'],
  ['stolen', 'theft', 'lost', 'loss'],
  ['vendor', 'supplier', 'third part'],
].map((group) => group.map(stem));
const wordsOf = (query: string): RegExp[][] =>
  PHRASES.reduce((s, [phrase, word]) => s.replace(phrase, word), searchable(query))
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (SAME.find((group) => group.includes(stem(word))) ?? [stem(word)]).map(atWordStart));

/** What binds a company by law comes first. */
const STRENGTH: How[] = ['law', 'cards', 'buyers', 'often', 'organiser'];

const fact = (f: Framework, key: string) => f.facts.find((x) => x.key === key)?.value;

const TOOLS: Record<string, Tool> = {
  list_frameworks: {
    title: 'List the frameworks',
    description: 'Every framework with the condition that says when it applies, the number of checklist items (incidentItemCount of them are steps for an incident) and the addresses of its page and files.',
    properties: {},
    async run(book) {
      return { frameworks: await book.index() };
    },
  },
  find_frameworks: {
    title: 'Find which frameworks apply',
    description: `Which frameworks a company has to look at, and why. Send the ids of the statements that are true for the company: ${QUESTIONS.map((q) => `${q.id} = ${q.text}`).join('; ')}.`,
    properties: { statements: { type: 'array', items: { type: 'string', enum: QUESTIONS.map((q) => q.id) }, description: 'The ids of the true statements.' } },
    required: ['statements'],
    async run(book, args) {
      const ids = Array.isArray(args.statements) && args.statements.length === 0 ? [] : (texts(args, 'statements') ?? []);
      const unknown = ids.filter((id) => !QUESTIONS.some((q) => q.id === id));
      if (ids.length === 0 || unknown.length > 0) {
        throw new ToolError(`${unknown.length > 0 ? `There is no statement "${unknown.join('", "')}".` : 'find_frameworks needs one or more statements.'} Send the ids that are true for the company, for example {"statements":["eu"]}. ${QUESTIONS.map((q) => `${q.id} = ${q.text}`).join('; ')}.`);
      }
      const index = await book.index();
      const found = new Map<string, { how: How; because: string[] }>();
      for (const q of QUESTIONS.filter((x) => ids.includes(x.id))) {
        for (const { slug, how } of q.finds) {
          const entry = found.get(slug) ?? { how, because: [] };
          if (STRENGTH.indexOf(how) < STRENGTH.indexOf(entry.how)) entry.how = how;
          entry.because.push(q.text);
          found.set(slug, entry);
        }
      }
      if (found.size > 1 && !found.has(ORGANISER)) found.set(ORGANISER, { how: 'organiser', because: ['One control set can be mapped to all of the others'] });
      const frameworks = index
        .flatMap((f) => {
          const entry = found.get(f.slug);
          return entry ? [{ entry, f }] : [];
        })
        .sort((a, b) => STRENGTH.indexOf(a.entry.how) - STRENGTH.indexOf(b.entry.how))
        .map(({ entry, f }) => ({ slug: f.slug, designation: f.designation, how: HOW_TAG[entry.how], because: entry.because, condition: f.condition, url: f.url }));
      return { frameworks, coverage: COVERAGE, next: 'Call get_framework for the cost, time and dates of one, or shared_controls for the work they have in common.' };
    },
  },
  get_framework: {
    title: 'Get the facts of a framework',
    description: 'What a framework is, who it binds, cost and time to the first result, renewal, exposure, dates, phases, what puts a company in scope, exemptions and primary sources. The checklist is in get_checklist.',
    properties: { framework },
    required: ['framework'],
    async run(book, args) {
      const { procedures, ...rest } = await book.framework(need(text(args, 'framework'), 'framework', 'get_framework'));
      return { ...rest, sections: procedures.map((p) => ({ id: p.id, title: p.title, kind: p.kind, items: p.items.length })) };
    },
  },
  get_checklist: {
    title: 'Get a checklist',
    description: 'The checklist of a framework. Each item has the state it must be in, its clause, a short explanation and its address. The notes of a section are warnings and exceptions that change how its items apply. By default the standing work; kind "incident" has the steps for when something went wrong, such as a breach.',
    properties: {
      framework,
      kind: { type: 'string', enum: ['checklist', 'incident', 'all'], description: 'Default: checklist.' },
      section: { type: 'string', description: 'Only this section: an id from get_framework.' },
    },
    required: ['framework'],
    async run(book, args) {
      const f = await book.framework(need(text(args, 'framework'), 'framework', 'get_checklist'));
      const kind = text(args, 'kind') ?? 'checklist';
      if (!['checklist', 'incident', 'all'].includes(kind)) throw new ToolError(`There is no kind "${kind}". Use checklist, incident or all.`);
      const section = text(args, 'section');
      const sections = f.procedures.filter((p) => (section ? p.id === section : kind === 'all' || p.kind === kind));
      if (sections.length === 0) throw new ToolError(`${f.designation} has no ${section ? `section "${section}"` : 'such sections'}. Its sections are: ${f.procedures.map((p) => p.id).join(', ')}.`);
      const rest = f.procedures.filter((p) => !sections.includes(p));
      const left = rest.reduce((n, p) => n + p.items.length, 0);
      return {
        slug: f.slug,
        designation: f.designation,
        url: f.url,
        notice: f.notice,
        timeToFirst: fact(f, 'timeToFirst'),
        externalCost: fact(f, 'externalCost'),
        sections,
        ...(left > 0 ? { notShown: `${left} of ${f.itemCount} items are not in this answer: ${rest.map((p) => `${p.id} (${p.kind})`).join(', ')}. Use kind "all" for everything.` } : {}),
      };
    },
  },
  search_items: {
    title: 'Search the checklists',
    description: 'Checklist items about a topic, over every framework or the ones you name. Items with all of the words come back; when none has them all, those with some come under "partial". For example "encryption", "access review", "subprocessor" or a clause such as "164.312".',
    properties: {
      query: { type: 'string', description: 'One to five words.' },
      frameworks: frameworksArg('Only these frameworks. Default: all.'),
      limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Default 20.' },
    },
    required: ['query'],
    async run(book, args) {
      const query = need(text(args, 'query'), 'query', 'search_items');
      const limit = whole(args, 'limit', 20, 50);
      const names = texts(args, 'frameworks');
      const slugs = names ? await book.slugs(names) : (await book.index()).map((f) => f.slug);
      const words = wordsOf(query);
      const has = (where: string) => (forms: RegExp[]) => forms.some((form) => form.test(where));
      const books = await Promise.all([...new Set(slugs)].map((slug) => book.read<Framework>(slug)));
      const found = books
        .flatMap((f) =>
          f.procedures.flatMap((p) =>
            p.items.map((i) => {
              const head = searchable(`${i.item} ${i.response} ${i.cite ?? ''}`);
              const all = `${head} ${searchable(`${p.title} ${i.detail ?? ''}`)}`;
              return { words: words.filter(has(all)).length, inHead: words.filter(has(head)).length, hit: { framework: f.slug, section: p.title, kind: p.kind, ...i } };
            }),
          ),
        )
        .filter((x) => x.words > 0)
        .sort((a, b) => b.words - a.words || b.inHead - a.inHead);
      const complete = found.filter((x) => x.words === words.length);
      const items = (list: typeof found) => list.slice(0, limit).map((x) => x.hit);
      if (complete.length > 0) return { total: complete.length, items: items(complete) };
      return {
        total: 0,
        ...(found.length > 0 ? { partial: items(found) } : {}),
        next: `No item has all of these words${found.length > 0 ? '. The items under "partial" have some of them' : ''}. Try one other word, or read the whole list with get_checklist. ${COVERAGE}`,
      };
    },
  },
  shared_controls: {
    title: 'Compare the work of several frameworks',
    description: 'Controls that a company builds once for several frameworks, such as MFA, access reviews or a risk assessment, with the clause of each framework. The most shared come first. A framework that is not listed can still cover the work.',
    properties: { frameworks: frameworksArg('The frameworks that the company needs. Default: all twelve.') },
    async run(book, args) {
      const names = texts(args, 'frameworks');
      const slugs = names ? new Set(await book.slugs(names)) : null;
      const { controls, about } = await book.read<{ controls: Control[]; about: string }>('crosswalk');
      const mapped = controls
        .map((c) => ({ ...c, frameworks: c.frameworks.filter((m) => !slugs || slugs.has(m.slug)) }))
        .filter((c) => c.frameworks.length > 0)
        .sort((a, b) => b.frameworks.length - a.frameworks.length);
      return { about, controls: mapped, shared: mapped.filter((c) => c.frameworks.length > 1).length, url: 'https://comply.wiki/crosswalk' };
    },
  },
  upcoming_dates: {
    title: 'Get the dates ahead',
    description: 'Coming compliance dates: rules that start to apply, transition deadlines and new versions, soonest first. "tentative" means proposed and not yet fixed.',
    properties: {
      frameworks: frameworksArg('Only these frameworks. Default: all.'),
      days: { type: 'integer', minimum: 1, maximum: 3650, description: 'How many days ahead. Default 730.' },
    },
    async run(book, args) {
      const days = whole(args, 'days', 730, 3650);
      const names = texts(args, 'frameworks');
      const slugs = names ? new Set(await book.slugs(names)) : null;
      const today = new Date();
      const last = new Date(today.getTime() + days * 86_400_000).toISOString().slice(0, 10);
      const from = today.toISOString().slice(0, 10);
      const { dates } = await book.read<{ dates: BookDate[] }>('deadlines');
      return { today: from, dates: dates.filter((d) => d.date >= from && d.date <= last && (!slugs || slugs.has(d.slug))), calendar: 'https://comply.wiki/deadlines.ics' };
    },
  },
};

const TOOL_LIST = Object.entries(TOOLS).map(([name, t]) => ({
  name,
  title: t.title,
  description: t.description,
  inputSchema: { type: 'object', properties: t.properties, required: t.required ?? [], additionalProperties: false },
  annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}));

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

async function callTool(book: Book, name: string, tool: Tool, args: Json): Promise<Json> {
  try {
    const unknown = Object.keys(args).filter((k) => !(k in tool.properties));
    if (unknown.length) {
      const known = Object.keys(tool.properties);
      throw new ToolError(`${name} has no argument "${unknown.join('", "')}". ${known.length ? `It takes: ${known.join(', ')}.` : 'It takes none.'}`);
    }
    const data = await tool.run(book, args);
    return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data, isError: false };
  } catch (error) {
    if (error instanceof ToolError) return { content: [{ type: 'text', text: error.message }], isError: true };
    console.error(`mcp ${name}: ${error instanceof Error ? error.message : 'failed'}`);
    return { content: [{ type: 'text', text: 'comply.wiki could not read its data. Try again in a minute, or read https://comply.wiki/llms.txt.' }], isError: true };
  }
}

interface Answer {
  status: number;
  body: Json;
}

/** The problem of a request in the stateless protocol, or null. Over HTTP, the headers repeat the body. */
function statelessProblem(method: string, params: Json, headers: Headers): { code: number; message: string; data?: Json } | null {
  const meta = isObject(params._meta) ? params._meta : {};
  const version = meta[`${META}/protocolVersion`];
  if (typeof version !== 'string') return { code: INVALID_PARAMS, message: `params._meta needs "${META}/protocolVersion", for example "${STATELESS_VERSION}"` };
  if (!VERSIONS.includes(version)) return { code: UNSUPPORTED_VERSION, message: 'Unsupported protocol version', data: { supported: VERSIONS, requested: version } };
  if (version !== STATELESS_VERSION) return null;
  if (!isObject(meta[`${META}/clientCapabilities`])) return { code: INVALID_PARAMS, message: `params._meta needs "${META}/clientCapabilities", an object that can be empty` };
  const wanted: [string, unknown][] = [
    ['MCP-Protocol-Version', version],
    ['Mcp-Method', method],
    ...(method === 'tools/call' ? [['Mcp-Name', params.name] as [string, unknown]] : []),
  ];
  const wrong = wanted.find(([name, value]) => headers.get(name) !== value);
  return wrong ? { code: HEADER_MISMATCH, message: `the ${wrong[0]} header is missing or does not match the body` } : null;
}

/** Answers one message. Null when no answer is due: a notification, or an answer of the client. */
async function handle(book: Book, message: unknown, headers: Headers): Promise<Answer | null> {
  const failed = (id: unknown, code: number, text: string, status = 200, data?: Json): Answer => ({
    status,
    body: { jsonrpc: '2.0', id: id ?? null, error: { code, message: text, ...(data ? { data } : {}) } },
  });
  if (!isObject(message)) return failed(null, INVALID_REQUEST, 'Send a JSON-RPC 2.0 object with a method, for example tools/list.', 400);
  const { id, method } = message;
  if (id === undefined || (method === undefined && ('result' in message || 'error' in message))) return null;
  if (typeof method !== 'string') return failed(id, INVALID_REQUEST, 'Send a JSON-RPC 2.0 object with a method, for example tools/list.', 400);
  const params = isObject(message.params) ? message.params : {};
  const spoken = headers.get('MCP-Protocol-Version');
  if (spoken && !VERSIONS.includes(spoken) && method !== 'initialize') {
    return failed(id, UNSUPPORTED_VERSION, `Unsupported protocol version in the MCP-Protocol-Version header. Use one of: ${VERSIONS.join(', ')}.`, 400, { supported: VERSIONS, requested: spoken });
  }
  const stateless = spoken === STATELESS_VERSION || (isObject(params._meta) && `${META}/protocolVersion` in params._meta);
  if (stateless) {
    const problem = statelessProblem(method, params, headers);
    if (problem) return failed(id, problem.code, problem.message, 400, problem.data);
  }
  const done = (result: Json): Answer => ({
    status: 200,
    body: { jsonrpc: '2.0', id, result: stateless ? { ...result, resultType: 'complete', _meta: { [`${META}/serverInfo`]: SERVER } } : result },
  });
  const cache = stateless ? { ttlMs: LIST_TTL_MS, cacheScope: 'public' } : {};

  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion;
      return done({
        protocolVersion: typeof asked === 'string' && HANDSHAKE_VERSIONS.includes(asked) ? asked : HANDSHAKE_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions: INSTRUCTIONS,
      });
    }
    case 'server/discover':
      return done({ supportedVersions: VERSIONS, capabilities: { tools: {} }, instructions: INSTRUCTIONS, ttlMs: LIST_TTL_MS, cacheScope: 'public' });
    case 'ping':
      return done({});
    case 'tools/list':
      return done({ tools: TOOL_LIST, ...cache });
    case 'tools/call': {
      const name = typeof params.name === 'string' ? params.name : '';
      const tool = Object.hasOwn(TOOLS, name) ? TOOLS[name] : undefined;
      if (!tool) return failed(id, INVALID_PARAMS, `There is no tool "${name}". The tools are: ${Object.keys(TOOLS).join(', ')}.`);
      if (params.arguments !== undefined && !isObject(params.arguments)) return failed(id, INVALID_PARAMS, 'arguments must be an object.');
      return done(await callTool(book, name, tool, isObject(params.arguments) ? params.arguments : {}));
    }
    default:
      // The stateless protocol asks for a 404. An older client takes a 404 for a server that is gone.
      return failed(id, METHOD_NOT_FOUND, `There is no method ${method}. This server has tools only: call tools/list, then tools/call.`, stateless ? 404 : 200);
  }
}

const HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-expose-headers': 'mcp-protocol-version',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};
const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, 'content-type': 'application/json' } });

/** Answers /mcp, or returns null for every other path. */
export async function serveMcp(request: Request, assets: Assets): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== '/mcp') return null;
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...HEADERS, 'access-control-allow-methods': 'POST, GET, OPTIONS', 'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id, last-event-id', 'access-control-max-age': '86400' },
    });
  }
  if (request.method !== 'POST') {
    // A person who opens the address gets the page that explains it. A client learns that there is no stream.
    if (request.method === 'GET' && request.headers.get('accept')?.includes('text/html')) return Response.redirect(`${url.origin}/integrations/mcp`, 302);
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: INVALID_REQUEST, message: 'Send a POST with a JSON-RPC 2.0 message. Setup: https://comply.wiki/integrations/mcp' } }), {
      status: 405,
      headers: { ...HEADERS, 'content-type': 'application/json', allow: 'POST, OPTIONS' },
    });
  }
  const fail = (status: number, code: number, message: string) => answer(status, { jsonrpc: '2.0', id: null, error: { code, message } });
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return fail(413, INVALID_REQUEST, `A message is ${MAX_BYTES / 1024} KB at most.`);
  const body = await request.text();
  if (body.length > MAX_BYTES) return fail(413, INVALID_REQUEST, `A message is ${MAX_BYTES / 1024} KB at most.`);
  let message: unknown;
  try {
    message = JSON.parse(body);
  } catch {
    return fail(400, PARSE_ERROR, 'The body is not JSON. Send a JSON-RPC 2.0 message, for example {"jsonrpc":"2.0","id":1,"method":"tools/list"}.');
  }
  const book = new Book(assets, url.origin);
  if (Array.isArray(message)) {
    if (message.length === 0 || message.length > MAX_BATCH) return fail(400, INVALID_REQUEST, `Send 1 to ${MAX_BATCH} messages in a batch.`);
    const answers = (await Promise.all(message.map((m) => handle(book, m, request.headers)))).filter((a) => a !== null);
    return answers.length ? answer(200, answers.map((a) => a.body)) : new Response(null, { status: 202, headers: HEADERS });
  }
  const one = await handle(book, message, request.headers);
  return one ? answer(one.status, one.body) : new Response(null, { status: 202, headers: HEADERS });
}
