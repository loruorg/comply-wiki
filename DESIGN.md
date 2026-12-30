# Design

<!-- impeccable:design-schema 1 -->

Recorded from the built site on 2026-10-14. It describes what the code does.

## The world

An aviation **Quick Reference Handbook**, printed: a book a crew executes
under pressure, not one it reads. Its conventions map onto compliance work:

- A non-normal checklist opens with a **condition statement**: does this bind me.
- Items are **challenge and response**: the thing that must exist, dot leaders,
  the state it must be in, set in condensed caps.
- **Memory items** are boxed with a double rule.
- **Non-normal procedures** run on a clock, so they have their own section and
  their own red rule.
- The book is navigated by **thumb tabs** cut into its fore-edge, and each
  section opens on a coloured **tab divider**.
- Figures are **drawn instruments** on framed plates, the way a manual
  illustrates the equipment it describes.

Rejected: the trust-blue security SaaS look (gradients, shields, card grids)
and the cream editorial page with a serif and a terracotta accent.

## Colour

Light only, set by the use scene: a founder at a desk in working hours with a
questionnaire open in another tab. `color-scheme: light`; `theme-color` is the
white running head in both schemes.

Two registers, nothing decorative.

| Token | OKLCH | Hex | Job |
| --- | --- | --- | --- |
| `sec-attest` | 0.42 0.13 262 | #234993 | Attestations tab |
| `sec-privacy` | 0.42 0.12 158 | #005f32 | Privacy law tab |
| `sec-sector` | 0.44 0.14 48 | #8c3100 | Sector regimes tab |
| `sec-framework` | 0.42 0.14 312 | #663083 | Frameworks tab |
| `warning` | 0.47 0.19 27 | #ac0311 | Legal or financial exposure |
| `caution` | 0.46 0.11 62 | #824700 | An expensive mistake |
| `note` | 0.45 0.05 250 | #405870 | A clarification |

Ground and ink: `paper` near white, `card` white, `sunk` and `desk` greys for
the running head cells and the fore-edge strip; ink `#13161c`, `ink-2`, `ink-3`.
`ink-faint` (2.4:1) is for dot leaders and crop marks only, never text.

The section colour reaches a page through `data-sec` on `<html>` or on a row,
which sets `--sec` and `--sec-tint`. No inline styles anywhere.

The four hues fail a colour-blind separation check between green and brown
(deutan dE 5.9), so a section is never identified by colour alone: every tab,
row and chart bar also carries its label or code (ATT, PRV, SEC, FWK).

## Type

One family across its width axis, plus a mono for data. Self-hosted, latin
subsets with `unicode-range`, two files preloaded.

| Role | Class | Archivo settings |
| --- | --- | --- |
| Designations, page titles | `.t-display` | width 62, weight 780, caps, max 6rem |
| Section heads | `.t-head` | width 86, weight 680 |
| Procedure titles, row heads | `.t-sub` | width 92, weight 650 |
| Printed labels, column heads | `.t-label` | width 116, weight 640, 11px caps, tracked |
| Condition statement | `.t-lead` | width 94, weight 480, 19 to 22px |
| Checklist responses | `.t-response` | width 72, weight 720, caps |
| Body | default | width 100, 17px, line height 1.62 |

JetBrains Mono carries data only: `.t-data` (citations, counts, dates) and
`.t-code` (page codes such as ATT 1, procedure codes such as 4.2). The figures
use `.fig-mono`, `.fig-cond` and `.fig-sans` for text drawn in the SVG.

## Structure

- **Running head** (`SiteHeader`): a sticky ruled band of cells: mark, book
  title, breadcrumb with page code, and on framework pages the review date,
  progress, share, and print. A 3px bar along its foot fills as the checklist is
  worked.
- **Thumb index** (`ThumbIndex`): fixed on the fore-edge from 1100px: Index,
  four section tabs, then the shorter tabs that cut across them (Crosswalk,
  Dates, Compare, Guides). The current tab is pulled out. Below 1100px it
  becomes a row of divider tabs under the running head.
- **Page codes**: every framework has one (ATT 1 to ATT 5, PRV 1 and 2, SEC 1
  to 4, FWK 1), derived from the filing order in `src/data/frameworks/index.ts`.
- **Fixed section numbers** on every framework page: 1 What it is, 2 Does it
  apply, 3 Memory items, 4 The checklist, 5 If it goes wrong, 6 What it costs,
  7 What gets flagged, 8 Sources. They hang in the margin in the tab colour.
- **Page record**: the boxed stamp beside the designation (page, items,
  revision), which also survives in print.
- **Tab dividers** (`Divider`): a die-cut tab stepped across the width by its
  place in the set, over a ruled sheet.

## Page types

