import { ChevronDown, ChevronRight } from 'lucide-react';
import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import { getFieldAppendixCounts } from '@/features/facility/statistics/statistics-industry-data';

type FieldProps = { field: IndustryStatisticType } & (
  | { viewMode: 'overview'; isExpanded?: never; toggleField?: never }
  | {
      viewMode: 'detail';
      isExpanded: boolean;
      toggleField: (fieldId: string) => void;
    }
);

export function StatisticsIndustryField({
  field,
  viewMode,
  isExpanded,
  toggleField,
}: FieldProps) {
  return (
    <div
      key={field.id}
      className="border-border overflow-hidden rounded-lg border"
    >
      {/* Thông tin lĩnh vực */}
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 ${
          viewMode === 'detail'
            ? 'bg-muted/30 hover:bg-muted/60 cursor-pointer transition'
            : 'bg-background'
        }`}
        onClick={() => {
          if (viewMode === 'detail') {
            toggleField(field.id);
          }
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          {viewMode === 'detail' && (
            <span className="text-muted-foreground shrink-0">
              {isExpanded ? (
                <ChevronDown size={18} />
              ) : (
                <ChevronRight size={18} />
              )}
            </span>
          )}

          <div className="min-w-0">
            <p className="text-sm font-medium">{field.name}</p>

            {viewMode === 'detail' && (
              <p className="text-muted-foreground mt-0.5 text-xs">
                {field.industryList?.length ?? 0} ngành nghề
              </p>
            )}
          </div>
        </div>

        {(() => {
          const appendixCounts = getFieldAppendixCounts(field);

          return (
            <div className="flex shrink-0 items-center gap-5 text-right">
              <div>
                <p className="text-primary text-sm font-semibold tabular-nums">
                  {(field.quantity ?? 0).toLocaleString('vi-VN')}
                </p>
                <p className="text-muted-foreground text-xs">Tổng cơ sở</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-blue-600 tabular-nums">
                  {appendixCounts.appendix2Group1Count.toLocaleString('vi-VN')}
                </p>
                <p className="text-muted-foreground text-xs">Nhóm 1</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-emerald-600 tabular-nums">
                  {appendixCounts.appendix2Group2Count.toLocaleString('vi-VN')}
                </p>
                <p className="text-muted-foreground text-xs">Nhóm 2</p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Danh sách ngành nghề */}
      {viewMode === 'detail' && isExpanded && (
        <div className="border-border divide-y border-t">
          {!field.industryList || field.industryList.length === 0 ? (
            <p className="text-muted-foreground px-4 py-3 text-sm">
              Không có ngành nghề.
            </p>
          ) : (
            field.industryList.map((industry) => (
              <div
                key={industry.id}
                className="flex items-center justify-between gap-3 px-4 py-3 pl-12"
              >
                <p className="text-muted-foreground min-w-0 flex-1 text-sm">
                  {industry.name}
                </p>

                <div className="flex shrink-0 items-center gap-5 text-right">
                  <div>
                    <p className="text-foreground text-sm font-medium tabular-nums">
                      {(industry.quantity ?? 0).toLocaleString('vi-VN')}
                    </p>
                    <p className="text-muted-foreground text-xs">Tổng</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-blue-600 tabular-nums">
                      {(industry.appendix2Group1Count ?? 0).toLocaleString(
                        'vi-VN',
                      )}
                    </p>
                    <p className="text-muted-foreground text-xs">Nhóm 1</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-emerald-600 tabular-nums">
                      {(industry.appendix2Group2Count ?? 0).toLocaleString(
                        'vi-VN',
                      )}
                    </p>
                    <p className="text-muted-foreground text-xs">Nhóm 2</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
