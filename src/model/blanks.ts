import type {
  Ability, ActivatedAbility, Datacard, OperativeSelection, OperativeSet, Team, Unit, Weapon,
} from './team';

// Starting values for newly added entries.

export const blankWeapon: Weapon = {
  type: 'ranged', name: '', atk: 4, hit: 4, dmg: { normal: 3, crit: 4 }, wr: [],
};

export const blankAbility: Ability = { name: '', effect: '' };

export const blankActivatedAbility: ActivatedAbility = {
  name: '', cost: '1', effects: [], restrictions: [],
};

export const blankUnit: Unit = {
  name: '', image: '', apl: 2, move: 6, save: 4, wounds: 8,
  weapons: [], abilities: [], activatedAbilities: [], types: [], baseSize: 28,
};

export const blankOperativeSelection: OperativeSelection = { operative: '', options: [] };

export const blankOperativeSet: OperativeSet = { criteria: '', operativeSelections: [] };

/** `teamName` stays empty here: it is filled in on save (see datacards.ts). */
export const blankDatacard = (type: Datacard['type']): Datacard => ({
  teamName: '', type, name: '', flavorText: '', description: '', weapons: [], activatedAbilities: [],
});

export const blankTeam: Team = {
  teamName: '', archetypes: [], operatives: [], factionRules: [], units: [],
  strategyPloys: [], firefightPloys: [], equipment: [],
};
