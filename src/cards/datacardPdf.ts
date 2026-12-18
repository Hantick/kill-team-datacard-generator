import { PDFDocument } from 'pdf-lib';
import type { Datacard } from '../model/team';
import { layOutDatacard } from './datacard';
import { embedFonts } from './fonts';
import { embedCardBackgrounds, embedIcons } from './images';
import { printTheme } from './printTheme';
import { ORANGE_CSS } from './style';
import { POINTS_PER_MM, Surface } from './Surface';

const CARD = { width: 63, height: 88 };

/** One rule, ploy or equipment card, front and, when the rules overflow, back. */
export async function createDatacardPdf(card: Datacard, blackAndWhite = false): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const theme = printTheme(blackAndWhite);
  const [fonts, icons, backgrounds] = await Promise.all([
    embedFonts(pdf),
    embedIcons(pdf, ORANGE_CSS),
    blackAndWhite ? Promise.resolve(undefined) : embedCardBackgrounds(pdf),
  ]);
  const sides = layOutDatacard(card, fonts, icons, backgrounds, theme);
  const pageSize: [number, number] = [CARD.width * POINTS_PER_MM, CARD.height * POINTS_PER_MM];
  sides.forEach((side) => {
    const page = pdf.addPage(pageSize);
    Surface.place(page, { x: 0, y: 0, width: CARD.width, rotation: 'none', clip: CARD }, side);
  });
  const bytes = await pdf.save();
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
}
