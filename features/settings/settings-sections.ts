import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';

export type SettingsSection = {
  label: string;
  href: string;
  roles: Role[];
};

const settings = RouteConstant.dashboard.settings;

export const settingsSections: SettingsSection[] = [
  { label: 'Báo cáo ngày', href: settings.dailyReport, roles: [Role.ADMIN] },
  { label: 'Cột dữ liệu', href: settings.columns, roles: [Role.ADMIN] },
  { label: 'Báo cáo Word', href: settings.dailyWord, roles: [Role.ADMIN] },
  {
    label: 'Nhắc số liệu ngày',
    href: settings.figuresReminder,
    roles: [Role.ADMIN],
  },
  { label: 'Lịch chạy tự động', href: settings.jobs, roles: [Role.ADMIN] },
];

export function settingsSectionsFor(role: Role | null) {
  return settingsSections.filter(
    (section) => role !== null && section.roles.includes(role),
  );
}

export function currentSettingsSection(pathname: string) {
  return settingsSections.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
}
