import type { TextPath } from '@/features/daily-word/types/daily-word.types';
import type { FieldKey } from './defaults';

export type RegistrationValues = Record<FieldKey, string>;

export type RegistrationRow = {
  name: string;
  address: string;
  time: string;
  note: string;
};

export type RegistrationSchedule = {
  id: string;
  inspectionDay: string | null;
  facility: {
    name: string;
    streetName?: string | null;
    ward?: string | null;
  };
};

export type RegistrationOfficer = {
  id: string;
  rank: string | null;
  name: string;
  givenName: string;
  phone: string | null;
};

export type RegistrationDefaults = {
  values: Record<string, string>;
  officer: RegistrationOfficer;
};

export type GeneratePayload = {
  officerId: string;
  inspectionIds: string[];
  values: RegistrationValues;
  rows: RegistrationRow[];
  red: boolean;
};

export type TemplateKind = 'thong_bao' | 'danh_sach' | 'quyet_dinh';

export type RegistrationTemplate = {
  kind: TemplateKind;
  fileName: string;
  uploadedAt: string | null;
  isDefault: boolean;
};

export type RegistrationTemplateOutline = RegistrationTemplate & {
  hasPrevious: boolean;
  previousUploadedAt: string | null;
  blocks: TemplateBlock[];
};

export type TemplateBlock =
  | {
      kind: 'paragraph';
      path: Extract<TextPath, { kind: 'paragraph' }>;
      text: string;
      locked: string | null;
    }
  | {
      kind: 'table';
      body: number;
      rows: { row: number; texts: string[]; locked: (string | null)[] }[];
    };
