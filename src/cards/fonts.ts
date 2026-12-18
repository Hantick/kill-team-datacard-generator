import fontkit from '@pdf-lib/fontkit';
import type { PDFDocument, PDFFont } from 'pdf-lib';
import flavorUrl from './fonts/BarlowCondensed-Regular.ttf?url';
import titleUrl from './fonts/BarlowCondensed-SemiBold.ttf?url';
import boldUrl from './fonts/BarlowSemiCondensed-Bold.ttf?url';
import italicUrl from './fonts/BarlowSemiCondensed-MediumItalic.ttf?url';
import bodyUrl from './fonts/BarlowSemiCondensed-Medium.ttf?url';
import lightUrl from './fonts/BarlowSemiCondensed-Regular.ttf?url';
import monoUrl from './fonts/ShareTechMono-Regular.ttf?url';

export type Fonts = Record<'title' | 'body' | 'light' | 'bold' | 'italic' | 'flavor' | 'mono', PDFFont>;

export async function embedFonts(pdf: PDFDocument): Promise<Fonts> {
  pdf.registerFontkit(fontkit);

  const embed = async (url: string) => {
    const bytes = await (await fetch(url)).arrayBuffer();
    // pdf-lib counts kerning when measuring text but not when drawing it, so leave it out of both.
    return pdf.embedFont(bytes, { subset: true, features: { kern: false, liga: false } });
  };

  const [title, body, light, bold, italic, flavor, mono] = await Promise.all(
    [titleUrl, bodyUrl, lightUrl, boldUrl, italicUrl, flavorUrl, monoUrl].map(embed),
  );
  return { title, body, light, bold, italic, flavor, mono };
}
