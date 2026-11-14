export type IndustryStatisticType = {
  id: string;
  name: string;
  quantity: number;
  industryList: {
    id: string;
    name: string;
    quantity: number;
    appendix2Group1Count: number;
    appendix2Group2Count: number;
  }[];
};
