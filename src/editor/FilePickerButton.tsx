import { Button, FileButton } from '@mantine/core';
import { useRef } from 'react';

type Props = {
  label: string;
  /** Accepted MIME types, separated by commas. */
  accept: string;
  onPick: (file: File) => void;
};

export function FilePickerButton({ label, accept, onPick }: Props) {
  const resetRef = useRef<() => void>(null);

  // Without the reset, the browser ignores picking the same file twice in a row.
  const handleChange = (file: File | null) => {
    if (file) onPick(file);
    resetRef.current?.();
  };

  return (
    <FileButton onChange={handleChange} accept={accept} resetRef={resetRef}>
      {(props) => <Button variant="default" {...props}>{label}</Button>}
    </FileButton>
  );
}
