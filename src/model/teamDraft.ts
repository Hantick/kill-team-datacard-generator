import {
  blankActivatedAbility, blankDatacard, blankOperativeSelection, blankTeam, blankUnit, blankWeapon,
} from './blanks';
import type { Ability, ActivatedAbility, Datacard, OperativeSelection, OperativeSet, Team, Unit, Weapon } from './team';

const DB_NAME = 'kt-card-generator';
const STORE = 'draft';
const KEY = 'team';

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? value as Record<string, unknown> : {};

const list = (value: unknown): unknown[] => Array.isArray(value) ? value : [];

const text = (value: unknown, fallback = '') => typeof value === 'string' ? value : fallback;

const strings = (value: unknown) => list(value).map((item) => text(item));

/** Keeps a typed number, or the empty string a cleared number box can hold. */
const kept = (value: unknown, fallback: number) =>
  typeof value === 'number' || typeof value === 'string' ? value : fallback;

function reviveWeapon(value: unknown): Weapon {
  const weapon = record(value);
  const dmg = record(weapon.dmg);
  return {
    type: weapon.type === 'melee' ? 'melee' : 'ranged',
    name: text(weapon.name),
    atk: kept(weapon.atk, blankWeapon.atk),
    hit: kept(weapon.hit, blankWeapon.hit),
    dmg: {
      normal: kept(dmg.normal, blankWeapon.dmg.normal),
      crit: kept(dmg.crit, blankWeapon.dmg.crit),
    },
    wr: strings(weapon.wr),
  } as Weapon;
}

function reviveAbility(value: unknown): Ability {
  const ability = record(value);
  return { name: text(ability.name), effect: text(ability.effect) };
}

function reviveActivated(value: unknown): ActivatedAbility {
  const ability = record(value);
  const cost = typeof ability.cost === 'number' || typeof ability.cost === 'string'
    ? ability.cost
    : blankActivatedAbility.cost;
  return {
    name: text(ability.name),
    cost,
    effects: strings(ability.effects),
    restrictions: strings(ability.restrictions),
  };
}

function reviveUnit(value: unknown): Unit {
  const unit = record(value);
  return {
    ...blankUnit,
    name: text(unit.name),
    image: text(unit.image),
    apl: kept(unit.apl, blankUnit.apl),
    move: kept(unit.move, blankUnit.move),
    save: kept(unit.save, blankUnit.save),
    wounds: kept(unit.wounds, blankUnit.wounds),
    baseSize: kept(unit.baseSize, blankUnit.baseSize),
    types: strings(unit.types),
    weapons: list(unit.weapons).map(reviveWeapon),
    abilities: list(unit.abilities).map(reviveAbility),
    activatedAbilities: list(unit.activatedAbilities).map(reviveActivated),
  } as Unit;
}

function reviveSelection(value: unknown): OperativeSelection {
  const selection = record(value);
  return { ...blankOperativeSelection, operative: text(selection.operative), options: strings(selection.options) };
}

function reviveOperativeSet(value: unknown): OperativeSet {
  const set = record(value);
  return {
    criteria: text(set.criteria),
    operativeSelections: list(set.operativeSelections).map(reviveSelection),
  };
}

function reviveCard(value: unknown, section: Datacard['type']): Datacard {
  const card = record(value);
  // Equipment may be faction or universal; every other section keeps its own card type.
  const type = section === 'factionEquipment' && card.type === 'universalEquipment'
    ? 'universalEquipment'
    : section;
  return {
    ...blankDatacard(type),
    teamName: text(card.teamName),
    type,
    name: text(card.name),
    flavorText: text(card.flavorText),
    description: text(card.description),
    weapons: list(card.weapons).map(reviveWeapon),
    activatedAbilities: list(card.activatedAbilities).map(reviveActivated),
  };
}

/** Turns a stored draft back into form values. Returns nothing if it is not a team. */
export function reviveTeamDraft(value: unknown): Team | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = record(value);
  if (typeof raw.teamName !== 'string') return undefined;
  return {
    ...blankTeam,
    teamName: raw.teamName,
    archetypes: strings(raw.archetypes),
    operatives: list(raw.operatives).map(reviveOperativeSet),
    units: list(raw.units).map(reviveUnit),
    factionRules: list(raw.factionRules).map((card) => reviveCard(card, 'factionRule')) as Team['factionRules'],
    strategyPloys: list(raw.strategyPloys).map((card) => reviveCard(card, 'strategyPloy')) as Team['strategyPloys'],
    firefightPloys: list(raw.firefightPloys).map((card) => reviveCard(card, 'firefightPloy')) as Team['firefightPloys'],
    equipment: list(raw.equipment).map((card) => reviveCard(card, 'factionEquipment')) as Team['equipment'],
  };
}

function openDraftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains(STORE)) open.result.createObjectStore(STORE);
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** The team left in this browser, or nothing if none was stored. */
export async function readTeamDraft(): Promise<Team | undefined> {
  if (!('indexedDB' in globalThis)) return undefined;
  const db = await openDraftDb();
  try {
    return reviveTeamDraft(await request(db.transaction(STORE).objectStore(STORE).get(KEY)));
  } finally {
    db.close();
  }
}

/** Remembers the open team in this browser, including an unfinished edit. */
export async function writeTeamDraft(team: Team): Promise<void> {
  const db = await openDraftDb();
  try {
    // Plain JSON, so a half-edited number box and portrait data URLs store the same way as a team file.
    const snapshot = JSON.parse(JSON.stringify(team)) as unknown;
    await request(db.transaction(STORE, 'readwrite').objectStore(STORE).put(snapshot, KEY));
  } finally {
    db.close();
  }
}
