import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Blog posts: one Markdown file per post in src/content/blog, published at
 * /blog/{file name}. Posts are committed by an outside writer, so the schema
 * is lenient: an empty value counts as absent, a date may be quoted or bare,
 * and keys it does not know are ignored rather than refused.
 */
const blank = (v: unknown) => (v === null || v === '' ? undefined : v);
const text = z.preprocess(blank, z.coerce.string().optional());
const day = z.preprocess(blank, z.coerce.date().optional());

const blog = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/blog',
    // The slug is the file name as written, never a `slug` key in the front matter.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.coerce.string().min(1),
    description: text,
    publishDate: z.coerce.date(),
    updatedDate: day,
    tags: z.preprocess((v) => v ?? [], z.array(z.coerce.string())),
    faq: z.preprocess(blank, z.array(z.object({ question: z.coerce.string(), answer: z.coerce.string() })).optional()),
    author: text,
    image: text,
    image_alt: text,
    schema_json: text,
  }),
});

/** Integration pages: one Markdown file per tool, published at /integrations/{file name}. */
const integrations = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/integrations' }),
  schema: z.strictObject({
    /** The tool that a reader already uses. */
    tool: z.string(),
    /** The h1. */
    title: z.string(),
    /** The title of the search result, 60 characters at most. */
    seoTitle: z.string().max(60),
    description: z.string().min(110).max(160),
    lead: z.string(),
    /** One line for the list of integrations. */
    summary: z.string(),
    order: z.number(),
    /** The last change of the text, YYYY-MM-DD. The sitemap reads it too. */
    updated: z.coerce.date(),
    repo: z.url().optional(),
    image: z.object({ src: z.string().startsWith('/integrations/'), alt: z.string(), width: z.number(), height: z.number() }).optional(),
    /** A table of the files of each framework, after the lead. */
    files: z.enum(['spreadsheets', 'calendars']).optional(),
  }),
});

export const collections = { blog, integrations };
