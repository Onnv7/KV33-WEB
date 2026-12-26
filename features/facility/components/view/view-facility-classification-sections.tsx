import type { ReactNode } from 'react';
import { ShieldCheck, BriefcaseBusiness, Layers3 } from 'lucide-react';
import { InfoItem, SectionCard } from './view-facility-presentation';

export function FacilityAppendixSection({
  appendixLabels,
  approvalLabel,
}: {
  appendixLabels: ReactNode[];
  approvalLabel: ReactNode;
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
            <div className="flex flex-wrap gap-2">{appendixLabels}</div>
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