- **Home**: cover (title, thesis, record table) beside Fig. 1, the card file;
  then the scope finder (nine statements to tick; the index rows they pull in
  get a tag saying how they bind, the rest step back, the answer is kept in
  `#scope=`); then the index as four dividers whose rows line up into a
  comparison of the facts readers decide on; then how a page reads, with a live
  specimen of three checklist items; then the key facts and the questions; then
  the close.
- **Section hub**: a full-width divider in the section colour with its tab on
  the top edge, the title, blurb and record, and the hub's figure on a white
  plate; then the frameworks filed behind it; then the other tabs.
- **Framework page**: head matter (code, designation, full name, stamp),
  condition, the nine facts, then the eight numbered sections and a share block.
  Section 1 ends with **Where it stands**: the framework's dates on a ruler with
  a today needle, then dot-leader rows that say how long ago or how soon.
  Section 4 opens with **The road to the first result**: the phases on one time
  axis, a fast/slow switch, and a "needed by" date that says whether starting
  today makes it. Contents rail on the right from 1240px with per-procedure
  progress; below that, a contents bar at the foot of the screen names the
  current section and opens the same list as a sheet. After the checklist,
  **Work this page shares** ranks the five frameworks that cite most of the
  same crosswalk controls, with bars that grow on first view. After the sources, **More on** lists every guide on the
  framework as ruled links.
- **Compare**: two frameworks side by side with a picker (the pair is kept in
  the URL), two range charts (time to first result, cash in year one on a log
  scale) in which the chosen pair stands out marked A and B, and the whole
  sheet as a scrolling table with a sticky first column.
- **Crosswalk** (`/crosswalk`): pick the frameworks you need (kept in `#f=`).
  A tally counts builds done one framework at a time, controls built once, and
  the duplicates avoided. Fig. 1, the loom: frameworks on the left, controls on
  the right, one thread per citation; chosen threads draw in, in the tab
  colour, and a control serving two or more turns solid with its count. Then
  the build order (most shared first, copyable as a markdown checklist) and the
  full matrix with every cite. Data in `src/data/crosswalk.ts`.
- **Dates ahead** (`/deadlines`): every milestone in the book. A departures
  board, the one dark surface, with split-flap tiles for date, page code and
  days remaining that flip through the alphabet on view and on filter; lamps
  for 30 and 90 days. Then all twelve frameworks on one ruler with a draggable
  date (a range input over the tracks) that says what was last in force and
  what comes next per framework. `/deadlines.ics` is the same dates as a
  calendar feed.
- **Reference in running text** (`GuideLayout`): comparisons, situations, templates, tools, glossary, research and
  alternatives. The title in the display face, the answer first at 17 to 19px, then sections with an h2 on an ink rule, the
  questions, and ruled links to what comes next. Facts of two subjects stand in `CompareTable`, which becomes a heading over
  two values on a phone. A hub lists its pages with `LinkRows`. Files are offered with `Downloads`, the first one filled.
  A bar beside a name in a tab colour (3px) marks the framework it belongs to.
- **About**: numbered sections, the corrections address, a List of Effective
  Pages and a Record of Revisions, as a handbook carries them.
- **Privacy and Terms** (`PolicyLayout`): a title, the date of the last change and
  plain prose. No section numbers, boxes or rules. Linked from the imprint.
- **Integrations** (`/integrations`, `/integrations/<slug>`): the list is ruled rows,
  tool on the left and one line on the right. A page has its title in the
  section-head face, a lead, one screenshot or a table of files, then the steps in
  the Markdown type of blog posts (`MarkdownBody`).
- **404**: "This page intentionally left blank", centred on the sheet, then the
  closest pages to the address, then the full index.
- **Blog** (`/blog`, `/blog/<slug>`): the index is ruled rows (stamp date in the
  margin, title, description, tags), 20 to a page. A post sets its title in the
  section-head face, a record row (published, updated, reading time, author),
  then the Markdown body: h2 on an ink rule, square bullets, blockquote on an ink
  bar, tables that scroll inside a shaded region, footnotes as Sources. Then the
  questions, if the body does not already answer them, a call to the framework pages the post is about, and up to four related posts (`src/lib/clusters.ts`).

## Checklists

Real checkboxes. A row is box, item, dot leader, response. Ticking fills the
box with the tab colour (red in section 5), strokes the tick in, and folds the
detail away with `grid-template-rows`. Each procedure ends with the four-square
end mark, which takes the tab colour when the procedure is complete. Progress
is in `localStorage`, keyed by slug and item id.

## Figures

Each figure is a real instrument whose working is the concept, generated at
build time as SVG by a small kit in `src/figures/kit/` and moved by a short
script per figure.

