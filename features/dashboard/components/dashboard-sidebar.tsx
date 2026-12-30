import { Building2, ChevronRight, LogOut, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/features/auth/context/use-auth';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/shared/ui/badge';
import { Role, roleLabels, roleTones } from '@/shared/constants/enum.constant';

interface DashboardSidebarProps {
  role: Role | null;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  mobile?: boolean;
}

import { getDashboardMenu } from './dashboard-menu';
import { ProfileModal } from '@/features/profile/components/profile-modal';

function isCurrent(pathname: string, href: string | undefined) {
  return Boolean(
    href && (pathname === href || pathname.startsWith(`${href}/`)),
  );
}

export default function DashboardSidebar({
  role,
  sidebarOpen,
  setSidebarOpen,
  mobile = false,
}: DashboardSidebarProps) {
  const { logout, user } = useAuth();
  const pathname = usePathname();
  const menuItems = getDashboardMenu(role);
  const activeMenu = menuItems.find((item) =>
    item.children?.some((child) => isCurrent(pathname, child.href)),
  )?.label;
  const [expansion, setExpansion] = useState<{
    pathname: string;
    menu: string | null;
  }>({ pathname, menu: activeMenu ?? 'Quản lý cơ sở' });
  if (expansion.pathname !== pathname)
    setExpansion({ pathname, menu: activeMenu ?? expansion.menu });
  const expandedMenu = expansion.menu;
  const setExpandedMenu = (menu: string | null) =>
    setExpansion({ pathname, menu });
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <aside
      className={`${
        mobile
          ? 'flex w-72 max-w-[85vw]'
          : sidebarOpen
            ? 'flex w-48 sm:w-56 xl:w-64'
            : 'hidden w-20 sm:flex'
      } shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)] transition-all duration-300`}
    >
      {/* Logo */}
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--color-border)] px-5">
        <div className="bg-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-card)] text-white">
          <Building2 size={23} />
        </div>

        {sidebarOpen && (
          <div className="min-w-0">
            <p className="text-foreground font-bold">MANAGEMENT</p>
            <p className="text-muted-foreground text-xs">Hệ thống quản lý</p>
          </div>
        )}
        {mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Đóng menu"
          >
            <X size={21} />
          </button>
        )}
      </div>

      {/* Menu */}
      <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3">
        <p
          className={`text-muted-foreground mb-3 px-3 text-xs font-semibold tracking-wider uppercase ${
            !sidebarOpen && 'text-center'
          }`}
        >
          {sidebarOpen ? 'Menu chính' : '...'}
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          const isExpanded = expandedMenu === item.label;

          const isChildActive = item.children?.some((child) =>
            isCurrent(pathname, child.href),
          );

          const isActive =
            (item.href &&
              (pathname === item.href ||
                pathname.startsWith(`${item.href}/`))) ||
            isChildActive;

          return (
            <div key={item.label} className="space-y-1">
              <div
                className={`relative flex w-full items-center gap-3 rounded-[var(--radius-card)] px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-primary shadow-primary/20 font-semibold text-white shadow-md'
                    : 'text-muted-foreground hover:bg-muted hover:text-primary'
                }`}
              >
                <Icon size={21} className="shrink-0" />

                {sidebarOpen && (
                  <>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="flex-1 cursor-pointer leading-5 after:absolute after:inset-0"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="flex-1 leading-5">{item.label}</span>
                    )}

                    {item.children && item.children.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMenu(isExpanded ? null : item.label)
                        }
                        className={`cursor-pointer p-1 ${
                          item.href
                            ? 'relative z-10'
                            : 'after:absolute after:inset-0'
                        }`}
                        aria-label="Mở rộng menu"
                        aria-expanded={isExpanded}
                      >
                        <ChevronRight
                          size={16}
                          className={`transition-transform ${
                            isExpanded ? 'rotate-90' : ''
                          }`}
                        />
                      </button>
                    )}
                  </>
                )}

                {!sidebarOpen && item.href && (
                  <Link
                    href={item.href}
                    className="absolute inset-0 cursor-pointer"
                    title={item.label}
                    aria-label={item.label}
                  />
                )}

                {!sidebarOpen && !item.href && item.children && (
                  <button
                    type="button"
                    className="absolute inset-0 cursor-pointer"
                    title={item.label}
                    aria-label={item.label}
                    onClick={() => {
                      setSidebarOpen(true);
                      setExpandedMenu(item.label);
                    }}
                  />
                )}
              </div>

              {sidebarOpen && item.children && isExpanded && (
                <div className="ml-5 space-y-1 border-l-2 border-[var(--color-border)] pl-3">
                  {item.children.map((child) => {
                    const childActive = isCurrent(pathname, child.href);

                    return (
                      <Link
                        key={child.label}
                        href={child.href || '#'}
                        aria-current={childActive ? 'page' : undefined}
                        className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm transition ${
                          childActive
                            ? 'bg-primary/10 text-primary font-semibold'
                            : 'text-muted-foreground hover:bg-muted hover:text-primary'
                        }`}
                      >
                        <span className="flex-1">{child.label}</span>

                        {childActive && (
                          <span className="bg-primary h-1.5 w-1.5 rounded-full" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User info */}
      <div className="border-t border-[var(--color-border)] p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
            title="Thông tin cá nhân"
          >
            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold">
              {role === Role.ADMIN ? 'A' : 'U'}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="text-foreground truncate text-sm font-semibold">
                  {[user?.lastName, user?.firstName].filter(Boolean).join(' ')}
                </p>
                {role ? (
                  <Badge tone={roleTones[role]}>{roleLabels[role]}</Badge>
                ) : (
                  'Người dùng'
                )}
              </div>
            )}
          </button>

          {sidebarOpen && (
            <button
              type="button"
              title="Đăng xuất"
              onClick={logout}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer rounded-lg p-2"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </div>
      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </aside>
  );
}
