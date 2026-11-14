import { useEffect, useState } from 'react';
import { MultiSelectOption } from '../../../../../components/ui/multi-select';
import {
  FacilityClassification,
  FacilityRecordStatus,
  FireSafetyApprovalStatus,
  OwnerType,
  approvalStatusMap,
  facilityClassificationMap,
  facilityRecordStatusMap,
  insuranceStatusMap,
  ownerTypeMap,
} from '../../../../../lib/constant/enum.constant';
import { industryService } from '../../../../../lib/features/industry/industry.service';
import { IndustryFieldType } from '../../../../../lib/features/facility/types/facility.type';
import { facilityService } from '../../../../../lib/features/facility/facility.service';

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

const insuranceOptions: MultiSelectOption<'true' | 'false'>[] = Object.entries(
  insuranceStatusMap,
).map(([value, label]) => ({
  value: value as 'true' | 'false',
  label,
}));

const approvalOptions: MultiSelectOption<FireSafetyApprovalStatus>[] =
  Object.entries(approvalStatusMap).map(([value, label]) => ({
    value: value as FireSafetyApprovalStatus,
    label,
  }));

const classificationOptions: MultiSelectOption<FacilityClassification>[] =
  Object.entries(facilityClassificationMap).map(([value, label]) => ({
    value: value as FacilityClassification,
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

  const [classificationOptionsList] = useState<
    MultiSelectOption<FacilityClassification>[]
  >(classificationOptions);

  const [insuranceOptionsList] =
    useState<MultiSelectOption<'true' | 'false'>[]>(insuranceOptions);

  const [fieldOptionsList, setFieldOptionsList] = useState<
    MultiSelectOption<string>[]
  >([]);

  const [industryOptionsList, setIndustryOptionsList] = useState<
    MultiSelectOption<string>[]
  >([]);

  // Filter States
  const [statusFilter, setStatusFilter] = useState<FacilityRecordStatus[]>([]);
  const [ownerTypeFilter, setOwnerTypeFilter] = useState<OwnerType[]>([]);

  const [approvalFilters, setApprovalFilters] = useState<
    FireSafetyApprovalStatus[]
  >([]);

  const [classificationFilters, setClassificationFilters] = useState<
    FacilityClassification[]
  >([]);

  const [insuranceFilters, setInsuranceFilters] = useState<
    ('true' | 'false')[]
  >([]);

  const [fieldFilters, setFieldFilters] = useState<string[]>([]);

  const [industryFilters, setIndustryFilters] = useState<string[]>([]);

  // Industry Data
  const [industryData, setIndustryData] = useState<IndustryFieldType[]>([]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter([]);
    setOwnerTypeFilter([]);
    setApprovalFilters([]);
    setClassificationFilters([]);
    setInsuranceFilters([]);
    setFieldFilters([]);
    setIndustryFilters([]);
  };

  useEffect(() => {
    const fetchIndustryList = async () => {
      const industryList = await industryService.getIndustryList();

      setIndustryData(industryList);

      const fieldList = industryList.map((item) => ({
        label: item.field.name,
        value: item.field.id,
      }));

      setFieldOptionsList(fieldList);
    };

    fetchIndustryList();
  }, []);

  useEffect(() => {
    if (!fieldFilters?.length || !industryData?.length) {
      setIndustryOptionsList([]);
      return;
    }

    const industryList: MultiSelectOption[] = fieldFilters.flatMap(
      (selectedFieldId) =>
        industryData
          .filter((industry) => industry.field.id === selectedFieldId)
          .flatMap((industry) =>
            industry.industries.map((item) => ({
              label: item.name,
              value: item.id,
            })),
          ),
    );
    setIndustryOptionsList(industryList);
  }, [fieldFilters, industryData]);
  const handleSearchAll = async (
    page: number,
    pageSize: number,
    batchId: string,
  ) => {
    const data = await facilityService.getAllFacilityList({
      page,
      pageSize,
      batchId,
      key: search,
      status: statusFilter,
      ownerType: ownerTypeFilter,
      fireSafetyApprovalStatus: approvalFilters,
      facilityClassifications: classificationFilters,
      subjectToInsurance: insuranceFilters.map((value) => value === 'true'),
      industry: industryFilters,
    });
    return data;
  };
  const handleSearchByAccount = async (
    page: number,
    pageSize: number,
    batchId: string,
    accountId: string,
  ) => {
    const data = await facilityService.getMyFacilityList({
      page,
      pageSize,
      batchId,
      accountId,
      key: search,
      status: statusFilter,
      ownerType: ownerTypeFilter,
      fireSafetyApprovalStatus: approvalFilters,
      facilityClassifications: classificationFilters,
      subjectToInsurance: insuranceFilters.map((value) => value === 'true'),
      industry: industryFilters,
    });
    return data;
  };
  return {
    search,
    setSearch,
    handleSearchAll,
    handleSearchByAccount,

    statusOptions: statusOptionsList,
    ownerTypeOptions: ownerTypeOptionsList,
    approvalOptions: approvalOptionsList,
    classificationOptions: classificationOptionsList,
    insuranceOptions: insuranceOptionsList,
    fieldOptions: fieldOptionsList,
    industryOptions: industryOptionsList,

    // Giá trị được chọn
    statusFilter,
    setStatusFilter,
    ownerTypeFilter,
    setOwnerTypeFilter,
    approvalFilters,
    setApprovalFilters,
    classificationFilters,
    setClassificationFilters,
    insuranceFilters,
    setInsuranceFilters,

    // Field và Industry giữ nguyên
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,
    industryData,

    handleSearchChange,
    resetFilters,
  };
}
