import { SimpleGrid, Stack } from '@mantine/core';
import { blankActivatedAbility, blankWeapon } from '../model/blanks';
import { DatacardPreview } from './DatacardPreview';
import { LongField, TextField } from './fields';
import { LinesField, ListField } from './ListField';
import { WeaponFields } from './UnitFields';

export function DatacardFields({ path }: { path: string }) {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
      <Stack gap={6}>
        <TextField path={`${path}.name`} label="Name" />
        <LongField path={`${path}.flavorText`} label="Flavor text" />
        <LongField path={`${path}.description`} label="Description" />
        <ListField path={`${path}.weapons`} title="Weapons" noun="Weapon" blank={blankWeapon}>
          {(weapon) => <WeaponFields path={weapon} />}
        </ListField>
        <ListField
          path={`${path}.activatedAbilities`}
          title="Activated abilities"
          noun="Activated ability"
          blank={blankActivatedAbility}
        >
          {(ability) => (
            <>
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextField path={`${ability}.name`} label="Name" />
                <TextField path={`${ability}.cost`} label="Cost" placeholder="1AP or 0AP" />
              </SimpleGrid>
              <LinesField path={`${ability}.effects`} title="Effects" noun="Effect" />
              <LinesField path={`${ability}.restrictions`} title="Restrictions" noun="Restriction" />
            </>
          )}
        </ListField>
      </Stack>
      <DatacardPreview path={path} />
    </SimpleGrid>
  );
}
