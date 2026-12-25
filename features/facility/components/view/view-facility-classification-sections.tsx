import {
  ShieldCheck,
  CheckCircle2,
  BriefcaseBusiness,
  Layers3,
  Ruler,
} from 'lucide-react';
import {
  InfoItem,
  SectionCard,
  formatNumber,
} from './view-facility-presentation';
import type { FacilityData } from './view-facility-information-sections';

export function FacilityAppendixSection({
  appendixLabels,
  approvalLabel,
}: {
  appendixLabels: string[];
  approvalLabel: string;
}) {
  return (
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
  );
}

export function FacilityIndustrySection({
  fieldName,
  industryName,
}: {
  fieldName: string;
  industryName: string;
}) {
  return (
    <SectionCard
      title="Lĩnh vực và ngành nghề"
      description="Lĩnh vực hoạt động và ngành nghề tương ứng của cơ sở."
      icon={BriefcaseBusiness}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InfoItem label="Lĩnh vực hoạt động" value={fieldName} icon={Layers3} />

        <InfoItem
          label="Ngành nghề hoạt động"
          value={industryName}
          icon={BriefcaseBusiness}
        />
      </div>
    </SectionCard>
  );
}

export function FacilityScaleSection({ facility }: { facility: FacilityData }) {
  return (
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
  );
}
