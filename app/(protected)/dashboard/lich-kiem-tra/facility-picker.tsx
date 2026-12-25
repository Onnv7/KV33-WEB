'use client';

import { Building2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { inspectionService } from '@/lib/features/inspection/inspection.service';
import DropList from '@/components/ui/drop-list';
import { FieldTitleForm } from '@/components/ui/field-title-form';
import type { FacilityItemType } from '@/lib/features/facility/types/facility-response.types';
import type {
  InspectionFacility,
  RegistrationBatch,
} from '@/lib/features/inspection/inspection.types';
import { formatFacilityAddress } from '@/lib/features/inspection/facility-address';
import { FacilitySummary } from './facility-summary';

const PAGE_SIZE = 10;
const secondaryButton =
  'border-border text-muted-foreground hover:bg-muted rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-50';

type LookupResult = { facilityList: FacilityItemType[]; totalPages: number };
type LookupState =
  | { key: string; result: LookupResult; failed: false }
  | { key: string; result?: undefined; failed: true };

type FacilityPickerProps = {
  batch: RegistrationBatch | null;
  isAdmin: boolean;
  accountId: string;
  disabled: boolean;
  isReported: boolean;
  facilityId: string;
  selectedFacility?: FacilityItemType;
  initialFacility?: InspectionFacility;
  onSelect: (facility: FacilityItemType) => void;
};

export function FacilityPicker({
  batch,
  isAdmin,
  accountId,
  disabled,
  isReported,
  facilityId,
  selectedFacility,
  initialFacility,
  onSelect,
}: FacilityPickerProps) {
  const batchId = batch?.id ?? null;
  const canPick = batchId !== null && !!accountId && !isReported;
  const [lookup, setLookup] = useState({ keyword: '', page: 1, attempt: 0 });
  const [lookupState, setLookupState] = useState<LookupState>();

  const lookupKey =
    canPick && batchId
      ? `${batchId}::${isAdmin}::${accountId}::${lookup.keyword.trim()}::${lookup.page}::${lookup.attempt}`
      : null;

  useEffect(() => {
    if (!lookupKey || !batchId) return;
    let active = true;
    const params = {
      batchId,
      page: lookup.page,
      pageSize: PAGE_SIZE,
      key: lookup.keyword.trim(),
    };
    const timer = setTimeout(() => {
      inspectionService
        .listFacilities(params, accountId)
        .then((data) => {
          if (active) {
            setLookupState({ key: lookupKey, result: data, failed: false });
          }
        })
        .catch(() => {
          if (active) {
            setLookupState({ key: lookupKey, failed: true });
          }
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [accountId, batchId, isAdmin, lookup.keyword, lookup.page, lookupKey]);

  const currentLookup =
    lookupKey !== null && lookupState?.key === lookupKey
      ? lookupState
      : undefined;
  const result = currentLookup?.result;
  const failed = Boolean(currentLookup?.failed);
  const label =
    selectedFacility?.name ??
    (facilityId === initialFacility?.id ? initialFacility.name : undefined);

  function loadFacilities(keyword: string, page = 1) {
    setLookup((current) => ({ ...current, keyword, page }));
  }

  return (
    <div className="space-y-2">
      <FieldTitleForm
        label="Cơ sở kiểm tra"
        htmlFor="inspection-facility"
        required
      >
        <DropList
          id="inspection-facility"
          disabled={disabled || !canPick}
          value={facilityId}
          selectedLabel={label}
          placeholder={
            accountId ? 'Chọn cơ sở trong đợt hiện tại' : 'Chọn cán bộ trước'
          }
          options={(result?.facilityList ?? []).map((facility) => ({
            value: facility.id,
            label: [facility.name, facility.pc07RecordCode]
              .filter(Boolean)
              .join(' · '),
          }))}
          onChange={(nextId) => {
            const picked = result?.facilityList.find(
              (item) => item.id === nextId,
            );
            if (picked) onSelect(picked);
          }}
          remoteSearch={
            canPick
              ? {
                  placeholder: 'Tìm theo tên cơ sở hoặc mã PC07',
                  onChange: (kw) => loadFacilities(kw, 1),
                  message: failed
                    ? 'Không thể tải danh sách cơ sở.'
                    : result
                      ? 'Không tìm thấy cơ sở phù hợp.'
                      : 'Đang tải cơ sở…',
                  footer: failed ? (
                    <div className="flex justify-end px-1 pb-1">
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() =>
                          setLookup((c) => ({ ...c, attempt: c.attempt + 1 }))
                        }
                      >
                        Thử lại
                      </button>
                    </div>
                  ) : result && result.totalPages > 1 ? (
                    <div className="border-border flex items-center justify-between gap-2 border-t px-1 pt-1.5 text-xs">
                      <button
                        type="button"
                        className={secondaryButton}
                        disabled={lookup.page <= 1}
                        onClick={() =>
                          loadFacilities(lookup.keyword, lookup.page - 1)
                        }
                      >
                        Trước
                      </button>
                      <span className="text-muted-foreground">
                        {lookup.page}/{result.totalPages}
                      </span>
                      <button
                        type="button"
                        className={secondaryButton}
                        disabled={lookup.page >= result.totalPages}
                        onClick={() =>
                          loadFacilities(lookup.keyword, lookup.page + 1)
                        }
                      >
                        Sau
                      </button>
                    </div>
                  ) : undefined,
                }
              : undefined
          }
        />
      </FieldTitleForm>

      {batch ? (
        <p className="text-muted-foreground text-xs">
          Đợt đang mở · {batch.name}
          {!isAdmin && ' (chỉ hiển thị cơ sở do bạn quản lý)'}
        </p>
      ) : (
        !isReported && (
          <p className="text-xs text-amber-700">
            Không có đợt đang mở để tìm và đổi cơ sở.
          </p>
        )
      )}

      {selectedFacility ? (
        <FacilitySummary facility={selectedFacility} />
      ) : (
        initialFacility && (
          <div className="border-border bg-muted rounded-lg border p-3 text-sm">
            <p className="text-foreground flex items-center gap-2 font-semibold">
              <Building2
                size={16}
                className="text-primary shrink-0"
                aria-hidden
              />
              <span className="wrap-anywhere">{initialFacility.name}</span>
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {formatFacilityAddress(initialFacility) || '—'}
            </p>
          </div>
        )
      )}
    </div>
  );
}
