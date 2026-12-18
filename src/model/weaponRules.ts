/**
 * Kill Team weapon rule names only (no definitions).
 * Longer multi-word names come first so matching prefers them.
 */
export const WEAPON_RULE_NAMES = [
  'Piercing Crits',
  'Seek Light',
  'Accurate',
  'Balanced',
  'Blast',
  'Brutal',
  'Ceaseless',
  'Devastating',
  'Heavy',
  'Hot',
  'Lethal',
  'Limited',
  'Piercing',
  'Punishing',
  'Range',
  'Relentless',
  'Rending',
  'Saturate',
  'Seek',
  'Severe',
  'Shock',
  'Silent',
  'Stun',
  'Torrent',
] as const;

export type WeaponRuleName = (typeof WEAPON_RULE_NAMES)[number];
