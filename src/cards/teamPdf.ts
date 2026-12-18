import { PDFDocument, PrintScaling, rgb } from 'pdf-lib';
import { datacardSections } from '../model/datacards';
import type { Team, Unit } from '../model/team';
import { layOutDatacard } from './datacard';
import { embedFonts } from './fonts';
import { embedCardBackgrounds, embedFitted, embedIcons } from './images';
import { layOutOperatives } from './operativesCard';
import { printTheme } from './printTheme';
import type { Side } from './sides';
import { ORANGE_CSS } from './style';
import { type CardRotation, POINTS_PER_MM, Surface } from './Surface';
import { layOutUnitCard, PORTRAIT } from './unitCard';

// A4 with a 3 × 3 grid of 63 × 88 mm cards, the size that fits standard card sleeves.
const PAGE = { width: 210, height: 297 };
const CARD = { width: 63, height: 88 };
const GRID = 3;
const LEFT = (PAGE.width - GRID * CARD.width) / 2;
const TOP = (PAGE.height - GRID * CARD.height) / 2;
const CUT_LINE = 0.2;

type PrintCard = {
  /** Operative cards are landscape, so they lie on their side in the grid. */
  turned: boolean;
  front: Side;
  back: Side;
};

/** Lays out the operative selection and every unit, rule, ploy and equipment card for printing. */
export async function createTeamPdf(team: Team, blackAndWhite = false): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(team.teamName);
  // Print dialogs shrink pages to fit by default, which would make the cards too small.
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);

  const cards = await createCards(pdf, team, blackAndWhite);
  if (cards.length === 0) throw new Error('The team has no cards yet');

  const pageSize: [number, number] = [PAGE.width * POINTS_PER_MM, PAGE.height * POINTS_PER_MM];
  const slotsPerPage = GRID * GRID;
  for (let start = 0; start < cards.length; start += slotsPerPage) {
    const chunk = cards.slice(start, start + slotsPerPage);
    const front = pdf.addPage(pageSize);
    const back = pdf.addPage(pageSize);
    chunk.forEach((card, i) => {
      const col = i % GRID;
      const row = Math.floor(i / GRID);
      placeCard(front, col, row, card.front, card.turned ? 'headerRight' : 'none');
      // Long-edge duplex mirrors left and right; both faces use the same rotation so text is not mirrored.
      placeCard(back, GRID - 1 - col, row, card.back, card.turned ? 'headerRight' : 'none');
    });
    const pageClip = { x: 0, y: 0, width: PAGE.width, rotation: 'none' as const, clip: { width: PAGE.width, height: PAGE.height } };
    Surface.place(front, pageClip, drawCutLines);
    Surface.place(back, pageClip, drawCutLines);
  }

  const bytes = await pdf.save();
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
}

function placeCard(page: ReturnType<PDFDocument['addPage']>, col: number, row: number, side: Side, rotation: CardRotation) {
  const turned = rotation !== 'none';
  Surface.place(page, {
    x: LEFT + col * CARD.width,
    y: TOP + row * CARD.height,
    width: CARD.width,
    rotation,
    clip: turned ? { width: 88, height: 63 } : { width: CARD.width, height: CARD.height },
  }, side);
}

async function createCards(pdf: PDFDocument, team: Team, blackAndWhite: boolean): Promise<PrintCard[]> {
  const theme = printTheme(blackAndWhite);
  const [fonts, icons, backgrounds] = await Promise.all([
    embedFonts(pdf),
    embedIcons(pdf, ORANGE_CSS),
    blackAndWhite ? Promise.resolve(undefined) : embedCardBackgrounds(pdf),
  ]);

  const units = await Promise.all(team.units.map(async (unit): Promise<PrintCard> => {
    const portrait = await embedPortrait(pdf, unit);
    const sides = layOutUnitCard(unit, { fonts, icons, theme, backgrounds, portrait, teamName: team.teamName });
    return pair(sides, true);
  }));

  const datacards = datacardSections.flatMap(({ key }) =>
    team[key].map((card): PrintCard => {
      const textured = card.type === 'factionRule' || card.type === 'strategyPloy'
        || card.type === 'firefightPloy' || card.type === 'factionEquipment'
        || card.type === 'universalEquipment';
      return pair(layOutDatacard(card, fonts, icons, textured ? backgrounds : undefined, theme), false);
    }));

  const operatives: PrintCard[] = team.operatives.length > 0
    ? [pair(layOutOperatives(team, fonts, theme), false)]
    : [];

  return [...operatives, ...units, ...datacards];
}

/** A front and the matching back. A card whose rules fit on the front is duplicated on the back. */
function pair(sides: Side[], turned: boolean): PrintCard {
  return { turned, front: sides[0], back: sides[1] ?? sides[0] };
}

async function embedPortrait(pdf: PDFDocument, { name, image }: Unit) {
  if (!image) return undefined;
  try {
    return await embedFitted(pdf, image, PORTRAIT.width, PORTRAIT.height);
  } catch {
    throw new Error(`The image of ${name || 'an unnamed unit'} could not be read`);
  }
}

/** Lines run to the edge of the paper, so a ruler can be lined up with them. */
function drawCutLines(surface: Surface) {
  const color = rgb(0, 0, 0);
  for (let i = 0; i <= GRID; i++) {
    surface.rect(LEFT + i * CARD.width - CUT_LINE / 2, 0, CUT_LINE, PAGE.height, color);
    surface.rect(0, TOP + i * CARD.height - CUT_LINE / 2, PAGE.width, CUT_LINE, color);
  }
}
