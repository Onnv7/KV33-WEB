import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { LastUpdate } from '@/shared/types/last-update';

export type FigureRow = {
  id: string;
  officerId: string;
  officerName: string | null;
  customValues: CustomValues | null;
  generatedKeys: string[];
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
};

export type FigureOfficer = { id: string; name: string };

export type FiguresDay = {
  day: string;
  canWrite: boolean;
  rows: FigureRow[];
  officers: FigureOfficer[];
};

export type FiguresSaveBody = {
  rows: { officerId: string; customValues: CustomValueChanges }[];
  removed: string[];
};

export type FigureValues = Record<string, number>;

export type FiguresSummary = {
  columns: { id: string; label: string }[];
  totals: FigureValues;
  byOfficer: {
    officerId: string | null;
    officerName: string | null;
    values: FigureValues;
  }[];
  byDay: { day: string; values: FigureValues }[];
  generatedCells: number;
};
