import AuthGuard from '@/features/auth/components/auth-guard';
import { AppDataProvider } from '@/features/dashboard/context/app-data-provider';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AppDataProvider>{children} </AppDataProvider>
    </AuthGuard>
  );
}
