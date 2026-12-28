import type { Metadata } from 'next';
import WordSettings from '@/features/daily-word/components/word-settings';

export const metadata: Metadata = { title: 'Cài đặt báo cáo Word' };

export default function DailyWordSettingsPage() {
  return <WordSettings />;
}
