'use client';

import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { useAuth } from '@/features/auth/context/use-auth';
import { Building2, ListPlus, Share2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { FacilityHeader } from './view-facility-summary';
import {
  FacilityInformationSection,
  FacilityAddressSection,
} from './view-facility-information-sections';
import { FacilityIndustrySection } from './view-facility-classification-sections';
import { InfoItem, SectionCard } from './view-facility-presentation';
import LoadingOverlay from '@/shared/ui/loading-overlay';
import { Modal } from '@/shared/ui/modal';
import {
  Role,
  facilityRecordStatusTones,
  facilityRecordStatusMap,
} from '@/shared/constants/enum.constant';
import { facilityService } from '@/features/facility/facility.service';
import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';
import { useToast } from '@/shared/toast/use-toast';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import { useColumnSections } from '@/features/table-column/hooks/use-column-sections';
import { CustomValueView } from '@/features/table-column/components/custom-value';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { FacilityPlansSection } from '../../plans/facility-plans-section';
import { FacilityShareModal } from '../../share/facility-share-modal';
import { CopyFacilityLinkButton } from '../copy-facility-link-button';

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
  const [shareOpen, setShareOpen] = useState(false);
  const layout = useTableLayout('facility');
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const { sections } = useColumnSections('facility', customColumns);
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
  const address = [facility?.streetName, facility?.neighborhood, facility?.ward]
    .filter(Boolean)
    .join(', ');
  const statusLabel = enumBadge(
    facilityRecordStatusMap,
    facilityRecordStatusTones,
    facility?.facilityRecordStatus,
  );
  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Thông tin chi tiết cơ sở"
        maxWidth="max-w-5xl"
        closeOnEscape={!shareOpen}
      >
        <div className="relative space-y-5">
          {!isLoading && facility && (
            <>
              <FacilityHeader
                facility={facility}
                statusLabel={statusLabel}
                address={address}
              />

              <FacilityInformationSection
                facility={facility}
                statusLabel={statusLabel}
              />

              <FacilityAddressSection facility={facility} address={address} />
              <FacilityIndustrySection
                fieldName={fieldName}
                industryName={industryName}
              />

              {open && facilityId && (
                <FacilityPlansSection
                  key={facilityId}
                  batchId={batchId}
                  facilityId={facilityId}
                  mode="view"
                />
              )}

              {sections.map((section) => (
                <SectionCard
                  key={section.id}
                  title={section.title}
                  icon={ListPlus}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {section.columns.map((column) => {
                      const value = facility.customValues?.[column.id];
                      return (
                        <InfoItem
                          key={column.id}
                          label={column.label}
                          className={
                            column.type === 'LONG_TEXT' ? 'sm:col-span-2' : ''
                          }
                          value={
                            customValueText(column, value) && (
                              <span className="whitespace-pre-wrap">
                                <CustomValueView
                                  column={column}
                                  value={value}
                                />
                              </span>
                            )
                          }
                        />
                      );
                    })}
                  </div>
                </SectionCard>
              ))}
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

          <div className="border-border bg-card sticky -bottom-5 z-10 -mx-5 -mb-5 flex justify-end gap-2 border-t px-5 py-4">
            {!isLoading && facility && (
              <CopyFacilityLinkButton
                facilityId={facilityId}
                className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition"
              />
            )}
            {!isLoading && facility && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition"
              >
                <Share2 size={16} />
                Chia sẻ
              </button>
            )}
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

      {open && shareOpen && facility && facilityId && (
        <FacilityShareModal
          facilityId={facilityId}
          facilityName={facility.name}
          batchId={batchId}
          onClose={() => setShareOpen(false)}
        />
      )}

      <LoadingOverlay
        isLoading={open && isLoading}
        text="Đang tải thông tin cơ sở..."
      />
    </>
  );
}
