import { createTheme, type MantineColorsTuple } from '@mantine/core';

const small = { defaultProps: { size: 'xs' } };
const card = { defaultProps: { padding: 8 } };
const grid = { defaultProps: { spacing: 6 } };

/** Mantine's dark surfaces all come from this scale. Cards get brighter with depth (styles.css). */
const dark: MantineColorsTuple = [
  '#e6e8eb', // text
  '#d9dce1',
  '#cbd0d6', // dimmed text
  '#c0c5cd', // placeholders
  '#7a828e', // borders
  '#5a616b', // hovered controls
  '#4c525b', // controls: inputs, buttons, dropdowns
  '#17191c', // page
  '#101214',
  '#0a0b0c',
];

export const theme = createTheme({
  colors: { dark },
  primaryColor: 'teal',
  defaultRadius: 'sm',
  components: {
    TextInput: small, Textarea: small, NumberInput: small, Select: small,
    Autocomplete: small, TagsInput: small, Button: small, Card: card, SimpleGrid: grid,
  },
});
