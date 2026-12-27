export type IndustryStatisticType = {
  id: string;
  name: string;
  quantity: number;
  counts: Record<string, number>;
  appendixColumn?: {
    id: string;
    label: string;
    options: { id: string; label: string; hidden?: boolean }[];
  } | null;
  industryList: {
    id: string;
    name: string;
    quantity: number;
    counts: Record<string, number>;
  }[];
};

export interface IndustryFieldType {
  field: {
    id: string;
    name: string;
    code: string;
  };
  industries: {
    id: string;
    name: string;
    code: string;
  }[];
}
