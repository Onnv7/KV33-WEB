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
  industryList: {
    id: string;
    name: string;
    quantity: number;
  }[];
}
