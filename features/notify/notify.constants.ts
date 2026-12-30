import type {
  CommandPeriod,
  NotifyTag,
  ReminderKind,
  TemplateKind,
} from './types/notify.types';

export const reminderLabels: Record<ReminderKind, string> = {
  schedule: 'Lịch kiểm tra',
  pending: 'Chưa nhập báo cáo',
  daily_stats: 'Thống kê cuối ngày',
};

export const templateLabels: Record<TemplateKind, string> = {
  ...reminderLabels,
  word_report: 'Báo cáo Word',
};

export const reminderKinds = Object.keys(reminderLabels) as ReminderKind[];
export const notifyTextLimit = 12_000;

export const periodOptions: { value: CommandPeriod; label: string }[] = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'yesterday', label: 'Hôm qua' },
  { value: 'this_week', label: 'Tuần này' },
  { value: 'this_month', label: 'Tháng này' },
];

export const commandTags: NotifyTag[] = [
  { tag: '{ten}', label: 'Tên tài khoản' },
  { tag: '{ngay}', label: 'Ngày hiện tại' },
  { tag: '{gio}', label: 'Giờ hiện tại' },
  { tag: '{lich_hom_nay}', label: 'Lịch hôm nay' },
  { tag: '{lich_ngay_hen}', label: 'Lịch ngày hẹn' },
  { tag: '{lich_tuan_nay}', label: 'Lịch tuần này' },
  { tag: '{chua_bao_cao}', label: 'Danh sách lượt chưa báo cáo' },
  { tag: '{so_chua_bao_cao}', label: 'Số lượt chưa báo cáo' },
  { tag: '{thong_ke_ngay}', label: 'Thống kê trong ngày' },
  { tag: '{nguoi_chua_nhap}', label: 'Người chưa nhập báo cáo' },
  { tag: '{link_bao_cao_word}', label: 'Liên kết báo cáo Word' },
];

export function formatNotifyDate(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}
