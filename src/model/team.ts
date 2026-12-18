import { z } from 'zod';

// Each schema validates JSON at runtime and also produces the TypeScript type.
// Numbers are stored bare: "+" and "AP" are added only when displayed (format.ts).

const int = z.number().int().nonnegative();
const roll = z.number().int().min(1).max(6); // shown as "3+"

export const WeaponSchema = z.object({
  type: z.enum(['ranged', 'melee']),
  name: z.string(),
  atk: int,
  hit: roll,
  dmg: z.object({ normal: int, crit: int }), // shown as "3/4"
  wr: z.array(z.string()), // shown joined by ", "
});

export const AbilitySchema = z.object({
  name: z.string(),
  effect: z.string(),
});

export const ActivatedAbilitySchema = z.object({
  name: z.string(),
  // Number (legacy) or string such as "1", "1/2", "1/2AP".
  cost: z.union([int, z.string()]),
  effects: z.array(z.string()),
  restrictions: z.array(z.string()),
});

export const UnitSchema = z.object({
  name: z.string(),
  image: z.string(), // PNG or JPEG as a data URL, or empty (imageFile.ts)
  apl: int,
  move: int,
  save: roll,
  wounds: int,
  weapons: z.array(WeaponSchema),
  abilities: z.array(AbilitySchema),
  activatedAbilities: z.array(ActivatedAbilitySchema),
  types: z.array(z.string()),
  baseSize: int,
});

export const OperativeSelectionSchema = z.object({
  operative: z.string(), // must match a Unit.name
  options: z.array(z.string()),
});

export const OperativeSetSchema = z.object({
  criteria: z.string(),
  operativeSelections: z.array(OperativeSelectionSchema),
});

const datacard = <T extends string>(type: T) =>
  z.object({
    teamName: z.string(),
    type: z.literal(type),
    name: z.string(),
    flavorText: z.string(),
    description: z.string(),
    /** Optional weapon profiles (e.g. explosive grenades), same table as operatives. */
    weapons: z.array(WeaponSchema).default([]),
    /** Optional mission/unique actions, rendered like operative activated abilities. */
    activatedAbilities: z.array(ActivatedAbilitySchema).default([]),
  });

export const FactionRuleSchema = datacard('factionRule');
export const StrategyPloySchema = datacard('strategyPloy');
export const FirefightPloySchema = datacard('firefightPloy');
export const FactionEquipmentSchema = datacard('factionEquipment');
export const UniversalEquipmentSchema = datacard('universalEquipment');

export const TeamSchema = z
  .object({
    teamName: z.string(),
    archetypes: z.array(z.string()),
    operatives: z.array(OperativeSetSchema),
    factionRules: z.array(FactionRuleSchema),
    units: z.array(UnitSchema),
    strategyPloys: z.array(StrategyPloySchema),
    firefightPloys: z.array(FirefightPloySchema),
    equipment: z.array(z.union([FactionEquipmentSchema, UniversalEquipmentSchema])),
  })
  .superRefine((team, ctx) => {
    const units = new Set(team.units.map((u) => u.name));
    team.operatives.forEach((set, i) => {
      set.operativeSelections.forEach((selection, j) => {
        if (!units.has(selection.operative)) {
          ctx.addIssue({
            code: 'custom',
            path: ['operatives', i, 'operativeSelections', j, 'operative'],
            message: `No unit named "${selection.operative}"`,
          });
        }
      });
    });
  });

export type Weapon = z.infer<typeof WeaponSchema>;
export type Ability = z.infer<typeof AbilitySchema>;
export type ActivatedAbility = z.infer<typeof ActivatedAbilitySchema>;
export type Unit = z.infer<typeof UnitSchema>;
export type OperativeSelection = z.infer<typeof OperativeSelectionSchema>;
export type OperativeSet = z.infer<typeof OperativeSetSchema>;
export type Datacard =
  | z.infer<typeof FactionRuleSchema>
  | z.infer<typeof StrategyPloySchema>
  | z.infer<typeof FirefightPloySchema>
  | z.infer<typeof FactionEquipmentSchema>
  | z.infer<typeof UniversalEquipmentSchema>;
export type Team = z.infer<typeof TeamSchema>;
