export type DailyReport = {
  id: string;
  reportDate: string;
  facilityName: string;
  hasPenalty: boolean;
  penaltyAmount: number;
  reporter: string;
};

export type ReportFormData = {
  reportDate: string;
  facilityName: string;
  hasPenalty: boolean;
  penaltyAmount: string;
  reporter: string;
};

export const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

export const formatDate = (value: string) => {
  if (!value) return '-';

  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
};

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);

export const createInitialForm = (): ReportFormData => ({
  reportDate: getToday(),
  facilityName: '',
  hasPenalty: false,
  penaltyAmount: '',
  reporter: '',
});

// Mock data - thay bằng API sau
export const initialReports: DailyReport[] = [
  {
    id: '1',
    reportDate: getToday(),
    facilityName: 'Công ty TNHH Sản xuất ABC',
    hasPenalty: true,
    penaltyAmount: 15000000,
    reporter: 'Nguyễn Văn A',
  },
  {
    id: '2',
    reportDate: getToday(),
    facilityName: 'Công ty TNHH Thương mại XYZ',
    hasPenalty: false,
    penaltyAmount: 0,
    reporter: 'Trần Văn B',
  },
  {
    id: '3',
    reportDate: '2026-11-07',
    facilityName: 'Kho hàng Minh Phát',
    hasPenalty: true,
    penaltyAmount: 8000000,
    reporter: 'Lê Văn C',
  },
  {
    id: '4',
    reportDate: '2026-11-06',
    facilityName: 'Công ty Cổ phần Thành Công',
    hasPenalty: false,
    penaltyAmount: 0,
    reporter: 'Phạm Văn D',
  },
];

export function filterReports(
  reports: DailyReport[],
  appliedStartDate: string,
  appliedEndDate: string,
  searchKey: string,
) {
  const keyword = searchKey.trim().toLowerCase();

  return reports
    .filter((report) => {
      const matchesStartDate =
        !appliedStartDate || report.reportDate >= appliedStartDate;

      const matchesEndDate =
        !appliedEndDate || report.reportDate <= appliedEndDate;

      const matchesKeyword =
        !keyword ||
        report.facilityName.toLowerCase().includes(keyword) ||
        report.reporter.toLowerCase().includes(keyword);

      return matchesStartDate && matchesEndDate && matchesKeyword;
    })
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate));
}

export function summarizeReports(filteredReports: DailyReport[]) {
  const penaltyReports = filteredReports.filter((report) => report.hasPenalty);

  return {
    totalReports: filteredReports.length,
    penaltyReports: penaltyReports.length,
    totalPenaltyAmount: penaltyReports.reduce(
      (total, report) => total + report.penaltyAmount,
      0,
    ),
  };
}

export function createReport(
  formData: ReportFormData,
  id: string,
): DailyReport {
  return {
    id,
    reportDate: formData.reportDate,
    facilityName: formData.facilityName.trim(),
    hasPenalty: formData.hasPenalty,
    penaltyAmount: formData.hasPenalty ? Number(formData.penaltyAmount) : 0,
    reporter: formData.reporter.trim(),
  };
}
