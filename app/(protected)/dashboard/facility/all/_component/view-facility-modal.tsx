'use client';

import {
  Building2,
  MapPin,
  Building,
  Ruler,
  Layers3,
  ClipboardList,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Hash,
} from 'lucide-react';
import { useState, useEffect, Activity } from 'react';
import LoadingOverlay from '../../../../../../components/ui/loading-overlay';
import { Modal } from '../../../../../../components/ui/modal';
import {
  facilityAppendixMap,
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

interface FacilityData {
  name?: string;
  ownerType?: string;
  pc07RecordCode?: string;
  commandCenter: {
    code: string;
    isDbDeclared: boolean;
    isTransmissionCommitted: boolean;
    hasInstalledTransmission: boolean;
  };
  streetName?: string;
  neighborhood?: string;
  ward?: string;
  establishedYear?: number;
  status?: string;
  fireSafetyApprovalStatus?: string;
  facilityAppendixList?: string[];
  numberOfFloors?: number;
  totalArea?: number;
  volume?: number;
  fieldId?: string;
  industryId?: string;
}

// ======================================================
// HELPERS
// ======================================================

const enumLabel = (map: Record<string, string>, value?: string | null) => {
  if (!value) return 'Chưa cập nhật';
  return map[value] ?? value;
};

const formatNumber = (value?: number | null) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return 'Chưa cập nhật';
  }

  return Number(value).toLocaleString('vi-VN');
};

const InfoItem = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: React.ElementType;
}) => (
  <div className="border-border/70 bg-background hover:border-primary/30 hover:bg-primary/[0.02] min-w-0 rounded-xl border p-3.5 transition">
    <div className="mb-2 flex items-center gap-2">
      {Icon && <Icon size={15} className="text-muted-foreground shrink-0" />}
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
    </div>

    <div className="text-foreground text-sm leading-relaxed font-semibold break-words">
      {value !== undefined && value !== null && value !== ''
        ? value
        : 'Chưa cập nhật'}
    </div>
  </div>
);

