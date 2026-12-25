import type { LastUpdate } from '@/shared/types/last-update';

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function LastUpdateInfo({
  value,
  inline = false,
}: {
  value?: LastUpdate;
  inline?: boolean;
}) {
  if (!value?.by)
    return <span className="text-muted-foreground">Chưa ghi nhận</span>;
  return (
    <span
      className={inline ? 'inline-flex flex-wrap gap-x-2' : 'flex flex-col'}
    >
      <span>{value.by}</span>
      <time
        dateTime={value.at}
        className="text-muted-foreground text-xs whitespace-nowrap tabular-nums"
      >
        {formatter.format(new Date(value.at)).replace(',', '')}
      </time>
    </span>
  );
}
