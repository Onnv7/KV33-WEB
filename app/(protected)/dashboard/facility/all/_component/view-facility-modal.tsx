'use client';

import { LastUpdateInfo } from '@/components/ui/last-update';
import { useAuth } from '@/lib/hooks/useContext/auth/use-auth';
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
import LoadingOverlay from '../../../../../../components/ui/loading-overlay';
import { Modal } from '../../../../../../components/ui/modal';
import {
  Role,
  facilityAppendixMap,
  facilityStatusMap,
  facilityRecordStatusMap,
  ownerTypeMap,
  approvalStatusMap,
} from '../../../../../../lib/constant/enum.constant';
import { facilityService } from '../../../../../../lib/features/facility/facility.service';
import {
  useAppData,
  useIndustryOptions,
} from '../../../../../../lib/hooks/useContext/app-data/app-data-provider';
import { useToast } from '../../../../../../lib/hooks/useContext/toast/use-toast';

// ======================================================
// TYPES
// ======================================================

interface ViewFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilityId: string;
  batchId: string;
}

const enumLabel = (map: Record<string, string>, value?: string | null) => {
  if (!value) return 'Chưa cập nhật';
  return map[value] ?? value;
};

// ======================================================
// COMPONENT
// ======================================================

export function ViewFacilityModal({
  open,
  onClose,
  facilityId,
  batchId,
}: ViewFacilityModalProps) {
  const { user } = useAuth();
  const isAdmin = user?.roles.includes(Role.ADMIN);
  const { warning } = useToast();

  const [facility, setFacility] = useState<
    Awaited<ReturnType<typeof facilityService.getFacility>> | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);

  const { fieldOptions } = useAppData();

  const selectedFieldId = facility?.fieldId ?? '';

  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );

  // ======================================================
  // LOAD FACILITY
  // ======================================================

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
        // axiosAuth đã hiển thị lỗi.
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

  // ======================================================
  // DISPLAY DATA
  // ======================================================

  const fieldName =
    fieldOptions.find((item) => item.value === facility?.fieldId)?.label ??
    'Chưa cập nhật';

  const industryName =
    industryOptions.find((item) => item.value === facility?.industryId)
      ?.label ?? 'Chưa cập nhật';

  const appendixLabels = (facility?.facilityAppendixList ?? []).map((item) => {
    const labels: Record<string, string> = facilityAppendixMap;
    return labels[item] ?? item;
  });

  const address = [facility?.streetName, facility?.neighborhood, facility?.ward]
    .filter(Boolean)
    .join(', ');

  const statusLabel = enumLabel(
    facilityRecordStatusMap,
    facility?.facilityRecordStatus,
  );

  const facilityStatusLabel = enumLabel(
    facilityStatusMap,
    facility?.facilityStatus,
  );

  const ownerLabel = enumLabel(ownerTypeMap, facility?.ownerType);

  const approvalLabel = enumLabel(
    approvalStatusMap,
    facility?.fireSafetyApprovalStatus,
  );

  // ======================================================
  // RENDER
  // ======================================================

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
              {isAdmin && (
                <p className="text-muted-foreground text-xs">
                  Cập nhật cuối · <LastUpdateInfo inline value={facility.lastUpdate} />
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

          {/* FOOTER */}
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
