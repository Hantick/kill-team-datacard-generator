import { SimpleGrid, Stack } from '@mantine/core';
import { blankAbility, blankActivatedAbility, blankWeapon } from '../model/blanks';
import { WeaponSchema } from '../model/team';
import { LongField, NumberField, RollField, SelectField, TagsField, TextField } from './fields';
import { ImageField } from './ImageField';
import { LinesField, ListField } from './ListField';
import { UnitCardPreview } from './UnitCardPreview';

type Props = { path: string };

export function UnitFields({ path }: Props) {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
      <Stack gap={6}>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextField path={`${path}.name`} label="Name" />
          <ImageField path={`${path}.image`} label="Image (PNG or JPEG)" />
        </SimpleGrid>
        <SimpleGrid cols={{ base: 3, sm: 5 }}>
          <NumberField path={`${path}.apl`} label="APL" />
          <NumberField path={`${path}.move`} label="Move" />
          <RollField path={`${path}.save`} label="Save" />
          <NumberField path={`${path}.wounds`} label="Wounds" />
          <NumberField path={`${path}.baseSize`} label="Base size" />
        </SimpleGrid>
        <TagsField path={`${path}.types`} label="Types" />

        <ListField path={`${path}.weapons`} title="Weapons" noun="Weapon" blank={blankWeapon}>
          {(weapon) => <WeaponFields path={weapon} />}
        </ListField>

        <ListField path={`${path}.abilities`} title="Abilities" noun="Ability" blank={blankAbility}>
          {(ability) => <AbilityFields path={ability} />}
        </ListField>

        <ListField
          path={`${path}.activatedAbilities`}
          title="Activated abilities"
          noun="Activated ability"
          blank={blankActivatedAbility}
        >
          {(ability) => <ActivatedAbilityFields path={ability} />}
        </ListField>
      </Stack>
      <UnitCardPreview path={path} />
    </SimpleGrid>
  );
}

export function WeaponFields({ path }: Props) {
  return (
    <>
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <SelectField path={`${path}.type`} label="Type" data={WeaponSchema.shape.type.options} allowDeselect={false} />
        <TextField path={`${path}.name`} label="Name" />
      </SimpleGrid>
      <SimpleGrid cols={4}>
        <NumberField path={`${path}.atk`} label="ATK" />
        <RollField path={`${path}.hit`} label="Hit" />
        <NumberField path={`${path}.dmg.normal`} label="Damage" />
        <NumberField path={`${path}.dmg.crit`} label="Crit damage" />
      </SimpleGrid>
      <TagsField path={`${path}.wr`} label="Weapon rules" />
    </>
  );
}

function AbilityFields({ path }: Props) {
  return (
    <>
      <TextField path={`${path}.name`} label="Name" />
      <LongField path={`${path}.effect`} label="Effect" />
    </>
  );
}

function ActivatedAbilityFields({ path }: Props) {
  return (
    <>
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <TextField path={`${path}.name`} label="Name" />
        <TextField path={`${path}.cost`} label="Cost" placeholder="1AP or 1/2AP" />
      </SimpleGrid>
      <LinesField path={`${path}.effects`} title="Effects" noun="Effect" />
      <LinesField path={`${path}.restrictions`} title="Restrictions" noun="Restriction" />
    </>
  );
}
