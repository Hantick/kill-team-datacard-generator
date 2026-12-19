import type { Color, PDFFont } from 'pdf-lib';
import { WEAPON_RULE_NAMES } from '../model/weaponRules';
import { indent, keepWhole, keepWithNext, type Piece, stack } from './blocks';
import { ruleTable } from './ruleTable';
import { colors } from './style';

export type RichTextStyle = {
  font: PDFFont;
  bold: PDFFont;
  /** When set, weapon-rule names from the dictionary are drawn in italic (descriptions only). */
  italic?: PDFFont;
  size: number;
  color: Color;
  /** The team keyword, printed in orange capitals. A trailing plural "s" is optional. */
  keyword?: string;
  /** Condensed face for rules-table column names. Falls back to bold. */
  title?: PDFFont;
  /** Black-and-white print: light table header and dark column rules. */
  plain?: boolean;
  /** When false, a line of pipes stays ordinary text. Table cells set this. */
  tables?: boolean;
};

/** Title-case action names, bolded as written (case-insensitive match). */
const ACTION_KEYWORDS = [
  'Fall Back', 'Reposition', 'Charge', 'Dash', 'Fight', 'Shoot',
  'Pick Up Marker', 'Place Marker', 'Counteract',
];

/** All-caps rule keywords — only the uppercase form is bolded (so "Drone" stays plain). */
const UPPER_KEYWORDS = ['DRONE', 'SUPPORT', 'STRATEGIC GAMBIT'];

/** Optional parameter after a rule name, e.g. Accurate 1, Lethal 5+, Range 9", Heavy (Dash only). */
const WR_PARAM = '(?:\\s+(?:\\d+"|\\d+\\+?|x|X|\\([^)]+\\)))?';

type Run = { text: string; font: PDFFont; color: Color };

const LINE_HEIGHT = 1.2;
const BASELINE = 0.92; // of the font size, from the top of the line
const PARAGRAPH_GAP = 0.6;
// Requires a space or a letter/digit after the marker so a lone "-" (empty WR placeholder) is not a bullet.
// "-This" and "- This" both still count.
const BULLET = /^(?:[-•]|\*(?!\*))(?:\s+|(?=[\p{L}\p{N}]))/u;

// Text copied from a PDF has a line break at the end of every printed line. Such a line is too long to be
// a heading, and either does not end a sentence or is followed by a lowercase letter.
const WRAPPED_LINE_LENGTH = 30;
const SENTENCE_END = /[.:;!?]["'”’)*]*$/;

/**
 * Wrapped text. Each line of the input is a paragraph, lines starting with "- ", "• " or "* " are
 * bullets, and **double asterisks** make text bold.
 */
export function richText(text: string, width: number, style: RichTextStyle): Piece[] {
  const chunks = splitChunks(text, style.tables !== false);

  return chunks.flatMap((chunk, i) => {
    const gap = i === 0 ? 0 : PARAGRAPH_GAP * style.size;
    if (chunk.kind === 'table') {
      const parts = ruleTable(chunk.columns, chunk.rows, width, style);
      if (parts.length === 0) return [];
      const [first, ...rest] = parts;
      return [{ ...first, gap }, ...rest];
    }
    const paragraph = chunk.text;
    const isBullet = BULLET.test(paragraph);
    const previous = chunks[i - 1];
    const followsBullet = previous?.kind === 'text' && BULLET.test(previous.text);
    const parts = isBullet
      ? bullet(paragraph.replace(BULLET, ''), width, style)
      : lines(paragraph, width, style);
    if (parts.length === 0) return [];
    const [first, ...rest] = parts;
    const pieces = [{ ...first, gap: i === 0 || (isBullet && followsBullet) ? 0 : gap }, ...rest];
    // Such as "you can do one of the following:".
    const next = chunks[i + 1];
    return paragraph.endsWith(':') && next ? keepWithNext(pieces) : pieces;
  });
}

type Chunk =
  | { kind: 'text'; text: string }
  | { kind: 'table'; columns: string[]; rows: string[][] };

function splitChunks(text: string, tables: boolean): Chunk[] {
  const chunks: Chunk[] = [];
  let previous = '';
  let tableLines: string[] = [];

  const flushTable = () => {
    const table = parseTable(tableLines);
    tableLines = [];
    if (table) chunks.push(table);
  };

  for (const line of text.replace(/\\n/g, '\n').split('\n').map((l) => l.trim())) {
    if (tables && isTableLine(line)) {
      tableLines.push(line);
      previous = '';
      continue;
    }
    flushTable();
    const continues = previous.length >= WRAPPED_LINE_LENGTH && !BULLET.test(line)
      && (!SENTENCE_END.test(previous) || /^\p{Ll}/u.test(line));
    if (line && continues && chunks.at(-1)?.kind === 'text') {
      const last = chunks[chunks.length - 1];
      if (last.kind === 'text') last.text += ` ${line}`;
    } else if (line) chunks.push({ kind: 'text', text: line });
    previous = line;
  }
  flushTable();
  return chunks;
}

/** A markdown row: starts with a pipe and has at least two cells. */
const isTableLine = (line: string) => line.startsWith('|') && line.slice(1).includes('|');

function tableCells(line: string): string[] {
  return line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

const isSeparator = (cells: string[]) =>
  cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));

