import type { Datacard, Team } from './team';

type DatacardSection = {
  key: 'factionRules' | 'strategyPloys' | 'firefightPloys' | 'equipment';
  type: Datacard['type'];
  title: string;
  noun: string;
};

/** The parts of a team that share the datacard shape. Each one gets its own editor tab. */
export const datacardSections: DatacardSection[] = [
  { key: 'factionRules', type: 'factionRule', title: 'Faction rules', noun: 'Faction rule' },
  { key: 'strategyPloys', type: 'strategyPloy', title: 'Strategy ploys', noun: 'Strategy ploy' },
  { key: 'firefightPloys', type: 'firefightPloy', title: 'Firefight ploys', noun: 'Firefight ploy' },
  { key: 'equipment', type: 'factionEquipment', title: 'Equipment', noun: 'Equipment' },
];

/** Every datacard carries the team name, so copy it in before saving. */
export function withTeamName(team: Team): Team {
  const copy = structuredClone(team);
  for (const { key } of datacardSections) {
    for (const card of copy[key]) card.teamName = copy.teamName;
  }
  return copy;
}
