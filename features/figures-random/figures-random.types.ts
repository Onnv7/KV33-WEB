export type RandomColumn = {
  columnId: string;
  label: string;
  group: string | null;
  type: 'INTEGER' | 'NUMBER';
  ruleMin: number | null;
  ruleMax: number | null;
  enabled: boolean;
  min: number | null;
  max: number | null;
};

export type RandomSettings = {
  columns: RandomColumn[];
};

export type RandomSettingsBody = {
  columns: Pick<RandomColumn, 'columnId' | 'enabled' | 'min' | 'max'>[];
};
