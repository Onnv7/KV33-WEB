import type { IndustryStatisticType } from '@/features/industry/types/industry.types';

export type ViewMode = 'overview' | 'detail';

export const getIndustryStatistics = (data: IndustryStatisticType[]) => {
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
};

export const filterIndustryStatistics = (
  data: IndustryStatisticType[],
  search: string,
) => {
  const keyword = search.trim().toLocaleLowerCase('vi');

  if (!keyword) return data;

  return data
    .map((field) => {
      const matchedField = field.name.toLocaleLowerCase('vi').includes(keyword);

      const matchedIndustries = (field.industryList ?? []).filter((industry) =>
        industry.name.toLocaleLowerCase('vi').includes(keyword),
      );
      if (matchedField) {
        return field;
      }
      if (matchedIndustries.length > 0) {
        return {
          ...field,
          industryList: matchedIndustries,
        };
      }

      return null;
    })
    .filter((field): field is IndustryStatisticType => field !== null);
};

export function appendixOptions(data: IndustryStatisticType[]) {
  return data[0]?.appendixColumn?.options ?? [];
}

export const getOverviewExportData = (
  data: IndustryStatisticType[],
  filteredData: IndustryStatisticType[],
) =>
  filteredData.map((field) => ({
    fieldName: field.name,
    ...(data.find((original) => original.id === field.id)?.counts ?? {}),
    total: field.quantity ?? 0,
  }));

export const getDetailExportData = (filteredData: IndustryStatisticType[]) =>
  filteredData.flatMap((field) =>
    field.industryList.map((industry) => ({
      fieldName: field.name,
      industryName: industry.name,
      ...industry.counts,
      total: industry.quantity ?? 0,
    })),
  );

export function getIndustryCopyText(
  viewMode: ViewMode,
  data: IndustryStatisticType[],
  filteredData: IndustryStatisticType[],
) {
  const options = appendixOptions(data);
  const detail = viewMode === 'detail';
  const rows = detail
    ? getDetailExportData(filteredData)
    : getOverviewExportData(data, filteredData);
  const keys = [
    'fieldName',
    ...(detail ? ['industryName'] : []),
    ...options.map((option) => option.id),
    'total',
  ];
  const headers = [
    'Tên lĩnh vực',
    ...(detail ? ['Tên ngành nghề'] : []),
    ...options.map(
      (option) => `${data[0].appendixColumn?.label}: ${option.label}`,
    ),
    'Tổng số cơ sở',
  ];
  return [
    headers.join('\t'),
    ...rows.map((row) =>
      keys.map((key) => (row as Record<string, unknown>)[key] ?? 0).join('\t'),
    ),
  ].join('\n');
}
