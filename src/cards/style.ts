import { rgb } from 'pdf-lib';

// Every length on a card is in millimetres, font sizes included (1 mm is about 2.8 pt).

export const colors = {
  orange: rgb(0.94, 0.35, 0.13),
  black: rgb(0.05, 0.06, 0.07),
  text: rgb(0.14, 0.12, 0.13),
  flavor: rgb(0.33, 0.41, 0.37),
  strategy: rgb(0.42, 0.51, 0.47),
  gray: rgb(0.5, 0.5, 0.5),
  /** Outline / accent for universal equipment (vs faction orange). */
  equipmentUniversal: rgb(0.48, 0.48, 0.5),
  rowStripe: rgb(0.45, 0.45, 0.45),
  /** Shaded body row of a rules table. */
  tableStripe: rgb(0.85, 0.86, 0.87),
  /** Rules-table header on a black-and-white print. */
  tableHeaderPlain: rgb(0.86, 0.86, 0.86),
  green: rgb(0.07, 0.62, 0.29),
  red: rgb(0.75, 0.18, 0.15),
  white: rgb(1, 1, 1),
};

/** The same orange for the icons, which are recoloured on a canvas. */
export const ORANGE_CSS = 'rgb(240 89 33)';
