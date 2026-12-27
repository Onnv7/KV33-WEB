import { BriefcaseBusiness, Layers3 } from 'lucide-react';
import { InfoItem, SectionCard } from './view-facility-presentation';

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
