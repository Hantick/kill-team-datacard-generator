import type { PDFImage } from 'pdf-lib';
import { formatInches, formatRoll } from '../model/format';
import type { Unit } from '../model/team';
import { layOutActivatedAbility } from './activatedAbility';
import { join, type Piece } from './blocks';
import type { Fonts } from './fonts';
import type { CardBackgrounds, Icons } from './images';
import { richText, type RichTextStyle } from './richText';
import { ARROW, layOutSides, type Side } from './sides';
import type { PrintTheme } from './printTheme';
import { colors } from './style';
import { shrinkToWidth, type Surface, type TextStyle } from './Surface';
import { weaponTable } from './weaponTable';

type UnitCardAssets = {
  fonts: Fonts;
  icons: Icons;
  theme: PrintTheme;
  backgrounds?: CardBackgrounds;
  portrait?: PDFImage;
  teamName: string;
};

const WIDTH = 88;
const HEIGHT = 63;
const MARGIN = 2.3;
const CONTENT_WIDTH = WIDTH - 2 * MARGIN;

const HEADER_HEIGHT = 8.5;
const FOOTER_HEIGHT = 6.5;
const BODY_TOP = HEADER_HEIGHT + 0.6;
const FOOTER_SIZE = 2;
const FOOTER_BASELINE = HEIGHT - FOOTER_HEIGHT / 2 + FOOTER_SIZE * 0.35;
const FOOTER_CENTER = FOOTER_BASELINE - FOOTER_SIZE * 0.35; // of the capitals and digits
const BODY_BOTTOM = HEIGHT - FOOTER_HEIGHT - 0.6;
const RULE_GAP = 1.6;

/** The part of the header that shows the unit's image. */
export const PORTRAIT = { x: 32, width: 25.2, height: HEADER_HEIGHT };

/** Lays out an 88 × 63 mm unit card. */
export function layOutUnitCard(unit: Unit, assets: UnitCardAssets): Side[] {
  return layOutSides(body(unit, assets), {
    width: WIDTH,
    height: HEIGHT,
    margin: MARGIN,
    front: { top: BODY_TOP, bottom: BODY_BOTTOM },
    drawFrame: (surface) => {
      drawHeader(surface, unit, assets);
      drawFooter(surface, unit, assets);
    },
    arrowY: FOOTER_CENTER,
    frameOnEverySide: true,
  });
}

// ---- Header and footer ----

function drawHeader(surface: Surface, unit: Unit, assets: UnitCardAssets) {
  const { fonts, icons, portrait, backgrounds, theme } = assets;
  if (theme.blackAndWhite || !backgrounds) {
    surface.rect(0, 0, WIDTH, HEIGHT, theme.paper);
    surface.rect(0, 0, WIDTH, HEADER_HEIGHT, theme.header);
  } else {
    surface.image(backgrounds.card, 0, 0, WIDTH, HEIGHT);
    surface.image(backgrounds.header, 0, 0, WIDTH, HEADER_HEIGHT);
    surface.image(backgrounds.portrait, PORTRAIT.x, 0, PORTRAIT.width, PORTRAIT.height);
  }
  if (portrait) surface.image(portrait, PORTRAIT.x, 0, PORTRAIT.width, PORTRAIT.height);

  const name = unit.name.toUpperCase();
  const isLeader = unit.types.some((type) => type.toUpperCase() === 'LEADER');
  const killteamSize = 3.5;
  const killteamGap = 1.2;
  const killteamSpace = isLeader ? killteamSize + killteamGap : 0;
  const maxWidth = PORTRAIT.x - MARGIN - 1 - killteamSpace;
  const style = shrinkToWidth(name, { font: fonts.title, size: 3.4, color: theme.headerInk }, maxWidth);
  const nameWidth = style.font.widthOfTextAtSize(name, style.size);
  surface.text(name, MARGIN, 5.3, style);
  if (isLeader) {
    const killteamX = MARGIN + nameWidth + killteamGap;
    const killteamY = 5.3 - killteamSize * 0.85;
    surface.image(icons.killteam, killteamX, killteamY, killteamSize, killteamSize);
  }
  surface.rect(0, 5.95, MARGIN + nameWidth + killteamSpace, 0.25, colors.orange);

  const stats = [
    ['APL', icons.apl, `${unit.apl}`],
    ['MOVE', icons.move, formatInches(unit.move)],
    ['SAVE', icons.save, formatRoll(unit.save)],
    ['WOUNDS', icons.wounds, `${unit.wounds}`],
  ] as const;
  const statGap = 0.2;
  const iconSize = 2.3;
  const iconGap = 0.4;
  const padding = 0.2;
  const valueSize = 3.7;
  const statLeft = PORTRAIT.x + PORTRAIT.width;
  const statRight = 0.8;
  const columnWidth = (WIDTH - statRight - statLeft) / stats.length;
  const contentWidth = columnWidth - statGap;
  const maxValueWidth = contentWidth - 2 * padding - iconSize - iconGap;
  // One size for every value so APL / MOVE / SAVE / WOUNDS stay consistent.
  const sharedSize = Math.min(...stats.map(([, , value]) =>
    shrinkToWidth(value, { font: fonts.title, size: valueSize, color: theme.headerInk }, maxValueWidth).size));
  stats.forEach(([label, icon, value], i) => {
    const columnX = statLeft + i * columnWidth;
    // Left-edge gap on every item; icon+value are centred in the remaining width.
    if (backgrounds && !theme.blackAndWhite) {
      surface.clipped(columnX, 0, statGap, HEADER_HEIGHT, () =>
        surface.image(backgrounds.card, 0, 0, WIDTH, HEIGHT));
    } else surface.rect(columnX, 0, statGap, HEADER_HEIGHT, theme.header);
    drawStat(surface, columnX + statGap, contentWidth, label, icon, value, fonts, sharedSize, iconSize, iconGap, theme);
  });
}

