import { Workbook } from 'exceljs';
import { facilityStatusMap } from '@/shared/constants/enum.constant';
import { styleExportSheet } from '@/shared/excel/excel-export';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import { formatFacilityAddress } from './facility-address';
import type { InspectionSchedule } from './types/inspection.types';
import { inspectionStatusLabels, inspectionTypeLabels } from './labels';

function excelDate(day?: string | null) {
  return day ? new Date(day + 'T00:00:00Z') : null;
}

export function buildScheduleExport(rows: InspectionSchedule[]) {
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Lịch kiểm tra');
  sheet.columns = [
    7, 18, 36, 18, 44, 26, 20, 20, 12, 23, 26, 14, 17, 34, 34,
  ].map((width) => ({ width }));
  sheet.addRow([
    'STT',
    'Ngày kiểm tra',
    'Tên cơ sở',
    'Mã PC07',
    'Địa chỉ',
    'Cán bộ',
    'Loại kiểm tra',
    'Trạng thái',
    'Báo bù',
    'Ngày kiểm tra thực tế',
    'Trạng thái cơ sở',
    'Bảo hiểm',
    'Số hướng dẫn',
    'Ghi chú đăng ký',
    'Ghi chú báo cáo',
  ]);
  rows.forEach(({ facility, result, ...item }, index) => {
    sheet.addRow([
      index + 1,
      excelDate(item.inspectionDay),
      facility.name,
      facility.pc07RecordCode,
      formatFacilityAddress(facility),
      item.officerName,
      inspectionTypeLabels[item.type],
      inspectionStatusLabels[item.inspectionStatus],
      item.late ? 'Có' : 'Không',
      excelDate(result?.inspectedOn),
      result ? facilityStatusMap[result.facilityStatus] : null,
      result ? (result.hasInsurance ? 'Có' : 'Không') : null,
      result?.guidelineCount,
      item.registrationNote,
      result?.note,
    ]);
  });
  styleExportSheet(sheet);
  for (const col of [2, 10]) sheet.getColumn(col).numFmt = 'dd/mm/yyyy';
  return workbook;
}

export function buildScheduleTemplate(facilities: FacilityItemType[]) {
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Đăng ký lịch');
  sheet.columns = [7, 36, 18, 44, 26, 18, 20, 36, 40].map((width) => ({
    width,
  }));
  sheet.addRow([
    'STT',
    'Tên cơ sở',
    'Mã PC07',
    'Địa chỉ',
    'Cán bộ quản lý',
    'Ngày kiểm tra',
    'Loại kiểm tra',
    'Ghi chú',
    'ID cơ sở',
  ]);
  facilities.forEach((facility, index) => {
    const row = sheet.addRow([
      index + 1,
      facility.name,
      facility.pc07RecordCode,
      formatFacilityAddress(facility),
      facility.managementOfficer,
      null,
      inspectionTypeLabels.PERIODIC,
      null,
      facility.id,
    ]);
    row.getCell(7).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: ['"' + Object.values(inspectionTypeLabels).join(',') + '"'],
      showErrorMessage: true,
      error: 'Vui lòng chọn loại kiểm tra trong danh sách.',
    };
  });
  styleExportSheet(sheet);
  sheet.getColumn(6).numFmt = 'dd/mm/yyyy';
  sheet.getColumn(9).hidden = true;
  const guide = workbook.addWorksheet('Hướng dẫn');
  guide.getColumn(1).width = 105;
  guide.addRows([
    ['Hướng dẫn đăng ký lịch kiểm tra'],
    [
      '1. Điền ngày kiểm tra theo dạng ngày Excel, dd/mm/yyyy hoặc yyyy-mm-dd. Bỏ trống ngày để bỏ qua.',
    ],
    ['2. Chọn loại kiểm tra (mặc định Định kỳ). Ghi chú tối đa 1.000 ký tự.'],
    [
      '3. Giữ nguyên thông tin cơ sở và cột ẩn. Cán bộ phụ trách là người đang quản lý cơ sở.',
    ],
    [
      '4. Lưu tệp .xlsx tối đa 5 MB, tối đa 500 dòng có ngày. Xem lại các dòng hợp lệ rồi xác nhận nhập.',
    ],
  ]);
  guide.getRow(1).font = { bold: true, size: 14 };
  return workbook;
}
