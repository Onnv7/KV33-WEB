import AuthGuard from '../../components/auth/guard/auth-guard';
import { AppDataProvider } from '../../lib/hooks/useContext/app-data/app-data-provider';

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
