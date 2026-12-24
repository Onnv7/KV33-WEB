import type { UseFormReturn } from 'react-hook-form';

import DropList from '../../../../../../../components/ui/drop-list';
import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import type {
  FacilityFormInput,
  FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';
import { inputClass } from './facility-input-class';

type CommandCenterSectionProps = {
  form: UseFormReturn<FacilityFormInput, unknown, FacilityFormSchema>;
};

export function CommandCenterSection({ form }: CommandCenterSectionProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  return (
    <SectionTitleForm
      title="Thông tin trung tâm chỉ huy"
      description="Thông tin mã định danh, khai báo cơ sở dữ liệu và tình trạng kết nối truyền tin của cơ sở."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldTitleForm
          label="Mã trung tâm chỉ huy"
          required
          error={errors.commandCenter?.code?.message}
        >
          <input
            {...register('commandCenter.code')}
            maxLength={13}
            inputMode="numeric"
            className={inputClass(!!errors.commandCenter?.code)}
            placeholder="Nhập mã gồm 13 chữ số"
          />
        </FieldTitleForm>

        <FieldTitleForm label="Đã khai báo CSDL trung tâm chỉ huy">
          <DropList
            value={
              watch('commandCenter.isDbDeclared') === true
                ? 'true'
                : watch('commandCenter.isDbDeclared') === false
                  ? 'false'
                  : ''
            }
            onChange={(value) =>
              setValue(
                'commandCenter.isDbDeclared',
                value === '' ? undefined : value === 'true',
                { shouldValidate: true, shouldDirty: true },
              )
            }
            options={[
              { value: 'true', label: 'Có' },
              { value: 'false', label: 'Không' },
            ]}
            placeholder="-- Chọn trạng thái --"
          />
        </FieldTitleForm>

        <FieldTitleForm label="Đã cam kết truyền tin">
          <DropList
            value={
              watch('commandCenter.isTransmissionCommitted') === true
                ? 'true'
                : watch('commandCenter.isTransmissionCommitted') === false
                  ? 'false'
                  : ''
            }
            onChange={(value) =>
              setValue(
                'commandCenter.isTransmissionCommitted',
                value === '' ? undefined : value === 'true',
                { shouldValidate: true, shouldDirty: true },
              )
            }
            options={[
              { value: 'true', label: 'Có' },
              { value: 'false', label: 'Không' },
            ]}
            placeholder="-- Chọn trạng thái --"
          />
        </FieldTitleForm>

        <FieldTitleForm label="Đã lắp đặt thiết bị truyền tin">
          <DropList
            value={
              watch('commandCenter.hasInstalledTransmission') === true
                ? 'true'
                : watch('commandCenter.hasInstalledTransmission') === false
                  ? 'false'
                  : ''
            }
            onChange={(value) =>
              setValue(
                'commandCenter.hasInstalledTransmission',
                value === '' ? undefined : value === 'true',
                { shouldValidate: true, shouldDirty: true },
              )
            }
            options={[
              { value: 'true', label: 'Có' },
              { value: 'false', label: 'Không' },
            ]}
            placeholder="-- Chọn trạng thái --"
          />
        </FieldTitleForm>
      </div>
    </SectionTitleForm>
  );
}
