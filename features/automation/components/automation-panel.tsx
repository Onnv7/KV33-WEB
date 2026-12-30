'use client';

import { useId } from 'react';
import Link from 'next/link';
import { LogOut, RotateCcw } from 'lucide-react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import { formatNotifyDate } from '@/features/notify/notify.constants';
import { Role, roleLabels } from '@/shared/constants/enum.constant';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import { MultiSelect } from '@/shared/ui/multi-select';
import {
  cardNames,
  maxDelayMinutes,
  recipients,
  weekdayLabels,
  weekdayOrder,
} from '../automation-graph';
import type {
  AutomationNode,
  AutomationRun,
  LinkedAccount,
  Timing,
} from '../automation.types';
import { cardLinks, RunBadge } from './automation-card';

const roleOptions = Object.values(Role).map((value) => ({
  value,
  label: roleLabels[value],
}));

export function AutomationPanel({
  card,
  parent,
  run,
  today,
  accounts,
  error,
  dirty,
  busy,
  onChange,
  onFixed,
  onRemove,
  onRerun,
}: {
  card: AutomationNode;
  parent?: AutomationNode;
  run?: AutomationRun;
  today: string;
  accounts: LinkedAccount[];
  error?: string;
  dirty: boolean;
  busy: boolean;
  onChange: (patch: Partial<AutomationNode>) => void;
  onFixed: () => void;
  onRemove: () => void;
  onRerun: () => void;
}) {
  const id = useId();
  const { timing } = card;
  const { roles, accountIds } = recipients(card);
  const setTiming = (value: Timing) => onChange({ timing: value });
  const accountOptions = [
    ...accounts.map(({ accountId, name, role }) => ({
      value: accountId,
      label: `${name} (${roleLabels[role]})`,
    })),
    ...accountIds
      .filter((value) => !accounts.some((item) => item.accountId === value))
      .map((value) => ({ value, label: 'Tài khoản đã hủy liên kết' })),
  ];
  const canRerun =
    run?.day === today && (run.status === 'error' || run.status === 'skipped');
  return (
    <div className="space-y-4 text-sm">
      <h2 className="text-base font-semibold">{cardNames[card.type]}</h2>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className={choiceClass}
            checked={card.enabled}
            onChange={(event) => onChange({ enabled: event.target.checked })}
          />
          Bật
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className={choiceClass}
            checked={card.runOnFailure}
            onChange={(event) =>
              onChange({ runOnFailure: event.target.checked })
            }
          />
          Chạy kể cả khi bước trước lỗi
        </label>
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-medium">Giờ chạy</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name={`${id}-mode`}
            className={choiceClass}
            checked={timing.mode === 'fixed'}
            onChange={onFixed}
          />
          Giờ cụ thể
        </label>
        {card.chainId !== null && (
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={`${id}-mode`}
              className={choiceClass}
              checked={timing.mode === 'after'}
              disabled={timing.mode !== 'after'}
              readOnly
            />
            Theo thẻ trước
          </label>
        )}
        {timing.mode === 'fixed' ? (
          <>
            {card.chainId !== null && (
              <p className="text-muted-foreground text-xs">
                Muốn chạy theo thẻ khác, hãy kéo mũi tên từ thẻ đó tới thẻ này.
              </p>
            )}
            <input
              type="time"
              aria-label="Giờ chạy"
              className={inputClass()}
              value={timing.time}
              onChange={(event) =>
                setTiming({ ...timing, time: event.target.value })
              }
            />
            <div className="flex flex-wrap gap-1">
              {weekdayOrder.map((day) => {
                const active = timing.weekdays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setTiming({
                        ...timing,
                        weekdays: active
                          ? timing.weekdays.filter((item) => item !== day)
                          : [...timing.weekdays, day],
                      })
                    }
                    className={`h-8 min-w-9 rounded-lg border px-2 text-xs font-medium transition ${
                      active
                        ? 'border-primary bg-primary text-white'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    {weekdayLabels[day]}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p>
              Sau thẻ:{' '}
              <strong>{parent ? cardNames[parent.type] : 'đã xóa'}</strong>
            </p>
            <label htmlFor={`${id}-delay`} className="block">
              Số phút chờ
            </label>
            <input
              id={`${id}-delay`}
              type="number"
              min={0}
              max={maxDelayMinutes}
              className={inputClass()}
              value={
                Number.isNaN(timing.delayMinutes) ? '' : timing.delayMinutes
              }
              onChange={(event) =>
                setTiming({
                  ...timing,
                  delayMinutes:
                    event.target.value === ''
                      ? Number.NaN
                      : Number(event.target.value),
                })
              }
            />
          </>
        )}
      </fieldset>
      {card.type === 'zalo_word_link' && (
        <div className="space-y-2">
          <p className="font-medium">Người nhận</p>
          <label htmlFor={`${id}-roles`} className="block">
            Theo vai trò
          </label>
          <MultiSelect
            id={`${id}-roles`}
            options={roleOptions}
            value={roles}
            placeholder="Không chọn vai trò"
            onChange={(value) =>
              onChange({ config: { roles: value, accountIds } })
            }
          />
          <label htmlFor={`${id}-accounts`} className="block">
            Tài khoản đã liên kết
          </label>
          <MultiSelect
            id={`${id}-accounts`}
            options={accountOptions}
            value={accountIds}
            placeholder="Không chọn tài khoản"
            onChange={(value) =>
              onChange({ config: { roles, accountIds: value } })
            }
          />
        </div>
      )}
      <div className="border-border space-y-2 border-t pt-3">
        <p className="font-medium">Lần chạy gần nhất</p>
        <div className="flex flex-wrap items-center gap-2">
          <RunBadge run={run} today={today} />
          {run && (
            <span className="text-muted-foreground text-xs">
              {formatNotifyDate(run.finishedAt ?? run.startedAt)}
            </span>
          )}
        </div>
        {run?.error && (
          <p className="text-destructive text-xs wrap-anywhere">{run.error}</p>
        )}
        {canRerun && (
          <>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy || dirty}
              onClick={onRerun}
            >
              <RotateCcw size={16} />
              Chạy lại từ thẻ này
            </button>
            {dirty && (
              <p className="text-muted-foreground text-xs">
                Lưu thay đổi trước khi chạy lại.
              </p>
            )}
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={cardLinks[card.type]} className={secondaryButton}>
          Cấu hình
        </Link>
        {card.chainId !== null && (
          <button type="button" className={secondaryButton} onClick={onRemove}>
            <LogOut size={16} />
            Đưa ra khỏi chuỗi
          </button>
        )}
      </div>
    </div>
  );
}
