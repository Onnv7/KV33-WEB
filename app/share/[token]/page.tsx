import type { Metadata } from 'next';
import { SharedFacilityView } from '@/features/facility/share/shared-facility-view';

export const metadata: Metadata = {
  title: 'Thông tin cơ sở',
  robots: { index: false, follow: false },
};

export default async function SharedFacilityPage({
  params,
}: PageProps<'/share/[token]'>) {
  const { token } = await params;
  return <SharedFacilityView key={token} token={token} />;
}
