import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { uploadDir, uploadName } from '@/lib/images';

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!uploadName.test(name)) return new Response(null, { status: 404 });
  try {
    const file = await readFile(resolve(uploadDir(), name));
    return new Response(new Uint8Array(file), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response(null, { status: 404 });
    throw error;
  }
}
