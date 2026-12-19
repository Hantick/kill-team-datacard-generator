import type { OperativeSelection, OperativeSet, Team } from '../model/team';
import { type Block, indent, join, keepWhole, keepWithNext, type Piece } from './blocks';
import type { Fonts } from './fonts';
import { richText, type RichTextStyle } from './richText';
import { ARROW, layOutSides, type Side } from './sides';
import type { PrintTheme } from './printTheme';
import { colors } from './style';
import { shrinkToWidth, type Surface, type TextStyle } from './Surface';

const WIDTH = 63;
const HEIGHT = 88;
const MARGIN = 2.7;
const CONTENT_WIDTH = WIDTH - 2 * MARGIN;
/** Same black header band as a faction rule card. */
const HEADER_HEIGHT = 11.7;
const ARCHETYPE_TOP = HEADER_HEIGHT;
const ARCHETYPE_HEIGHT = 3.8;
const RULE_THICKNESS = 0.3;
const OPERATIVES_BASELINE = ARCHETYPE_TOP + ARCHETYPE_HEIGHT + 5.2;
const OPERATIVES_RULE_Y = OPERATIVES_BASELINE + 0.7;
const LIST_TOP = OPERATIVES_RULE_Y + 2.4;
const LIST_BOTTOM = HEIGHT - 3;

/** Lays out the 63 × 88 mm card that says which operatives a team may field. */
export function layOutOperatives(team: Team, fonts: Fonts, theme: PrintTheme): Side[] {
  const style: RichTextStyle = {
    font: fonts.body, bold: fonts.bold, title: fonts.title, size: 2.75, color: theme.selectionInk,
    keyword: team.teamName, plain: theme.blackAndWhite,
  };
  const sets = team.operatives.map((set) => operativeSet(set, style));

  return layOutSides(join(sets, style.size * 1.2), {
    width: WIDTH,
    height: HEIGHT,
    margin: MARGIN,
    front: { top: LIST_TOP, bottom: LIST_BOTTOM },
    drawFrame: (surface) => drawHeader(surface, team, fonts, theme),
    arrowY: HEIGHT - MARGIN - ARROW.height / 2,
    frameOnEverySide: true,
  });
}

// ---- Header ----

function drawHeader(surface: Surface, team: Team, fonts: Fonts, theme: PrintTheme) {
  surface.rect(0, 0, WIDTH, HEIGHT, theme.blackAndWhite ? theme.paper : colors.black);
  // Same header treatment as a faction rule card: black normally, light grey for black-and-white print.
  surface.rect(0, 0, WIDTH, HEADER_HEIGHT, theme.blackAndWhite ? theme.header : colors.black);
  const name = team.teamName.toUpperCase();
  const teamStyle: TextStyle = { font: fonts.title, size: 5.4, color: colors.orange };
  surface.text(name, WIDTH / 2, HEADER_HEIGHT / 2 + teamStyle.size * 0.35, shrinkToWidth(name, teamStyle, CONTENT_WIDTH), 'center');

  // Orange archetypes bar with white text.
  const archetypes = `ARCHETYPES: ${team.archetypes.join(', ').toUpperCase() || '-'}`;
  const barStyle: TextStyle = { font: fonts.title, size: 2.8, color: colors.white };
  surface.rect(0, ARCHETYPE_TOP, WIDTH, ARCHETYPE_HEIGHT, colors.orange);
  surface.text(
    archetypes,
    MARGIN,
    ARCHETYPE_TOP + ARCHETYPE_HEIGHT * 0.72,
    shrinkToWidth(archetypes, barStyle, CONTENT_WIDTH),
  );

  surface.text('OPERATIVES', MARGIN, OPERATIVES_BASELINE, { font: fonts.title, size: 4.6, color: theme.selectionInk });
  // Same thickness as the faction-rule name underline / original thin header rule.
  surface.rect(MARGIN, OPERATIVES_RULE_Y, CONTENT_WIDTH, RULE_THICKNESS, colors.orange);
}

// ---- List ----

function operativeSet({ criteria, operativeSelections }: OperativeSet, style: RichTextStyle): Piece[] {
  const offset = style.size * 1.15;
  const width = CONTENT_WIDTH - offset;
  // The criteria stay with the first operative, so they are never left alone at the end of a side.
  const heading = keepWithNext(indent(richText(criteria, width, style), offset, arrow(style.size)));
  const operatives = operativeSelections.map((selection) => indent(operative(selection, width, style), offset));
  return join([heading, join(operatives, 0)], style.size * 0.3);
}

function operative({ operative: name, options }: OperativeSelection, width: number, style: RichTextStyle): Piece[] {
  const circleX = style.size * 0.8;
  const textX = style.size * 1.1;
  const suffix = options.length > 1 ? ' with one of the following options:' : options.length ? ' with the following:' : '';

  return keepWhole(join([
    // Without the team name as keyword, because operatives are often named after the team.
    richText(`- **${name.toUpperCase()}**${suffix}`, width, { ...style, keyword: undefined }),
    ...options.map((option) =>
      indent(indent(richText(option, width - circleX - textX, style), textX, circle(style.size)), circleX)),
  ], 0));
}

const arrow = (size: number): Block => ({
  height: size,
  draw: (surface, x, y) => {
    const points = [
      [0, 0.1], [0.1, 0], [0.56, 0.46], [0.56, 0.18], [0.7, 0.18], [0.7, 0.7], [0.18, 0.7], [0.18, 0.56], [0.46, 0.56],
    ];
    const path = points.map(([px, py]) => `${px * size} ${py * size}`).join(' L ');
    surface.shape(`M ${path} Z`, x, y + size * 0.27, colors.orange);
  },
});

const circle = (size: number): Block => ({
  height: size,
  draw: (surface, x, y) => surface.circle(x + size * 0.3, y + size * 0.63, size * 0.18, size * 0.06, colors.orange),
});
