import type { Metadata } from 'next';
import RegistrationTemplates from '@/features/inspection-docs/components/registration-templates';

export const metadata: Metadata = { title: 'Mẫu đăng ký kiểm tra' };

export default function InspectionDocsSettingsPage() {
  return <RegistrationTemplates />;
}
