import type { PDFDocument, PDFImage } from 'pdf-lib';
import aplUrl from '../icons/chevron-down.svg';
import killteamUrl from '../icons/killteam.svg';
import meleeUrl from '../icons/sword.svg';
import moveUrl from '../icons/arrow-right.svg';
import rangedUrl from '../icons/bullets.svg';
import saveUrl from '../icons/shield.svg';
import woundsUrl from '../icons/diamond.svg';
import cardBackgroundUrl from '../official images/card-background.jpg';
import headerBackgroundUrl from '../official images/header-background.jpg';
import portraitBackgroundUrl from '../official images/operative-image-background.jpg';

const iconUrls = {
  apl: aplUrl, move: moveUrl, save: saveUrl, wounds: woundsUrl, ranged: rangedUrl, melee: meleeUrl, killteam: killteamUrl,
};

export type Icons = Record<keyof typeof iconUrls, PDFImage>;

/** Textures printed behind an operative card. The portrait one fades out toward its left edge. */
export type CardBackgrounds = { card: PDFImage; header: PDFImage; portrait: PDFImage };

const ICON_PIXELS = 512;
const PIXELS_PER_MM = 600 / 25.4; // 600 dpi

/** Embeds the operative-card textures. The portrait background fades in from the left. */
export async function embedCardBackgrounds(pdf: PDFDocument): Promise<CardBackgrounds> {
  const [card, header, portrait] = await Promise.all([
    embedJpeg(pdf, cardBackgroundUrl),
    embedJpeg(pdf, headerBackgroundUrl),
    embedFaded(pdf, portraitBackgroundUrl),
  ]);
  return { card, header, portrait };
}

async function embedJpeg(pdf: PDFDocument, url: string): Promise<PDFImage> {
  return pdf.embedJpg(new Uint8Array(await (await fetch(url)).arrayBuffer()));
}

/** Draws the stripes, then erases them toward the left so the header shows through. */
async function embedFaded(pdf: PDFDocument, url: string): Promise<PDFImage> {
  const image = await loadBitmap(url);
  return embedDrawing(pdf, image.width, image.height, (context) => {
    context.drawImage(image, 0, 0);
    const fade = context.createLinearGradient(0, 0, image.width * 0.62, 0);
    fade.addColorStop(0, 'rgba(0, 0, 0, 1)');
    fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = fade;
    context.fillRect(0, 0, image.width, image.height);
  });
}

/** Embeds the card icons, recoloured from black to `color` (any CSS color). */
export async function embedIcons(pdf: PDFDocument, color: string): Promise<Icons> {
  const embedded = await Promise.all(Object.entries(iconUrls).map(async ([name, url]) => {
    const icon = await loadSvg(url);
    const image = await embedDrawing(pdf, ICON_PIXELS, ICON_PIXELS, (context) => {
      context.drawImage(icon, 0, 0, ICON_PIXELS, ICON_PIXELS);
      context.globalCompositeOperation = 'source-in';
      context.fillStyle = color;
      context.fillRect(0, 0, ICON_PIXELS, ICON_PIXELS);
    });
    return [name, image];
  }));
  return Object.fromEntries(embedded) as Icons;
}

/**
 * Embeds a whole image, fitted into the right side of a box of the given size in mm. Redrawing it at print resolution
 * keeps the PDF small and applies the rotation stored in phone photos, which PDFs ignore.
 */
export async function embedFitted(pdf: PDFDocument, url: string, width: number, height: number): Promise<PDFImage> {
  const image = await loadBitmap(url);
  const boxWidth = Math.round(width * PIXELS_PER_MM);
  const boxHeight = Math.round(height * PIXELS_PER_MM);
  const scale = Math.min(boxWidth / image.width, boxHeight / image.height);
  const drawnWidth = image.width * scale;
  const drawnHeight = image.height * scale;

  return embedDrawing(pdf, boxWidth, boxHeight, (context) => {
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, boxWidth - drawnWidth, (boxHeight - drawnHeight) / 2, drawnWidth, drawnHeight);
  });
}

/** An image element, because `createImageBitmap` cannot read SVG files. */
async function loadSvg(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

async function loadBitmap(url: string): Promise<ImageBitmap> {
  return createImageBitmap(await (await fetch(url)).blob());
}

async function embedDrawing(
  pdf: PDFDocument,
  width: number,
  height: number,
  draw: (context: OffscreenCanvasRenderingContext2D) => void,
): Promise<PDFImage> {
  const canvas = new OffscreenCanvas(width, height);
  draw(canvas.getContext('2d')!);
  return pdf.embedPng(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}
