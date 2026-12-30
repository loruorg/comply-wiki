import { crc32, deflateRawSync } from 'node:zlib';
import type { Framework } from '@/data/types';
import { COLUMNS, STATUSES, checklistRows } from './export';
import { abs } from './site';

/**
 * A checklist as an Excel workbook: one sheet to work in, with a filter, a
 * frozen head and a status list, and one with the progress and the source.
 * Written by hand because the build needs eight small XML parts and no more.
 */
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG = 'http://schemas.openxmlformats.org/package/2006';

const WIDTHS = [30, 11, 38, 26, 15, 18, 13, 30, 20, 11, 80, 44, 22];
const col = (i: number) => String.fromCharCode(65 + i);
const STATUS = col(COLUMNS.indexOf('Status'));
const HEAD = 1;
const WRAP = 2;
const BOLD = 3;

const text = (ref: string, v: string, style: number) => (v ? `<c r="${ref}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${esc(v)}</t></is></c>` : `<c r="${ref}" s="${style}"/>`);
const formula = (ref: string, f: string) => `<c r="${ref}" s="${WRAP}"><f>${esc(f)}</f></c>`;

function checklistSheet(rows: string[][]): string {
  const last = rows.length + 1;
  const end = `${col(COLUMNS.length - 1)}${last}`;
  const line = (cells: readonly string[], r: number, style: number) => `<row r="${r}">${cells.map((v, i) => text(`${col(i)}${r}`, v, style)).join('')}</row>`;
  return `${XML}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${WIDTHS.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${line(COLUMNS, 1, HEAD)}${rows.map((r, i) => line(r, i + 2, WRAP)).join('')}</sheetData><autoFilter ref="A1:${end}"/><dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${STATUS}2:${STATUS}${last}"><formula1>"${STATUSES.join(',')}"</formula1></dataValidation></dataValidations></worksheet>`;
}

function progressSheet(f: Framework, rows: string[][]): string {
  const last = rows.length + 1;
  const status = `Checklist!$${STATUS}$2:$${STATUS}$${last}`;
  const section = `Checklist!$A$2:$A$${last}`;
  const out: string[] = [];
  const row = (cells: string[]) => out.push(`<row r="${out.length + 1}">${cells.join('')}</row>`);
  const at = (c: string) => `${c}${out.length + 1}`;
  row([text(at('A'), `${f.designation} checklist`, BOLD)]);
  row([text(at('A'), abs(`/${f.slug}`), WRAP)]);
  row([text(at('A'), 'A reference, not legal advice. Use and adapt it in your own work: comply.wiki/terms', WRAP)]);
  row([]);
  row(['Section', 'Items', 'Done', 'Not applicable', 'Open'].map((v, i) => text(at(col(i)), v, HEAD)));
  const count = (title: string, state: string) => `COUNTIFS(${section},"${title.replaceAll('"', '""')}",${status},"${state}")`;
  for (const title of new Set(rows.map((r) => r[0]!))) {
    const n = out.length + 1;
    row([text(at('A'), title, WRAP), formula(at('B'), `COUNTIF(${section},A${n})`), formula(at('C'), count(title, 'Done')), formula(at('D'), count(title, 'Not applicable')), formula(at('E'), `B${n}-C${n}-D${n}`)]);
  }
  const from = 6;
  const to = out.length;
  row([text(at('A'), 'All sections', BOLD), ...['B', 'C', 'D', 'E'].map((c) => formula(at(c), `SUM(${c}${from}:${c}${to})`))]);
  return `${XML}<worksheet xmlns="${MAIN}"><cols><col min="1" max="1" width="60" customWidth="1"/><col min="2" max="5" width="16" customWidth="1"/></cols><sheetData>${out.join('')}</sheetData></worksheet>`;
}

