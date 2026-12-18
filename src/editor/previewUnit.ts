import { blankActivatedAbility, blankUnit, blankWeapon } from '../model/blanks';
import type { Ability, ActivatedAbility, Unit, Weapon } from '../model/team';

const whole = (value: unknown, fallback: number) => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
};

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const roll = (value: unknown, fallback: number) => Math.min(6, Math.max(1, whole(value, fallback)));

/** Fills gaps left by the form so an unfinished unit can still be drawn. */
export function previewUnit(value: unknown): Unit {
  const unit = (value ?? {}) as Partial<Unit>;
  return {
    name: text(unit.name),
    image: text(unit.image),
    apl: whole(unit.apl, blankUnit.apl),
    move: whole(unit.move, blankUnit.move),
    save: roll(unit.save, blankUnit.save),
    wounds: whole(unit.wounds, blankUnit.wounds),
    baseSize: whole(unit.baseSize, blankUnit.baseSize),
    types: list<unknown>(unit.types).map(text),
    weapons: list<Partial<Weapon>>(unit.weapons).map(previewWeapon),
    abilities: list<Partial<Ability>>(unit.abilities).map((ability) => ({
      name: text(ability.name),
      effect: text(ability.effect),
    })),
    activatedAbilities: list<Partial<ActivatedAbility>>(unit.activatedAbilities).map(previewActivated),
  };
}

export function previewWeapon(weapon: Partial<Weapon>): Weapon {
  return {
    type: weapon.type === 'melee' ? 'melee' : 'ranged',
    name: text(weapon.name),
    atk: whole(weapon.atk, blankWeapon.atk),
    hit: roll(weapon.hit, blankWeapon.hit),
    dmg: {
      normal: whole(weapon.dmg?.normal, blankWeapon.dmg.normal),
      crit: whole(weapon.dmg?.crit, blankWeapon.dmg.crit),
    },
    wr: list<unknown>(weapon.wr).map(text),
  };
}

export function previewActivated(ability: Partial<ActivatedAbility>): ActivatedAbility {
  const cost = typeof ability.cost === 'number' || typeof ability.cost === 'string'
    ? ability.cost
    : blankActivatedAbility.cost;
  return {
    name: text(ability.name),
    cost,
    effects: list<unknown>(ability.effects).map(text),
    restrictions: list<unknown>(ability.restrictions).map(text),
  };
}

export function unitLabel(value: unknown): string {
  const name = text((value as Partial<Unit> | undefined)?.name).trim();
  return name || 'Unnamed unit';
}
