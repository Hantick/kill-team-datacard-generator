import { rgb, type RGB } from 'pdf-lib';
import { colors } from './style';

/** Colors for one print. Black and white drops the dark fills and keeps the card readable. */
export type PrintTheme = {
  blackAndWhite: boolean;
  paper: RGB;
  header: RGB;
  headerInk: RGB;
  ink: RGB;
  /** Operative-selection text: white on the black card, dark on the white one. */
  selectionInk: RGB;
};

export function printTheme(blackAndWhite: boolean): PrintTheme {
  if (!blackAndWhite) {
    return {
      blackAndWhite: false,
      paper: colors.black,
      header: colors.black,
      headerInk: colors.white,
      ink: colors.text,
      selectionInk: colors.white,
    };
  }
  return {
    blackAndWhite: true,
    paper: colors.white,
    header: rgb(0.86, 0.86, 0.86),
    headerInk: colors.text,
    ink: colors.text,
    selectionInk: colors.text,
  };
}
