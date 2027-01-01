'use client';
import { X, Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const sizeRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const updateSidebar = () => setSidebarOpen(desktop.matches);
    updateSidebar();
    desktop.addEventListener('change', updateSidebar);
    return () => desktop.removeEventListener('change', updateSidebar);
  }, []);
  useEffect(() => {
    if (sizeRef.current)
      sizeRef.current.value =
        document.documentElement.dataset.displaySize ?? 'medium';
  }, []);
  useEffect(() => {
    return () => setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);
  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-800">
      <div className="hidden lg:flex">
        <DashboardSidebar
          role={user?.role ?? null}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="absolute inset-0 cursor-pointer bg-black/50"
            aria-label="Đóng menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex h-full">
            <DashboardSidebar
              role={user?.role ?? null}
              sidebarOpen
              setSidebarOpen={setMobileOpen}
              mobile
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden shrink-0 cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:block"
              aria-label="Đóng hoặc mở menu"
            >
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Mở menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={21} />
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

          <div className="hidden items-center gap-4 sm:flex">
            <label className="hidden items-center gap-2 text-sm text-slate-600 lg:flex">
              Cỡ hiển thị
              <select
                ref={sizeRef}
                defaultValue="medium"
                onChange={(event) => {
                  const value = event.target.value;
                  document.documentElement.dataset.displaySize = value;
                  try {
                    localStorage.setItem('kv33-display-size', value);
                  } catch {}
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-800"
              >
                <option value="small">Nhỏ</option>
                <option value="medium">Vừa</option>
                <option value="large">Lớn</option>
              </select>
            </label>
            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-right">
                <p className="text-sm font-semibold">
                  Xin chào, {`${user?.lastName} ${user?.firstName}`}!
                </p>
                <p className="text-xs text-slate-500">
                  Chúc bạn một ngày làm việc hiệu quả
                </p>
              </div>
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
