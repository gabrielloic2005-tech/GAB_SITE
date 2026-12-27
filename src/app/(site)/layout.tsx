import { getSettings } from '@/lib/settings';
import { prisma } from '@/lib/prisma';
import { SiteHeader } from '@/components/public/SiteHeader';
import { SiteFooter } from '@/components/public/SiteFooter';
import { FloatingWhatsApp } from '@/components/public/FloatingWhatsApp';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([
    getSettings(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { name: true, slug: true }
    })
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader
        settings={{
          companyName: settings.companyName,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          email: settings.email,
          announcementText: settings.announcementActive ? settings.announcementText : null,
          announcementActive: settings.announcementActive
        }}
        categories={categories}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} categories={categories} />
      <FloatingWhatsApp whatsapp={settings.whatsapp} companyName={settings.companyName} />
    </div>
  );
}
