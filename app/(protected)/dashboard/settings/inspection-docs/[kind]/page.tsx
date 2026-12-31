import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TemplateTextEditor from '@/features/inspection-docs/components/template-text-editor';
import { isTemplateKind } from '@/features/inspection-docs/template-kinds';

export const metadata: Metadata = { title: 'Mẫu đăng ký kiểm tra' };

export default async function InspectionDocsTemplatePage({
  params,
}: PageProps<'/dashboard/settings/inspection-docs/[kind]'>) {
  const { kind } = await params;
  if (!isTemplateKind(kind)) notFound();
  return <TemplateTextEditor key={kind} kind={kind} />;
}
