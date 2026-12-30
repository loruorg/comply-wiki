# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro, Tailwind CSS, shadcn-style component primitives (not used on any page yet), served by a Cloudflare Worker with static assets. Confirmed by the user, not delegated. Static output is the default. The Worker in front of it counts visits, answers with Markdown copies and runs the read-only MCP server. There is no database and no authentication.

## Users

Confirmed: the site targets bottom-of-funnel search intent. The user stated they do not yet have a fixed audience profile and want to optimize for visitors who are close to acting.

Inferred from that constraint, and labeled as an inference to be validated against real traffic:

The primary visitor is a technical founder, engineering lead, or first security hire at a SaaS company between roughly 5 and 100 people. They are not browsing. A specific event sent them here: an enterprise prospect made a SOC 2 report a condition of the contract, a healthcare customer asked them to sign a BAA, a European customer sent a DPA and a transfer questionnaire, or a security questionnaire landed in their inbox with a deadline attached. They arrive already knowing the framework's name and needing to know three things fast: whether it actually applies to them, what the complete list of work is, and what it will cost in time and money.

A meaningful secondary visitor is the person who has to execute the list rather than approve it, so every page must hold depth beneath the orientation layer without making the orientation layer slower to read.

## Product Purpose

comply.wiki is a free public reference that gives SaaS companies a standardized, accurate, current overview of each major compliance framework paired with a practical checklist of the actual work.

The problem it solves: existing compliance content is either vendor marketing that withholds the specifics to force a sales conversation, or primary source material that is authoritative but unreadable without a lawyer. Someone with a deadline has no good option between those two.

Success means a visitor arrives on a framework page, understands within one screen whether it applies to them, leaves with a checklist they can actually work from, and sends the URL to a colleague.

## Positioning

Every framework is documented to the same structure, so a visitor who has read one page can read any other page at speed and can compare two frameworks directly. Standardization across frameworks is the mechanism. Competing resources treat each framework as a separate article with its own shape, which makes comparison and reuse impossible.

Two supporting commitments a marketing-led competitor cannot easily copy:

Specificity. Real numbers, real citations, real deadlines, real cost ranges. Where a fact is contested or in flux, the page says so rather than picking the confident-sounding version.

No gate. The complete checklist is on the page. There is no email wall and no "book a demo to see the rest."

## Operating Context

Visitors reach individual framework pages from search, not from the homepage, so every page must work as a standalone entry point and carry its own orientation.

Pages are read under time pressure, often alongside a vendor security questionnaire, a customer contract, or an auditor's request list. Reading happens on desktop during work hours and on mobile when the questionnaire arrives out of hours.

The natural next action after reading is sharing: to a cofounder, to a board member justifying budget, or to the engineer who will do the work. Shareability is a functional requirement, not a growth tactic.

Compliance facts change. Regulations get amended, standards get revised, penalty amounts get adjusted for inflation, and enforcement priorities shift. Content that is not visibly dated and maintained loses its only real advantage over the alternatives.

## Capabilities and Constraints

Framework coverage at launch, confirmed by the user as "Core 6 plus adjacent 6":

Core six: SOC 2 (Type 1 and Type 2), ISO 27001, GDPR, CCPA/CPRA, HIPAA, PCI DSS.

Adjacent six: ISO 27701, NIST CSF 2.0, HITRUST, FedRAMP, EU AI Act, DORA.

Interaction model, delegated to the design work by the user with the single constraint "no accounts for now": checklists are interactive controls rather than formatted prose. Progress persists in the browser only. Pages remain statically rendered so that search engines and first-paint performance are unaffected by the interactive layer. Nothing on a page requires a backend.

Explicitly not in scope at launch: user accounts, saved workspaces, team collaboration, any server-side persistence.

Every substantive claim traces to a primary source: statute or regulation text, the standards body, or the enforcing agency. Secondary sources may inform synthesis but do not stand alone as authority.

Pages do not show a last-reviewed date (user decision, 2026-10-18). Currency shows through the revision stamp, the record of revisions on /about, and the key-dates ruler on each page.

The site is a reference, not legal advice, and says so without letting the disclaimer dominate the page.

## Brand Commitments

Name and domain: comply.wiki. Confirmed.

Voice, confirmed by the user as a hard constraint: no filler. Specifically banned are em dashes and bullet-list padding used in place of actual explanation. Prose carries reasoning; lists carry only genuinely enumerable things such as checklist items and requirement sets. Where a page uses a list, it is because the underlying content is a list.

The tool is free. Confirmed.

## Evidence on Hand

None yet. There are no customers, no testimonials, no case studies, no usage numbers, no press, and no logos. Future work must not fabricate any of these or imply adoption that has not happened.

The one real asset the site will have is the quality and currency of its own content. Primary-source research across all twelve frameworks is underway and will be the substance of every page.

## Product Principles

Accuracy is the product. A wrong number on a compliance page is worse than no page, because the visitor acts on it. Cite the source, date the claim, and state uncertainty where it genuinely exists.

Answer the applicability question first. Most visitors need to know whether a framework binds them before they need to know anything else, and a page that buries this wastes the reader's most valuable moment.

Same shape, every framework. A reader who learns the structure once should never have to relearn it, and should be able to compare two frameworks by reading the same section on each.

Give the whole thing away. The complete checklist is public and ungated. The site earns its position by being the most useful page on the topic, not by withholding.

Say the real number. Costs, timelines, deadlines, and penalties get stated as concrete ranges with sources rather than hedged into uselessness.

## Open Decisions

Monetization is undecided. The site is free with no accounts at launch. Bottom-of-funnel targeting implies a conversion path may be added later, so the design should not foreclose one, but no such path is defined or assumed now.

The audience profile above is inferred from the stated bottom-of-funnel goal rather than confirmed by the user, and should be revisited once real traffic exists.

## Accessibility & Inclusion

No product-specific requirement was established by the user. The site targets WCAG 2.2 AA as a baseline because it is a public reference read under time pressure, frequently on mobile, and its interactive checklist layer must be operable by keyboard and legible to screen readers.