const SectionCard = ({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <section className="border-border bg-card overflow-hidden rounded-2xl border">
    <div className="border-border/70 flex items-start gap-3 border-b px-4 py-4 sm:px-5">
      <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <h3 className="text-foreground text-sm font-bold">{title}</h3>
        {description && (
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>

    <div className="p-4 sm:p-5">{children}</div>
  </section>
);

// ======================================================
// COMPONENT
// ======================================================

export function ViewFacilityModal({
  open,
  onClose,
  facilityId,
  batchId,
}: ViewFacilityModalProps) {
  const { warning } = useToast();

  const [facility, setFacility] = useState<FacilityData | null>(null);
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

        setFacility(result as FacilityData);
      } catch (error) {
        console.error('Lỗi tải thông tin cơ sở:', error);

        if (isMounted) {
          warning({
            title: 'Xem thông tin cơ sở',
            message: 'Không thể tải thông tin cơ sở.',
          });
        }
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
  }, [open, facilityId, batchId]);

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
    return (facilityAppendixMap as Record<string, string>)[item] ?? item;
  });

  const address = [facility?.streetName, facility?.neighborhood, facility?.ward]
    .filter(Boolean)
    .join(', ');

  const statusLabel = enumLabel(
    facilityRecordStatusMap as Record<string, string>,
    facility?.status,
  );

  const ownerLabel = enumLabel(
    ownerTypeMap as Record<string, string>,
    facility?.ownerType,
  );

  const approvalLabel = enumLabel(
    approvalStatusMap as Record<string, string>,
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
              {/* HEADER */}
              <div className="border-primary/15 from-primary/[0.10] via-primary/[0.04] relative overflow-hidden rounded-2xl border bg-gradient-to-br to-transparent p-4 sm:p-5">
                <div className="bg-primary/[0.06] absolute -top-10 -right-8 size-40 rounded-full blur-2xl" />

                <div className="relative flex items-start gap-3 sm:gap-4">
                  <div className="bg-primary shadow-primary/20 flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg sm:size-14">
                    <Building2 size={25} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="border-primary/20 bg-primary/10 text-primary rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase">
                        Hồ sơ cơ sở
                      </span>

                      <span className="border-border bg-background/80 text-foreground rounded-full border px-2.5 py-1 text-xs font-semibold">
                        {statusLabel}
                      </span>
                    </div>

                    <h2 className="text-foreground text-lg leading-snug font-bold break-words sm:text-xl">
                      {facility.name || 'Chưa có tên cơ sở'}
                    </h2>

                    <div className="text-muted-foreground mt-2 flex items-start gap-1.5 text-xs leading-relaxed">
                      <MapPin size={14} className="mt-0.5 shrink-0" />
                      <span>{address || 'Chưa cập nhật địa chỉ'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* QUICK OVERVIEW */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="border-border bg-card rounded-2xl border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs font-medium">
                      Số tầng
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                      <Building size={17} />
                    </div>
                  </div>
                  <p className="text-foreground text-2xl font-bold tabular-nums">
                    {formatNumber(facility.numberOfFloors)}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">Tầng</p>
                </div>

                <div className="border-border bg-card rounded-2xl border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs font-medium">
                      Tổng diện tích
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                      <Ruler size={17} />
                    </div>
                  </div>
                  <p className="text-foreground text-2xl font-bold tabular-nums">
                    {formatNumber(facility.totalArea)}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">m²</p>
                </div>

                <div className="border-border bg-card rounded-2xl border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs font-medium">
                      Thể tích
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600">
                      <Layers3 size={17} />
                    </div>
                  </div>
                  <p className="text-foreground text-2xl font-bold tabular-nums">
                    {formatNumber(facility.volume)}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">m³</p>
                </div>
              </div>

              {/* FACILITY INFORMATION */}
              <SectionCard
                title="Thông tin cơ sở"
                description="Thông tin định danh và quản lý hồ sơ cơ sở."
                icon={ClipboardList}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Tên cơ sở"
                    value={facility.name}
                    icon={Building2}
                  />

                  <InfoItem
                    label="Loại chủ sở hữu"
                    value={ownerLabel}
                    icon={BriefcaseBusiness}
                  />

                  <InfoItem
                    label="Trạng thái hồ sơ"
                    value={statusLabel}
                    icon={Activity}
                  />

                  <InfoItem
                    label="Mã hồ sơ PC07"
                    value={facility.pc07RecordCode}
                    icon={FileText}
                  />

                  <InfoItem
                    label="Năm thành lập"
                    value={facility.establishedYear}
                    icon={CalendarDays}
                  />
                </div>
              </SectionCard>
              {/* COMMAND CENTER */}
              <SectionCard
                title="Thông tin Trung tâm chỉ huy PCCC"
                description="Thông tin mã định danh và tình trạng khai báo, cam kết, lắp đặt thiết bị truyền tin."
                icon={ShieldCheck}
              >
                <div className="space-y-4">
                  <InfoItem
                    label="Mã trung tâm chỉ huy"
                    value={facility.commandCenter?.code}
                    icon={Hash}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <InfoItem
                      label="Khai báo cơ sở dữ liệu"
                      value={
                        facility.commandCenter.isDbDeclared === true
                          ? 'Đã khai báo'
                          : 'Chưa khai báo'
                      }
                      icon={CheckCircle2}
                    />

                    <InfoItem
                      label="Cam kết truyền tin"
                      value={
                        facility.commandCenter?.isTransmissionCommitted ===
                        undefined
                          ? 'Chưa cập nhật'
                          : facility.commandCenter.isTransmissionCommitted
                            ? 'Đã cam kết'
                            : 'Chưa cam kết'
                      }
                      icon={CheckCircle2}
                    />

                    <InfoItem
                      label="Lắp đặt thiết bị truyền tin"
                      value={
                        facility.commandCenter?.hasInstalledTransmission ===
                        undefined
                          ? 'Chưa cập nhật'
                          : facility.commandCenter.hasInstalledTransmission
                            ? 'Đã lắp đặt'
                            : 'Chưa lắp đặt'
                      }
                      icon={CheckCircle2}
                    />
                  </div>
                </div>
              </SectionCard>
              {/* ADDRESS */}
              <SectionCard
                title="Địa chỉ cơ sở"
                description="Thông tin địa chỉ hành chính của cơ sở."
                icon={MapPin}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem label="Tên đường" value={facility.streetName} />

                  <InfoItem label="Khu phố" value={facility.neighborhood} />

                  <InfoItem label="Phường" value={facility.ward} />

                  <InfoItem
                    label="Địa chỉ đầy đủ"
                    value={address}
                    icon={MapPin}
                  />
                </div>
              </SectionCard>

              {/* APPENDIX */}
              <SectionCard
                title="Thông tin phân loại cơ sở"
                description="Thông tin phân loại và các nội dung liên quan đến cơ sở theo quy định về PCCC."
                icon={ShieldCheck}
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-muted-foreground mb-2 text-xs font-semibold">
                      PHÂN LOẠI CƠ SỞ
                    </p>

                    {appendixLabels.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {appendixLabels.map((label, index) => (
                          <span
                            key={`${label}-${index}`}
                            className="border-primary/20 bg-primary/5 text-primary inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold"
                          >
                            <CheckCircle2 size={14} />
                            {label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="border-border text-muted-foreground rounded-xl border border-dashed px-3 py-4 text-center text-sm">
                        Chưa có thông tin phân loại
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoItem
                      label="Tình trạng thẩm duyệt, nghiệm thu"
                      value={approvalLabel}
                    />
                  </div>
                </div>
              </SectionCard>

              {/* INDUSTRY */}
              <SectionCard
                title="Lĩnh vực và ngành nghề"
                description="Lĩnh vực hoạt động và ngành nghề tương ứng của cơ sở."
                icon={BriefcaseBusiness}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Lĩnh vực hoạt động"
                    value={fieldName}
                    icon={Layers3}
                  />

                  <InfoItem
                    label="Ngành nghề hoạt động"
                    value={industryName}
                    icon={BriefcaseBusiness}
                  />
                </div>
              </SectionCard>

              {/* SCALE */}
              <SectionCard
                title="Quy mô cơ sở"
                description="Các thông số về quy mô xây dựng và diện tích."
                icon={Ruler}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <InfoItem
                    label="Số tầng"
                    value={`${formatNumber(facility.numberOfFloors)} tầng`}
                  />

                  <InfoItem
                    label="Tổng diện tích"
                    value={`${formatNumber(facility.totalArea)} m²`}
                  />

                  <InfoItem
                    label="Thể tích"
                    value={`${formatNumber(facility.volume)} m³`}
                  />
                </div>
              </SectionCard>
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
