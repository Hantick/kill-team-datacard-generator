import { previewUnit } from './previewUnit';
import { CardPreview } from './CardPreview';
import { useBlackAndWhite } from './printMode';
import { useTeamFormContext } from './teamForm';

async function renderUnit(snapshot: string) {
  const { unit, teamName, blackAndWhite } = JSON.parse(snapshot) as {
    unit: ReturnType<typeof previewUnit>; teamName: string; blackAndWhite: boolean;
  };
  const { createUnitCardPdf } = await import('../cards/unitCardPdf');
  const { renderPdfPages } = await import('./renderPdfPages');
  return renderPdfPages(await createUnitCardPdf(unit, teamName, blackAndWhite));
}

/** Live front and, when the rules overflow, back of the printed operative card. */
export function UnitCardPreview({ path }: { path: string }) {
  const form = useTeamFormContext();
  const blackAndWhite = useBlackAndWhite();
  const unit = previewUnit(form.getInputProps(path).value);
  const snapshot = JSON.stringify({ unit, teamName: form.values.teamName, blackAndWhite });
  return (
    <CardPreview
      cacheKey={path}
      snapshot={snapshot}
      frontAlt="Operative card front"
      backAlt="Operative card back"
      render={renderUnit}
    />
  );
}
