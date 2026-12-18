import type { ActivatedAbility, Datacard, Weapon } from '../model/team';
import { previewActivated, previewWeapon } from './previewUnit';

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const cardTypes = new Set<Datacard['type']>([
  'factionRule', 'strategyPloy', 'firefightPloy', 'factionEquipment', 'universalEquipment',
]);

/** Fills gaps left by the form so an unfinished datacard can still be drawn. */
export function previewDatacard(value: unknown, teamName: string): Datacard {
  const card = (value ?? {}) as Partial<Datacard>;
  const type = cardTypes.has(card.type as Datacard['type']) ? card.type as Datacard['type'] : 'factionRule';
  return {
    teamName,
    type,
    name: text(card.name),
    flavorText: text(card.flavorText),
    description: text(card.description),
    weapons: list<Partial<Weapon>>(card.weapons).map(previewWeapon),
    activatedAbilities: list<Partial<ActivatedAbility>>(card.activatedAbilities).map(previewActivated),
  };
}

export function cardLabel(noun: string) {
  return (value: unknown) => {
    const name = text((value as Partial<Datacard> | undefined)?.name).trim();
    return name || `Unnamed ${noun.toLowerCase()}`;
  };
}
