import type { UseFormReturn } from 'react-hook-form';

import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import {
  FacilityAppendix,
  facilityAppendixMap,
} from '../../../../../../../lib/constant/enum.constant';
import type {
  FacilityFormInput,
  FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

type FacilityClassificationSectionProps = {
  form: UseFormReturn<FacilityFormInput, unknown, FacilityFormSchema>;
  selectedAppendixList: FacilityAppendix[];
};

export function FacilityClassificationSection({
  form,
  selectedAppendixList,
}: FacilityClassificationSectionProps) {
  const {
    setValue,
    formState: { errors },
  } = form;

  return (
    <SectionTitleForm
      title="Phân loại cơ sở"
      description="Thông tin phân loại theo các phụ lục."
    >
      <FieldTitleForm
        label="Phân loại cơ sở"
        required
        error={errors.facilityAppendixList?.message}
      >
        <div className="space-y-4">
          {/* PHỤ LỤC II - BẮT BUỘC CHỌN 1 */}
          <div className="border-border bg-background rounded-lg border p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-foreground text-sm font-semibold">
                Phụ lục II
              </span>

              <span className="text-destructive text-xs font-medium">
                Bắt buộc chọn 1
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                FacilityAppendix.APPENDIX_2_GROUP_1,
                FacilityAppendix.APPENDIX_2_GROUP_2,
              ].map((appendix) => {
                const checked = selectedAppendixList.includes(appendix);

                return (
                  <label
                    key={appendix}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 text-sm transition ${
                      checked
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:bg-muted text-foreground'
                    }`}
                  >
                    <input
                      type="radio"
                      name="appendixII"
                      checked={checked}
                      onChange={() => {
                        const otherAppendixList = selectedAppendixList.filter(
                          (item) =>
                            item !== FacilityAppendix.APPENDIX_2_GROUP_1 &&
                            item !== FacilityAppendix.APPENDIX_2_GROUP_2,
                        );

                        setValue(
                          'facilityAppendixList',
                          [...otherAppendixList, appendix],
                          {
                            shouldValidate: true,
                            shouldDirty: true,
                          },
                        );
                      }}
                      className="accent-primary size-4"
                    />

                    <span className="font-medium">
                      {facilityAppendixMap[appendix]}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* PHỤ LỤC III, IV - KHÔNG BẮT BUỘC */}
          <div className="border-border bg-background rounded-lg border p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-foreground text-sm font-semibold">
                Phụ lục III và IV
              </span>

              <span className="text-muted-foreground text-xs">
                Không bắt buộc
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[FacilityAppendix.APPENDIX_3, FacilityAppendix.APPENDIX_7].map(
                (appendix) => {
                  const checked = selectedAppendixList.includes(appendix);

                  return (
                    <label
                      key={appendix}
                      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 text-sm transition ${
                        checked
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border hover:bg-muted text-foreground'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const nextValue = checked
                            ? selectedAppendixList.filter(
                                (item) => item !== appendix,
                              )
                            : [...selectedAppendixList, appendix];

                          setValue('facilityAppendixList', nextValue, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });

                          // Nếu bỏ Phụ lục III thì xóa tình trạng thẩm duyệt
                          if (
                            appendix === FacilityAppendix.APPENDIX_3 &&
                            checked
                          ) {
                            setValue('fireSafetyApprovalStatus', undefined, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }
                        }}
                        className="accent-primary size-4"
                      />

                      <span className="font-medium">
                        {facilityAppendixMap[appendix]}
                      </span>
                    </label>
                  );
                },
              )}
            </div>
          </div>
        </div>
      </FieldTitleForm>
    </SectionTitleForm>
  );
}
