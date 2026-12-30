/**
 * Markdown copies of the built pages, for assistants and coding agents: /about has its copy at
 * /about.md and the index at /index.md. src/pages/[copy].md.ts makes some from the registry; this
 * step makes the others from the <main> of the built HTML, so a new page gets one by itself. It
 * also writes page-index.json, which the Worker reads to answer an address without a page.
 *
 * Leave out a part that only works with its script, or repeats the page, with `data-no-copy`.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'ultrahtml';
import { copyPath, pageIndex } from '../src/worker/similar.ts';

const SITE = 'https://comply.wiki';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', times: '×', hellip: '...' };
const decode = (text) =>
  text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, decimal, hex, name) =>
    name ? (NAMED[name] ?? all) : String.fromCodePoint(Number.parseInt(decimal ?? hex, hex ? 16 : 10)),
  );

const DROPPED = new Set('script style svg template button input select textarea label nav noscript canvas video audio iframe form'.split(' '));
const BLOCKS = new Set(
  'address article aside blockquote details div dl figcaption figure footer h1 h2 h3 h4 h5 h6 header hr li main ol p pre section table ul'.split(' '),
);

const isText = (node) => node.type === 2;
const isElement = (node) => node.type === 1;
const attribute = (node, name) => (node.attributes && Object.hasOwn(node.attributes, name) ? decode(node.attributes[name]) : undefined);
const hasClass = (node, name) => (attribute(node, 'class') ?? '').split(/\s+/).includes(name);
const dropped = (node) =>
  !isText(node) &&
  (!isElement(node) ||
    DROPPED.has(node.name) ||
    ['hidden', 'data-no-copy', 'data-footnote-backref'].some((name) => attribute(node, name) !== undefined) ||
    attribute(node, 'aria-hidden') === 'true' ||
    hasClass(node, 'sr-only') ||
    hasClass(node, 'js-only'));
const visible = (node) => (node.children ?? []).filter((child) => !dropped(child) && !(isText(child) && !child.value.trim()));
const squash = (text) => text.replace(/\s+/g, ' ');

/** The text of some nodes, with a space between elements that only their styling keeps apart. */
function joined(nodes, read) {
  let text = '';
  let afterElement = false;
  for (const node of nodes) {
    const part = read(node);
    if (!part) continue;
    const apart = afterElement && isElement(node) && node.name !== 'sup' && !/\s$/.test(text) && !/^[\s.,;:!?)\]%]/.test(part);
    text += (apart ? ' ' : '') + part;
    afterElement = isElement(node);
  }
  return text;
}
const plain = (node) => (isText(node) ? decode(node.value) : dropped(node) ? '' : joined(node.children ?? [], plain));
const words = (node) => squash(plain(node)).trim();

/** Texts that stand on their own lines on the page become sentences on one line. */
const sentences = (texts) => texts.filter(Boolean).reduce((all, text) => (all ? `${all}${/[.:;,!?]$/.test(all) ? '' : '.'} ${text}` : text), '');

/** Links are absolute, and go to the copy of a page that has one. A copy has no anchors. */
function address(href, page, copies) {
  if (href.startsWith('#')) return undefined;
  const url = new URL(href, SITE + page);
  if (url.origin !== SITE || url.search || !copies.has(url.pathname)) return url.href;
  return SITE + copyPath(url.pathname);
}

