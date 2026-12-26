'use client';

import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { useAuth } from '@/features/auth/context/use-auth';
import { Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { FacilityHeader, FacilityQuickOverview } from './view-facility-summary';
import {
  FacilityInformationSection,
  FacilityCommandCenterSection,
  FacilityAddressSection,
} from './view-facility-information-sections';
import {
  FacilityAppendixSection,
  FacilityIndustrySection,
  FacilityScaleSection,
} from './view-facility-classification-sections';
import LoadingOverlay from '@/shared/ui/loading-overlay';
import { Modal } from '@/shared/ui/modal';
import {
  Role,
  facilityAppendixMap,
  facilityAppendixTones,
  facilityStatusTones,
  facilityRecordStatusTones,
  ownerTypeTones,
  approvalStatusTones,
  facilityStatusMap,
  facilityRecordStatusMap,
  ownerTypeMap,
  approvalStatusMap,
} from '@/shared/constants/enum.constant';
import { facilityService } from '@/features/facility/facility.service';
import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';
import { useToast } from '@/shared/toast/use-toast';
import { editableColumns } from '@/features/table-column/custom-values';
import { CustomValueView } from '@/features/table-column/components/custom-value';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';

interface ViewFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilityId: string;
  batchId: string;
}

function enumBadge<T extends string>(
  labels: Record<T, string>,
  tones: Record<T, BadgeTone>,
  value?: T | null,
) {
  return value ? (
    <Badge tone={tones[value]}>{labels[value] ?? value}</Badge>
  ) : (
    'Chưa cập nhật'
  );
}

export function ViewFacilityModal({
  open,
  onClose,
  facilityId,
  batchId,
}: ViewFacilityModalProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === Role.ADMIN;
  const { warning } = useToast();
  const layout = useTableLayout('facility');
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const [facility, setFacility] = useState<Awaited<
    ReturnType<typeof facilityService.getFacility>
  > | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { fieldOptions } = useAppData();
  const selectedFieldId = facility?.fieldId ?? '';
  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );

  useEffect(() => {
    if (!open || !facilityId) return;

    let isMounted = true;

    const fetchFacility = async () => {
      try {
        setIsLoading(true);
        setFacility(null);

        const result = await facilityService.getFacility(facilityId, batchId);

        if (!isMounted) return;

        if (!result) {
          warning({
            title: 'Xem thông tin cơ sở',
            message: 'Không tìm thấy thông tin cơ sở.',
          });
          return;
        }

        setFacility(result);
      } catch {
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchFacility();

    return () => {
      isMounted = false;
    };
  }, [open, facilityId, batchId, warning]);

  const fieldName =
    fieldOptions.find((item) => item.value === facility?.fieldId)?.label ??
    'Chưa cập nhật';
  const industryName =
    industryOptions.find((item) => item.value === facility?.industryId)
      ?.label ?? 'Chưa cập nhật';
  const appendixLabels =
    facility?.facilityAppendixList?.map((item) => (
      <Badge key={item} tone={facilityAppendixTones[item]}>
        {facilityAppendixMap[item] ?? item}
      </Badge>
    )) ?? [];
  const address = [facility?.streetName, facility?.neighborhood, facility?.ward]
    .filter(Boolean)
    .join(', ');
  const statusLabel = enumBadge(
    facilityRecordStatusMap,
    facilityRecordStatusTones,
    facility?.facilityRecordStatus,
  );
  const facilityStatusLabel = enumBadge(
    facilityStatusMap,
    facilityStatusTones,
    facility?.facilityStatus,
  );
  const ownerLabel = enumBadge(
    ownerTypeMap,
    ownerTypeTones,
    facility?.ownerType,
  );
  const approvalLabel = enumBadge(
    approvalStatusMap,
    approvalStatusTones,
    facility?.fireSafetyApprovalStatus,
  );

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Thông tin chi tiết cơ sở"
        maxWidth="max-w-5xl"
      >
        <div className="relative space-y-5">
          {!isLoading && facility && (
            <>
              <FacilityHeader
                facility={facility}
                statusLabel={statusLabel}
                address={address}
              />
              <FacilityQuickOverview facility={facility} />
              <FacilityInformationSection
                facility={facility}
                ownerLabel={ownerLabel}
                statusLabel={statusLabel}
                facilityStatusLabel={facilityStatusLabel}
              />
              <FacilityCommandCenterSection facility={facility} />
              <FacilityAddressSection facility={facility} address={address} />
              <FacilityAppendixSection
                appendixLabels={appendixLabels}
                approvalLabel={approvalLabel}
              />
              <FacilityIndustrySection
                fieldName={fieldName}
                industryName={industryName}
              />
              <FacilityScaleSection facility={facility} />
              {customColumns.length > 0 && (
                <section className="border-border bg-card rounded-2xl border p-4 shadow-sm sm:p-5">
                  <h3 className="text-foreground mb-4 text-sm font-semibold">
                    Thông tin bổ sung
                  </h3>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {customColumns.map((column) => (
                      <div key={column.id} className="space-y-1">
                        <dt className="text-muted-foreground text-xs font-medium">
                          {column.label}
                        </dt>
                        <dd className="text-foreground text-sm wrap-anywhere whitespace-pre-wrap">
                          <CustomValueView
                            column={column}
                            value={facility.customValues?.[column.id]}
                          />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              {isAdmin && (
                <p className="text-muted-foreground text-xs">
                  Cập nhật cuối ·{' '}
                  <LastUpdateInfo inline value={facility.lastUpdate} />
                </p>
              )}
            </>
          )}

          {!isLoading && !facility && (
            <div className="border-border flex flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-14 text-center">
              <div className="bg-muted mb-3 flex size-14 items-center justify-center rounded-2xl">
                <Building2 size={26} className="text-muted-foreground" />
              </div>

              <p className="text-foreground text-sm font-semibold">
                Chưa có dữ liệu cơ sở
              </p>

              <p className="text-muted-foreground mt-1 text-xs">
                Không thể hiển thị thông tin cơ sở được yêu cầu.
              </p>
            </div>
          )}

          <div className="border-border bg-card/95 sticky bottom-0 -mx-1 flex justify-end border-t px-1 pt-4 pb-1 backdrop-blur">
            <button
              type="button"
              onClick={onClose}
              className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition"
            >
              Đóng
            </button>
          </div>
        </div>
      </Modal>

      <LoadingOverlay
        isLoading={open && isLoading}
        text="Đang tải thông tin cơ sở..."
      />
    </>
  );
}
