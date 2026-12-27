import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { isValidEmail } from '@/lib/text';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, max) : '';
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const errors: Record<string, string> = {};

  const companyName = clean(body.companyName, 100).replace(/\s{2,}/g, ' ');
  if (companyName.length < 2) errors.companyName = 'Company name is required.';

  const tagline = clean(body.tagline, 140);

  const address = clean(body.address, 300).replace(/[ \t]+/g, ' ');
  if (address.length < 6) errors.address = 'A full business address is required.';

  const phone = clean(body.phone, 40);
  if (phone.replace(/\D/g, '').length < 8) errors.phone = 'Enter a valid phone number.';

  const whatsapp = clean(body.whatsapp, 30).replace(/\D/g, '');
  if (whatsapp.length < 10 || whatsapp.length > 15) {
    errors.whatsapp = 'WhatsApp number must be 10–15 digits including country code (e.g. 919074227563).';
  }

  const email = clean(body.email, 160).toLowerCase();
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';

  const gstin = clean(body.gstin, 20).toUpperCase();
  if (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) errors.gstin = 'GSTIN should be 15 characters (letters and digits), or leave blank.';

  const businessHours = clean(body.businessHours, 300);
  if (businessHours.length < 3) errors.businessHours = 'Add at least one line of business hours.';

  const announcementText = clean(body.announcementText, 240);
  const announcementActive = body.announcementActive === true;
  if (announcementActive && announcementText.length < 3) {
    errors.announcementText = 'Write an announcement before switching it on.';
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'Please fix the highlighted fields.', errors }, { status: 400 });
  }

  const data = {
    companyName,
    tagline: tagline || null,
    address,
    phone,
    whatsapp,
    email,
    gstin: gstin || null,
    businessHours,
    announcementText: announcementText || null,
    announcementActive
  };

  const settings = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data }
  });

  return NextResponse.json({ ok: true, settings });
}
