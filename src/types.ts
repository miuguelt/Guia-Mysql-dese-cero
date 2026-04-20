export type SqlValue = number | string | Uint8Array | null;

export interface QueryResults {
  columns: string[];
  values: SqlValue[][];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
  isFreeExplorer?: boolean;
}
