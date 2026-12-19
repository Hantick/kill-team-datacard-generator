import { formatDmg, formatRoll, formatWr } from '../model/format';
import type { Weapon } from '../model/team';
import { type Block, type Piece, row, stack } from './blocks';
import type { Fonts } from './fonts';
import type { Icons } from './images';
import { richText, type RichTextStyle } from './richText';
import { colors } from './style';
import type { TextStyle } from './Surface';

/** Operative-card reference width the column positions were designed for. */
const REF_WIDTH = 83.4;

/**
 * Weapon profile table (NAME / ATK / HIT / DMG / WR).
 * `contentWidth` scales the layout so it fits operative cards (~83 mm) and equipment cards (~58 mm).
 */
export function weaponTable(
  weapons: Weapon[], fonts: Fonts, icons: Icons, contentWidth: number, plain = false,
): Piece[] {
  if (weapons.length === 0) return [];
  const narrow = contentWidth < 70;
  // Equipment cards: short names (e.g. Frag/Krak) — shrink NAME, open WR, larger type.
  const scale = narrow ? 1 : contentWidth / REF_WIDTH;
  const size = narrow ? 2.75 : 2.4;
  const x = narrow
    ? { name: 4.2, atk: 16.5, hit: 21.2, dmg: 26.5, wr: 32.2 }
    : {
      name: 5.7 * scale,
      atk: 32 * scale,
      hit: 36.9 * scale,
      dmg: 41.6 * scale,
      wr: 45.7 * scale,
    };
  const iconLeft = narrow ? 0.6 : 1 * scale;
  const nameGap = narrow ? 1.2 : 2.5 * scale;
  const textStyle: TextStyle = { font: fonts.body, size, color: colors.text };
  const nameStyle: RichTextStyle = { ...textStyle, bold: fonts.bold, tables: false };
  const wrStyle: RichTextStyle = { ...textStyle, bold: fonts.bold, italic: fonts.italic, tables: false };
  const headStyle: TextStyle = { ...textStyle, font: fonts.title };

  const rule: Block = {
    height: 0.2,
    draw: (surface, left, top) => surface.rect(left, top, contentWidth, 0.2, colors.orange),
  };

  const head: Block = {
    height: size * 1.25,
    draw: (surface, left, top) => {
      const baseline = top + size * 0.95;
      surface.text('NAME', left + x.name, baseline, headStyle);
      surface.text('ATK', left + x.atk, baseline, headStyle, 'center');
      surface.text('HIT', left + x.hit, baseline, headStyle, 'center');
      surface.text('DMG', left + x.dmg, baseline, headStyle, 'center');
      surface.text('WR', left + x.wr, baseline, headStyle);
    },
  };

  const weaponRow = (weapon: Weapon, shaded: boolean): Block => {
    const stats: Block = {
      height: size * 1.2,
      draw: (surface, left, top) => {
        const iconSize = size * 1.15;
        const baseline = top + size * 0.92;
        surface.image(icons[weapon.type], left + iconLeft, top, iconSize, iconSize);
        surface.text(`${weapon.atk}`, left + x.atk, baseline, textStyle, 'center');
        surface.text(formatRoll(weapon.hit), left + x.hit, baseline, textStyle, 'center');
        surface.text(formatDmg(weapon.dmg), left + x.dmg, baseline, textStyle, 'center');
      },
    };
    const content = row([
      { x: 0, block: stats },
      { x: x.name, block: stack(richText(weapon.name, x.atk - x.name - nameGap, nameStyle)) },
      { x: x.wr, block: stack(richText(formatWr(weapon.wr) || '-', contentWidth - x.wr, wrStyle)) },
    ]);
    if (!shaded || plain) return content;
    return {
      height: content.height,
      draw: (surface, left, top) => {
        surface.rect(left, top, contentWidth, content.height, colors.rowStripe, 0.12);
        content.draw(surface, left, top);
      },
    };
  };

  const lastRow = weapons.length - 1;
  return [
    { ...head, gap: 0, bond: 'firm' },
    { ...rule, gap: 0.5, bond: 'firm' },
    ...weapons.map((weapon, i): Piece => ({
      ...weaponRow(weapon, i % 2 === 1), gap: i === 0 ? 0.5 : 0.4, bond: i === lastRow ? 'firm' : 'loose',
    })),
    { ...rule, gap: 0.5 },
  ];
}
