import {
  Bell,
  Building2,
  CalendarCheck,
  ClipboardList,
  Layers,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react';
import React from 'react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Role } from '@/shared/constants/enum.constant';
import {
  currentSettingsSection,
  settingsSectionsFor,
} from '@/features/settings/settings-sections';

const settingsLabel = 'Cài đặt';

type MenuItem = {
  label: string;
  icon: React.ElementType;
  href?: string;
  children?: {
    label: string;
    href?: string;
  }[];
};

export function isCurrentRoute(pathname: string, href: string | undefined) {
  if (!href) return false;
  if (href === RouteConstant.dashboard.route) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getDashboardMenu(role: Role | null) {
  const menuItems: MenuItem[] = [
    {
      label: 'Tổng quan',
      icon: LayoutDashboard,
      href: RouteConstant.dashboard.route,
    },
    {
      label: 'Quản lý cơ sở',
      icon: Building2,
      children: [
        {
          label: 'Danh sách tổng',
          href: RouteConstant.dashboard.facility + '/all',
        },
        ...(role === Role.ADMIN
          ? []
          : [
              {
                label: 'Danh sách cơ sở của tôi',
                href: RouteConstant.dashboard.facility + '/my-facility',
              },
            ]),
      ],
    },
    {
      label: 'Báo cáo ngày',
      icon: ClipboardList,
      children: [
        {
          label: 'Công tác kiểm tra',
          href: RouteConstant.dashboard.dailyReport.inspections,
        },
        {
          label: 'Xử phạt vi phạm',
          href: RouteConstant.dashboard.dailyReport.penalties,
        },
        {
          label: 'Tuyên truyền',
          href: RouteConstant.dashboard.dailyReport.outreach,
        },
        {
          label: 'Số liệu ngày',
          href: RouteConstant.dashboard.dailyReport.figures,
        },
        ...(role === Role.ADMIN
          ? [
              {
                label: 'Báo cáo Word',
                href: RouteConstant.dashboard.dailyReport.word,
              },
            ]
          : []),
      ],
    },
    {
      label: 'Đăng ký lịch kiểm tra',
      icon: CalendarCheck,
      href: RouteConstant.dashboard.inspection,
    },
    ...(role === Role.ADMIN
      ? [
          {
            label: 'Quản lý đợt',
            icon: Layers,
            href: RouteConstant.dashboard.batch,
          },
          {
            label: 'Quản lý tài khoản',
            icon: Users,
            href: RouteConstant.dashboard.account,
          },
          {
            label: 'Bot thông báo',
            icon: Bell,
            href: RouteConstant.dashboard.notify.zalo,
          },
        ]
      : []),
  ];
  const settings = settingsSectionsFor(role).map(({ label, href }) => ({
    label,
    href,
  }));
  if (settings.length)
    menuItems.push({
      label: settingsLabel,
      icon: Settings,
      children: settings,
    });
  return menuItems;
}

export function getPageTitle(role: Role | null, pathname: string) {
  const zalo = RouteConstant.dashboard.notify.zalo;
  if (
    role === Role.ADMIN &&
    (pathname === zalo || pathname.startsWith(`${zalo}/`))
  )
    return 'Bot thông báo / Zalo';
  if (pathname === RouteConstant.dashboard.account) return 'Quản lý tài khoản';
  const settings = currentSettingsSection(pathname);
  if (settings) return `${settingsLabel} / ${settings.label}`;
  const page = getDashboardMenu(role)
    .flatMap((item) => item.children ?? [item])
    .find(({ href }) => isCurrentRoute(pathname, href));
  return page?.label ?? 'Tổng quan';
}
