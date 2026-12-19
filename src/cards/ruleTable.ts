import { keepWhole, type Block, type Piece, stack } from './blocks';
import { richText, type RichTextStyle } from './richText';
import { colors } from './style';
import { shrinkToWidth, type TextStyle } from './Surface';

const DIVIDER = 0.35;

/**
 * A rules lookup table: black header, white column names, striped rows, orange column rules.
 * Used wherever a card's rules text includes a markdown table.
 */
export function ruleTable(
  columns: string[], rows: string[][], width: number, style: RichTextStyle,
): Piece[] {
  if (columns.length === 0) return [];
  const size = style.size;
  const pad = size * 0.55;
  const headerSize = size * 1.08;
  const headerFont = style.title ?? style.bold;
  const headerStyle: TextStyle = {
    font: headerFont, size: headerSize, color: style.plain ? colors.text : colors.white,
  };
  const cellStyle: RichTextStyle = { ...style, color: colors.text, tables: false };
  const widths = columnWidths(columns, rows, width, pad, headerStyle, cellStyle);
  const headerHeight = headerSize * 1.55;
  const minRow = size * 1.9;

  const header: Piece = {
    gap: 0,
    bond: 'firm',
    height: headerHeight,
    draw: (surface, x, y) => {
      surface.rect(x, y, width, headerHeight, style.plain ? colors.tableHeaderPlain : colors.black);
      let left = x;
      columns.forEach((column, i) => {
        const label = column.toUpperCase();
        const fitted = shrinkToWidth(label, headerStyle, Math.max(0, widths[i] - pad * 2));
        surface.text(label, left + widths[i] / 2, y + headerHeight * 0.68, fitted, 'center');
        left += widths[i];
      });
    },
  };

  const body = rows.map((row, index) => {
    const cells = columns.map((_, i) => richText(row[i] ?? '', Math.max(0, widths[i] - pad * 2), cellStyle));
    const content = Math.max(0, ...cells.map((cell) => stack(cell).height));
    const height = Math.max(minRow, content + size * 0.45);
    const shaded = index % 2 === 0;
    const piece: Block = {
      height,
      draw: (surface, x, y) => {
        surface.rect(x, y, width, height, shaded ? colors.tableStripe : colors.white);
        let left = x;
        cells.forEach((cell, i) => {
          const block = stack(cell);
          const column = left;
          surface.clipped(column, y, widths[i], height, () =>
            block.draw(surface, column + pad, y + (height - block.height) / 2));
          left += widths[i];
          if (i < cells.length - 1) {
            surface.rect(left - DIVIDER / 2, y, DIVIDER, height, style.plain ? colors.text : colors.orange);
          }
        });
      },
    };
    return piece;
  });

  return keepWhole([header, ...body.map((piece) => ({ ...piece, gap: 0 }))]);
}

/**
 * Gives each column at least its longest word, then shares any leftover width.
 * A column that cannot keep that minimum is scaled down and its text is clipped.
 */
function columnWidths(
  columns: string[], rows: string[][], width: number, pad: number,
  headerStyle: TextStyle, cellStyle: RichTextStyle,
): number[] {
  const plain = (text: string) => text.replace(/\*\*/g, '');
  const word = (text: string, font: TextStyle['font'], size: number) =>
    Math.max(0, ...plain(text).split(/\s+/).filter(Boolean).map((part) => font.widthOfTextAtSize(part, size)));
  const mins = columns.map((column, i) => Math.max(
    word(column, headerStyle.font, headerStyle.size),
    ...rows.map((row) => word(row[i] ?? '', cellStyle.font, cellStyle.size)),
  ) + pad * 2);
  const wants = columns.map((column, i) => Math.max(
    headerStyle.font.widthOfTextAtSize(column.toUpperCase(), headerStyle.size),
    ...rows.map((row) => cellStyle.font.widthOfTextAtSize(plain(row[i] ?? ''), cellStyle.size)),
  ) + pad * 2);
  const minTotal = mins.reduce((sum, min) => sum + min, 0);
  if (minTotal >= width) {
    const scale = width / (minTotal || 1);
    return mins.map((min) => min * scale);
  }
  const wantTotal = wants.reduce((sum, want) => sum + want, 0);
  if (wantTotal <= width) {
    const scale = width / (wantTotal || 1);
    return wants.map((want) => want * scale);
  }
  const widths = [...mins];
  let remaining = width - minTotal;
  // Short cells stay on one line before longer cells are given room to wrap.
  const order = wants.map((want, i) => ({ i, gap: Math.max(0, want - mins[i]) }))
    .sort((a, b) => a.gap - b.gap);
  for (const { i, gap } of order) {
    const give = Math.min(gap, remaining);
    widths[i] += give;
    remaining -= give;
  }
  if (remaining > 0) {
    const total = widths.reduce((sum, value) => sum + value, 0) || 1;
    return widths.map((value) => value + remaining * value / total);
  }
  return widths;
}
