import {
  styleExportSheet,
  downloadExcelWorkbook,
} from '@/shared/excel/excel-export';
import * as ExcelJS from 'exceljs';
import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import {
  appendixOptions,
  getOverviewExportData,
  getDetailExportData,
} from './statistics-industry-data';

export async function downloadIndustryExcel(
  data: IndustryStatisticType[],
  filteredData: IndustryStatisticType[],
) {
  const workbook = new ExcelJS.Workbook();

  workbook.creator = 'PCCC';
  workbook.created = new Date();

  const overviewSheet = workbook.addWorksheet('Tong quan');

  overviewSheet.columns = [
    { header: 'Tên lĩnh vực', key: 'fieldName', width: 40 },
    ...appendixOptions(data).map((option) => ({
      header: `${data[0].appendixColumn?.label}: ${option.label}`,
      key: option.id,
      width: 25,
    })),
    { header: 'Tổng số cơ sở', key: 'total', width: 20 },
  ];

  overviewSheet.addRows(getOverviewExportData(data, filteredData));

  const detailSheet = workbook.addWorksheet('Chi tiet nganh nghe');

  detailSheet.columns = [
    { header: 'Tên lĩnh vực', key: 'fieldName', width: 40 },
    { header: 'Tên ngành nghề', key: 'industryName', width: 45 },
    ...appendixOptions(data).map((option) => ({
      header: `${data[0].appendixColumn?.label}: ${option.label}`,
      key: option.id,
      width: 25,
    })),
    { header: 'Tổng số cơ sở', key: 'total', width: 20 },
  ];

  detailSheet.addRows(getDetailExportData(filteredData));

  [overviewSheet, detailSheet].forEach(styleExportSheet);

  const date = new Date().toISOString().slice(0, 10);
  await downloadExcelWorkbook(workbook, `Thong_ke_linh_vuc_${date}.xlsx`);
}
