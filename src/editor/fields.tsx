import {
  Autocomplete, NumberInput, Select, TagsInput, Textarea, TextInput,
  type AutocompleteProps, type NumberInputProps, type SelectProps, type TagsInputProps,
  type TextareaProps, type TextInputProps,
} from '@mantine/core';
import { useTeamFormContext } from './teamForm';

// Mantine inputs bound to a form path such as "units.0.name". Any other prop is passed through.

type Bound<InputProps> = InputProps & { path: string };

const useFieldProps = (path: string) => useTeamFormContext().getInputProps(path);

/** Turns a typed `\n` escape into a real line break. */
const expandNewlines = (value: unknown) =>
  typeof value === 'string' ? value.replace(/\\n/g, '\n') : value;

export function TextField({ path, ...props }: Bound<TextInputProps>) {
  return <TextInput {...props} {...useFieldProps(path)} />;
}

/** Text that grows with its content. Typed `\n` becomes a real newline. */
export function LongField({ path, ...props }: Bound<TextareaProps>) {
  const inputProps = useFieldProps(path);
  return (
    <Textarea
      autosize
      minRows={1}
      {...props}
      {...inputProps}
      value={expandNewlines(inputProps.value) as string}
      onChange={(event) => inputProps.onChange?.(expandNewlines(event.currentTarget.value))}
    />
  );
}

export function NumberField({ path, ...props }: Bound<NumberInputProps>) {
  return <NumberInput min={0} allowDecimal={false} {...props} {...useFieldProps(path)} />;
}

/** A D6 target such as "3+". */
export function RollField(props: Bound<NumberInputProps>) {
  return <NumberField min={1} max={6} suffix="+" {...props} />;
}

export function SelectField({ path, ...props }: Bound<SelectProps<string>>) {
  return <Select {...props} {...useFieldProps(path)} />;
}

/** Pick a listed value, or type any other name. */
export function AutocompleteField({ path, ...props }: Bound<AutocompleteProps>) {
  return <Autocomplete {...props} {...useFieldProps(path)} />;
}

/** Team name label matches the orange uppercase name printed on a datacard. */
export function TeamNameField({ data, placeholder, maxDropdownHeight }: Pick<AutocompleteProps, 'data' | 'placeholder' | 'maxDropdownHeight'>) {
  const form = useTeamFormContext();
  const name = form.values.teamName.trim();
  const label = !name ? 'KILL TEAM' : /kill team$/i.test(name) ? name : `${name} Kill Team`;
  return (
    <Autocomplete
      className="team-name-field"
      label={label.toUpperCase()}
      placeholder={placeholder}
      data={data}
      maxDropdownHeight={maxDropdownHeight}
      {...form.getInputProps('teamName')}
    />
  );
}

/** Short string arrays: Enter adds an entry, × removes it. */
export function TagsField({ path, ...props }: Bound<TagsInputProps>) {
  return <TagsInput placeholder="Type and press Enter" {...props} {...useFieldProps(path)} />;
}

/** Archetype label matches the orange bar on the operative selection card. */
export function ArchetypesField() {
  const form = useTeamFormContext();
  const archetypes = form.values.archetypes ?? [];
  const listed = archetypes.map((archetype) => archetype.toUpperCase()).join(', ') || '-';
  return (
    <TagsInput
      className="archetypes-field"
      label={`ARCHETYPES: ${listed}`}
      placeholder="Type and press Enter"
      {...form.getInputProps('archetypes')}
    />
  );
}
