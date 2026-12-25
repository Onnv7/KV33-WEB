import { accountApi } from '@/features/account/account.api';
import { useResource } from '@/shared/hooks/use-resource';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';

type FacilityOfficerPickerProps = {
  officerId: string;
  onChange: (officerId: string) => void;
};

export function FacilityOfficerPicker({
  officerId,
  onChange,
}: FacilityOfficerPickerProps) {
  const officers = useResource('facility-officers', accountApi.getOfficers);

  return (
    <div className="space-y-1.5">
      <FieldTitleForm
        label="Cán bộ quản lý cơ sở"
        htmlFor="facility-officer"
        required
      >
        <DropList
          id="facility-officer"
          value={officerId}
          placeholder="Chọn cán bộ nhận cơ sở"
          options={(officers.data ?? []).map((officer) => ({
            value: officer.id,
            label: officer.fullName,
          }))}
          onChange={onChange}
        />
      </FieldTitleForm>
      {officers.error && (
        <p className="text-destructive text-xs">
          Không thể tải danh sách cán bộ. Vui lòng đóng và mở lại cửa sổ này.
        </p>
      )}
    </div>
  );
}
