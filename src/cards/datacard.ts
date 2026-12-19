import type { Datacard } from '../model/team';
import { layOutActivatedAbility } from './activatedAbility';
import { join } from './blocks';
import type { Fonts } from './fonts';
import type { CardBackgrounds, Icons } from './images';
import { richText, type RichTextStyle } from './richText';
import { ARROW, layOutSides, type Side } from './sides';
import type { PrintTheme } from './printTheme';
import { colors } from './style';
import { POINTS_PER_MM, shrinkToWidth, type Surface, type TextStyle } from './Surface';
import { weaponTable } from './weaponTable';

const WIDTH = 63;
const HEIGHT = 88;
const MARGIN = 2.7;
const CONTENT_WIDTH = WIDTH - 2 * MARGIN;
const HEADER_HEIGHT = 11.7;
const ACCENT_RAIL_HEIGHT = 1.5;
const BODY_TOP = 20.4;
const BODY_BOTTOM = HEIGHT - 3;

const typeTitles: Record<Datacard['type'], string> = {
  factionRule: 'FACTION RULE',
  strategyPloy: 'STRATEGY PLOY',
  firefightPloy: 'FIREFIGHT PLOY',
  factionEquipment: 'FACTION EQUIPMENT',
  universalEquipment: 'UNIVERSAL EQUIPMENT',
};

/** Colored strip under the header; skipped for faction rules (they already use an orange underline). */
function accentRailColor(type: Datacard['type']): typeof colors.orange | null {
  if (type === 'strategyPloy') return colors.strategy;
  if (type === 'firefightPloy') return colors.black;
  if (type === 'factionEquipment') return colors.orange;
  if (type === 'universalEquipment') return colors.equipmentUniversal;
  return null;
}

/** Repeating letters printed across that strip on a black-and-white card, so the type stays obvious in grey. */
const railMarks: Partial<Record<Datacard['type'], string>> = {
  strategyPloy: 's',
  firefightPloy: 'f',
  factionEquipment: 'fq',
  universalEquipment: 'uv',
};

/** One point larger than the first rail lettering, which was 1.35 mm. */
const RAIL_MARK_SIZE = 1.35 + 1 / POINTS_PER_MM;

/** Baseline that keeps the mark's ink centred in the rail. `f` rises to the cap height and `q` drops below it. */
function railMarkBaseline(mark: string, size: number, height: number) {
  const top = mark.includes('f') ? 0.7 : 0.5;
  const bottom = mark.includes('q') ? 0.17 : 0;
  return HEADER_HEIGHT + (height - (top + bottom) * size) / 2 + top * size;
}

/** Lays out a 63 × 88 mm rule, ploy or equipment card. */
export function layOutDatacard(
  card: Datacard, fonts: Fonts, icons: Icons, backgrounds: CardBackgrounds | undefined, theme: PrintTheme,
): Side[] {
  const style: RichTextStyle = {
    font: fonts.body, bold: fonts.bold, italic: fonts.italic, title: fonts.title,
    size: 2.85, color: colors.text, keyword: card.teamName, plain: theme.blackAndWhite,
  };
  const flavor = richText(card.flavorText, CONTENT_WIDTH, {
    font: fonts.flavor, bold: fonts.title, title: fonts.title, size: 2.95, color: colors.flavor,
    plain: theme.blackAndWhite,
  });
  const description = richText(card.description, CONTENT_WIDTH, style);
  const table = weaponTable(card.weapons ?? [], fonts, icons, CONTENT_WIDTH, theme.blackAndWhite);
  const actions = (card.activatedAbilities ?? []).map((ability) =>
    layOutActivatedAbility(ability, CONTENT_WIDTH, style, fonts));

  return layOutSides(join([flavor, description, table, ...actions], 1.8), {
    width: WIDTH,
    height: HEIGHT,
    margin: MARGIN,
    front: { top: BODY_TOP, bottom: BODY_BOTTOM },
    drawFrame: (surface) => {
      drawHeader(surface, card, fonts, backgrounds, theme);
      drawName(surface, card, fonts, theme);
    },
    arrowY: HEIGHT - MARGIN - ARROW.height / 2,
    frameOnEverySide: true,
  });
}

