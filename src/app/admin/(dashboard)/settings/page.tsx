import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { toSettingsDTO } from '@/lib/admin-types';
import { SettingsForm } from '@/components/admin/SettingsForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Site settings'
};

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return <SettingsForm initialSettings={toSettingsDTO(settings)} />;
}
