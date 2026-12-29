import type { Metadata } from 'next';
import ZaloSettings from '@/features/notify/components/zalo-settings';

export const metadata: Metadata = { title: 'Cài đặt bot Zalo' };

export default function ZaloSettingsPage() {
  return <ZaloSettings />;
}
