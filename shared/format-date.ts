export function formatDate(
  value: string | null,
  style: 'iso' | 'local' | 'report' = 'iso',
) {
  if (style === 'local' && value !== null) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('vi-VN');
  }
  if (!value) return style === 'report' ? '-' : '—';
  const [year, month, day] = value.split('-');
  if (style === 'iso' && (!year || !month || !day)) return '—';
  return `${day}/${month}/${year}`;
}
