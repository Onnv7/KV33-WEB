'use client';

import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  createFacilitySchema,
  type FacilityFormInput,
  type FacilityFormSchema,
} from '@/features/facility/schemas/facility-create.schema';

import { facilityFieldRules } from '@/features/facility/facility-field-rules';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';

import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';

type Mode = 'create' | 'update';
export function facilityDefaults(mode: Mode) {
  return {
    name: '',
    pc07RecordCode: '',
    commandCenter: {
      code: '',
    },
    streetName: '',
    neighborhood: '',
    ward: '',
    facilityRecordStatus:
      mode === 'create' ? FacilityRecordStatus.NEW : undefined,
    fieldId: '',
    industryId: '',
  };
}
export function useFacilityForm(mode: Mode, columns?: TableColumn[]) {
  const editing = mode === 'update';
  const rules = useMemo(() => facilityFieldRules(columns), [columns]);
  const resolver = useMemo(
    () => zodResolver(createFacilitySchema(rules)),
    [rules],
  );
  const [field, setSelectedFieldId] = useState('');
  const { fieldOptions, industryLoading } = useAppData();
  const form = useForm<FacilityFormInput, unknown, FacilityFormSchema>({
    resolver,
    defaultValues: facilityDefaults(mode),
    mode: 'onBlur',
  });
  const {
    formState: { defaultValues },
  } = form;
  const [fieldId, selectedIndustryId, recordStatus] = useWatch({
    control: form.control,
    name: ['fieldId', 'industryId', 'facilityRecordStatus'],
  });
  const selectedFieldId = editing ? (fieldId ?? '') : field;
  const savedRecordStatus = defaultValues?.facilityRecordStatus;
  const isEnding =
    savedRecordStatus === FacilityRecordStatus.ACTIVE &&
    recordStatus === FacilityRecordStatus.ENDED;
  const isReopening =
    savedRecordStatus === FacilityRecordStatus.ENDED &&
    recordStatus === FacilityRecordStatus.ACTIVE;
  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );

  return {
    editing,
    form,
    rules,
    selectedFieldId,
    setSelectedFieldId,
    selectedIndustryId,
    recordStatus,
    savedRecordStatus,
    isEnding,
    isReopening,
    industryLoading,
    fieldOptions,
    industryOptions,
  };
}
export type FacilityFormModel = ReturnType<typeof useFacilityForm>;
export function facilityValues(facility: FacilityFormSchema) {
  return {
    name: facility.name ?? '',
    pc07RecordCode: facility.pc07RecordCode ?? '',
    commandCenter: {
      code: facility.commandCenter.code ?? '',
    },
    streetName: facility.streetName ?? '',
    neighborhood: facility.neighborhood ?? '',
    ward: facility.ward ?? '',

    facilityRecordStatus: facility.facilityRecordStatus ?? undefined,

    fieldId: facility.fieldId ?? '',
    industryId: facility.industryId ?? '',
  };
}
