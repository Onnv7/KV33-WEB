import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '@/features/auth/context/use-auth';
import { useWardOptions, wardChoices } from '@/features/facility/wards';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import { inspectionService } from '@/features/inspection/inspection.service';
import { formatFacilityAddress } from '@/features/inspection/facility-address';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { CustomValueGroups } from '@/features/table-column/components/custom-value-sections';
import {
  customDraft,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { Modal } from '@/shared/ui/modal';
import DropList from '@/shared/ui/drop-list';
import { AppError } from '@/shared/errors/app-error';
import { inputClass } from '@/shared/ui/form-classes';
import { useDailyReport } from '../context/daily-report-context';
import { outreachApi } from '../outreach.api';
import type { OfficerResource } from './report-controls';
import type { Outreach } from '../types/outreach.types';
import { primaryButton, secondaryButton } from './report-controls';

export function OutreachFormModal({
  target,
  disabled,
  onClose,
  onSaved,
  officers,
}: {
  target?: Outreach;
  disabled: boolean;
  onClose: () => void;
  onSaved: () => void;
  officers?: OfficerResource;
}) {
  const { isAdmin, accountId } = useDailyReport();
  const { user } = useAuth();
  const layout = useTableLayout('outreach');
  const [day, setDay] = useState(target?.day ?? todayInVietnam());
  const [officerId, setOfficerId] = useState(target?.officerId ?? accountId);
  const [name, setName] = useState(target?.organisationName ?? '');
  const [facilityId, setFacilityId] = useState<string | null>(
    target?.facilityId ?? null,
  );
  const [ward, setWard] = useState(target?.ward ?? '');
  const wardOptions = wardChoices(useWardOptions(), ward);
  const [draft, setDraft] = useState<CustomDraft>({});
  const [batchId, setBatchId] = useState<string>();
  const [results, setResults] = useState<FacilityItemType[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const addressEdited = useRef(false);
  const address = layout.data?.find(
    (column) => column.role === 'outreachAddress',
  );
  const values = {
    ...customDraft(layout.data ?? [], target?.customValues),
    ...draft,
  };
  const [initial] = useState({ day, officerId, name, facilityId, ward });
  const baseValues = customDraft(layout.data ?? [], target?.customValues);
  const guard = useDirtyClose(
    day !== initial.day ||
      officerId !== initial.officerId ||
      name !== initial.name ||
      facilityId !== initial.facilityId ||
      ward !== initial.ward ||
      JSON.stringify(values) !== JSON.stringify(baseValues),
    onClose,
  );
  useEffect(() => {
    let active = true;
    inspectionService
      .getRegistrationBatch()
      .then((batch) => {
        if (active) setBatchId(batch?.id);
      })
      .catch(() => {
        if (active) setError('Không tải được đợt cơ sở.');
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!batchId || !open || !name.trim()) return;
    let active = true;
    const timer = setTimeout(() => {
      inspectionService
        .listFacilities(
          { batchId, page: 1, pageSize: 10, key: name.trim() },
          isAdmin ? undefined : accountId,
        )
        .then((data) => {
          if (active) setResults(data.facilityList);
        })
        .catch(() => {
          if (active) setError('Không tải được danh sách cơ sở.');
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [batchId, open, name, isAdmin, accountId]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || disabled || !layout.data || layout.error) return;
    if (!name.trim()) {
      setError('Vui lòng nhập tên cơ sở / đơn vị.');
      return;
    }
    const parsed = parseCustomDraft(layout.data, values);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setError('');
    setBusy(true);
    try {
      await outreachApi.save(
        {
          day,
          ...(isAdmin ? { officerId } : {}),
          facilityId,
          organisationName: name.trim(),
          ward: ward || null,
          customValues: parsed.values,
        },
        target?.id,
      );
      onSaved();
    } catch (error) {
      setError(
        error instanceof AppError
          ? error.message
          : 'Không lưu được dữ liệu tuyên truyền.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Modal
        open
        title={target ? 'Sửa tuyên truyền' : 'Thêm tuyên truyền'}
        maxWidth="max-w-4xl"
        fitContent
        onClose={() => {
          if (!busy) guard.close();
        }}
      >
        <form onSubmit={submit} className="space-y-4 text-sm">
          <label className="block">
            Cán bộ thực hiện{' '}
            {isAdmin ? (
              <DropList
                value={officerId}
                options={(officers?.data ?? []).map(({ id, fullName }) => ({
                  value: id,
                  label: fullName,
                }))}
                onChange={setOfficerId}
              />
            ) : (
              <input
                className={inputClass(false)}
                readOnly
                value={`${user?.lastName ?? ''} ${user?.firstName ?? ''}`.trim()}
              />
            )}
          </label>
          <label className="block">
            Ngày
            <input
              className={inputClass(false)}
              type="date"
              value={day}
              max={todayInVietnam()}
              readOnly={!isAdmin}
              onChange={(event) => setDay(event.target.value)}
              required
            />
          </label>
          <div>
            <label htmlFor="outreach-name">Tên cơ sở / đơn vị</label>
            <input
              id="outreach-name"
              role="combobox"
              aria-expanded={open && !!name.trim()}
              aria-controls="outreach-options"
              aria-autocomplete="list"
              className={inputClass(false)}
              value={name}
              required
              autoComplete="off"
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setOpen(false);
                if (event.key === 'ArrowDown' && open) {
                  event.preventDefault();
                  document
                    .querySelector<HTMLButtonElement>(
                      '#outreach-options button',
                    )
                    ?.focus();
                }
              }}
              onChange={(event) => {
                setName(event.target.value);
                setFacilityId(null);
                setResults([]);
                setOpen(true);
              }}
            />
            {open && name.trim() && (
              <div
                id="outreach-options"
                role="listbox"
                onKeyDown={(event) => {
                  const options = Array.from(
                    event.currentTarget.querySelectorAll<HTMLButtonElement>(
                      'button',
                    ),
                  );
                  const index = options.indexOf(
                    document.activeElement as HTMLButtonElement,
                  );
                  if (event.key === 'Escape') {
                    document.getElementById('outreach-name')?.focus();
                    setOpen(false);
                  } else if (
                    event.key === 'ArrowDown' ||
                    event.key === 'ArrowUp'
                  ) {
                    event.preventDefault();
                    options[
                      (index +
                        (event.key === 'ArrowDown' ? 1 : -1) +
                        options.length) %
                        options.length
                    ]?.focus();
                  }
                }}
                className="border-border bg-card rounded-lg border p-2"
              >
                <button
                  role="option"
                  aria-selected={false}
                  type="button"
                  className="block w-full p-2 text-left"
                  onClick={() => {
                    setFacilityId(null);
                    setOpen(false);
                  }}
                >
                  Dùng tên nhập tay: {name}
                </button>
                {results.map((facility) => (
                  <button
                    key={facility.id}
                    role="option"
                    aria-selected={facilityId === facility.id}
                    type="button"
                    className="hover:bg-muted block w-full p-2 text-left"
                    onClick={() => {
                      setFacilityId(facility.id);
                      setName(facility.name);
                      setWard(facility.ward ?? '');
                      if (
                        address &&
                        !addressEdited.current &&
                        !target?.customValues?.[address.id]
                      )
                        setDraft((current) => ({
                          ...current,
                          [address.id]: formatFacilityAddress(facility),
                        }));
                      setOpen(false);
                    }}
                  >
                    <strong>{facility.name}</strong>
                    <span className="text-muted-foreground block">
                      {formatFacilityAddress(facility)}
                    </span>
                  </button>
                ))}
              </div>
            )}
            {facilityId && (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => setFacilityId(null)}
              >
                Bỏ liên kết
              </button>
            )}
          </div>
          <label className="block">
            Phường
            <DropList
              value={ward}
              options={[{ value: '', label: 'Không chọn' }, ...wardOptions]}
              onChange={setWard}
            />
          </label>
          {layout.data && (
            <CustomValueGroups
              table="outreach"
              columns={layout.data}
              draft={values}
              onChange={(next) => {
                if (address && next[address.id] !== values[address.id])
                  addressEdited.current = true;
                setDraft(next);
              }}
              disabled={busy || disabled}
            />
          )}
          {(layout.error || error) && (
            <p role="alert" className="text-destructive">
              {error || 'Không tải được các cột tuyên truyền.'}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              onClick={guard.close}
            >
              Hủy
            </button>
            <button
              type="submit"
              className={primaryButton}
              disabled={busy || disabled || !layout.data || !!layout.error}
            >
              {busy ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
