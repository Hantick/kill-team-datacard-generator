import { previewDatacard } from './previewDatacard';
import { CardPreview } from './CardPreview';
import { useBlackAndWhite } from './printMode';
import { useTeamFormContext } from './teamForm';

async function renderDatacard(snapshot: string) {
  const { card, blackAndWhite } = JSON.parse(snapshot) as {
    card: ReturnType<typeof previewDatacard>; blackAndWhite: boolean;
  };
  const { createDatacardPdf } = await import('../cards/datacardPdf');
  const { renderPdfPages } = await import('./renderPdfPages');
  return renderPdfPages(await createDatacardPdf(card, blackAndWhite));
}

/** Live front and, when the rules overflow, back of the printed rule, ploy or equipment card. */
export function DatacardPreview({ path }: { path: string }) {
  const form = useTeamFormContext();
  const blackAndWhite = useBlackAndWhite();
  const card = previewDatacard(form.getInputProps(path).value, form.values.teamName);
  return (
    <CardPreview
      cacheKey={path}
      snapshot={JSON.stringify({ card, blackAndWhite })}
      portrait
      frontAlt="Datacard front"
      backAlt="Datacard back"
      render={renderDatacard}
    />
  );
}
