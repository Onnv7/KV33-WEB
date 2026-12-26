'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  facilitySchema,
  type FacilityFormInput,
  type FacilityFormSchema,
} from '@/features/facility/schemas/facility-create.schema';

import {
  OwnerType,
  FacilityAppendix,
  FacilityRecordStatus,
} from '@/shared/constants/enum.constant';

import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';

type Mode = 'create' | 'update';
export function facilityDefaults(mode: Mode) {
  return {
    name: '',
    ownerType: '' as OwnerType,
    pc07RecordCode: '',
    commandCenter: {
      code: '',
    },
    streetName: '',
    neighborhood: '',
    ward: '',
    fireSafetyApprovalStatus: undefined,
    facilityStatus: undefined,
    facilityRecordStatus:
      mode === 'create' ? FacilityRecordStatus.NEW : undefined,
    ...(mode === 'update' ? { fieldId: '' } : {}),
    facilityAppendixList: [],
    industryId: '',
  };
}
export function useFacilityForm(mode: Mode) {
  const editing = mode === 'update';
  const [field, setSelectedFieldId] = useState('');
  const { fieldOptions, industryLoading } = useAppData();
  const form = useForm<FacilityFormInput, unknown, FacilityFormSchema>({
    resolver: zodResolver(facilitySchema),
    defaultValues: facilityDefaults(mode),
    mode: 'onBlur',
  });
  const {
    formState: { defaultValues },
  } = form;
  const [fieldId, selectedIndustryId, recordStatus, appendices] = useWatch({
    control: form.control,
    name: [
      'fieldId',
      'industryId',
      'facilityRecordStatus',
      'facilityAppendixList',
    ],
  });
  const selectedFieldId = editing ? (fieldId ?? '') : field;
  const savedRecordStatus = defaultValues?.facilityRecordStatus;
  const isEnding =
    savedRecordStatus === FacilityRecordStatus.ACTIVE &&
    recordStatus === FacilityRecordStatus.ENDED;
  const selectedAppendixList = appendices ?? [];
  const isAppendix3 = selectedAppendixList.includes(
    FacilityAppendix.APPENDIX_3,
  );

  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );

  return {
    editing,
    form,
    selectedFieldId,
    setSelectedFieldId,
    selectedIndustryId,
    recordStatus,
    savedRecordStatus,
    isEnding,
    industryLoading,
    fieldOptions,
    industryOptions,
    selectedAppendixList,
    isAppendix3,
  };
}
export type FacilityFormModel = ReturnType<typeof useFacilityForm>;
export function facilityValues(facility: FacilityFormSchema) {
  return {
    name: facility.name ?? '',
    ownerType: facility.ownerType,
    pc07RecordCode: facility.pc07RecordCode ?? '',
    commandCenter: {
      code: facility.commandCenter.code ?? '',
    },
    streetName: facility.streetName ?? '',
    neighborhood: facility.neighborhood ?? '',
    ward: facility.ward ?? '',
    fireSafetyApprovalStatus: facility.facilityAppendixList?.includes(
      FacilityAppendix.APPENDIX_3,
    )
      ? (facility.fireSafetyApprovalStatus ?? undefined)
      : undefined,

    facilityStatus: facility.facilityStatus ?? undefined,

    facilityRecordStatus: facility.facilityRecordStatus ?? undefined,

    facilityAppendixList: facility.facilityAppendixList ?? [],
    fieldId: facility.fieldId ?? '',
    industryId: facility.industryId ?? '',
  };
}
