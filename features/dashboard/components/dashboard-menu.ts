import {
  Building2,
  CalendarCheck,
  ClipboardList,
  Layers,
  Settings,
  Users,
} from 'lucide-react';
import React from 'react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Role } from '@/shared/constants/enum.constant';

type MenuItem = {
  label: string;
  icon: React.ElementType;
  href?: string;
  children?: {
    label: string;
    href?: string;
  }[];
};

export function getDashboardMenu(role: Role | null) {
  const menuItems: MenuItem[] = [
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
      href: RouteConstant.dashboard.dailyReport.route,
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
            href: '/dashboard/account',
            children: [
              {
                label: 'Danh sách tài khoản',
                href: '/dashboard/account/list',
              },
              {
                label: 'Thêm tài khoản',
                href: '/dashboard/account/new',
              },
            ],
          },
          {
            label: 'Cài đặt',
            icon: Settings,
            href: RouteConstant.dashboard.settings.route,
          },
        ]
      : []),
  ];
  return menuItems;
}

export function getPageTitle(role: Role | null, pathname: string) {
  const page = getDashboardMenu(role)
    .flatMap((item) => item.children ?? [item])
    .find(
      ({ href }) =>
        href && (pathname === href || pathname.startsWith(`${href}/`)),
    );
  return page?.label ?? 'Tổng quan';
}
