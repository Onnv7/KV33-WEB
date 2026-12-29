import type { Metadata } from 'next';
import ZaloConfiguration from '@/features/notify/components/zalo-configuration';

export const metadata: Metadata = { title: 'Cấu hình bot Zalo' };

export default function ZaloConfigurationPage() {
  return <ZaloConfiguration />;
}
