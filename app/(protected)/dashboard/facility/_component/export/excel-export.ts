import saveAs from 'file-saver';
import type { Workbook, Worksheet } from 'exceljs';

export function styleExportSheet(sheet: Worksheet) {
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
}

export async function downloadExcelWorkbook(
  workbook: Workbook,
  filename: string,
) {
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([new Uint8Array(buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(blob, filename);
}
