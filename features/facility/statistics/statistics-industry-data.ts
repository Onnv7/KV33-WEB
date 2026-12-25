import type { IndustryStatisticType } from '@/features/industry/types/industry.types';

export type ViewMode = 'overview' | 'detail';

export const getFieldAppendixCounts = (field: IndustryStatisticType) => {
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

// ======================================================
// SEARCH
// ======================================================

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

      // A matching field keeps all its industries.
      if (matchedField) {
        return field;
      }

      // Otherwise, keep only matching industries.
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
// ======================================================
// EXPORT DATA
// ======================================================

// Use the original field totals for groups I and II.
const getOriginalFieldAppendixCounts = (
  data: IndustryStatisticType[],
  fieldId: string,
) => {
  const originalField = data.find((item) => item.id === fieldId);

  if (!originalField) {
    return {
      appendix2Group1Count: 0,
      appendix2Group2Count: 0,
    };
  }

  return getFieldAppendixCounts(originalField);
};

export const getOverviewExportData = (
  data: IndustryStatisticType[],
  filteredData: IndustryStatisticType[],
) => {
  return filteredData.map((field) => {
    const appendixCounts = getOriginalFieldAppendixCounts(data, field.id);

    return {
      fieldName: field.name,
      group1: appendixCounts.appendix2Group1Count,
      group2: appendixCounts.appendix2Group2Count,
      total: field.quantity ?? 0,
    };
  });
};

export const getDetailExportData = (filteredData: IndustryStatisticType[]) => {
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

export const getIndustryCopyText = (
  viewMode: ViewMode,
  data: IndustryStatisticType[],
  filteredData: IndustryStatisticType[],
) => {
  let content = '';

  if (viewMode === 'overview') {
    const rows = getOverviewExportData(data, filteredData);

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
    const rows = getDetailExportData(filteredData);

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

  return content;
};