function parseTable(lines: string[]): Chunk | undefined {
  const rows = lines.map(tableCells).filter((cells) => !isSeparator(cells));
  if (rows.length === 0) return undefined;
  const [columns, ...body] = rows;
  const width = columns.length;
  if (width < 2) return undefined;
  const fit = (row: string[]) => columns.map((_, i) => row[i] ?? '');
  return { kind: 'table', columns, rows: body.map(fit) };
}

function bullet(text: string, width: number, style: RichTextStyle): Piece[] {
  const offset = style.size * 0.8;
  const dot = stack(lines('•', offset, { ...style, color: colors.orange }));
  return indent(lines(text, width - offset, style), offset, dot);
}

/** One piece per line. A single first or last line is never left alone on a side. */
function lines(text: string, width: number, style: RichTextStyle): Piece[] {
  const { size } = style;
  const wrapped = wrap(parseRuns(text, style), width, size);
  return keepWhole(wrapped.map((line, i): Piece => ({
    gap: 0,
    bond: wrapped.length > 1 && (i === 0 || i === wrapped.length - 2) ? 'firm' : undefined,
    height: size * LINE_HEIGHT,
    draw: (surface, x, y) => {
      for (const run of line) {
        surface.text(run.text, x, y + size * BASELINE, { ...run, size });
        x += run.font.widthOfTextAtSize(run.text, size);
      }
    },
  })));
}

function parseRuns(text: string, { font, bold, italic, color, keyword }: RichTextStyle): Run[] {
  const forms = keywordForms(keyword);
  const teamPattern = forms.length
    ? new RegExp(`(?<!\\w)(${forms.map(escapeRegExp).join('|')})(?!\\w)`, 'gi')
    : undefined;
  const actionPattern = new RegExp(`(?<!\\w)(${ACTION_KEYWORDS.map(escapeRegExp).join('|')})(?!\\w)`, 'gi');
  const upperPattern = new RegExp(`(?<!\\w)(${UPPER_KEYWORDS.map(escapeRegExp).join('|')})(?!\\w)`, 'g');
  const wrPattern = italic
    ? new RegExp(
      `(?<!\\w)((?:${WEAPON_RULE_NAMES.map(escapeRegExp).join('|')})${WR_PARAM})(?!\\w)`,
      'g',
    )
    : undefined;

  const rules = [
    ...(teamPattern ? [{ pattern: teamPattern, font: bold, color: colors.orange, upper: true }] : []),
    { pattern: upperPattern, font: bold, color, upper: false },
    { pattern: actionPattern, font: bold, color, upper: false },
    ...(wrPattern && italic ? [{ pattern: wrPattern, font: italic, color, upper: false }] : []),
  ];

  // Splitting on a captured group puts the matches at the odd positions.
  return text.split(/\*\*(.+?)\*\*/).flatMap((part, i) =>
    i % 2 ? [{ text: part, font: bold, color }] : highlight(part, font, color, rules));
}

/** The team name, plus the same name with a trailing plural "s" removed. */
function keywordForms(name: string | undefined): string[] {
  const trimmed = name?.trim() ?? '';
  if (!trimmed) return [];
  const singular = trimmed.replace(/s$/i, '');
  return singular && singular !== trimmed ? [trimmed, singular] : [trimmed];
}

/** Paints `rules` onto plain runs. An earlier rule wins, so the team keyword stays orange. */
function highlight(
  text: string,
  font: PDFFont,
  color: Color,
  rules: { pattern: RegExp; font: PDFFont; color: Color; upper: boolean }[],
): Run[] {
  return rules.reduce<Run[]>((runs, rule) => runs.flatMap((run) => {
    if (run.font !== font || run.color !== color) return [run];
    return run.text.split(rule.pattern).flatMap((piece, i) => piece
      ? [{ text: i % 2 && rule.upper ? piece.toUpperCase() : piece, font: i % 2 ? rule.font : font, color: i % 2 ? rule.color : color }]
      : []);
  }), [{ text, font, color }]);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Breaks runs into lines. */
function wrap(runs: Run[], maxWidth: number, size: number): Run[][] {
  const result: Run[][] = [];
  let line: Run[] = [];
  for (const word of splitWords(runs)) {
    const longer = line.length ? append(line, word) : word;
    if (line.length && widthOf(longer, size) > maxWidth) {
      result.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  if (line.length) result.push(line);
  return result;
}

/** A word can span several runs, as in "**Dash**,". */
function splitWords(runs: Run[]): Run[][] {
  const words: Run[][] = [[]];
  for (const run of runs) {
    run.text.split(/\s+/).forEach((text, i) => {
      if (i > 0) words.push([]);
      if (text) words[words.length - 1].push({ ...run, text });
    });
  }
  return words.filter((word) => word.length > 0);
}

/** Adds a word to a line, extending the last run if the style is the same. */
function append(line: Run[], [first, ...rest]: Run[]): Run[] {
  const last = line[line.length - 1];
  const joined = last.font === first.font && last.color === first.color
    ? [{ ...last, text: `${last.text} ${first.text}` }]
    : [{ ...last, text: `${last.text} ` }, first];
  return [...line.slice(0, -1), ...joined, ...rest];
}

const widthOf = (line: Run[], size: number) =>
  line.reduce((sum, run) => sum + run.font.widthOfTextAtSize(run.text, size), 0);
