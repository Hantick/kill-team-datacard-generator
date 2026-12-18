import { formatAP } from '../model/format';
import type { ActivatedAbility } from '../model/team';
import { type Block, indent, join, keepWhole, type Piece } from './blocks';
import type { Fonts } from './fonts';
import { richText, type RichTextStyle } from './richText';
import { colors } from './style';
import { shrinkToWidth, type TextStyle } from './Surface';

/** An orange bar with the name and cost, then the effects (green ▶) and restrictions (red ◆). */
export function layOutActivatedAbility(
  ability: ActivatedAbility, width: number, style: RichTextStyle, fonts: Fonts,
): Piece[] {
  const { size } = style;
  const name = ability.name.toUpperCase();

  const bar: Piece = {
    gap: 0,
    bond: 'firm',
    height: size * 1.4,
    draw: (surface, x, y) => {
      const titleStyle: TextStyle = { font: fonts.title, size, color: colors.white };
      const baseline = y + size * 1.05;
      surface.rect(x, y, width, size * 1.4, colors.orange);
      surface.text(name, x + 0.8, baseline, shrinkToWidth(name, titleStyle, width - 5.5));
      surface.text(formatAP(ability.cost), x + width - 0.8, baseline, titleStyle, 'right');
    },
  };

  const s = size * 0.9;
  const marker = (path: string, color: typeof colors.green): Block => ({
    height: s,
    draw: (surface, x, y) => surface.shape(path, x, y + size * 0.15, color),
  });
  const effectMarker = marker(`M 0 0 L ${s} ${s / 2} L 0 ${s} Z`, colors.green);
  const restrictionMarker = marker(`M ${s / 2} 0 L ${s} ${s / 2} L ${s / 2} ${s} L 0 ${s / 2} Z`, colors.red);

  const offset = size * 1.2;
  const marked = (text: string, icon: Block) => indent(richText(text, width - offset, style), offset, icon);

  return keepWhole(join([
    [bar],
    ...ability.effects.map((text) => marked(text, effectMarker)),
    ...ability.restrictions.map((text) => marked(text, restrictionMarker)),
  ], size * 0.35));
}
