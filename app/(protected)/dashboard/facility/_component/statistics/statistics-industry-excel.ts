import saveAs from 'file-saver';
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

  const blob = new Blob([new Uint8Array(buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const date = new Date().toISOString().slice(0, 10);

  saveAs(blob, `Thong_ke_linh_vuc_${date}.xlsx`);
}
