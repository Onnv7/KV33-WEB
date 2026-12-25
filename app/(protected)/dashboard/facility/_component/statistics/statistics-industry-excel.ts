import {
  styleExportSheet,
  downloadExcelWorkbook,
} from '@/lib/features/excel/excel-export';
import * as ExcelJS from 'exceljs';
import type { IndustryStatisticType } from '../../../../../../lib/features/industry/types/industry.types';
import {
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

  overviewSheet.addRows(getOverviewExportData(data, filteredData));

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

  detailSheet.addRows(getDetailExportData(filteredData));

  // --------------------------------
  // FORMAT EXCEL
  // --------------------------------

  [overviewSheet, detailSheet].forEach(styleExportSheet);

  const date = new Date().toISOString().slice(0, 10);
  await downloadExcelWorkbook(workbook, `Thong_ke_linh_vuc_${date}.xlsx`);
}
