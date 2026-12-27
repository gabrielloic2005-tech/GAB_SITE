import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES_PER_PRODUCT = 6;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

/** Safe stored filenames: lowercase alphanumerics + hyphens, then a single allowed extension. */
export const SAFE_FILENAME = /^[a-z0-9][a-z0-9-]{2,80}\.(jpg|jpeg|png|webp)$/;

export type UploadResult = { ok: true; filename: string } | { ok: false; error: string };

function detectType(bytes: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) return 'png';
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'webp';
  return null;
}

/** Validate and store an uploaded image in public/uploads with a unique safe name. */
export async function saveUpload(file: File): Promise<UploadResult> {
  if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
    return { ok: false, error: 'No file received.' };
  }
  if (file.size <= 0) return { ok: false, error: 'The uploaded file is empty.' };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: `"${file.name}" is larger than 5 MB. Please compress it and try again.` };
  }

  const declaredExt = ALLOWED_IMAGE_TYPES[file.type];
  if (!declaredExt) {
    return { ok: false, error: `"${file.name}" is not a supported image. Use JPEG, PNG or WebP.` };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectType(buffer.subarray(0, 16));
  if (!detected) {
    return { ok: false, error: `"${file.name}" does not look like a valid JPEG, PNG or WebP image.` };
  }
  // detected is 'jpg' | 'png' | 'webp' — it must match the declared MIME type.
  const ext = detected;
  if (declaredExt !== ext) {
    return { ok: false, error: `"${file.name}" has a file type that does not match its contents.` };
  }

  const unique = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}`;
  const filename = `img-${unique}.${ext}`;
  if (!SAFE_FILENAME.test(filename)) {
    return { ok: false, error: 'Could not generate a safe file name.' };
  }

  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, filename), buffer, { flag: 'wx' });
    return { ok: true, filename };
  } catch {
    return { ok: false, error: 'Could not save the uploaded image. Please try again.' };
  }
}

/** Delete a previously uploaded file. Only touches files that match the safe-name pattern. */
export async function deleteUpload(filename: string): Promise<void> {
  if (!SAFE_FILENAME.test(filename)) return;
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    /* already gone — nothing to do */
  }
}

export function contentTypeFor(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}
