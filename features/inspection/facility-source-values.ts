import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import type { CustomValues } from '@/features/table-column/types/table-column.types';

export function facilitySourceValues(facility: FacilityItemType): CustomValues {
  const builtins = {
    name: facility.name,
    pc07Code: facility.pc07RecordCode,
    commandCenterCode: facility.commandCenter?.code,
    streetName: facility.streetName,
    neighborhood: facility.neighborhood,
    ward: facility.ward,
    field: facility.field?.name,
    industry: facility.industry?.name,
    managementOfficer: facility.managementOfficer,
  };
  return {
    ...facility.customValues,
    ...Object.fromEntries(
      Object.entries(builtins).flatMap(([key, value]) =>
        value ? [[key, value]] : [],
      ),
    ),
  };
}
