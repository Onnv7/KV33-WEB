'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  Layers3,
  BriefcaseBusiness,
  Building2,
  X,
  Check,
  Copy,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';

import { industryService } from '../../../../../../lib/features/industry/industry.service';
import { useAuth } from '../../../../../../lib/hooks/useContext/auth/use-auth';
import { usePathname } from 'next/navigation';
import saveAs from 'file-saver';
import * as ExcelJS from 'exceljs';

// ======================================================
// TYPES
// ======================================================

interface IndustryItem {
  id: string;
  name: string;
  quantity: number;
  appendix2Group1Count: number;
  appendix2Group2Count: number;
}

interface IndustryStatisticType {
  id: string;
  name: string;
  quantity: number;
  industryList: IndustryItem[];
}

type ViewMode = 'overview' | 'detail';

// ======================================================
// COMPONENT
// ======================================================

interface StatisticsIndustryTabProps {
  batchId: string;
}

export function StatisticsIndustryTab({ batchId }: StatisticsIndustryTabProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [data, setData] = useState<IndustryStatisticType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [search, setSearch] = useState('');
  const [expandedFields, setExpandedFields] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  // ======================================================
  // FETCH DATA
  // ======================================================

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const isMyFacilityPage = pathname === '/dashboard/facility/my-facility';
        const accountId = isMyFacilityPage ? user?.accountId : undefined;
        const response = await industryService.getFieldStatistic(
          batchId,
          accountId,
        );

        // API trả về trực tiếp IndustryStatisticType[]
        setData(response ?? []);
      } catch (err) {
        console.error('Lỗi lấy thống kê lĩnh vực:', err);
        setError('Không thể tải dữ liệu thống kê.');
      } finally {
        setLoading(false);
      }
    };

    if (!batchId) {
      setData([]);
      setLoading(false);
      return;
    }

    fetchData();
  }, [batchId]);

  // ======================================================
  // STATISTICS
  // ======================================================
  const getFieldClassificationCounts = (field: IndustryStatisticType) => {
    return (field.industryList ?? []).reduce(
      (result, industry) => ({
        appendix2Group1Count:
          result.appendix2Group1Count + (industry.appendix2Group1Count ?? 0),
        appendix2Group2Count:
          result.appendix2Group2Count + (industry.appendix2Group2Count ?? 0),
      }),
      {
        appendix2Group1Count: 0,
        appendix2Group2Count: 0,
      },
    );
  };
  const statistics = useMemo(() => {
    const totalFacilities = data.reduce(
      (sum, field) => sum + (field.quantity ?? 0),
      0,
    );

    const totalIndustries = data.reduce(
      (sum, field) => sum + (field.industryList?.length ?? 0),
      0,
    );

    return {
      totalFields: data.length,
      totalIndustries,
      totalFacilities,
    };
  }, [data]);

  // ======================================================
  // SEARCH
  // ======================================================

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase('vi');

    if (!keyword) return data;

    return data
      .map((field) => {
        const matchedField = field.name
          .toLocaleLowerCase('vi')
          .includes(keyword);

        const matchedIndustries = (field.industryList ?? []).filter(
          (industry) => industry.name.toLocaleLowerCase('vi').includes(keyword),
        );

        // Nếu tên lĩnh vực khớp thì giữ toàn bộ ngành nghề
        if (matchedField) {
          return field;
        }

        // Nếu chỉ ngành nghề khớp thì giữ lại ngành nghề phù hợp
        if (matchedIndustries.length > 0) {
          return {
            ...field,
            industryList: matchedIndustries,
          };
        }

        return null;
      })
      .filter((field): field is IndustryStatisticType => field !== null);
  }, [data, search]);
  // ======================================================
  // EXPORT DATA
  // ======================================================

  // Lấy số liệu nhóm I, nhóm II của lĩnh vực từ dữ liệu gốc
  const getOriginalFieldClassificationCounts = (fieldId: string) => {
    const originalField = data.find((item) => item.id === fieldId);

    if (!originalField) {
      return {
        appendix2Group1Count: 0,
        appendix2Group2Count: 0,
      };
    }

    return getFieldClassificationCounts(originalField);
  };

  // Dữ liệu tổng quan: mỗi dòng là một lĩnh vực
  const getOverviewExportData = () => {
    return filteredData.map((field) => {
      const classificationCounts = getOriginalFieldClassificationCounts(
        field.id,
      );

      return {
        fieldName: field.name,
        group1: classificationCounts.appendix2Group1Count,
        group2: classificationCounts.appendix2Group2Count,
        total: field.quantity ?? 0,
      };
    });
  };

  // Dữ liệu chi tiết: mỗi dòng là một ngành nghề
  const getDetailExportData = () => {
    return filteredData.flatMap((field) =>
      (field.industryList ?? []).map((industry) => ({
        fieldName: field.name,
        industryName: industry.name,
        group1: industry.appendix2Group1Count ?? 0,
        group2: industry.appendix2Group2Count ?? 0,
        total: industry.quantity ?? 0,
      })),
    );
  };

  // ======================================================
  // COPY
  // ======================================================

  const handleCopy = async () => {
    try {
      let content = '';

      if (viewMode === 'overview') {
        const rows = getOverviewExportData();

        content = [
          [
            'Tên lĩnh vực',
            'Số cơ sở nhóm I',
            'Số cơ sở nhóm II',
            'Tổng số cơ sở',
          ].join('\t'),
          ...rows.map((item) =>
            [item.fieldName, item.group1, item.group2, item.total].join('\t'),
          ),
        ].join('\n');
      } else {
        const rows = getDetailExportData();

        content = [
          [
            'Tên lĩnh vực',
            'Tên ngành nghề',
            'Số cơ sở nhóm I',
            'Số cơ sở nhóm II',
            'Tổng số cơ sở',
          ].join('\t'),
          ...rows.map((item) =>
            [
              item.fieldName,
              item.industryName,
              item.group1,
              item.group2,
              item.total,
            ].join('\t'),
          ),
        ].join('\n');
      }

      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch (error) {
      console.error('Lỗi sao chép dữ liệu:', error);
      window.alert('Không thể sao chép dữ liệu. Vui lòng thử lại.');
    }
  };

  // ======================================================
  // EXPORT EXCEL
  // ======================================================

  const handleExportExcel = async () => {
    try {
      setExporting(true);

      const workbook = new ExcelJS.Workbook();

      workbook.creator = 'PCCC';
      workbook.created = new Date();

      // --------------------------------
      // SHEET 1: TỔNG QUAN
      // --------------------------------

      const overviewSheet = workbook.addWorksheet('Tong quan');

      overviewSheet.columns = [
        { header: 'Tên lĩnh vực', key: 'fieldName', width: 40 },
        { header: 'Số cơ sở nhóm I', key: 'group1', width: 20 },
        { header: 'Số cơ sở nhóm II', key: 'group2', width: 20 },
        { header: 'Tổng số cơ sở', key: 'total', width: 20 },
      ];

      overviewSheet.addRows(getOverviewExportData());

      // --------------------------------
      // SHEET 2: CHI TIẾT NGÀNH NGHỀ
      // --------------------------------

      const detailSheet = workbook.addWorksheet('Chi tiet nganh nghe');

      detailSheet.columns = [
        { header: 'Tên lĩnh vực', key: 'fieldName', width: 40 },
        { header: 'Tên ngành nghề', key: 'industryName', width: 45 },
        { header: 'Số cơ sở nhóm I', key: 'group1', width: 20 },
        { header: 'Số cơ sở nhóm II', key: 'group2', width: 20 },
        { header: 'Tổng số cơ sở', key: 'total', width: 20 },
      ];

      detailSheet.addRows(getDetailExportData());

      // --------------------------------
      // FORMAT EXCEL
      // --------------------------------

      [overviewSheet, detailSheet].forEach((sheet) => {
        const header = sheet.getRow(1);

        header.height = 25;
        header.font = {
          bold: true,
          color: { argb: 'FFFFFFFF' },
          size: 11,
        };

        header.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFDC2626' },
        };

        header.alignment = {
          vertical: 'middle',
          horizontal: 'center',
          wrapText: true,
        };

        sheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1) {
            row.alignment = {
              vertical: 'middle',
              horizontal: 'left',
            };

            // Căn giữa các cột số liệu
            row.eachCell((cell, colNumber) => {
              if (colNumber > 1) {
                cell.alignment = {
                  vertical: 'middle',
                  horizontal: 'center',
                };
              }
            });
          }

          row.eachCell((cell) => {
            cell.border = {
              top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
              left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
              bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
              right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
            };
          });
        });

        sheet.views = [{ state: 'frozen', ySplit: 1 }];
        sheet.autoFilter = {
          from: 'A1',
          to: {
            row: Math.max(sheet.rowCount, 1),
            column: sheet.columnCount,
          },
        };
      });

      // --------------------------------
      // DOWNLOAD
      // --------------------------------

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer as BlobPart], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date().toISOString().slice(0, 10);

      saveAs(blob, `Thong_ke_linh_vuc_${date}.xlsx`);
    } catch (error) {
      console.error('Lỗi xuất Excel:', error);
      window.alert('Không thể xuất file Excel. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };
  // ======================================================
  // EXPAND / COLLAPSE
  // ======================================================

  const toggleField = (fieldId: string) => {
    setExpandedFields((prev) =>
      prev.includes(fieldId)
        ? prev.filter((id) => id !== fieldId)
        : [...prev, fieldId],
    );
  };

  const showDetail = () => {
    setViewMode('detail');

    // Tự động mở các lĩnh vực khi đang tìm kiếm
    if (search.trim()) {
      setExpandedFields(filteredData.map((field) => field.id));
    }
  };

  // ======================================================
  // LOADING / ERROR / EMPTY
  // ======================================================

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="text-muted-foreground text-sm">
          Đang tải dữ liệu thống kê...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-destructive flex min-h-40 items-center justify-center text-sm">
        {error}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        Chưa có dữ liệu thống kê.
      </div>
    );
  }

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="space-y-5">
      {/* Thống kê tổng quan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatisticCard
          icon={<Layers3 size={18} />}
          label="Lĩnh vực"
          value={statistics.totalFields}
        />

        <StatisticCard
          icon={<BriefcaseBusiness size={18} />}
          label="Ngành nghề"
          value={statistics.totalIndustries}
        />

        <StatisticCard
          icon={<Building2 size={18} />}
          label="Tổng số cơ sở"
          value={statistics.totalFacilities}
        />
      </div>

      {/* Thanh công cụ */}
      <div className="flex flex-col gap-3">
        {/* Chuyển chế độ xem */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          {/* Chuyển chế độ xem */}
          <div className="bg-muted/60 flex w-fit items-center gap-1 rounded-lg p-1">
            <button
              type="button"
              onClick={() => {
                setViewMode('overview');
                setCopied(false);
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                viewMode === 'overview'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Tổng quan
            </button>

            <button
              type="button"
              onClick={showDetail}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                viewMode === 'detail'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Chi tiết ngành nghề
            </button>
          </div>

          {/* Copy và tải Excel */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="border-border bg-background text-foreground hover:bg-muted flex h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
            >
              {copied ? (
                <>
                  <Check size={16} className="text-emerald-600" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={exporting}
              className="bg-primary text-background hover:bg-primary/90 flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Đang xuất...
                </>
              ) : (
                <>
                  <FileSpreadsheet size={16} />
                  Tải Excel
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tìm kiếm */}
        <div className="relative">
          <Search
            size={18}
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              viewMode === 'overview'
                ? 'Tìm kiếm lĩnh vực...'
                : 'Tìm kiếm lĩnh vực hoặc ngành nghề...'
            }
            className="border-input bg-background focus:ring-primary/20 h-10 w-full rounded-lg border pr-10 pl-10 text-sm outline-none focus:ring-2"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
              title="Xóa tìm kiếm"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Danh sách lĩnh vực */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            {viewMode === 'overview'
              ? 'Danh sách lĩnh vực'
              : 'Danh sách lĩnh vực và ngành nghề'}
          </h3>

          <span className="text-muted-foreground text-xs">
            {filteredData.length} lĩnh vực
          </span>
        </div>

        {filteredData.length === 0 ? (
          <div className="border-border text-muted-foreground rounded-lg border border-dashed py-10 text-center text-sm">
            Không tìm thấy kết quả phù hợp.
          </div>
        ) : (
          filteredData.map((field) => {
            const isExpanded = expandedFields.includes(field.id);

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
                    const classificationCounts =
                      getFieldClassificationCounts(field);

                    return (
                      <div className="flex shrink-0 items-center gap-5 text-right">
                        <div>
                          <p className="text-primary text-sm font-semibold tabular-nums">
                            {(field.quantity ?? 0).toLocaleString('vi-VN')}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            Tổng cơ sở
                          </p>
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-blue-600 tabular-nums">
                            {classificationCounts.appendix2Group1Count.toLocaleString(
                              'vi-VN',
                            )}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            Nhóm 1
                          </p>
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-emerald-600 tabular-nums">
                            {classificationCounts.appendix2Group2Count.toLocaleString(
                              'vi-VN',
                            )}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            Nhóm 2
                          </p>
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
                                {(industry.quantity ?? 0).toLocaleString(
                                  'vi-VN',
                                )}
                              </p>
                              <p className="text-muted-foreground text-xs">
                                Tổng
                              </p>
                            </div>

                            <div>
                              <p className="text-sm font-medium text-blue-600 tabular-nums">
                                {(
                                  industry.appendix2Group1Count ?? 0
                                ).toLocaleString('vi-VN')}
                              </p>
                              <p className="text-muted-foreground text-xs">
                                Nhóm 1
                              </p>
                            </div>

                            <div>
                              <p className="text-sm font-medium text-emerald-600 tabular-nums">
                                {(
                                  industry.appendix2Group2Count ?? 0
                                ).toLocaleString('vi-VN')}
                              </p>
                              <p className="text-muted-foreground text-xs">
                                Nhóm 2
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ======================================================
// STATISTIC CARD
// ======================================================

function StatisticCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="border-border bg-card flex items-center gap-3 rounded-lg border p-4">
      <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>

        <p className="text-foreground text-xl font-semibold tabular-nums">
          {value.toLocaleString('vi-VN')}
        </p>
      </div>
    </div>
  );
}
