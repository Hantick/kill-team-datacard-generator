import { SimpleGrid } from '@mantine/core';
import { blankOperativeSelection, blankOperativeSet } from '../model/blanks';
import { SelectField, TagsField, TextField } from './fields';
import { ListField } from './ListField';
import { useTeamFormContext } from './teamForm';

type Props = { path: string };

/** Which units a team may field, as sets of choices that each have their own criteria. */
export function OperativesField({ path }: Props) {
  return (
    <>
    <div className="operatives-heading">Operatives</div>
    <ListField path={path} noun="Operative set" blank={blankOperativeSet}>
      {(set) => (
        <>
          <TextField path={`${set}.criteria`} label="Criteria" />
          <ListField path={`${set}.operativeSelections`} noun="Operative" blank={blankOperativeSelection}>
            {(selection) => <OperativeSelectionFields path={selection} />}
          </ListField>
        </>
      )}
    </ListField>
    </>
  );
}

function OperativeSelectionFields({ path }: Props) {
  const { units } = useTeamFormContext().values;
  const unitNames = [...new Set(units.map((unit) => unit.name).filter(Boolean))];

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      <SelectField
        path={`${path}.operative`}
        aria-label="Operative"
        placeholder={unitNames.length ? 'Pick a unit' : 'Add a named unit first'}
        data={unitNames}
      />
      {/* An option may itself contain a comma, so only Enter ends one. */}
      <TagsField path={`${path}.options`} aria-label="Options" placeholder="Options (press Enter)" splitChars={[]} />
    </SimpleGrid>
  );
}
