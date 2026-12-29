'use client';
import { X, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getPageTitle } from '@/features/dashboard/components/dashboard-menu';
import DashboardSidebar from '@/features/dashboard/components/dashboard-sidebar';
import { useAuth } from '@/features/auth/context/use-auth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  const pathname = usePathname();
  const pageTitle = getPageTitle(user?.role ?? null, pathname);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const updateSidebar = () => setSidebarOpen(desktop.matches);
    updateSidebar();
    desktop.addEventListener('change', updateSidebar);
    return () => desktop.removeEventListener('change', updateSidebar);
  }, []);
  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <DashboardSidebar
        role={user?.role ?? null}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main content */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Đóng hoặc mở menu"
            >
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm text-slate-500">
                Trang chủ / Dashboard
              </p>
              <h1 className="truncate text-lg font-bold text-slate-900">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-semibold">
                Xin chào, {`${user?.firstName} ${user?.lastName}`}!
              </p>
              <p className="text-xs text-slate-500">
                Chúc bạn một ngày làm việc hiệu quả
              </p>
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="min-h-0 flex-1 overflow-y-auto p-[5px]">
          {children}
        </main>
      </main>
    </div>
  );
}
