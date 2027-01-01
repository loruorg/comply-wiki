# comply.wiki

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-loruorg-comply-wiki-0feb5e5a/badge.svg)](https://www.tensorblock.co/mcp/servers/github-loruorg-comply-wiki-0feb5e5a)

[comply.wiki](https://comply.wiki) is a free, ungated reference to the compliance frameworks SaaS companies get asked
for. Every framework follows one structure, so a reader who works through one
page knows where to look on every other, and any two can be compared directly.

## Key facts

- What it is: A reference to the 12 compliance frameworks SaaS companies get asked for, with a full checklist for each: 327 items in all.
- Price: Free. There is no paid plan, no account and no email form.
- How to start: Open the page of the framework you were asked for. If you do not know which ones bind you, tick the statements on the index.
- What is different: All framework pages have the same structure, so you can compare any two line by line. Claims cite the statute, standard or agency behind them.
- What it is not: Legal advice. A finished checklist does not make a company compliant or certified.

## For agents

Add `.md` to the address of any page to get it as Markdown: `curl https://comply.wiki/soc-2.md`.
[llms.txt](https://comply.wiki/llms.txt) lists the main pages. An assistant can also use the MCP server at
`https://comply.wiki/mcp`, with no key: `claude mcp add --transport http comply-wiki https://comply.wiki/mcp`.

## Stack

Astro 7 (static output), Tailwind CSS 4, TypeScript, self-hosted variable
fonts. Served as static assets behind a small Cloudflare Worker (`src/worker/`).
No framework runtime: each interactive part is a small module script over
server-rendered HTML.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server. Figure benches at `/lab/<name>` (dev only) |
| `npm run build` | Static build to `dist/`: pages, Markdown copies, OG cards, icons, sitemap, `_headers` |
| `npm run check` | Astro and TypeScript diagnostics |
| `npm test` | Tests of the Worker: what it counts, what it refuses, which paths reach it, Markdown copies, redirects, 404s |
| `npm run deploy` | Build, then `wrangler deploy` |
| `node scripts/validate-data.mjs [slug...]` | Checks framework files without a build: schema, ids, tags, em dashes, milestones, schedule totals; prints word counts |
| `node scripts/validate-crosswalk.mjs` | Checks the crosswalk: ids, families, slugs, checklist item ids |
| `node scripts/turn-check.mjs [base] [--frames]` | Clicks through page turns in Chromium, fails on view transition errors |
| `node scripts/figure-check.mjs [base]` | Drives every figure by keyboard on the built site and reports whether its readout changed |
| `node scripts/check-dist.mjs` | Checks the build: one h1, canonicals, OG images, JSON-LD, links, anchors, no inline styles, no em dashes |
| `node scripts/serve-dist.mjs` | Serves `dist/` through the Worker, with its `_headers`, for local checks |
| `node scripts/shoot.mjs jobs.json` | Screenshot runner for design review |
| `node scripts/overflow.mjs <base> <paths...>` | Reports horizontal overflow at 320 and 390 px |

## Adding a framework

One file. Create `src/data/frameworks/<slug>.ts` exporting a `Framework`
(`src/data/types.ts`). Routes, index, section pages, comparison, charts,
sitemap, OG card and markdown twin derive from it. Its place in its tab, and so
its page code, comes from `FILING` in `src/data/frameworks/index.ts`. The
comparison charts parse its `timeToFirst` and `externalCost` strings and fail
the build if they cannot. Its `schedule` phases must add up to `timeToFirst`,
and its `milestones` drive the key-dates ruler. If it should appear in the
index page's scope finder, add a statement to `src/data/finder.ts`. To put it on the crosswalk, add its
cites to the controls in `src/data/crosswalk.ts`.

## Pages for one search

Each group is a data file with a template. Figures come from the framework files, so write a number in the text only
when no field has it. Each entry has an `updated` date for the sitemap: change it with the text.

| Pages | Data | Rule |
| --- | --- | --- |
| `/compare/<a>-vs-<b>` | `src/data/comparisons.ts` | One page for each search. A pair that a post already answers gets no page |
| `/situations/<slug>` | `src/data/situations.ts` | An event or market, and the frameworks in the order to do them |
| `/templates/<slug>` and its `.xlsx`, `.csv` | `src/data/templates.ts` | The columns follow the cited clauses. Example rows are invented |
| `/tools/<slug>` | `src/data/tools.ts`, `src/data/clocks.ts` | Works without script as a table |
| `/glossary` | `src/data/glossary.ts` | One definition for each term, with its frameworks |
| `/research/shared-controls` | `src/lib/overlap.ts` | Counted from the crosswalk |
| `/alternatives/vanta` | `src/data/vendors.ts` | Each fact from the vendor's own page, with the day it was read |

`src/data/guides.ts` lists them all for llms.txt and the share cards. `src/lib/clusters.ts` links framework pages, posts and
these pages. A choice that a page keeps in its address goes after the # (`src/lib/address.ts`), because search engines
crawl each query string as one more page. `check-dist` fails on a link with a query string.

## Blog

One Markdown file per post: `src/content/blog/<slug>.md`, published at
`/blog/<slug>`. Front matter (`src/content.config.ts`): `title`, `description`,
`publishDate` (YYYY-MM-DD), and optional `updatedDate`, `tags`, `faq` (a list of
`question` and `answer`), `author`, `image` and `image_alt`, and `schema_json`
(JSON-LD, printed as written in place of the generated BlogPosting and FAQPage).
Other keys are ignored. The body starts at h2. The build prints a wholly bold
paragraph as plain text, treats a picture whose alt text starts with
"Illustration for" as decoration, leaves out the front matter questions when
the body has a "Frequently asked questions" section, and drops the line "Facts
checked on ...", because pages show no review date. Put a post's pictures in
`public/blog/<slug>/` and reference them as `/blog/<slug>/<file>`. With no posts,
`/blog` is noindex and out of the sitemap. `check-dist` only warns about the
text of posts, because they are written outside this repo.

The service that writes the posts publishes two a week, on Tuesday and Friday.
Keep that rate until Google has `/soc-2`, `/gdpr` and `/hipaa` in its index.

## Markdown copies

Each page has a Markdown copy at its address plus `.md`, and the index at `/index.md`.
`src/lib/markdown.ts` makes the copies of the framework pages, the index, the hubs, the comparison,
the crosswalk, the dates and the blog index from the registry. `scripts/markdown.mjs` makes every
other copy from the `<main>` of the built HTML, so a new page gets one by itself. Put `data-no-copy`
on a part that only works with its script. `src/worker/readers.ts` sends the copy to a client that
asks for Markdown, redirects an address that names a page in other words, and lists the closest
pages on a 404.

The key facts are in `src/data/facts.ts`. `check-dist` fails when the copy in this file differs.

## Integrations

One Markdown file per tool: `src/content/integrations/<slug>.md`, published at
`/integrations/<slug>`. Front matter is typed in `src/content.config.ts`.
Change `updated` when you change the text.

`https://comply.wiki/mcp` is a read-only MCP server (`src/worker/mcp.ts`) over
the data files. `node scripts/mcp-check.mjs [base]` drives it like a client:
start `node scripts/serve-dist.mjs 8787` first, or give it the live site.

## Data files

`src/lib/export.ts` writes the registry as static files. The integrations read
them: add fields, never rename or remove one.

| File | What it has |
| --- | --- |
| `/api/frameworks.json` | Every framework, with the addresses of its files |
| `/api/<slug>.json` | One framework: facts, dates, schedule, checklist, sources |
| `/api/crosswalk.json` | The shared controls and the clause each framework cites |
| `/api/deadlines.json` | Every date in the book |
| `/<slug>-checklist.xlsx`, `/<slug>-checklist.csv` | The checklist to work in, with status, owner and evidence columns |
| `/<slug>.ics`, `/deadlines.ics` | The dates as calendar feeds |

## Content rules

- Every substantive claim traces to a primary source: the statute, the standards
  body, or the enforcing agency. Secondary sources are marked as such.
- Costs and timelines are ranges, for about twenty people starting near zero.
- Where a rule is unsettled, the page says so.
- Each framework file has a `reviewed` date. It feeds the sitemap only; pages do not show it.
- No em dashes, and no bullet lists standing in for explanation.
- Counts in copy are derived from the registry, never typed.
- Figures show only facts that are on the page they illustrate.

## Deploying

A push to `main` deploys: `.github/workflows/deploy.yml` checks, builds and runs
`wrangler deploy` with the `CLOUDFLARE_API_TOKEN` repository secret, then sends
the pages that are new or changed to IndexNow (`scripts/indexnow.mjs`). Posts are
left out there, because the service that writes them sends them. `npm run deploy`
deploys by hand.

`wrangler.jsonc` deploys `dist/` as Workers static assets behind the Worker in
`src/worker/`, to the custom domain `comply.wiki`, with `drop-trailing-slash` and
the 404 page. `run_worker_first` lists the page files that skip the Worker.
A redirect rule on the zone sends www to the bare domain. Response headers come
from `dist/_headers`, generated at build from one list in `astro.config.mjs`;
inline scripts are hashed into the Content Security Policy, so it allows no
inline script or style. Under `/blog/` the policy also allows images from any
HTTPS host and YouTube embeds.

## Visit counts

`src/lib/analytics.ts` counts page views with Micaforge, without cookies, and
sends each count to `/api/track` on this site. The Worker passes on the path
without its query, the referring page, the language, the time zone, the time on
the page and the scroll depth, with the IP address and browser name of the
request. It also reports the reads of crawlers and AI agents. Browsers that send
Do Not Track or Global Privacy Control are not counted. The Worker secret
`MICAFORGE_INGEST_KEY` signs the counts. Without it nothing is sent.

## Legal pages

Corrections and questions about the legal pages go to the address in
`src/lib/site.ts` (`SITE.corrections`). Change `updated` in `src/pages/privacy.astro`
or `terms.astro` when you change its text. If the site starts to store or send
anything new, change the privacy page in the same commit.

## Star History

<a href="https://gitdebt.com/loruorg/comply-wiki?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/loruorg/comply-wiki/chart.svg?theme=dark&animate=1" />
    <img alt="Cumulative GitHub stars for loruorg/comply-wiki over time" src="https://api.gitdebt.com/api/repos/loruorg/comply-wiki/chart.svg?theme=light&animate=1" />
  </picture>
</a>

## Contributors

<a href="https://gitdebt.com/loruorg/comply-wiki?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/loruorg/comply-wiki/stats/contributors.svg?theme=dark&animate=1" />
    <img alt="Everyone who has landed commits in loruorg/comply-wiki, ranked by commit count" src="https://api.gitdebt.com/api/repos/loruorg/comply-wiki/stats/contributors.svg?theme=light&animate=1" />
  </picture>
</a>

## License

Copyright (C) 2026 Internet Technology Services LLC.

The code is under [AGPL-3.0-only](LICENSE). The text of the pages and posts is
under the [site terms](https://comply.wiki/terms). The Archivo and JetBrains Mono
fonts are under the SIL Open Font License 1.1.
