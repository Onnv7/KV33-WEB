export interface GetIndustryListResponse {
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

export interface GetFieldStatisticResponse {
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
}
