import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR, SAFE_FILENAME, contentTypeFor } from '@/lib/uploads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Serves runtime-uploaded product images from public/uploads with strict filename validation. */
export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!SAFE_FILENAME.test(filename)) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, filename));
    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': contentTypeFor(filename),
        'Content-Length': String(data.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline'
      }
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