function converter(page, copies) {
  const inline = (node) => {
    if (isText(node)) return squash(decode(node.value));
    if (dropped(node)) return '';
    if (node.name === 'br') return '\n';
    if (node.name === 'img') {
      const alt = attribute(node, 'alt');
      return alt ? `![${alt}](${address(attribute(node, 'src') ?? '', page, copies)})` : '';
    }
    const inner = joined(node.children ?? [], inline);
    const text = inner.trim();
    if (!text) return inner && ' ';
    const wrap = (open, close = open) => inner.replace(text, () => open + text + close);
    if (node.name === 'a') {
      const href = address(attribute(node, 'href') ?? '', page, copies);
      return href ? wrap('[', `](${href})`) : inner;
    }
    if (node.name === 'code' || node.name === 'kbd') return wrap('`');
    if (node.name === 'strong' || node.name === 'b') return wrap('**');
    if (node.name === 'em' || node.name === 'i') return wrap('_');
    if (node.name === 'sup') return `[^${text}]`;
    return inner;
  };
  const lineOf = (nodes) => squash(joined(nodes, inline)).trim();

  /** A link around several texts: the first is its name, the others describe it. */
  const isCard = (node) => node.name === 'a' && visible(node).length > 1 && visible(node).every(isElement);
  const isBlock = (node) =>
    isElement(node) && !dropped(node) && (BLOCKS.has(node.name) || isCard(node) || (node.name !== 'a' && visible(node).some(isBlock)));

  const cell = (node) => {
    const parts = visible(node);
    const text = parts.length > 1 && parts.every(isElement) ? sentences(parts.map((part) => lineOf([part]))) : lineOf(parts);
    return text.replaceAll('|', '\\|');
  };
  const table = (node) => {
    const rows = [];
    const visit = (parent) => {
      for (const child of visible(parent)) {
        if (child.name === 'tr') rows.push(visible(child).filter((c) => c.name === 'th' || c.name === 'td').map(cell));
        else visit(child);
      }
    };
    visit(node);
    const width = Math.max(0, ...rows.map((row) => row.length));
    if (width === 0) return [];
    const print = (row) => `| ${Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ')} |`;
    return [[print(rows[0]), `|${' --- |'.repeat(width)}`, ...rows.slice(1).map(print)].join('\n')];
  };
  const list = (node) =>
    visible(node)
      .filter((child) => child.name === 'li')
      .map((item, i) => {
        const mark = node.name === 'ol' ? `${i + 1}. ` : '- ';
        const own = blocks(item.children ?? []).map((part) => part.replace(/^#+ (.*)$/, '**$1**'));
        if (own.length === 1 && own[0].startsWith('- ')) return own[0];
        return own.length ? mark + own.join('\n').replaceAll('\n', `\n${' '.repeat(mark.length)}`) : '';
      })
      .filter(Boolean)
      .join('\n');
  const terms = (node) => {
    const rows = [];
    const visit = (parent) => {
      for (const child of visible(parent)) {
        if (child.name === 'dt') rows.push([words(child), []]);
        else if (child.name === 'dd') rows.at(-1)?.[1].push(lineOf([child]));
        else visit(child);
      }
    };
    visit(node);
    return rows.map(([term, values]) => `- ${term}: ${sentences(values)}`).join('\n');
  };
  const code = (node) => {
    const raw = (child) => (isText(child) ? decode(child.value) : (child.children ?? []).map(raw).join(''));
    return `\`\`\`\n${raw(node).replace(/^\n|\s+$/g, '')}\n\`\`\``;
  };
  /** The text of a heading, with its link when the whole heading is one. */
  const heading = (node) => {
    const [only, ...rest] = visible(node);
    return only?.name === 'a' && rest.length === 0 ? lineOf([only]) : words(node);
  };

  const block = (node) => {
    if (/^h[1-6]$/.test(node.name)) return [`${'#'.repeat(Number(node.name[1]))} ${heading(node)}`];
    if (isCard(node)) {
      const [title, ...rest] = visible(node).map(words).filter(Boolean);
      const href = address(attribute(node, 'href') ?? '', page, copies);
      return [`- ${href ? `[${title}](${href})` : title}${rest.length ? `: ${sentences(rest)}` : ''}`];
    }
    switch (node.name) {
      case 'hr':
        return [];
      case 'pre':
        return [code(node)];
      case 'table':
        return table(node);
      case 'ul':
      case 'ol':
        return [list(node)].filter(Boolean);
      case 'dl':
        return [terms(node)].filter(Boolean);
      case 'aside':
      case 'blockquote':
        return [blocks(node.children ?? []).join('\n\n').replace(/^/gm, '> ').replace(/ +$/gm, '')];
      default:
        return blocks(node.children ?? []);
    }
  };
  /** The paragraphs, headings, lists and tables of some nodes. */
  function blocks(nodes) {
    const out = [];
    let run = [];
    const flush = () => {
      const text = joined(run, inline).replace(/ *\n */g, '\n').trim();
      if (text) out.push(text);
      run = [];
    };
    for (const node of nodes) {
      if (isBlock(node)) {
        flush();
        out.push(...block(node));
      } else run.push(node);
    }
    flush();
    return out;
  }
  return blocks;
}

/** Rows of links can come as separate blocks. They are one list. */
const paragraphs = (parts) => parts.reduce((all, part, i) => all + (i === 0 ? '' : /^- /.test(part) && /^- /.test(parts[i - 1]) ? '\n' : '\n\n') + part, '');

/**
 * @param {string} html a built page
 * @param {string} page its path
 * @param {ReadonlySet<string>} copies the paths of all pages with a copy
 */
export function markdownOf(html, page, copies) {
  const start = html.indexOf('<main');
  const end = html.lastIndexOf('</main>');
  if (start < 0 || end < start) throw new Error(`${page}: no <main> to make the Markdown copy from.`);
  const parts = converter(page, copies)(parse(html.slice(start, end + 7)).children);
  const at = parts.findIndex((part) => part.startsWith('# '));
  if (at < 0) throw new Error(`${page}: no h1 for the title of the Markdown copy.`);
  const [title] = parts.splice(at, 1);
  return `${paragraphs([title, `Source: ${SITE}${page}`, ...parts])}\n`;
}

const textOf = (html, pattern) => decode(pattern.exec(html)?.[1] ?? '');

/** The Astro integration. It runs last, when every page is in the output folder. */
export function markdownCopies() {
  return {
    name: 'comply-markdown-copies',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const pages = readdirSync(out, { recursive: true })
          .map((file) => file.replaceAll('\\', '/'))
          .filter((file) => file.endsWith('.html'))
          .sort()
          .map((file) => ({ path: file === 'index.html' ? '/' : `/${file.slice(0, -'.html'.length)}`, html: readFileSync(join(out, file), 'utf8') }))
          .filter(({ html }) => !/<meta name="robots" content="noindex/.test(html));
        const copies = new Set(pages.map(({ path }) => path));
        for (const { path, html } of pages) {
          const file = join(out, copyPath(path));
          if (!existsSync(file)) writeFileSync(file, markdownOf(html, path, copies));
        }
        const index = pageIndex(
          // A later page of a list is never the page that an address means.
          pages.filter(({ path }) => !/\/page\/\d+$/.test(path)).map(({ path, html }) => ({
            path,
            title: textOf(html, /<title>([^<]*)/).replace(/ \| comply\.wiki$/, ''),
            line: textOf(html, /<meta name="description" content="([^"]*)"/),
          })),
        );
        writeFileSync(join(out, 'page-index.json'), JSON.stringify(index));
      },
    },
  };
}
