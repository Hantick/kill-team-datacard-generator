import { PDFDocument } from 'pdf-lib';
import type { Unit } from '../model/team';
import { embedFonts } from './fonts';
import { embedCardBackgrounds, embedFitted, embedIcons } from './images';
import { printTheme } from './printTheme';
import { ORANGE_CSS } from './style';
import { POINTS_PER_MM, Surface } from './Surface';
import { layOutUnitCard, PORTRAIT } from './unitCard';

const CARD = { width: 88, height: 63 };

/** One landscape operative card, front and, when the rules overflow, back. */
export async function createUnitCardPdf(unit: Unit, teamName: string, blackAndWhite = false): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const theme = printTheme(blackAndWhite);
  const [fonts, icons, backgrounds] = await Promise.all([
    embedFonts(pdf),
    embedIcons(pdf, ORANGE_CSS),
    blackAndWhite ? Promise.resolve(undefined) : embedCardBackgrounds(pdf),
  ]);
  const portrait = await embedPortrait(pdf, unit);
  const sides = layOutUnitCard(unit, { fonts, icons, theme, backgrounds, portrait, teamName });
  const pageSize: [number, number] = [CARD.width * POINTS_PER_MM, CARD.height * POINTS_PER_MM];
  sides.forEach((side) => {
    const page = pdf.addPage(pageSize);
    Surface.place(page, { x: 0, y: 0, width: CARD.width, rotation: 'none', clip: CARD }, side);
  });
  const bytes = await pdf.save();
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
}

async function embedPortrait(pdf: PDFDocument, unit: Unit) {
  if (!unit.image) return undefined;
  try {
    return await embedFitted(pdf, unit.image, PORTRAIT.width, PORTRAIT.height);
  } catch {
    return undefined;
  }
}
