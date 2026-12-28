import type { Metadata } from 'next';
import WordReports from '@/features/daily-word/components/word-reports';

export const metadata: Metadata = { title: 'Báo cáo Word' };

export default function WordReportsPage() {
  return <WordReports />;
}
