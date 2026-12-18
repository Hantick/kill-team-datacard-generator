import {
  clip, concatTransformationMatrix, endPath, popGraphicsState, pushGraphicsState, rectangle,
  type Color, type PDFFont, type PDFImage, type PDFPage,
} from 'pdf-lib';

export const POINTS_PER_MM = 72 / 25.4;

export type TextStyle = { font: PDFFont; size: number; color: Color };
type Align = 'left' | 'center' | 'right';

/**
 * How a card sits in its 63 × 88 mm slot.
 * Operative cards are landscape: `headerRight` puts the header on the right edge of the slot,
 * `headerLeft` puts it on the left. The back uses the other one so a long-edge duplex flip
 * lines the two headers up.
 */
export type CardRotation = 'none' | 'headerRight' | 'headerLeft';

/** Where a card goes, in mm from the page's top left corner. `width` is the space it takes on the page. */
export type Placement = {
  x: number;
  y: number;
  width: number;
  rotation: CardRotation;
  /** Drawing size of the card, in mm. Content is clipped to it. */
  clip: { width: number; height: number };
};

/** Draws in mm with the origin at the card's top left corner and y pointing down. */
export class Surface {
  private readonly page: PDFPage;

  private constructor(page: PDFPage) {
    this.page = page;
  }

  /** Runs `draw` with the origin moved onto a card. */
  static place(page: PDFPage, { x, y, width, rotation, clip: bounds }: Placement, draw: (surface: Surface) => void) {
    const k = POINTS_PER_MM;
    const top = page.getHeight() - y * k;
    // Long-edge duplex tumbles a turned card. The back is the front mirrored across the slot,
    // so the header stays on the same edge of the paper and the text still reads left to right.
    const matrix: [number, number, number, number, number, number] = rotation === 'headerRight'
      ? [0, -k, k, 0, (x + width) * k, top]
      : rotation === 'headerLeft'
        ? [0, -k, -k, 0, x * k, top]
        : [k, 0, 0, k, x * k, top];
    page.pushOperators(
      pushGraphicsState(),
      concatTransformationMatrix(...matrix),
      // Surface draws with y pointing down, so the card occupies negative y.
      rectangle(0, -bounds.height, bounds.width, bounds.height),
      clip(),
      endPath(),
    );
    draw(new Surface(page));
    page.pushOperators(popGraphicsState());
  }

  /** Clips drawing to a rectangle so only that region is painted. */
  clipped(x: number, y: number, width: number, height: number, draw: () => void) {
    this.page.pushOperators(
      pushGraphicsState(),
      rectangle(x, -y - height, width, height),
      clip(),
      endPath(),
    );
    draw();
    this.page.pushOperators(popGraphicsState());
  }

  rect(x: number, y: number, width: number, height: number, color: Color, opacity = 1) {
    this.page.drawRectangle({ x, y: -y - height, width, height, color, opacity });
  }

  outline(x: number, y: number, width: number, height: number, thickness: number, color: Color) {
    this.page.drawRectangle({ x, y: -y - height, width, height, borderWidth: thickness, borderColor: color });
  }

  /** An unfilled circle around (x, y). */
  circle(x: number, y: number, radius: number, thickness: number, color: Color) {
    this.page.drawCircle({ x, y: -y, size: radius, borderWidth: thickness, borderColor: color });
  }

  /** A filled shape, given as an SVG path relative to (x, y). */
  shape(path: string, x: number, y: number, color: Color) {
    this.page.drawSvgPath(path, { x, y: -y, color });
  }

  image(image: PDFImage, x: number, y: number, width: number, height: number) {
    this.page.drawImage(image, { x, y: -y - height, width, height });
  }

  /** `x` is the left edge, centre or right edge of the text, depending on `align`. */
  text(text: string, x: number, baseline: number, { font, size, color }: TextStyle, align: Align = 'left') {
    const width = font.widthOfTextAtSize(text, size);
    const left = { left: x, center: x - width / 2, right: x - width }[align];
    this.page.drawText(text, { x: left, y: -baseline, font, size, color });
  }
}

/** The style, with its size reduced if that is needed to keep the text within `maxWidth`. */
export function shrinkToWidth(text: string, style: TextStyle, maxWidth: number): TextStyle {
  const width = style.font.widthOfTextAtSize(text, style.size);
  return width > maxWidth ? { ...style, size: (style.size * maxWidth) / width } : style;
}
