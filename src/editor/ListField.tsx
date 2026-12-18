import { ActionIcon, Button, Card, Collapse, Group, Stack, Text, UnstyledButton } from '@mantine/core';
import { useState, type ReactNode } from 'react';
import { LongField } from './fields';
import { useTeamFormContext } from './teamForm';

type ListFieldProps = {
  path: string;
  title?: string;
  /** What one entry is called, e.g. "Weapon". */
  noun: string;
  /** The value a newly added entry starts with. */
  blank: unknown;
  /** Renders the fields of the entry at `itemPath`. */
  children: (itemPath: string) => ReactNode;
  /** Entries start collapsed and show `collapsedLabel` until opened. */
  collapsible?: boolean;
  collapsedLabel?: (item: unknown) => string;
  /** Changes when a team is loaded, so every entry starts collapsed again. */
  collapseKey?: number;
  /** Collapsed cards use the name styling of that card type. */
  headerStyle?: 'operative' | 'factionRule' | 'strategyPloy' | 'firefightPloy' | 'equipment';
};

/** Any array field: one card per entry with a delete button, plus an add button. */
export function ListField({
  path, title, noun, blank, children, collapsible, collapsedLabel, collapseKey = 0, headerStyle,
}: ListFieldProps) {
  const form = useTeamFormContext();
  const items: unknown[] = form.getInputProps(path).value ?? [];
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());
  const [seenKey, setSeenKey] = useState(collapseKey);
  if (collapseKey !== seenKey) {
    setSeenKey(collapseKey);
    setExpanded(new Set());
  }

  const toggle = (i: number) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    return next;
  });

  const remove = (i: number) => {
    form.removeListItem(path, i);
    setExpanded((prev) => {
      const next = new Set<number>();
      prev.forEach((index) => {
        if (index < i) next.add(index);
        else if (index > i) next.add(index - 1);
      });
      return next;
    });
  };

  const add = () => {
    const index = items.length;
    form.insertListItem(path, structuredClone(blank));
    if (collapsible) setExpanded((prev) => new Set(prev).add(index));
  };

  return (
    <Stack gap="sm">
      {title && <Text fw={500} size="xs">{title}</Text>}
      {items.map((item, i) => {
        const open = !collapsible || expanded.has(i);
        const label = collapsedLabel?.(item) ?? `${noun} ${i + 1}`;
        const header = collapsible && headerStyle
          ? headerStyle === 'equipment'
            ? (item as { type?: string }).type === 'universalEquipment' ? 'universalEquipment' : 'factionEquipment'
            : headerStyle
          : undefined;
        return (
          <Card withBorder key={i} padding={header ? 0 : undefined} className={header ? `unit-card card-header-${header}` : undefined}>
            <Group
              gap={6}
              wrap="nowrap"
              align={header || !(open && collapsible) ? 'center' : 'flex-start'}
              className={header ? 'unit-card-header' : undefined}
            >
              {collapsible ? (
                <UnstyledButton
                  className={header ? 'list-collapse unit-card-toggle' : 'list-collapse'}
                  aria-expanded={open}
                  aria-label={`${open ? 'Collapse' : 'Expand'} ${label}`}
                  onClick={() => toggle(i)}
                >
                  {header ? (
                    <>
                      <span className="unit-card-chevron" aria-hidden="true">{open ? '▾' : '▸'}</span>
                      <span className="unit-card-title">{label}</span>
                    </>
                  ) : (
                    <Group gap={6} wrap="nowrap">
                      <Text span size="sm" c="dimmed">{open ? '▾' : '▸'}</Text>
                      <Text size="sm" fw={500}>{label}</Text>
                    </Group>
                  )}
                </UnstyledButton>
              ) : (
                <Stack gap={4} flex={1} miw={0}>{children(`${path}.${i}`)}</Stack>
              )}
              <ActionIcon
                variant="default"
                c="red.4"
                size="sm"
                aria-label={`Delete ${noun} ${i + 1}`}
                onClick={() => remove(i)}
                ml="auto"
                className={header ? 'unit-card-delete' : undefined}
              >
                ✕
              </ActionIcon>
            </Group>
            {collapsible && (
              <Collapse expanded={open} keepMounted={false}>
                <Stack gap={4} mt={header ? 0 : 6} p={header ? 8 : 0} pt={header ? 6 : undefined}>
                  {children(`${path}.${i}`)}
                </Stack>
              </Collapse>
            )}
          </Card>
        );
      })}
      <Button
        variant="default"
        size="compact-xs"
        style={{ alignSelf: 'flex-start' }}
        onClick={add}
      >
        + Add {noun.toLowerCase()}
      </Button>
    </Stack>
  );
}

/** A list of full sentences, one box per entry. */
export function LinesField(props: Pick<ListFieldProps, 'path' | 'title' | 'noun'>) {
  return (
    <ListField {...props} blank="">
      {(line) => <LongField path={line} label="Text" />}
    </ListField>
  );
}