const STYLES = `${XML}<styleSheet xmlns="${MAIN}"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF13161C"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

/** A zip archive with fixed dates, so the same checklist always gives the same file. */
function zip(files: [string, string][]): Buffer {
  const body: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of files) {
    const raw = Buffer.from(content, 'utf8');
    const data = deflateRawSync(raw, { level: 9 });
    const path = Buffer.from(name, 'utf8');
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(0x0800, 2);
    common.writeUInt16LE(8, 4);
    common.writeUInt16LE(0, 6);
    common.writeUInt16LE(0x21, 8);
    common.writeUInt32LE(crc32(raw), 10);
    common.writeUInt32LE(data.length, 14);
    common.writeUInt32LE(raw.length, 18);
    common.writeUInt16LE(path.length, 22);
    body.push(Buffer.from([0x50, 0x4b, 3, 4]), common, path, data);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    directory.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), common, tail, path);
    offset += 30 + path.length + data.length;
  }
  const index = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...body, index, end]);
}

const SHEET_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

/** Packs worksheets into a workbook. The first sheet is a table with a filter over all its cells. */
function workbook(sheets: { name: string; xml: string }[], filter: { columns: number; rows: number }): Buffer {
  const ids = sheets.map((_, i) => i + 1);
  const styles = sheets.length + 1;
  return zip([
    ['[Content_Types].xml', `${XML}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${SHEET_TYPE}.sheet.main+xml"/>${ids.map((n) => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="${SHEET_TYPE}.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="${SHEET_TYPE}.styles+xml"/></Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${XML}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${sheets.map((x, i) => `<sheet name="${esc(x.name)}" sheetId="${ids[i]}" r:id="rId${ids[i]}"/>`).join('')}</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${esc(sheets[0]!.name)}'!$A$1:$${col(filter.columns - 1)}$${filter.rows + 1}</definedName></definedNames><calcPr fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="${PKG}/relationships">${ids.map((n) => `<Relationship Id="rId${n}" Type="${REL}/worksheet" Target="worksheets/sheet${n}.xml"/>`).join('')}<Relationship Id="rId${styles}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ...sheets.map((x, i): [string, string] => [`xl/worksheets/sheet${ids[i]}.xml`, x.xml]),
    ['xl/styles.xml', STYLES],
  ]);
}

export function checklistXlsx(f: Framework): Buffer {
  const rows = checklistRows(f);
  return workbook(
    [
      { name: 'Checklist', xml: checklistSheet(rows) },
      { name: 'Progress', xml: progressSheet(f, rows) },
    ],
    { columns: COLUMNS.length, rows: rows.length },
  );
}

export interface TableColumn {
  name: string;
  width: number;
  /** Values offered as a list in the column. */
  options?: string[];
}

/** Rows kept ready below the examples, so the filter and the lists cover what the reader adds. */
const SPARE_ROWS = 100;

/** A working template: one table with example rows, and a sheet that says how to fill it in. */
export function tableXlsx(name: string, columns: TableColumn[], rows: string[][], notes: string[]): Buffer {
  const last = rows.length + SPARE_ROWS + 1;
  const line = (cells: string[], r: number, style: number) => `<row r="${r}">${cells.map((v, i) => text(`${col(i)}${r}`, v, style)).join('')}</row>`;
  const lists = columns.flatMap((c, i) =>
    c.options ? [`<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${col(i)}2:${col(i)}${last}"><formula1>"${c.options.join(',')}"</formula1></dataValidation>`] : [],
  );
  const table = `${XML}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columns.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width}" customWidth="1"/>`).join('')}</cols><sheetData>${line(columns.map((c) => c.name), 1, HEAD)}${rows.map((r, i) => line(r, i + 2, WRAP)).join('')}</sheetData><autoFilter ref="A1:${col(columns.length - 1)}${last}"/>${lists.length ? `<dataValidations count="${lists.length}">${lists.join('')}</dataValidations>` : ''}</worksheet>`;
  const about = `${XML}<worksheet xmlns="${MAIN}"><cols><col min="1" max="1" width="100" customWidth="1"/></cols><sheetData>${notes.map((n, i) => `<row r="${i + 1}">${text(`A${i + 1}`, n, i === 0 ? BOLD : WRAP)}</row>`).join('')}</sheetData></worksheet>`;
  return workbook(
    [
      { name, xml: table },
      { name: 'How to use', xml: about },
    ],
    { columns: columns.length, rows: last - 1 },
  );
}