/** Label, icon and value are centred as a group in each stat block. */
function drawStat(
  surface: Surface, x: number, width: number, label: string, icon: PDFImage, value: string, fonts: Fonts,
  valueSize: number, iconSize: number, gap: number, theme: PrintTheme,
) {
  const baseline = 7.4;
  // Barlow's capitals are 70% of the em. The icon sits on that band, not the full em box.
  const capCenter = baseline - (valueSize * 0.7) / 2;
  // The shield's point hangs below its body, so the body is dropped onto the digits.
  const iconNudge = label === 'SAVE' ? 0.22 : 0;
  const center = x + width / 2;
  const style = { font: fonts.title, size: valueSize, color: theme.headerInk };
  const left = center - (iconSize + gap + style.font.widthOfTextAtSize(value, style.size)) / 2;

  surface.text(label, center, 3.6, { font: fonts.title, size: 2.2, color: theme.headerInk }, 'center');
  surface.image(icon, left, capCenter - iconSize / 2 + iconNudge, iconSize, iconSize);
  surface.text(value, left + iconSize + gap, baseline, style);
}

/** Faction/types on the header texture; base size on the right, arrow space beyond it. */
function drawFooter(surface: Surface, unit: Unit, { fonts, backgrounds, theme }: UnitCardAssets) {
  if (theme.blackAndWhite || !backgrounds) surface.rect(0, HEIGHT - FOOTER_HEIGHT, WIDTH, FOOTER_HEIGHT, theme.header);
  else surface.image(backgrounds.header, 0, HEIGHT - FOOTER_HEIGHT, WIDTH, FOOTER_HEIGHT);

  const sizeStyle: TextStyle = { font: fonts.bold, size: FOOTER_SIZE, color: theme.headerInk };
  const radius = 1.8;
  const center = WIDTH - MARGIN - ARROW.width - 1.5 - radius;
  const baseSize = `${unit.baseSize}`;
  surface.circle(center, FOOTER_CENTER, radius, 0.15, theme.headerInk);
  surface.text(baseSize, center, FOOTER_BASELINE, shrinkToWidth(baseSize, sizeStyle, radius * 1.5), 'center');

  const [firstType, ...restTypes] = unit.types.map((type) => type.toUpperCase());
  const rest = restTypes.length > 0 ? `, ${restTypes.join(', ')}` : '';
  const full = `${firstType ?? ''}${rest}`;
  const left = MARGIN;
  const maxWidth = center - radius - 1.2 - left;
  const scale = shrinkToWidth(full, sizeStyle, maxWidth).size / FOOTER_SIZE;
  const firstStyle: TextStyle = { font: fonts.bold, size: FOOTER_SIZE * scale, color: colors.orange };
  const restStyle: TextStyle = { font: fonts.bold, size: FOOTER_SIZE * scale, color: theme.headerInk };
  surface.text(firstType ?? '', left, FOOTER_BASELINE, firstStyle);
  if (rest) surface.text(rest, left + fonts.bold.widthOfTextAtSize(firstType ?? '', firstStyle.size), FOOTER_BASELINE, restStyle);
}

// ---- Body ----

function body(unit: Unit, { fonts, icons, teamName, theme }: UnitCardAssets): Piece[] {
  const style: RichTextStyle = {
    font: fonts.body, bold: fonts.bold, title: fonts.title, size: 2.1, color: colors.text, keyword: teamName,
    plain: theme.blackAndWhite,
  };
  // Larger title + body for PDF readability; lighter Regular; WR dictionary names italic.
  const abilityStyle: RichTextStyle = {
    ...style, font: fonts.light, italic: fonts.italic, size: 2.7,
  };
  const table = weaponTable(unit.weapons, fonts, icons, CONTENT_WIDTH, theme.blackAndWhite);
  const rules = (width: number) => [
    ...unit.abilities.map(({ name, effect }) => {
      if (!name) return richText(effect, width, abilityStyle);
      // Bullet lists get the title on its own line; plain text stays "Name: effect…".
      const startsWithBullet = /^\s*[-•]/.test(effect);
      return richText(
        startsWithBullet ? `**${name}:**\n${effect}` : `**${name}:** ${effect}`,
        width,
        abilityStyle,
      );
    }),
    ...unit.activatedAbilities.map((ability) =>
      layOutActivatedAbility(ability, width, abilityStyle, fonts)),
  ];

  // Whatever does not fit under the weapons continues on the back, under the same header.
  return join([table, ...rules(CONTENT_WIDTH)], RULE_GAP);
}
