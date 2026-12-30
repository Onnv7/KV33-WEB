import type { Metadata } from 'next';
import RandomFigures from '@/features/figures-random/components/random-figures';

export const metadata: Metadata = { title: 'Tạo số liệu ngẫu nhiên' };

export default function RandomFiguresPage() {
  return <RandomFigures />;
}