function drawHeader(
  surface: Surface, card: Datacard, fonts: Fonts, backgrounds: CardBackgrounds | undefined, theme: PrintTheme,
) {
  const teamName = card.teamName.toUpperCase();
  const teamStyle: TextStyle = { font: fonts.bold, size: 3.3, color: colors.orange };
  if (theme.blackAndWhite) {
    // White paper, including faction rules, so a black-and-white print does not flood the page with toner.
    surface.rect(0, 0, WIDTH, HEIGHT, theme.paper);
    surface.rect(0, 0, WIDTH, HEADER_HEIGHT, theme.header);
  } else if (backgrounds) {
    surface.image(backgrounds.card, 0, 0, WIDTH, HEIGHT);
    surface.image(backgrounds.header, 0, 0, WIDTH, HEADER_HEIGHT);
  } else surface.rect(0, 0, WIDTH, HEADER_HEIGHT, colors.black);
  surface.text(teamName, WIDTH / 2, 4.1, shrinkToWidth(teamName, teamStyle, CONTENT_WIDTH), 'center');
  surface.text(typeTitles[card.type], WIDTH / 2, 9.5, { font: fonts.title, size: 5.4, color: theme.headerInk }, 'center');
  const rail = accentRailColor(card.type);
  if (rail) {
    // The usual universal strip is too thin for letters, so black-and-white print uses the full rail.
    const height = card.type === 'universalEquipment' && !theme.blackAndWhite ? 0.2 : ACCENT_RAIL_HEIGHT;
    surface.rect(0, HEADER_HEIGHT, WIDTH, height, rail);
    const mark = theme.blackAndWhite ? railMarks[card.type] : undefined;
    if (mark) {
      const style: TextStyle = { font: fonts.mono, size: RAIL_MARK_SIZE, color: colors.white };
      const unit = style.font.widthOfTextAtSize(mark, style.size);
      // Start half a letter early and clip to the rail, so the run is cut at both edges instead of ending.
      const text = mark.repeat(Math.ceil((WIDTH + unit) / unit) + 1);
      surface.clipped(0, HEADER_HEIGHT, WIDTH, height, () =>
        surface.text(text, -unit / 2, railMarkBaseline(mark, style.size, height), style));
    }
  }
}

/** Each type of card frames its name differently, so they are easy to tell apart on the table. */
function drawName(surface: Surface, card: Datacard, fonts: Fonts, theme: PrintTheme) {
  const name = card.name.toUpperCase();
  const top = 14.9;
  const height = 4.5;

  if (card.type === 'factionRule') {
    const style: TextStyle = { font: fonts.title, size: 4.6, color: colors.orange };
    surface.text(name, MARGIN, 17.5, shrinkToWidth(name, style, CONTENT_WIDTH));
    surface.rect(MARGIN, 18.2, CONTENT_WIDTH, 0.3, colors.orange);
    return;
  }

  const isEquipment = card.type === 'factionEquipment' || card.type === 'universalEquipment';
  if (isEquipment) {
    // Outline frame (not a filled ploy bar); faction orange vs universal gray.
    const outline = card.type === 'factionEquipment' ? colors.orange : colors.equipmentUniversal;
    surface.outline(MARGIN, top, CONTENT_WIDTH, height, 0.2, outline);
  } else {
    // A filled bar with a thin second edge along its top and right side.
    // A black firefight bar would drink toner, so black-and-white print uses the light header instead.
    const plainFirefight = theme.blackAndWhite && card.type === 'firefightPloy';
    const color = card.type === 'strategyPloy' ? colors.strategy : plainFirefight ? theme.header : colors.black;
    const edge = plainFirefight ? theme.headerInk : colors.white;
    surface.rect(MARGIN, top, CONTENT_WIDTH, height, color);
    surface.rect(MARGIN, top + 0.25, CONTENT_WIDTH - 0.25, 0.2, edge);
    surface.rect(WIDTH - MARGIN - 0.45, top + 0.25, 0.2, height - 0.25, edge);
  }
  const plainFirefight = theme.blackAndWhite && card.type === 'firefightPloy';
  const style: TextStyle = {
    font: fonts.mono, size: 3.9, color: isEquipment || plainFirefight ? theme.ink : colors.white,
  };
  surface.text(name, MARGIN + 0.8, top + 3.65, shrinkToWidth(name, style, CONTENT_WIDTH - 2));
}
