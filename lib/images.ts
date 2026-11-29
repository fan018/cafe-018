import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

export const uploadDir = () => resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? './data/uploads');
export const uploadName = /^[0-9a-f-]{36}\.webp$/;
export class ImageError extends Error {}

export async function saveImage(form: FormData, field: string) {
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) return;
  if (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new ImageError('Select a JPEG, PNG or WebP image under 5 MB.');
  }
  let bytes: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 });
    const { format } = await image.metadata();
    if (!format || !['jpeg', 'png', 'webp'].includes(format)) throw new Error('Unsupported format');
    bytes = await image.rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new ImageError('The image could not be opened. Use a valid JPEG, PNG or WebP under 25 megapixels.');
  }
  const name = randomUUID() + '.webp';
  const directory = uploadDir();
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, name), bytes, { flag: 'wx' });
  return '/uploads/' + name;
}

export async function removeImage(url: string) {
  const name = url.split('/').at(-1) ?? '';
  if (url.startsWith('/uploads/') && uploadName.test(name)) {
    await unlink(resolve(uploadDir(), name)).catch(error => {
      if (error.code !== 'ENOENT') console.error('Upload cleanup failed', error);
    });
  }
}
