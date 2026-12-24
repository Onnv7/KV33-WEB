import { useState } from 'react';
import { MultiSelectOption } from '../../../../../components/ui/multi-select';
import {
  FacilityAppendix,
  FacilityRecordStatus,
  FireSafetyApprovalStatus,
  OwnerType,
  approvalStatusMap,
  facilityAppendixMap,
  facilityRecordStatusMap,
  ownerTypeMap,
} from '../../../../../lib/constant/enum.constant';
import {
  useAppData,
  useIndustryOptions,
} from '../../../../../lib/hooks/useContext/app-data/app-data-provider';
import type { FacilityFilters } from '../../../../../api/facility.api';

const statusOptions: MultiSelectOption<FacilityRecordStatus>[] = Object.entries(
  facilityRecordStatusMap,
).map(([value, label]) => ({
  value: value as FacilityRecordStatus,
  label,
}));

const ownerTypeOptions: MultiSelectOption<OwnerType>[] = Object.entries(
  ownerTypeMap,
).map(([value, label]) => ({
  value: value as OwnerType,
  label,
}));

const approvalOptions: MultiSelectOption<FireSafetyApprovalStatus>[] =
  Object.entries(approvalStatusMap).map(([value, label]) => ({
    value: value as FireSafetyApprovalStatus,
    label,
  }));

const appendixOptions: MultiSelectOption<FacilityAppendix>[] = Object.entries(
  facilityAppendixMap,
).map(([value, label]) => ({
  value: value as FacilityAppendix,
  label,
}));

export default function useFacilityFilter() {
  const [search, setSearch] = useState('');

  // Options
  const [statusOptionsList] =
    useState<MultiSelectOption<FacilityRecordStatus>[]>(statusOptions);

  const [ownerTypeOptionsList] =
    useState<MultiSelectOption<OwnerType>[]>(ownerTypeOptions);

  const [approvalOptionsList] =
    useState<MultiSelectOption<FireSafetyApprovalStatus>[]>(approvalOptions);

  const [appendixOptionsList] =
    useState<MultiSelectOption<FacilityAppendix>[]>(appendixOptions);

  const { fieldOptions } = useAppData();

  // Filter States
  const [statusFilter, setStatusFilter] = useState<FacilityRecordStatus[]>([]);
  const [ownerTypeFilter, setOwnerTypeFilter] = useState<OwnerType[]>([]);

  const [approvalFilters, setApprovalFilters] = useState<
    FireSafetyApprovalStatus[]
  >([]);

  const [appendixFilters, setAppendixFilters] = useState<FacilityAppendix[]>(
    [],
  );

  const [fieldFilters, setFieldFilters] = useState<string[]>([]);

  const [industryFilters, setIndustryFilters] = useState<string[]>([]);

  const industryOptionsList = useIndustryOptions(fieldFilters);

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter([]);
    setOwnerTypeFilter([]);
    setApprovalFilters([]);
    setAppendixFilters([]);
    setFieldFilters([]);
    setIndustryFilters([]);
  };

  const getFilters = (): FacilityFilters => {
    // Chọn lĩnh vực mà chưa chọn ngành nghề nghĩa là lấy mọi ngành nghề của lĩnh vực đó.
    const available = industryOptionsList.map((option) => option.value);
    const chosen = industryFilters.filter((id) => available.includes(id));
    return {
      key: search,
      status: statusFilter,
      ownerType: ownerTypeFilter,
      fireSafetyApprovalStatus: approvalFilters,
      facilityAppendixList: appendixFilters,
      industry: chosen.length ? chosen : available,
    };
  };

  return {
    search,
    getFilters,

    statusOptions: statusOptionsList,
    ownerTypeOptions: ownerTypeOptionsList,
    approvalOptions: approvalOptionsList,
    appendixOptions: appendixOptionsList,
    fieldOptions,
    industryOptions: industryOptionsList,

    // Giá trị được chọn
    statusFilter,
    setStatusFilter,
    ownerTypeFilter,
    setOwnerTypeFilter,
    approvalFilters,
    setApprovalFilters,
    appendixFilters: appendixFilters,
    setAppendixFilters: setAppendixFilters,

    // Field và Industry giữ nguyên
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,

    handleSearchChange,
    resetFilters,
  };
}
