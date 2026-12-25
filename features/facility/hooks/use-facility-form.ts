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
      isDbDeclared: undefined,
      isTransmissionCommitted: undefined,
      hasInstalledTransmission: undefined,
    },
    streetName: '',
    neighborhood: '',
    ward: '',
    establishedYear: new Date().getFullYear(),
    fireSafetyApprovalStatus: undefined,
    facilityStatus: undefined,
    facilityRecordStatus:
      mode === 'create' ? FacilityRecordStatus.NEW : undefined,
    ...(mode === 'update' ? { fieldId: '' } : {}),
    facilityAppendixList: [],
    numberOfFloors: 0,
    totalArea: 0,
    volume: 0,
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
      isDbDeclared: facility.commandCenter.isDbDeclared,
      isTransmissionCommitted: facility.commandCenter?.isTransmissionCommitted,
      hasInstalledTransmission:
        facility.commandCenter?.hasInstalledTransmission,
    },
    streetName: facility.streetName ?? '',
    neighborhood: facility.neighborhood ?? '',
    ward: facility.ward ?? '',
    establishedYear: facility.establishedYear ?? new Date().getFullYear(),
    fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,

    facilityStatus: facility.facilityStatus ?? undefined,

    facilityRecordStatus: facility.facilityRecordStatus ?? undefined,

    facilityAppendixList: facility.facilityAppendixList ?? [],
    numberOfFloors: facility.numberOfFloors ?? 0,
    totalArea: facility.totalArea ?? 0,
    volume: facility.volume ?? 0,
    fieldId: facility.fieldId ?? '',
    industryId: facility.industryId ?? '',
  };
}
