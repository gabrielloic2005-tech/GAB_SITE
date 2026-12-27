import { prisma } from './prisma';

export type SiteSettingsData = {
  id: number;
  companyName: string;
  tagline: string | null;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  gstin: string | null;
  businessHours: string;
  announcementText: string | null;
  announcementActive: boolean;
  updatedAt: Date;
};

export const DEFAULT_SETTINGS: SiteSettingsData = {
  id: 1,
  companyName: 'NPS Metals Tower',
  tagline: 'Kitchenware, cookware & kitchen essentials — Kakkanad, Kochi',
  address: 'Mavelipuram Rd, Mavelipuram, Thrikkakara, Edappally, Kakkanad, Keralam 682030, India',
  phone: '+91 90742 27563',
  whatsapp: '919074227563',
  email: 'sales@npsmetals.in',
  gstin: '32ABCDE1234F1Z5',
  businessHours: 'Mon–Sat: 8:00 AM – 8:00 PM\nSunday: 8:00 AM – 7:00 PM',
  announcementText: null,
  announcementActive: false,
  updatedAt: new Date(0)
};

export async function getSettings(): Promise<SiteSettingsData> {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    return settings ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function hoursLines(businessHours: string | null | undefined): string[] {
  return String(businessHours || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
