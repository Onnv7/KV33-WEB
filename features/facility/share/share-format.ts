import { RouteConstant } from '@/shared/constants/route.constant';

const pad = (value: number) => String(value).padStart(2, '0');

export function formatShareTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${pad(date.getHours())}:${pad(date.getMinutes())} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatShareExpiry(expiresAt: string | null) {
  return expiresAt ? `Hết hạn lúc ${formatShareTime(expiresAt)}` : 'Vĩnh viễn';
}

export function shareUrl(token: string) {
  return `${window.location.origin}${RouteConstant.share.route}/${token}`;
}

export function qrFileName(facilityName: string) {
  const slug = facilityName
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'co-so'}-qr.png`;
}
