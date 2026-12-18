import { Anchor, Container, Group, Stack, Text, Title } from '@mantine/core';
import headerBackgroundUrl from '../official images/header-background.jpg';

const NAME = 'Kill Team Datacard Print';
const DESCRIPTION =
  'Build a Kill Team roster and export printable datacards for operatives, faction rules, ploys, and equipment. '
  + 'It creates cards in TCG size. '
  + 'Load or save a JSON team file, add portraits, and print at actual size.';

/** Full-width intro: operative-card name header, then what the editor does. */
export function EditorBanner() {
  return (
    <header className="editor-banner">
      <div
        className="editor-name-header"
        style={{ backgroundImage: `url(${headerBackgroundUrl})` }}
      >
        <Container size="xl">
          <Title order={1} className="editor-banner-title">
            {NAME}{' '}
            <span className="editor-banner-name-end">
              Generator
              <span className="editor-banner-icon" aria-hidden="true" />
            </span>
          </Title>
          <Group gap={8} className="editor-banner-credit" wrap="wrap">
            <Text size="sm" component="span">
              Made by{' '}
              <Anchor href="https://github.com/Hantick" target="_blank" rel="noreferrer">
                Hantick
              </Anchor>
            </Text>
            <Text size="sm" c="dimmed" component="span">·</Text>
            <Text size="sm" component="span">
              based on{' '}
              <Anchor href="https://github.com/tane-n" target="_blank" rel="noreferrer">
                Tane
              </Anchor>
              ’s work
            </Text>
            <Text size="sm" c="dimmed" component="span">·</Text>
            <Text size="sm" component="span">
              If these cards help your kill team,{' '}
              <Anchor href="https://paypal.me/hantick" target="_blank" rel="noreferrer">
                buy the creator a coffee or beer
              </Anchor>
              .
            </Text>
          </Group>
        </Container>
      </div>
      <Container size="xl" py="md">
        <Stack gap="xs" align="flex-start">
          <Text size="sm" ta="left">{DESCRIPTION}</Text>
          <Text size="xs" c="dimmed" ta="left">
            Unofficial fan tool, not affiliated with Games Workshop.
          </Text>
        </Stack>
      </Container>
    </header>
  );
}
