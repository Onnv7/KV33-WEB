import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { editableColumns } from '@/features/table-column/custom-values';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

import { GetIndustryListResponse } from '@/features/industry/types/industry-response.types';
import {
  MAX_ROWS,
  LOOKUP_SHEET_NAME,
  SHEET_NAME,
  type ExcelIndustryWithField,
} from './template-settings';
import { createLookupData } from './template-lookups';
import {
  createMainWorksheet,
  createInstructionsSheet,
} from './template-sheets';
import {
  createDropdowns,
  addCommandCenterCodeValidation,
} from './template-validation';
import { facilityFieldRules } from '../facility-field-rules';
const EXCEL_FILE_NAME = 'Mau_tao_co_so.xlsx';
class ExcelService {
  async downloadFacilityTemplate(
    industryGroups: GetIndustryListResponse[],
    allColumns: TableColumn[] = [],
    wards: string[] = [],
  ): Promise<void> {
    const columns = editableColumns(allColumns);
    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'PCCC';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(SHEET_NAME);
    const lookupSheet = workbook.addWorksheet(LOOKUP_SHEET_NAME);

    lookupSheet.state = 'veryHidden';

    const fields = industryGroups.map((group) => group.field);

    const industries: ExcelIndustryWithField[] = industryGroups.flatMap(
      (group) =>
        group.industries.map((item) => ({
          ...item,
          fieldId: group.field.id,
          fieldCode: group.field.code,
        })),
    );

    createLookupData(
      workbook,
      lookupSheet,
      industryGroups,
      fields,
      industries,
      columns,
      wards,
    );

    const rules = facilityFieldRules(allColumns);
    createMainWorksheet(worksheet, fields, industries, columns, rules, wards);
    createDropdowns(worksheet, industryGroups, columns, rules);
    createInstructionsSheet(workbook, columns);

    addCommandCenterCodeValidation(worksheet, 2, MAX_ROWS);

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer as unknown as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, EXCEL_FILE_NAME);
  }
}

export const excelService = new ExcelService();