| Fig | Where | Object | Camera |
| --- | --- | --- | --- |
| Card file | Home | Four-drawer catalogue cabinet; one drawer per tab, one card per framework | Trimetric, az -25 el 26 |
| Seal press | Attestations | Embossing press; the outside firm's seal | Oblique |
| Household test | Privacy law | Pendulum letter scale; CCPA's 100,000 households | Oblique |
| Annunciator panel | Sector regimes | Guarded switches light the regime a deal pulls in | Oblique |
| One control, four regimes | Frameworks | Gear train: one crank moves four dials | Oblique |
| Observation window | SOC 2 | Strip-chart recorder; the pen writes only inside the window | Oblique |
| Deadline clocks | GDPR, HIPAA, CCPA, PCI DSS, EU AI Act, DORA, FedRAMP | One panel instrument set to each regulation's clock | Oblique |
| Certificate cycle | ISO 27001, ISO 27701, HITRUST | Program time switch; one turn is one certificate, and a pin drops a card when an audit is due | Oblique |
| Current, target, gap | NIST CSF | Six-channel fader desk; ladders are the current profile, faders the target | Oblique |

Rules the kit enforces or the figures follow: solids painted back to front with
faces toned by facing under one upper-left light; silhouettes and creases drawn,
smooth facets left unlined; one accent part in the tab colour; lines end on
parts; at most one engraved label. `Figure.astro` frames each one: Fig n top
left, title top right, hint bottom left, live readout bottom right, crop marks,
caption. Motion is time-based and eased (`settle`, `bounce`), an idle tour
starts 1.4s after a figure is seen and yields to input, the loop stops offscreen
and in hidden tabs, and reduced motion jumps to targets with no tour. Every
figure works by pointer, keyboard and touch (targets of 44px or more), and its
server-rendered rest pose and readout read without script.

## Motion elsewhere

The punch on a checklist item, the progress bar, tabs that slide out of the
fore-edge by transform, the share menu's short scale-in. On first view the
key-dates needle sweeps from the first date to today and each date it passes
fills; schedule bars grow in work order, then slide between the fast and slow
cases. Finder tags and compare markers scale in; a changed compare column
lifts in. The contents bar slides up once the head matter has gone, its label
slides with the direction of reading, and the contents sheet rises from the
foot. Exponential ease-out, 120 to 420ms. Reduced motion jumps to the end
state; printing draws the end state. Nothing else moves.

## Page turns

Navigation is a cross-document view transition (`@view-transition` in
`global.css`, off under reduced motion). The running head and each thumb tab
keep their place; the sheet under them turns forward or back by its position in
the book (an inline script reads it from the page order and sets the `fwd` or
`back` type). Parts on both pages travel: an index row's designation and page
code grow into the framework title, a divider tab moves to the hub cover, and a
hub cover with no partner is cut down from its tab. Names come from `/vt.css`,
generated from the registry (`data-vt` on the element). `scripts/turn-check.mjs`
clicks through turns and fails on transition errors.

## Mobile

Hover styles exist only under `(hover: hover) and (pointer: fine)`; every
control has `:active` feedback, `touch-action: manipulation` and a 44px target;
the running head and the fore-edge respect safe-area insets; first screens use
`svh`; inputs are 16px. Long checklist responses wrap right-aligned under 640px.
Figures enlarge into their own margins on phones (`zoom` on `Figure`).

## Machine-readable surfaces

A Markdown copy of every page at its address plus `.md`, `/llms.txt`, JSON-LD per
page (`src/lib/schema.ts`: one Organization and WebSite, referenced by `@id`, then TechArticle, CollectionPage,
FAQPage, BreadcrumbList), a
calendar feed at `/deadlines.ics` and one for each framework, the registry as
JSON, CSV and XLSX (`src/lib/export.ts`), an MCP server at `/mcp`, a sitemap with real review dates (pages do
not show them), and 1200 by 630 share cards
drawn in the same grammar (`src/lib/og.ts`, fonts instanced at the site's widths).

## Where things live

| Path | What |
| --- | --- |
| `src/data/types.ts`, `src/data/frameworks/` | The schema and one file per framework |
| `src/data/finder.ts` | The scope finder's statements and what each pulls in |
| `src/data/crosswalk.ts` | Shared controls and the clause each framework cites |
| `src/lib/timeline.ts` | Every milestone in the book, for the board, ruler and calendar |
| `src/lib/schedule.ts`, `src/lib/dates.ts` | Schedule layout and checks, calendar maths |
| `src/styles/global.css` | Tokens, type roles, fonts, print |
| `src/components/` | Running head, thumb index, dividers, checklist, figure frame, share |
| `src/figures/` | The kit and one folder per figure (`Lab.astro` is a dev-only bench at `/lab/<name>`) |
| `src/lib/og.ts`, `src/lib/icons.ts` | Share cards and icons, rendered at build |
| `astro.config.mjs` | Sitemap dates and the header rules (CSP hashes, caching) |
| `wrangler.jsonc` | Static assets deploy, custom domain, 404 handling |

## Direction contract

The first child of `<body>` in `BaseLayout.astro` is a template comment
recording the thesis, world, story, first viewport and form. It does not ship.
