import type { Surface } from './Surface';

/** Content whose height is known before it is drawn. */
export type Block = {
  height: number;
  draw: (surface: Surface, x: number, y: number) => void;
};

/**
 * One step in a card's content, such as a line of text. Content that is too long for a card is split between pieces.
 * `gap` is the space above it, left out at the top of a side. `bond` is how strongly it stays with the next piece:
 * 'firm' is not split, 'loose' is only split if that saves a side.
 */
export type Piece = Block & { gap: number; bond?: 'firm' | 'loose' };

/** Places pieces below each other, with their gaps multiplied by `gapScale`. */
export function stack(pieces: Piece[], gapScale = 1): Block {
  const gapAbove = (i: number) => (i === 0 ? 0 : pieces[i].gap * gapScale);
  return {
    height: pieces.reduce((sum, { height }, i) => sum + gapAbove(i) + height, 0),
    draw: (surface, x, y) => {
      pieces.forEach((piece, i) => {
        y += gapAbove(i);
        piece.draw(surface, x, y);
        y += piece.height;
      });
    },
  };
}

/** Places blocks next to each other, each at its own x offset. */
export function row(columns: { x: number; block: Block }[]): Block {
  return {
    height: Math.max(...columns.map(({ block }) => block.height)),
    draw: (surface, x, y) => columns.forEach((column) => column.block.draw(surface, x + column.x, y)),
  };
}

/** Joins groups of pieces, with `gap` between the groups. */
export function join(groups: Piece[][], gap: number): Piece[] {
  return groups.filter((group) => group.length > 0).flatMap(([first, ...rest]) => [{ ...first, gap }, ...rest]);
}

/** Moves pieces to the right, with a marker such as a bullet in front of the first one. */
export function indent(pieces: Piece[], x: number, marker?: Block): Piece[] {
  return pieces.map((piece, i) => ({
    ...piece,
    draw: (surface, left, top) => {
      if (i === 0) marker?.draw(surface, left, top);
      piece.draw(surface, left + x, top);
    },
  }));
}

/** Keeps the last piece on the same side as whatever comes after it. */
export function keepWithNext(pieces: Piece[]): Piece[] {
  return pieces.map((piece, i) => (i === pieces.length - 1 ? { ...piece, bond: 'firm' } : piece));
}

/** Keeps pieces on one side, unless splitting them saves a side. */
export function keepWhole(pieces: Piece[]): Piece[] {
  return pieces.map((piece, i) => (i < pieces.length - 1 ? { ...piece, bond: piece.bond ?? 'loose' } : piece));
}
