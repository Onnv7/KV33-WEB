import {
  Building2,
  CalendarCheck,
  ChevronRight,
  ClipboardList,
  Layers,
  LogOut,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../lib/hooks/useContext/auth/use-auth';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { RouteConstant } from '../../lib/constant/route.constant';
import { Role } from '../../lib/constant/enum.constant';

interface DashboardSidebarProps {
  roles: string[];
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

type MenuItem = {
  label: string;
  icon: React.ElementType;
  href?: string;
  children?: {
    label: string;
    href?: string;
  }[];
};

export default function DashboardSidebar({
  roles,
  activeMenu,
  setActiveMenu,
  sidebarOpen,
  setSidebarOpen,
}: DashboardSidebarProps) {
  const { logout } = useAuth();
  const pathname = usePathname();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(
    'Quản lý cơ sở',
  );
  const menuItems: MenuItem[] = [
    {
      label: 'Quản lý cơ sở',
      icon: Building2,
      children: [
        {
          label: 'Danh sách tổng',
          href: RouteConstant.dashboard.facility + '/all',
        },
        {
          label: 'Danh sách cơ sở của tôi',
          href: RouteConstant.dashboard.facility + '/my-facility',
        },
      ],
    },
    {
      label: 'Báo cáo công tác hằng ngày',
      icon: ClipboardList,
      children: [
        {
          label: 'Danh sách báo cáo',
          href: RouteConstant.dashboard.dailyReport,
        },
        {
          label: 'Tạo báo cáo',
          href: '/dashboard/bao-cao/tao-moi',
        },
      ],
    },
    {
      label: 'Đăng ký lịch kiểm tra',
      icon: CalendarCheck,
      href: RouteConstant.dashboard.inspection,
    },
    ...(roles.includes(Role.ADMIN)
      ? [
          {
            label: 'Quản lý đợt',
            icon: Layers,
            href: RouteConstant.dashboard.batch,
          },
          {
            label: 'Quản lý tài khoản',
            icon: Users,
            href: '/dashboard/tai-khoan',
            children: [
              {
                label: 'Danh sách tài khoản',
                href: '/dashboard/tai-khoan/danh-sach',
              },
              {
                label: 'Thêm tài khoản',
                href: '/dashboard/tai-khoan/tao-moi',
              },
            ],
          },
        ]
      : []),
  ];
  return (
    <aside
      className={`${
        sidebarOpen ? 'flex w-48 sm:w-56 xl:w-64' : 'hidden w-20 sm:flex'
      } shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)] transition-all duration-300`}
    >
      {/* Logo */}
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--color-border)] px-5">
        <div className="bg-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-card)] text-white">
          <Building2 size={23} />
        </div>

        {sidebarOpen && (
          <div className="min-w-0">
            <h1 className="text-foreground font-bold">MANAGEMENT</h1>
            <p className="text-muted-foreground text-xs">Hệ thống quản lý</p>
          </div>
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

          const isChildActive = item.children?.some(
            (child) => child.href && pathname === child.href,
          );

          const isActive =
            (item.href && pathname === item.href) || isChildActive;

          return (
            <div key={item.label} className="space-y-1">
              {/* MENU CẤP 1 */}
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
                        className="flex-1 leading-5"
                        onClick={() => setActiveMenu(item.label)}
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
                        className="p-1"
                        aria-label="Mở rộng menu"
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
                    className="absolute inset-0"
                    title={item.label}
                    aria-label={item.label}
                  />
                )}

                {!sidebarOpen && !item.href && item.children && (
                  <button
                    type="button"
                    className="absolute inset-0"
                    title={item.label}
                    onClick={() => {
                      setSidebarOpen(true);
                      setExpandedMenu(item.label);
                    }}
                  />
                )}
              </div>

              {/* MENU CẤP 2 */}
              {sidebarOpen && item.children && isExpanded && (
                <div className="ml-5 space-y-1 border-l-2 border-[var(--color-border)] pl-3">
                  {item.children.map((child) => {
                    const childActive = child.href && pathname === child.href;

                    return (
                      <Link
                        key={child.label}
                        href={child.href || '#'}
                        onClick={() => setActiveMenu(child.label)}
                        className={`flex w-full items-center rounded-lg px-3 py-2.5 text-sm transition ${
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
          <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold">
            {roles.includes(Role.ADMIN) ? 'A' : 'U'}
          </div>

          {sidebarOpen && (
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate text-sm font-semibold">
                {roles.includes(Role.ADMIN)
                  ? 'Quản trị viên'
                  : roles.includes(Role.LEADER)
                    ? 'Đội trưởng'
                    : roles.includes(Role.DEPUTY)
                      ? 'Đội phó'
                      : roles.includes(Role.INSPECTION_OFFICER)
                        ? 'Cán bộ kiểm tra'
                        : roles.includes(Role.FIREFIGHTING_OFFICER)
                          ? 'Cán bộ PCCC'
                          : 'Người dùng'}
              </p>
              <p className="text-muted-foreground text-xs">
                {roles.join(', ')}
              </p>
            </div>
          )}

          {sidebarOpen && (
            <button
              type="button"
              title="Đăng xuất"
              onClick={logout}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
