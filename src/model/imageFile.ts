// PNG and JPEG are the two image formats a PDF can embed directly.
// The first bytes are checked because a file extension can be wrong, e.g. a WebP saved as .jpg.
const formats = [
  { type: 'image/png', signature: [0x89, 0x50, 0x4e, 0x47] },
  { type: 'image/jpeg', signature: [0xff, 0xd8, 0xff] },
];

/** For a file picker's `accept`. */
export const imageTypes = formats.map(({ type }) => type).join(',');

/** Reads an image as a data URL, so it can be stored inside the team file. Throws if it is not a PNG or JPEG. */
export async function readImageFile(file: File): Promise<string> {
  const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const format = formats.find(({ signature }) => signature.every((byte, i) => start[i] === byte));
  if (!format) throw new Error(`${file.name} is not a PNG or JPEG image`);
  return toDataUrl(new Blob([file], { type: format.type }));
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
