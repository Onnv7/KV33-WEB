import { facilityStatusTone } from '@/shared/constants/enum.constant';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { customValueText } from '../custom-values';
import { mapsUrl } from '../location';
import type { CustomValue, TableColumn } from '../types/table-column.types';

const optionTones: BadgeTone[] = [
  'sky',
  'emerald',
  'amber',
  'violet',
  'red',
  'cyan',
  'indigo',
  'neutral',
];

export function optionTone(column: TableColumn, optionId: string): BadgeTone {
  const index = column.options.findIndex(({ id }) => id === optionId);
  return optionTones[Math.max(index, 0) % optionTones.length];
}

export function CustomValueView({
  column,
  value,
}: {
  column: TableColumn;
  value: CustomValue | undefined;
}) {
  const text = customValueText(column, value);
  if (!text) return '—';
  if (column.role === 'facilityStatus' && typeof value === 'string')
    return <Badge tone={facilityStatusTone(value)}>{text}</Badge>;
  if (column.type === 'ENUM' && typeof value === 'string')
    return <Badge tone={optionTone(column, value)}>{text}</Badge>;
  if (column.type === 'BOOLEAN')
    return <Badge tone={value ? 'emerald' : 'neutral'}>{text}</Badge>;
  const href =
    column.type === 'URL'
      ? text
      : column.type === 'LOCATION'
        ? mapsUrl(text)
        : column.type === 'EMAIL'
          ? `mailto:${text}`
          : column.type === 'PHONE'
            ? `tel:${text.replace(/[ .-]/g, '')}`
            : null;
  if (href)
    return (
      <a
        href={href}
        target={
          column.type === 'URL' || column.type === 'LOCATION'
            ? '_blank'
            : undefined
        }
        rel="noopener noreferrer"
        className="text-primary hover:underline"
        onClick={(event) => event.stopPropagation()}
      >
        {text}
      </a>
    );
  return text;
}
