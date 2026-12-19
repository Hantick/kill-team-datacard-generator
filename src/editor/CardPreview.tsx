import { Stack, Text } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

type Props = {
  /** Stable slot for this preview, so a collapsed card can reuse its last drawing. */
  cacheKey: string;
  snapshot: string;
  portrait?: boolean;
  frontAlt: string;
  backAlt: string;
  render: (snapshot: string) => Promise<string[]>;
};

/** Last successful drawing per card slot. Collapse unmounts the preview, so this outlives it. */
const drawnCards = new Map<string, { snapshot: string; pages: string[] }>();

function cachedPages(cacheKey: string, snapshot: string) {
  const entry = drawnCards.get(cacheKey);
  return entry?.snapshot === snapshot ? entry.pages : undefined;
}

/** Live front and, when the rules overflow, back of a printed card. */
export function CardPreview({ cacheKey, snapshot, portrait, frontAlt, backAlt, render }: Props) {
  const [pages, setPages] = useState(() => cachedPages(cacheKey, snapshot) ?? []);
  const [error, setError] = useState('');
  const ticket = useRef(0);

  useEffect(() => {
    const cached = cachedPages(cacheKey, snapshot);
    if (cached) {
      setPages(cached);
      setError('');
      return;
    }

    const current = ++ticket.current;
    const timer = window.setTimeout(() => {
      void draw(snapshot, current);
    }, pages.length === 0 ? 0 : 200);
    return () => {
      window.clearTimeout(timer);
      ticket.current++;
    };

    async function draw(payload: string, current: number) {
      try {
        const next = await render(payload);
        if (current !== ticket.current) return;
        drawnCards.set(cacheKey, { snapshot: payload, pages: next });
        setPages(next);
        setError('');
      } catch (problem) {
        if (current !== ticket.current) return;
        setError(problem instanceof Error ? problem.message : 'Could not draw the card');
      }
    }
  }, [cacheKey, snapshot, render]);

  return (
    <Stack gap={6} className={portrait ? 'card-preview portrait' : 'card-preview'}>
      <Text size="xs" c="dimmed">Card preview</Text>
      {error && <Text size="xs" c="red.4">{error}</Text>}
      {pages.length === 0 && !error && <Text size="xs" c="dimmed">Drawing card…</Text>}
      {pages.map((src, i) => (
        <Stack key={i} gap={2}>
          {pages.length > 1 && <Text size="xs" c="dimmed">{i === 0 ? 'Front' : 'Back'}</Text>}
          <img src={src} alt={i === 0 ? frontAlt : backAlt} />
        </Stack>
      ))}
    </Stack>
  );
}
