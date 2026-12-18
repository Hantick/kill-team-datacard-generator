import { Button, Group, Image, Input } from '@mantine/core';
import { imageTypes, readImageFile } from '../model/imageFile';
import { FilePickerButton } from './FilePickerButton';
import { useTeamFormContext } from './teamForm';

/** Picks an image from disk and stores its contents in the form. */
export function ImageField({ path, label }: { path: string; label: string }) {
  const form = useTeamFormContext();
  const { value, error } = form.getInputProps(path);

  async function pick(file: File) {
    try {
      form.setFieldValue(path, await readImageFile(file));
    } catch (problem) {
      form.setFieldError(path, (problem as Error).message);
    }
  }

  return (
    <Input.Wrapper label={label} error={error} size="xs" labelElement="div">
      <Group gap={6}>
        {value && <Image src={value} alt={label} h={30} w="auto" maw={120} fit="contain" radius="sm" />}
        <FilePickerButton label={value ? 'Replace…' : 'Browse…'} accept={imageTypes} onPick={pick} />
        {value && <Button variant="default" c="red.4" onClick={() => form.setFieldValue(path, '')}>Remove</Button>}
      </Group>
    </Input.Wrapper>
  );
}
