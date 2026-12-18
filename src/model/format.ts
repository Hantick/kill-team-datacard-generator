import type { Weapon } from './team';

// How stored values are written on a printed card.

export const formatRoll = (n: number) => `${n}+`;
/** Prints AP cost. Accepts a number, "1", "1/2", or a value that already ends in AP. */
export const formatAP = (cost: string | number) => {
  const text = String(cost).trim();
  return /ap$/i.test(text) ? text : `${text}AP`;
};
export const formatDmg = (dmg: Weapon['dmg']) => `${dmg.normal}/${dmg.crit}`;
export const formatWr = (wr: Weapon['wr']) => wr.join(', ');
export const formatInches = (n: number) => `${n}"`;
